from __future__ import annotations

import json
import os
import uuid
from datetime import datetime, timezone
from typing import Any

ALLOWED_ITEM_TYPES = {"Blanket", "Jacket", "Sweater", "Other"}


def _cors_headers() -> dict[str, str]:
    allowed_origin = os.environ.get("ALLOWED_ORIGIN", "http://localhost:3000")
    return {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": allowed_origin,
        "Access-Control-Allow-Headers": "Content-Type,Authorization",
        "Access-Control-Allow-Methods": "POST,OPTIONS",
    }


def _response(status_code: int, payload: dict[str, Any]) -> dict[str, Any]:
    return {
        "statusCode": status_code,
        "headers": _cors_headers(),
        "body": json.dumps(payload),
    }


def _error(status_code: int, code: str, message: str) -> dict[str, Any]:
    return _response(
        status_code,
        {
            "success": False,
            "error": {
                "code": code,
                "message": message,
            },
        },
    )


def _parse_strict_int(value: Any, field_name: str) -> int:
    # Reject booleans (isinstance(True, int) is True in Python), floats, strings, and None.
    if isinstance(value, bool) or not isinstance(value, int):
        raise ValueError(f"Field '{field_name}' must be an integer.")
    return value


def lambda_handler(event: dict[str, Any], context: Any = None) -> dict[str, Any]:
    """
    AWS Lambda handler for POST /match.
    Validates donation and shelter request quantities, enforces business rules,
    and returns a structured match calculation result.
    """
    http_method = (
        event.get("httpMethod")
        or event.get("requestContext", {}).get("http", {}).get("method")
        or "POST"
    ).upper()

    if http_method == "OPTIONS":
        return _response(200, {"success": True})

    if http_method != "POST":
        return _error(405, "METHOD_NOT_ALLOWED", f"HTTP method '{http_method}' is not supported.")

    raw_body = event.get("body")
    if raw_body is None:
        return _error(400, "MISSING_BODY", "Request body is required.")

    if isinstance(raw_body, str):
        try:
            body = json.loads(raw_body)
        except json.JSONDecodeError:
            return _error(400, "INVALID_JSON", "Request body must be valid JSON.")
    elif isinstance(raw_body, dict):
        body = raw_body
    else:
        return _error(400, "INVALID_BODY", "Request body must be a JSON object.")

    if not isinstance(body, dict):
        return _error(400, "INVALID_BODY", "Request body must be a JSON object.")

    donation_id = body.get("donationId")
    request_id = body.get("requestId")
    item_type = body.get("itemType")
    request_item_type = body.get("requestItemType", item_type)
    donation_status = body.get("donationStatus", "AVAILABLE")
    request_status = body.get("requestStatus", "OPEN")

    if not isinstance(donation_id, str) or not donation_id.strip():
        return _error(400, "INVALID_DONATION_ID", "Field 'donationId' must be a non-empty string.")

    if not isinstance(request_id, str) or not request_id.strip():
        return _error(400, "INVALID_REQUEST_ID", "Field 'requestId' must be a non-empty string.")

    if not isinstance(item_type, str) or item_type not in ALLOWED_ITEM_TYPES:
        return _error(
            400,
            "INVALID_ITEM_TYPE",
            f"Field 'itemType' must be one of: {', '.join(sorted(ALLOWED_ITEM_TYPES))}.",
        )

    if not isinstance(request_item_type, str) or request_item_type not in ALLOWED_ITEM_TYPES:
        return _error(
            400,
            "INVALID_REQUEST_ITEM_TYPE",
            f"Field 'requestItemType' must be one of: {', '.join(sorted(ALLOWED_ITEM_TYPES))}.",
        )

    if item_type != request_item_type:
        return _error(
            422,
            "ITEM_TYPE_MISMATCH",
            f"Item mismatch: cannot match {item_type} donation to {request_item_type} request.",
        )

    if donation_status != "AVAILABLE":
        return _error(
            409,
            "DUPLICATE_ASSIGNMENT",
            "Duplicate assignment prevented: this donation is already matched or in transit.",
        )

    if request_status == "FULFILLED":
        return _error(
            409,
            "REQUEST_ALREADY_FULFILLED",
            "This shelter request is already fulfilled.",
        )

    try:
        donation_quantity = _parse_strict_int(body.get("donationQuantity"), "donationQuantity")
        request_quantity_required = _parse_strict_int(
            body.get("requestQuantityRequired"), "requestQuantityRequired"
        )
        request_quantity_matched = _parse_strict_int(
            body.get("requestQuantityMatched", 0), "requestQuantityMatched"
        )
    except ValueError as exc:
        return _error(400, "INVALID_QUANTITY", str(exc))

    if donation_quantity <= 0:
        return _error(
            400,
            "INVALID_DONATION_QUANTITY",
            "Donation quantity must be greater than zero.",
        )

    if request_quantity_required <= 0:
        return _error(
            400,
            "INVALID_REQUIRED_QUANTITY",
            "Requested quantity must be greater than zero.",
        )

    if request_quantity_matched < 0:
        return _error(
            400,
            "INVALID_MATCHED_QUANTITY",
            "Existing matched quantity cannot be negative.",
        )

    remaining_needed = request_quantity_required - request_quantity_matched
    if remaining_needed <= 0:
        return _error(
            422,
            "OVER_FULFILLMENT_PREVENTED",
            "Over-fulfillment prevented: request already has full matched quantity.",
        )

    if donation_quantity > remaining_needed:
        return _error(
            422,
            "OVER_FULFILLMENT_PREVENTED",
            (
                f"Over-fulfillment prevented: donation quantity ({donation_quantity}) "
                f"exceeds remaining needed ({remaining_needed})."
            ),
        )

    matched_quantity = donation_quantity
    new_request_quantity_matched = request_quantity_matched + matched_quantity
    remaining_after_match = request_quantity_required - new_request_quantity_matched
    new_request_status = "MATCHED" if remaining_after_match == 0 else "PARTIALLY_MATCHED"
    matched_at = datetime.now(timezone.utc).isoformat()
    task_id = f"tsk_aws_{uuid.uuid4().hex[:8]}"

    return _response(
        200,
        {
            "success": True,
            "source": "AWS_LAMBDA",
            "match": {
                "taskId": task_id,
                "donationId": donation_id.strip(),
                "requestId": request_id.strip(),
                "itemType": item_type,
                "matchedQuantity": matched_quantity,
                "newDonationStatus": "ASSIGNED",
                "newRequestStatus": new_request_status,
                "newRequestQuantityMatched": new_request_quantity_matched,
                "remainingNeeded": remaining_after_match,
                "matchedAt": matched_at,
            },
        },
    )
