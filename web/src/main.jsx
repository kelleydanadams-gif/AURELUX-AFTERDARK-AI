import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const welcome = { role: 'assistant', content: 'Welcome to AURELUX AFTERDARK. I can help develop fictional adult characters, story concepts, creative briefs, and production plans. What are we creating?' };
const seedPosts = [
  { id: 'sample-1', creator: 'AURELUX Studio', handle: '@aureluxstudio', title: 'Midnight Editorial', category: 'Editorial', description: 'A fictional fashion-editorial concept with cinematic lighting, velvet textures, and a midnight palette.', tier: 'Public preview' },
  { id: 'sample-2', creator: 'Nova Vale', handle: '@novavale', title: 'Neon Noir Character Study', category: 'Character art', description: 'A fictional adult character concept exploring neon-noir styling and atmospheric portrait photography.', tier: 'Public preview' }
];
const readStore = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };

function App() {
  const [adult, setAdult] = useState(localStorage.getItem('adult-confirmed') === 'yes');
  const [tab, setTab] = useState('Discover');
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState([welcome]);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [health, setHealth] = useState(null);
  const [profile, setProfile] = useState(() => readStore('afterdark-profile', { name: '', handle: '', bio: '', links: '' }));
  const [posts, setPosts] = useState(() => readStore('afterdark-posts', []));
  const [draft, setDraft] = useState({ title: '', category: 'Editorial', description: '' });
  const [search, setSearch] = useState('');
  const [imagePrompt, setImagePrompt] = useState('');
  const [imageAspect, setImageAspect] = useState('1:1');
  const [imageBusy, setImageBusy] = useState(false);
  const [imageNotice, setImageNotice] = useState('');
  const [imageItems, setImageItems] = useState([]);
  const [videoPrompt, setVideoPrompt] = useState('');
  const [videoAspect, setVideoAspect] = useState('16:9');
  const [videoDuration, setVideoDuration] = useState('5');
  const [videoStyle, setVideoStyle] = useState('Cinematic');
  const [videoBusy, setVideoBusy] = useState(false);
  const [videoNotice, setVideoNotice] = useState('');
  const [videoItems, setVideoItems] = useState([]);
  const videoInputRef = useRef(null);
  const imageInputRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    fetch('/api/health').then((r) => r.json()).then(setHealth).catch(() => setHealth({ status: 'unavailable', chatConfigured: false }));
  }, []);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, busy]);
  useEffect(() => { localStorage.setItem('afterdark-profile', JSON.stringify(profile)); }, [profile]);
  useEffect(() => { localStorage.setItem('afterdark-posts', JSON.stringify(posts)); }, [posts]);

  async function send() {
    const text = prompt.trim();
    if (!text || busy) return;
    const next = [...messages, { role: 'user', content: text }];
    setMessages(next); setPrompt(''); setNotice(''); setBusy(true);
    try {
      const response = await fetch('/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: next.filter((m) => m !== welcome) }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'The request could not be completed.');
      setMessages([...next, { role: 'assistant', content: data.reply }]);
    } catch (error) { setNotice(error.message); }
    finally { setBusy(false); }
  }

  async function generateImage() {
    if (!imagePrompt.trim() || imageBusy) return;
    setImageBusy(true);
    setImageNotice('Generating your image…');
    try {
      const response = await fetch('/api/generate/image', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prompt: imagePrompt.trim(), aspectRatio: imageAspect }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Image generation could not be completed.');
      if (!data.imageData) throw new Error('The image provider returned no image.');
      setImageItems((current) => [{ id: crypto.randomUUID(), name: imagePrompt.trim(), url: data.imageData, generated: true }, ...current]);
      setImageNotice('Image generated successfully. It is displayed in your session gallery.');
    } catch (error) { setImageNotice(error.message); }
    finally { setImageBusy(false); }
  }

  function addImages(event) {
    const files = Array.from(event.target.files || []).filter((file) => file.type.startsWith('image/'));
    const additions = files.map((file) => ({ id: crypto.randomUUID(), name: file.name, url: URL.createObjectURL(file) }));
    setImageItems((current) => [...additions, ...current]);
    event.target.value = '';
    if (files.length) setNotice(`${files.length} image${files.length === 1 ? '' : 's'} added to this session. Images stay in this browser and are not uploaded.`);
  }

  function removeImage(id) {
    setImageItems((current) => {
      const item = current.find((image) => image.id === id);
      if (item) URL.revokeObjectURL(item.url);
      return current.filter((image) => image.id !== id);
    });
  }

  async function requestVideo() {
    if (!videoPrompt.trim() || videoBusy) return;
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) {
      setVideoNotice('This browser does not support in-browser video export. Try Chrome or another recent browser.');
      return;
    }
    setVideoBusy(true);
    setVideoNotice('Step 1 of 2 · Creating an AI image from your prompt…');
    let stream;
    try {
      const response = await fetch('/api/generate/image', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          prompt: `Create a single highly detailed ${videoStyle.toLowerCase()} cinematic keyframe for this video scene. Strong composition, rich atmosphere, clear subject. Scene: ${videoPrompt.trim()}`,
          aspectRatio: videoAspect
        })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'The free image service could not create the video scene.');
      if (!data.imageData) throw new Error('The image service returned no image. Please try again.');
      const image = new Image();
      image.src = data.imageData;
      await image.decode();

      setVideoNotice('Step 2 of 2 · Animating the camera and rendering your video…');
      const dimensions = videoAspect === '9:16' ? [405, 720] : videoAspect === '1:1' ? [512, 512] : [720, 405];
      const [width, height] = dimensions;
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Your browser could not start the video renderer.');
      stream = canvas.captureStream(24);
      const mimeType = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find((type) => MediaRecorder.isTypeSupported(type));
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      const chunks = [];
      const finished = new Promise((resolve, reject) => {
        recorder.ondataavailable = (event) => { if (event.data?.size) chunks.push(event.data); };
        recorder.onerror = () => reject(new Error('The browser could not finish rendering this video.'));
        recorder.onstop = () => resolve(new Blob(chunks, { type: recorder.mimeType || 'video/webm' }));
      });
      recorder.start();
      const durationMs = Number(videoDuration) * 1000;
      const started = performance.now();
      await new Promise((resolve) => {
        const draw = (now) => {
          const progress = Math.min((now - started) / durationMs, 1);
          const zoom = 1.02 + progress * 0.13;
          const scale = Math.max(width / image.width, height / image.height) * zoom;
          const drawWidth = image.width * scale;
          const drawHeight = image.height * scale;
          const driftX = Math.sin(progress * Math.PI) * width * 0.025;
          const driftY = Math.cos(progress * Math.PI) * height * 0.012;
          context.fillStyle = '#08070b';
          context.fillRect(0, 0, width, height);
          context.drawImage(image, (width - drawWidth) / 2 + driftX, (height - drawHeight) / 2 + driftY, drawWidth, drawHeight);
          if (progress < 1) requestAnimationFrame(draw);
          else { recorder.stop(); resolve(); }
        };
        requestAnimationFrame(draw);
      });
      const blob = await finished;
      if (!blob.size) throw new Error('The video export was empty. Please try again.');
      const url = URL.createObjectURL(blob);
      setVideoItems((current) => [{ id: crypto.randomUUID(), url, prompt: videoPrompt.trim(), generatedMotion: true, name: 'AI motion video' }, ...current]);
      setVideoNotice('Your video is ready. Play it below or download the WebM file. This free mode animates an AI-generated scene with cinematic camera movement; it is not a full motion-diffusion video model.');
    } catch (error) {
      setVideoNotice(error.message || 'Video creation failed. Please try again.');
    } finally {
      stream?.getTracks().forEach((track) => track.stop());
      setVideoBusy(false);
    }
  }

  function addVideos(event) {
    const files = Array.from(event.target.files || []).filter((file) => file.type.startsWith('video/'));
    const additions = files.map((file) => ({ id: crypto.randomUUID(), name: file.name, url: URL.createObjectURL(file), local: true }));
    setVideoItems((current) => [...additions, ...current]);
    event.target.value = '';
    if (files.length) setVideoNotice(`${files.length} video${files.length === 1 ? '' : 's'} added for local preview only.`);
  }

  function publishDraft(event) {
    event.preventDefault();
    if (!profile.name.trim() || !profile.handle.trim() || !draft.title.trim() || !draft.description.trim()) {
      setNotice('Add your creator name, handle, title, and description before publishing a local preview.');
      return;
    }
    setPosts([{ ...draft, id: crypto.randomUUID(), creator: profile.name, handle: '@' + profile.handle.replace(/^@/, ''), tier: 'Public preview', createdAt: new Date().toISOString() }, ...posts]);
    setDraft({ title: '', category: 'Editorial', description: '' });
    setNotice('Your preview was saved in this browser. It is not uploaded or visible to other people.');
  }

  if (!adult) return <main className="gate">
    <div className="mark">AURELUX <i>AFTERDARK</i></div><h1>Private creative intelligence.</h1>
    <p>This experience is intended for adults 18 and older. Continuing confirms your age only. It is not formal identity or legal age verification.</p>
    <button onClick={() => { localStorage.setItem('adult-confirmed', 'yes'); setAdult(true); }}>I AM 18 OR OLDER · ENTER</button>
    <small>Do not continue if you are under 18. Prohibited content includes sexual content involving minors, coercion, exploitation, non-consensual intimate imagery, and sexualized deepfakes. Public adult access requires compliant age assurance and moderation.</small>
  </main>;

  const tabs = ['Discover', 'AI Studio', 'Image Studio', 'Video Planner', 'Creator Hub', 'My Library', 'Settings'];
  const chatReady = Boolean(health?.chatConfigured);
  const allPosts = [...posts, ...seedPosts].filter((p) => [p.title, p.creator, p.category, p.description].join(' ').toLowerCase().includes(search.toLowerCase()));

  return <div className="app">
    <aside><div className="brand">AURELUX <span>AFTERDARK ENTERTAINMENT</span></div>
      <nav>{tabs.map((item) => <button className={tab === item ? 'active' : ''} onClick={() => { setTab(item); setNotice(''); }} key={item}>{item}</button>)}</nav>
      <div className="sidefoot">18+ ACCESS<br/><span>Responsible creation controls</span></div>
    </aside>
    <main className="workspace">
      <header><div><small>CREATIVE & CREATOR NETWORK</small><h1>{tab}</h1></div><span className={chatReady ? 'status' : 'status pending'}>{chatReady ? 'AI PROVIDER READY' : 'AI PROVIDER SETUP NEEDED'}</span></header>

      {tab === 'Discover' && <section className="panel">
        <div className="hero"><div className="eyebrow">THE AFTERDARK NETWORK</div><h2>Independent creators.<br/><em>Imagination without limits.</em></h2><p>Explore creator concepts, build fictional characters, and develop your creative studio in one private workspace.</p><button onClick={() => setTab('Creator Hub')}>OPEN CREATOR HUB</button></div>
        <div className="section-head"><div><h2>Creator previews</h2><p>Sample concepts and local previews</p></div><input className="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search creators or concepts"/></div>
        <div className="post-grid">{allPosts.map((post) => <article className="post-card" key={post.id}><div className="art-tile"><span>{post.category.toUpperCase()}</span><strong>{post.title}</strong><small>AFTERDARK ORIGINALS</small></div><div className="post-copy"><div className="creator-line"><b>{post.creator}</b><span>{post.handle}</span></div><h3>{post.title}</h3><p>{post.description}</p><small>{post.tier} · {post.createdAt ? new Date(post.createdAt).toLocaleDateString() : 'Sample'}</small></div></article>)}</div>
      </section>}

      {tab === 'AI Studio' && <section className="panel">
        <div className="panel-heading"><div><h2>AURELUX AI Studio</h2><p>Fictional adult character concepts, storytelling, creative briefs, and production planning.</p></div><span className="online-dot">●</span></div>
        <div className="conversation" aria-live="polite">{messages.map((m, i) => <div className={`message ${m.role}`} key={i}><span>{m.role === 'assistant' ? 'AFTERDARK' : 'YOU'}</span><p>{m.content}</p></div>)}{busy && <div className="message assistant"><span>AFTERDARK</span><p>Thinking…</p></div>}<div ref={bottomRef}/></div>
        <div className="composer"><textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }} placeholder="Describe your character, story, or creative brief…"/><button disabled={busy || !prompt.trim()} onClick={send}>{busy ? 'WORKING…' : 'SEND'}</button></div>
        {!chatReady && <div className="notice">Chat requires a configured AI provider. For local inference, install Ollama on a machine reachable by the backend and configure AI_PROVIDER=ollama and AI_MODEL. See README.</div>}
        {notice && <div className="notice">{notice}</div>}
      </section>}

      {tab === 'Image Studio' && <section className="panel image-studio">
        <div className="panel-heading"><div><h2>AURELUX Image Studio</h2><p>Create images from text prompts and keep the results in your private session gallery.</p></div><span className={health?.imageConfigured ? 'status' : 'status pending'}>{health?.imageConfigured ? 'IMAGE ENGINE READY' : 'IMAGE ENGINE OFF'}</span></div>
        <div className="image-prompt-panel"><label htmlFor="image-prompt">DESCRIBE THE IMAGE YOU WANT</label><textarea id="image-prompt" maxLength={4000} value={imagePrompt} onChange={(e) => setImagePrompt(e.target.value)} placeholder="Describe the subject, environment, lighting, mood, camera angle, colors, and visual style…"/><div className="image-controls"><div><label htmlFor="image-aspect">IMAGE SHAPE</label><select id="image-aspect" value={imageAspect} onChange={(e) => setImageAspect(e.target.value)}><option value="1:1">1:1 · Square</option><option value="3:2">3:2 · Landscape</option><option value="2:3">2:3 · Portrait</option><option value="16:9">16:9 · Wide</option><option value="9:16">9:16 · Vertical</option><option value="4:3">4:3 · Classic</option><option value="3:4">3:4 · Portrait</option></select></div><button type="button" disabled={!imagePrompt.trim() || imageBusy} onClick={generateImage}>{imageBusy ? 'GENERATING…' : '✧ GENERATE IMAGE'}</button></div><p className="image-note">{health?.imageConfigured ? 'Free Pollinations Classic image generation is enabled. Requests are rate-limited to one image about every 45 seconds per IP; generated images include a small Pollinations logo.' : 'Free Pollinations Classic generator · no API key, account, or payment setup. One image about every 45 seconds per IP. Images are limited to 768 × 768 pixels and include a small provider logo.'}</p>{imageNotice && <div className="notice">{imageNotice}</div>}</div>
        <div className="image-library-head"><div><h2>Your images</h2><p>Generate images from text or upload images from your device.</p></div><button type="button" onClick={() => imageInputRef.current?.click()}>＋ ADD IMAGES</button><input ref={imageInputRef} className="file-input-hidden" type="file" accept="image/*" multiple onChange={addImages}/></div>
        {imageItems.length ? <div className="image-grid">{imageItems.map((item) => <article className="image-card" key={item.id}><img src={item.url} alt={item.name}/><div><span title={item.name}>{item.name}</span><div className="image-card-actions">{item.generated && <a className="quiet download-link" href={item.url} download="aurelux-generated-image.jpg">DOWNLOAD</a>}<button type="button" className="quiet" onClick={() => removeImage(item.id)}>REMOVE</button></div></div></article>)}</div> : <div className="image-empty"><div className="image-empty-icon">✧</div><h3>Your image workspace is ready</h3><p>Add images from your phone or computer. They'll appear here for viewing during this session.</p><button type="button" onClick={() => imageInputRef.current?.click()}>CHOOSE IMAGES</button></div>}
        <div className="notice">Privacy: images selected here are previewed locally in your browser. They are not uploaded to AURELUX or shared with other users. Refreshing or closing this page clears this session's image previews.</div>
      </section>}

      {tab === 'Video Planner' && <section className="panel video-studio">
        <div className="panel-heading"><div><h2>AURELUX Text-to-Video Studio</h2><p>Create a short motion video from a text prompt using a free AI-generated scene and cinematic camera animation.</p></div><span className="status">FREE VIDEO CREATOR</span></div>
        <div className="video-prompt-wrap"><label htmlFor="video-prompt">DESCRIBE YOUR VIDEO</label><textarea id="video-prompt" value={videoPrompt} onChange={(e) => setVideoPrompt(e.target.value)} maxLength={4000} placeholder="Example: A cinematic wide shot of a rain-soaked neon city at night. Reflections shimmer across the street as a vintage car passes slowly. Moody lighting, smooth camera movement, atmospheric film look…"/><div className="prompt-meta"><span>Be specific about subject, setting, action, camera movement, and lighting.</span><span>{videoPrompt.length}/4000</span></div></div>
        <div className="video-settings"><div><label htmlFor="video-style">VISUAL STYLE</label><select id="video-style" value={videoStyle} onChange={(e) => setVideoStyle(e.target.value)}><option>Cinematic</option><option>Photorealistic</option><option>Animation</option><option>Anime</option><option>Documentary</option><option>Fashion editorial</option><option>Surreal</option></select></div><div><label htmlFor="video-aspect">ASPECT RATIO</label><select id="video-aspect" value={videoAspect} onChange={(e) => setVideoAspect(e.target.value)}><option value="16:9">16:9 · Landscape</option><option value="9:16">9:16 · Portrait</option><option value="1:1">1:1 · Square</option></select></div><div><label htmlFor="video-duration">CLIP LENGTH</label><select id="video-duration" value={videoDuration} onChange={(e) => setVideoDuration(e.target.value)}><option value="5">5 seconds</option><option value="8">8 seconds</option><option value="10">10 seconds</option></select></div></div>
        <div className="video-action-row"><button type="button" disabled={!videoPrompt.trim() || videoBusy} onClick={requestVideo}>{videoBusy ? 'CREATING VIDEO…' : '✧ CREATE FREE VIDEO'}</button><span>Free mode · no video API key or paid video job</span></div>
        {videoNotice && <div className="notice">{videoNotice}</div>}
        <div className="video-output"><div className="image-library-head"><div><h2>Video previews</h2><p>Generated results and videos selected from your device.</p></div><button type="button" onClick={() => videoInputRef.current?.click()}>＋ ADD VIDEO</button><input ref={videoInputRef} className="file-input-hidden" type="file" accept="video/*" multiple onChange={addVideos}/></div>
          {videoItems.length ? <div className="video-grid">{videoItems.map((item) => <article className="video-card" key={item.id}><video src={item.url} controls playsInline/><div><span>{item.name || item.prompt}</span>{item.generatedMotion && <><small>AI IMAGE + CAMERA MOTION</small><a className="quiet download-link" href={item.url} download="aurelux-motion-video.webm">DOWNLOAD VIDEO</a></>}{item.local && <small>LOCAL PREVIEW</small>}</div></article>)}</div> : <div className="image-empty"><div className="image-empty-icon">▶</div><h3>Your video workspace is ready</h3><p>Your generated motion videos will appear here. You can also add existing clips to preview them on this device.</p></div>}
        </div>
        <div className="notice">Free creator mode uses one AI-generated image and animates it with a slow cinematic zoom and camera drift, then exports a WebM video in your browser. It does not generate new motion between frames like paid text-to-video models. The image provider’s free-use limits still apply; rendering happens on your device.</div>
      </section>}

      {tab === 'Creator Hub' && <section className="panel"><h2>Creator profile</h2><p>Set up a local preview of your creator identity. This prototype saves only in this browser.</p><form onSubmit={publishDraft}>
        <div className="form-grid"><div><label>Creator display name</label><input value={profile.name} onChange={(e) => setProfile({...profile, name:e.target.value})} placeholder="Your creator name"/></div><div><label>Creator handle</label><input value={profile.handle} onChange={(e) => setProfile({...profile, handle:e.target.value.replace(/^@/, '')})} placeholder="yourhandle"/></div></div>
        <label>About your work</label><textarea value={profile.bio} onChange={(e) => setProfile({...profile, bio:e.target.value})} placeholder="Tell visitors about your creative style…"/>
        <label>External links (optional)</label><input value={profile.links} onChange={(e) => setProfile({...profile, links:e.target.value})} placeholder="Your portfolio or social link"/>
        <div className="section-head"><div><h2>Create a preview post</h2><p>Text-only preview, stored locally</p></div></div>
        <label>Post title</label><input value={draft.title} onChange={(e) => setDraft({...draft,title:e.target.value})} placeholder="Midnight portrait study"/>
        <label>Category</label><select value={draft.category} onChange={(e) => setDraft({...draft,category:e.target.value})}><option>Editorial</option><option>Character art</option><option>Fiction</option><option>Behind the scenes</option><option>Video concept</option></select>
        <label>Description</label><textarea value={draft.description} onChange={(e) => setDraft({...draft,description:e.target.value})} placeholder="Describe this creative work…"/>
        <button type="submit">SAVE LOCAL PREVIEW</button>
      </form>{notice && <div className="notice">{notice}</div>}<div className="notice">Publishing, public creator accounts, media uploads, paid memberships, and payouts are not connected yet. Do not collect payments or upload intimate media in this prototype.</div></section>}

      {tab === 'My Library' && <section className="panel"><h2>My local library</h2><p>Concept previews saved in this browser.</p>{posts.length ? <div className="post-grid">{posts.map((post) => <article className="post-card" key={post.id}><div className="art-tile"><span>{post.category.toUpperCase()}</span><strong>{post.title}</strong><small>YOUR PREVIEW</small></div><div className="post-copy"><h3>{post.title}</h3><p>{post.description}</p><button className="quiet" onClick={() => setPosts(posts.filter((p) => p.id !== post.id))}>DELETE LOCAL PREVIEW</button></div></article>)}</div> : <div className="empty-state">No saved previews yet. Create one in Creator Hub.</div>}</section>}

      {tab === 'Settings' && <section className="panel"><h2>Platform configuration</h2><div className="setting-row"><span>Product</span><strong>AURELUX AFTERDARK ENTERTAINMENT</strong></div><div className="setting-row"><span>AI chat</span><strong>{chatReady ? 'Provider configured' : 'Not configured'}</strong></div><div className="setting-row"><span>Image generation</span><strong>{health?.imageConfigured ? 'Connected · per-image charges may apply' : 'Disabled by default · optional Gemini image API'}</strong></div><div className="setting-row"><span>Video generation</span><strong>{health?.videoConfigured ? 'Provider configured' : 'Not connected · Text-to-video workspace available'}</strong></div><div className="setting-row"><span>Creator profiles</span><strong>Local prototype only</strong></div><div className="setting-row"><span>Payments & payouts</span><strong>Not connected</strong></div><div className="setting-row"><span>Age assurance</span><strong>Self-attestation only · Not launch-ready</strong></div><div className="setting-row"><span>Storage</span><strong>Browser local storage for previews</strong></div><p>Never place API keys in frontend code. Public launch requires secure accounts, compliant age assurance, moderation, reporting/takedown, rights and consent checks, secure storage, and approved payment providers.</p></section>}
      <footer>AURELUX AFTERDARK ENTERTAINMENT · PRIVATE DEVELOPMENT PREVIEW · 18+</footer>
    </main>
  </div>;
}
createRoot(document.getElementById('root')).render(<App />);
