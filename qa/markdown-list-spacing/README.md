# Markdown list spacing — 2026-11-27

Marked previously discarded additional blank lines between list items. The
renderer now retains blank lines beyond the ordinary loose-list separator,
using an aria-hidden spacer inside the preceding item. It works on parsed
list tokens, preserving nesting, ordered starts, checkboxes, and fenced code.
Inline line-height sizing is shared by previews and rendered exports, with an
em fallback for older WebKit.

Verification:

- Five new regression tests cover the reported a / b,c,d / e grouping, normal
  tight/loose lists, trailing blanks, nested lists, ordered lists, tasks, code
  fences, whitespace-only blanks, and CRLF.
- Full suite: 143 passed, 0 failed, 319 assertions. TypeScript and diff checks
  passed. Optimized macOS QA build passed (`main-32g5tp1v.js`).
- Native Notch QA, separate Notch Daily library: created
  `QA Markdown List Gaps 2026-11-27` with three blank lines between a and b,
  and between d and e. Side-by-side preview visibly retains both large gaps
  while b/c/d remain grouped. Floating preview also shows the same grouping.
- Floating preview was closed; QA remains on the synthetic test note. No
  original note contents or installed production application were modified.

Not yet released. The QA build uses the
normal 0.4.0 version again (the previous updater test's 0.3.9 override is gone).
