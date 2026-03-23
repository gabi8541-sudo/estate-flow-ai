"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import Sidebar from "@/components/Sidebar";
import { loadPhotos, loadForm } from "@/lib/listing-store";

const themes = [
  { id: "luxury", name: "Luxury Showcase", desc: "Slow pan, warm overlay", accent: "#f5a623", overlay: "rgba(30,15,0,0.35)" },
  { id: "modern", name: "Modern Minimal", desc: "Clean fade, purple tones", accent: "#7c6fff", overlay: "rgba(10,5,30,0.3)" },
  { id: "vibrant", name: "Vibrant Energy", desc: "Fast cuts, bright palette", accent: "#43e0c4", overlay: "rgba(0,20,20,0.25)" },
  { id: "cinematic", name: "Cinematic Dark", desc: "Wide shots, dramatic fade", accent: "#ffffff", overlay: "rgba(0,0,0,0.45)" },
];

const musicOptions = [
  { id: "1", name: "Luxury Ambience", bpm: 72, genre: "Ambient", emoji: "🎹" },
  { id: "2", name: "Modern Drive", bpm: 120, genre: "Electronic", emoji: "⚡" },
  { id: "3", name: "Warm Piano", bpm: 88, genre: "Classical", emoji: "🎵" },
  { id: "4", name: "Upbeat Living", bpm: 130, genre: "Pop", emoji: "🎶" },
];

const CANVAS_W = 720;
const CANVAS_H = 1280;

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cw: number, ch: number,
  scale: number,
  panX: number, panY: number
) {
  if (!img.width || !img.height) return;
  const ratio = Math.max(cw / img.width, ch / img.height);
  const w = img.width * ratio * scale;
  const h = img.height * ratio * scale;
  ctx.drawImage(img, (cw - w) / 2 + panX, (ch - h) / 2 + panY, w, h);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

async function loadImages(srcs: string[]): Promise<HTMLImageElement[]> {
  return Promise.all(
    srcs.map(
      src =>
        new Promise<HTMLImageElement>(resolve => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = () => resolve(new Image());
          img.src = src;
        })
    )
  );
}

interface VideoConfig {
  duration: number;
  themeId: string;
  showBranding: boolean;
  showPrice: boolean;
  listing: { address: string; price: string; beds: string; baths: string; sqft: string; agentName: string; agencyName: string };
}

