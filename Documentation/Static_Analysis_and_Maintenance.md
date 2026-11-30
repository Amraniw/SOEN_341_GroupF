# Sprint 4: Static Analysis and Maintenance Report

**Project:** CareerConnect - SOEN 341, Group F  
**Date:** November 29, 2026  
**Maintenance contributor:** Wassim Amrani  
**Verified implementation:** `d99a2e38110866eca56dd79f25db60547cba32df` on `main`

## 1. Purpose and scope

This report records the quality checks and corrective work completed for Sprint 4. The work focused on existing application workflows: submission reliability, recruiter status changes, application history, closing dates, and dependency security. It also introduced an automated static-analysis gate. No new AI behavior or two-factor authentication behavior was implemented as part of this maintenance work.

Findings are separated by their source. ESLint findings are static-analysis results; npm audit findings concern dependency advisories; transaction and workflow defects were identified through manual inspection and validated with regression tests. These methods complement each other and are not interchangeable.

## 2. Tools and configuration

| Tool | Purpose | Repository evidence |
|---|---|---|
| ESLint | Detect configured JavaScript correctness and maintainability issues without executing the application | `eslint.config.mjs`; `npm run lint` |
| npm audit | Check the resolved dependency tree against published vulnerability advisories | `package.json`; `package-lock.json`; `npm audit` |
| Node test runner and Supertest | Exercise unit logic, authenticated APIs, database behavior, and regression scenarios | `test/`; `npm test` |
| GitHub Actions | Execute tests and static analysis automatically | `.github/workflows/node.js.yml` |

ESLint uses the recommended JavaScript rules, Node globals for backend files, and browser globals for frontend modules. Unused variables are errors; intentionally unused arguments may use an underscore prefix. Caught error bindings are not checked for usage. Dependencies, runtime data, and uploaded files are excluded from analysis.

One file-specific exception disables `no-control-regex` for `src/services/resumeText.js`. That expression deliberately removes control characters from extracted PDF text. This is an intentional sanitization operation, so the rule is disabled only for that file; it is not disabled across the project.

The command `eslint . --max-warnings=0` fails on reported errors or warnings. Passing this command establishes compliance with the configured rules, not the absence of every possible defect.

## 3. Findings and corrective commits

### 3.1 Static-analysis findings

