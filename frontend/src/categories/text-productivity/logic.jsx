import { useState } from "react";

export function renderCategoryTool(ctx) {
  const { service, text, setText, set, second, output, setOutput, error, setError, calcMode, setCalcMode, values, setValues, recording, setRecording, serviceBusy, setServiceBusy, serviceResult, setServiceResult, mailbox, setMailbox, mailMessages, setMailMessages, selectedMessage, setSelectedMessage, ocrProgress, setOcrProgress, tolerance, setTolerance, recorder, result, safe, saveText, Panel, Message, Output, Stat, Calculator, SpeechToText, TempMailbox, removeFlatBackground, downloadBlob, diffLines, createWorker, onAuthRequired } = ctx;
  if (service.id === "temp-mail") return <TempMailbox Message={Message} />;
  if (service.id === "url-shortener") return <div className="local-tool"><p>Create a short link on this Paper Pixel server. The link works while this app remains deployed at a public address.</p><label className="field-label">Long URL<input type="url" value={text} onChange={(event) => setText(event.target.value)} placeholder="https://example.com/your-long-link" /></label><button type="button" disabled={!text.trim() || serviceBusy} onClick={async()=>{setServiceBusy(true);setError("");try{const response=await fetch("/api/shorten",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:text.trim()})});if(response.status===401){onAuthRequired?.();return;}const data=await response.json();if(!response.ok)throw Error(data.error||"Could not shorten this link.");result(data.url);}catch(e){setError(e.message);}finally{setServiceBusy(false);}}}>{serviceBusy?"Creating…":"Create short link"}</button><Message error={error} /><Output value={output} /></div>;
  if (service.id === "internet-speed-test") return <div className="local-tool"><p>Estimate your connection to this Paper Pixel server. Results depend on the server's location and load.</p><button type="button" disabled={serviceBusy} onClick={async()=>{setServiceBusy(true);setError("");setServiceResult("");try{const ping=[];for(let i=0;i<3;i++){const t=performance.now();const r=await fetch("/api/speed/download?bytes=100000",{cache:"no-store"});if(r.status===401){onAuthRequired?.();return;}ping.push(performance.now()-t);}const downStart=performance.now();const down=await fetch("/api/speed/download?bytes=2000000",{cache:"no-store"});if(down.status===401){onAuthRequired?.();return;}await down.arrayBuffer();const downSec=(performance.now()-downStart)/1000;const upload=new Uint8Array(1_000_000);const upStart=performance.now();const up=await fetch("/api/speed/upload",{method:"POST",body:upload});if(up.status===401){onAuthRequired?.();return;}const upSec=(performance.now()-upStart)/1000;setServiceResult(`Ping: ${(ping.reduce((a,b)=>a+b,0)/ping.length).toFixed(0)} ms\nDownload: ${(16/downSec).toFixed(2)} Mbps\nUpload: ${(8/upSec).toFixed(2)} Mbps`);}catch(e){setError("Speed measurement failed. Check your connection and try again.");}finally{setServiceBusy(false);}}}>{serviceBusy?"Measuring connection…":"Start speed test"}</button><Message error={error} /><Output value={serviceResult} /></div>;
  if (service.id === "word-counter") {
    const words = text.trim() ? text.trim().split(/\s+/u).length : 0;
    const sentences = text.trim() ? (text.match(/[.!?]+(?=\s|$)/gu) || []).length : 0;
    const charsNoSpaces = text.replace(/\s/gu, "").length;
    return <div className="local-tool"><label className="field-label">Paste or type your text<textarea rows="8" value={text} onChange={(event) => setText(event.target.value)} placeholder="Start typing…" /></label><div className="stats-grid"><Stat label="Words" value={words} /><Stat label="Characters" value={text.length} /><Stat label="No spaces" value={charsNoSpaces} /><Stat label="Sentences" value={sentences} /><Stat label="Reading time" value={`${Math.ceil(words / 200)} min`} /></div></div>;
  }
  if (service.id === "case-converter") return <Panel onSubmit={() => result(text)}><label className="field-label">Text<textarea rows="6" value={text} onChange={(event) => setText(event.target.value)} /></label><div className="button-row"><button type="button" onClick={() => result(text.toUpperCase())}>UPPERCASE</button><button type="button" className="secondary-button" onClick={() => result(text.toLowerCase())}>lowercase</button><button type="button" className="secondary-button" onClick={() => result(text.toLowerCase().replace(/\b\p{L}/gu, (letter) => letter.toUpperCase()))}>Title Case</button></div><Output value={output} onDownload={() => saveText(output)} /></Panel>;
  if (service.id === "text-diff") return <div className="local-tool"><label className="field-label">Original text<textarea rows="5" value={text} onChange={(event) => setText(event.target.value)} /></label><label className="field-label">Changed text<textarea rows="5" value={second} onChange={(event) => setSecond(event.target.value)} /></label><button onClick={() => safe(() => result(diffLines(text, second)))} type="button">Compare text</button><Message error={error} /><Output value={output} /></div>;
  if (service.id === "remove-duplicate-lines") return <Panel onSubmit={() => result([...new Set(text.split(/\r?\n/u))].join("\n"))}><label className="field-label">Paste lines<textarea rows="8" value={text} onChange={(event) => setText(event.target.value)} /></label><button type="submit">Remove duplicate lines</button><Output value={output} onDownload={() => saveText(output)} /></Panel>;
  return null;
}

