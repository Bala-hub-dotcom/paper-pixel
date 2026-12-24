export function renderCategoryTool(ctx) {
  const { service, text, setText, set, second, output, setOutput, error, setError, calcMode, setCalcMode, values, setValues, recording, setRecording, serviceBusy, setServiceBusy, serviceResult, setServiceResult, mailbox, setMailbox, mailMessages, setMailMessages, selectedMessage, setSelectedMessage, ocrProgress, setOcrProgress, tolerance, setTolerance, recorder, result, safe, saveText, Panel, Message, Output, Stat, Calculator, SpeechToText, TempMailbox, removeFlatBackground, downloadBlob, diffLines, createWorker } = ctx;
  if (service.id === "remove-background") return <div className="local-tool"><p>Choose a photo with a plain, evenly lit background. This tool removes pixels close to the selected background color.</p><label className="field-label">Background color<input type="color" value={values.hex} onChange={set("hex")} /></label><label className="field-label">Color tolerance: {tolerance}<input type="range" min="5" max="150" value={tolerance} onChange={(event) => setTolerance(Number(event.target.value))} /></label><label className="field-label">Choose image<input type="file" accept="image/*" onChange={(event) => removeFlatBackground(event.target.files?.[0], values.hex, tolerance).then(downloadBlob).catch((e) => setError(e.message))} /></label><Message error={error} /></div>;
  if (service.id === "image-ocr") return <div className="local-tool"><p>Extract printed English text in your browser. The OCR model downloads on first use.</p><label className="field-label">Choose image<input type="file" accept="image/*" disabled={serviceBusy} onChange={async (event) => { const file=event.target.files?.[0]; if(!file)return; setServiceBusy(true); setError(""); setOutput(""); setOcrProgress(0); let worker; try { worker=await createWorker("eng", 1, { logger: (info) => { if(info.status === "recognizing text") setOcrProgress(Math.round(info.progress*100)); } }); const { data }=await worker.recognize(file); setOutput(data.text.trim() || "No readable text found."); } catch(e) { setError(e.message || "OCR could not read this image."); } finally { await worker?.terminate(); setServiceBusy(false); } }} /></label>{serviceBusy && <p>Reading image… {ocrProgress}%</p>}<Message error={error} /><Output value={output} onDownload={() => saveText(output,"recognized-text.txt")} /></div>;
  return null;
}

export async function removeFlatBackground(file, color, tolerance) {
  if (!file) return;
  if (!file.type.startsWith("image/")) throw new Error("Choose an image file.");
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width; canvas.height = bitmap.height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.drawImage(bitmap, 0, 0); bitmap.close();
  const image = context.getImageData(0, 0, canvas.width, canvas.height);
  const rgb = color.slice(1).match(/.{2}/g).map((part) => parseInt(part, 16));
  const limit = Number(tolerance) * Math.sqrt(3);
  for (let index = 0; index < image.data.length; index += 4) {
    const distance = Math.hypot(image.data[index]-rgb[0], image.data[index+1]-rgb[1], image.data[index+2]-rgb[2]);
    if (distance < limit) image.data[index+3] = 0;
    else if (distance < limit * 1.35) image.data[index+3] = Math.round(image.data[index+3] * (distance-limit)/(limit*.35));
  }
  context.putImageData(image, 0, 0);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Could not export the transparent PNG.");
  return blob;
}

export function downloadBlob(blob) {
  if (!blob) return;
  const link = document.createElement("a"); link.href = URL.createObjectURL(blob); link.download = "background-removed.png"; link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

