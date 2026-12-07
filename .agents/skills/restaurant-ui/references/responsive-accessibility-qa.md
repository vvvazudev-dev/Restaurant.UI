# Responsive and accessibility QA

Central breakpoints are below 768px mobile, 768–1199 tablet, 1200+ desktop. Standard CSS variables do not work as media-query thresholds; use shared Sass breakpoint variables. Prefer intrinsic grid/flex sizing and min-width:0. Do not set fixed desktop-only page widths or hide overflow to conceal defects.

Run actual browser checks at 320,390,768,1024,1440,1920px and representative landscape. Assert no unintended page horizontal scroll, clipped/overlapping controls or unavailable mobile actions. Verify multi-column/stacked forms, table/card labels, navigation, dropdown/dialog viewport fit, long identifiers, permission lists and image loading. Capture real screen and gallery screenshots at mobile/tablet/desktop.

Test keyboard tab order, visible focus, Enter/Space actions, Escape and restored dialog focus, labelled inputs/errors, required validation, reduced motion and text contrast. Touch targets should be 44px wherever practical. Automated accessibility scans supplement keyboard tests; never claim complete accessibility from an automated scan alone.

Run affected Angular tests during changes; final gates include all three builds, generated contract checks, existing functional/API integrations, role visibility, tenant boundaries, security confirmations and sign-in/MFA with HTTPS certificate verification enabled. Reuse successful results only when relevant code and conditions are unchanged. Independent QA/review must inspect final relevant changes before PRs. Record commands, results, screenshots and limitations. Never mark unavailable or unrun checks passed.

Skill validation requires valid frontmatter/local references plus evidence from Codex discovery in a fresh context. Merely creating SKILL.md does not prove runtime registration. Figma is optional and ordinary UI tasks must work using these local references alone.
