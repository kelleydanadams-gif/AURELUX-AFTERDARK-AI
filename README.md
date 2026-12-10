# AURELUX AFTERDARK AI

A dark, responsive React/Vite web app with an Express API and Capacitor Android wrapper scaffold. The integrated AURELUX AFTERDARK agent provides a chat workspace for creative writing, fictional adult character concepts, story development, visual briefs, and production planning.

## Free-first local AI chat with Ollama
1. Install Node.js 20+.
2. Install Ollama from https://ollama.com/ on the same machine that will run the Express backend.
3. Download a model that fits your hardware. A small starting model is `llama3.2:3b`; model availability and hardware needs vary.
4. Start Ollama and confirm its local API is available at `http://127.0.0.1:11434`.
5. Run `npm install`.
6. Copy `.env.example` to `.env`. The example selects `AI_PROVIDER=ollama`, `AI_API_URL=http://127.0.0.1:11434/api/chat`, and `AI_MODEL=llama3.2:3b`. Change the model name to the one you downloaded.
7. Run `npm run dev` for development or `npm run build` then `npm start` for production.

Ollama mode does not require a paid API key. In this configuration, model inference runs on your own computer and uses its memory, CPU and/or GPU. The app backend must be able to reach the Ollama service. If the backend is deployed on Render, `127.0.0.1` points to the Render container, not your personal computer, so this local URL will not work there. A free Render web service does not provide a dedicated GPU. Do not expose Ollama's unauthenticated API directly to the public internet.

For an alternative hosted provider, set `AI_PROVIDER=openai-compatible` and configure `AI_API_URL`, `AI_API_KEY`, and `AI_MODEL`. Check the provider's free-tier limits and adult-content policy; free inference is not guaranteed.

Never put provider secrets in frontend code or commit a real `.env` file.

## Agent behavior and safeguards
- The agent is instructed to support lawful, consensual, fictional, adult-oriented creative work.
- It must not facilitate sexual content involving minors, coercion, exploitation, non-consensual intimate imagery, or sexualized deepfakes of real people.
- Basic server-side prompt checks supplement, but do not replace, a provider moderation service.
- The current age gate is self-attestation only. It is not identity or legal age verification and is not sufficient by itself for a production adult service.
- Add a compliant age-assurance provider, account security, privacy controls, moderation, reporting, and jurisdiction-specific legal review before public launch.

## Image and video generation
Image and video generation endpoints are intentionally disabled. Open-source image and video engines can still require substantial GPU memory and electricity, and some projects/models have separate licenses and content policies. Before enabling generation, choose a provider/model whose license and terms permit the intended use, then implement provider-specific moderation, verified age assurance, consent and likeness checks, copyright/rights controls, abuse reporting, and secure media storage. Do not treat a generic API key or an open-source license as proof that a model permits every use.

## Android
Run `npx cap add android`, then `npm run build`, `npm run android:sync`, and `npm run android:open`. Android Studio and the Android SDK are required to build an APK/AAB. Review Google Play's current policies before distribution; adult-content apps may not be eligible for Play Store distribution.

## Hosting
Render configuration is included in `render.yaml`. The default Ollama URL only works when Ollama runs on the same host as the backend. Render's free web service does not include a dedicated GPU; for hosted inference, use a reachable compatible inference provider and review its pricing, privacy, and content terms. Free-tier availability changes. Age assurance, moderation, storage, hosting, and distribution may incur costs.
