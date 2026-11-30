# AI Logs — Sprint 4

This document records the main AI-assisted planning, requirements analysis, and repository evaluation activities carried out during Sprint 4 of CareerConnect. ChatGPT was used to interpret the sprint guidelines, refine the backlog, prepare sprint documentation, and evaluate repository readiness against the grading criteria. Codex activities are reserved below for separate reporting. AI-generated material must be checked against the official guidelines, repository issues, and the team's actual implementation before submission.

**ChatGPT Chat Link:** [https://chatgpt.com/share/6b0ce06b-a76c-83e9-97df-cb42ed4f6dc9]

**Codex Chat Link:** [https://chatgpt.com/s/cx_6b0ce042b37c8191afb68ec416084543]

---

# ChatGPT Prompts

## Task 1 — Sprint 4 Guidelines Analysis

**Purpose of AI Use:**  
Requirements analysis and sprint planning.

**Chat Link or Prompt/Response:**  
See ChatGPT Chat Link above.

**Prompt:**  
"What User story am I missing to complete this sprint."

**AI-Suggested Content:**  
ChatGPT analyzed the Sprint 4 guidelines against the existing CareerConnect user stories. It identified application analytics as a missing user story (US-19), prioritized US-12 (AI Job Recommendations), and distinguished mandatory features from bonus features. It also identified software quality requirements, including automated testing, CI, peer reviews, coding standards, static analysis, and maintenance.

**Validation:**  
Compared the analysis against the official Sprint 4 guidelines and the existing GitHub issues. The classification of mandatory and bonus features was reviewed, and US-18 (AI-Powered Candidate Ranking) was excluded because it was cancelled and two other AI-enhanced features were implemented.

**Decision:**  
Accepted with modifications. US-19 was created, optional features were classified as bonus user stories, and software quality requirements were treated as technical tasks rather than additional user stories.

**Reflection:**  
The analysis clarified the remaining functional requirements and prevented unnecessary feature development, allowing greater emphasis on software quality and final validation.

**Responsible Person:**  
Rayane Lkotbi

---

## Task 2 — Sprint 4 Backlog and Project Management Documentation

**Purpose of AI Use:**  
Backlog refinement, sprint planning, repository evaluation, and documentation drafting.

**Chat Link or Prompt/Response:**  
See ChatGPT Chat Link above.

**Prompt:**  
"Now we will check whether sprint 4 is ready. Look at the repo Group_F. Look at the code, what is implemented in terms of features, what is missing in terms of features or needs modifications. And then we'll look at the other implementations like CI workflw, static test and see if we're good for sprint 4."

**AI-Suggested Content:**  
ChatGPT reviewed the GitHub repository, source code, issues, pull requests, CI workflows, and project documentation against the Sprint 4 grading criteria. It identified gaps in AI job matching, application analytics, static analysis, peer-review evidence, coding standards, and sprint documentation. It also proposed a master checklist, implementation sub-issues, and a pre-merge quality-assurance workflow.

**Validation:**  
Compared the findings against the official Sprint 4 guidelines and actual GitHub repository contents. Local implementation and testing results reported by Codex were distinguished from independently verified remote repository evidence. Findings were refined following backlog updates and clarification of cancelled user stories.

**Decision:**  
Accepted with modifications. Feature development was considered locally complete based on reported testing, while final integration, static analysis, CI verification, peer reviews, and documentation remained necessary before submission.

**Reflection:**  
The review helped distinguish functional completeness from overall sprint readiness and emphasized the importance of demonstrating, documenting, and understanding software engineering practices rather than simply implementing them.

**Responsible Person:**  
Rayane Lkotbi

---

# Codex Prompts

## Task 3 — Repository Reorientation Before Sprint 4

**Purpose of AI Use:**  
Repository analysis, branch verification, and Sprint 4 requirements review.

**Chat Link or Prompt/Response:**  
See Codex Chat Link above.

**Prompt:**  
Stay on `ai_feature` and review the local repository before changing anything. Inspect the Git history, application architecture, and existing job-seeker and recruiter workflows. Compare the implementation with the Sprint 4 specification and identify which requirements are already satisfied and which still need work.

**AI-Suggested Content:**  
Codex mapped the Sprint 4 requirements to the existing features and user stories. It identified gaps in profile-aware AI job matching, application analytics and history, posting deadline behavior, and viewing saved résumés.

**Validation:**  
Codex checked the local branch, reviewed the relevant routes and frontend code, and compared the findings with the Sprint 4 PDF. The review accounted for uncommitted changes because the GitHub branch did not yet contain all local work.

**Decision:**  
Accepted as the starting point for Sprint 4. Continued on `ai_feature` and prioritized confirmed functional gaps.

**Reflection:**  
An issue’s status did not always reflect the current implementation. Checking the local code against the specification helped identify what still needed to change and what already worked.

**Responsible Person:**  
Rayane Lkotbi

---

## Task 4 — Sprint 4 Feature Completion and Regression Testing

**Purpose of AI Use:**  
AI-assisted implementation, debugging, and end-to-end verification.

**Chat Link or Prompt/Response:**  
See Codex Chat Link above.

**Prompt:**  
Refine AI Job Matching to use both the default résumé and the saved professional profile, including when the profile is empty. Fix application analytics and history, make posting deadlines consistent across workflows, and let job seekers securely view saved PDFs. Preserve the existing UI and verify both account roles without modifying documentation.

**AI-Suggested Content:**  
Codex updated job matching to use professional evidence from the résumé and profile, with a résumé-only fallback for an empty profile. It aligned deadline behavior across search, job details, applications, and AI matching, and added authenticated PDF viewing. After I reported that the calendar had lost most of its days and the timeline was missing for some applications, Codex restored the full-year calendar and added a fallback for older application records.

**Validation:**  
All 264 automated tests passed at this stage. A two-account integration test exercised the job-seeker and recruiter workflows, including live résumé feedback and job matching with synthetic data. Browser checks confirmed that changing the analytics period kept all 365 calendar days visible and that application timelines displayed recorded status changes.

**Decision:**  
Modified before use based on functional testing and screenshot feedback. Kept the analytics additions alongside the existing calendar and application timeline.

**Reflection:**  
The analytics date range and the full application history serve different purposes. Testing both with older records exposed a regression that was easy to miss when using only recent applications.

**Responsible Person:**  
Rayane Lkotbi

---

## Task 5 — AI Job Description Writer and Merge Readiness

**Purpose of AI Use:**  
Feature ideation, interface prototyping, implementation, and integration testing.

**Chat Link or Prompt/Response:**  
See Codex Chat Link above.

**Prompt:**  
Propose a third AI feature with minimal setup that complements existing CareerConnect features. Show it inside the recruiter dashboard so I can evaluate it in context. After testing the initial posting review, make generating an editable job description the main action and keep feedback about missing details secondary.

**AI-Suggested Content:**  
Codex first proposed and prototyped an AI posting review beside the description field. Based on my feedback, it built an AI Description Writer that generates editable text from a job title or rough notes. Missing details appear in a short checklist, and recruiters can copy the edited text into the posting form before publishing.

**Validation:**  
Codex tested the writer in the recruiter editor with live AI, edited the generated text, and confirmed that applying it did not publish the posting. Automated tests covered recruiter-only access, invalid inputs, provider failures, and output validation. An isolated integration check against the latest `main` passed all 279 tests, and a live two-account smoke test passed for all three AI features using synthetic data.

**Decision:**  
Modified before use. Chose description generation as the primary action and retained the checklist for unconfirmed details. The implementation remained local on `ai_feature` during verification.

**Reflection:**  
The in-dashboard trial showed that comments alone left recruiters with most of the writing. An editable draft made the feature immediately useful, while the checklist kept unknown responsibilities, qualifications, and work arrangements visible for the recruiter to confirm.

**Responsible Person:**  
Rayane Lkotbi