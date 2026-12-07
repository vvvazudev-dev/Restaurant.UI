---
name: restaurant-ui
description: Create, modify or review EasyMenu UI across Global Admin, Restaurant Portal, Guest App and identity presentation using the mandatory shared design system.
---

# Restaurant UI

Read repository AGENTS.md, the approved task scope, [design rules](references/design-system.md) and [QA rules](references/responsive-accessibility-qa.md). These local files are authoritative; Figma is optional. Inspect only affected screens and reuse existing shared templates, helpers and styles. Do not redesign business logic or implement conceptual future features.

Use shared/design-system/tokens.css for runtime values, components.css for semantic controls and responsive.scss with _breakpoints.scss for responsive thresholds. foundation.css imports shared CSS. Do not copy colors, fonts, button definitions or breakpoint literals into modules. Keep per-app Angular adapters thin because each app resolves its own Angular installation. Do not add a component framework or new abstraction for a native element.

Preserve authentication, MFA, CSRF, tenant isolation, permissions, audit behavior, money calculations, API contracts and restaurant/branch branding. Never hide an authorized action solely to fit mobile. Confirm destructive/security-sensitive changes explicitly. No automatic merge or deployment.

Before delivery run targeted tests, all affected builds, design-system enforcement and mandatory browser/regression checks. Record actual results and screenshots; unavailable checks remain blocked. Update the concise module checkpoint rather than repeating discovery. New components must appear in the real-component gallery when reusable.
