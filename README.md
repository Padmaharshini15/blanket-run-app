# BlanketRun – Winter Essentials Donation & Logistics Platform

BlanketRun is a web-based platform designed to connect donors, shelters, NGOs, and volunteers to coordinate winter-essential donations and deliveries.

The platform helps manage donation listings, shelter requests, donation matching, delivery coordination, and impact tracking.

## Features

- Role-based access for Admin, Donor, Shelter, and Volunteer.
- User registration and login.
- Donation creation and management.
- Shelter request management.
- Admin-controlled donation matching.
- Volunteer pickup and delivery coordination.
- Donation tracking and impact dashboard.
- Local demo data persistence using browser LocalStorage.

## Technology Stack

**Frontend**
- React 19
- TypeScript
- Vite
- Tailwind CSS

**Backend**
- AWS Lambda
- AWS SAM
- Python 3.12
- API Gateway (local SAM API)

**Development & Testing**
- Docker
- Python unittest
- Git and GitHub

## AWS Integration

BlanketRun includes an AWS Lambda-based donation matching API.

The Lambda function:
- Validates donation and shelter request quantities.
- Checks item-type compatibility.
- Prevents duplicate assignments.
- Prevents over-fulfillment.
- Returns matching results through an API response.

The backend was built and tested locally using AWS SAM CLI and Docker.

**Note:** The AWS Lambda API has been tested locally. A live AWS cloud deployment is not currently configured.

## Run Locally

### Frontend

```bash
npm install
npm run dev
```

Frontend: `http://localhost:3000`

### Backend

Install AWS SAM CLI and Docker Desktop, then run:

```bash
sam build -t backend/template.yaml
sam local start-api --template .aws-sam/build/template.yaml --port 3001
```

Local API endpoint:

`http://127.0.0.1:3001/match`

Configure the frontend environment variable in `.env.local`:

```env
VITE_MATCH_API_URL=http://127.0.0.1:3001/match
```

### Run Backend Tests

```bash
python -m unittest discover -s backend/tests -v
```

## Demo Accounts

| Role | Email | Password |
|---|---|---|
| Admin | admin@blanketrun.com | Admin@123 |
| Donor | donor@blanketrun.com | Donor@123 |
| Shelter | shelter@blanketrun.com | Shelter@123 |
| Volunteer | volunteer@blanketrun.com | Volunteer@123 |

These are demo credentials for local testing only.

## Project Goal

To improve winter donation coordination by connecting people who want to donate with shelters that need essential supplies, while making volunteer-based delivery easier to manage.

## Future Enhancements

- Live AWS cloud deployment.
- Persistent cloud database integration.
- Real-time delivery notifications.
- Enhanced analytics and reporting.

## Author

**Padmaharshini A.**

GitHub: https://github.com/Padmaharshini15
