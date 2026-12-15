# GradFork – Student Career Guidance Platform

**Explore career opportunities. Compare your options. Build your future.**

GradFork is a student career guidance and planning platform designed to help college students make informed decisions about their future. It brings Higher Studies, Government Jobs, and Private Jobs into one platform, allowing students to explore opportunities, compare career paths, receive AI-powered suggestions, and track their preparation through structured roadmaps.

The platform combines rule-based career analysis with Generative AI to provide personalized guidance while keeping important career comparisons independent of AI-generated responses.

---

## 1. Key Features

### User Authentication and Profile Management
- User registration and login.
- Secure password hashing using BCrypt.
- JWT-based authentication and authorization.
- Individual student profiles.
- Protected pages and authenticated API requests.

### Career Opportunity Management
- Explore Higher Studies opportunities.
- Explore Government Job opportunities.
- Explore Private Job opportunities.
- Add, edit, delete, and manage career opportunities.
- Maintain and organize career-related information.

### Career Comparison and Analysis
- Compare Higher Studies, Government Jobs, and Private Jobs.
- Rule-based career suitability analysis.
- Qualification and CGPA matching.
- Skills and career-interest evaluation.
- Identify missing skills and requirements.
- Provide actionable recommendations.

### AI-Powered Suggestions
- Personalized career suggestions.
- Skill improvement recommendations.
- Preparation plans.
- Career path explanations.
- AI integration through OpenRouter API.
- AI responses are displayed with appropriate disclaimers.

### Preparation Roadmap
- Structured preparation stages.
- Track completed and pending activities.
- Add, edit, and delete custom tasks.
- Monitor preparation progress.
- Maintain individual roadmap data.

### Resume Management
- Upload PDF resumes.
- Download and manage uploaded resumes.
- File validation and size restrictions.
- User-specific file access.

---

## 2. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, JavaScript, JSX |
| Build Tool | Vite |
| UI Framework | Bootstrap 5, CSS |
| Routing | React Router |
| State Management | React Hooks, Context API |
| Backend | Java 21, Spring Boot |
| API Development | Spring Web, REST APIs |
| Security | Spring Security, JWT, BCrypt |
| ORM | Spring Data JPA, Hibernate |
| Database | MySQL 8 |
| AI Integration | OpenRouter API |
| Backend Testing | JUnit 5, Mockito |
| Frontend Testing | Jest, React Testing Library |
| Build Management | Maven, npm |

---

## 3. System Architecture

GradFork follows a three-tier architecture consisting of the frontend, backend, and database.

```mermaid
flowchart TD
    A[Student / User] --> B[React Frontend]
    B --> C[Spring Boot REST API]
    C --> D[Spring Security and JWT]
    D --> E[Business Logic and Services]
    E --> F[Spring Data JPA / Hibernate]
    F --> G[(MySQL Database)]
    E --> H[OpenRouter API]
    E --> I[Resume File Storage]
    H --> E
    G --> F
    E --> C
    C --> B
    B --> A
```

### Architecture Overview

- **Frontend:** Provides the user interface and communicates with the backend through REST APIs.
- **Backend:** Handles business logic, authentication, authorization, validation, and API requests.
- **Database:** Stores user information, student profiles, career opportunities, roadmap tasks, and uploaded file metadata.
- **AI Service:** Communicates with OpenRouter through the backend to generate personalized suggestions.
- **File Storage:** Stores uploaded PDF resumes separately from the database.

---

## 4. Project Structure

```text
GradFork/
│
├── README.md
│
├── database/
│   ├── 01_schema.sql
│   ├── 02_sample_data.sql
│   └── 03_query_examples.sql
│
├── backend/
│   ├── pom.xml
│   ├── mvnw
│   ├── mvnw.cmd
│   │
│   └── src/
│       ├── main/
│       │   ├── java/com/gradfork/
│       │   │   ├── bean/
│       │   │   ├── dao/
│       │   │   ├── controller/
│       │   │   ├── config/
│       │   │   ├── security/
│       │   │   ├── exception/
│       │   │   └── ai/
│       │   │
│       │   └── resources/
│       │       └── application.properties
│       │
│       └── test/
│
└── frontend/
    ├── package.json
    ├── index.html
    │
    ├── public/
    │   └── config.js
    │
    └── src/
        ├── components/
        ├── pages/
        ├── context/
        ├── services/
        ├── __tests__/
        ├── careerLogic.js
        ├── roadmapData.js
        ├── App.jsx
        ├── App.css
        ├── index.css
        └── main.jsx
```

---

## 5. Backend Architecture

The backend follows a layered architecture to separate responsibilities and maintain modularity.

