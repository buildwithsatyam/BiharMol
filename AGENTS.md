---
description: Always-on engineering rule requiring the hackathon-95-plus-builder skill before writing any code.
---

# Mandatory Engineering Rule

Before writing or modifying **any** piece of code in this project, you **MUST** read and follow the [hackathon-95-plus-builder](.agent/skills/hackathon-95-plus-builder/SKILL.md) skill (`.agent/skills/hackathon-95-plus-builder/SKILL.md`).

## Non-Negotiable Protocol Before Every Code Change
1. **Load the skill:** Read `.agent/skills/hackathon-95-plus-builder/SKILL.md` if it is not already loaded in the current conversation.
2. **Map to the Problem Statement:** Identify which specific user pain point and judging requirement the task solves.
3. **Enforce Strict Typing & Modularity:** Keep UI components (`src/components/`), external API services (`src/services/`), pure helpers (`src/lib/` or `src/utils/`), and thin validated API routes (`src/app/api/` or `server/routes/`) strictly separated, with zero `any` types.
4. **Enforce All 7 Criteria:** Code Quality, Security (zero client-side secret exposure, Zod/Pydantic validation, prompt injection delimiters), Efficiency (streaming, TTL caching, `Promise.all`, lazy loading), Testing (`npm test`), Accessibility (semantic HTML, keyboard nav, ARIA, WCAG AA contrast), Problem Statement Alignment, and Google Services (`@google/genai` with `systemInstruction` + `responseSchema`, plus complementary Google services).
5. **Run the Pre-Submission 95+ Audit Gate** before marking any build or feature complete.
