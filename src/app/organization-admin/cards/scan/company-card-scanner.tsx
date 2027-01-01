"use client";

import { useRef, useState } from "react";
import { createCompanyCardRecord } from "../actions";

type ScanResult = { brand: string; last4: string; expMonth: string; expYear: string };

function luhnValid(number: string) {
  let sum = 0;
  let doubleDigit = false;
  for (let i = number.length - 1; i >= 0; i--) {
    let digit = Number(number[i]);
    if (doubleDigit) { digit *= 2; if (digit > 9) digit -= 9; }
    sum += digit;
    doubleDigit = !doubleDigit;
  }
  return sum % 10 === 0;
}

function detectBrand(number: string) {
  if (/^4/.test(number)) return "Visa";
  if (/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(number)) return "Mastercard";
  if (/^3[47]/.test(number)) return "American Express";
  if (/^(6011|65|64[4-9])/.test(number)) return "Discover";
  return "Card";
}

export default function CompanyCardScanner({ employees }: { employees: { user_id: string; label: string }[] }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<ScanResult | null>(null);
  const [employee, setEmployee] = useState(employees[0]?.user_id ?? "");
  const [brand, setBrand] = useState("");
  const [last4, setLast4] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");

  async function scan(file?: File) {
    if (!file) return;
    setBusy(true);
    setResult(null);
    setMessage("Reading the card image on this device…");
    try {
      const { createWorker } = await import("tesseract.js");
      const worker = await createWorker("eng");
      try {
        const { data } = await worker.recognize(file);
        const text = data.text.toUpperCase();
        const candidates = (text.match(/(?:\d[ -]?){13,19}/g) ?? [])
          .map((value) => value.replace(/\D/g, ""))
          .filter((value) => value.length >= 13 && value.length <= 19 && luhnValid(value));
        const number = candidates[0] ?? "";
        const expiry = text.match(/(?:0[1-9]|1[0-2])\s*[/| ]\s*(\d{2}|20\d{2})/);
        const monthValue = expiry ? text.match(/(?:0[1-9]|1[0-2])\s*[/| ]\s*(\d{2}|20\d{2})/)?.[0].match(/^(0[1-9]|1[0-2])/ )?.[1] ?? "" : "";
        const yearValue = expiry?.[1] ? (expiry[1].length === 2 ? "20" + expiry[1] : expiry[1]) : "";
        if (!number && !expiry) {
          setMessage("We couldn't confidently read the card. Try a clear photo of the front, with the card flat and well lit.");
          return;
        }
        const scanned = {
          brand: number ? detectBrand(number) : "Card",
          last4: number.slice(-4),
          expMonth: monthValue,
          expYear: yearValue,
        };
        setResult(scanned);
        setBrand(scanned.brand);
        setLast4(scanned.last4);
        setMonth(scanned.expMonth);
        setYear(scanned.expYear);
        setMessage(number ? "Scan complete. Only the last four digits and expiry metadata are shown below." : "Expiry found. Please enter the last four digits manually.");
      } finally {
        await worker.terminate();
      }
    } catch {
      setMessage("Card recognition could not start. Check your connection and try again, or enter the permitted metadata manually.");
    } finally {
      if (fileRef.current) fileRef.current.value = "";
      setBusy(false);
    }
  }

  return (
    <section className="mt-6 rounded-2xl border border-cyan-200/15 bg-white/[.04] p-5 sm:p-6">
      <p className="text-xs font-bold uppercase tracking-[.2em] text-cyan-300">On-device card recognition</p>
      <h2 className="mt-1 text-xl font-semibold">Scan card front</h2>
      <p className="mt-2 text-sm leading-6 text-slate-300">Take a clear photo of the front of the company card. Recognition runs in your browser; the photo is not uploaded or saved by this feature. Do not photograph the back of the card or its security code.</p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <input ref={fileRef} type="file" accept="image/*" capture="environment" disabled={busy} onChange={(event) => scan(event.target.files?.[0])} className="block w-full max-w-md text-sm text-slate-300 file:mr-3 file:rounded-xl file:border-0 file:bg-cyan-300 file:px-4 file:py-3 file:text-sm file:font-bold file:text-[#071426] disabled:opacity-50" />
        {busy && <span className="text-sm text-cyan-200">Recognizing…</span>}
      </div>
      {message && <p role="status" className="mt-3 text-sm text-slate-300">{message}</p>}
      <form action={createCompanyCardRecord} className="mt-5 grid gap-3 sm:grid-cols-2">
        <label className="text-xs text-slate-300 sm:col-span-2">Assign to employee<select required name="cardholder_user_id" value={employee} onChange={(e) => setEmployee(e.target.value)} className="mt-1 w-full rounded-xl border border-white/15 bg-[#071426] p-3 text-sm">{employees.map((item) => <option key={item.user_id} value={item.user_id}>{item.label}</option>)}</select></label>
        <label className="text-xs text-slate-300">Card brand<input required name="brand" value={brand} onChange={(e) => setBrand(e.target.value)} className="mt-1 w-full rounded-xl border border-white/15 bg-[#071426] p-3 text-sm" /></label>
        <label className="text-xs text-slate-300">Last four digits only<input required name="last4" value={last4} onChange={(e) => setLast4(e.target.value.replace(/\D/g, "").slice(0,4))} inputMode="numeric" pattern="[0-9]{4}" maxLength={4} placeholder="1234" className="mt-1 w-full rounded-xl border border-white/15 bg-[#071426] p-3 text-sm" /></label>
        <label className="text-xs text-slate-300">Expiry month<input name="exp_month" value={month} onChange={(e) => setMonth(e.target.value)} type="number" min="1" max="12" className="mt-1 w-full rounded-xl border border-white/15 bg-[#071426] p-3 text-sm" /></label>
        <label className="text-xs text-slate-300">Expiry year<input name="exp_year" value={year} onChange={(e) => setYear(e.target.value)} type="number" min="2027" max="2100" className="mt-1 w-full rounded-xl border border-white/15 bg-[#071426] p-3 text-sm" /></label>
        <input type="hidden" name="currency" value="USD" />
        <div className="rounded-xl border border-amber-300/20 bg-amber-300/[.05] p-3 text-xs leading-5 text-amber-100 sm:col-span-2">Review before saving. This creates an internal card reference only—not a payment credential. Full card number, CVV, PIN, and image are not saved.</div>
        <button type="submit" disabled={!employee || !brand.trim() || !/^[0-9]{4}$/.test(last4) || busy} className="rounded-xl bg-cyan-300 px-5 py-3 text-sm font-bold text-[#071426] hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-40 sm:col-span-2">Confirm and save card record</button>
      </form>
    </section>
  );
}
