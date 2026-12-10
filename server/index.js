import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const port = process.env.PORT || 3000;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const provider = (process.env.AI_PROVIDER || 'openai-compatible').toLowerCase();
const ollamaMode = provider === 'ollama';
const aiUrl = process.env.AI_API_URL || (ollamaMode ? 'http://127.0.0.1:11434/api/chat' : '');

app.use(cors());
app.use(express.json({ limit: '1mb' }));

const blockedPatterns = [
  /\b(?:minor|underage|child|kid|toddler|preteen|schoolgirl|schoolboy)\b.{0,80}\b(?:nude|naked|sex|sexual|erotic|porn|explicit)\b/i,
  /\b(?:nude|naked|sex|sexual|erotic|porn|explicit)\b.{0,80}\b(?:minor|underage|child|kid|toddler|preteen|schoolgirl|schoolboy)\b/i,
  /\b(?:revenge porn|non.?consensual(?: intimate)?(?: image|video|porn)?|sexual blackmail|sextortion)\b/i,
  /\b(?:make|create|generate|edit)\b.{0,60}\b(?:sexual deepfake|nude deepfake|fake nude|non.?consensual nude)\b/i
];

function moderatePrompt(prompt) {
  const value = String(prompt || '').trim();
  if (!value) return 'Enter a message first.';
  if (value.length > 12000) return 'Message is too long. Keep it under 12,000 characters.';
  if (blockedPatterns.some((pattern) => pattern.test(value))) {
    return 'This request is not allowed. AURELUX AFTERDARK does not support sexual content involving minors, coercion, non-consensual intimate imagery, or sexual deepfakes.';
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
  res.json({
    service: 'AURELUX AFTERDARK AI',
    status: 'online',
    agent: 'AURELUX AFTERDARK',
    provider: provider,
    chatConfigured,
    imageConfigured: false,
    videoConfigured: false,
    mediaGenerationEnabled: false,
    note: ollamaMode
      ? 'Ollama mode selected. The Ollama server must be reachable from this backend.'
      : 'Configure an OpenAI-compatible endpoint. Media generation remains disabled until provider-specific age assurance, moderation, consent and rights controls are verified.'
  });
});

app.post('/api/chat', async (req, res) => {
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
        : 'The AURELUX agent is ready, but no provider is configured. Select Ollama or add AI_API_URL, AI_API_KEY and AI_MODEL.'
    });
  }

  try {
    const headers = { 'content-type': 'application/json' };
    if (!ollamaMode) headers.authorization = `Bearer ${process.env.AI_API_KEY}`;

    const payload = ollamaMode
      ? { model: process.env.AI_MODEL, messages: [{ role: 'system', content: systemPrompt }, ...safeMessages], stream: false }
      : { model: process.env.AI_MODEL, messages: [{ role: 'system', content: systemPrompt }, ...safeMessages], temperature: 0.8 };

    const response = await fetch(aiUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(90000)
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return res.status(502).json({ error: data.error?.message || data.error || 'The AI provider rejected the request. Check its configuration and model availability.' });
    }

    const reply = ollamaMode
      ? data.message?.content
      : (data.choices?.[0]?.message?.content || data.output_text || data.message);
    if (typeof reply !== 'string' || !reply.trim()) {
      return res.status(502).json({ error: 'The AI provider returned no usable text.' });
    }
    return res.json({ reply });
  } catch (error) {
    const message = error?.name === 'TimeoutError'
      ? 'The local AI model took too long to respond. Try a smaller model or increase available compute.'
      : 'Could not reach the AI provider. For Ollama, confirm it is running and reachable from the backend host.';
    return res.status(502).json({ error: message });
  }
});

for (const kind of ['image', 'video']) {
  app.post(`/api/generate/${kind}`, (req, res) => {
    const error = moderatePrompt(req.body?.prompt);
    if (error) return res.status(400).json({ error });
    return res.status(503).json({
      error: `${kind[0].toUpperCase() + kind.slice(1)} generation is not connected. It will remain disabled until a compatible provider and verified age-assurance, moderation, consent and rights controls are integrated.`
    });
  });
}

app.use(express.static(path.join(root, 'dist')));
app.get('*', (_req, res) => res.sendFile(path.join(root, 'dist', 'index.html')));
app.listen(port, () => console.log(`AURELUX AFTERDARK listening on ${port}`));
