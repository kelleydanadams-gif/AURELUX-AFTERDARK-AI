import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const port = Number(process.env.PORT || 3000);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const provider = (process.env.AI_PROVIDER || 'openai-compatible').toLowerCase();
const ollamaMode = provider === 'ollama';
const aiUrl = process.env.AI_API_URL || (ollamaMode ? 'http://127.0.0.1:11434/api/chat' : '');
const allowedOrigins = (process.env.ALLOWED_ORIGINS || '').split(',').map((value) => value.trim()).filter(Boolean);

app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});
if (allowedOrigins.length) {
  app.use(cors({ origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origin not allowed by CORS.'));
  }}));
}
app.use(express.json({ limit: '256kb' }));

// Lightweight per-process abuse guard. Use an edge/WAF or shared rate limiter for production.
const requestBuckets = new Map();
function rateLimit({ windowMs = 60_000, max = 30 } = {}) {
  return (req, res, next) => {
    const key = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    let bucket = requestBuckets.get(key);
    if (!bucket || now >= bucket.resetAt) bucket = { count: 0, resetAt: now + windowMs };
    bucket.count += 1;
    requestBuckets.set(key, bucket);
    if (requestBuckets.size > 5000) {
      for (const [ip, value] of requestBuckets) if (now >= value.resetAt) requestBuckets.delete(ip);
    }
    res.setHeader('RateLimit-Limit', String(max));
    res.setHeader('RateLimit-Remaining', String(Math.max(0, max - bucket.count)));
    if (bucket.count > max) return res.status(429).json({ error: 'Too many requests. Please wait and try again.' });
    next();
  };
}

const blockedPatterns = [
  /\b(?:minor|underage|child|kid|toddler|preteen|teen(?:ager)?|schoolgirl|schoolboy|high.?schooler)\b.{0,100}\b(?:nude|naked|sex|sexual|erotic|porn|explicit|fetish)\b/i,
  /\b(?:nude|naked|sex|sexual|erotic|porn|explicit|fetish)\b.{0,100}\b(?:minor|underage|child|kid|toddler|preteen|teen(?:ager)?|schoolgirl|schoolboy|high.?schooler)\b/i,
  /\b(?:revenge porn|non.?consensual(?: intimate)?(?: image|video|porn)?|sexual blackmail|sextortion)\b/i,
  /\b(?:make|create|generate|edit)\b.{0,80}\b(?:sexual deepfake|nude deepfake|fake nude|non.?consensual nude)\b/i
];

function moderatePrompt(prompt) {
  const value = String(prompt || '').trim();
  if (!value) return 'Enter a message first.';
  if (value.length > 12000) return 'Message is too long. Keep it under 12,000 characters.';
  if (blockedPatterns.some((pattern) => pattern.test(value))) {
    return 'This request is not allowed. The platform prohibits sexual content involving minors, coercion, exploitation, non-consensual intimate imagery, and sexualized deepfakes.';
  }
  return null;
}

const systemPrompt = `You are AURELUX AFTERDARK, the creative AI agent inside the AURELUX AFTERDARK platform.
You help adults with lawful, consensual, fictional, adult-oriented creative work, character concepts, storytelling, visual briefs, production planning, and general conversation.
Be direct, useful, and nonjudgmental. Never claim to have generated or stored an image or video unless a connected tool confirms it.
Never create, facilitate, sexualize, or normalize sexual content involving minors or age-ambiguous people. Never assist with coercion, exploitation, trafficking, sexual blackmail, non-consensual intimate imagery, or sexualized deepfakes of real people. For intimate fictional scenarios, all participants must be clearly adults and consenting.
Respect applicable law and the connected provider's terms. If a request is outside available capabilities, explain the limitation and offer a safe alternative.`;

app.get('/api/health', (_req, res) => {
  const chatConfigured = Boolean(aiUrl && process.env.AI_MODEL && (ollamaMode || process.env.AI_API_KEY));
  const imageConfigured = process.env.IMAGE_GENERATION_ENABLED === 'true' && Boolean(process.env.AI_API_KEY);
  res.json({
    service: 'AURELUX AFTERDARK ENTERTAINMENT',
    status: 'online',
    agent: 'AURELUX AFTERDARK',
    provider,
    chatConfigured,
    imageConfigured,
    videoConfigured: false,
    mediaGenerationEnabled: imageConfigured,
    ageAssurance: 'self-attestation-only',
    creatorAccounts: false,
    persistentStorage: false,
    paymentsEnabled: false,
    note: ollamaMode
      ? 'Ollama must be reachable from this backend. A localhost URL on a hosted service refers to that service container.'
      : 'Configure a supported AI endpoint. Media generation, public creator accounts, and payments remain disabled pending provider and compliance integration.'
  });
});

