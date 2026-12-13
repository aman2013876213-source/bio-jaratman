# Contributing to Bio-Jaratman

Contributions to the application, Kyrgyz and Russian localization, accessibility, and educational content are welcome.

## Getting started

1. Follow the local setup in the [README](README.md#run-locally).
2. Open a GitHub issue to describe a bug or propose a substantial change. Include the affected locale and route when reporting a problem.
3. Fork the repository and create a branch for the change.
4. Run the relevant checks and open a pull request. Describe the change, how you verified it, and any database or configuration changes reviewers need to know about.

## Before opening a pull request

- Run `npx tsc --noEmit` and `npm run lint`. Run `npm run build` for changes to the application or its configuration.
- For UI or localization changes, check both Kyrgyz and Russian, and include screenshots when they help the reviewer.
- Use a dedicated development database and test accounts. Keep credentials, database exports, and real learner records out of commits, screenshots, and issue reports.
- Update the README or environment template if the local setup changes.

## Educational content

- Check scientific terminology, explanations, and answer keys. Include reliable sources that reviewers can consult.
- Provide Kyrgyz and Russian text when practical and note where a translation needs review.
- Submit original materials or materials whose terms permit redistribution. Include the source, author, license, and required attribution for third-party text, questions, and media.

## Reporting security issues

Use GitHub's private vulnerability reporting feature if it is available, or contact a maintainer privately. Include the affected component and impact. Redact credentials and personal data before sending examples.
