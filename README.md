# AURELUX AFTERDARK AI

A dark, responsive React/Vite web app with an Express API and Capacitor Android wrapper scaffold.

## Run locally
1. Install Node.js 20+.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and configure a compatible provider only after reviewing its adult-content and safety policies.
4. Run `npm run dev` for development or `npm run build` then `npm start` for production.

## Android
Run `npx cap add android`, then `npm run build`, `npm run android:sync`, and `npm run android:open`. Android Studio and the Android SDK are required to build an APK/AAB.

## Launch requirements
The age gate is self-attestation only, not verification. Image/video generation remains disabled until providers, moderation, consent checks and rights controls are integrated. Provider usage, storage, age assurance, moderation, hosting and distribution may incur costs. Review provider terms and app-store policies before launch.