| Package | Responsibility |
|---|---|
| `bean` | JPA entities and request/response models |
| `dao` | Spring Data JPA repositories and database operations |
| `controller` | REST API endpoints and request handling |
| `config` | Application configuration, security, and CORS |
| `security` | JWT generation, validation, and authentication filters |
| `exception` | Centralized exception handling |
| `ai` | OpenRouter integration, prompt construction, and response processing |

### Backend Technologies

- Spring Boot for backend application development.
- Spring Web for REST API development.
- Spring Security for authentication and authorization.
- Spring Data JPA for database operations.
- Hibernate as the ORM implementation.
- MySQL for persistent data storage.
- Maven for dependency management and building.

---

## 6. Authentication and Security

GradFork uses JWT-based authentication to protect user-specific resources.

### Authentication Workflow

1. A new user registers through the registration page.
2. The backend validates the submitted information.
3. Passwords are hashed using BCrypt before storage.
4. The user logs in using registered credentials.
5. The backend verifies the credentials and generates a JWT.
6. The frontend stores the authentication token.
7. Subsequent API requests include the JWT in the Authorization header.
8. Spring Security validates the token before granting access to protected resources.

### Security Implementations

- BCrypt password hashing.
- JWT-based stateless authentication.
- Protected REST API endpoints.
- Spring Security filter chain.
- User-specific database queries.
- Input validation and centralized exception handling.
- Environment-based configuration for sensitive credentials.

The authenticated user identity is obtained from the validated security context rather than trusting a user ID supplied by the frontend.

---

## 7. AI Integration – OpenRouter

GradFork integrates Generative AI through the OpenRouter API.

The AI functionality provides additional career guidance based on the student's profile and preferences.

### AI Features

- Career direction suggestions.
- Skill improvement recommendations.
- Preparation plan generation.
- Career path explanations.

### AI Request Workflow

1. The student requests AI-powered guidance from the frontend.
2. The frontend sends a request to the GradFork backend.
3. The backend collects the relevant profile information.
4. The AI service constructs a structured prompt.
5. The backend sends the request to OpenRouter.
6. OpenRouter returns the generated response.
7. The backend processes the response.
8. The frontend displays the suggestions.

### Security Considerations

- The OpenRouter API key is stored on the backend.
- API credentials are supplied through environment variables.
- The API key is never exposed in frontend JavaScript.
- Sensitive authentication information is not included in AI prompts.
- AI-generated recommendations are advisory and do not guarantee admission, employment, or eligibility.

**Note:** Career comparison and suitability scoring use independent rule-based logic. AI suggestions are a separate feature.

---

## 8. Career Comparison Logic

GradFork uses a deterministic, rule-based approach to compare different career paths.

The comparison evaluates the student's profile using the following factors:

| Evaluation Factor | Weight |
|---|---:|
| Qualification | 50 |
| CGPA | 25 |
| Skills | 15 |
| Career Interest | 10 |

The system evaluates available student information against the requirements of different career paths.

### Outputs

- Career match score.
- Qualification compatibility.
- Matching skills.
- Missing skills and requirements.
- Career considerations.
- Suggested next steps.

The comparison logic is implemented separately from the AI integration, ensuring that basic career analysis remains functional even when the AI service is unavailable.

---

## 9. Database Design

GradFork uses MySQL as its relational database.

The database manages user accounts, student profiles, career opportunities, preparation roadmaps, and uploaded file information.

### Main Database Tables

| Table | Purpose |
|---|---|
| `users` | Stores user authentication details |
| `students` | Stores student profile information |
| `higher_studies` | Stores higher education opportunities |
| `government_jobs` | Stores government job opportunities |
| `private_jobs` | Stores private sector opportunities |
| `roadmap_tasks` | Stores preparation roadmap activities |
| `uploaded_files` | Stores uploaded resume metadata |

### Database Relationships

- One user has one student profile.
- One user can have multiple roadmap tasks.
- One user can have multiple uploaded files.
- Career opportunity records are maintained in their respective tables.

Database schema and sample SQL scripts are available in the `database/` directory.

---

## 10. Installation and Setup

### Prerequisites

Install the following before running the application:

- Java Development Kit (JDK) 21.
- Node.js and npm.
- MySQL Server 8.
- Git.
- Spring Tools for Eclipse or another Java IDE.
- Visual Studio Code or another frontend editor.

### Step 1: Clone the Repository

```bash
git clone https://github.com/dushyanth896-cpu/gradfork.git
```

Navigate to the project directory:

```bash
cd gradfork
```

### Step 2: Configure the Database

Start the MySQL server.

Create the database:

```sql
CREATE DATABASE gradfork_v3;
```

Execute the database schema script:

```bash
mysql -u root -p gradfork_v3 < database/01_schema.sql
```

Optional: Load sample data.

```bash
mysql -u root -p gradfork_v3 < database/02_sample_data.sql
```

