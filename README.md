# Eventify – Crowd-Verified Campus Event Platform

Eventify is a student-powered campus event discovery platform where students can report upcoming college events and businesses can provide event-specific offers to campus communities.

The platform rewards students for reporting events early and helps businesses connect with students attending those events.

## Live Demo

* **Frontend:** https://eventify-seven-murex.vercel.app
* **Backend API:** https://eventify-backend-1i56.onrender.com
* **GitHub Repository:** https://github.com/mosaqhibkhan/Eventify

## Features

### Student Features

* Discover upcoming college events.
* Search events by college name.
* Submit new campus events.
* Earn reward points for reporting events.
* View submitted events through a student profile.
* Track points earned from event contributions.
* View business offers associated with events.
* Compete with other students on the event reporter leaderboard.

### Business Features

* Browse available college events.
* Submit offers for specific events.
* Reach students in relevant campus communities.
* View offers associated with individual events.

### Platform Features

* Event discovery across multiple colleges.
* Community-driven event reporting.
* Reward system for early reporters.
* Event-wise reporter leaderboard.
* Trending events based on business offer activity.
* Separate authentication and functionality for students and businesses.
* Responsive dark-themed user interface.

## Reward System

Eventify rewards students for being among the first to report a campus event.

| Reporter Position |    Reward |
| ----------------- | --------: |
| 1st Reporter      | 50 points |
| 2nd Reporter      | 30 points |
| 3rd Reporter      | 20 points |
| Other Reporters   |  0 points |

### Preventing Duplicate Rewards

Eventify prevents the same student from receiving multiple rewards for reporting the same event.

* Events are matched using the college, event name, and event date, with case and whitespace differences normalized.
* A unique MongoDB index helps prevent duplicate event records.
* Atomic database updates handle concurrent submissions.
* Reward points are calculated from each student's reporting position rather than stored separately, preventing a retried request from awarding the same reward twice.

## Security

The backend includes several security measures:

* **JWT authentication:** Uses HS256 tokens with a two-hour expiry.
* **Token-based authorization:** Protected endpoints require an `Authorization: Bearer <token>` header.
* **Role-based access control:** Only students can submit events, and only businesses can submit offers.
* **Password protection:** Passwords are hashed using bcrypt.
* **Input validation:** Requests are validated on the server.
* **Rate limiting:** Login and signup endpoints are rate-limited.
* **Restricted CORS:** Cross-origin requests are limited to configured origins.
* **Protected user information:** Public responses do not expose email addresses, and leaderboard names are masked.

The frontend stores authentication tokens in `sessionStorage`.

## Tech Stack

### Frontend

* React
* Vite
* Tailwind CSS
* React Router
* JavaScript (ES6+)

### Backend

* Node.js
* Express.js
* REST API
* Mongoose
* bcrypt
* jsonwebtoken
* express-rate-limit

### Database

* MongoDB Atlas

### Testing

* Node.js built-in test runner
* mongodb-memory-server
* Vitest
* React Testing Library
* jsdom

### Deployment

* **Frontend:** Vercel
* **Backend:** Render
* **Database:** MongoDB Atlas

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
|   ├── config/         # Environment loading and database connection
|   ├── controllers/    # Auth, events, offers, and profile handlers
|   ├── middleware/     # Authentication, rate limiting, error handling
|   ├── models/         # Mongoose schemas
|   ├── routes/         # API route definitions
|   ├── scripts/        # Data migration scripts
|   ├── tests/          # Backend API tests
|   ├── utils/          # Validation, rewards, normalization, serializers
|   ├── app.js          # Express application
|   ├── server.js       # Server entry point
|   ├── .env.example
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

1. A student creates an account and logs in.
2. Students browse upcoming events reported across different colleges.
3. A student submits information about an upcoming campus event.
4. The backend checks whether the event has already been reported.
5. Eligible early reporters receive points according to their reporting position.
6. Businesses log in and browse available events.
7. A business submits an offer linked to a specific event.
8. Students open the event details page to view available offers.
9. Events with more business offers can appear in the trending events section.
10. The leaderboard displays student contributions and reporting activity.

## API Endpoints

Protected endpoints require the following HTTP header:

```http
Authorization: Bearer <token>
```

The authentication endpoints return a token after successful signup or login.

### Events

| Method | Endpoint                          | Access  | Description                                 |
| ------ | --------------------------------- | ------- | ------------------------------------------- |
| GET    | `/events?page=1&limit=12&search=` | Public  | Retrieve and search events with pagination  |
| GET    | `/events/:id`                     | Public  | Retrieve event details                      |
| POST   | `/add-event`                      | Student | Submit a new event                          |
| GET    | `/trending`                       | Public  | Retrieve the top five events by offer count |
| GET    | `/event-leaderboard?page=&limit=` | Public  | Retrieve the event reporter leaderboard     |

**Pagination limits:**

* Events: Maximum 50 records per page.
* Leaderboard: Maximum 100 records per page.

### Offers

