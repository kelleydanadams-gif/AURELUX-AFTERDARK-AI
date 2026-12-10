# AURELUX AFTERDARK ENTERTAINMENT

## Product direction

AURELUX AFTERDARK ENTERTAINMENT combines two products in one age-restricted platform:

1. **AI Studio** — fictional adult character concepts, consensual adult-oriented chat, story development, visual briefs, and production planning. Image/video generation remains provider-gated until the selected provider's terms, moderation controls, rights, and technical requirements are verified.
2. **Creator Network** — creator profiles, creator-submitted galleries and videos, subscriptions, memberships, and creator analytics.

## Existing foundation

The repository already contains a React/Vite web app, Express API, and Capacitor Android wrapper scaffold. Preserve that foundation rather than starting a duplicate project. The current Ollama integration supports local text inference when Ollama is reachable by the backend.

## Release phases

### Phase 1 — Safe platform foundation
- Responsive landing page and 18+ entry flow.
- Account registration, sign-in, session security, and user settings.
- Separate viewer and creator roles.
- AI Studio text workspace for fictional adult characters, stories, prompts, and production briefs.
- Creator profile pages and non-explicit sample content.
- Report, block, takedown, and moderation workflows.
- Privacy, terms, community rules, and contact pages.

### Phase 2 — Creator publishing
- Secure media upload and private object storage.
- Content metadata, tags, preview images, and visibility settings.
- Creator dashboard and moderation queue.
- Subscriber entitlements and billing integration only after a payment provider explicitly approves the business model and content category.
- Creator payout and tax workflows through an approved provider.

### Phase 3 — Media generation
- Integrate image/video providers only after confirming their current terms permit the intended adult use.
- Add server-side moderation, consent/likeness checks, provenance records, abuse reporting, and secure storage before enabling generation.
- Never generate sexual content involving minors, non-consensual imagery, coercion, exploitation, or sexualized depictions of real people without valid consent.

### Phase 4 — Android distribution
- Keep the Capacitor Android wrapper for private testing and supported distribution channels.
- Review the current distribution platform policies before publishing. Adult-content apps may be ineligible for mainstream app stores.

## Non-negotiable safeguards

- Adults only. A self-attested age gate is not legal age verification.
- Add jurisdiction-appropriate age assurance before public access to adult material.
- Require creators to verify identity, age, rights, and consent for every person depicted.
- Prohibit minors, non-consensual intimate imagery, sexual deepfakes, trafficking, coercion, and exploitative content.
- Provide accessible reporting, rapid review, takedown, appeals, and repeat-offender controls.
- Protect private media and account data; never expose provider keys or storage credentials in client code.

## Zero-cost development reality

Development can start with free tools and local Ollama inference. A reliable public adult-content service is not guaranteed to remain free: age assurance, compliant hosting, secure media storage, moderation, payments, and creator payouts can incur fees. Do not launch paid subscriptions or accept uploads until those providers and safeguards are in place.

## Immediate implementation order

1. Audit the existing routes, API, database, and frontend.
2. Add account and role foundations.
3. Add creator profiles and a moderated publishing workflow.
4. Add compliant age assurance and reporting/takedown systems.
5. Integrate approved payments and media providers only after their policies are checked.