---

## 11. Environment Configuration

GradFork uses environment variables to manage sensitive configuration values.

Configure the following variables before starting the backend:

| Variable | Description |
|---|---|
| `DB_USERNAME` | MySQL username |
| `DB_PASSWORD` | MySQL password |
| `JWT_SECRET` | Secret used for JWT signing |
| `OPENROUTER_API_KEY` | OpenRouter API key |

Optional configuration:

| Variable | Description |
|---|---|
| `JWT_EXPIRATION_MINUTES` | JWT expiration duration |
| `OPENROUTER_MODEL` | OpenRouter model identifier |
| `UPLOAD_DIR` | Resume storage directory |
| `CORS_ALLOWED_ORIGINS` | Allowed frontend origin |

Example configuration for Git Bash:

```bash
export DB_USERNAME="root"
export DB_PASSWORD="your_mysql_password"
export JWT_SECRET="your_secure_generated_secret"
export OPENROUTER_API_KEY="your_openrouter_api_key"
```

Generate a secure JWT secret using:

```bash
openssl rand -base64 64
```

**Security:** Never commit actual API keys, passwords, JWT secrets, or private environment files to GitHub.

---

## 12. Running the Application

GradFork consists of two independently running applications: the Spring Boot backend and React frontend.

### Backend – Spring Tools for Eclipse

1. Open Spring Tools for Eclipse.
2. Import the `backend` folder as an existing Maven project.
3. Configure the required environment variables in the application's Run Configuration.
4. Locate the main Spring Boot application class.
5. Run the application as a Spring Boot App.

The backend runs at:

```text
http://localhost:8080
```

Alternatively, use the Maven wrapper:

```bash
cd backend
./mvnw spring-boot:run
```

On Windows:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

### Frontend – React and Vite

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The frontend runs at:

```text
http://localhost:5173
```

The frontend API configuration is maintained in:

```text
frontend/public/config.js
```

Make sure the backend is running before testing features that require API communication.

---

## 13. API Endpoints

The backend exposes REST APIs for authentication, profile management, career opportunities, roadmaps, AI suggestions, and resume management.

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/auth/register` | POST | Register a user |
| `/api/auth/login` | POST | Authenticate a user |
| `/api/health` | GET | Check backend health |
| `/api/students/me` | GET, PUT | Manage student profile |
| `/api/higher-studies` | GET, POST | Higher studies operations |
| `/api/government-jobs` | GET, POST | Government job operations |
| `/api/private-jobs` | GET, POST | Private job operations |
| `/api/roadmap` | GET, POST | Roadmap management |
| `/api/ai/career-suggestions` | POST | Career suggestions |
| `/api/ai/skill-suggestions` | POST | Skill recommendations |
| `/api/ai/preparation-plan` | POST | Preparation plans |
| `/api/ai/career-explanation` | POST | Career explanations |
| `/api/files/upload` | POST | Upload resume |
| `/api/files/my-resume` | GET | Retrieve resume information |

Most endpoints require JWT authentication.

Refer to the backend controllers for complete request and response details.

---

## 14. Testing

GradFork uses automated testing frameworks to verify application functionality.

### Backend Testing

**Frameworks:**
- JUnit 5
- Mockito
- H2 for isolated database testing

Run backend tests:

```bash
cd backend
./mvnw test
```

Windows:

```powershell
.\mvnw.cmd test
```

### Frontend Testing

**Frameworks:**
- Jest
- React Testing Library

Run frontend tests:

```bash
cd frontend
npm test
```

### Testing Areas

- User registration and login.
- Authentication and authorization.
- API request handling.
- Student profile management.
- Career opportunity operations.
- Career comparison logic.
- AI response handling.
- Roadmap management.
- Resume validation and upload.

---

## 15. Known Limitations

- AI-generated suggestions may occasionally be inaccurate.
- AI recommendations do not replace official eligibility requirements.
- Career opportunity information depends on the available dataset.
- Resume files currently use local storage.
- JWT authentication uses browser local storage.
- Advanced administrative roles and account recovery functionality are not included.

---

## 16. Future Enhancements

Potential future improvements include:

- Integration with verified career and government recruitment data sources.
- More advanced student performance analytics.
- Personalized learning recommendations.
- Improved career prediction and recommendation models.
- Notifications for application deadlines.
- Cloud-based resume storage.
- Administrative dashboard.
- Enhanced reporting and analytics.

---

## 17. Contributors

GradFork is a collaborative student development project.

Contributors: Add the names and GitHub profiles of all project team members here.

---

## 18. Acknowledgements

- OpenRouter for providing access to AI models.
- Spring Boot and React communities.
- Bootstrap for responsive UI components.
- MySQL for relational database management.

---

**GradFork – Helping students make informed career decisions.**