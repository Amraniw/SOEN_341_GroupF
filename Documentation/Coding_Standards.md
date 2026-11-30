# CareerConnect — Coding Standards

## Purpose

These standards keep the code readable, consistent, and maintainable.

## General Practices

- Use descriptive names for variables, functions, and files.
- Follow the naming and formatting conventions of the surrounding code.
- Keep functions focused and avoid unnecessary duplication.
- Add comments when they explain decisions or complex behavior.
- Handle errors clearly and preserve their original cause when wrapping them.
- Keep credentials and API keys out of source code.

## Automated Rules

ESLint is configured in `eslint.config.mjs` to:

- Apply recommended JavaScript correctness rules.
- Detect unused variables; intentionally unused arguments may begin with `_`.
- Recognize Node.js globals in backend code and browser globals in frontend modules.
- Exclude dependencies, runtime data, and uploaded files.
- Permit a scoped control-character regex exception for PDF-text sanitization.

## Verification

Run the following before submitting changes:

```bash
npm run lint
npm test
```

Lint must finish without errors or warnings. Tests must pass.

GitHub Actions runs both checks on pushes to `main` and pull requests targeting `main`, using Node.js 22 and 24.

## Code Review

Reviewers also check readability, naming, error handling, and consistency with existing code. Passing automated checks supports this review but does not replace it.