"use client";

import Image from "next/image";
import { FormEvent, useState, useCallback, useEffect } from "react";
import {
  buildDirectImageUrl,
  buildThumbnailUrl,
  extractDriveFileId,
} from "../lib/drive";

// --- Types ---
type ConversionResult = {
  directUrl: string;
  fileId: string;
  thumbnailUrl: string;
};

// --- Static Data ---
const STEPS = [
  {
    num: "01",
    title: "Public Folder",
    titleTh: "สร้างโฟลเดอร์สาธารณะ",
    detailTh: "สร้างโฟลเดอร์ใน Drive และตั้งค่าการแชร์เป็น 'ทุกคนที่มีลิงก์' (Anyone with the link)",
  },
  {
    num: "02",
    title: "Upload & Share",
    titleTh: "อัปโหลดและแชร์ไฟล์",
    detailTh: "อัปโหลดรูปลงในโฟลเดอร์ และตรวจสอบให้แน่ใจว่าไฟล์ถูกตั้งค่าแชร์แบบสาธารณะแล้ว",
  },
  {
    num: "03",
    title: "Convert Link",
    titleTh: "นำลิงก์มาแปลง",
    detailTh: "คัดลอกลิงก์จาก Drive มาวางในช่องด้านล่างเพื่อรับ Direct URL ทันที",
  },
] as const;

// --- Components ---

/**
 * Toast Notification Component
 */
function Toast({ message, onClose }: { message: string; onClose: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed bottom-8 left-1/2 z-50 -translate-x-1/2 animate-in-precision">
      <div className="flex items-center gap-3 rounded-full border border-emerald-200 bg-emerald-50 px-6 py-3 shadow-lg ring-1 ring-emerald-500/10">
        <span className="text-emerald-600">
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" />
          </svg>
        </span>
        <span className="text-sm font-bold text-emerald-900">{message}</span>
      </div>
    </div>
  );
}

/**
 * Professional Result Item
 */
function ResultItem({
  label,
  value,
  onCopy,
}: {
  label: string;
  value: string;
  onCopy: (value: string, label: string) => void;
}) {
  return (
    <div className="group flex flex-col gap-3 rounded-2xl border border-stone-200 bg-stone-50/50 p-4 transition-all hover:bg-stone-50">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-black tracking-widest text-stone-400 uppercase">
          {label}
        </span>
        <button
          className="flex h-8 items-center gap-2 rounded-lg bg-white px-3 text-xs font-bold text-stone-600 shadow-sm ring-1 ring-stone-950/5 hover:bg-emerald-600 hover:text-white hover:ring-emerald-600 active:scale-95"
          onClick={() => onCopy(value, label)}
          type="button"
        >
          <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" />
          </svg>
          คัดลอก
        </button>
      </div>
      <div className="flex flex-1 items-center overflow-hidden rounded-xl border border-stone-200 bg-stone-100/50 px-4 py-3 font-mono text-sm text-stone-700">
        <span className="truncate">{value}</span>
      </div>
    </div>
  );
}

