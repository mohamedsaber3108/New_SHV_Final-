# Backend: proposed Django models (Phase 1)

New app: `apps/gateway`

```python
class Vendor(TimeStampedModel):
    name, website, category
    relationship = choices(["program_partner", "operator", "distributor", "cohort_partner"])
    exclusivity = choices(["none", "segment", "territory"])
    territories = JSONField(list)   # ["EG","SA","AE",...]
    status = choices(["target","applied","active","paused"])
    review_date = DateField(null=True)

class Program(TimeStampedModel):
    vendor = FK(Vendor); name; pillar = choices(["tech","games"])
    public_benefit = TextField(); eligibility = TextField()
    status = choices(["target","applied","active","paused"])   # site shows active only

class Offering(TimeStampedModel):
    slug, label, type = choices(["program","service","network"]); program = FK(Program, null=True)

class Partner(TimeStampedModel):   # sub-distributors / implementers / ecosystem
    name, country, type = choices(["implementation","country","ecosystem"])
    locally_registered = Bool; tier; certifications = JSONField(list); status

class Cohort(TimeStampedModel):
    name, theme, pillar, size_target, starts_on, ends_on, apply_open, apply_close, status

class Enrollment(TimeStampedModel):   # startup x program
    application = FK(applications.Application); program = FK(Program)
    activated_on, converted_on (null), notes

class DealRegistration(TimeStampedModel):
    vendor = FK(Vendor); partner = FK(Partner, null=True); company_name
    status = choices(["registered","accepted","won","lost"]); expires_on
```

Changes to `applications.Application`:
- add `track` (gateway / paid / portfolio), `cohort` FK (nullable), `tools_in_use` JSON, `ai_use_case` text, `languages_needed` JSON
- replace `looking_for` free list with M2M to `Offering`

New forms/endpoints: `/api/v1/vendors/apply/`, `/api/v1/partners/apply/`, `/api/v1/games/interest/`, `/api/v1/programs/?status=active`, `/api/v1/cohorts/`.

Phase 2: vendor report endpoint (activation/conversion by program), startup dashboard.

Additional models (see design.md):
```python
class Lead(TimeStampedModel):
    type = choices(["vendor","partner","games"]); name; email; company; country
    payload = JSONField(dict); status = choices(["new","contacted","qualified","closed"]); source_path

class Stat(TimeStampedModel):
    key (unique); label; value = DecimalField(null=True); verified = BooleanField(default=False)
```
