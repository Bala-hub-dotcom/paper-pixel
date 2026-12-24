import { useEffect, useRef, useState } from "react";

export function renderCategoryTool(ctx) {
  const { service, text, setText, set, second, output, setOutput, error, setError, calcMode, setCalcMode, values, setValues, recording, setRecording, serviceBusy, setServiceBusy, serviceResult, setServiceResult, mailbox, setMailbox, mailMessages, setMailMessages, selectedMessage, setSelectedMessage, ocrProgress, setOcrProgress, tolerance, setTolerance, recorder, result, safe, saveText, Panel, Message, Output, Stat, Calculator, SpeechToText, TempMailbox, removeFlatBackground, downloadBlob, diffLines, createWorker } = ctx;
  if (service.id === "screen-recorder") {
    async function start(mode) {
      try {
        const stream = mode === "screen"
          ? await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
          : await navigator.mediaDevices.getUserMedia({ audio: true });
        const chunks = [];
        const media = new MediaRecorder(stream);
        media.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
        media.onstop = () => {
          const blob = new Blob(chunks, { type: media.mimeType || "video/webm" });
          if (blob.size) {
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = mode === "screen" ? "screen-recording.webm" : "voice-recording.webm";
            link.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
          }
          stream.getTracks().forEach((track) => track.stop());
          recorder.current = null;
          setRecording(false);
        };
        stream.getTracks().forEach((track) => track.addEventListener("ended", () => {
          if (media.state === "recording") media.stop();
        }, { once: true }));
        recorder.current = media;
        media.start();
        setRecording(true);
      } catch (exception) { setError(exception.message || "Recording permission was not granted."); }
    }
    return <div className="local-tool">
      <p>Recordings are created in your browser and downloaded to your device.</p>
      {!recording ? <div className="button-row"><button type="button" onClick={() => start("screen")}>Record screen</button><button type="button" className="secondary-button" onClick={() => start("voice")}>Record voice</button></div> : <button type="button" className="danger-button" onClick={() => recorder.current?.stop()}>Stop and download</button>}
      {error && <p className="tool-error">{error}</p>}
    </div>;
  }
  if (service.id === "audio-to-text") return <SpeechToText Message={Message} Output={Output} saveText={saveText} />;
  return null;
}

export function SpeechToText({ Message, Output, saveText }) {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState("");
  const recognition = useRef(null);
  useEffect(() => () => {
    const engine = recognition.current;
    if (!engine) return;
    engine.onend = null;
    engine.onerror = null;
    engine.onresult = null;
    try { engine.stop(); } catch { /* Recognition may already have stopped. */ }
  }, []);
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  function start() {
    if (!SpeechRecognition) { setError("Live speech recognition is not available in this browser. Try Chrome or Edge."); return; }
    setError(""); const engine = new SpeechRecognition(); engine.lang = "en-US"; engine.continuous = true; engine.interimResults = true;
    engine.onresult = (event) => { let finalText=""; for(let i=0;i<event.results.length;i++) finalText += event.results[i][0].transcript + (event.results[i].isFinal ? " " : ""); setTranscript(finalText.trim()); };
    engine.onerror = (event) => { setError(event.error === "not-allowed" ? "Allow microphone access in your browser, then try again." : `Speech recognition error: ${event.error}`); setListening(false); };
    engine.onend = () => setListening(false); recognition.current = engine;
    try { engine.start(); setListening(true); } catch(e) { setError(e.message); }
  }
  return <div className="local-tool"><p>Transcribe speech live from your microphone. This uses your browser's speech recognition service.</p><div className="button-row"><button type="button" disabled={listening} onClick={start}>Start listening</button><button type="button" className="secondary-button" disabled={!listening} onClick={()=>recognition.current?.stop()}>Stop</button></div><label className="field-label">Recognized text<textarea rows="8" value={transcript} onChange={(event)=>setTranscript(event.target.value)} placeholder="Your speech will appear here…" /></label><Message error={error} /><Output value={transcript} onDownload={()=>saveText(transcript,"transcription.txt")} /></div>;
}