export function TempMailbox({ Message }) {
  const [account, setAccount] = useState(null);
  const [messages, setMessages] = useState([]);
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function api(path, options = {}) {
    const response = await fetch(`https://api.mail.tm${path}`, { ...options, headers: { ...(options.body ? {"Content-Type":"application/json"} : {}), ...(account?.token ? {Authorization:`Bearer ${account.token}`} : {}), ...(options.headers||{}) } });
    if (!response.ok) throw new Error(response.status === 429 ? "Mailbox provider rate limit reached. Wait a moment and retry." : `Mailbox provider returned ${response.status}. Try again shortly.`);
    return response.status === 204 ? null : response.json();
  }
  async function create() {
    setBusy(true);setError("");
    try {const domains=await api("/domains");const domain=domains["hydra:member"]?.find((item)=>!item.isPrivate)?.domain;if(!domain)throw Error("No temporary inbox domain is currently available.");const address=`pp${Math.random().toString(36).slice(2,12)}@${domain}`;const password=`${crypto.randomUUID()}aA1!`;await api("/accounts",{method:"POST",body:JSON.stringify({address,password})});const auth=await api("/token",{method:"POST",body:JSON.stringify({address,password})});setAccount({address,token:auth.token});setMessages([]);setSelected(null);}catch(e){setError(e.message||"Could not create a temporary inbox.");}finally{setBusy(false);}
  }
  async function refresh() {if(!account)return;setBusy(true);setError("");try{const data=await api("/messages");setMessages(data["hydra:member"]||[]);}catch(e){setError(e.message);}finally{setBusy(false);}}
  async function openMessage(message) {setBusy(true);setError("");try{setSelected(await api(`/messages/${encodeURIComponent(message.id)}`));}catch(e){setError(e.message);}finally{setBusy(false);}}
  return <div className="local-tool"><p>Use for sign-up verification only. The mailbox is hosted by Mail.tm; avoid sensitive messages.</p>{!account?<button type="button" disabled={busy} onClick={create}>{busy?"Creating inbox…":"Create temporary inbox"}</button>:<><div className="mail-address"><strong>{account.address}</strong><button type="button" className="secondary-button" onClick={()=>navigator.clipboard?.writeText(account.address)}>Copy</button></div><div className="button-row"><button type="button" disabled={busy} onClick={refresh}>{busy?"Checking…":"Refresh inbox"}</button><button type="button" className="secondary-button" onClick={()=>{setAccount(null);setMessages([]);setSelected(null);}}>New inbox</button></div><div className="mail-messages">{messages.length?messages.map((message)=><button className="mail-message" type="button" key={message.id} onClick={()=>openMessage(message)}><strong>{message.subject||"(no subject)"}</strong><small>{message.from?.address} · {message.intro}</small></button>):<p>No messages yet. Refresh to check for incoming mail.</p>}</div>{selected&&<article className="mail-preview"><h3>{selected.subject}</h3><p>From: {selected.from?.address}</p><pre>{selected.text||"This message has no plain text body."}</pre></article>}</>}<p className="service-hint">Disposable email service provided by <a href="https://mail.tm/" target="_blank" rel="noreferrer">Mail.tm</a>.</p><Message error={error} /></div>;
}


export function diffLines(before, after) {
  const a = before.split("\n");
  const b = after.split("\n");
  if (a.length > 1200 || b.length > 1200) throw new Error("Compare up to 1,200 lines at a time.");
  const rows = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
  for (let i=a.length-1;i>=0;i--) for (let j=b.length-1;j>=0;j--) rows[i][j] = a[i] === b[j] ? rows[i+1][j+1]+1 : Math.max(rows[i+1][j],rows[i][j+1]);
  const diff=[];let i=0,j=0;
  while(i<a.length||j<b.length){if(i<a.length&&j<b.length&&a[i]===b[j]){diff.push(`  ${a[i++]}`);j++;}else if(i<a.length&&(j===b.length||rows[i+1][j]>=rows[i][j+1]))diff.push(`− ${a[i++]}`);else diff.push(`+ ${b[j++]}`);}
  return diff.join("\n") || "No differences";
}
