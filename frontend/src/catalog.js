import { tools as imageTools } from "./categories/images/tools.js";
import { tools as documentTools } from "./categories/documents/tools.js";
import { tools as audioVideoTools } from "./categories/audio-video/tools.js";
import { tools as textTools } from "./categories/text-productivity/tools.js";
import { tools as calculatorExtras } from "./categories/calculators/tools.js";
import { tools as developerExtras } from "./categories/developer-tools/tools.js";
import { developerTools } from "./categories/developer-tools/referenceTools.js";

const imageTypes = ".jpg,.jpeg,.png,.webp,.bmp,.tif,.tiff";

export const categories = [
  {
    name: "Image & Photo",
    services: imageTools,
  },
  {
    name: "PDF & Documents",
    services: [
      ["pdf-to-word", "PDF to Word", "Turn PDFs into editable .docx documents.", ".pdf", "ready"],
      ["word-to-pdf", "Word to PDF", "Convert .docx and .doc files into PDFs.", ".doc,.docx", "ready"],
      ["images-to-pdf", "Images to PDF", "Combine multiple JPG or PNG photos into one PDF.", imageTypes, "ready", true],
      ["pdf-to-jpg", "PDF to JPG", "Save PDF pages as high-resolution JPG images.", ".pdf", "ready"],
      ["merge-pdf", "Merge PDF", "Combine several PDF files into one document.", ".pdf", "ready", true],
      ["split-pdf", "Split PDF", "Extract a page range or separate a PDF into smaller files.", ".pdf", "ready"],
      ["compress-pdf", "Compress PDF", "Reduce the size of a PDF by optimizing its contents.", ".pdf", "ready"],
      ["unlock-pdf", "Unlock PDF", "Remove a password from a PDF when you know its password.", ".pdf", "ready"],
      ["protect-pdf", "Protect PDF", "Encrypt a PDF with a password.", ".pdf", "ready"],
      ["sign-pdf", "Sign PDF", "Place a typed electronic signature on PDF pages.", ".pdf", "ready"],
      ["reorder-pdf", "Delete / reorder PDF pages", "Remove pages or choose a new page order.", ".pdf", "ready"],
      ["pdf-to-excel", "PDF to Excel", "Extract text and tables from a PDF into a workbook.", ".pdf", "ready"],
    ],
  },
  {
    name: "Audio & Video",
    services: [
      ["video-to-mp3", "Video to MP3", "Extract an audio track from MP4, MOV, or MKV video.", ".mp4,.mov,.mkv,.webm,.avi", "ready"],
      ["compress-video", "Compress video", "Reduce video size for messages, email, or web uploads.", ".mp4,.mov,.mkv,.webm,.avi", "ready"],
      ["video-convert", "Video format converter", "Convert between MP4, MOV, AVI, and WebM.", ".mp4,.mov,.mkv,.webm,.avi", "ready"],
      ["trim-video", "Trim / cut video", "Clip unwanted sections from the start or end of a video.", ".mp4,.mov,.mkv,.webm,.avi", "ready"],
      ["video-to-gif", "Video to GIF", "Turn a short video clip into a looping GIF.", ".mp4,.mov,.mkv,.webm,.avi", "ready"],
      ["audio-cutter", "Audio cutter / ringtone maker", "Trim MP3 or WAV audio to selected timestamps.", ".mp3,.wav,.m4a,.aac,.ogg", "ready"],
      ["audio-to-text", "Audio to text", "Transcribe a voice recording into written text.", ".mp3,.wav,.m4a,.aac,.ogg,.mp4,.mkv", "needs-model"],
      ["screen-recorder", "Screen / voice recorder", "Record a screen, tab, or microphone in this browser.", "", "browser"],
    ],
  },
  {
    name: "Text & Productivity",
    services: [
      ["word-counter", "Word & character counter", "Count words, characters, sentences, and reading time.", "", "ready"],
      ["qr-generator", "QR code generator", "Create QR codes for text, URLs, Wi-Fi, or UPI payment links.", "", "ready"],
      ["password-generator", "Password generator", "Generate strong, random passwords in your browser.", "", "ready"],
      ["case-converter", "Case converter", "Convert text to uppercase, lowercase, or title case.", "", "ready"],
      ["text-diff", "Text diff checker", "Compare two text blocks and see changed lines.", "", "ready"],
      ["remove-duplicate-lines", "Remove duplicate lines", "Remove repeated entries from a list of lines.", "", "ready"],
      ["temp-mail", "Temp mail", "Create disposable email addresses to help reduce spam.", "", "needs-provider"],
      ["url-shortener", "URL shortener", "Turn a long link into a short, shareable URL.", "", "needs-provider"],
    ],
  },
  {
    name: "Calculators & Converters",
    services: [
      ["emi-calculator", "EMI / Loan calculator", "Calculate monthly payments and total loan interest.", "", "ready"],
      ["sip-calculator", "SIP / Compound interest calculator", "Estimate investment returns from recurring or one-time deposits.", "", "ready"],
      ["gst-calculator", "GST / Percentage calculator", "Calculate tax, discounts, and percentage changes.", "", "ready"],
      ["age-date-calculator", "Age & date calculator", "Find exact age or count days between two dates.", "", "ready"],
      ["unit-converter", "Currency & unit converter", "Convert length, weight, and temperature; live exchange rates need a provider.", "", "partial"],
    ],
  },
  {
    name: "Developer Tools",
    services: [
      ["json-formatter", "JSON formatter", "Beautify, minify, and validate JSON data.", "", "ready"],
      ["base64-tool", "Base64 encoder / decoder", "Encode or decode text in Base64.", "", "ready"],
      ["color-converter", "Color picker / converter", "Convert colors between HEX, RGB, and HSL.", "", "ready"],
      ["regex-tester", "Regex tester", "Test a regular expression against sample text.", "", "ready"],
      ["internet-speed-test", "Internet speed test", "Measure download, upload, and ping against a test server.", "", "needs-provider"],
    ],
  },
].map((category) => ({
  ...category,
  services: category.services.map((service) => {
    if (!Array.isArray(service)) return { ...service, category: category.name };
    const [id, name, description, accept, status, multiple] = service;
    return { id, name, description, accept, status, multiple: Boolean(multiple), category: category.name };
  }),
}));

const categoryExtras = {
  "PDF & Documents": documentTools,
  "Audio & Video": audioVideoTools,
  "Text & Productivity": textTools,
  "Calculators & Converters": calculatorExtras,
  "Developer Tools": developerExtras,
};

for (const category of categories) {
  const extras = categoryExtras[category.name] ?? [];
  category.services.push(...extras.map(([id, name, description, accept = "", multiple = false]) => ({
    id, name, description, accept, multiple, status: "planned", category: category.name, additional: true,
  })));
}

const developerCategory = categories.find((category) => category.name === "Developer Tools");
developerCategory.services.push(...developerTools.map(([id, name, description, group]) => ({
  id, name, description, accept: "", multiple: false, status: "planned",
  category: developerCategory.name, additional: true, group,
})));

export const services = categories.flatMap((category) => category.services);
export const serviceGroups = [...new Set(services.map((service) => service.group).filter(Boolean))];
