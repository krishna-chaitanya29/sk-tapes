"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Check,
  ExternalLink,
  Image as ImageIcon,
  Lock,
  LogOut,
  Plus,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import type { BusinessInfo, Faq, HomeContent, Product, WorkProject } from "@/types/content";
import type { SiteImages } from "@/lib/admin-store";

type Tab = "business" | "homepage" | "products" | "work" | "faqs";

interface AdminPayload {
  business: BusinessInfo;
  home: HomeContent;
  images: SiteImages;
  products: Product[];
  work: WorkProject[];
  faqs: Faq[];
}

const SESSION_KEY = "sk-admin-key";

function ImageUploadButton({
  adminKey,
  folder,
  onUploaded,
  label = "Upload / Replace Photo",
}: {
  adminKey: string;
  folder: string;
  onUploaded: (url: string) => void;
  label?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    setErr(null);
    try {
      const fd = new FormData();
      fd.set("file", file);
      fd.set("folder", folder);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        headers: { "x-admin-key": adminKey },
        body: fd,
      });
      const json = (await res.json()) as { ok?: boolean; url?: string; error?: string };
      if (!res.ok || !json.url) {
        setErr(json.error || "Upload failed");
        return;
      }
      onUploaded(json.url);
    } catch {
      setErr("Network error while uploading");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="inline-flex flex-col gap-1">
      <label className="btn btn-outline btn-sm cursor-pointer">
        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{busy ? "Uploading…" : label}</span>
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          disabled={busy}
          onChange={handleFile}
          className="sr-only"
        />
      </label>
      {err && <span className="text-xs font-medium text-danger">{err}</span>}
    </div>
  );
}