| Method | Endpoint           | Access   | Description                              |
| ------ | ------------------ | -------- | ---------------------------------------- |
| POST   | `/add-offer`       | Business | Submit an offer for an event             |
| GET    | `/offers/:eventId` | Public   | Retrieve offers associated with an event |

### Authentication

| Method | Endpoint  | Access               | Description                      |
| ------ | --------- | -------------------- | -------------------------------- |
| POST   | `/signup` | Public, rate-limited | Register a new account           |
| POST   | `/login`  | Public, rate-limited | Authenticate an existing account |

### Profile

| Method | Endpoint      | Access              | Description                         |
| ------ | ------------- | ------------------- | ----------------------------------- |
| GET    | `/profile/me` | Authenticated users | Retrieve the current user's profile |

## Running the Project Locally

### Prerequisites

Install the following before running the project:

* Node.js and npm
* Git
* A MongoDB Atlas account or another compatible MongoDB deployment

### 1. Clone the Repository

```bash
git clone https://github.com/mosaqhibkhan/Eventify.git
cd Eventify
```

### 2. Configure and Start the Backend

Navigate to the backend directory:

```bash
cd backend
npm install
```

Create a `.env` file from the example:

```bash
cp .env.example .env
```

On Windows PowerShell, you can use:

```powershell
Copy-Item .env.example .env
```

Configure the required environment variables in `backend/.env`, including your MongoDB connection string and JWT secret.

Start the backend:

```bash
npm run dev
```

Alternatively, use the production start script:

```bash
npm start
```

The backend runs at:

```text
http://localhost:5000
```

The available scripts depend on the configuration in `backend/package.json`.

### 3. Configure the Frontend

Open a second terminal and navigate to the frontend directory from the project root:

```bash
cd frontend
npm install
```

Create a `.env` file in the `frontend` directory with the following configuration:

```env
VITE_API_URL=http://localhost:5000
```

To use the deployed backend instead, configure:

```env
VITE_API_URL=https://eventify-backend-1i56.onrender.com
```

Use the local URL when testing against your local backend and the deployed URL when using the production backend.

### 4. Start the Frontend

From the `frontend` directory, run:

```bash
npm run dev
```

Vite will display the local development URL in the terminal.

Open that URL in your browser to access Eventify.

## Production Build

To create an optimized frontend build, run:

```bash
cd frontend
npm install
npm run build
```

The generated production files are placed in:

```text
frontend/dist/
```

## Environment Variables

### Frontend

Configure these variables in `frontend/.env`:

```env
VITE_API_URL=your_backend_url
```

For local development:

```env
VITE_API_URL=http://localhost:5000
```

### Backend

Refer to `backend/.env.example` for the complete configuration.

The following variables are used by the backend:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_random_secret_of_at_least_32_characters
JWT_EXPIRES_IN=2h
CORS_ORIGINS=https://your-frontend.vercel.app
PORT=5000
TRUST_PROXY=1
NODE_ENV=production
```

**Important:**

* Replace the example values with your actual configuration.
* Set `CORS_ORIGINS` to the frontend origins permitted to access the backend in production.
* Configure `TRUST_PROXY` according to your deployment environment.
* Keep database credentials and JWT secrets private.
* Never commit `.env` files or other files containing secrets to GitHub.

The backend requires its mandatory environment variables to be configured before startup.

## Tests and Linting

### Backend Tests

From the project root:

```bash
cd backend
npm test
```

Backend API tests use the Node.js built-in test runner and `mongodb-memory-server` to run against an in-memory MongoDB instance.

The first test run may download the MongoDB binary required by `mongodb-memory-server`.

### Frontend Tests

From the project root:

```bash
cd frontend
npm test
```

Frontend component tests use Vitest, React Testing Library, and jsdom.

### Frontend Linting

From the `frontend` directory:

```bash
npm run lint
```

Run each command from its respective directory.

## Migrating Existing Data

Older databases created before the authentication update may contain dates stored as strings and reporter information stored by email.

Back up the database before running the migration.

Navigate to the backend directory:

```bash
cd backend
```

Run a dry run first:

```bash
npm run migrate
```

The dry run reports the records that would be processed without applying changes.

To apply the migration:

```bash
npm run migrate -- --apply
```

The migration is designed to be rerunnable and does not delete existing records. It also reports duplicate events that may require manual merging.

Review the migration output before proceeding with any manual data changes.

## Future Improvements

Some areas that could be added to future versions include:

* Email verification and password recovery.
* Protected frontend routes.
* A more advanced event verification process.
* Event categories and additional filters.
* College-specific event feeds.
* Real-time event notifications.
* A business analytics dashboard.
* AI-based event popularity prediction.
* Map-based event discovery.
* A dedicated mobile application.
* Event image and media uploads.

## Author

**Mohammed Saqhib Uddin Khan**

Information Science and Engineering Student

* **GitHub:** https://github.com/mosaqhibkhan
* **LinkedIn:** https://www.linkedin.com/in/mohammed-saqhib-uddin-khan