export default function Home() {
  const [inputValue, setInputValue] = useState("");
  const [result, setResult] = useState<ConversionResult | null>(null);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const handleConvert = useCallback((event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fileId = extractDriveFileId(inputValue);

    if (!fileId) {
      setResult(null);
      setError(
        !inputValue.trim()
          ? "กรุณาวาง URL ของรูปจาก Google Drive ก่อน"
          : "ไม่พบ FILE_ID ใน URL นี้ กรุณาตรวจสอบลิงก์อีกครั้ง"
      );
      return;
    }

    setError("");
    setResult({
      directUrl: buildDirectImageUrl(fileId),
      fileId,
      thumbnailUrl: buildThumbnailUrl(fileId),
    });
  }, [inputValue]);

  const handleCopy = useCallback(async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setToast(`คัดลอก ${label} สำเร็จ`);
    } catch {
      setToast("คัดลอกล้มเหลว กรุณาลองใหม่");
    }
  }, []);

  const clearAll = useCallback(() => {
    setInputValue("");
    setResult(null);
    setError("");
    setToast(null);
  }, []);

  return (
    <main className="mx-auto flex max-w-[1400px] flex-col gap-16 px-6 py-12 lg:px-12 lg:py-20">
      {/* Header Area */}
      <header className="flex flex-col items-center text-center">
        <div className="mb-6 inline-flex aspect-square h-16 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-xl shadow-emerald-500/20">
          <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
          </svg>
        </div>
        <h1 className="font-display text-4xl font-black tracking-tight text-stone-900 md:text-6xl">
          Drive <span className="text-gradient-emerald">Instant</span> URL
        </h1>
        <p className="mt-4 max-w-xl text-lg font-medium text-stone-500">
          เครื่องมือแปลงลิงก์ Google Drive เป็น Direct URL สำหรับใช้งานบนเว็บไซต์ 
          รวดเร็ว ปลอดภัย และแสดงตัวอย่างภาพทันที
        </p>
      </header>

      {/* Main Interface Group */}
      <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        
        {/* Converter Section */}
        <section className="card-precision flex flex-col rounded-[32px] p-8 lg:p-10">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl font-black text-stone-800">URL Converter</h2>
              <div className="mt-1 h-1 w-10 rounded-full bg-emerald-500" />
            </div>
            <div className="flex items-center gap-2 rounded-full bg-stone-100 px-3 py-1 text-[10px] font-black uppercase text-stone-400">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
              Live Ready
            </div>
          </div>

          <form className="flex flex-1 flex-col gap-6" onSubmit={handleConvert}>
            <div className="relative flex-1">
              <textarea
                className="h-full min-h-[200px] w-full resize-none rounded-2xl border-2 border-stone-100 bg-white p-6 font-medium text-stone-800 placeholder:text-stone-300 focus:border-emerald-500/30 focus:bg-stone-50/50 focus:ring-8 focus:ring-emerald-500/5 outline-none"
                onChange={(event) => setInputValue(event.target.value)}
                placeholder="วางลิงก์ Google Drive ที่นี่..."
                value={inputValue}
              />
            </div>

            <div className="flex gap-4">
              <button
                className="action-button flex-[2] rounded-2xl bg-stone-900 py-5 text-lg text-white shadow-xl transition-all hover:scale-[1.01] hover:bg-emerald-700 active:scale-95"
                type="submit"
              >
                แปลง URL ทันที
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M14 5l7 7m0 0l-7 7m7-7H3" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" />
                </svg>
              </button>
              <button
                className="flex-1 rounded-2xl border-2 border-stone-100 bg-white py-5 text-lg font-bold text-stone-500 hover:border-stone-200 hover:bg-stone-50 active:scale-95"
                onClick={clearAll}
                type="button"
              >
                ล้างค่า
              </button>
            </div>
          </form>

          {error && (
            <div className="mt-6 flex items-center gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm font-bold text-red-600">
              <svg className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
              {error}
            </div>
          )}
        </section>

        {/* Results Section */}
        <section className="card-precision flex flex-col rounded-[32px] p-8 lg:p-10">
          <div className="mb-8">
            <h2 className="font-display text-2xl font-black text-stone-800">Results Table</h2>
            <div className="mt-1 h-1 w-10 rounded-full bg-stone-200" />
          </div>

          {result ? (
            <div className="flex flex-1 flex-col gap-6 animate-in-precision">
              <ResultItem
                label="Direct Image URL"
                onCopy={handleCopy}
                value={result.directUrl}
              />
              
              <div className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black tracking-widest text-stone-400 uppercase">Live Preview</span>
                  <a
                    className="flex h-8 items-center gap-2 rounded-lg bg-stone-100 px-3 text-xs font-bold text-stone-600 hover:bg-stone-900 hover:text-white"
                    href={result.directUrl}
                    rel="noreferrer"
                    target="_blank"
                  >
                    Open Original
                    <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                    </svg>
                  </a>
                </div>
                <div className="relative min-h-[300px] w-full overflow-hidden rounded-xl bg-stone-50 ring-1 ring-stone-950/5">
                  <Image
                    alt="Preview"
                    className="object-contain"
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    src={result.directUrl}
                    unoptimized={true}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-stone-200 p-12 text-center">
              <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-stone-50 text-3xl">
                📥
              </div>
              <p className="text-xl font-black text-stone-800">No input detected</p>
              <p className="mt-2 font-medium text-stone-400">
                Paste a Google Drive link to generate its direct image URL.
              </p>
            </div>
          )}
        </section>
      </div>

      {/* Guide Section */}
      <section className="flex flex-col gap-10">
        <div className="text-center">
          <h2 className="font-display text-3xl font-black text-stone-900">How It Works</h2>
          <p className="mt-2 font-medium text-stone-500">ขั้นตอนง่ายๆ เพื่อใช้งานรูปจาก Drive</p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {STEPS.map((step) => (
            <div
              key={step.num}
              className="group card-precision flex flex-col items-start gap-4 rounded-3xl p-8"
            >
              <span className="font-display text-4xl font-black text-emerald-100 transition-colors group-hover:text-emerald-500">
                {step.num}
              </span>
              <div>
                <h3 className="text-xl font-black text-stone-800">{step.titleTh}</h3>
                <p className="mt-2 text-sm font-medium leading-relaxed text-stone-500">
                  {step.detailTh}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer Area */}
      <footer className="mt-8 flex flex-col items-center border-t border-stone-200 pt-12 text-center">
        <div className="flex items-center gap-2 text-xs font-black tracking-widest text-stone-300 uppercase">
          Precision Tool <span className="h-1 w-1 rounded-full bg-stone-200" /> Professional Grade
        </div>
        <p className="mt-4 text-xs font-medium text-stone-400">
          Conversion handled entirely in-browser. Fast, secure, and private.
        </p>
      </footer>

      {/* Toast Portal */}
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
    </main>
  );
}
