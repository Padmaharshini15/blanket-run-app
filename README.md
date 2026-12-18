# Blanket Run – Winter Essentials Donation & Logistics Platform

**Connecting donors, shelters, NGOs, and volunteers to deliver winter essentials to people in need.**

## About the Project

Blanket Run is a web-based winter relief coordination platform designed to simplify the process of donating, requesting, matching, and delivering essential supplies such as blankets and jackets.

The platform connects donors with shelters and NGOs while enabling volunteers to coordinate pickups and deliveries. It provides a centralized workflow to improve transparency, reduce coordination gaps, and track community impact.

## Problem Statement

During winter, many vulnerable communities lack access to essential supplies. Donations and requests are often coordinated manually, making it difficult to track available resources, manage distribution, and ensure timely delivery.

Blanket Run aims to address these challenges through a centralized digital platform.

## Key Features

- **Role-Based Authentication:** Separate access for Admins, Donors, Shelters/NGOs, and Volunteers.
- **Donation Management:** Donors can contribute winter essentials and track their donations.
- **Supply Requests:** Shelters and NGOs can request the supplies they need.
- **Donation Matching:** Admins can match available donations with shelter requests.
- **Volunteer Coordination:** Volunteers can manage assigned pickup and delivery tasks.
- **Delivery Tracking:** Track the progress of donations through the delivery workflow.
- **Impact Analytics:** View donation and delivery statistics.
- **Responsive Interface:** User-friendly interface for different screen sizes.

## User Roles

| Role | Responsibilities |
|---|---|
| Admin | Manage users, match donations, coordinate tasks, and monitor deliveries |
| Donor | Submit and track donations |
| Shelter / NGO | Create and manage supply requests |
| Volunteer | View and manage assigned delivery tasks |

## Technology Stack

**Frontend**
- React
- TypeScript
- Vite
- CSS

**Data Management**
- Browser LocalStorage for the current demonstration
- Centralized data service for application state and workflow management

**Cloud Integration**
- AWS integration planned as part of the hackathon implementation.

## Application Workflow

1. Donors register and submit winter essentials donations.
2. Shelters and NGOs create requests for required supplies.
3. Admin reviews available donations and matches them with requests.
4. Volunteers coordinate pickup and delivery.
5. Delivery status is updated and impact statistics are tracked.

## Demo Accounts

| Role | Email | Password |
|---|---|---|
| Admin | admin@blanketrun.com | Admin@123 |
| Donor | donor@blanketrun.com | Donor@123 |
| Shelter | shelter@blanketrun.com | Shelter@123 |
| Volunteer | volunteer@blanketrun.com | Volunteer@123 |

**Note:** These are demonstration credentials for the current prototype. Do not use them in a production deployment.

## Getting Started

### Prerequisites
- Node.js
- npm
- Git

### Installation

```bash
git clone https://github.com/Padmaharshini15/blanket-run-app.git
cd blanket-run-app
npm install
```

### Run the Application

```bash
npm run dev
```

Open the local URL displayed in your terminal to access the application.

### Build for Production

```bash
npm run build
```

## Current Implementation Status

- [x] Role-based application interfaces
- [x] Donation management
- [x] Shelter request management
- [x] Admin donation matching
- [x] Volunteer task management
- [x] Delivery workflow
- [x] Local demonstration data storage
- [ ] AWS integration
- [ ] Production backend and persistent database

## Future Enhancements

- AWS-powered backend and cloud storage
- Secure production authentication
- Real-time delivery notifications
- Location-based volunteer assignment
- Advanced impact analytics
- Persistent database integration

## Project Goal

To make winter relief distribution more organized, transparent, and accessible by connecting people who want to help with communities that need support.

---

**Built with the goal of making every donation count.** ❤️
