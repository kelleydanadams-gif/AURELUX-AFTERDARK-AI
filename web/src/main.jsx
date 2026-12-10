import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const welcome = {
  role: 'assistant',
  content: 'Welcome to AURELUX AFTERDARK. I can help develop fictional adult characters, story concepts, creative briefs, and production plans. What are we creating?'
};

function App() {
  const [adult, setAdult] = useState(localStorage.getItem('adult-confirmed') === 'yes');
  const [tab, setTab] = useState('Chat');
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState([welcome]);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [health, setHealth] = useState(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    fetch('/api/health')
      .then((response) => response.json())
      .then(setHealth)
      .catch(() => setHealth({ status: 'unavailable', chatConfigured: false }));
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, busy]);

  async function send() {
    const text = prompt.trim();
    if (!text || busy) return;
    const next = [...messages, { role: 'user', content: text }];
    setMessages(next);
    setPrompt('');
    setNotice('');
    setBusy(true);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ messages: next.filter((message) => message !== welcome) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'The request could not be completed.');
      setMessages([...next, { role: 'assistant', content: data.reply }]);
    } catch (error) {
      setNotice(error.message);
    } finally {
      setBusy(false);
    }
  }

  if (!adult) {
    return <main className="gate">
      <div className="mark">AURELUX <i>AFTERDARK</i></div>
      <h1>Private creative intelligence.</h1>
      <p>This experience is intended for adults 18 and older. Continuing confirms your age, but this self-attestation is not formal age verification.</p>
      <button onClick={() => { localStorage.setItem('adult-confirmed', 'yes'); setAdult(true); }}>I AM 18 OR OLDER · ENTER</button>
      <small>Do not continue if you are under 18. Sexual content involving minors, coercion, exploitation, non-consensual intimate imagery, and sexualized deepfakes of real people are prohibited. Media generation is disabled until appropriate age-assurance and safety controls are connected.</small>
    </main>;
  }

  const tabs = ['Chat', 'Image Studio', 'Video Studio', 'Gallery', 'Settings'];
  const chatReady = Boolean(health?.chatConfigured);

  return <div className="app">
    <aside>
      <div className="brand">AURELUX <span>AFTERDARK AI</span></div>
      <nav>{tabs.map((item) => <button className={tab === item ? 'active' : ''} onClick={() => { setTab(item); setNotice(''); }} key={item}>{item}</button>)}</nav>
      <div className="sidefoot">18+ ACCESS<br/><span>Responsible creation controls</span></div>
    </aside>
    <main className="workspace">
      <header>
        <div><small>CREATIVE WORKSPACE</small><h1>{tab}</h1></div>
        <span className={chatReady ? 'status' : 'status pending'}>{chatReady ? 'PROVIDER CONFIGURED' : 'PROVIDER SETUP NEEDED'}</span>
      </header>

      {tab === 'Chat' && <section className="panel chat-panel">
        <div className="panel-heading"><div><h2>AURELUX Agent</h2><p>Creative assistant · Fictional adult characters · Story development</p></div><span className="online-dot">●</span></div>
        <div className="conversation" aria-live="polite">
          {messages.map((message, index) => <div className={`message ${message.role}`} key={index}>
            <span>{message.role === 'assistant' ? 'AFTERDARK' : 'YOU'}</span>
            <p>{message.content}</p>
          </div>)}
          {busy && <div className="message assistant"><span>AFTERDARK</span><p>Thinking…</p></div>}
          <div ref={bottomRef}/>
        </div>
        <div className="composer">
          <textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); send(); } }} placeholder="Describe what you want to create…" />
          <button disabled={busy || !prompt.trim()} onClick={send}>{busy ? 'WORKING…' : 'SEND'}</button>
        </div>
        {!chatReady && <div className="notice">The agent interface is installed. For free local chat, install Ollama on the same machine as the backend, then configure AI_PROVIDER=ollama and AI_MODEL in the server environment. See the project README.</div>}
        {notice && <div className="notice">{notice}</div>}
      </section>}

      {tab === 'Image Studio' && <section className="panel">
        <h2>Image Studio</h2>
        <p>Prepare concepts for fictional adult characters, portraits, fashion, editorial scenes, and other lawful creative work.</p>
        <textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="Describe your visual concept…" />
        <button onClick={() => setNotice('Image generation is not connected. A compatible provider, age assurance, consent checks, moderation and rights controls are required before activation.')}>CHECK GENERATION READINESS</button>
        {notice && <div className="notice">{notice}</div>}
      </section>}

      {tab === 'Video Studio' && <section className="panel">
        <h2>Video Studio</h2>
        <p>Plan fictional scenes, storyboards, camera movements, shot lists, and production prompts.</p>
        <textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="Describe your video concept…" />
        <button onClick={() => setNotice('Video generation is not connected. A compatible provider, age assurance, consent checks, moderation and rights controls are required before activation.')}>CHECK GENERATION READINESS</button>
        {notice && <div className="notice">{notice}</div>}
      </section>}

      {tab === 'Gallery' && <section className="panel"><h2>Your creative library</h2><p>Saved creations will appear here after secure storage and a compliant media-generation provider are integrated.</p><div className="empty-state">No creations yet</div></section>}

      {tab === 'Settings' && <section className="panel"><h2>Agent configuration</h2><div className="setting-row"><span>Agent name</span><strong>AURELUX AFTERDARK</strong></div><div className="setting-row"><span>Chat provider</span><strong>{chatReady ? (health?.provider === 'ollama' ? 'Ollama configured' : 'Compatible API configured') : 'Not configured'}</strong></div><div className="setting-row"><span>Image generation</span><strong>Disabled pending integration</strong></div><div className="setting-row"><span>Video generation</span><strong>Disabled pending integration</strong></div><div className="setting-row"><span>Age assurance</span><strong>Self-attestation only · Upgrade required</strong></div><p>Never add API keys to frontend code. Configure secrets in your hosting provider's environment settings.</p></section>}

      <footer>AURELUX AFTERDARK AI · PRIVATE BY DESIGN · RESPONSIBLE CREATION</footer>
    </main>
  </div>;
}

createRoot(document.getElementById('root')).render(<App />);
