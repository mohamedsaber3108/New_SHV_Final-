---
inclusion: always
---
# Content rules

- Source of truth for copy: `content/pages/*.md` and `content/00_positioning.md`. Implement copy as written; if a string is too long for a layout, shorten it and keep the meaning.
- Source of truth for data: `content/data/*.json`. Seed the DB from these files with a management command.
- Hide any stat whose value is null or zero. Never hardcode numbers like "12+ countries" or "3,000+ founders" unless provided in data with `verified: true`.
- Existing ecosystem names (USAM, RAISE Summit, Flowly) stay only if `content/data/ecosystem.json` lists them with `status: "active"`.
- Arabic copy is required for: navbar, footer, Home hero, Gateway, Cohorts, Apply forms. Other pages may ship English-first with an Arabic follow-up task.
