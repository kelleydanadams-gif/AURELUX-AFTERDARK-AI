# AURELUX AFTERDARK AI

A dark, responsive React/Vite web app with an Express API and Capacitor Android wrapper scaffold. The integrated AURELUX AFTERDARK agent provides a chat workspace for creative writing, fictional adult character concepts, story development, visual briefs, and production planning.

## Run locally
1. Install Node.js 20+.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Configure `AI_API_URL`, `AI_API_KEY`, and `AI_MODEL` for an OpenAI-compatible chat-completions endpoint.
5. Run `npm run dev` for development or `npm run build` then `npm start` for production.

Never put provider secrets in frontend code or commit a real `.env` file.

## Agent behavior and safeguards
- The agent is instructed to support lawful, consensual, fictional adult-oriented creative work.
- It must not facilitate sexual content involving minors, coercion, exploitation, non-consensual intimate imagery, or sexualized deepfakes of real people.
- Basic server-side prompt checks supplement, but do not replace, a provider moderation service.
- The current age gate is self-attestation only. It is not identity or legal age verification and is not sufficient by itself for a production adult service.
- Add a compliant age-assurance provider, account security, privacy controls, moderation, reporting, and jurisdiction-specific legal review before public launch.

## Image and video generation
Image and video generation endpoints are intentionally disabled. No media provider has been integrated or tested. Before enabling generation, select providers whose terms explicitly permit the intended content and implement provider-specific moderation, verified age assurance, consent and likeness checks, copyright/rights controls, abuse reporting, and secure media storage. Do not treat a generic API key as proof that a provider permits adult content.

## Android
Run `npx cap add android`, then `npm run build`, `npm run android:sync`, and `npm run android:open`. Android Studio and the Android SDK are required to build an APK/AAB. Review Google Play's current policies before distribution; adult-content apps may not be eligible for Play Store distribution.

## Hosting
Render configuration is included in `render.yaml`. Add the chat provider variables as private environment secrets in the hosting dashboard. Free-tier availability and provider usage costs can change; AI inference, age assurance, moderation, storage, hosting, and distribution may incur costs.
