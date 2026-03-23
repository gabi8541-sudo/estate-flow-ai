"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import Sidebar from "@/components/Sidebar";
import { useRouter } from "next/navigation";
import { savePhotos, saveForm } from "@/lib/listing-store";

const steps = ["Upload Photos", "Property Details", "Agent Branding", "Generate Content"];

const MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";

export default function NewListingPage() {
  const [step, setStep] = useState(0);
  const [photos, setPhotos] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [genStep, setGenStep] = useState(-1);
  const [form, setForm] = useState({
    address: "", city: "", state: "", zip: "",
    price: "", sqft: "", beds: "", baths: "", garage: "",
    year: "", description: "", features: "",
    agentName: "Alex Johnson", agencyName: "Premier Realty Group",
    phone: "(305) 555-0192",
  });
  const fileRef = useRef<HTMLInputElement>(null);
  const addressRef = useRef<HTMLInputElement>(null);
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);
  const router = useRouter();

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  // ── Google Maps Places autocomplete ──────────────────────────────────────
  const initAutocomplete = useCallback(() => {
    if (!addressRef.current || autocompleteRef.current) return;
    if (typeof google === "undefined") return;

    autocompleteRef.current = new google.maps.places.Autocomplete(addressRef.current, {
      types: ["address"],
      componentRestrictions: { country: "us" },
      fields: ["address_components", "formatted_address"],
    });

    autocompleteRef.current.addListener("place_changed", () => {
      const place = autocompleteRef.current!.getPlace();
      if (!place.address_components) return;

      let streetNumber = "", route = "", city = "", state = "", zip = "";
      for (const c of place.address_components) {
        if (c.types.includes("street_number")) streetNumber = c.long_name;
        if (c.types.includes("route")) route = c.long_name;
        if (c.types.includes("locality")) city = c.long_name;
        if (c.types.includes("administrative_area_level_1")) state = c.short_name;
        if (c.types.includes("postal_code")) zip = c.long_name;
      }

      setForm(f => ({
        ...f,
        address: `${streetNumber} ${route}`.trim(),
        city,
        state,
        zip,
      }));
    });
  }, []);

  useEffect(() => {
    if (!MAPS_API_KEY) return;
    if (typeof google !== "undefined") {
      initAutocomplete();
      return;
    }
    const scriptId = "google-maps-places";
    if (document.getElementById(scriptId)) {
      // Script already in DOM, wait for it
      const wait = setInterval(() => {
        if (typeof google !== "undefined") {
          clearInterval(wait);
          initAutocomplete();
        }
      }, 100);
      return;
    }
    const script = document.createElement("script");
    script.id = scriptId;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${MAPS_API_KEY}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.onload = initAutocomplete;
    document.head.appendChild(script);
  }, [initAutocomplete]);

  // Re-init autocomplete when we arrive at step 1
  useEffect(() => {
    if (step === 1 && MAPS_API_KEY) {
      setTimeout(initAutocomplete, 100);
    }
  }, [step, initAutocomplete]);

  // ── Photo upload via FileReader ───────────────────────────────────────────
  const readFile = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = e => resolve(e.target!.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const handleFiles = async (files: FileList | null) => {
    if (!files) return;
    const imageFiles = Array.from(files)
      .filter(f => f.type.startsWith("image/"))
      .slice(0, 12 - photos.length);
    if (!imageFiles.length) return;

    const newBase64s = await Promise.all(imageFiles.map(readFile));
    setPhotos(prev => {
      const updated = [...prev, ...newBase64s].slice(0, 12);
      savePhotos(updated);
      return updated;
    });
  };

  // ── Generate ──────────────────────────────────────────────────────────────
  const genMessages = [
    "Analyzing listing photos...",
    "Writing platform-optimized captions...",
    "Designing Instagram carousel...",
    "Building PDF flyer with your branding...",
    "Creating video slideshow...",
  ];

  const handleGenerate = () => {
    saveForm(form);
    savePhotos(photos);
    setGenerating(true);
    genMessages.forEach((_, i) => {
      setTimeout(() => setGenStep(i), i * 420 + 200);
    });
    setTimeout(() => router.push("/listings/1/content"), genMessages.length * 420 + 800);
  };

  const progressPct = (step / (steps.length - 1)) * 100;

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--bg)" }}>
      <Sidebar />

      <main style={{ flex: 1, overflow: "auto" }}>
        {/* Header */}
        <div style={{ padding: "24px 32px", borderBottom: "1px solid var(--border)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
            <button onClick={() => router.back()} style={{ background: "none", border: "none", color: "var(--muted)", cursor: "pointer", fontSize: 18 }}>←</button>
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.5px" }}>New Listing</h1>
              <p style={{ fontSize: 13, color: "var(--muted)" }}>Upload photos and details to generate marketing content</p>
            </div>
          </div>

          {/* Step progress */}
          <div style={{ display: "flex", position: "relative" }}>
            <div style={{ position: "absolute", top: 15, left: 16, right: 16, height: 2, background: "var(--border)", zIndex: 0 }}>
              <div style={{ height: "100%", background: "linear-gradient(90deg,#7c6fff,#43e0c4)", width: `${progressPct}%`, transition: "width 0.4s ease" }} />
            </div>
            {steps.map((s, i) => (
              <div key={s} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, position: "relative", zIndex: 1 }}>
                <div className={`step-dot ${i < step ? "done" : i === step ? "active" : "inactive"}`}
                  style={{ cursor: i < step ? "pointer" : "default" }}
                  onClick={() => i < step && setStep(i)}>
                  {i < step ? "✓" : i + 1}
                </div>
                <span style={{ fontSize: 11, fontWeight: 600, color: i === step ? "var(--text)" : "var(--muted)", textAlign: "center" }}>{s}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ maxWidth: 760, margin: "0 auto", padding: "28px 32px" }}>

          {/* ── STEP 0: Upload Photos ── */}
          {step === 0 && (
            <div className="animate-fade-up">
              <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 6 }}>Upload Listing Photos</h2>
              <p style={{ fontSize: 14, color: "var(--muted)", marginBottom: 24 }}>Add up to 12 photos. The first photo will be the cover image.</p>

              <div
                className={`upload-zone ${dragging ? "dragging" : ""}`}
                style={{ padding: "52px 32px", textAlign: "center", marginBottom: 20 }}
                onClick={() => fileRef.current?.click()}
                onDragOver={e => { e.preventDefault(); setDragging(true); }}
                onDragLeave={e => { e.preventDefault(); setDragging(false); }}
                onDrop={e => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files); }}
              >
                <div style={{ fontSize: 48, marginBottom: 12 }}>📸</div>
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>
                  {dragging ? "Drop photos here!" : "Drag & drop your photos here"}
                </h3>
                <p style={{ fontSize: 13, color: "var(--muted)", marginBottom: 16 }}>or click to browse from your device</p>
                <span className="badge badge-purple">JPG, PNG, WEBP · Max 10MB each · Up to 12 photos</span>
                <input
                  ref={fileRef} type="file" multiple accept="image/*"
                  style={{ display: "none" }}
                  onChange={e => { handleFiles(e.target.files); e.target.value = ""; }}
                />
              </div>

              {photos.length > 0 && (
                <div className="animate-fade-in">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                    <span style={{ fontSize: 13, fontWeight: 700 }}>
                      ✓ {photos.length} photo{photos.length !== 1 ? "s" : ""} ready
                    </span>
                    <button onClick={() => { setPhotos([]); savePhotos([]); }} className="btn btn-ghost" style={{ padding: "4px 12px", fontSize: 12 }}>
                      Clear all
                    </button>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8 }}>
                    {photos.map((src, i) => (
                      <div key={i} style={{ position: "relative", aspectRatio: "1", borderRadius: 10, overflow: "hidden", border: `2px solid ${i === 0 ? "#7c6fff" : "var(--border)"}` }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={src}
                          alt={`Photo ${i + 1}`}
                          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                        />
                        {i === 0 && (
                          <div style={{ position: "absolute", top: 6, left: 6, background: "#7c6fff", color: "white", fontSize: 9, fontWeight: 700, padding: "2px 7px", borderRadius: 4 }}>
                            COVER
                          </div>
                        )}
                        <button
                          onClick={e => { e.stopPropagation(); setPhotos(ps => { const n = ps.filter((_, j) => j !== i); savePhotos(n); return n; }); }}
                          style={{ position: "absolute", top: 6, right: 6, width: 22, height: 22, borderRadius: "50%", background: "rgba(0,0,0,0.75)", border: "none", color: "white", fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          ✕
                        </button>
                      </div>
                    ))}
                    {photos.length < 12 && (
                      <div
                        className="upload-zone"
                        style={{ aspectRatio: "1", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, color: "var(--muted)", cursor: "pointer" }}
                        onClick={() => fileRef.current?.click()}>
                        +
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div style={{ marginTop: 32, display: "flex", justifyContent: "flex-end" }}>
                <button
                  className="btn btn-primary"
                  style={{ padding: "11px 26px", opacity: photos.length === 0 ? 0.5 : 1 }}
                  onClick={() => setStep(1)}
                  disabled={photos.length === 0}>
                  Continue → Property Details
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 1: Property Details ── */}
          {step === 1 && (
            <div className="animate-fade-up">
              <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 6 }}>Property Details</h2>
              <p style={{ fontSize: 14, color: "var(--muted)", marginBottom: 24 }}>Fill in the listing info. This drives all your AI-generated content.</p>

              <div className="card2" style={{ padding: 24 }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16, color: "#9d94ff" }}>📍 Address & Location</h3>

                {/* Google Maps address autocomplete */}
                <div style={{ marginBottom: 14 }}>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 6, color: "var(--muted)" }}>
                    Street Address
                    {MAPS_API_KEY && <span style={{ marginLeft: 6, color: "#43e0c4", fontSize: 10 }}>🗺 Autocomplete enabled</span>}
                  </label>
                  <input
                    ref={addressRef}
                    className="input"
                    type="text"
                    placeholder="Start typing an address..."
                    value={form.address}
                    onChange={e => set("address", e.target.value)}
                    autoComplete="off"
                  />
                  {!MAPS_API_KEY && (
                    <p style={{ fontSize: 11, color: "var(--muted)", marginTop: 5 }}>
                      💡 Add <code style={{ background: "rgba(255,255,255,0.08)", padding: "1px 5px", borderRadius: 4 }}>NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code> to <code style={{ background: "rgba(255,255,255,0.08)", padding: "1px 5px", borderRadius: 4 }}>.env.local</code> to enable address autocomplete
                    </p>
                  )}
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 80px 100px", gap: 10, marginBottom: 20 }}>
                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 6, color: "var(--muted)" }}>City</label>
                    <input className="input" type="text" placeholder="Miami" value={form.city} onChange={e => set("city", e.target.value)} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 6, color: "var(--muted)" }}>State</label>
                    <input className="input" type="text" placeholder="FL" value={form.state} onChange={e => set("state", e.target.value)} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 6, color: "var(--muted)" }}>ZIP</label>
                    <input className="input" type="text" placeholder="33101" value={form.zip} onChange={e => set("zip", e.target.value)} />
                  </div>
                </div>

                <div className="divider" style={{ marginBottom: 20 }} />
                <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16, color: "#9d94ff" }}>💰 Price & Size</h3>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 20 }}>
                  {[
                    { label: "Listing Price", key: "price", placeholder: "$485,000" },
                    { label: "Square Footage", key: "sqft", placeholder: "2,100" },
                    { label: "Bedrooms", key: "beds", placeholder: "4", type: "number" },
                    { label: "Bathrooms", key: "baths", placeholder: "3", type: "number" },
                    { label: "Garage", key: "garage", placeholder: "2-car" },
                    { label: "Year Built", key: "year", placeholder: "2019" },
                  ].map(({ label, key, placeholder, type }) => (
                    <div key={key}>
                      <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 6, color: "var(--muted)" }}>{label}</label>
                      <input className="input" type={type || "text"} placeholder={placeholder}
                        value={(form as Record<string, string>)[key]} onChange={e => set(key, e.target.value)} />
                    </div>
                  ))}
                </div>

                <div className="divider" style={{ marginBottom: 20 }} />
                <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16, color: "#9d94ff" }}>✍️ Description & Features</h3>
                <div style={{ marginBottom: 14 }}>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 6, color: "var(--muted)" }}>Property Description (AI will enhance)</label>
                  <textarea className="input" rows={4} placeholder="Modern 4-bed home with open floor plan, chef's kitchen, and pool..." value={form.description} onChange={e => set("description", e.target.value)} style={{ resize: "vertical" }} />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 6, color: "var(--muted)" }}>Key Features (comma-separated)</label>
                  <input className="input" type="text" placeholder="Pool, Hardwood floors, Smart home, Walk-in closet" value={form.features} onChange={e => set("features", e.target.value)} />
                </div>
              </div>

              <div style={{ marginTop: 24, display: "flex", justifyContent: "space-between" }}>
                <button className="btn btn-ghost" style={{ padding: "11px 20px" }} onClick={() => setStep(0)}>← Back</button>
                <button className="btn btn-primary" style={{ padding: "11px 24px" }} onClick={() => { saveForm(form); setStep(2); }}>
                  Continue → Agent Branding
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 2: Agent Branding ── */}
          {step === 2 && (
            <div className="animate-fade-up">
              <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 6 }}>Agent Branding</h2>
              <p style={{ fontSize: 14, color: "var(--muted)", marginBottom: 24 }}>Your info will appear on all generated posts, PDFs, and videos.</p>

              <div className="card2" style={{ padding: 24, marginBottom: 16 }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16, color: "#9d94ff" }}>👤 Agent Information</h3>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                  {[
                    { label: "Agent Name", key: "agentName", placeholder: "Alex Johnson" },
                    { label: "Agency Name", key: "agencyName", placeholder: "Premier Realty Group" },
                    { label: "Phone Number", key: "phone", placeholder: "(305) 555-0192" },
                  ].map(({ label, key, placeholder }) => (
                    <div key={key}>
                      <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 6, color: "var(--muted)" }}>{label}</label>
                      <input className="input" type="text" placeholder={placeholder}
                        value={(form as Record<string, string>)[key]} onChange={e => set(key, e.target.value)} />
                    </div>
                  ))}
                </div>
              </div>

              <div className="card2" style={{ padding: 24, marginBottom: 16 }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 14, color: "#9d94ff" }}>🎨 Copyright Preview</h3>
                <div style={{ background: "var(--card)", borderRadius: 12, overflow: "hidden" }}>
                  {photos.length > 0 ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={photos[0]} alt="Cover" style={{ width: "100%", height: 120, objectFit: "cover", display: "block" }} />
                  ) : (
                    <div style={{ height: 120, background: "linear-gradient(135deg,rgba(124,111,255,0.3),rgba(67,224,196,0.2))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36 }}>🏡</div>
                  )}
                  <div style={{ padding: "14px 16px", background: "#1a1a2e" }}>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>{form.address || "128 Oak Ridge Drive"} — {form.price || "$485,000"}</div>
                    <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>{form.beds || "4"}bd · {form.baths || "3"}ba · {form.sqft || "2,100"} sqft · {form.city || "Miami"}, {form.state || "FL"}</div>
                    <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 700 }}>{form.agentName || "Alex Johnson"}</div>
                        <div style={{ fontSize: 10, color: "var(--muted)" }}>{form.agencyName || "Premier Realty Group"} · {form.phone || "(305) 555-0192"}</div>
                      </div>
                      <div style={{ fontSize: 9, color: "var(--muted)", textAlign: "right" }}>
                        © 2026 {form.agentName || "Alex Johnson"}<br />All Rights Reserved
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: 24, display: "flex", justifyContent: "space-between" }}>
                <button className="btn btn-ghost" style={{ padding: "11px 20px" }} onClick={() => setStep(1)}>← Back</button>
                <button className="btn btn-primary" style={{ padding: "11px 24px" }} onClick={() => { saveForm(form); setStep(3); }}>
                  Continue → Generate Content
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 3: Generate ── */}
          {step === 3 && (
            <div className="animate-fade-up" style={{ textAlign: "center" }}>
              {!generating ? (
                <>
                  <div style={{ fontSize: 64, marginBottom: 20 }}>🚀</div>
                  <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 10, letterSpacing: "-0.5px" }}>Ready to Generate!</h2>
                  <p style={{ fontSize: 15, color: "var(--muted)", maxWidth: 500, margin: "0 auto 32px", lineHeight: 1.75 }}>
                    EstateFlow AI will create Instagram posts, Facebook content, TikTok captions, a carousel, PDF flyer, and a property video — all branded with your name.
                  </p>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, maxWidth: 540, margin: "0 auto 32px", textAlign: "left" }}>
                    {[
                      { icon: "📸", label: "Instagram Post" },
                      { icon: "🔵", label: "Facebook Post" },
                      { icon: "🎵", label: "TikTok Caption" },
                      { icon: "🖼️", label: "IG Carousel (10 slides)" },
                      { icon: "📄", label: "PDF Flyer" },
                      { icon: "🎬", label: "Property Video" },
                    ].map((item) => (
                      <div key={item.label} className="card2" style={{ padding: "12px 14px", display: "flex", gap: 8, alignItems: "center" }}>
                        <span style={{ fontSize: 18 }}>{item.icon}</span>
                        <span style={{ fontSize: 12, fontWeight: 600 }}>{item.label}</span>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
                    <button className="btn btn-ghost" style={{ padding: "11px 20px" }} onClick={() => setStep(2)}>← Back</button>
                    <button className="btn btn-primary" style={{ padding: "13px 32px", fontSize: 16 }} onClick={handleGenerate}>
                      ✨ Generate All Content
                    </button>
                  </div>
                </>
              ) : (
                <div style={{ padding: "40px 0" }}>
                  <div style={{ fontSize: 56, marginBottom: 20 }}>⚡</div>
                  <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 12 }}>AI is generating your content...</h2>
                  <div style={{ maxWidth: 420, margin: "0 auto" }}>
                    {genMessages.map((msg, i) => (
                      <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
                        <div style={{ width: 22, height: 22, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11,
                          background: i <= genStep ? "rgba(67,224,196,0.15)" : "rgba(124,111,255,0.1)",
                          color: i <= genStep ? "#43e0c4" : "var(--muted)",
                          border: `1px solid ${i <= genStep ? "rgba(67,224,196,0.3)" : "rgba(124,111,255,0.15)"}`,
                          transition: "all 0.3s"
                        }}>
                          {i <= genStep ? "✓" : i + 1}
                        </div>
                        <span style={{ fontSize: 13, color: i <= genStep ? "var(--text)" : "var(--muted)", transition: "color 0.3s" }}>{msg}</span>
                      </div>
                    ))}
                  </div>
                  <div className="progress-bar" style={{ maxWidth: 420, margin: "24px auto 0" }}>
                    <div className="progress-fill" style={{ width: `${((genStep + 1) / genMessages.length) * 100}%`, transition: "width 0.5s ease" }} />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