| Finding | Resolution | Corrective evidence |
|---|---|---|
| A job-fetch error replaced the original error without retaining its cause (`preserve-caught-error`) | Added `{ cause: error }` to preserve the underlying failure while keeping the user-facing message | [e593f9a](https://github.com/Amraniw/SOEN_341_GroupF/commit/e593f9a), `src/pages/assets/job-shared.js` |
| The intentional PDF-text sanitization expression triggered `no-control-regex` | Inspected the expression and recorded a narrowly scoped rule exception instead of removing sanitization | [e593f9a](https://github.com/Amraniw/SOEN_341_GroupF/commit/e593f9a), `eslint.config.mjs` |
| Static analysis was not part of the automatic verification pipeline | Added ESLint configuration, a lint script, and a Static analysis workflow step | [e593f9a](https://github.com/Amraniw/SOEN_341_GroupF/commit/e593f9a) |

### 3.2 Dependency-audit findings

The initial inspected dependency tree reported **7 advisories: 4 high and 3 moderate**, with no critical advisories. Affected dependency chains included `multer`, `pdfjs-dist`, `body-parser`, `undici`, `qs`, `minimatch`, and `nodemon`. These advisory entries did not establish that every described exploit was reachable in CareerConnect.

The maintenance work updated affected packages and their resolved transitive dependencies. `nodemon` was pinned to `3.1.11`, the version recommended by the audit at the time. The patched PDF library requires Node 22.13 or later; the package engine requirement and CI matrix were aligned accordingly. AI prompts and feature logic were not changed.

**Corrective commit:** [615e480](https://github.com/Amraniw/SOEN_341_GroupF/commit/615e480).  
**Final audit result on the report date:** 0 critical, 0 high, 0 moderate, 0 low, and 0 informational advisories.

Dependency advisories change over time. This result applies to the checked lockfile and audit date; it is not a permanent security guarantee.

### 3.3 Manual inspection and maintenance findings

| Finding and impact | Corrective work | Commit |
|---|---|---|
| Application creation and resume storage were separate operations, allowing partial submissions after an attachment failure | Added transaction support and isolated shared-connection operations so submission changes roll back together | [47e3bba](https://github.com/Amraniw/SOEN_341_GroupF/commit/47e3bba) |
| A recruiter could validate an old status before another request changed it | Made the update conditional on the status that was read; stale requests receive a conflict response | [6013aac](https://github.com/Amraniw/SOEN_341_GroupF/commit/6013aac) |
| Reapplication replaced the previous submission date and resume, losing that cycle from analytics | Archived the previous submission, status history and PDF; included archived cycles in analytics and exposed previous submissions in application detail | [ce3fa4d](https://github.com/Amraniw/SOEN_341_GroupF/commit/ce3fa4d) |
| Closing-date behavior differed between discovery and submission flows | Enforced closing dates in search, public job detail and submission, and corrected recruiter guidance | [4722286](https://github.com/Amraniw/SOEN_341_GroupF/commit/4722286) |
| Final submission handling needed explicit regression evidence and accurate legacy-resume labeling | Added rollback, deadline and concurrency tests; ensured success is returned after transaction completion; distinguished current-resume fallback from submitted PDFs | [7c17bcc](https://github.com/Amraniw/SOEN_341_GroupF/commit/7c17bcc) |

The seven implementation commits, including the static-analysis and dependency work above, were integrated by [d99a2e3](https://github.com/Amraniw/SOEN_341_GroupF/commit/d99a2e3).

## 4. Verification results

| Verification | Observed result |
|---|---|
| `npm run lint` | Passed; no reported errors or warnings |
| `npm test` on Node 24 | 273 passed, 0 failed, 0 skipped |
| Test suite on Node 22 | 273 passed, 0 failed, 0 skipped |
| `npm audit` after dependency updates | 0 reported vulnerabilities |
| Isolated startup and route checks | Server started; primary page routes and frontend assets loaded; checked private endpoints rejected anonymous access |
| GitHub Actions for the merge commit | Successful Node 22 and Node 24 jobs |

The local lint, test, and dependency-audit results were rechecked while preparing this report. The Node 22 run and isolated startup checks were completed during the preceding pre-merge validation.

Important regression scenarios include:

- Attachment-storage failure rolls back application, history, and recruiter-notification creation; retry can subsequently succeed.
- An unrelated database operation cannot become part of another request's transaction.
- Expired postings cannot be searched, opened through public detail, or applied to.
- Concurrent recruiter updates cannot overwrite a final offer with an earlier stage.
- Earlier submission cycles remain available after reapplication and are included in analytics.
- Existing resume ownership, notifications, offers, employment flows, and authentication tests remain passing.

The intentionally simulated welcome-notification failure in the test output is expected: that test verifies that notification failure does not block login. The final test summary reports no failures.

## 5. Continuous integration evidence

**Workflow:** Node.js CI  
**Run:** [Successful run #103](https://github.com/Amraniw/SOEN_341_GroupF/actions/runs/46340653139)  
**Commit:** `d99a2e38110866eca56dd79f25db60547cba32df`

The workflow runs on pushes to `main` and pull requests targeting `main`. Both matrix jobs, Node 22 and Node 24, install locked dependencies with `npm ci`, execute `npm test`, and run `npm run lint`.

The run succeeded with action-runtime deprecation warnings associated with the older action versions. These warnings did not indicate application-test or lint failures. Updating the action versions remains a small follow-up maintenance task.

Dependency auditing was performed separately during maintenance; it is not currently an automatic step in this workflow.

## 6. Limitations and remaining review evidence

- This report does not replace peer code review. The maintenance changes were merged directly; an independent team review and its findings still need to be recorded honestly as a retrospective review.
- Automated tests do not establish complete browser, accessibility, deployment, or security coverage. A final recruiter/job-seeker browser rehearsal remains necessary.
- No live AI-provider request or real authenticator interaction was performed as part of this maintenance verification.
- No percentage-based code coverage result is claimed.
- Legacy resume fallbacks are identified as current resumes; they cannot reconstruct a PDF that was never captured at the original submission time.

The recorded results show that the identified maintenance fixes pass the configured automated checks. Final submission readiness also depends on the team's acceptance-test evidence, peer review, and demonstration.
