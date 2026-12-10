# Security and limitations

Passwords use salted scrypt. Session tokens are cryptographically random; only digests are stored. Cookies are HttpOnly and SameSite=Strict. HTTPS deployments must set COOKIE_SECURE. Backend role/ownership checks prevent cross-organisation writes and self-registration as expert/admin. Contact and document references are treated as private; industrial discovery fields are intentionally network-visible.

SQLAlchemy uses parameterized queries. Foreign keys, quantity constraints, conditional updates and exchange version counters protect accounting. Documents have size/type/page restrictions; filenames are reduced to basenames and raw uploads never execute. CSV exports neutralize formula prefixes. CORS and mutation origin lists are explicit. Secrets belong in local environment variables. Public deployments must replace shared demo passwords and disable demo accounts before accepting sensitive data.

This is a competition prototype, not a production-security claim. There is no independent penetration test, password reset/email verification, MFA, distributed rate limiter, virus scanner, durable notification service, industrial certification or legal compliance engine. SQLite is intended for a local single-process demonstration; PostgreSQL concurrency must be exercised before multi-user deployment. Do not publish with default demo credentials.

## Functional gaps / scoped consolidations

- One login role and organisation per user; no multi-organisation memberships.
- Flexible JSON material properties/requirements and saved scenario allocations rather than the requested separate tables for every concept.
- English/Tamil core navigation and selected actions; full technical translation remains incomplete; essential sign-in/registration labels are translated.
- Material extraction covers a small explicit property vocabulary; OCR and locally installed Sentence Transformers model are not exercised.
- No verified statutory thresholds or authoritative material standards integrated. Checklists disclose the gap.
- No real-time routing provider, truck scheduling, user historical-data upload or separate forecast-run entity. Forecast inputs are persisted inside optimization snapshots.
- In-app exchange notifications and saved language preferences are implemented; email/push delivery and expanded account settings are not.
- Registration forms expose common fields, percent property ranges and hub output evidence; arbitrary properties remain API-only.
- Runtime is verified with SQLite. Docker and PostgreSQL are configured but untested on this host because Docker is absent.
- Prices and quantities use floating-point demo calculations, not settlement-grade fixed precision.
- No live deployment, video, external pilot or expert validation has been fabricated.

The requirements matrix records these limits. Competition readiness still requires the team to review assumptions and the remaining acceptance gaps.
