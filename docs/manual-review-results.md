# InkFrame manual review results

Use a copy with the [review script](manual-review.md). Record the version, commit and date here. A blank means untested. Use pass, fail or blocked for each step and explain every gap.

## Runs

Give each setup an ID. Include device model, operating system, browser and assistive technology with versions, input method, viewport, language, appearance and any changed settings.

| ID  | Reviewer and date | Device and OS | Browser | Reader and input | Display and language |
| --- | ----------------- | ------------- | ------- | ---------------- | -------------------- |
|     |                   |               |         |                  |                      |

Repeat rows for additional setups. Refer to finding IDs where a step failed.

| Run                   | Setup ID | 1 Recovery | 2 Sign-in | 3 Search | 4 Retry | 5 Invite | 6 Billing and settings |
| --------------------- | -------- | ---------- | --------- | -------- | ------- | -------- | ---------------------- |
| Desktop reader, HTML  |          |            |           |          |         |          |                        |
| Desktop reader, React |          |            |           |          |         |          |                        |
| Phone reader, HTML    |          |            |           |          |         |          |                        |
| Phone reader, React   |          |            |           |          |         |          |                        |
| Keyboard only, HTML   |          |            |           |          |         |          |                        |
| Keyboard only, React  |          |            |           |          |         |          |                        |

| Check              | Setup IDs | Steps or components tried | HTML | React | Observations |
| ------------------ | --------- | ------------------------- | ---- | ----- | ------------ |
| 200% zoom          |           |                           |      |       |              |
| Larger text        |           |                           |      |       |              |
| Reduced motion     |           |                           |      |       |              |
| High contrast      |           |                           |      |       |              |
| Rendered contrast  |           |                           |      |       |              |
| Arabic reader      |           |                           |      |       |              |
| Urdu reader        |           |                           |      |       |              |
| Catalogue controls |           |                           |      |       |              |
| Theme builder      |           |                           |      |       |              |

## Findings and retests

| ID  | Setup, app and steps | Expected | Seen or heard | WCAG 2.2 criterion and level if applicable | Fix commit | Retest build, setup, reviewer, date and result |
| --- | -------------------- | -------- | ------------- | ------------------------------------------ | ---------- | ---------------------------------------------- |
|     |                      |          |               |                                            |            |                                                |

Untested devices, languages, settings, steps or states and reasons for each gap

Outstanding failures and blocked retests

## Design decisions

Record the comparison commit. Repeat rows for each group reviewed. Identify exact files or a full range at a commit with exceptions listed. Record widths, languages and appearances for live screens.

| Scope                       | Files or screens and coverage | Reviewer and date | Decision and exceptions |
| --------------------------- | ----------------------------- | ----------------- | ----------------------- |
| Components and states       |                               |                   |                         |
| New or changed screenshots  |                               |                   |                         |
| Garden apps                 |                               |                   |                         |
| Ink Frame starters          |                               |                   |                         |
| Catalogue and theme builder |                               |                   |                         |

Overall design decision, reviewer, date and reviewed commit
