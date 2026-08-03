# Eventify – Crowd-Verified Campus Event Platform

Eventify is a student-powered campus event discovery platform where students can report upcoming college events and businesses can provide event-specific offers to campus communities.

The platform rewards students for discovering and reporting events early while helping businesses connect with students attending those events.

## Live Demo

Frontend: https://eventify-seven-murex.vercel.app

Backend API: https://eventify-backend-1i56.onrender.com

## Features

### Student Features

- Discover upcoming college events
- Search events by college name
- Submit new campus events
- Earn reward points for reporting events
- View submitted events from the student profile
- Track points earned through event contributions
- View event-specific business offers
- Compete on the event reporter leaderboard

### Business Features

- Browse available college events
- Submit targeted offers for specific events
- Connect offers with relevant campus communities
- View offers associated with individual events

### Platform Features

- Event discovery across colleges
- Multi-user event reporting
- Reward system for early event reporters
- Event-wise leaderboard
- Trending events based on business offers
- Student and business authentication
- Role-based navigation and functionality
- Responsive dark-themed user interface

## Reward System

Eventify encourages students to report useful campus information early.

For each event:

| Reporter Position | Reward |
| --- | ---: |
| 1st Reporter | 50 points |
| 2nd Reporter | 30 points |
| 3rd Reporter | 20 points |

Duplicate submissions from the same student are prevented.

## Tech Stack

### Frontend

- React
- Vite
- Tailwind CSS
- React Router
- JavaScript (ES6+)

### Backend

- Node.js
- Express.js
- REST API
- bcrypt
- Mongoose

### Database

- MongoDB Atlas

### Deployment

- Vercel – Frontend
- Render – Backend
- MongoDB Atlas – Cloud Database

## Architecture

```text
                    Eventify
                       |
              React + Vite Frontend
                       |
                    Vercel
                       |
                    REST API
                       |
               Node.js + Express
                       |
                    Render
                       |
                 MongoDB Atlas
```

## Project Structure

```text
Eventify/
|
├── backend/
|   ├── models/
|   ├── server.js
|   └── package.json
|
└── frontend/
    ├── public/
    |
    ├── src/
    |   ├── components/
    |   |   ├── layout/
    |   |   |   ├── Navbar.jsx
    |   |   |   └── Footer.jsx
    |   |   |
    |   |   └── ui/
    |   |       ├── Button.jsx
    |   |       ├── Input.jsx
    |   |       └── EventCard.jsx
    |   |
    |   ├── pages/
    |   |   ├── Home.jsx
    |   |   ├── EventDetails.jsx
    |   |   ├── Login.jsx
    |   |   ├── Signup.jsx
    |   |   ├── SubmitEvent.jsx
    |   |   ├── SubmitOffer.jsx
    |   |   ├── Leaderboard.jsx
    |   |   └── Profile.jsx
    |   |
    |   ├── services/
    |   |   └── api.js
    |   |
    |   ├── utils/
    |   |   └── auth.js
    |   |
    |   ├── App.jsx
    |   ├── index.css
    |   └── main.jsx
    |
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── vercel.json
```

## How Eventify Works

1. A student creates an account and logs into Eventify.
2. Students discover events reported across different colleges.
3. A student can submit information about an upcoming campus event.
4. Eventify checks whether the event has already been reported.
5. Early reporters receive reward points based on their reporting position.
6. Businesses can log in and select existing events.
7. Businesses submit event-specific offers for students.
8. Students can open an event to view the available offers.
9. Trending events are identified based on business offer activity.
10. Leaderboards highlight active event contributors.

## API Endpoints

### Events

```text
GET  /events
POST /add-event
GET  /trending
GET  /event-leaderboard
```

### Offers

```text
POST /add-offer
GET  /offers/:eventId
```

### Authentication

```text
POST /signup
POST /login
```

### Profile

```text
GET /profile/:email
```

## Running Locally

### 1. Clone the repository

```bash
git clone https://github.com/mosaqhibkhan/Eventify.git
cd Eventify
```

### 2. Start the backend

```bash
cd backend
npm install
node server.js
```

The backend runs on:

```text
http://localhost:5000
```

### 3. Configure the frontend

Navigate to the frontend:

```bash
cd ../frontend
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:5000
```

For the deployed backend, use:

```env
VITE_API_URL=https://eventify-backend-1i56.onrender.com
```

### 4. Start the React frontend

```bash
npm install
npm run dev
```

Vite will provide the local development URL.

## Production Build

To generate an optimized production build:

```bash
cd frontend
npm run build
```

The generated production files are placed inside:

```text
frontend/dist/
```

## Environment Variables

### Frontend

```env
VITE_API_URL=your_backend_url
```

### Backend

```env
MONGO_URI=your_mongodb_connection_string
```

Sensitive environment variables should never be committed to the repository.

## Future Improvements

- Email verification and password recovery
- JWT-based authentication
- Protected frontend routes
- Advanced event verification system
- Event categories and filters
- College-specific feeds
- Real-time event notifications
- Business/vendor analytics dashboard
- AI-based event popularity prediction
- Map-based event discovery
- Mobile application
- Event images and media uploads

## Author

**Mohammed Saqhib Uddin Khan**

Information Science and Engineering Student

GitHub: https://github.com/mosaqhibkhan

LinkedIn: https://www.linkedin.com/in/mohammed-saqhib-uddin-khan