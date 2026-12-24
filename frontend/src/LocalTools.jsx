import { useEffect, useRef, useState } from "react";
import { createWorker } from "tesseract.js";
import { renderCategoryTool as renderImageTool, removeFlatBackground, downloadBlob } from "./categories/images/logic.jsx";
import { renderCategoryTool as renderAudioVideoTool, SpeechToText } from "./categories/audio-video/logic.jsx";
import { renderCategoryTool as renderTextTool, TempMailbox, diffLines } from "./categories/text-productivity/logic.jsx";
import { renderCategoryTool as renderCalculatorTool } from "./categories/calculators/logic.jsx";
import { renderCategoryTool as renderDeveloperTool } from "./categories/developer-tools/logic.jsx";

function saveText(text, filename = "paper-pixel.txt") {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function Panel({ children, onSubmit }) {
  return <form className="local-tool" onSubmit={(event) => { event.preventDefault(); onSubmit?.(); }}>{children}</form>;
}

export default function LocalTools({ service, onAuthRequired }) {
  const [text, setText] = useState("");
  const [second, setSecond] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [calcMode, setCalcMode] = useState("add");
  const [values, setValues] = useState({ amount: "100000", rate: "8.5", years: "5", monthly: "5000", gst: "18", date: "", from: "USD", to: "INR", unit: "km", hex: "#ef7650", expression: "", passwordLength: 16, count: "1" });
  const [recording, setRecording] = useState(false);
  const [serviceBusy, setServiceBusy] = useState(false);
  const [serviceResult, setServiceResult] = useState("");
  const [mailbox, setMailbox] = useState(null);
  const [mailMessages, setMailMessages] = useState([]);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [tolerance, setTolerance] = useState(45);
  const recorder = useRef(null);
  useEffect(() => () => {
    const media = recorder.current;
    if (!media) return;
    media.onstop = null;
    try { if (media.state !== "inactive") media.stop(); } catch { /* The stream may already have stopped. */ }
    media.stream.getTracks().forEach((track) => track.stop());
  }, []);
  const set = (key) => (event) => setValues((current) => ({ ...current, [key]: event.target.value }));
  function result(value) { setError(""); setOutput(String(value)); }
  function safe(action) { try { setError(""); action(); } catch (exception) { setOutput(""); setError(exception.message); } }
  const toolContext = { service, text, setText, set, second, output, setOutput, error, setError,
    calcMode, setCalcMode, values, setValues, recording, setRecording, serviceBusy, setServiceBusy,
    serviceResult, setServiceResult, mailbox, setMailbox, mailMessages, setMailMessages,
    selectedMessage, setSelectedMessage, ocrProgress, setOcrProgress, tolerance, setTolerance,
    recorder, result, safe, saveText, Panel, Message, Output, Stat, Calculator,
    SpeechToText, TempMailbox, removeFlatBackground, downloadBlob, diffLines, createWorker,
    onAuthRequired };
  if (service.status === "planned") return <div className="setup-notice"><span className="setup-icon">?</span><h3>{service.name} is planned</h3><p>This tool has not been implemented yet.</p></div>;
  const categoryTool = renderImageTool(toolContext) ?? renderAudioVideoTool(toolContext)
    ?? renderTextTool(toolContext) ?? renderCalculatorTool(toolContext) ?? renderDeveloperTool(toolContext);
  return categoryTool ?? <div className="setup-notice"><span className="setup-icon">?</span><h3>Tool is in the service list</h3><p>This service is being prepared for the app.</p></div>;
}

function Stat({ label, value }) { return <div className="stat-card"><small>{label}</small><strong>{value}</strong></div>; }
function Message({ error }) { return error ? <p className="tool-error">{error}</p> : null; }
function Output({ value, onDownload }) { return value ? <div className="tool-output"><textarea readOnly rows={Math.min(8, Math.max(2, value.split("\n").length))} value={value} /><div className="button-row"><button type="button" className="secondary-button" onClick={() => navigator.clipboard?.writeText(value)}>Copy</button>{onDownload && <button type="button" className="secondary-button" onClick={onDownload}>Download</button>}</div></div> : null; }
function Calculator({ fields, values, set, calculate, output }) { return <div className="local-tool"><div className="calculator-fields">{fields.map(([label,key])=><label className="field-label" key={key}>{label}<input type="number" min="0" value={values[key]} onChange={set(key)} /></label>)}</div><button type="button" onClick={calculate}>Calculate</button><Output value={output} /></div>; }
