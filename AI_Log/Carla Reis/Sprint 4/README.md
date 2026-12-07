# AI Logs — Sprint 4

This document records the AI-assisted activities I carried out during Sprint 4 of CareerConnect. Claude was used to prepare my part of the final GitHub environment presentation, to write the missing Wiki pages, and to draft my work contribution entry.

## Task 1 — Presentation Script (Wiki, Milestones and Project Board)
**Claude Chat Link:** https://claude.ai/share/46d2192e-823f-4a36-a11c-f7a20064b179

**Purpose of AI Use:**
Presentation preparation: writing a script of under 2 minutes for my section of the final presentation (Wiki, sprint milestones, and project board), based on our actual repository.

**Prompt:**
- "We have to do the presentation of our github environment, this is what i have to talk about, but we only get to talk like less than 2 minutes per person" (with a screenshot of my assigned presentation section)
- "ill give you my repository link so that you can go over it and tell me exactly what to say"
- Screenshots of our Milestones page, Projects page, and Sprint 4 project board
- "Ok so i am apparently the first one to talk so i guess i have to have tiny intro"
- "Can you give me a pdf with what i gotta say"

**AI-Suggested Content:**
Claude read our README, Wiki, sprint deliverables, and source code folders, then wrote a timed script covering the Wiki pages, the four sprint milestones, and the project board. After I shared screenshots, it filled in the real numbers: four milestones all closed at 100% (Sprint 1: 3 issues, Sprint 2: 5, Sprint 3: 12, Sprint 4: 11, for 31 in total), one project board per sprint, and the Sprint 4 board columns (Todo, In Progress, In Review, Done) with all 17 items in Done. It suggested sorting the milestones by oldest due date, since GitHub was listing them out of order. It added a short team intro because I was presenting first, and generated a PDF of the final script with click cues and timing for each section.

**Validation:**
Checked every number and column name in the script against our live GitHub Milestones page and Sprint 4 project board. Did a timed practice run to confirm the script fits within 2 minutes.

**Decision:**
Modified before use. The first version had placeholders because Claude could not open our milestones or project board directly, so I provided screenshots and it updated the script with our real data. I also asked for an intro and shortened the first Wiki line so it would not repeat it.

**Reflection:**
This saved time and helped me focus on what matters in a short presentation: one or two sentences per page, letting the screen show the details. It also showed me that AI can only describe what it can actually see, so I had to provide the missing information myself to keep the script accurate.

**Responsible Person:**
Carla Sophia Reis Lopez

---

## Task 2 — Wiki Pages (Architecture, Setup and Features)
**Claude Chat Link:** https://claude.ai/share/46d2192e-823f-4a36-a11c-f7a20064b179

**Purpose of AI Use:**
Documentation: creating the missing Wiki pages required for the presentation.

**Prompt:**
- "Where is the architecture, setup and features"
- "For the wiki, what do you mean by add an OpenAI API key"
- "How do i open the wiki"

**AI-Suggested Content:**
While reviewing the repository, Claude pointed out that our Wiki only contained Home and Sprint 1–4 pages, with no Architecture, Setup, or Features pages, even though my presentation section required them. It wrote the Markdown for all three pages based on our README and `src` folder structure: Architecture (frontend, Express backend with routes, domain, services and middleware, and SQLite database), Setup (prerequisites, `npm ci`, `npm start`, the `OPENAI_API_KEY` environment variable, and testing commands), and Features (job seeker, recruiter, and AI features). It also noticed that the Wiki sidebar only contained the word "Test" and suggested cleaning it up. It explained that the API key is needed only for the AI features and must never be committed to the repository.

**Validation:**
Compared the content of each page with our README and the project's folder structure to make sure it matched what is actually implemented. Created the three pages in the GitHub Wiki and checked that they appear in the Pages list.

**Decision:**
Accepted after review. The content was based directly on our existing documentation, so it only needed to be checked and pasted into the Wiki.

**Reflection:**
Reviewing the repository with AI helped me catch a gap in our documentation before the presentation. It also helped me understand how our environment setup works, especially why the API key is kept out of the repository for security.

**Responsible Person:**
Carla Sophia Reis Lopez

---

## Task 3 — Work Contribution Entry
**Claude Chat Link:** https://claude.ai/share/46d2192e-823f-4a36-a11c-f7a20064b179

**Purpose of AI Use:**
Documentation: drafting my Sprint 4 work contribution entry.

**Prompt:**
- "Can you give me stuff to put in my work contribution, like there was nothing for me to put since we basically had everything done already it was just reviewing for the presentation and i guess ill work on the pdf to submit"

**AI-Suggested Content:**
Claude read our existing Sprint 4 WorkContribution.md file and wrote an entry in the same format used by my teammates, describing the repository review, the three new Wiki pages, the presentation preparation, and the submission PDF. It noted that the time spent was an estimate for me to adjust, and that the submission PDF should only be listed once it was actually completed.

**Validation:**
Checked that each item in the entry reflects work I actually did, and adjusted the time spent to match my real hours.

**Decision:**
Modified before use. I adjusted the details to reflect my actual contribution and time spent.

**Reflection:**
This helped me see that reviewing and documenting the project is real contribution work, and that it should be described accurately rather than exaggerated.

**Responsible Person:**
Carla Sophia Reis Lopez
