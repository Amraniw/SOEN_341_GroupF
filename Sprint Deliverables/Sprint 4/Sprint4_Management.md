# Sprint 4 Project Management

**Project:** CareerConnect — SOEN 341, Group F  
**Sprint deadline:** November 30, 2026

## 1. Sprint Planning

### Sprint Goal

Finalize and integrate CareerConnect’s core workflows and AI features, improve software quality, and prepare a reliable final demonstration supported by tests, code reviews, and documented validation.

Sprint 4 covers authentication and profile management, resume management, job discovery, application submission and tracking, recruiter tools, notifications, and application analytics. Integration must preserve existing functionality, including two-factor authentication and previously completed maintenance fixes.

The AI scope includes Resume Feedback, profile-aware Job Recommendations, and the additional Job Description Writer. Each feature requires validation of output relevance, unsupported information, privacy considerations, limitations, and failure handling. TA approval must be confirmed for the additional team-proposed feature.

### Sprint Backlog

| Feature or Work Area | Sprint 4 Scope |
|---|---|
| Authentication and Profile Management | Verify registration, login, sessions, profile editing, and existing two-factor authentication. |
| Resume Management | Verify PDF upload, default selection, replacement, deletion, private viewing, and application resume snapshots. |
| Job Search and Listings | Verify keyword, location, and category filters; job details; and consistent exclusion of closed or expired postings. |
| Application Submission and Tracking | Preserve atomic submissions, coherent status progression, previous submission cycles, and protection against concurrent status updates. |
| Recruiter Dashboard and Posting Management | Verify posting creation, editing, closing, reopening, applicant review, private resume access, and status updates. |
| Notifications and Reminders | Verify recruiter notifications for submissions and job-seeker notifications for status changes, interviews, and upcoming deadlines. |
| US-19 — Application Analytics Dashboard | Verify totals, status breakdowns, date filters, monthly activity, full-year heatmap, timelines, and latest-status Recent activity. |
| US-17 — AI Resume Feedback | Validate feedback from authorized saved resumes, including strengths, improvements, invalid documents, and provider failures. |
| US-12 — AI Job Recommendations | Validate recommendations using the default resume and saved professional profile, with resume-only fallback and evidence from existing available postings. |
| US-20 — AI Job Description Writer | Validate editable drafts from recruiter notes, explicit application of generated text, missing-detail prompts, and failure handling. |
| Software Quality and Integration | Maintain automated tests, ESLint, dependency security, CI, independent PR reviews, and regression protection. |
| Sprint Deliverables | Complete meeting minutes, contribution records, individual AI usage PDF reports, the summary report, and demonstration preparation. |

US-18 — AI Candidate Ranking is cancelled and is excluded from the implementation scope.

### Priorities

| Priority | Work Area | Reason |
|---|---|---|
| Critical | Final integration and regression protection | AI changes must preserve working authentication, submissions, resume snapshots, application history, and recruiter workflows. |
| Critical | Tests, static analysis, and CI | The final integrated commit must pass automated verification before approval and merging. |
| High | AI feature validation | Demonstrate relevant outputs, privacy awareness, limitations, and clear recovery from failures. |
| High | Application analytics and status consistency | Dashboard totals, timelines, notifications, and current statuses must remain consistent. |
| High | Recruiter and job-seeker acceptance testing | Verify the complete journey from publishing a posting to reviewing and updating an application. |
| High | Independent code review | Record meaningful review findings and verify corrections through GitHub pull requests. |
| High | Sprint documentation and demonstration | Ensure required evidence is accurate, complete, and available before evaluation. |

### Effort Estimation

The following proposed estimates use a 1–5 scale for final validation and integration work. A 1 represents a small verification task; a 5 represents extensive integration or investigation. These are planning estimates, not recorded hours.

| Work Area | Estimated Effort |
|---|---|
| Authentication, profiles, and 2FA regression testing | 2 |
| Resume management and submitted-PDF verification | 3 |
| Job search, posting availability, and closing dates | 2 |
| Submission transactions, status changes, and previous application cycles | 4 |
| Recruiter dashboard and applicant-management verification | 3 |
| Notifications and reminders across both roles | 3 |
| Analytics, heatmap, date filters, and timelines | 3 |
| AI Resume Feedback validation | 3 |
| Profile-aware AI Job Recommendations validation | 4 |
| AI Job Description Writer validation | 3 |
| Final integration, CI, and review corrections | 4 |
| Documentation and demonstration preparation | 3 |

Application tracking, notifications, recruiter actions, and analytics share application data. Acceptance testing must therefore cover complete workflows across both account roles, rather than testing each screen independently.

### Team Capacity and Responsibilities

Established implementation contributions and proposed final validation responsibilities are listed below. Final validation assignments should be confirmed by the team.

| Member | Implementation or Quality Contribution | Proposed Final Validation Responsibility |
|---|---|---|
| Rayane Lkotbi | AI features, profile-aware matching, analytics improvements, sprint planning, and documentation | Validate live AI behavior, record representative outputs and limitations, and address AI review findings. |
| Wassim Amrani | Application analytics, maintenance fixes, transaction safety, submission history, static analysis, dependency updates, and integration review | Verify regression results, review the resolved PR, and confirm analytics and submission consistency. |
| Adam El Fadil | Two-factor authentication, workflow/CI contributions, and documentation | Verify authentication and 2FA behavior and assist with final CI verification. |
| Suheil Almouhassel | Recruiter feature responsibilities from the preceding sprint | Verify posting management, applicant review, and recruiter access controls. |
| Sadek Massinissa | Recruiter feature responsibilities from the preceding sprint | Verify applicant status updates, resume review, and recruiter workflow consistency. |
| Carla Reis Lopez | Notification responsibilities from the preceding sprint | Verify notifications and reminders across job-seeker and recruiter accounts. |

