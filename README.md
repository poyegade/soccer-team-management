# Soccer Team Management System

A web application designed to help soccer coaches manage their teams, players, schedules, and attendance in one place.

## Project Overview

The Soccer Team Management System provides coaches with a centralized platform to organize team activities and manage player information. The project is inspired by real-world youth soccer coaching experiences.

## Features

- **Dashboard:** View an overview of team activities.
- **Player Management:** Add and manage player information.
- **Schedule Management:** Create and manage training sessions and matches.
- **Attendance Tracking:** Record whether players are present, absent, or late.
- **Database Integration:** Store application data using MongoDB.

## Technologies Used

### Frontend
- React
- Vite
- JavaScript
- CSS

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose

### Development and Deployment Tools
- Docker
- Docker Compose
- GitHub
- GitHub Actions

## Project Structure

```text
soccer-team-management/
├── client/                 # React frontend
├── server/                 # Express backend
│   ├── models/             # MongoDB models
│   ├── routes/             # API routes
│   └── server.js           # Backend entry point
├── .github/
│   └── workflows/
│       └── ci.yml          # GitHub Actions workflow
├── docker-compose.yml
└── README.md
```

## Running the Application with Docker

### Requirements
- Docker Desktop
- Git

### Instructions

1. Clone the repository:

```bash
git clone https://github.com/poyegade/soccer-team-management.git
```

2. Navigate into the project:

```bash
cd soccer-team-management
```

3. Create a `server/.env` file and configure your MongoDB connection:

```text
MONGO_URI=your_mongodb_connection_string
PORT=5000
```

4. Start the application:

```bash
docker compose up --build
```

5. Open the application:

- Frontend: http://localhost:5173
- Backend: http://localhost:5000/api/status

## Continuous Integration

GitHub Actions automatically runs when changes are pushed to the main branch or when a pull request targets main.

The workflow:
- Installs backend dependencies.
- Checks backend JavaScript syntax.
- Installs frontend dependencies.
- Builds the React frontend.
- Builds the backend Docker image.
- Builds the frontend Docker image.

## Project Status

The application currently includes working player management, schedule management, and attendance tracking features. Both frontend and backend services run successfully using Docker Compose.

Automated build checks are configured through GitHub Actions.

## Developer

**Patric Oyegade**

GitHub: [poyegade](https://github.com/poyegade)

## AI Assistance

AI tools were used as development support for troubleshooting, understanding technologies, debugging errors, and improving project documentation. All implementation and testing decisions were reviewed during development.

## Live Deployment

The Soccer Team Management System is successfully deployed on Render using separate frontend and backend services.

- **Live Application:** https://soccer-team-management-1.onrender.com
- **Backend API:** https://soccer-team-management-c1f2.onrender.com
- **API Status:** https://soccer-team-management-c1f2.onrender.com/api/status

### Deployment Status

- React frontend deployed successfully.
- Node.js and Express backend deployed successfully.
- MongoDB Atlas connected successfully.
- Player Management tested online.
- Schedule Management tested online.
- Attendance Tracking tested online.
- Database persistence verified.

### Cloud Deployment Limitation

Due to Google Cloud account permission restrictions, Render was used as an alternative hosting platform. The application is publicly accessible and its core features have been manually tested.

GitHub Actions automates code checks and Docker image builds, while Render hosts the live application.