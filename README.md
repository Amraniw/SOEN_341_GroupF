# CareerConnect

## Team Members

- Rayane Lkotbi | 40330437
- Carla Sophia Reis Lopez | 40262300
- Wassim Amrani | 40282136
- Suheil Almouhassel | 40285426
- Adam El Fadil | 40340176
- Sadek Massinissa Abderaouf | 40327548

## Project Description

CareerConnect is a web-based job search and application tracking platform designed to help job seekers organize and manage their job-search activities in one centralized system.

The platform allows users to manage profiles and resumes, search and filter job opportunities, submit applications, track application progress, and receive AI-assisted career recommendations. Recruiters can create and manage job postings, review applicants, and update application statuses.

## Identified Problem

Job seekers often manage their job search across multiple websites, emails, documents, and spreadsheets. This can make it difficult to track job opportunities, application statuses, resumes, and deadlines.

## Proposed Solution

CareerConnect provides a centralized platform for managing job-search and recruitment activities, supported by application analytics, notifications, and AI-enhanced functionality.

## Main Users

- Job Seekers
- Recruiters

## Implemented Features

- User registration, authentication, and two-factor authentication
- User profile management
- Resume upload, viewing, and management
- Job posting management
- Job search and filtering
- Job application submission
- Application status tracking:
  - Applied
  - Under Review
  - Interview
  - Offered
  - Rejected
- Job-seeker and recruiter dashboards
- Application analytics and history
- Notifications and application deadline reminders
- AI-Powered Resume Feedback
- AI Job Recommendations
- AI-Powered Job Description Writer
- Dark mode

## Technologies

- Version Control: Git and GitHub
- Frontend: HTML, CSS, JavaScript
- Backend: Node.js, Express.js
- Database: SQLite
- Authentication: bcrypt, cookie-based sessions, and 2FA
- File Upload: Multer
- Generative AI: OpenAI API
- Testing: Node.js Test Runner and Supertest
- Continuous Integration: GitHub Actions
- Static Analysis: ESLint
- AI Development Tools: ChatGPT, Codex, Claude

## Setup Instructions

### Prerequisites

- Git
- Node.js 22.13 or later
- npm
- OpenAI API key for AI-enhanced features

### Installation

```bash
git clone https://github.com/Amraniw/SOEN_341_GroupF.git
cd SOEN_341_GroupF
npm ci
```

### AI Configuration

Set the `OPENAI_API_KEY` environment variable before starting the application to enable AI features. Never commit API keys to the repository.

### Running the Application

```bash
npm start
```

For development mode with automatic server restarts:

```bash
npm run dev
```

Open the application at http://localhost:3000.

## Testing and Quality Assurance

Run automated tests:

```bash
npm test
```

Run static analysis:

```bash
npm run lint
```

GitHub Actions automatically executes both checks on pushes to `main` and pull requests targeting `main`, using Node.js 22 and 24.

The Sprint 4 integration passed 283 automated tests and ESLint without reported errors or warnings.

- [CI Workflow](.github/workflows/node.js.yml)
- [Coding Standards](Documentation/Coding_Standards.md)
- [Static Analysis and Maintenance Report](Documentation/Static_Analysis_and_Maintenance.md)
- [Sprint 4 Integration Pull Request](https://github.com/Amraniw/SOEN_341_GroupF/pull/221)

## Project Documentation

- [Project Wiki](https://github.com/Amraniw/SOEN_341_GroupF/wiki)
- [User Cases](Documentation/Use_Cases.md)
- [Sprint Deliverables](Sprint%20Deliverables)
- [Meeting Minutes](Meeting%20Minutes)
- [AI Usage Logs](AI_Log)
- [GitHub Issues](https://github.com/Amraniw/SOEN_341_GroupF/issues)
- [GitHub Projects](https://github.com/Amraniw/SOEN_341_GroupF/projects)

