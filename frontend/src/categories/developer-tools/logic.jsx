export function renderCategoryTool(ctx) {
  const { service, text, setText, set, second, output, setOutput, error, setError, calcMode, setCalcMode, values, setValues, recording, setRecording, serviceBusy, setServiceBusy, serviceResult, setServiceResult, mailbox, setMailbox, mailMessages, setMailMessages, selectedMessage, setSelectedMessage, ocrProgress, setOcrProgress, tolerance, setTolerance, recorder, result, safe, saveText, Panel, Message, Output, Stat, Calculator, SpeechToText, TempMailbox, removeFlatBackground, downloadBlob, diffLines, createWorker, onAuthRequired } = ctx;
  if (service.id === "qr-generator") {
    async function generateQr() {
      setError("");
      const form = new FormData();
      form.append("content", text.trim());
      try {
        const response = await fetch("/api/qr", { method: "POST", body: form });
        if (response.status === 401) {
          onAuthRequired?.();
          return;
        }
        if (!response.ok) throw new Error((await response.json()).error || "QR code generation failed.");
        const image = await response.blob();
        const link = document.createElement("a");
        link.href = URL.createObjectURL(image);
        link.download = "paper-pixel-qr.png";
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      } catch (exception) { setError(exception.message); }
    }
    return <div className="local-tool"><label className="field-label">Text, URL, Wi-Fi details, or UPI payment link<textarea rows="4" value={text} onChange={(event) => setText(event.target.value)} placeholder="https://example.com" /></label><button type="button" disabled={!text.trim()} onClick={generateQr}>Create and download QR</button><Message error={error} /></div>;
  }
  if (service.id === "password-generator") {
    function generate() {
      const length = Math.max(8, Math.min(128, Number(values.passwordLength) || 16));
      const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*+-=?";
      const random = new Uint32Array(length); crypto.getRandomValues(random);
      result(Array.from(random, (n) => chars[n % chars.length]).join(""));
    }
    return <Panel onSubmit={generate}><label className="field-label">Password length<input type="number" min="8" max="128" value={values.passwordLength} onChange={set("passwordLength")} /></label><button type="submit">Generate password</button><Output value={output} onDownload={() => saveText(output, "password.txt")} /></Panel>;
  }
  if (service.id === "json-formatter") return <Panel onSubmit={() => safe(() => result(JSON.stringify(JSON.parse(text), null, 2)))}><label className="field-label">JSON<textarea rows="8" value={text} onChange={(event) => setText(event.target.value)} placeholder="Paste JSON here…" /></label><div className="button-row"><button type="submit">Format JSON</button><button className="secondary-button" type="button" onClick={() => safe(() => result(JSON.stringify(JSON.parse(text))))}>Minify</button></div><Message error={error} /><Output value={output} onDownload={() => saveText(output, "formatted.json")} /></Panel>;
  if (service.id === "base64-tool") return <Panel><label className="field-label">Text<textarea rows="6" value={text} onChange={(event) => setText(event.target.value)} /></label><div className="button-row"><button type="button" onClick={() => result(btoa(String.fromCharCode(...new TextEncoder().encode(text))))}>Encode</button><button type="button" className="secondary-button" onClick={() => safe(() => result(new TextDecoder().decode(Uint8Array.from(atob(text), (char) => char.charCodeAt(0)))))}>Decode</button></div><Message error={error} /><Output value={output} onDownload={() => saveText(output, "base64.txt")} /></Panel>;
  if (service.id === "regex-tester") return <div className="local-tool"><label className="field-label">Regular expression<input value={values.expression} onChange={set("expression")} placeholder="\b\w+\b" /></label><label className="field-label">Test text<textarea rows="6" value={text} onChange={(event) => setText(event.target.value)} /></label><button type="button" onClick={() => safe(() => { const regex = new RegExp(values.expression, "g"); result([...text.matchAll(regex)].map((match) => `“${match[0]}” at ${match.index}`).join("\n") || "No matches"); })}>Find matches</button><Message error={error} /><Output value={output} /></div>;
  if (service.id === "color-converter") return <div className="local-tool"><label className="field-label">Pick a color<input type="color" value={/^#[0-9a-f]{6}$/i.test(values.hex) ? values.hex : "#ef7650"} onChange={(event) => setValues((current) => ({ ...current, hex: event.target.value }))} /></label><label className="field-label">HEX<input value={values.hex} onChange={set("hex")} /></label><button type="button" onClick={() => safe(() => { const hex=values.hex.replace("#",""); if(!/^[0-9a-f]{6}$/i.test(hex)) throw Error("Enter a six-digit HEX color."); const r=parseInt(hex.slice(0,2),16),g=parseInt(hex.slice(2,4),16),b=parseInt(hex.slice(4,6),16); const max=Math.max(r,g,b)/255,min=Math.min(r,g,b)/255,d=max-min; let h=0; if(d){if(max===r/255)h=((g-b)/255/d)%6;else if(max===g/255)h=(b-r)/255/d+2;else h=(r-g)/255/d+4;h=Math.round(h*60);if(h<0)h+=360;} const l=(max+min)/2,s=d===0?0:d/(1-Math.abs(2*l-1)); result(`HEX #${hex.toUpperCase()}\nRGB ${r}, ${g}, ${b}\nHSL ${h}, ${Math.round(s*100)}%, ${Math.round(l*100)}%`); })}>Convert color</button><Message error={error} /><Output value={output} /></div>;
  return null;
}