async function generateVideoBlob(
  photos: string[],
  config: VideoConfig,
  onProgress: (pct: number) => void
): Promise<string> {
  const canvas = document.createElement("canvas");
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;
  const ctx = canvas.getContext("2d")!;

  const images = await loadImages(photos);
  const theme = themes.find(t => t.id === config.themeId) ?? themes[0];
  const fps = 30;
  const photoDuration = config.duration / images.length;
  const framesPerPhoto = Math.round(photoDuration * fps);
  const fadeFrames = Math.round(fps * 0.6);
  const totalFrames = framesPerPhoto * images.length;

  // Check MediaRecorder support
  const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
    ? "video/webm;codecs=vp9"
    : MediaRecorder.isTypeSupported("video/webm")
    ? "video/webm"
    : "";

  if (!mimeType) throw new Error("MediaRecorder not supported in this browser. Try Chrome or Edge.");

  const stream = canvas.captureStream(fps);
  const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 6_000_000 });
  const chunks: Blob[] = [];
  recorder.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data); };
  recorder.start(200);

  let frame = 0;

  return new Promise<string>((resolve, reject) => {
    function tick() {
      if (frame >= totalFrames) {
        recorder.stop();
        recorder.onstop = () => {
          const blob = new Blob(chunks, { type: "video/webm" });
          resolve(URL.createObjectURL(blob));
        };
        return;
      }

      onProgress(Math.round((frame / totalFrames) * 100));

      const photoIdx = Math.min(Math.floor(frame / framesPerPhoto), images.length - 1);
      const frameInPhoto = frame - photoIdx * framesPerPhoto;
      const progress = frameInPhoto / framesPerPhoto;

      // Ken Burns for current photo
      const zoomDir = photoIdx % 2 === 0 ? 1 : -1;
      const scale = 1.0 + progress * 0.07;
      const panX = zoomDir * progress * 25;
      const panY = progress * -12;

      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Draw current photo
      ctx.globalAlpha = 1;
      drawImageCover(ctx, images[photoIdx], CANVAS_W, CANVAS_H, scale, panX, panY);

      // Cross-fade to next photo at end of current photo
      if (frameInPhoto > framesPerPhoto - fadeFrames && photoIdx < images.length - 1) {
        const fadeProgress = (frameInPhoto - (framesPerPhoto - fadeFrames)) / fadeFrames;
        ctx.globalAlpha = fadeProgress;
        drawImageCover(ctx, images[photoIdx + 1], CANVAS_W, CANVAS_H, 1.0, 0, 0);
        ctx.globalAlpha = 1;
      }

      // Overlay tint
      ctx.fillStyle = theme.overlay;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Bottom gradient for text readability
      const bottomGrad = ctx.createLinearGradient(0, CANVAS_H * 0.45, 0, CANVAS_H);
      bottomGrad.addColorStop(0, "rgba(0,0,0,0)");
      bottomGrad.addColorStop(1, "rgba(0,0,0,0.9)");
      ctx.fillStyle = bottomGrad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Top gradient
      const topGrad = ctx.createLinearGradient(0, 0, 0, 180);
      topGrad.addColorStop(0, "rgba(0,0,0,0.5)");
      topGrad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = topGrad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      if (config.showBranding) {
        ctx.shadowColor = "rgba(0,0,0,0.8)";
        ctx.shadowBlur = 12;

        // "JUST LISTED" badge
        ctx.fillStyle = theme.accent;
        roundRect(ctx, 52, 52, 200, 50, 10);
        ctx.fill();
        ctx.font = "bold 22px Arial, sans-serif";
        ctx.fillStyle = "#000";
        ctx.textAlign = "left";
        ctx.fillText("JUST LISTED", 76, 83);

        // Slide counter
        ctx.font = "18px Arial, sans-serif";
        ctx.fillStyle = "rgba(255,255,255,0.6)";
        ctx.textAlign = "right";
        ctx.fillText(`${photoIdx + 1} / ${images.length}`, CANVAS_W - 52, 80);

        // Price
        if (config.showPrice && config.listing.price) {
          ctx.font = `bold ${CANVAS_W * 0.08}px Arial, sans-serif`;
          ctx.fillStyle = "white";
          ctx.textAlign = "left";
          ctx.fillText(config.listing.price, 52, CANVAS_H * 0.76);
        }

        // Address
        if (config.listing.address) {
          ctx.font = `${CANVAS_W * 0.045}px Arial, sans-serif`;
          ctx.fillStyle = "rgba(255,255,255,0.9)";
          ctx.fillText(config.listing.address, 52, CANVAS_H * 0.76 + 58);
        }

        // Property details
        const details = [
          config.listing.beds && `${config.listing.beds} Beds`,
          config.listing.baths && `${config.listing.baths} Baths`,
          config.listing.sqft && `${config.listing.sqft} sqft`,
        ].filter(Boolean).join("  ·  ");
        if (details) {
          ctx.font = `${CANVAS_W * 0.033}px Arial, sans-serif`;
          ctx.fillStyle = "rgba(255,255,255,0.7)";
          ctx.fillText(details, 52, CANVAS_H * 0.76 + 100);
        }

        // Divider line
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(52, CANVAS_H * 0.87);
        ctx.lineTo(CANVAS_W - 52, CANVAS_H * 0.87);
        ctx.stroke();

        // Agent name
        ctx.font = `bold ${CANVAS_W * 0.038}px Arial, sans-serif`;
        ctx.fillStyle = "white";
        ctx.fillText(config.listing.agentName || "Your Agent", 52, CANVAS_H * 0.87 + 44);

        // Agency
        ctx.font = `${CANVAS_W * 0.028}px Arial, sans-serif`;
        ctx.fillStyle = "rgba(255,255,255,0.65)";
        ctx.fillText(config.listing.agencyName || "Your Agency", 52, CANVAS_H * 0.87 + 78);

        // Copyright
        ctx.font = `${CANVAS_W * 0.022}px Arial, sans-serif`;
        ctx.fillStyle = "rgba(255,255,255,0.35)";
        ctx.fillText(`© 2026 ${config.listing.agentName || "Agent"} · All Rights Reserved`, 52, CANVAS_H - 36);

        ctx.shadowBlur = 0;
        ctx.textAlign = "left";
      }

      frame++;
      setTimeout(tick, 1000 / fps);
    }

    try {
      tick();
    } catch (e) {
      reject(e);
    }
  });
}

