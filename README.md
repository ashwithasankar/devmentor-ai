DevMentor AI
DevMentor AI is a full-stack programming-learning platform that helps learners study courses, track progress, practise topics, work through guided projects, and get support from an AI programming mentor.
Live Demo
- Frontend: https://devmentor-ai-eta.vercel.app
- Backend API: https://devmentor-ai-server.onrender.com
- Health check: https://devmentor-ai-server.onrender.com/api/health
- GitHub: https://github.com/ashwithasankar/devmentor-ai
Implemented Features
Authentication
- User registration and login.
- Password hashing with bcryptjs.
- JWT-based authentication.
- HTTP-only authentication cookie.
- Protected frontend routes and authenticated API endpoints.
- Current-user session check and logout.
Learning Platform
- Learner dashboard.
- Course catalogue and course details.
- Course enrolment.
- Structured courses, modules, and topics.
- Topic learning status and course progress tracking.
Coding Practice
- Topic-based coding practice questions.
- Question detail and code submission flows.
- Submission checking and practice-attempt tracking.
Guided Projects
- Searchable and filterable project catalogue.
- Project details and guided workspace.
- Per-user project progress.
- Milestone and checklist tracking.
AI Mentor
- AI programming mentor chat powered by Google Gemini.
- Context-aware prompts using course, topic, and programming-language details.
- Recent conversation context included in mentor requests.
- Learning guidance and suggested next steps.
User Interface
- React-based responsive interface.
- English, Tamil, and Hindi language preference support using i18next.
- Protected navigation for signed-in users.
Technology Stack
Layer	Technologies
Frontend	React 18, Vite, React Router, Axios
UI	Tailwind CSS/PostCSS, Framer Motion, React Icons
Internationalisation	i18next, react-i18next
Backend	Node.js, Express
Database	MongoDB Atlas, Prisma ORM
Authentication	JWT, bcryptjs, HTTP-only cookies
AI	Google Gemini API
Deployment	Vercel (frontend), Render (backend)


Screenshots
Add screenshots captured from the deployed application to docs/screenshots/. Suggested filenames:
Screen	File
Home / landing page	docs/screenshots/home.png
Register	docs/screenshots/register.png
Login	docs/screenshots/login.png
Learner dashboard	docs/screenshots/dashboard.png
Courses / learning roadmap	docs/screenshots/courses.png
Guided projects	docs/screenshots/projects.png
AI mentor	docs/screenshots/ai-mentor.png


Example after adding an image:
![Learner dashboard](docs/screenshots/dashboard.png)
Do not include passwords, API keys, authentication tokens, or private user information in screenshots.
Authentication Testing
Confirmed during deployment hand-off: The deployed registration/login flow was tested and the user confirmed that it was working.

Use this regression checklist. Do not mark a test as passed until it has actually been run.
Test case	Expected result	Status
Register with valid details	Account is created and authenticated response is returned	Confirmed working in deployment hand-off
Register with missing fields	Validation error is shown	Not independently verified
Register with password shorter than 6 characters	Validation error is shown	Not independently verified
Register with an existing email	Registration is rejected	Not independently verified
Login with valid credentials	User is authenticated	Confirmed working in deployment hand-off
Login with incorrect credentials	Invalid-credentials error is returned	Not independently verified
Open a protected route while logged out	User is redirected to a public route	Not independently verified
Call a protected API without a valid token	API rejects the request	Not independently verified
Refresh after login	Session is checked using the authentication cookie	Not independently verified
Logout	Authentication cookie is cleared	Not independently verified


Project Structure
devmentor-ai/
├── client/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── data/
│       ├── pages/
│       └── services/
└── server/
    ├── config/
    ├── controllers/
    ├── middleware/
    ├── prisma/
    ├── routes/
    ├── services/
    ├── .env.example
    └── index.js
Run Locally
Prerequisites
- Node.js 18 or later
- npm
- MongoDB database
- Google Gemini API key for AI mentor functionality
1. Clone the repository
git clone https://github.com/ashwithasankar/devmentor-ai.git
cd devmentor-ai
2. Configure and run the backend
cd server
npm install
Create server/.env using server/.env.example as a reference:
PORT=5000
CLIENT_URL=http://localhost:5173
DATABASE_URL="your-mongodb-connection-string"
JWT_SECRET="your-long-random-secret"
GEMINI_API_KEY="your-gemini-api-key"
Start the backend:
npm start
3. Configure and run the frontend
Open a second terminal:
cd client
npm install
Create client/.env:
VITE_API_BASE_URL=http://localhost:5000/api
Start the frontend:
npm run dev
The Vite development server normally runs at http://localhost:5173.
Deployment Configuration
Vercel — Frontend
Set this environment variable:
Variable	Value
VITE_API_BASE_URL	https://devmentor-ai-server.onrender.com/api


Redeploy the frontend after changing environment variables.
Render — Backend
Configure these environment variables in the Render service:
Variable	Purpose
CLIENT_URL	Exact deployed Vercel frontend origin
DATABASE_URL	MongoDB Atlas connection string used by Prisma
JWT_SECRET	Private secret used to sign and verify JWTs
GEMINI_API_KEY	API key used by the AI mentor
PORT	Render provides the service port; the app also has a fallback


Never commit real credentials to GitHub or include them in this README.
Important Notes
- The backend requires JWT_SECRET and DATABASE_URL at startup.
- AI mentor requests require a valid GEMINI_API_KEY.
- The deployed frontend uses VITE_API_BASE_URL to connect to the Render API.
- Add the actual screenshot files listed above before considering the screenshots section complete.
Author
Ashwitha Sankar
- GitHub: https://github.com/ashwithasankar
- LinkedIn: https://www.linkedin.com/in/ashwitha-sankar-1762a3294
