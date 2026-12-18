from __future__ import annotations

import json
import sys
import unittest
from pathlib import Path

# Ensure backend/src is importable whether invoked via `python3 -m unittest` or `pytest`
SRC_DIR = Path(__file__).resolve().parent.parent / "src"
if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))

from match_donation import lambda_handler  # noqa: E402


def _make_event(body: object, method: str = "POST") -> dict:
    return {
        "httpMethod": method,
        "headers": {"Content-Type": "application/json"},
        "body": body if isinstance(body, str) else json.dumps(body),
    }


class TestMatchDonationLambda(unittest.TestCase):
    def test_exact_match_succeeds(self) -> None:
        event = _make_event(
            {
                "donationId": "don_1001",
                "requestId": "req_2001",
                "itemType": "Blanket",
                "requestItemType": "Blanket",
                "donationQuantity": 5,
                "requestQuantityRequired": 5,
                "requestQuantityMatched": 0,
                "donationStatus": "AVAILABLE",
                "requestStatus": "OPEN",
            }
        )
        res = lambda_handler(event)
        self.assertEqual(res["statusCode"], 200)
        payload = json.loads(res["body"])
        self.assertTrue(payload["success"])
        self.assertEqual(payload["source"], "AWS_LAMBDA")
        self.assertEqual(payload["match"]["matchedQuantity"], 5)
        self.assertEqual(payload["match"]["newDonationStatus"], "ASSIGNED")
        self.assertEqual(payload["match"]["newRequestStatus"], "MATCHED")
        self.assertEqual(payload["match"]["newRequestQuantityMatched"], 5)
        self.assertEqual(payload["match"]["remainingNeeded"], 0)
        self.assertTrue(payload["match"]["taskId"].startswith("tsk_aws_"))

    def test_partial_match_calculates_remaining(self) -> None:
        event = _make_event(
            {
                "donationId": "don_1006",
                "requestId": "req_2005",
                "itemType": "Sweater",
                "requestItemType": "Sweater",
                "donationQuantity": 6,
                "requestQuantityRequired": 20,
                "requestQuantityMatched": 4,
            }
        )
        res = lambda_handler(event)
        self.assertEqual(res["statusCode"], 200)
        payload = json.loads(res["body"])
        self.assertEqual(payload["match"]["matchedQuantity"], 6)
        self.assertEqual(payload["match"]["newRequestQuantityMatched"], 10)
        self.assertEqual(payload["match"]["remainingNeeded"], 10)
        self.assertEqual(payload["match"]["newRequestStatus"], "PARTIALLY_MATCHED")

    def test_rejects_negative_donation_quantity(self) -> None:
        event = _make_event(
            {
                "donationId": "don_1001",
                "requestId": "req_2001",
                "itemType": "Blanket",
                "donationQuantity": -3,
                "requestQuantityRequired": 5,
                "requestQuantityMatched": 0,
            }
        )
        res = lambda_handler(event)
        self.assertEqual(res["statusCode"], 400)
        payload = json.loads(res["body"])
        self.assertFalse(payload["success"])
        self.assertEqual(payload["error"]["code"], "INVALID_DONATION_QUANTITY")

    def test_rejects_zero_donation_quantity(self) -> None:
        event = _make_event(
            {
                "donationId": "don_1001",
                "requestId": "req_2001",
                "itemType": "Blanket",
                "donationQuantity": 0,
                "requestQuantityRequired": 5,
            }
        )
        res = lambda_handler(event)
        self.assertEqual(res["statusCode"], 400)

    def test_rejects_non_integer_and_boolean_quantities(self) -> None:
        for bad_qty in [True, 2.5, "5", None]:
            event = _make_event(
                {
                    "donationId": "don_1001",
                    "requestId": "req_2001",
                    "itemType": "Blanket",
                    "donationQuantity": bad_qty,
                    "requestQuantityRequired": 5,
                }
            )
            res = lambda_handler(event)
            self.assertEqual(res["statusCode"], 400, f"Expected 400 for quantity={bad_qty!r}")

    def test_rejects_negative_matched_quantity(self) -> None:
        event = _make_event(
            {
                "donationId": "don_1001",
                "requestId": "req_2001",
                "itemType": "Blanket",
                "donationQuantity": 2,
                "requestQuantityRequired": 5,
                "requestQuantityMatched": -1,
            }
        )
        res = lambda_handler(event)
        self.assertEqual(res["statusCode"], 400)
        self.assertEqual(json.loads(res["body"])["error"]["code"], "INVALID_MATCHED_QUANTITY")

    def test_prevents_over_fulfillment(self) -> None:
        event = _make_event(
            {
                "donationId": "don_1001",
                "requestId": "req_2001",
                "itemType": "Blanket",
                "donationQuantity": 8,
                "requestQuantityRequired": 10,
                "requestQuantityMatched": 5,
            }
        )
        res = lambda_handler(event)
        self.assertEqual(res["statusCode"], 422)
        payload = json.loads(res["body"])
        self.assertEqual(payload["error"]["code"], "OVER_FULFILLMENT_PREVENTED")

    def test_prevents_item_type_mismatch(self) -> None:
        event = _make_event(
            {
                "donationId": "don_1001",
                "requestId": "req_2002",
                "itemType": "Blanket",
                "requestItemType": "Jacket",
                "donationQuantity": 4,
                "requestQuantityRequired": 10,
            }
        )
        res = lambda_handler(event)
        self.assertEqual(res["statusCode"], 422)
        self.assertEqual(json.loads(res["body"])["error"]["code"], "ITEM_TYPE_MISMATCH")

    def test_prevents_duplicate_assignment(self) -> None:
        event = _make_event(
            {
                "donationId": "don_1003",
                "requestId": "req_2003",
                "itemType": "Blanket",
                "donationQuantity": 5,
                "requestQuantityRequired": 10,
                "donationStatus": "ASSIGNED",
            }
        )
        res = lambda_handler(event)
        self.assertEqual(res["statusCode"], 409)
        self.assertEqual(json.loads(res["body"])["error"]["code"], "DUPLICATE_ASSIGNMENT")

    def test_rejects_malformed_json(self) -> None:
        res = lambda_handler(_make_event("{not-valid-json"))
        self.assertEqual(res["statusCode"], 400)
        self.assertEqual(json.loads(res["body"])["error"]["code"], "INVALID_JSON")

    def test_handles_options_preflight(self) -> None:
        res = lambda_handler({"httpMethod": "OPTIONS"})
        self.assertEqual(res["statusCode"], 200)
        self.assertIn("Access-Control-Allow-Origin", res["headers"])


if __name__ == "__main__":
    unittest.main()
