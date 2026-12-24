# LanguagePrep – Gamified German Learning Web App

LanguagePrep is a gamified language-learning web application that helps beginners learn German through interactive lessons, exercises, progress tracking, and daily learning goals.

## Live Demo

- **Frontend:** https://language-prep-chi.vercel.app/
- **Backend API:** https://languageprep-backend.onrender.com
- **GitHub Repository:** https://github.com/abhisheksharma2003/LanguagePrep

## Features

- User registration and login with JWT authentication.
- German language learning path.
- Sequential lesson unlocking.
- Interactive exercises:
  - Multiple Choice Translation
  - Match the Pairs
  - Fill in the Blanks
- Instant feedback on submitted answers.
- XP points and daily learning goals.
- Daily streak tracking.
- Hearts system.
- Review queue for incorrect answers.
- AI-powered explanations for incorrect answers using Google Gemini.
- Responsive user interface.

## Tech Stack

**Frontend**
- React.js
- Vite
- React Router DOM
- Axios
- CSS

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs
- Google Gemini API

**Deployment**
- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas

## Project Structure

```text
LanguagePrep/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── seed/
│   │   ├── services/
│   │   └── utils/
│   ├── server.js
│   └── package.json
│
└── README.md
```

## Local Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or local MongoDB
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/abhisheksharma2003/LanguagePrep.git
cd LanguagePrep
```

### 2. Setup Backend

```bash
cd server
npm install
```

Create a `.env` file inside the server folder:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=your_token_expiry
GEMINI_API_KEY=your_gemini_api_key
```

Start the backend:

```bash
npm run dev
```

### 3. Setup Frontend

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the client folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

### 4. Seed Initial Learning Data

From the server directory, run:

```bash
node src/seed/seedData.js
```

This inserts the initial German learning unit, lessons, and exercises into MongoDB.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Login a user |
| GET | `/api/users/me` | Get current user |
| PATCH | `/api/users/preferences` | Update learning preferences |
| GET | `/api/users/progress` | Get user progress |
| GET | `/api/learning-path` | Get learning path |
| GET | `/api/lessons/:id` | Get lesson details |
| POST | `/api/lessons/:id/complete` | Complete a lesson |
| POST | `/api/exercises/:id/submit` | Submit exercise answer |
| GET | `/api/review` | Get pending review questions |
| POST | `/api/review/:id/submit` | Submit review answer |
| POST | `/api/ai/explain/:reviewId` | Generate AI explanation |

Protected endpoints require a JWT Bearer token in the Authorization header.

## Test Login Credentials

A test account can be created using the Signup page.

- **Email:** languageprep.demo@gmail.com
- **Password:** languageprep@1234

Do not commit personal passwords, API keys, or database credentials to this repository.

## Known Limitations

- The initial learning content focuses on beginner-level German.
- AI explanations depend on the availability of the Google Gemini API.
- Additional languages and advanced learning content can be added in future versions.

## Future Improvements

- Add more languages and learning levels.
- Expand the lesson and exercise library.
- Improve spaced repetition.
- Add leaderboard functionality.
- Add speaking and pronunciation exercises.

---

**Built with React, Node.js, Express, and MongoDB.**