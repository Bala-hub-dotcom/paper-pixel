import { useEffect, useMemo, useRef, useState } from "react";
import { categories, services, serviceGroups } from "./catalog.js";
import LocalTools from "./LocalTools.jsx";
import {
  AudioLines, BadgePercent, Binary, Braces, Calculator, CalendarDays,
  CaseSensitive, ChartNoAxesCombined, Clapperboard, Contact, Crop, Eraser,
  FileAudio, FileDown, FileImage, FileInput, FileOutput, FilePlus2, FileType2,
  FileVideo, Film, Files, Gauge, GitCompareArrows, Images, KeyRound, Link2,
  ListOrdered, ListX, Mail, Minimize2, Palette, PenTool, Percent, QrCode,
  Regex, Ruler, Scaling, ScanText, ScreenShare, Scissors, Search, ShieldCheck,
  Signature, Shrink, Smartphone, Stamp, Table, TextCursorInput, UnlockKeyhole,
  LoaderCircle, LogOut, Sparkles, Lock, X,
  Video, VideoOff, WandSparkles, Link
} from "lucide-react";

const localCategories = new Set(["Text & Productivity", "Calculators & Converters", "Developer Tools"]);
const categoryPresentation = {
  "Image & Photo": { Icon: Images, description: "Resize, convert, and refine your images.", badge: "bg-orange-100 text-orange-700", wash: "to-orange-50/70", accent: "bg-orange-400" },
  "PDF & Documents": { Icon: Files, description: "Convert, combine, and organize documents.", badge: "bg-blue-100 text-blue-700", wash: "to-blue-50/70", accent: "bg-blue-400" },
  "Audio & Video": { Icon: Film, description: "Edit and convert audio and video files.", badge: "bg-violet-100 text-violet-700", wash: "to-violet-50/70", accent: "bg-violet-400" },
  "Text & Productivity": { Icon: TextCursorInput, description: "Write, compare, and clean up text.", badge: "bg-emerald-100 text-emerald-700", wash: "to-emerald-50/70", accent: "bg-emerald-400" },
  "Calculators & Converters": { Icon: Calculator, description: "Calculate totals and convert common units.", badge: "bg-amber-100 text-amber-800", wash: "to-amber-50/70", accent: "bg-amber-400" },
  "Developer Tools": { Icon: Braces, description: "Format, inspect, and encode developer data.", badge: "bg-cyan-100 text-cyan-800", wash: "to-cyan-50/70", accent: "bg-cyan-400" },
};
const AUTH_ERROR_MESSAGES = {
  not_configured: "Google sign-in is not configured on the server yet. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.",
  access_denied: "Google sign-in was canceled.",
  invalid_state: "Sign-in session expired or did not match. Please try again.",
  missing_code: "Google did not return an authorization code. Please try again.",
  token_exchange_failed: "Could not complete sign-in with Google. Please try again.",
  invalid_token: "Google returned an invalid identity token. Please try again.",
  email_not_verified: "Your Google email address must be verified to sign in.",
};

const settingsByService = {
  "image-convert": ["format"],
  "image-resize": ["width", "height", "resize_mode", "scale_percent", "keep_aspect"],
  "image-compress-kb": ["target_kb"],
  "crop-rotate": ["degrees", "aspect"],
  "image-enhance": ["scale"],
  "image-watermark": ["watermark"],
  "image-border": ["border_color", "border_width"],
  "pixelate-image": ["pixel_size"],
  "change-background-color": ["background_color"],
  "round-image-corners": ["radius"],
  "pdf-to-jpg": ["dpi"],
  "split-pdf": ["pages"],
  "reorder-pdf": ["pages"],
  "protect-pdf": ["password"],
  "unlock-pdf": ["password"],
  "sign-pdf": ["signature"],
  "video-convert": ["format"],
  "trim-video": ["start", "duration"],
  "audio-cutter": ["start", "duration"],
  "video-to-gif": ["start", "duration"],
};

