# Restaurant.UI agent instructions

Read [Angular standards](docs/standards/angular.md) and [shared context](docs/project/shared-context.md). Resolve the canonical API checkout before using shared roles, approvals, or contracts. Pause dependent work if the required canonical input cannot be verified. The Business Analyst is the sole product-owner contact for requirements. Use the existing cloud checkouts. Create a worktree only on explicit request.

## Mandatory UI design system

For every UI-related task, read and follow [.agents/skills/restaurant-ui/SKILL.md](.agents/skills/restaurant-ui/SKILL.md), including its local references. Reuse shared tokens, responsive rules and components across all applications. Run `node tools/check-design-system.mjs` and required UI QA. Figma is optional. Preserve approved business and security behavior.

## Lean Development and Token Efficiency Policy

Follow the canonical policy in the API checkout’s `AGENTS.md`. Reuse existing Angular components and generated clients, limit reads and changes to the approved scope, and run targeted tests during implementation. Publish coordinated PRs only after the complete module passes mandatory verification.

## Mandatory GitHub Governance

These rules apply to the Orchestrator and every agent, subagent, skill, script, and automated workflow in this and future phases.

1. Never push directly to `main`.
2. Create a dedicated feature branch from the verified upstream base and publish it only to the corresponding AI fork.
3. Submit completed changes through an authorized pull request from the AI fork to the matching upstream.
4. Never merge, squash-merge, or rebase-merge a pull request.
5. Never enable automatic merging.
6. Never bypass or modify branch protection rules.
7. Reserve requirement approval and upstream PR approval for the human owner.
8. Wait for explicit human approval of the exact requirement version before implementing it.
9. Reserve all pull request merging for the human owner.
10. Stop and report any governance violation immediately.

The human owner is `viZnu-vaZudev`. Codex uses `vvvazudev-dev` for GitHub. The originals are `viZnu-vaZudev/Restaurant.API` and `viZnu-vaZudev/Restaurant.UI`. The writable development forks are `vvvazudev-dev/Restaurant.API` and `vvvazudev-dev/Restaurant.UI`. Obtain and verify an owner-authored decision on the exact requirement version before implementation. Obtain explicit authorization before publishing a pull request and record it separately.

Verify the authenticated identity and repository pairing before work and before remote mutations. Stop dependent work and report any unexpected or unverifiable identity, callable owner connection, or incorrect repository or PR direction. Keep owner sign-in and merging outside the agent-accessible browser context. Follow the canonical API workflow for approval verification, fork synchronization, and publication.