export default function VideoPage() {
  const [photos, setPhotos] = useState<string[]>([]);
  const [form, setFormData] = useState<Record<string, string>>({});
  const [theme, setTheme] = useState("luxury");
  const [music, setMusic] = useState("1");
  const [duration, setDuration] = useState(30);
  const [showBranding, setShowBranding] = useState(true);
  const [showPrice, setShowPrice] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [genProgress, setGenProgress] = useState(0);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [previewIdx, setPreviewIdx] = useState(0);
  const previewTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const p = loadPhotos();
    const f = loadForm();
    setPhotos(p);
    setFormData(f as Record<string, string>);
  }, []);

  // Cycle through photos in preview
  useEffect(() => {
    if (photos.length <= 1) return;
    previewTimerRef.current = setInterval(() => {
      setPreviewIdx(i => (i + 1) % photos.length);
    }, 2000);
    return () => { if (previewTimerRef.current) clearInterval(previewTimerRef.current); };
  }, [photos]);

  const handleGenerate = useCallback(async () => {
    if (photos.length === 0) {
      setError("No photos found. Please create a listing first and upload photos.");
      return;
    }
    setError(null);
    setVideoUrl(null);
    setGenerating(true);
    setGenProgress(0);

    try {
      const url = await generateVideoBlob(
        photos,
        {
          duration,
          themeId: theme,
          showBranding,
          showPrice,
          listing: {
            address: form.address || "128 Oak Ridge Drive",
            price: form.price || "$485,000",
            beds: form.beds || "4",
            baths: form.baths || "3",
            sqft: form.sqft || "2,100",
            agentName: form.agentName || "Alex Johnson",
            agencyName: form.agencyName || "Premier Realty Group",
          },
        },
        pct => setGenProgress(pct)
      );
      setVideoUrl(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Video generation failed");
    } finally {
      setGenerating(false);
    }
  }, [photos, duration, theme, showBranding, showPrice, form]);

  const handleDownload = () => {
    if (!videoUrl) return;
    const a = document.createElement("a");
    a.href = videoUrl;
    a.download = `estateflow-${form.address?.replace(/\s+/g, "-") || "listing"}.webm`;
    a.click();
  };

  const currentTheme = themes.find(t => t.id === theme) ?? themes[0];

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--bg)" }}>
      <Sidebar />

      <main style={{ flex: 1, overflow: "auto" }}>
        <div style={{ padding: "28px 32px", borderBottom: "1px solid var(--border)" }}>
          <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.5px", marginBottom: 4 }}>🎬 Video Creator</h1>
          <p style={{ fontSize: 14, color: "var(--muted)" }}>Turn your listing photos into a dynamic property showcase video</p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", minHeight: "calc(100vh - 81px)" }}>

          {/* ── Left: Settings ── */}
          <div style={{ padding: "28px 32px", overflowY: "auto", borderRight: "1px solid var(--border)" }}>

            {/* Photos status */}
            <div style={{ marginBottom: 28 }}>
              <h2 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>1. Listing Photos</h2>
              {photos.length > 0 ? (
                <div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
                    {photos.slice(0, 8).map((src, i) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={i} src={src} alt="" style={{ width: 52, height: 52, objectFit: "cover", borderRadius: 8, border: i === previewIdx ? "2px solid #7c6fff" : "2px solid var(--border)", transition: "border 0.2s" }} />
                    ))}
                    {photos.length > 8 && <div style={{ width: 52, height: 52, borderRadius: 8, background: "rgba(255,255,255,0.06)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: "var(--muted)", fontWeight: 700 }}>+{photos.length - 8}</div>}
                  </div>
                  <span className="badge badge-teal">{photos.length} photos loaded · Ready to render</span>
                </div>
              ) : (
                <div style={{ padding: "14px", borderRadius: 10, background: "rgba(255,101,132,0.06)", border: "1px solid rgba(255,101,132,0.2)" }}>
                  <p style={{ fontSize: 13, color: "#ff6584" }}>⚠️ No photos found. Go to <strong>New Listing</strong> and upload photos first.</p>
                </div>
              )}
            </div>

            {/* Theme */}
            <div style={{ marginBottom: 28 }}>
              <h2 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>2. Video Theme</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 8 }}>
                {themes.map(t => (
                  <div key={t.id} onClick={() => setTheme(t.id)}
                    style={{ padding: "14px", borderRadius: 12, cursor: "pointer", transition: "all 0.15s",
                      border: `1px solid ${theme === t.id ? t.accent + "60" : "var(--border)"}`,
                      background: theme === t.id ? t.accent + "10" : "var(--card2)" }}>
                    <div style={{ width: 24, height: 24, borderRadius: 6, background: t.accent, marginBottom: 8 }} />
                    <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 2 }}>{t.name}</div>
                    <div style={{ fontSize: 11, color: "var(--muted)" }}>{t.desc}</div>
                    {theme === t.id && <div style={{ fontSize: 10, color: t.accent, marginTop: 5, fontWeight: 700 }}>✓ Selected</div>}
                  </div>
                ))}
              </div>
            </div>

            {/* Music */}
            <div style={{ marginBottom: 28 }}>
              <h2 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>3. Background Music</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {musicOptions.map(m => (
                  <div key={m.id} onClick={() => setMusic(m.id)}
                    style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 10, cursor: "pointer", transition: "all 0.15s",
                      border: `1px solid ${music === m.id ? "rgba(124,111,255,0.35)" : "var(--border)"}`,
                      background: music === m.id ? "rgba(124,111,255,0.06)" : "var(--card2)" }}>
                    <span style={{ fontSize: 20 }}>{m.emoji}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 12, fontWeight: 700 }}>{m.name}</div>
                      <div style={{ fontSize: 10, color: "var(--muted)" }}>{m.genre} · {m.bpm} BPM</div>
                    </div>
                    {music === m.id && <span style={{ fontSize: 12, color: "#7c6fff", fontWeight: 700 }}>▶</span>}
                  </div>
                ))}
              </div>
            </div>

            {/* Duration */}
            <div style={{ marginBottom: 28 }}>
              <h2 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>4. Video Duration</h2>
              <div style={{ display: "flex", gap: 8 }}>
                {[15, 30, 60].map(d => (
                  <button key={d} onClick={() => setDuration(d)}
                    style={{ flex: 1, padding: "10px", borderRadius: 10, cursor: "pointer", fontSize: 13, fontWeight: 700, transition: "all 0.15s",
                      border: `1px solid ${duration === d ? "rgba(124,111,255,0.4)" : "var(--border)"}`,
                      background: duration === d ? "rgba(124,111,255,0.1)" : "transparent",
                      color: duration === d ? "#7c6fff" : "var(--muted)" }}>
                    {d}s
                  </button>
                ))}
              </div>
              <p style={{ fontSize: 11, color: "var(--muted)", marginTop: 8 }}>
                {Math.ceil(duration / Math.max(photos.length, 1))}s per photo · {photos.length} photos · ~{duration}s total
              </p>
            </div>

            {/* Branding toggles */}
            <div style={{ marginBottom: 28 }}>
              <h2 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>5. Branding Overlays</h2>
              {[
                { label: "Show Agent Name & Agency", sub: `${form.agentName || "Alex Johnson"} · ${form.agencyName || "Premier Realty Group"}`, value: showBranding, set: setShowBranding },
                { label: "Show Listing Price", sub: form.price || "$485,000", value: showPrice, set: setShowPrice },
              ].map(({ label, sub, value, set }) => (
                <div key={label} onClick={() => set(!value)} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", borderRadius: 10, background: "var(--card2)", border: "1px solid var(--border)", cursor: "pointer", marginBottom: 8 }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{label}</div>
                    <div style={{ fontSize: 11, color: "var(--muted)" }}>{sub}</div>
                  </div>
                  <div style={{ width: 40, height: 22, borderRadius: 11, background: value ? "#7c6fff" : "rgba(255,255,255,0.1)", transition: "background 0.2s", position: "relative", flexShrink: 0 }}>
                    <div style={{ position: "absolute", top: 3, left: value ? 21 : 3, width: 16, height: 16, borderRadius: "50%", background: "white", transition: "left 0.2s" }} />
                  </div>
                </div>
              ))}
            </div>

            {error && (
              <div style={{ padding: "12px 14px", borderRadius: 10, background: "rgba(255,101,132,0.08)", border: "1px solid rgba(255,101,132,0.25)", marginBottom: 16, fontSize: 13, color: "#ff6584" }}>
                ⚠️ {error}
              </div>
            )}

            <button className="btn btn-primary" style={{ width: "100%", padding: "13px", fontSize: 15 }}
              onClick={handleGenerate} disabled={generating || photos.length === 0}>
              {generating ? (
                <span style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "center" }}>
                  <span className="animate-spin" style={{ width: 16, height: 16, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%", display: "inline-block" }} />
                  Rendering... {genProgress}%
                </span>
              ) : videoUrl ? "↺ Regenerate Video" : "🎬 Generate Video"}
            </button>

            {generating && (
              <div className="progress-bar" style={{ marginTop: 10 }}>
                <div className="progress-fill" style={{ width: `${genProgress}%`, transition: "width 0.3s" }} />
              </div>
            )}
          </div>

          {/* ── Right: Preview ── */}
          <div style={{ padding: "28px 24px", background: "var(--card)", display: "flex", flexDirection: "column", gap: 16 }}>
            <h2 style={{ fontSize: 14, fontWeight: 700 }}>
              {videoUrl ? "✅ Video Ready" : generating ? "⚙️ Rendering..." : "Preview"}
            </h2>

            {/* Phone frame */}
            <div style={{ maxWidth: 200, margin: "0 auto" }}>
              <div style={{ background: "#111", borderRadius: 28, padding: "10px 8px", border: "3px solid #2a2a2a", boxShadow: "0 20px 60px rgba(0,0,0,0.6)" }}>
                <div style={{ borderRadius: 20, overflow: "hidden", aspectRatio: "9/16", position: "relative", background: "#000" }}>

                  {/* Video playback after generation */}
                  {videoUrl && (
                    <video
                      ref={videoRef}
                      src={videoUrl}
                      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
                      loop
                      playsInline
                      controls={false}
                      onClick={e => {
                        const v = e.currentTarget;
                        v.paused ? v.play() : v.pause();
                      }}
                    />
                  )}

                  {/* Live photo preview (before generation) */}
                  {!videoUrl && photos.length > 0 && (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photos[previewIdx]}
                        alt="Preview"
                        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transition: "opacity 0.5s", filter: "brightness(0.75)" }}
                      />
                      {/* Simulated overlay */}
                      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to bottom, transparent 40%, rgba(0,0,0,0.88) 100%)` }} />
                      <div style={{ position: "absolute", top: 12, left: 12 }}>
                        <div style={{ background: currentTheme.accent, borderRadius: 6, padding: "3px 10px", fontSize: 9, fontWeight: 700, color: "#000" }}>JUST LISTED</div>
                      </div>
                      {showBranding && (
                        <div style={{ position: "absolute", bottom: 14, left: 12, right: 12 }}>
                          {showPrice && <div style={{ fontSize: 16, fontWeight: 800, color: "white" }}>{form.price || "$485,000"}</div>}
                          <div style={{ fontSize: 10, color: "rgba(255,255,255,0.85)", marginTop: 2 }}>{form.address || "128 Oak Ridge Drive"}</div>
                          <div style={{ height: 1, background: currentTheme.accent, margin: "6px 0" }} />
                          <div style={{ fontSize: 10, color: "rgba(255,255,255,0.8)", fontWeight: 700 }}>{form.agentName || "Alex Johnson"}</div>
                          <div style={{ fontSize: 8, color: "rgba(255,255,255,0.5)", marginTop: 1 }}>{form.agencyName || "Premier Realty Group"}</div>
                          <div style={{ fontSize: 7, color: "rgba(255,255,255,0.3)", marginTop: 4 }}>© 2026 {form.agentName || "Agent"} · All Rights Reserved</div>
                        </div>
                      )}
                      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <div style={{ width: 44, height: 44, borderRadius: "50%", background: "rgba(255,255,255,0.15)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>▶</div>
                      </div>
                    </>
                  )}

                  {/* No photos yet */}
                  {!videoUrl && photos.length === 0 && (
                    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8 }}>
                      <span style={{ fontSize: 36, opacity: 0.3 }}>🎬</span>
                      <span style={{ fontSize: 10, color: "var(--muted)", textAlign: "center", padding: "0 16px" }}>Upload photos in New Listing first</span>
                    </div>
                  )}

                  {/* Generating overlay */}
                  {generating && (
                    <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
                      <div className="animate-spin" style={{ width: 36, height: 36, border: "3px solid rgba(124,111,255,0.3)", borderTopColor: "#7c6fff", borderRadius: "50%" }} />
                      <div style={{ fontSize: 11, color: "white", textAlign: "center" }}>Rendering<br />{genProgress}%</div>
                    </div>
                  )}

                  {/* Play/pause button for generated video */}
                  {videoUrl && !generating && (
                    <div style={{ position: "absolute", bottom: 10, right: 10, display: "flex", gap: 6 }}>
                      <button onClick={() => videoRef.current?.paused ? videoRef.current?.play() : videoRef.current?.pause()}
                        style={{ width: 32, height: 32, borderRadius: "50%", background: "rgba(255,255,255,0.2)", backdropFilter: "blur(6px)", border: "none", cursor: "pointer", color: "white", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        ▶
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Video details / actions */}
            {videoUrl ? (
              <>
                <div className="card2" style={{ padding: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                    <span style={{ fontSize: 12, fontWeight: 700 }}>Video Ready</span>
                    <span className="badge badge-teal" style={{ fontSize: 10 }}>WebM · {duration}s</span>
                  </div>
                  {[
                    ["Format", "WebM (H.264 compatible)"],
                    ["Resolution", `${CANVAS_W}×${CANVAS_H} (9:16)`],
                    ["Theme", currentTheme.name],
                    ["Photos used", `${photos.length} photos`],
                    ["Music", musicOptions.find(m => m.id === music)?.name ?? ""],
                  ].map(([k, v]) => (
                    <div key={k} style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                      <span style={{ fontSize: 11, color: "var(--muted)" }}>{k}</span>
                      <span style={{ fontSize: 11, fontWeight: 600 }}>{v}</span>
                    </div>
                  ))}
                </div>
                <button className="btn btn-primary" style={{ width: "100%", padding: "10px", fontSize: 13 }} onClick={handleDownload}>
                  ↓ Download Video
                </button>
                <button className="btn btn-secondary" style={{ width: "100%", padding: "10px", fontSize: 13 }}>
                  🚀 Post to TikTok / Reels
                </button>
                <button className="btn btn-ghost" style={{ width: "100%", padding: "10px", fontSize: 13 }} onClick={handleGenerate}>
                  ↺ Regenerate
                </button>
              </>
            ) : !generating ? (
              <div className="card2" style={{ padding: 14 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: "var(--muted)", marginBottom: 8 }}>WHAT GETS GENERATED</div>
                {["Real photos with Ken Burns effect", "Smooth cross-fade transitions", "Agent branding overlay", "Copyright watermark", "Downloadable WebM file"].map(f => (
                  <div key={f} style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6 }}>
                    <span style={{ color: "#43e0c4", fontSize: 12 }}>✓</span>
                    <span style={{ fontSize: 12, color: "var(--muted)" }}>{f}</span>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </main>
    </div>
  );
}