export default function App() {
  const [view, setView] = useState("catalog");
  const [selectedId, setSelectedId] = useState(categories[0].services[0].id);
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [downloadMessage, setDownloadMessage] = useState("");
  const [dragging, setDragging] = useState(false);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState(null);
  const [activeGroup, setActiveGroup] = useState("");
  const [auth, setAuth] = useState({ loading: true, configured: true, user: null });
  const [authError, setAuthError] = useState("");
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [settings, setSettings] = useState({ format: "jpg", width: "800", height: "600", resize_mode: "pixels", scale_percent: "50", keep_aspect: true, target_kb: "50", degrees: "0", aspect: "free", scale: "2", watermark: "", pages: "1-3", password: "", signature: "", start: "0", duration: "5", dpi: "180" });
  const fileRef = useRef(null);
  const previewRef = useRef(null);
  const [hasPreview, setHasPreview] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedTool = params.get("tool");
    const errorCode = params.get("auth_error");
    if (requestedTool && services.some((item) => item.id === requestedTool)) {
      setSelectedId(requestedTool);
      setView("tool");
    }
    if (errorCode) {
      setAuthError(AUTH_ERROR_MESSAGES[errorCode] ?? "Could not sign in with Google. Please try again.");
    }
    if (requestedTool || errorCode) {
      window.history.replaceState({}, "", window.location.pathname + window.location.hash);
    }

    let cancelled = false;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (cancelled) return;
        if (data) {
          const signedInUser = data.user ?? null;
          setAuth({ loading: false, configured: Boolean(data.configured), user: signedInUser });
          if (!signedInUser) setShowLoginModal(true);
        } else {
          setAuth({ loading: false, configured: true, user: null });
          setShowLoginModal(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setAuth({ loading: false, configured: true, user: null });
          setShowLoginModal(true);
        }
      });
    return () => { cancelled = true; };
  }, []);

  function signInHref(toolId = "") {
    const nextPath = toolId ? `/?tool=${encodeURIComponent(toolId)}` : "/";
    return `/auth/google?next=${encodeURIComponent(nextPath)}`;
  }

  function handleAuthRequired() {
    setAuth((current) => ({ ...current, loading: false, user: null }));
    setError("");
    setDownloadMessage("");
    setAuthError("Your session expired. Sign in with Google to continue using tools.");
    setShowLoginModal(true);
  }

  async function signOut() {
    try {
      await fetch("/auth/logout", { method: "POST" });
    } catch {
      // Clear local UI state even if the network request fails.
    }
    setAuth((current) => ({ ...current, loading: false, user: null }));
    setFiles([]);
    setError("");
    setDownloadMessage("");
    setAuthError("");
    if (fileRef.current) fileRef.current.value = "";
  }

  function handlePreviewLoad() {
    setHasPreview(true);
  }

  function applyPreviewResize() {
    if (!files.length || !previewRef.current) return;
    // Trigger the form submit with the new width/height settings
    // The form will read settings.width and settings.height
    if (fileRef.current) {
      // Trigger file input change to re-process with new settings
      fileRef.current.click();
    }
  }
  const selected = services.find((item) => item.id === selectedId) ?? services[0];
  const selectedCategory = categories.find((category) => category.name === activeCategory) ?? null;
  const displayCategories = useMemo(() => categories.map((category) => ({
    ...category,
    services: category.services.filter((service) => {
      const categoryMatches = search.trim() || !selectedCategory || category.name === selectedCategory.name;
      const groupMatches = !activeGroup || service.group === activeGroup;
      const text = `${service.name} ${service.description} ${service.category} ${service.group || ""}`.toLowerCase();
      return categoryMatches && groupMatches && text.includes(search.trim().toLowerCase());
    }),
  })).filter((category) => category.services.length), [activeGroup, search, selectedCategory]);
  const visibleServiceCount = displayCategories.reduce((count, category) => count + category.services.length, 0);
  const isLocal = selected.status === "planned" || localCategories.has(selected.category) || ["screen-recorder", "temp-mail", "url-shortener", "internet-speed-test", "remove-background", "image-ocr", "audio-to-text"].includes(selected.id) || (selected.additional && !selected.accept);

  function set(key, value) { setSettings((current) => ({ ...current, [key]: value })); }
  function chooseService(service) {
    setSelectedId(service.id);
    setView("tool");
    setFiles([]);
    setError("");
    setDownloadMessage("");
    setSettings((current) => ({ ...current, password: "", signature: "", watermark: "" }));
    if (fileRef.current) fileRef.current.value = "";
    if (!auth.loading && !auth.user) setShowLoginModal(true);
  }
  function openCategory(category) {
    setActiveCategory(category.name);
    setActiveGroup("");
    setSearch("");
  }
  function showCategories() {
    setActiveCategory(null);
    setActiveGroup("");
    setSearch("");
  }
  function chooseFooterTool(service) {
    setActiveCategory(service.category);
    setActiveGroup("");
    setSearch("");
    chooseService(service);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function acceptFiles(list) {
    const picked = Array.from(list ?? []);
    setFiles(selected.multiple ? picked : picked.slice(0, 1));
    setError("");
    setDownloadMessage("");
  }

  async function convert(event) {
    event.preventDefault();
    if (!files.length) { setError("Choose a file to continue."); return; }
    setBusy(true);
    setError("");
    const body = new FormData();
    body.append("service", selected.id);
    files.forEach((file) => body.append("files", file));
    for (const key of settingsByService[selected.id] ?? []) {
      if (key === "keep_aspect") { if (settings[key]) body.append(key, "on"); }
      else body.append(key, settings[key]);
    }
    try {
      const response = await fetch("/api/convert", { method: "POST", body });
      if (response.status === 401) {
        handleAuthRequired();
        return;
      }
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.error || "The conversion failed. Please try again.");
      }
      const blob = await response.blob();
      const disposition = response.headers.get("content-disposition") ?? "";
      const filename = disposition.match(/filename="?([^";]+)"?/i)?.[1] ?? "paper-pixel-output";
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setDownloadMessage(`Your ${selected.name.toLowerCase()} download is ready.`);
    } catch (exception) { setError(exception.message); }
    finally { setBusy(false); }
  }

  return <>
    <header id="top" className="topbar">
      <a className="brand" href="/" aria-label="Paper Pixel home"><span className="brand-mark">P</span><span>paper<span className="brand-accent">pixel</span></span></a>
      <AuthControl auth={auth} onSignOut={signOut} onOpenLogin={() => setShowLoginModal(true)} />
    </header>
    <main className="page-shell">
      {authError && <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-900" role="alert"><span>{authError}</span><button type="button" aria-label="Dismiss sign-in message" onClick={() => setAuthError("")} className="grid size-8 shrink-0 place-items-center rounded-lg text-orange-700 transition hover:bg-orange-100"><X size={16} /></button></div>}
      {view === "catalog" ? <section className="relative isolate mb-7 overflow-hidden rounded-[2rem] border border-white/80 bg-gradient-to-br from-white via-white to-violet-50/80 px-6 py-8 shadow-[0_24px_70px_-38px_rgba(51,37,79,0.32)] sm:px-9 sm:py-10 lg:grid lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-8 lg:px-12">
        <div className="pointer-events-none absolute -right-20 -top-28 -z-10 size-80 rounded-full bg-orange-200/35 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-36 left-1/3 -z-10 size-80 rounded-full bg-violet-200/35 blur-3xl" />
        <div className="relative">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white bg-white/80 px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur"><span className="grid size-6 place-items-center rounded-full bg-orange-100 text-orange-700"><WandSparkles size={14} /></span>Your everyday toolkit <span className="text-slate-300">·</span> {services.length} tools</div>
          <h1 className="max-w-2xl text-4xl font-bold leading-[1.05] tracking-[-0.045em] text-slate-950 sm:text-5xl lg:text-[3.65rem]">Small tasks,<br className="hidden sm:block" /> <span className="bg-gradient-to-r from-orange-600 via-rose-500 to-violet-600 bg-clip-text text-transparent">beautifully simple.</span></h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">Everything you need to work with images, documents, text, and more—without the busywork.</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-500"><span className="inline-flex items-center gap-2"><span className="size-2 rounded-full bg-emerald-500 ring-4 ring-emerald-100" />Simple tools, ready when you are</span><span>Search across every category</span></div>
          <div className="mt-7 flex flex-wrap items-center gap-3"><a href="#categories" className="inline-flex min-h-12 items-center gap-3 rounded-xl bg-slate-950 px-5 text-sm font-semibold text-white shadow-lg shadow-slate-900/15 transition hover:-translate-y-0.5 hover:bg-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2">Explore categories <span aria-hidden="true">↓</span></a><span className="text-xs font-medium text-slate-500">Free tools for everyday tasks</span></div>
          <div className="mt-7 grid max-w-sm grid-cols-2 gap-2 lg:hidden"><span className="inline-flex items-center gap-2 rounded-xl border border-white bg-white/75 px-3 py-2.5 text-xs font-semibold text-slate-700 shadow-sm"><Images size={16} className="text-orange-600" />Image tools</span><span className="inline-flex items-center gap-2 rounded-xl border border-white bg-white/75 px-3 py-2.5 text-xs font-semibold text-slate-700 shadow-sm"><Files size={16} className="text-blue-600" />PDF tools</span><span className="inline-flex items-center gap-2 rounded-xl border border-white bg-white/75 px-3 py-2.5 text-xs font-semibold text-slate-700 shadow-sm"><TextCursorInput size={16} className="text-emerald-600" />Text tools</span><span className="inline-flex items-center gap-2 rounded-xl border border-white bg-white/75 px-3 py-2.5 text-xs font-semibold text-slate-700 shadow-sm"><Braces size={16} className="text-violet-600" />Developer tools</span></div>
        </div>
        <div className="relative mx-auto mt-8 hidden h-64 w-full max-w-md lg:mt-0 lg:block" aria-hidden="true">
          <div className="absolute left-10 top-5 h-52 w-72 rotate-[-7deg] rounded-[1.75rem] bg-gradient-to-br from-orange-200 via-rose-100 to-violet-200 shadow-xl shadow-violet-900/10" />
          <div className="absolute left-8 top-2 h-56 w-72 rotate-[3deg] rounded-[1.75rem] border border-white/80 bg-white/80 p-5 shadow-2xl shadow-violet-900/10 backdrop-blur-xl">
            <div className="flex items-center justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">PAPER PIXEL</p><p className="mt-1 text-lg font-bold tracking-tight text-slate-900">A little help, right here.</p></div><span className="grid size-10 place-items-center rounded-2xl bg-violet-100 text-violet-700"><WandSparkles size={20} /></span></div>
            <div className="mt-5 grid grid-cols-2 gap-2.5"><div className="flex items-center gap-2 rounded-xl bg-orange-50 p-3"><span className="grid size-8 place-items-center rounded-lg bg-white text-orange-600 shadow-sm"><Images size={16} /></span><span className="text-xs font-semibold text-slate-700">Image tools</span></div><div className="flex items-center gap-2 rounded-xl bg-blue-50 p-3"><span className="grid size-8 place-items-center rounded-lg bg-white text-blue-600 shadow-sm"><Files size={16} /></span><span className="text-xs font-semibold text-slate-700">PDF tools</span></div><div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3"><span className="grid size-8 place-items-center rounded-lg bg-white text-emerald-600 shadow-sm"><TextCursorInput size={16} /></span><span className="text-xs font-semibold text-slate-700">Text tools</span></div><div className="flex items-center gap-2 rounded-xl bg-violet-50 p-3"><span className="grid size-8 place-items-center rounded-lg bg-white text-violet-600 shadow-sm"><Braces size={16} /></span><span className="text-xs font-semibold text-slate-700">Dev tools</span></div></div>
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3"><span className="text-xs text-slate-500">Find your next shortcut</span><span className="grid size-7 place-items-center rounded-full bg-slate-900 text-white"><Search size={13} /></span></div>
          </div>
          <span className="absolute -right-1 top-0 grid size-12 place-items-center rounded-2xl border border-white bg-white text-orange-500 shadow-lg shadow-orange-900/10"><Sparkles size={20} /></span>
        </div>
      </section> : <section className="intro"><p className="eyebrow">YOUR EVERYDAY TOOLKIT</p><h1>Make your files<br /><span>work for you.</span></h1><p className="intro-copy">Image, document, audio, video, text, and developer tools in one place.</p></section>}
      {view === "catalog" ? <>
        <div className="sticky top-0 z-30 -mx-4 border-b border-slate-200/80 bg-[#f7f6fb]/95 px-4 py-3 backdrop-blur-xl sm:-mx-6 sm:px-6">
          <label className="flex h-14 w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 shadow-sm transition focus-within:border-orange-400 focus-within:ring-4 focus-within:ring-orange-100">
            <Search size={20} className="shrink-0 text-slate-400" aria-hidden="true" />
            <input aria-label="Search all tools" type="search" placeholder={`Search all ${services.length} tools`} value={search} onChange={(event) => { setSearch(event.target.value); setActiveCategory(null); setActiveGroup(""); }} className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 sm:text-base" />
            {search && <button type="button" aria-label="Clear search" onClick={() => { setSearch(""); setActiveCategory(null); }} className="grid size-10 shrink-0 place-items-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"><X size={18} /></button>}
          </label>
        </div>

        {search.trim() ? <section className="pt-8" aria-label="Tool search results">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p className="eyebrow">SEARCH RESULTS</p><h2 className="text-2xl font-bold tracking-tight text-slate-900">{visibleServiceCount} matching tools</h2></div><button type="button" onClick={() => { setSearch(""); setActiveCategory(null); }} className="min-h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:border-orange-300 hover:bg-orange-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500">Clear search</button></div>
          <ToolGroups groups={displayCategories} onChoose={chooseService} />
          {!visibleServiceCount && <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">No tools match “{search}”. Try another search.</p>}
        </section> : selectedCategory ? <section className="pt-8" aria-label={`${selectedCategory.name} tools`}>
          <div className="mb-6">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2"><p className="eyebrow !mb-0">BROWSE CATEGORY</p><button type="button" onClick={showCategories} className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-slate-600 transition hover:bg-white hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"><span aria-hidden="true">←</span> Back to All Categories</button></div>
            <div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-3xl font-bold tracking-tight text-slate-900">{selectedCategory.name}</h2><p className="mt-2 text-sm text-slate-600">{categoryPresentation[selectedCategory.name]?.description}</p></div><span className="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-700">{visibleServiceCount} tools</span></div>
          </div>
          {selectedCategory.name === "Developer Tools" && <div className="mb-6 flex gap-2 overflow-x-auto pb-2" aria-label="Filter developer tools by group">{serviceGroups.map((group) => <button key={group} type="button" aria-pressed={activeGroup === group} onClick={() => setActiveGroup(activeGroup === group ? "" : group)} className={`min-h-11 shrink-0 rounded-full border px-4 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 ${activeGroup === group ? "border-violet-300 bg-violet-50 text-violet-800" : "border-slate-200 bg-white text-slate-700 hover:border-violet-200 hover:bg-violet-50"}`}>{group}</button>)}</div>}
          <ToolGroups groups={displayCategories} onChoose={chooseService} />
        </section> : <section id="categories" className="pt-8 scroll-mt-36" aria-label="Browse tools by category">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => <CategoryCard key={category.name} category={category} onClick={() => openCategory(category)} />)}
          </div>
        </section>}
      </> : <section className="tool-page" aria-label={`${selected.name} workspace`}>
        <button className="back-to-tools" type="button" onClick={() => { setView("catalog"); setFiles([]); setError(""); setDownloadMessage(""); setSettings((current) => ({ ...current, password: "", signature: "", watermark: "" })); if (fileRef.current) fileRef.current.value = ""; }}>← <span>Back to {activeCategory ?? (search ? "search results" : "all categories")}</span></button>
        <section className="form-panel">
          <div className="form-heading"><div className="format-tag">{selected.category}</div><ToolGlyph service={selected} /><h2>{selected.name}</h2><p>{selected.description}</p></div>
          {error && <div className="alert" role="alert">{error}</div>}
          {downloadMessage && <div className="success-message" role="status" aria-live="polite">{downloadMessage} Check your downloads.</div>}
          {auth.loading ? <div className="setup-notice" role="status"><p>Checking your Google sign-in status…</p></div> : !auth.user ? <SignInGate toolName={selected.name} configured={auth.configured} signInHref={signInHref(selected.id)} /> : isLocal ? (
            // Preview area for interactive tools
            <div className="preview-wrapper">
              {files.length && (
                <div className="preview-container">
                  <img
                    ref={previewRef}
                    src={URL.createObjectURL(files[0])}
                    alt="Preview"
                    onLoad={handlePreviewLoad}
                    style={{
                      maxWidth: '100%',
                      height: 'auto',
                      borderRadius: '8px',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    }}
                  />
                  {hasPreview && (
                    <div className="preview-controls">
                      <label className="field-label">
                        Resize width (px)
                        <input
                          type="number"
                          value={settings.width}
                          onChange={(e) => set("width", e.target.value)}
                          min="1"
                          max="12000"
                          style={{ width: '100%' }}
                        />
                      </label>
                      <label className="field-label" style={{ marginTop: '12px' }}>
                        Resize height (px)
                        <input
                          type="number"
                          value={settings.height}
                          onChange={(e) => set("height", e.target.value)}
                          min="1"
                          max="12000"
                          style={{ width: '100%' }}
                        />
                      </label>
                      <button
                        onClick={applyPreviewResize}
                        className="submit-button mt-3"
                        style={{ width: '100%', marginTop: '8px' }}
                      >
                        Apply preview resize
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        ) : (
          <SignInGate toolName={selected.name} configured={auth.configured} signInHref={signInHref(selected.id)} />
        )}
        {auth.loading ? <div className="setup-notice" role="status"><p>Checking your Google sign-in status…</p></div> : !auth.user ? <SignInGate toolName={selected.name} configured={auth.configured} signInHref={signInHref(selected.id)} /> : isLocal ? <LocalTools key={selected.id} service={selected} onAuthRequired={handleAuthRequired} /> : <form onSubmit={convert} aria-busy={busy}>
            <label className={`upload-zone${dragging ? " dragging" : ""}`} onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(event) => { event.preventDefault(); setDragging(false); acceptFiles(event.dataTransfer.files); }}>
              <span className="upload-icon" aria-hidden="true">↑</span><strong>Drop your file here or <span>browse</span></strong><small>{selected.accept ? `${selected.accept.split(",").map((type) => type.replace(".", "").toUpperCase()).join(", ")} · ` : ""}{selected.multiple ? "Choose files · Up to 50 MB total" : "One file · Up to 50 MB"}</small>
              <input ref={fileRef} type="file" accept={selected.accept} multiple={selected.multiple} required onChange={(event) => acceptFiles(event.target.files)} />
            </label>
            <div className="file-selection" aria-live="polite">{files.length > 0 && <><span>{files.length === 1 ? files[0].name : `${files.length} files selected`}</span><button type="button" onClick={() => { setFiles([]); if (fileRef.current) fileRef.current.value = ""; }} aria-label="Remove selected file">Remove</button></>}</div>
            <FileOptions service={selected} settings={settings} set={set} />
            {selected.id === "pdf-to-word" && <p className="service-hint">Scanned PDFs need OCR before conversion. Complex layouts may need editing.</p>}
            {selected.id === "word-to-pdf" && <p className="service-hint">DOCX uses the built-in Python converter. Legacy DOC files need LibreOffice.</p>}
            {selected.id === "sign-pdf" && <p className="service-hint">This places a typed signature mark on the page. It is not a certificate-backed digital signature.</p>}
            <button className="submit-button" type="submit" aria-live="polite" disabled={busy || !files.length}><span>{busy ? <><LoaderCircle className="loading-spinner" size={17} aria-hidden="true" />Processing…</> : "Convert now"}</span><span aria-hidden="true">→</span></button>
          </form>}
        </section>
      </section>}
      <SiteFooter onChoose={chooseFooterTool} />
    </main>
    <LoginModal
      open={showLoginModal && !auth.loading && !auth.user}
      onClose={() => setShowLoginModal(false)}
      signInHref={signInHref(view === "tool" ? selected.id : "")}
      configured={auth.configured}
      error={authError}
      toolName={view === "tool" ? selected.name : ""}
    />
  </>;
}

function GoogleMark() {
  return <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87Z" />
    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3c-1.07.72-2.44 1.15-4.06 1.15-3.13 0-5.78-2.11-6.73-4.96H1.26v3.11A12 12 0 0 0 12 24Z" />
    <path fill="#FBBC05" d="M5.27 14.29a7.2 7.2 0 0 1 0-4.58V6.6H1.26a12 12 0 0 0 0 10.8l4.01-3.11Z" />
    <path fill="#EA4335" d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.26 6.6l4.01 3.11C6.22 6.86 8.87 4.75 12 4.75Z" />
  </svg>;
}

function AuthControl({ auth, onSignOut, onOpenLogin }) {
  const [imageFailed, setImageFailed] = useState(false);
  useEffect(() => { setImageFailed(false); }, [auth.user?.picture]);
  if (auth.loading) {
    return <span className="inline-flex min-h-9 items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 text-xs font-medium text-slate-500">Checking session…</span>;
  }
  if (!auth.user) {
    return <button type="button" onClick={onOpenLogin} className="inline-flex min-h-10 shrink-0 items-center gap-2.5 rounded-full border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-800 shadow-sm transition hover:border-orange-300 hover:bg-orange-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2">
      <GoogleMark />
      <span>Sign in</span>
    </button>;
  }
  const displayName = auth.user.name || auth.user.email;
  const initial = (displayName || "U").slice(0, 1).toUpperCase();
  return <div className="flex shrink-0 items-center gap-2 sm:gap-3">
    <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1 pl-1 pr-3" title={auth.user.email}>
      {auth.user.picture && !imageFailed ? <img src={auth.user.picture} alt={displayName} referrerPolicy="no-referrer" onError={() => setImageFailed(true)} className="size-7 shrink-0 rounded-full object-cover ring-1 ring-slate-200" /> : <span className="grid size-7 shrink-0 place-items-center rounded-full bg-orange-100 text-xs font-bold text-orange-700" aria-hidden="true">{initial}</span>}
      <span className="max-w-28 truncate text-xs font-semibold text-slate-800 sm:max-w-48">{displayName}</span>
    </div>
    <button type="button" onClick={onSignOut} className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2">
      <LogOut size={14} aria-hidden="true" />
      <span className="hidden sm:inline">Sign out</span>
    </button>
  </div>;
}

function LoginModal({ open, onClose, signInHref, configured, error, toolName }) {
  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm" role="presentation" onClick={onClose}>
    <div role="dialog" aria-modal="true" aria-labelledby="login-modal-title" className="relative w-full max-w-md rounded-3xl border border-white/80 bg-white p-7 text-center shadow-2xl shadow-slate-950/20 sm:p-8" onClick={(event) => event.stopPropagation()}>
      <button type="button" onClick={onClose} aria-label="Close sign-in dialog" className="absolute right-4 top-4 grid size-9 place-items-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"><X size={18} /></button>
      <span className="mx-auto mb-4 grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-[#f28158] to-[#e85f72] text-xl font-extrabold text-white shadow-lg shadow-orange-500/25" aria-hidden="true">P</span>
      <h2 id="login-modal-title" className="text-2xl font-bold tracking-tight text-slate-950">{toolName ? `Sign in to use ${toolName}` : "Sign in to Paper Pixel"}</h2>
      <p className="mx-auto mt-2.5 max-w-xs text-sm leading-6 text-slate-600">Continue with your Google account to unlock all {services.length} tools. Your profile picture and name will appear in the top bar.</p>
      {error && <p className="mt-4 rounded-xl border border-orange-200 bg-orange-50 px-3.5 py-2.5 text-xs font-medium text-orange-900" role="alert">{error}</p>}
      <a href={signInHref} className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-900 shadow-sm transition hover:-translate-y-0.5 hover:border-orange-300 hover:bg-orange-50/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2">
        <GoogleMark />
        <span>Continue with Google</span>
      </a>
      {!configured && <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900">Server setup required: set <code>GOOGLE_CLIENT_ID</code> and <code>GOOGLE_CLIENT_SECRET</code> to enable Google login.</p>}
      <p className="mt-5 text-xs text-slate-400">Uploaded files are deleted immediately after processing.</p>
      <button type="button" onClick={onClose} className="mt-3 text-xs font-semibold text-slate-500 transition hover:text-slate-800">Browse tools first</button>
    </div>
  </div>;
}

function SignInGate({ toolName, configured, signInHref }) {
  return <div className="rounded-2xl border border-slate-200 bg-slate-50/70 px-6 py-10 text-center">
    <span className="mx-auto mb-4 grid size-12 place-items-center rounded-2xl bg-orange-100 text-orange-600" aria-hidden="true"><Lock size={22} /></span>
    <h3 className="text-lg font-bold tracking-tight text-slate-900">Sign in to use {toolName}</h3>
    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">Sign in with your Google account to unlock all Paper Pixel tools. Uploaded files are still deleted immediately after processing.</p>
    <a href={signInHref} className="mt-6 inline-flex min-h-11 items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-900 shadow-sm transition hover:-translate-y-0.5 hover:border-orange-300 hover:shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2">
      <GoogleMark />
      <span>Continue with Google</span>
    </a>
    {!configured && <p className="mx-auto mt-4 max-w-md rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900">Server setup required: set <code>GOOGLE_CLIENT_ID</code> and <code>GOOGLE_CLIENT_SECRET</code> environment variables to enable Google login.</p>}
  </div>;
}

function CategoryCard({ category, onClick }) {
  const presentation = categoryPresentation[category.name];
  const Icon = presentation.Icon;
  return <button type="button" onClick={onClick} className={`group relative flex min-h-56 flex-col items-start overflow-hidden rounded-2xl border border-white bg-gradient-to-br from-white ${presentation.wash} p-6 text-left shadow-[0_8px_28px_-20px_rgba(47,38,70,0.35)] ring-1 ring-slate-200/70 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 sm:p-7`}>
    <span className={`pointer-events-none absolute -right-8 -top-9 size-28 rounded-full opacity-50 transition duration-500 group-hover:scale-125 ${presentation.accent}`} />
    <span className={`relative grid size-12 place-items-center rounded-2xl shadow-sm ring-1 ring-white/80 transition duration-300 group-hover:rotate-[-4deg] group-hover:scale-105 ${presentation.badge}`}><Icon size={24} strokeWidth={1.8} aria-hidden="true" /></span>
    <span className="relative mt-5 text-lg font-semibold tracking-tight text-slate-900">{category.name}</span>
    <span className="relative mt-2 line-clamp-1 text-sm leading-6 text-slate-600">{presentation.description}</span>
    <span className="relative mt-auto flex w-full items-center justify-between pt-6"><span className="rounded-full border border-white/90 bg-white/75 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm">{category.services.length} tools</span><span className="grid size-9 place-items-center rounded-full bg-white/80 text-sm font-semibold text-slate-700 shadow-sm transition group-hover:translate-x-1 group-hover:bg-slate-900 group-hover:text-white" aria-hidden="true">→</span></span>
  </button>;
}

function ToolGroups({ groups, onChoose }) {
  return groups.map((category) => {
    const groupedTools = category.services.reduce((result, service) => {
      const group = service.group || "";
      (result[group] ??= []).push(service);
      return result;
    }, {});
    return <section key={category.name} className="mb-8">
      {groups.length > 1 && <h3 className="mb-4 text-lg font-semibold tracking-tight text-slate-900">{category.name}</h3>}
      {Object.entries(groupedTools).map(([group, tools]) => <div key={group || "general"} className="mb-6">
        {group && <h4 className="mb-3 text-base font-semibold text-slate-800">{group}</h4>}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">{tools.map((item) => <ToolCard key={item.id} item={item} onChoose={onChoose} />)}</div>
      </div>)}
    </section>;
  });
}

function ToolCard({ item, onChoose }) {
  return <button type="button" onClick={() => onChoose(item)} className="group flex min-h-44 flex-col items-start rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2">
    <ToolGlyph service={item} />
    <span className="mt-4 text-sm font-semibold tracking-tight text-slate-900">{item.name}</span>
    <span className="mt-1 text-sm leading-5 text-slate-600">{item.description}</span>
    {item.status === "planned" && <span className="mt-auto pt-3 text-xs font-medium text-slate-500">Planned</span>}
  </button>;
}

function SiteFooter({ onChoose }) {
  const footerColumns = [
    ["Image & Photo", "Text & Productivity"],
    ["PDF & Documents", "Calculators & Converters"],
    ["Audio & Video", "Developer Tools"],
  ].map((column) => column.map((name) => categories.find((category) => category.name === name)).filter(Boolean));

  return <footer className="site-footer mt-20 border-t border-slate-200 bg-white px-5 py-10 text-slate-600 sm:px-8 sm:py-12">
    <div className="mx-auto max-w-7xl">
      <div className="grid gap-x-10 gap-y-9 sm:grid-cols-2 xl:grid-cols-3">
        {footerColumns.map((column, index) => <div key={index} className="space-y-9">
          {column.map((category) => <section key={category.name} aria-label={category.name}>
            <div className="mb-3 flex items-baseline justify-between gap-3 border-b border-slate-200 pb-2">
              <h3 className="text-sm font-semibold text-slate-900">{category.name}</h3>
              <span className="shrink-0 text-[11px] text-slate-400">{category.services.length} tools</span>
            </div>
            <ul className="grid grid-cols-1 gap-x-5 gap-y-1.5 sm:grid-cols-2">
              {category.services.map((service) => <li key={service.id} className="min-w-0">
                <button type="button" onClick={() => onChoose(service)} className="min-h-7 max-w-full text-left text-xs leading-5 text-slate-600 transition hover:text-orange-700 focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500">
                  <span>{service.name}</span>{service.status === "planned" && <span className="ml-1.5 text-[10px] text-slate-400">Soon</span>}
                </button>
              </li>)}
            </ul>
          </section>)}
        </div>)}
      </div>

      <div className="mt-9 border-t border-slate-200 pt-4 text-xs text-slate-400 flex flex-col sm:flex-row justify-between items-center gap-3">
        <span>© {new Date().getFullYear()} Paper Pixel</span>
        <div className="flex gap-4">
          <a href="https://github.com/paper-pixel/paper-pixel" target="_blank" rel="noopener noreferrer" aria-label="GitHub repository" className="hover:text-orange-700 transition">
            <GitCompareArrows size={16} aria-hidden="true" />
          </a>
          <a href="https://twitter.com/paperpixel" target="_blank" rel="noopener noreferrer" aria-label="Twitter" className="hover:text-orange-700 transition">
            <X size={16} aria-hidden="true" />
          </a>
          <a href="https://linkedin.com/company/paper-pixel" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="hover:text-orange-700 transition">
            <Link size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  </footer>;
}

const serviceIcons = {
  "image-convert": Images, "image-resize": Scaling, "image-compress": FileImage,
  "image-compress-kb": BadgePercent, "remove-background": Eraser,
  "passport-photo": Contact, "signature-resizer": Signature, "crop-rotate": Crop,
  "heic-to-jpg": Smartphone, "image-ocr": ScanText, "image-enhance": WandSparkles,
  "image-watermark": Stamp,
  "pdf-to-word": FileOutput, "word-to-pdf": FileInput, "images-to-pdf": Files,
  "pdf-to-jpg": FileDown, "merge-pdf": FilePlus2, "split-pdf": Scissors,
  "compress-pdf": Shrink, "unlock-pdf": UnlockKeyhole, "protect-pdf": ShieldCheck,
  "sign-pdf": PenTool, "reorder-pdf": ListOrdered, "pdf-to-excel": Table,
  "video-to-mp3": Video, "compress-video": Clapperboard, "video-convert": Film,
  "trim-video": VideoOff, "video-to-gif": FileVideo, "audio-cutter": FileAudio,
  "audio-to-text": AudioLines, "screen-recorder": ScreenShare,
  "word-counter": TextCursorInput, "qr-generator": QrCode,
  "password-generator": KeyRound, "case-converter": CaseSensitive,
  "text-diff": GitCompareArrows, "remove-duplicate-lines": ListX,
  "temp-mail": Mail, "url-shortener": Link2,
  "emi-calculator": Calculator, "sip-calculator": ChartNoAxesCombined,
  "gst-calculator": Percent, "age-date-calculator": CalendarDays,
  "unit-converter": Ruler, "json-formatter": Braces, "base64-tool": Binary,
  "color-converter": Palette, "regex-tester": Regex,
  "internet-speed-test": Gauge,
};

function ToolGlyph({ service }) {
  const iconPool = [Images, Scaling, FileImage, BadgePercent, Eraser, Contact, Signature, Crop, Smartphone, ScanText, WandSparkles, Stamp, FileOutput, FileInput, Files, FileDown, FilePlus2, Scissors, Shrink, UnlockKeyhole, ShieldCheck, PenTool, ListOrdered, Table, Video, Clapperboard, Film, VideoOff, FileVideo, FileAudio, AudioLines, ScreenShare, TextCursorInput, QrCode, KeyRound, CaseSensitive, GitCompareArrows, ListX, Mail, Link2, Calculator, ChartNoAxesCombined, Percent, CalendarDays, Ruler, Braces, Binary, Palette, Regex, Gauge];
  const hash = [...service.id].reduce((sum, character) => sum + character.charCodeAt(0), 0);
  const Icon = serviceIcons[service.id] ?? (service.additional ? iconPool[hash % iconPool.length] : FileType2);
  const categoryIndex = categories.findIndex((category) => category.name === service.category);
  const colors = ["coral", "green", "blue", "yellow", "purple", "teal"];
  return <span className={`tool-glyph glyph-${colors[Math.max(categoryIndex, 0)] || "coral"}`} aria-hidden="true"><Icon size={23} strokeWidth={1.8} /></span>;
}

function FileOptions({ service, settings, set }) {
  const field = (label, key, type = "text", attrs = {}) => <label className="field-label" key={key}>{label}<input type={type} value={settings[key]} onChange={(event) => set(key, event.target.value)} {...attrs} /></label>;
  if (service.id === "image-convert") return <div className="options"><label>Convert image to<select value={settings.format} onChange={(event) => set("format", event.target.value)}><option value="jpg">JPG</option><option value="png">PNG</option><option value="webp">WebP</option></select></label></div>;
  if (service.id === "image-resize") return <div className="options"><label>Resize by<select value={settings.resize_mode} onChange={(event) => set("resize_mode", event.target.value)}><option value="pixels">Pixel dimensions</option><option value="percent">Percentage</option></select></label>{settings.resize_mode === "percent" ? field("Scale (%)", "scale_percent", "number", {min:1,max:400}) : <div className="dimension-fields">{field("Width (px)","width","number",{min:1,max:12000})}{field("Height (px)","height","number",{min:1,max:12000})}</div>}<label className="check-option"><input type="checkbox" checked={settings.keep_aspect} onChange={(event) => set("keep_aspect", event.target.checked)} />Keep aspect ratio</label></div>;
  if (service.id === "image-compress-kb") return <div className="options">{field("Target file size (KB)","target_kb","number",{min:5,max:5000})}</div>;
  if (service.id === "passport-photo") return <div className="options"><p>Standard 35 × 45 mm print size at 300 DPI (413 × 531 px).</p></div>;
  if (service.id === "signature-resizer") return <div className="options"><p>Outputs a transparent PNG with the scanned ink cleaned and centered.</p></div>;
  if (service.id === "crop-rotate") return <div className="options"><div className="dimension-fields"><label>Rotation<select value={settings.degrees} onChange={(event) => set("degrees", event.target.value)}><option value="0">0°</option><option value="90">90°</option><option value="180">180°</option><option value="270">270°</option></select></label><label>Crop ratio<select value={settings.aspect} onChange={(event) => set("aspect", event.target.value)}>{["free","1:1","4:3","3:2","16:9","4:5"].map((ratio)=><option key={ratio}>{ratio}</option>)}</select></label></div></div>;
  if (service.id === "image-enhance") return <div className="options"><label>Enlarge<select value={settings.scale} onChange={(event) => set("scale", event.target.value)}><option value="2">2×</option><option value="3">3×</option><option value="4">4×</option></select></label><p>Uses high-quality resampling and light sharpening, not AI reconstruction.</p></div>;
  if (service.id === "image-watermark") return <div className="options">{field("Watermark text","watermark","text",{maxLength:80,required:true})}</div>;
  if (service.id === "image-border") return <div className="options">{field("Border color","border_color","text",{defaultValue:"#ffffff"})}{field("Border width (px)","border_width","number",{min:1,max:200})}</div>;
  if (service.id === "pixelate-image") return <div className="options">{field("Pixel size","pixel_size","number",{min:2,max:50})}</div>;
  if (service.id === "change-background-color") return <div className="options">{field("Background color","background_color","text",{defaultValue:"#ffffff"})}</div>;
  if (service.id === "round-image-corners") return <div className="options">{field("Corner radius (px)","radius","number",{min:1,max:500})}</div>;
  if (service.id === "pdf-to-jpg") return <div className="options">{field("Resolution (DPI)","dpi","number",{min:72,max:400})}</div>;
  if (["split-pdf","reorder-pdf"].includes(service.id)) return <div className="options">{field(service.id === "split-pdf" ? "Pages to extract" : "Page order (leave out pages to delete)","pages","text",{placeholder:"1-3, 5"})}<small>Use page numbers like 1-3, 5.</small></div>;
  if (["protect-pdf","unlock-pdf"].includes(service.id)) return <div className="options">{field("PDF password","password","password",{required:true,autoComplete:"new-password"})}</div>;
  if (service.id === "sign-pdf") return <div className="options">{field("Type your signature","signature","text",{required:true,maxLength:100})}</div>;
  if (service.id === "video-convert") return <div className="options"><label>Output format<select value={settings.format} onChange={(event) => set("format", event.target.value)}><option value="mp4">MP4</option><option value="mov">MOV</option><option value="avi">AVI</option><option value="webm">WebM</option></select></label></div>;
  if (["trim-video","audio-cutter","video-to-gif"].includes(service.id)) return <div className="options dimension-fields">{field("Start (seconds)","start","number",{min:0,step:0.1})}{field("Duration (seconds)","duration","number",{min:0.1,step:0.1})}</div>;
  return null;
}
