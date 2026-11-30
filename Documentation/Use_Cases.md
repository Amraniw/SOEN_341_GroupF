# CareerConnect User Cases

These user cases describe the implemented functionality across Sprints 1–4. Cancelled and unimplemented bonus features are excluded.

**Users:** Job Seeker, Recruiter
**Application statuses:** Applied, Under Review, Interview, Offered, Rejected

| User Story | Sprint |
|---|---|
| US-01 User Registration | 1 |
| US-02 User Login | 1–4 |
| US-03 Profile Management | 2 |
| US-04 Resume Management | 1–4 |
| US-05 Job Search and Filtering | 2 |
| US-06 Job Application Submission | 2 |
| US-07 Application Status Tracking | 2 |
| US-08 Recruiter Application Dashboard | 3 |
| US-09 Job Posting Management | 2–3 |
| US-10 Job-Seeker Application Dashboard | 3 |
| US-12 AI Job Recommendations | 4 |
| US-16 Notifications and Reminders | 3 |
| US-17 AI-Powered Resume Feedback | 3–4 |
| US-19 Application Analytics Dashboard | 4 |
| US-20 AI-Powered Job Description Writer | 4 |

---

## US-01 User Registration (Sprint 1)

**As a** new user, **I want** to create an account **so that** I can access CareerConnect.

**Acceptance criteria**
- Register using a name, email, password, and account role.
- Reject invalid inputs and duplicate email addresses.
- Store passwords securely using bcrypt.
- Automatically sign in after successful registration.

---

## US-02 User Login (Sprint 1–4)

**As a** registered user, **I want** secure authentication **so that** I can access my account.

**Acceptance criteria**
- Authenticate valid credentials and reject invalid ones.
- Maintain secure sessions and support logout.
- Enforce role-based access restrictions.
- Support two-factor authentication.

---

## US-03 Profile Management (Sprint 2)

**As a** user, **I want** to manage my professional profile **so that** my information remains accurate.

**Acceptance criteria**
- Create, edit, and save professional information.
- Manage skills, education, experience, and profile pictures.
- Validate profile inputs and persist changes.

---

## US-04 Resume Management (Sprint 1–4)

**As a** job seeker, **I want** to manage my resumes **so that** I can use them when applying.

**Acceptance criteria**
- Upload PDF resumes up to 5 MB.
- View, replace, delete, and select default resumes.
- Restrict private resume access to authorized users.

---

## US-05 Job Search and Filtering (Sprint 2)

**As a** job seeker, **I want** to search and filter job postings **so that** I can discover relevant opportunities.

**Acceptance criteria**
- Search by keyword and filter by location and category.
- Display complete job posting details.
- Exclude closed and expired postings.

---

## US-06 Job Application Submission (Sprint 2)

**As a** job seeker, **I want** to submit applications **so that** recruiters can consider me.

**Acceptance criteria**
- Submit applications with an initial Applied status.
- Preserve submitted resumes and notify recruiters.
- Prevent duplicate, unauthorized, and expired applications.
- Roll back incomplete submissions and preserve previous submission cycles.

---

## US-07 Application Status Tracking (Sprint 2)

**As a** job seeker, **I want** to track application statuses **so that** I can follow my progress.

**Acceptance criteria**
- Display the current application status.
- Record status changes with timestamps.
- Preserve application timelines and previous submission cycles.

---

## US-08 Recruiter Application Dashboard (Sprint 3)

**As a** recruiter, **I want** to review applications **so that** I can manage candidates.

**Acceptance criteria**
- View applicants, professional profiles, and submitted resumes.
- Filter applicants by status.
- Update application statuses and notify candidates.
- Restrict access to applications belonging to owned postings.

---

## US-09 Job Posting Management (Sprint 2–3)

**As a** recruiter, **I want** to manage job postings **so that** I can control recruitment activities.

**Acceptance criteria**
- Create, edit, close, reopen, and delete eligible postings.
- Display posting statistics and application counts.
- Enforce posting ownership and closing dates.
- Preserve postings with existing applications.

---

## US-10 Job-Seeker Application Dashboard (Sprint 3)

**As a** job seeker, **I want** to view my application history **so that** I can organize my job search.

**Acceptance criteria**
- Display applications, statuses, companies, and dates.
- Filter applications by status.
- Preserve complete application history independently of analytics filters.

---

## US-12 AI Job Recommendations (Sprint 4)

**As a** job seeker, **I want** personalized AI job recommendations **so that** I can discover relevant opportunities.

**Acceptance criteria**
- Generate recommendations using resumes and professional profiles.
- Recommend only existing, available job postings.
- Display alignment, strengths, and supporting evidence.
- Reject unsupported recommendations and handle AI failures.

---

## US-16 Notifications and Reminders (Sprint 3)

**As a** user, **I want** notifications and reminders **so that** I remain informed.

**Acceptance criteria**
- Notify users of application updates and interview invitations.
- Notify recruiters of new applications.
- Provide matching-job notifications and deadline reminders.
- Display and manage unread notifications.

---

## US-17 AI-Powered Resume Feedback (Sprint 3–4)

**As a** job seeker, **I want** AI-generated resume feedback **so that** I can improve my resume.

**Acceptance criteria**
- Analyze an authorized, saved resume.
- Generate candidate summaries, aligned roles, strengths, and improvements.
- Reject invalid documents and avoid unsupported information.
- Handle AI provider failures and timeouts.

---

## US-19 Application Analytics Dashboard (Sprint 4)

**As a** job seeker, **I want** application analytics **so that** I can evaluate my job-search progress.

**Acceptance criteria**
- Display application totals, active applications, offers, and status breakdowns.
- Visualize monthly submissions, daily activity, and recent status changes.
- Filter analytics by 30 days, 90 days, or all time.
- Include previous submission cycles and maintain user-data isolation.

---

## US-20 AI-Powered Job Description Writer (Sprint 4)

**As a** recruiter, **I want** AI-generated job descriptions **so that** I can prepare postings efficiently.

**Acceptance criteria**
- Generate descriptions from job titles, company information, and notes.
- Identify missing details requiring recruiter confirmation.
- Allow generated drafts to be edited and applied without automatic publication.
- Restrict access to recruiters and handle AI failures.
