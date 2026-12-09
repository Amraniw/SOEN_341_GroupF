# CareerConnect – Team Process

## Purpose

This document defines how our team organizes and collaborates on CareerConnect throughout Sprints 1–4. Our goal is to keep everyone's work clear and traceable, avoid unnecessary conflicts, and ensure that code and documentation are reviewed before becoming part of the final project.

The team initially consisted of three working groups:

- **2 members – Frontend**
- **2 members – Backend**
- **2 members – Documentation**

Responsibilities evolved throughout the project based on sprint objectives, technical requirements, workload, and team capacity.

---

## 1. Team Workflow

The team works across three main areas, with responsibilities redistributed as needed throughout each sprint.

### Frontend

- Create and maintain application pages and interfaces.
- Implement user-facing functionality.
- Add client-side validation.
- Integrate frontend and backend functionality.
- Test user workflows and improve usability.

### Backend

- Implement application logic and API endpoints.
- Manage authentication, authorization, and user data.
- Maintain database operations.
- Implement AI services and application functionality.
- Test backend behaviour and error cases.
- Perform corrective maintenance and refactoring.

### Documentation and Quality Assurance

- Maintain README and project documentation.
- Prepare sprint plans, backlogs, and work plans.
- Maintain meeting minutes and contribution records.
- Organize GitHub Issues, milestones, and the Project board.
- Maintain acceptance tests, coding standards, and maintenance reports.
- Prepare sprint submissions and demonstrations.

Each team member remains responsible for maintaining their **own AI Usage Log and contribution records**.

---

## 2. GitHub Workflow

We use GitHub Issues, branches, commits, Pull Requests, and milestones to keep our work organized and traceable.

Our general workflow is:

`Issue → Assigned Work → Development/Documentation → Commit → Push → Pull Request → Review → CI Verification → Merge → Done`

Before starting a task, the responsible member should understand the requirements and expected results.

Team members should commit meaningful progress regularly. Completed changes should be reviewed, tested, and integrated through Pull Requests.

---

## 3. Branching Strategy

### `main`

`main` represents the stable version of CareerConnect. Completed and verified work is ultimately integrated into this branch.

Team members should avoid making large, unreviewed changes directly on `main`.

### `frontend`, `backend` and `dev`

During the initial development phase, the team used separate frontend and backend branches, with an integration branch for combining and testing their work.

```text
Frontend Team ──→ frontend ──┐
                              ├──→ dev ──→ main
Backend Team ───→ backend ───┘
```

### Feature Branches

As the project progressed, development shifted toward dedicated branches for individual features and technical improvements.

Examples include:

- `ai_feature` — AI functionality and related improvements.
- `2fa` — Two-factor authentication.
- Temporary branches for maintenance, testing, and documentation.

The general integration workflow became:

```text
Feature Branch → Pull Request → Peer Review → CI Checks → main
```

Temporary branches can be deleted after successful integration.

---

## 4. Working With Branches

Before starting work, members should update their local repository:

```bash
git fetch origin
git switch main
git pull
```

For independent development, members may create a dedicated branch:

```bash
git switch -c feature/feature-name
```

Members working on related functionality should coordinate their changes to avoid unnecessary conflicts.

Before final integration, feature branches should incorporate relevant changes from `main` and undergo regression testing.

---

## 5. GitHub Issues and Task Assignment

GitHub Issues represent user stories, implementation tasks, acceptance tests, bugs, and technical improvements.

Each issue should identify:

- Required functionality or expected result.
- Relevant user story or task.
- Priority and applicable labels.
- Responsible team member.
- Sprint milestone, where applicable.

User stories follow the format:

> As a [user], I want [functionality] so that [benefit].

Complex user stories are divided into smaller implementation tasks.

For example:

**US-12 — AI Job Recommendations**

- Retrieve professional profile information.
- Integrate AI recommendation logic.
- Develop the recommendations interface.
- Test relevance and error handling.

The GitHub Project board and milestones are used to track progress throughout each sprint.

Completed issues are closed as Completed, while cancelled features are closed as Not Planned.

---

## 6. Commit Process

Commits should clearly describe the work completed.

Good examples:

```text
Add user registration form
Implement AI job recommendations
Fix application analytics
Add static analysis to CI
Update Sprint 4 documentation
```

Avoid unclear commit messages such as `update`, `changes`, or `final`.

Before committing, team members should use:

```bash
git status
```

Commits should contain only files related to the work being performed whenever possible.

---

## 7. Pull Request Process

Pull Requests are used to integrate work safely and maintain traceability.

A Pull Request should identify:

- Changes implemented.
- Related user stories or issues.
- Testing and validation performed.
- Relevant information for reviewers.

Before merging:

1. Verify the source and destination branches.
2. Resolve merge conflicts.
3. Obtain independent peer feedback.
4. Address identified issues.
5. Verify successful automated checks.
6. Merge the completed changes.