All members are responsible for their contribution records, individual AI usage reports, participation in acceptance testing, and explaining their work during the evaluation.

### Risks and Mitigation

| Risk | Mitigation |
|---|---|
| Integration overwrites existing fixes | Resolve conflicts deliberately and retain regression tests for submissions, resume snapshots, application history, concurrent updates, and 2FA. |
| Analytics displays duplicate or inconsistent statuses | Keep Recent activity to the latest status per application and preserve coherent progression in individual timelines. |
| Submitted resumes are missing or replaced incorrectly | Verify application-specific PDF snapshots and preservation of previous submission cycles. |
| Closed or expired postings remain available | Test search, public details, submission, notifications, and AI matching against the same availability rules. |
| AI outputs contain unsupported information | Test representative and edge-case inputs, inspect generated claims, and document limitations. |
| AI provider configuration, availability, or usage limits interrupt the demo | Verify the configured server beforehand and demonstrate clear failure messages without exposing the API key. |
| Local success differs from CI results | Verify the final resolved commit through the Node.js 22 and 24 CI jobs. |
| Review or documentation claims exceed available evidence | Record actual findings, commit references, test results, and pending work accurately. |

## 2. Sprint 4 Work Plan

All target dates below use the November 30 sprint deadline. Feature implementation, final approval, and integration are tracked separately.

| Issue / Reference | Task | Type | Responsible Member(s) | Target Date | Priority | Last Verified Status |
|---|---|---|---|---|---|---|
| #195 | US-19 — Application Analytics Dashboard | User Story | Wassim Amrani; Rayane Lkotbi | November 30, 2026 | High | Implemented; integrated local tests passed; final PR approval pending. |
| #200 | Authentication and Profile Management | Task | Adam El Fadil for 2FA; team for broader validation | November 30, 2026 | High | Authentication and 2FA regression tests passed. |
| Resume workflows | Resume Management and Application PDF Preservation | Validation Task | Wassim Amrani; Rayane Lkotbi | November 30, 2026 | High | Private viewing, ownership, and submission snapshot tests passed. |
| #201 | Job Search and Listings | Task | Team; Wassim Amrani and Rayane Lkotbi for deadline fixes | November 30, 2026 | High | Search and closing-date regression tests passed. |
| #202 | Application Submission and Tracking | Task | Wassim Amrani; team for acceptance testing | November 30, 2026 | Critical | Transaction, status concurrency, and previous-submission tests passed. |
| Recruiter workflows | Posting and Applicant Management | Validation Task | Suheil Almouhassel; Sadek Massinissa; integration support from Wassim Amrani | November 30, 2026 | High | Automated checks passed; final browser rehearsal pending. |
| #204 | Notifications and Analytics | Task | Team; Carla Reis Lopez for proposed notification validation | November 30, 2026 | High | Automated checks passed; final cross-role rehearsal pending. |
| #17 | US-12 — AI Job Recommendations | User Story | Rayane Lkotbi | November 30, 2026 | High | Implemented and tested; final live validation evidence to confirm. |
| US-17 | AI Resume Feedback | User Story | Rayane Lkotbi | November 30, 2026 | High | Implemented; automated tests passed; final live evidence to confirm. |
| #211 | US-20 — AI Job Description Writer | User Story | Rayane Lkotbi | November 30, 2026 | High | Implemented and tested; TA approval evidence to confirm. |
| #193 | CI Workflow | Technical Task | Adam El Fadil; Wassim Amrani; Rayane Lkotbi | November 30, 2026 | Critical | Tests and lint configured for Node.js 22 and 24; updated PR results to verify. |
| Maintenance commits | Static Analysis, Dependency Updates, and Reliability Fixes | Technical Task | Wassim Amrani | November 30, 2026 | High | ESLint passed; dependency audit reported zero vulnerabilities. |
| PR #221 | AI Feature Integration and Code Review | Pull Request | Rayane Lkotbi; Wassim Amrani | November 30, 2026 | Critical | Conflicts resolved and pushed in commit edd02d2; final CI and approval pending. |
| Sprint deliverables | Reports, Logs, Meeting Minutes, and Project Records | Documentation | All members | November 30, 2026 | High | Completeness and final submission to verify. |
| Final evaluation | Acceptance Testing and Demonstration Rehearsal | Validation Task | All members | November 30, 2026 | High | Pending verification of the final integrated version. |

### Verification Baseline

The resolved `ai_feature` branch at commit `edd02d2` was verified locally with:

- 283 automated tests passed.
- Zero failed or skipped tests.
- ESLint completed without errors or warnings.
- Dependency auditing reported zero vulnerabilities.
- Existing maintenance fixes and two-factor authentication were preserved.
- The conflict-resolution commit was pushed to update PR #221.

These results describe the tested branch commit. They do not establish that the PR has received final approval, passed remote CI, or been merged into `main`.

### Completion Criteria

Sprint 4 is ready for final evaluation when:

- The final PR has successful test and static-analysis checks on Node.js 22 and 24.
- Another team member has reviewed the changes and verified that review findings are addressed.
- Approved changes are integrated into `main`.
- Job-seeker and recruiter acceptance workflows pass on the final integrated version.
- AI validation records cover purpose, inputs, prompts or model configuration, expected outputs, relevance, limitations, privacy, and failure handling.
- TA approval is recorded for applicable team-proposed features.
- Meeting minutes, contribution logs, individual AI usage PDF reports, and the Sprint 4 summary report are complete.
- The team has rehearsed the demonstration and each member can explain their contribution.
