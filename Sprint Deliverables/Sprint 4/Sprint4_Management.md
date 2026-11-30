# Sprint 4 Project Management

**Project:** CareerConnect — SOEN 341, Group F  
**Sprint Deadline:** November 30, 2026

## 1. Sprint Planning

### Sprint Goal

Finalize CareerConnect's core functionality and AI features, improve software quality, complete integration, and prepare the application for final evaluation.

### Sprint Backlog

- Finalize and validate previous sprint features.
- Complete US-12 — AI Job Recommendations.
- Finalize US-17 — AI Resume Feedback.
- Complete US-19 — Application Analytics Dashboard.
- Implement US-20 — AI Job Description Writer.
- Implement two-factor authentication.
- Perform code reviews, static analysis, and corrective maintenance.
- Maintain automated testing, CI, and project documentation.

Optional user stories US-11, US-13, US-14, US-15, and US-18 were cancelled.

### Priorities and Effort Estimation

Effort is estimated on a scale of 1–5, where 5 represents the highest complexity.

| Work Area | Priority | Effort |
|---|---|---|
| Previous feature validation | High | 4 |
| AI Job Recommendations | High | 4 |
| AI Resume Feedback | High | 3 |
| Application Analytics | High | 3 |
| AI Job Description Writer | High | 3 |
| Authentication and 2FA | High | 2 |
| Static Analysis and Maintenance | High | 4 |
| CI, Code Review and Integration | Critical | 4 |
| Documentation | High | 3 |

### Team Capacity and Responsibilities

| Member | Responsibilities |
|---|---|
| Rayane Lkotbi | AI features, analytics, project management, documentation and integration |
| Wassim Amrani | Backend maintenance, analytics, static analysis and code review |
| Adam El Fadil | Two-factor authentication and CI |
| Suheil Almouhassel | Recruiter workflows and validation |
| Sadek Massinissa | Recruiter workflows and validation |
| Carla Reis Lopez | Notifications and reminders |

### Risks and Mitigation

| Risk | Mitigation |
|---|---|
| Feature regressions | Automated regression testing |
| Merge conflicts | Peer review and controlled integration |
| Incorrect AI outputs | Output validation and error handling |
| Security vulnerabilities | Dependency auditing and access controls |
| Coding inconsistencies | ESLint and coding standards |
| CI failures | Automated testing and corrective commits |

## 2. Sprint 4 Work Plan

| Issue / Reference | Task | Type | Responsible Member(s) | Target Date | Priority | Status |
|---|---|---|---|---|---|---|
| #17 | US-12 — AI Job Recommendations | User Story | Rayane | Nov. 30 | High | Completed |
| #123 | US-17 — AI Resume Feedback | User Story | Rayane | Nov. 30 | High | Completed |
| #195 | US-19 — Application Analytics Dashboard | User Story | Wassim, Rayane | Nov. 30 | High | Completed |
| #211 | US-20 — AI Job Description Writer | User Story | Rayane | Nov. 30 | High | Completed |
| #200 | Authentication and 2FA | Task | Adam | Nov. 30 | High | Completed |
| #193 | CI Workflow | Technical Task | Adam, Wassim, Rayane | Nov. 30 | Critical | Completed |
| Maintenance Report | Static Analysis and Maintenance | Technical Task | Wassim | Nov. 30 | High | Completed |
| PR #221 | Final Integration and Code Review | Pull Request | Rayane, Wassim | Nov. 30 | Critical | Completed |

## 3. Final Verification

- 283 automated tests passed, with zero failures or skipped tests.
- ESLint passed without errors or warnings.
- Dependency auditing reported zero vulnerabilities during maintenance.
- Peer review and corrective changes completed.
- CI passed on Node.js 22 and 24.
- AI features implemented and live-tested.
- Previous sprint functionality preserved.
- Final integration into `main` completed.

## 4. Supporting Evidence

- [Sprint 4 Milestone](https://github.com/Amraniw/SOEN_341_GroupF/milestone/4)
- [Sprint 4 Integration — PR #221](https://github.com/Amraniw/SOEN_341_GroupF/pull/221)
- [CI Verification](https://github.com/Amraniw/SOEN_341_GroupF/actions/runs/46357461576)
- [Coding Standards](../../Documentation/Coding_Standards.md)
- [Static Analysis and Maintenance Report](../../Documentation/Static_Analysis_and_Maintenance.md)
- [Sprint 4 Master Checklist](../../Documentation/Checklist/Sprint4_Checklist.md)

## 5. Sprint Outcome

All planned implementation and technical integration tasks have been completed. CareerConnect is integrated into `main` and ready for final demonstration and evaluation.