Example: [Sprint 4 Final Integration — PR #221](https://github.com/Amraniw/SOEN_341_GroupF/pull/221).

---

## 8. Code Review Process

Another team member should review changes before integration. For Sprint 4, independent peer review is required for all implemented features.

Reviewers should evaluate:

- Functional correctness and requirements compliance.
- Code readability and maintainability.
- Security and error handling.
- Performance and potential regressions.
- Coding standards.
- Testing and documentation.

Reviewers may leave comments or request corrections through GitHub Pull Requests.

Identified issues should be addressed through corrective changes and verified through testing.

The purpose of code review is to improve software quality and ensure that team members understand the changes being integrated.

---

## 9. Definition of Ready (DoR)

A user story or task is considered **Ready** when:

- [ ] The requirements are clearly written.
- [ ] The expected result is understood.
- [ ] Acceptance criteria are defined where applicable.
- [ ] Implementation tasks are identified.
- [ ] Important dependencies are known.
- [ ] Priority and effort are estimated.
- [ ] A responsible member is assigned.
- [ ] Required approvals are obtained where applicable.
- [ ] No major unanswered questions prevent implementation.

Unclear requirements should remain in the backlog until clarified.

---

## 10. Definition of Done (DoD)

A user story or task is considered **Done** when:

- [ ] Required functionality is implemented.
- [ ] Acceptance criteria are satisfied.
- [ ] Relevant acceptance and unit tests pass.
- [ ] No known blocking errors remain.
- [ ] Code complies with applicable coding standards.
- [ ] Static analysis and CI checks pass where applicable.
- [ ] Changes are committed and pushed to GitHub.
- [ ] Required peer reviews are completed.
- [ ] Changes are integrated into the correct branch.
- [ ] Relevant documentation and AI logs are updated.
- [ ] The corresponding GitHub Issue is updated.

Writing code alone does not establish completion. Work must also be validated, documented, and properly integrated.

---

## 11. Testing and Software Quality

Software quality practices were progressively introduced and strengthened throughout the project.

### Acceptance Testing

Acceptance tests are maintained as GitHub Issues and associated with their corresponding user stories.

They define preconditions, test steps, expected results, and test outcomes.

### Unit and Integration Testing

Automated tests use the Node.js Test Runner and Supertest to verify application logic, API endpoints, database operations, and regression scenarios.

```bash
npm test
```

### Continuous Integration

GitHub Actions automatically executes verification checks on pushes to `main` and Pull Requests targeting `main`.

The final workflow:

1. Checks out the repository.
2. Configures Node.js 22 and 24.
3. Installs dependencies using `npm ci`.
4. Executes automated tests.
5. Executes ESLint static analysis.

### Static Analysis and Maintenance

ESLint is used to detect code issues and enforce applicable coding standards.

```bash
npm run lint
```

Maintenance findings, corrective changes, and verification results are documented and linked to relevant commits.

Supporting documentation:

- [CI Workflow](../.github/workflows/node.js.yml)
- [Coding Standards](Coding_Standards.md)
- [Static Analysis and Maintenance Report](Static_Analysis_and_Maintenance.md)

---

## 12. Team Communication and Conflicts

Team members should communicate their progress, dependencies, and planned changes regularly.

Members working on the same functionality should coordinate before modifying shared files.

When merge conflicts occur, both versions should be reviewed carefully to preserve existing functionality and avoid regressions.

Blocking issues should be communicated early so that responsibilities or priorities can be adjusted.

Meeting minutes record important discussions, decisions, and action items throughout each sprint.

---

## 13. Documentation and AI Logs

The repository maintains separate directories for:

- Production source code.
- Automated tests.
- Sprint deliverables.
- Project documentation.
- Meeting minutes.
- Individual AI Usage Logs.
- Team contribution records.
- CI workflows and configuration files.

Each member is responsible for documenting their own contributions and AI usage.

AI-generated content must be reviewed and validated before use. Individual AI logs should document prompts, generated suggestions, validation methods, modifications, and final decisions.

AI-enhanced application features must also be validated for output relevance, limitations, privacy considerations, and failure handling.

The team remains responsible for all final implementation and documentation decisions.

---

## 14. Sprint Management and Process Evolution

At the beginning of each sprint, the team reviews:

- Sprint requirements and objectives.
- Remaining user stories and priorities.
- Effort estimates and team capacity.
- Technical dependencies and risks.
- Documentation and submission requirements.
- Previous sprint feedback.

The development process evolved throughout the four sprints:

| Sprint | Main Focus |
|---|---|
| Sprint 1 | Repository setup, requirements, team organization, and basic functionality |
| Sprint 2 | Core application features, acceptance testing, and integration |
| Sprint 3 | Dashboards, notifications, AI functionality, automated testing, and CI |
| Sprint 4 | AI feature completion, code review, static analysis, maintenance, and final integration |

Responsibilities and development practices were adapted according to each sprint's requirements.

---

## Team Agreement

Each member is responsible for:

- Completing assigned work.
- Maintaining clear and traceable GitHub activity.
- Communicating with the team.
- Reviewing and validating changes.
- Following coding standards and quality requirements.
- Maintaining individual contribution and AI usage records.
- Being able to explain their work and technical decisions.

This process supports coordinated development, software quality, accountability, and continuous improvement throughout all four sprints of CareerConnect.