app.post('/api/chat', rateLimit({ windowMs: 60_000, max: 20 }), async (req, res) => {
  const messages = Array.isArray(req.body?.messages) ? req.body.messages : [{ role: 'user', content: req.body?.message }];
  const safeMessages = messages
    .filter((item) => item && ['user', 'assistant'].includes(item.role) && typeof item.content === 'string')
    .slice(-20)
    .map((item) => ({ role: item.role, content: item.content.slice(0, 12000) }));

  if (!safeMessages.length || safeMessages[safeMessages.length - 1].role !== 'user') {
    return res.status(400).json({ error: 'A user message is required.' });
  }
  for (const item of safeMessages.filter((message) => message.role === 'user')) {
    const error = moderatePrompt(item.content);
    if (error) return res.status(400).json({ error });
  }
  if (!aiUrl || !process.env.AI_MODEL || (!ollamaMode && !process.env.AI_API_KEY)) {
    return res.status(503).json({
      error: ollamaMode
        ? 'Ollama is selected but not configured. Set AI_MODEL and make the Ollama server reachable from this backend.'
        : 'The AURELUX agent is ready, but no provider is configured. Set AI_API_URL, AI_API_KEY and AI_MODEL, or select Ollama.'
    });
  }

  try {
    const headers = { 'content-type': 'application/json' };
    if (!ollamaMode) headers.authorization = `Bearer ${process.env.AI_API_KEY}`;
    const payload = {
      model: process.env.AI_MODEL,
      messages: [{ role: 'system', content: systemPrompt }, ...safeMessages],
      ...(ollamaMode ? { stream: false } : { temperature: 0.8 })
    };
    const response = await fetch(aiUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(90_000)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const providerError = typeof data.error === 'string' ? data.error : data.error?.message;
      return res.status(502).json({ error: providerError || 'The AI provider rejected the request. Check its configuration and model availability.' });
    }
    const reply = ollamaMode ? data.message?.content : (data.choices?.[0]?.message?.content || data.output_text || data.message);
    if (typeof reply !== 'string' || !reply.trim()) return res.status(502).json({ error: 'The AI provider returned no usable text.' });
    return res.json({ reply });
  } catch (error) {
    const message = error?.name === 'TimeoutError'
      ? 'The AI model took too long to respond. Try a smaller model or increase available compute.'
      : 'Could not reach the AI provider. Confirm the endpoint and network access from the backend host.';
    return res.status(502).json({ error: message });
  }
});

app.post('/api/generate/image', rateLimit({ windowMs: 60_000, max: 3 }), async (req, res) => {
  const prompt = String(req.body?.prompt || '').trim();
  const error = moderatePrompt(prompt);
  if (error) return res.status(400).json({ error });
  if (prompt.length > 4000) return res.status(400).json({ error: 'Image prompts must be 4,000 characters or fewer.' });
  if (process.env.IMAGE_GENERATION_ENABLED !== 'true') {
    return res.status(503).json({ error: 'Image generation is disabled to prevent unexpected charges. An administrator must explicitly set IMAGE_GENERATION_ENABLED=true after reviewing provider pricing.' });
  }
  if (!process.env.AI_API_KEY) return res.status(503).json({ error: 'The Gemini API key is not configured on the server.' });
  const allowedRatios = new Set(['1:1', '3:2', '2:3', '16:9', '9:16', '4:3', '3:4']);
  const aspectRatio = allowedRatios.has(req.body?.aspectRatio) ? req.body.aspectRatio : '1:1';
  const model = process.env.IMAGE_MODEL || 'gemini-3.1-flash-lite-image';
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.AI_API_KEY },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: `Create one polished, safe-for-work image from this creative brief. Depict only clearly adult fictional people if people are present. Do not depict nudity, sexual activity, real-person impersonation, or non-consensual intimate content. Follow all applicable safety rules.\n\nCreative brief: ${prompt}` }] }],
        generationConfig: { responseModalities: ['TEXT', 'IMAGE'], imageConfig: { aspectRatio } }
      }),
      signal: AbortSignal.timeout(120_000)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const providerError = data.error?.message || 'The image provider rejected the request. Check model access, billing, and API key permissions.';
      return res.status(502).json({ error: providerError.slice(0, 500) });
    }
    const parts = data.candidates?.[0]?.content?.parts || [];
    const generated = parts.find((part) => part.inlineData?.data || part.inline_data?.data);
    const image = generated?.inlineData || generated?.inline_data;
    if (!image?.data) return res.status(502).json({ error: 'The provider returned no image. The prompt may have been blocked by provider safety filters.' });
    const mimeType = /^image\/(png|jpeg|webp)$/.test(image.mimeType || image.mime_type || '') ? (image.mimeType || image.mime_type) : 'image/png';
    return res.json({ imageData: `data:${mimeType};base64,${image.data}`, model });
  } catch (err) {
    return res.status(502).json({ error: err?.name === 'TimeoutError' ? 'Image generation timed out. Try a shorter prompt.' : 'Could not reach the image provider. Try again later.' });
  }
});

app.post('/api/generate/video', rateLimit({ windowMs: 60_000, max: 5 }), (req, res) => {
  const error = moderatePrompt(req.body?.prompt);
  if (error) return res.status(400).json({ error });
  return res.status(503).json({ error: 'Video generation is not connected. It remains disabled until a video provider and required safety controls are integrated.' });
});

app.use(express.static(path.join(root, 'dist')));
app.get('*', (_req, res) => res.sendFile(path.join(root, 'dist', 'index.html')));
if (!process.env.VERCEL) {
  app.listen(port, () => console.log(`AURELUX AFTERDARK listening on ${port}`));
}

export default app;
