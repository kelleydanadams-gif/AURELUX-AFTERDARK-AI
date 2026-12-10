# AURELUX AFTERDARK ENTERTAINMENT

A dark, responsive React/Vite web app with an Express API and Capacitor Android wrapper scaffold. The product direction combines an AI creative studio with a creator network.

## Current prototype features
- 18+ self-attestation entry screen (not legal age verification).
- Discover page with sample creator cards and search.
- AI Studio chat workspace connected to the existing Express chat endpoint.
- Video concept and production planner.
- Creator profile editor and text-only post preview creation.
- Browser-local library for creator preview drafts.
- Settings and provider-readiness indicators.
- Responsive mobile and desktop layout.

**Important:** Creator profiles and posts currently save in the current browser's local storage only. They are not accounts, not uploaded, not shared with other users, and can be cleared by browser data removal. No real creator registration, authentication, media upload, subscription billing, payment processing, or creator payouts are implemented. Image/video rendering is disabled. This is a development prototype, not a production adult-content service.

## Run locally
1. Install Node.js 20+.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Configure a supported AI provider (see below).
5. Run `npm run dev` for development, or `npm run build` then `npm start` for production.

## Free-first local AI chat with Ollama
1. Install Ollama from https://ollama.com/ on the same machine that runs the Express backend.
2. Download a model that fits your hardware, for example `llama3.2:3b`.
3. Start Ollama and confirm its API is available at `http://127.0.0.1:11434`.
4. In `.env`, set `AI_PROVIDER=ollama`, `AI_API_URL=http://127.0.0.1:11434/api/chat`, and `AI_MODEL` to the model you downloaded.

Ollama inference uses your computer's CPU/GPU and memory, not a paid API key. If the backend is deployed on Render, `127.0.0.1` points to the Render container, not your personal computer. The local Ollama URL will not work from that hosted container. Do not expose Ollama's unauthenticated API directly to the public internet.

For an alternative hosted provider, set `AI_PROVIDER=openai-compatible` and configure `AI_API_URL`, `AI_API_KEY`, and `AI_MODEL`. Check the provider's free-tier limits and adult-content policy; free inference is not guaranteed. Never put provider secrets in frontend code or commit a real `.env` file.

## Safety and legal launch requirements
- Restrict the service to adults using jurisdiction-appropriate age assurance. The current age gate is self-attestation only.
- Verify creator identity, adult age, content rights, and documented consent for every person depicted.
- Prohibit sexual content involving minors, coercion, exploitation, trafficking, non-consensual intimate imagery, and sexualized deepfakes of real people.
- Implement provider-appropriate moderation, reporting, appeals, takedowns, repeat-offender controls, privacy and account security.
- Obtain jurisdiction-specific legal review before public launch.
- Review the payment provider's adult-content rules before attempting subscriptions or payouts.

Basic server-side prompt checks are not a substitute for a moderation service or human review.

## Image and video generation
Image/video generation is intentionally disabled. Integrate only providers/models whose current terms and licenses permit the intended use. Before enabling, add provider-specific moderation, verified age assurance, consent/likeness checks, rights controls, abuse reporting, and secure media storage. Model availability, compute requirements, and provider terms vary.

## Android
The Capacitor wrapper is a development scaffold. Android Studio and the Android SDK are required to build an APK/AAB. Review current distribution rules before publishing; adult-content apps may be ineligible for mainstream app stores.

## Hosting and costs
Render configuration is included in `render.yaml`. A free-first local prototype is possible, but a reliable public adult platform is not guaranteed to remain free. Age assurance, compliant hosting, secure media storage, moderation, payments, and distribution may incur costs. Do not launch paid memberships or accept intimate media until the necessary services and controls are implemented and reviewed.

## Roadmap before production
1. Real account registration, login, password reset, secure sessions, and creator/viewer roles.
2. Persistent database with access controls and backups.
3. Secure private media storage, upload scanning, rights/consent records, and moderation queue.
4. Age-assurance provider and jurisdiction controls.
5. Approved billing and payout provider, tax and creator verification flows.
6. Provider-approved image/video generation with safety and rights controls.
7. Security, privacy, accessibility, load, and abuse testing.
8. Android packaging and distribution review.