export function AdminDashboard() {
  const [keyInput, setKeyInput] = useState("");
  const [adminKey, setAdminKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [storageMode, setStorageMode] = useState<string>("");
  const [data, setData] = useState<AdminPayload | null>(null);
  const [tab, setTab] = useState<Tab>("business");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadContent = useCallback(async (key: string) => {
    setLoading(true);
    setAuthError(null);
    try {
      const res = await fetch("/api/admin/content", {
        headers: { "x-admin-key": key },
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        storageMode?: string;
        data?: AdminPayload;
      };
      if (!res.ok || !json.ok || !json.data) {
        setAuthError(json.error || "Could not sign in.");
        setAdminKey(null);
        return;
      }
      setAdminKey(key);
      setStorageMode(json.storageMode || "");
      setData(json.data);
      try {
        window.sessionStorage.setItem(SESSION_KEY, key);
      } catch {
        /* ignore */
      }
    } catch {
      setAuthError("Network error while connecting.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const saved = window.sessionStorage.getItem(SESSION_KEY);
        if (saved) void loadContent(saved);
      } catch {
        /* ignore */
      }
    });
    return () => {
      active = false;
    };
  }, [loadContent]);

  const saveAll = async (patch?: Partial<AdminPayload>) => {
    if (!adminKey || !data) return;
    setSaving(true);
    setToast(null);
    try {
      const payload = patch ?? data;
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-admin-key": adminKey,
        },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setToast({ type: "err", text: json.error || "Failed to save changes." });
        return;
      }
      setToast({ type: "ok", text: "Saved! Changes are now live on the website." });
      setTimeout(() => setToast(null), 4000);
    } catch {
      setToast({ type: "err", text: "Network error while saving." });
    } finally {
      setSaving(false);
    }
  };

  const logout = () => {
    setAdminKey(null);
    setData(null);
    setKeyInput("");
    try {
      window.sessionStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
  };

  /* -------------------- LOGIN GATE -------------------- */
  if (!adminKey || !data) {
    return (
      <div className="container-x flex min-h-[70vh] items-center justify-center py-12">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void loadContent(keyInput);
          }}
          className="card w-full max-w-md space-y-5 p-6 sm:p-8"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-navy-deep text-accent">
              <Lock className="h-5 w-5" />
            </span>
            <div>
              <p className="eyebrow">SK Tapezu Admin</p>
              <h1 className="font-display text-xl font-extrabold text-navy-deep">
                Website Content &amp; Image Manager
              </h1>
            </div>
          </div>

          <p className="text-sm text-muted">
            Enter your admin key to edit any text, contact detail, product, portfolio work, FAQ, or image across the website.
          </p>

          <div>
            <label htmlFor="admin-key-input" className="field-label">
              Admin Key
            </label>
            <input
              id="admin-key-input"
              type="password"
              required
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="Enter ADMIN_UPLOAD_KEY"
              className="field"
            />
          </div>

          {authError && (
            <div
              role="alert"
              className="rounded-lg border border-danger/30 bg-danger/5 p-3 text-xs font-medium text-danger"
            >
              {authError}
            </div>
          )}

          <button type="submit" disabled={loading} className="btn btn-dark btn-lg w-full">
            {loading ? "Signing in…" : "Open Admin Panel"}
          </button>
        </form>
      </div>
    );
  }

  /* -------------------- HELPERS -------------------- */
  const setBusiness = (patch: Partial<BusinessInfo>) =>
    setData((d) => (d ? { ...d, business: { ...d.business, ...patch } } : d));

  const setHome = (patch: Partial<HomeContent>) =>
    setData((d) => (d ? { ...d, home: { ...d.home, ...patch } } : d));

  const setImages = (patch: Partial<SiteImages>) =>
    setData((d) => (d ? { ...d, images: { ...d.images, ...patch } } : d));

  const nextWorkRef = () => {
    let max = 0;
    for (const w of data.work) {
      const m = /^SK-(\d+)$/i.exec(w.ref);
      if (m) max = Math.max(max, Number(m[1]));
    }
    return `SK-${String(max + 1).padStart(3, "0")}`;
  };

  return (
    <div className="min-h-screen bg-warm pb-24">
      {/* Sticky Admin Header */}
      <div className="sticky top-14 z-30 border-b border-line bg-white/95 backdrop-blur-md">
        <div className="container-x flex flex-wrap items-center justify-between gap-3 py-3">
          <div>
            <p className="eyebrow">SK Tapezu Admin Panel</p>
            <h1 className="font-display text-lg font-extrabold text-navy-deep">
              Edit Website Content &amp; Images
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/" target="_blank" className="btn btn-outline btn-sm">
              <span>View Site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              disabled={saving}
              onClick={() => void saveAll()}
              className="btn btn-primary btn-sm"
            >
              <Save className="h-4 w-4" />
              <span>{saving ? "Saving…" : "Save All Changes"}</span>
            </button>
            <button
              type="button"
              onClick={logout}
              className="btn btn-ghost btn-sm px-2.5"
              title="Lock admin panel"
              aria-label="Lock admin panel"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="container-x mt-5 space-y-5">
        {storageMode === "unconfigured-vercel" && (
          <div className="flex items-start gap-3 rounded-xl border border-accent/40 bg-accent-soft/60 p-4 text-sm text-navy-deep">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-accent-ink" />
            <div>
              <p className="font-bold">Connect Vercel Blob Storage to save changes on Vercel</p>
              <p className="mt-1 text-xs text-navy-deep/80">
                In your Vercel Dashboard, open project <strong>sk_tapes → Storage → Create Database → Blob</strong>. Once connected, all uploaded images and edits save permanently.
              </p>
            </div>
          </div>
        )}

        {toast && (
          <div
            role="status"
            className={`flex items-center gap-2 rounded-lg border p-3.5 text-sm font-semibold ${
              toast.type === "ok"
                ? "border-success/35 bg-success/10 text-success"
                : "border-danger/35 bg-danger/10 text-danger"
            }`}
          >
            {toast.type === "ok" ? <Check className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
            <span>{toast.text}</span>
          </div>
        )}

        {/* Section Tabs */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["business", "Business & Logo"],
              ["homepage", "Homepage & Banners"],
              ["products", `Products (${data.products.length})`],
              ["work", `Our Work (${data.work.length})`],
              ["faqs", `FAQs (${data.faqs.length})`],
            ] as [Tab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={tab === id}
              onClick={() => setTab(id)}
              className="chip"
            >
              {label}
            </button>
          ))}
        </div>

        {/* ==================== TAB 1: BUSINESS & LOGO ==================== */}
        {tab === "business" && (
          <div className="card space-y-5 p-5 sm:p-6">
            <h2 className="font-display text-lg font-extrabold text-navy-deep">
              Business Identity, Logo &amp; Contact
            </h2>

            {/* Official Logo Upload */}
            <div className="flex flex-wrap items-center gap-4 rounded-lg border border-line bg-warm p-4">
              <div className="flex h-16 w-32 items-center justify-center overflow-hidden rounded border border-line bg-white p-2">
                {data.business.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={data.business.logoUrl}
                    alt="Official logo"
                    className="max-h-full max-w-full object-contain"
                  />
                ) : (
                  <span className="text-xs text-muted">Default wordmark</span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <ImageUploadButton
                  adminKey={adminKey}
                  folder="logo"
                  label="Upload Official Logo"
                  onUploaded={(url) => setBusiness({ logoUrl: url })}
                />
                {data.business.logoUrl && (
                  <button
                    type="button"
                    onClick={() => setBusiness({ logoUrl: undefined })}
                    className="btn btn-ghost btn-sm text-danger"
                  >
                    Remove logo
                  </button>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="field-label">Business Name</label>
                <input
                  className="field"
                  value={data.business.name}
                  onChange={(e) => setBusiness({ name: e.target.value })}
                />
              </div>
              <div>
                <label className="field-label">Tagline</label>
                <input
                  className="field"
                  value={data.business.tagline ?? ""}
                  onChange={(e) => setBusiness({ tagline: e.target.value })}
                />
              </div>
              <div>
                <label className="field-label">WhatsApp Number (digits with country code, e.g. 918374792976)</label>
                <input
                  className="field"
                  value={data.business.whatsappNumber ?? ""}
                  onChange={(e) =>
                    setBusiness({ whatsappNumber: e.target.value.replace(/\D/g, "") })
                  }
                />
              </div>
              <div>
                <label className="field-label">Display Phone Number</label>
                <input
                  className="field"
                  value={data.business.phoneNumber ?? ""}
                  onChange={(e) => setBusiness({ phoneNumber: e.target.value })}
                />
              </div>
              <div>
                <label className="field-label">Email</label>
                <input
                  className="field"
                  type="email"
                  value={data.business.email ?? ""}
                  onChange={(e) => setBusiness({ email: e.target.value })}
                />
              </div>
              <div>
                <label className="field-label">Business Hours</label>
                <input
                  className="field"
                  value={data.business.hours ?? ""}
                  placeholder="e.g. Mon–Sat, 9:30 AM – 7:00 PM"
                  onChange={(e) => setBusiness({ hours: e.target.value })}
                />
              </div>
              <div>
                <label className="field-label">Google Maps Link</label>
                <input
                  className="field"
                  value={data.business.mapsUrl ?? ""}
                  placeholder="https://maps.google.com/..."
                  onChange={(e) => setBusiness({ mapsUrl: e.target.value || undefined })}
                />
              </div>
              <div>
                <label className="field-label">GSTIN (optional)</label>
                <input
                  className="field"
                  value={data.business.gstin ?? ""}
                  onChange={(e) => setBusiness({ gstin: e.target.value || undefined })}
                />
              </div>
            </div>

            <div>
              <label className="field-label">Business Address</label>
              <textarea
                rows={2}
                className="field py-2.5"
                value={data.business.address ?? ""}
                onChange={(e) => setBusiness({ address: e.target.value })}
              />
            </div>

            <div>
              <label className="field-label">Short Business Description</label>
              <textarea
                rows={3}
                className="field py-2.5"
                value={data.business.description ?? ""}
                onChange={(e) => setBusiness({ description: e.target.value })}
              />
            </div>
          </div>
        )}

        {/* ==================== TAB 2: HOMEPAGE & BANNERS ==================== */}
        {tab === "homepage" && (
          <div className="space-y-6">
            {/* Hero & CTA Photos */}
            <div className="card space-y-5 p-5 sm:p-6">
              <h2 className="font-display text-lg font-extrabold text-navy-deep">
                Hero &amp; Closing Section Images
              </h2>
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-3 rounded-lg border border-line bg-warm p-4">
                  <p className="text-sm font-bold text-navy-deep">Homepage Hero Photo</p>
                  <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-line bg-paper">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={data.images.heroImage || "/images/hero/hero-roll.jpg"}
                      alt="Hero preview"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <ImageUploadButton
                    adminKey={adminKey}
                    folder="hero"
                    label="Replace Hero Photo"
                    onUploaded={(url) => setImages({ heroImage: url })}
                  />
                </div>

                <div className="space-y-3 rounded-lg border border-line bg-warm p-4">
                  <p className="text-sm font-bold text-navy-deep">Bottom CTA Photo</p>
                  <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-line bg-paper">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={data.images.finalCtaImage || "/images/hero/hero-roll.jpg"}
                      alt="CTA preview"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <ImageUploadButton
                    adminKey={adminKey}
                    folder="cta"
                    label="Replace Bottom CTA Photo"
                    onUploaded={(url) => setImages({ finalCtaImage: url })}
                  />
                </div>
              </div>
            </div>

            {/* Hero Copy */}
            <div className="card space-y-4 p-5 sm:p-6">
              <h2 className="font-display text-lg font-extrabold text-navy-deep">
                Hero Text
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="field-label">Eyebrow Label</label>
                  <input
                    className="field"
                    value={data.home.heroEyebrow}
                    onChange={(e) => setHome({ heroEyebrow: e.target.value })}
                  />
                </div>
                <div>
                  <label className="field-label">Roll Lengths / Sub-note</label>
                  <input
                    className="field"
                    value={data.home.heroNote ?? ""}
                    onChange={(e) => setHome({ heroNote: e.target.value })}
                  />
                </div>
                <div>
                  <label className="field-label">Headline Line 1</label>
                  <input
                    className="field"
                    value={data.home.heroTitle[0] ?? ""}
                    onChange={(e) =>
                      setHome({ heroTitle: [e.target.value, data.home.heroTitle[1] ?? ""] })
                    }
                  />
                </div>
                <div>
                  <label className="field-label">Headline Line 2</label>
                  <input
                    className="field"
                    value={data.home.heroTitle[1] ?? ""}
                    onChange={(e) =>
                      setHome({ heroTitle: [data.home.heroTitle[0] ?? "", e.target.value] })
                    }
                  />
                </div>
              </div>
              <div>
                <label className="field-label">Hero Description</label>
                <textarea
                  rows={2}
                  className="field py-2.5"
                  value={data.home.heroBody}
                  onChange={(e) => setHome({ heroBody: e.target.value })}
                />
              </div>
            </div>

            {/* Industries & Photos */}
            <div className="card space-y-4 p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-extrabold text-navy-deep">
                  Industry Cards &amp; Photos
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setHome({
                      industries: [
                        ...data.home.industries,
                        {
                          title: "New Industry",
                          body: "Describe how your tape helps this industry.",
                          image: { src: "/images/work/northleaf.jpg", alt: "Industry packaging" },
                        },
                      ],
                    })
                  }
                  className="btn btn-outline btn-sm"
                >
                  <Plus className="h-4 w-4" /> Add Industry
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {data.home.industries.map((ind, idx) => (
                  <div key={idx} className="space-y-3 rounded-lg border border-line bg-warm p-4">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={ind.image.src}
                        alt={ind.title}
                        className="h-16 w-20 rounded border border-line object-cover"
                      />
                      <div className="flex flex-1 flex-wrap items-center justify-between gap-2">
                        <ImageUploadButton
                          adminKey={adminKey}
                          folder="industries"
                          label="Change Photo"
                          onUploaded={(url) => {
                            const next = [...data.home.industries];
                            next[idx] = { ...ind, image: { ...ind.image, src: url, illustrative: false } };
                            setHome({ industries: next });
                          }}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setHome({ industries: data.home.industries.filter((_, i) => i !== idx) })
                          }
                          className="text-xs font-semibold text-danger hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                    <input
                      className="field"
                      value={ind.title}
                      onChange={(e) => {
                        const next = [...data.home.industries];
                        next[idx] = { ...ind, title: e.target.value };
                        setHome({ industries: next });
                      }}
                    />
                    <input
                      className="field"
                      value={ind.body}
                      onChange={(e) => {
                        const next = [...data.home.industries];
                        next[idx] = { ...ind, body: e.target.value };
                        setHome({ industries: next });
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 3: PRODUCTS ==================== */}
        {tab === "products" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-extrabold text-navy-deep">
                Manage Products &amp; Product Photos
              </h2>
              <button
                type="button"
                onClick={() => {
                  const id = `tape-${Date.now()}`;
                  const item: Product = {
                    id,
                    slug: id,
                    name: "New Custom Printed Tape",
                    category: "Printed BOPP",
                    shortDescription: "45-micron custom printed BOPP tape with FREE cylinder charges.",
                    description: "Custom printed packaging tape by SK Tapezu. MOQ 2 boxes, standard 50m–300m rolls.",
                    images: [{ src: "/images/hero/hero-roll.jpg", alt: "Custom printed tape" }],
                    material: "BOPP film (45 Micron)",
                    printType: "printed",
                    widthsMm: [24, 36, 48, 72],
                    rollLengthsM: [50, 100, 150, 200, 300],
                    tapeColours: ["white", "brown", "transparent"],
                    printColours: ["black", "navy", "red"],
                    moq: "2 Boxes (Free Cylinder)",
                    applications: ["E-commerce", "Retail"],
                    customisation: ["Logo printing"],
                    relatedWork: [],
                    relatedProducts: [],
                    featured: true,
                    published: true,
                    isDemo: false,
                    order: 1,
                  };
                  setData((d) => (d ? { ...d, products: [item, ...d.products] } : d));
                }}
                className="btn btn-dark btn-sm"
              >
                <Plus className="h-4 w-4" /> Add Product
              </button>
            </div>

            {data.products.map((prod, idx) => (
              <div key={prod.id} className="card space-y-4 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display text-base font-extrabold text-navy-deep">
                    {prod.name}
                  </span>
                  <div className="flex items-center gap-3">
                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold">
                      <input
                        type="checkbox"
                        checked={prod.featured}
                        onChange={(e) => {
                          const next = [...data.products];
                          next[idx] = { ...prod, featured: e.target.checked };
                          setData((d) => (d ? { ...d, products: next } : d));
                        }}
                      />
                      Featured
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setData((d) =>
                          d ? { ...d, products: d.products.filter((_, i) => i !== idx) } : d,
                        )
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-danger hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </div>

                {/* Product Photos */}
                <div className="space-y-2">
                  <span className="field-label">Product Photos</span>
                  <div className="flex flex-wrap items-center gap-3">
                    {prod.images.map((img, imgIdx) => (
                      <div key={img.src + imgIdx} className="relative">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={img.src}
                          alt={img.alt}
                          className="h-20 w-24 rounded-md border border-line object-cover"
                        />
                        {prod.images.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const next = [...data.products];
                              next[idx] = {
                                ...prod,
                                images: prod.images.filter((_, k) => k !== imgIdx),
                              };
                              setData((d) => (d ? { ...d, products: next } : d));
                            }}
                            className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-danger text-xs font-bold text-white"
                            aria-label="Remove photo"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    ))}
                    <ImageUploadButton
                      adminKey={adminKey}
                      folder="products"
                      label="Add Photo"
                      onUploaded={(url) => {
                        const next = [...data.products];
                        next[idx] = {
                          ...prod,
                          isDemo: false,
                          images: [{ src: url, alt: prod.name, illustrative: false }, ...prod.images],
                        };
                        setData((d) => (d ? { ...d, products: next } : d));
                      }}
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="field-label">Product Name</label>
                    <input
                      className="field"
                      value={prod.name}
                      onChange={(e) => {
                        const next = [...data.products];
                        next[idx] = { ...prod, name: e.target.value };
                        setData((d) => (d ? { ...d, products: next } : d));
                      }}
                    />
                  </div>
                  <div>
                    <label className="field-label">Material / Quality</label>
                    <input
                      className="field"
                      value={prod.material}
                      onChange={(e) => {
                        const next = [...data.products];
                        next[idx] = { ...prod, material: e.target.value };
                        setData((d) => (d ? { ...d, products: next } : d));
                      }}
                    />
                  </div>
                  <div>
                    <label className="field-label">MOQ</label>
                    <input
                      className="field"
                      value={prod.moq ?? ""}
                      onChange={(e) => {
                        const next = [...data.products];
                        next[idx] = { ...prod, moq: e.target.value };
                        setData((d) => (d ? { ...d, products: next } : d));
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label className="field-label">Short Description</label>
                  <input
                    className="field"
                    value={prod.shortDescription}
                    onChange={(e) => {
                      const next = [...data.products];
                      next[idx] = { ...prod, shortDescription: e.target.value };
                      setData((d) => (d ? { ...d, products: next } : d));
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ==================== TAB 4: OUR WORK ==================== */}
        {tab === "work" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-extrabold text-navy-deep">
                Previous Work Gallery &amp; Order Photos
              </h2>
              <button
                type="button"
                onClick={() => {
                  const ref = nextWorkRef();
                  const item: WorkProject = {
                    ref,
                    slug: ref.toLowerCase(),
                    title: "New Printed Order",
                    brand: "SK Tapezu Customer Order",
                    summary: "45-micron custom printed packaging tape by SK Tapezu.",
                    images: [{ src: "/images/work/northleaf.jpg", alt: `Order ${ref}` }],
                    productId: "custom-printed-bopp",
                    category: "Printed BOPP",
                    tapeColour: "white",
                    printColour: "navy",
                    printConfig: "1 colour",
                    material: "BOPP film (45 Micron)",
                    widthMm: 48,
                    relatedProducts: ["custom-printed-bopp"],
                    featured: true,
                    published: true,
                    publishingApproved: true,
                    isDemo: false,
                    order: 1,
                  };
                  setData((d) => (d ? { ...d, work: [item, ...d.work] } : d));
                }}
                className="btn btn-dark btn-sm"
              >
                <Plus className="h-4 w-4" /> Add Completed Order
              </button>
            </div>

            {data.work.map((item, idx) => (
              <div key={item.ref + idx} className="card space-y-4 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="ref-code rounded bg-navy-deep px-2 py-0.5 text-white">
                      {item.ref}
                    </span>
                    <span className="font-display text-base font-extrabold text-navy-deep">
                      {item.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/work/${item.slug}`}
                      target="_blank"
                      className="text-xs font-bold text-accent-ink hover:underline"
                    >
                      Open /work/{item.slug}
                    </Link>
                    <button
                      type="button"
                      onClick={() =>
                        setData((d) =>
                          d ? { ...d, work: d.work.filter((_, i) => i !== idx) } : d,
                        )
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-danger hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {item.images.map((img, imgIdx) => (
                    <div key={img.src + imgIdx} className="relative">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img.src}
                        alt={img.alt}
                        className="h-20 w-24 rounded-md border border-line object-cover"
                      />
                      {item.images.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...data.work];
                            next[idx] = {
                              ...item,
                              images: item.images.filter((_, k) => k !== imgIdx),
                            };
                            setData((d) => (d ? { ...d, work: next } : d));
                          }}
                          className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-danger text-xs font-bold text-white"
                          aria-label="Remove photo"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                  <ImageUploadButton
                    adminKey={adminKey}
                    folder="work"
                    label="Upload Order Photo"
                    onUploaded={(url) => {
                      const next = [...data.work];
                      next[idx] = {
                        ...item,
                        isDemo: false,
                        publishingApproved: true,
                        images: [{ src: url, alt: item.title, illustrative: false }, ...item.images],
                      };
                      setData((d) => (d ? { ...d, work: next } : d));
                    }}
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="field-label">Title</label>
                    <input
                      className="field"
                      value={item.title}
                      onChange={(e) => {
                        const next = [...data.work];
                        next[idx] = { ...item, title: e.target.value };
                        setData((d) => (d ? { ...d, work: next } : d));
                      }}
                    />
                  </div>
                  <div>
                    <label className="field-label">Brand / Customer</label>
                    <input
                      className="field"
                      value={item.brand}
                      onChange={(e) => {
                        const next = [...data.work];
                        next[idx] = { ...item, brand: e.target.value };
                        setData((d) => (d ? { ...d, work: next } : d));
                      }}
                    />
                  </div>
                  <div>
                    <label className="field-label">Print Config</label>
                    <input
                      className="field"
                      value={item.printConfig}
                      onChange={(e) => {
                        const next = [...data.work];
                        next[idx] = { ...item, printConfig: e.target.value };
                        setData((d) => (d ? { ...d, work: next } : d));
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ==================== TAB 5: FAQS ==================== */}
        {tab === "faqs" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-extrabold text-navy-deep">
                Frequently Asked Questions
              </h2>
              <button
                type="button"
                onClick={() =>
                  setData((d) =>
                    d
                      ? {
                          ...d,
                          faqs: [
                            ...d.faqs,
                            {
                              id: `faq-${Date.now()}`,
                              question: "New question?",
                              answer: "Answer here.",
                              order: d.faqs.length + 1,
                            },
                          ],
                        }
                      : d,
                  )
                }
                className="btn btn-dark btn-sm"
              >
                <Plus className="h-4 w-4" /> Add FAQ
              </button>
            </div>

            {data.faqs.map((faq, idx) => (
              <div key={faq.id} className="card space-y-3 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-muted">FAQ #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setData((d) =>
                        d ? { ...d, faqs: d.faqs.filter((_, i) => i !== idx) } : d,
                      )
                    }
                    className="text-xs font-semibold text-danger hover:underline"
                  >
                    Delete
                  </button>
                </div>
                <input
                  className="field font-semibold"
                  value={faq.question}
                  onChange={(e) => {
                    const next = [...data.faqs];
                    next[idx] = { ...faq, question: e.target.value };
                    setData((d) => (d ? { ...d, faqs: next } : d));
                  }}
                />
                <textarea
                  rows={2}
                  className="field py-2"
                  value={faq.answer}
                  onChange={(e) => {
                    const next = [...data.faqs];
                    next[idx] = { ...faq, answer: e.target.value };
                    setData((d) => (d ? { ...d, faqs: next } : d));
                  }}
                />
              </div>
            ))}
          </div>
        )}

        {/* Bottom Save Reminder */}
        <div className="flex items-center justify-between rounded-xl border border-line bg-white p-4">
          <span className="inline-flex items-center gap-2 text-xs text-muted">
            <ImageIcon className="h-4 w-4" />
            Remember to click Save All Changes after editing or uploading photos.
          </span>
          <button
            type="button"
            disabled={saving}
            onClick={() => void saveAll()}
            className="btn btn-primary btn-sm"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? "Saving…" : "Save All Changes"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
