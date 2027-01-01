"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { createWorker } from "tesseract.js";

type ScanResult = { brand: string; expMonth: string; expYear: string };

function detectBrand(text: string) {
  const value = text.toLowerCase();
  if (value.includes("mastercard")) return "Mastercard";
  if (value.includes("visa")) return "Visa";
  if (value.includes("american express") || value.includes("amex")) return "American Express";
  if (value.includes("discover")) return "Discover";
  return "";
}

function expiryFrom(text: string) {
  const match = text.match(/(?:0[1-9]|1[0-2])\s*[\/| -]\s*(?:\d{2}|20\d{2})/);
  if (!match) return { expMonth: "", expYear: "" };
  const parts = match[0].split(/[\/| -]/).map((part) => part.trim());
  const year = parts[1].length === 2 ? "20" + parts[1] : parts[1];
  return { expMonth: String(Number(parts[0])), expYear: year };
}

export default function MaskedCompanyCardScanner() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ScanResult>({ brand: "", expMonth: "", expYear: "" });\n  const [last4, setLast4] = useState("");\n  const continueUrl = useMemo(() => "/organization-admin/cards?scan_brand=" + encodeURIComponent(result.brand) + "&scan_exp_month=" + encodeURIComponent(result.expMonth) + "&scan_exp_year=" + encodeURIComponent(result.expYear) + "&scan_last4=" + encodeURIComponent(last4) + "#card-record-form", [result, last4]);

  async function scan(file?: File) {
    if (!file) return;
    setBusy(true); setError(""); setResult({ brand: "", expMonth: "", expYear: "" });
    let worker: Awaited<ReturnType<typeof createWorker>> | undefined;
    try {
      const bitmap = await createImageBitmap(file);
      const canvas = document.createElement("canvas");
      canvas.width = bitmap.width; canvas.height = bitmap.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Camera image could not be processed.");
      ctx.drawImage(bitmap, 0, 0);
      bitmap.close();
      const w = canvas.width, h = canvas.height;
      // OCR is restricted to two metadata strips; the central card-number/CVV area is never passed to OCR.
      const regions = [
        { x: 0, y: 0, width: w, height: Math.max(1, Math.floor(h * 0.24)) },
        { x: 0, y: Math.floor(h * 0.72), width: Math.floor(w * 0.62), height: Math.max(1, Math.floor(h * 0.28)) },
      ];
      worker = await createWorker("eng");
      let text = "";
      for (const region of regions) {
        const crop = document.createElement("canvas");
        crop.width = region.width; crop.height = region.height;
        const cropCtx = crop.getContext("2d");
        if (!cropCtx) continue;
        cropCtx.drawImage(canvas, region.x, region.y, region.width, region.height, 0, 0, region.width, region.height);
        const recognized = await worker.recognize(crop);
        text += " " + recognized.data.text;
        crop.width = 0; crop.height = 0;
      }
      const expiry = expiryFrom(text);
      setResult({ brand: detectBrand(text), ...expiry });
      canvas.width = 0; canvas.height = 0;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Scan could not be completed. Enter the metadata manually.");
    } finally {
      if (worker) await worker.terminate();
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return <main className="min-h-screen bg-[#071426] px-4 py-10 text-white"><div className="mx-auto max-w-2xl">
    <Link href="/organization-admin/cards" className="text-sm text-cyan-300 hover:text-cyan-200">← Back to Finance Administration</Link>
    <p className="mt-8 text-xs font-bold uppercase tracking-[.2em] text-cyan-300">Secure camera assist</p>
    <h1 className="mt-2 text-3xl font-semibold">Scan existing company card</h1>
    <p className="mt-3 text-sm leading-6 text-slate-300">Use the camera to read the card brand and expiry only. OCR runs in this browser session and is limited to the top and lower-left metadata strips. The center card-number area and security-code area are excluded from OCR.</p>
    <section className="mt-6 rounded-2xl border border-amber-300/30 bg-amber-300/[.06] p-5">
      <h2 className="font-semibold text-amber-100">Before opening the camera</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-200">
        <li>Cover the entire card number with an opaque card sleeve or paper.</li>
        <li>Cover the CVV/security code and PIN if present.</li>
        <li>Do not photograph or scan an uncovered card number.</li>
        <li>The image is processed locally and is not uploaded or saved by UnionLinkWare.</li>
      </ul>
    </section>
    <div className="mt-6 rounded-2xl border border-white/10 bg-white/[.04] p-5">
      <label className="block text-sm font-semibold">Camera scan</label>
      <input ref={inputRef} type="file" accept="image/*" capture="environment" disabled={busy} onChange={(event) => scan(event.target.files?.[0])} className="mt-3 block w-full text-sm text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-cyan-300 file:px-4 file:py-3 file:font-semibold file:text-[#071426]" />
      {busy && <p role="status" className="mt-3 text-sm text-cyan-200">Reading permitted metadata locally…</p>}
      {error && <p role="alert" className="mt-3 text-sm text-rose-200">{error}</p>}
      <p className="mt-3 text-xs text-slate-400">Camera access depends on your browser/device permissions. You can also choose a photo after masking sensitive areas.</p>
    </div>
    <div className="mt-6 rounded-2xl border border-cyan-200/20 bg-white/[.04] p-5">
      <h2 className="font-semibold">Review and save details</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="text-xs text-slate-300">Detected card brand<input name="brand" value={result.brand} onChange={(e) => setResult({ ...result, brand: e.target.value })} placeholder="Visa, Mastercard…" className="mt-1 w-full rounded-xl border border-white/15 bg-[#071426] p-3 text-sm" /></label>
        <label className="text-xs text-slate-300">Last four digits (enter manually)<input name="last4" value={last4} onChange={(e) => setLast4(e.target.value.replace(/[^0-9]/g, "").slice(0, 4))} inputMode="numeric" maxLength={4} pattern="[0-9]{4}" placeholder="1234" className="mt-1 w-full rounded-xl border border-white/15 bg-[#071426] p-3 text-sm" /></label>
        <label className="text-xs text-slate-300">Expiry month<input name="exp_month" value={result.expMonth} onChange={(e) => setResult({ ...result, expMonth: e.target.value })} type="number" min="1" max="12" className="mt-1 w-full rounded-xl border border-white/15 bg-[#071426] p-3 text-sm" /></label>
        <label className="text-xs text-slate-300">Expiry year<input name="exp_year" value={result.expYear} onChange={(e) => setResult({ ...result, expYear: e.target.value })} type="number" min="2026" max="2100" className="mt-1 w-full rounded-xl border border-white/15 bg-[#071426] p-3 text-sm" /></label>
      </div>
      <p className="mt-3 text-xs leading-5 text-slate-400">This scan fills metadata for review. Complete employee assignment, currency, and spending policy fields in the card-record form before saving. Full card number, CVV, and PIN are not collected.</p>
      <Link href={continueUrl} className="mt-4 inline-flex rounded-xl bg-cyan-300 px-5 py-3 text-sm font-bold text-[#071426]">Continue to secure card record form</Link>
    </div>
  </div></main>;
}
