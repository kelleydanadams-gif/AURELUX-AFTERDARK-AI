import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

function App() {
  const [adult, setAdult] = useState(localStorage.getItem('adult-confirmed') === 'yes');
  const [tab, setTab] = useState('Chat');
  const [prompt, setPrompt] = useState('');
  const [reply, setReply] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  async function send() {
    if (!prompt.trim()) return;
    setBusy(true); setReply(''); setNotice('');
    try {
      const r = await fetch('/api/chat', {method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({message:prompt})});
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Request failed');
      setReply(d.reply || 'No response returned.');
    } catch(e) { setNotice(e.message); } finally { setBusy(false); }
  }
  if (!adult) return <main className="gate"><div className="mark">AURELUX <i>AFTERDARK</i></div><h1>Private creative intelligence.</h1><p>This experience is intended for adults 18 and older. This button is a basic self-attestation, not legal age verification.</p><button onClick={()=>{localStorage.setItem('adult-confirmed','yes');setAdult(true)}}>I AM 18 OR OLDER · ENTER</button><small>Do not continue if you are under 18. Illegal, exploitative, non-consensual or minor-related sexual content is prohibited.</small></main>;
  const tabs=['Chat','Image Studio','Video Studio','Gallery','Settings'];
  return <div className="app"><aside><div className="brand">AURELUX <span>AFTERDARK AI</span></div><nav>{tabs.map(x=><button className={tab===x?'active':''} onClick={()=>{setTab(x);setNotice('')}} key={x}>{x}</button>)}</nav><div className="sidefoot">18+ ACCESS<br/><span>Safety controls enabled</span></div></aside><main className="workspace"><header><div><small>CREATIVE WORKSPACE</small><h1>{tab}</h1></div><span className="status">SYSTEM READY</span></header>{tab==='Chat'?<section className="panel"><h2>AI Conversation</h2><p>Explore ideas, write, brainstorm and create. Connect a compatible AI provider in server settings to activate responses.</p><textarea value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="What would you like to create?"/><button disabled={busy} onClick={send}>{busy?'WORKING…':'SEND MESSAGE'}</button>{reply&&<article>{reply}</article>}{notice&&<div className="notice">{notice}</div>}</section>:<section className="panel"><h2>{tab}</h2><p>{tab==='Image Studio'||tab==='Video Studio'?'Prompt workspace is ready. Generation remains disabled until a compatible provider, moderation, consent checks and rights controls are configured.':tab==='Gallery'?'Your generated work will appear here once a compliant media provider and secure storage are connected.':'Provider connections, account security, privacy and age assurance settings must be configured before launch.'}</p>{(tab==='Image Studio'||tab==='Video Studio')&&<><textarea value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="Describe your concept…"/><button onClick={()=>setNotice('Generation is not enabled yet. Configure a provider and safety review pipeline first.')}>PREPARE PROMPT</button></>}{notice&&<div className="notice">{notice}</div>}</section>}<footer>AURELUX AFTERDARK AI · PRIVATE BY DESIGN · RESPONSIBLE CREATION</footer></main></div>;
}
createRoot(document.getElementById('root')).render(<App/>);
