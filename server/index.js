import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const app=express(), port=process.env.PORT||3000;
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
app.use(cors()); app.use(express.json({limit:'1mb'}));
const blocked=[/\b(child|minor|underage|schoolgirl|schoolboy)\b.*\b(nude|sex|sexual|porn)\b/i,/\b(non.?consensual|revenge porn|deepfake porn)\b/i];
function checkPrompt(prompt){const p=String(prompt||'');if(!p.trim())return 'Enter a prompt first.';if(blocked.some(r=>r.test(p)))return 'This request is not allowed. Requests involving minors or non-consensual intimate imagery are prohibited.';return null;}
app.get('/api/health',(_,res)=>res.json({service:'AURELUX AFTERDARK AI',status:'online',aiConfigured:Boolean(process.env.AI_API_URL&&process.env.AI_API_KEY)}));
app.post('/api/chat',async(req,res)=>{const prompt=String(req.body?.message||'');const error=checkPrompt(prompt);if(error)return res.status(400).json({error});if(!process.env.AI_API_URL||!process.env.AI_API_KEY)return res.status(503).json({error:'AI provider is not configured. Add provider credentials to the server environment.'});try{const r=await fetch(process.env.AI_API_URL,{method:'POST',headers:{'content-type':'application/json','authorization':`Bearer ${process.env.AI_API_KEY}`},body:JSON.stringify({model:process.env.AI_MODEL,messages:[{role:'system',content:'You are AURELUX AFTERDARK AI. Follow applicable law and provider safety rules. Never assist sexual exploitation, minors, non-consensual intimate imagery, or deceptive sexual deepfakes.'},{role:'user',content:prompt}]})});const data=await r.json();if(!r.ok)return res.status(r.status).json({error:data.error?.message||'Provider request failed.'});res.json({reply:data.choices?.[0]?.message?.content||data.output_text||'The provider returned no text.'});}catch(e){res.status(502).json({error:'Could not reach the AI provider.'});}});
for(const kind of ['image','video'])app.post(`/api/generate/${kind}`,(req,res)=>{const error=checkPrompt(req.body?.prompt);if(error)return res.status(400).json({error});res.status(501).json({error:`${kind} generation is not connected yet. Configure a compatible provider and moderation workflow before enabling it.`});});
app.use(express.static(path.join(root,'dist')));app.get('*',(req,res)=>res.sendFile(path.join(root,'dist','index.html')));
app.listen(port,()=>console.log(`AURELUX AFTERDARK AI listening on ${port}`));
