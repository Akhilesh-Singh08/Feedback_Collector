# Online Feedback Collector

A role-based feedback management system for colleges and universities.

This project allows students to submit structured feedback for assigned subject offerings, while deans and admins can review summaries and perform administrative actions.

## Overview

Online Feedback Collector is split into:

- Backend API (Node.js + Express + MySQL)
- Frontend UI (HTML, CSS, Vanilla JavaScript)

The platform supports three roles:

- STUDENT: View assigned offerings and submit feedback
- DEAN: View term-wise and question-wise summary reports
- ADMIN: Reset user passwords and update student emails

## Key Features

- Role-based login and page redirection
- Student dashboard with assigned faculty/subjects
- Feedback submission with validation and duplicate prevention
- Dean dashboard with term summary and question-wise analytics
- Admin dashboard for controlled user management actions
- Audit logging for admin operations

## Tech Stack

### Backend

- Node.js
- Express
- MySQL (mysql2/promise)
- dotenv
- cors
- nodemon (dev)

### Frontend

- HTML5
- CSS3
- Vanilla JavaScript (modular page scripts)

## Project Structure

```text
Feedback_Collector/
|-- Backend/
|   |-- package.json
|   |-- server.js
|   |-- config/
|   |   `-- db.js
|   |-- controllers/
|   |   |-- adminController.js
|   |   |-- authController.js
|   |   |-- deanController.js
|   |   |-- feedbackController.js
|   |   `-- studentController.js
|   `-- routes/
|       |-- adminRoutes.js
|       |-- authRoutes.js
|       |-- deanRoutes.js
|       |-- feedbackRoutes.js
|       `-- studentRoutes.js
`-- Frontend/
    |-- index.html
    |-- student.html
    |-- feedback.html
    |-- dean.html
    |-- admin.html
    |-- css/
    |   `-- styles.css
    `-- js/
        |-- common.js
        |-- login.js
        |-- student.js
        |-- feedback.js
        |-- dean.js
        `-- admin.js
```

## How It Works

### Student Flow

1. Student logs in.
2. Student dashboard fetches profile, assigned offerings, and feedback status.
3. Student opens feedback form for an offering.
4. System validates:
   - active feedback cycle
   - student eligibility for selected offering
   - rating range (1-5)
   - no duplicate submission for cycle/offering
5. Responses are saved in submission and response tables.

### Dean Flow

1. Dean loads term summary by Term ID.
2. Dashboard shows offering-level metrics:
   - responses
   - average
   - min
   - max
3. Dean drills down to question-wise summary using Offering ID.

### Admin Flow

1. Admin resets target user password.
2. Admin updates student email.
3. System records actions in audit tables.

## API Reference

Base URL: `http://localhost:5000`

### Health

- GET `/` - Service status text
- GET `/test-db` - Verifies database connection

### Auth

- POST `/api/auth/login`
  - Body: `{ "username": "...", "password": "..." }`
- PUT `/api/auth/change-password`
  - Body: `{ "userId": number, "currentPassword": "...", "newPassword": "..." }`

### Student

- GET `/api/student/profile/:studentId`
- GET `/api/student/assigned-faculty/:studentId`
- GET `/api/student/feedback-status/:studentId/:feedbackCycleId`

### Feedback

- GET `/api/feedback/form/active`
- GET `/api/feedback/questions/:formId`
- POST `/api/feedback/submit`
  - Body:

```json
{
  "feedback_cycle_id": 1,
  "student_id": 153001,
  "offering_id": 5001,
  "responses": [
    { "question_id": 1, "rating_value": 4 },
    { "question_id": 2, "rating_value": 5 }
  ]
}
```

### Dean

- GET `/api/dean/summary/:termId`
- GET `/api/dean/question-summary/:offeringId`

### Admin

- PUT `/api/admin/reset-password`
  - Body: `{ "adminUserId": number, "targetUserId": number, "newPassword": "..." }`
- PUT `/api/admin/update-student-email`
  - Body: `{ "adminUserId": number, "studentId": number, "newEmail": "..." }`

## Database Configuration

Create `Backend/.env`:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=your_mysql_user
DB_PASSWORD=your_mysql_password
DB_NAME=your_database_name
```

Backend reads environment variables in `Backend/config/db.js`.

## Expected Core Tables

The API logic references the following core tables:

- system_user, system_role
- student, faculty
- class_section, student_enrollment
- department, program
- subject, subject_offering
- academic_term, feedback_cycle
- feedback_form, question
- feedback_submission, feedback_response
- password_reset_audit, email_update_audit

## Local Setup

### 1. Install Backend Dependencies

```bash
cd Backend
npm install
```

### 2. Configure Environment

- Create `Backend/.env` using the sample above.
- Ensure MySQL is running and schema/data are available.

### 3. Run Backend API

```bash
npm run dev
```

or

```bash
npm start
```

API starts on `http://localhost:5000` by default.

### 4. Open Frontend

Open `Frontend/index.html` in a browser.

Note: Frontend API base URL is set in `Frontend/js/common.js` as:

```js
const API_BASE_URL = "http://localhost:5000";
```

If your backend runs on a different host/port, update this value.

## Demo Notes

- The login page includes a Fill Demo button that populates admin credentials in the form.
- Role redirects are automatic after successful login.

## Screenshots

### Login Page

![Login Page](Screenshot/login-page.png)

### Student Dashboard

![Student Dashboard](Screenshot/student-dashboard.png)

### Feedback Form

![Feedback Form](Screenshot/feedback-form.png)

### Dean Dashboard

![Dean Dashboard](Screenshot/dean-dashboard.png)

### Admin Dashboard

![Admin Dashboard](Screenshot/admin-dashboard.png)

## Validation and Business Rules Implemented

- Required payload checks on all write operations
- Email format validation for admin email updates
- Rating must be numeric and between 1 and 5
- Student can submit feedback only for eligible offerings
- Duplicate feedback submission per cycle/offering is blocked
- Feedback cycle must be OPEN before submission
- Admin-only checks for reset/update endpoints

## Security Note

Current login/password comparison is direct against stored password values (`password_hash` field is compared as plain text in code).

For production hardening, migrate to:

- bcrypt (or Argon2) password hashing
- JWT or secure server-side session authentication
- route-level auth middleware and RBAC enforcement
- HTTPS and stricter CORS policy
- rate limiting for login and sensitive endpoints

## Troubleshooting

- If login works but dashboard calls fail, verify backend is running on port 5000.
- If API returns DB errors, check `.env` values and MySQL availability.
- Use `GET /test-db` to confirm database connectivity.
- If dean question-wise summary is empty, verify the selected Offering ID has feedback submissions.

## Future Improvements

- Add migration scripts and schema SQL in repository
- Add unit/integration tests
- Add API docs via Swagger/OpenAPI
- Add proper auth middleware and token management
- Add deployment configs (Docker, CI/CD)


