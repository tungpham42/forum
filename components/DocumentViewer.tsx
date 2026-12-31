"use client";
import { useEffect, useRef, useState } from "react";
import { documentKind } from "@/lib/documents";

export type Doc = { url: string; name: string };

// long files would freeze a phone, so the preview stops here and the download has the rest
const MAX_PAGES = 20;
const MAX_TEXT = 200_000;

async function download(url: string, signal: AbortSignal) {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`${res.status}`);
  return res.arrayBuffer();
}

// Vietnamese text files are UTF-8, or UTF-16 when saved as "Unicode" by older Windows apps
function decodeText(data: ArrayBuffer) {
  const [a, b] = new Uint8Array(data, 0, Math.min(2, data.byteLength));
  const encoding = a === 0xff && b === 0xfe ? "utf-16le" : a === 0xfe && b === 0xff ? "utf-16be" : "utf-8";
  return new TextDecoder(encoding).decode(data);
}

/* Draws the file into `box`, and returns a note when only part of it is shown. */
async function render(url: string, box: HTMLElement, signal: AbortSignal): Promise<string> {
  const kind = documentKind(new URL(url).pathname);
  const data = await download(url, signal);

  if (kind === "txt") {
    const text = decodeText(data);
    const pre = document.createElement("pre");
    pre.textContent = text.slice(0, MAX_TEXT);
    box.replaceChildren(pre);
    return text.length > MAX_TEXT ? "Chỉ hiển thị phần đầu của tệp." : "";
  }

  if (kind === "docx") {
    const { default: mammoth } = await import("mammoth");
    const { value } = await mammoth.convertToHtml({ arrayBuffer: data });
    if (signal.aborted) return "";
    // the file is a member's: a sandbox without scripts or our origin keeps it harmless
    const frame = document.createElement("iframe");
    frame.title = "Nội dung tài liệu";
    frame.sandbox.add("allow-popups", "allow-popups-to-escape-sandbox");
    frame.srcdoc = `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'"><base target="_blank"><style>body{margin:0;padding:1.25rem;font:1rem/1.6 system-ui,sans-serif;color:#17142b;overflow-wrap:anywhere}img{max-width:100%;height:auto}table{border-collapse:collapse}td,th{border:1px solid #bbb;padding:.25rem .5rem;vertical-align:top}</style>${value}`;
    box.replaceChildren(frame);
    return "Bản xem trước có thể khác bố cục gốc.";
  }

  if (kind !== "pdf") throw new Error("unsupported");
  // the legacy build also runs on older phones
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).href;
  if (signal.aborted) return "";
  // decoders for scanned pages and fonts the PDF didn't embed, fetched only when needed
  const assets = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjs.version}`;
  const task = pdfjs.getDocument({ data, wasmUrl: `${assets}/wasm/`, cMapUrl: `${assets}/cmaps/`, standardFontDataUrl: `${assets}/standard_fonts/` });
  signal.addEventListener("abort", () => void task.destroy());
  const pdf = await task.promise;
  box.replaceChildren();
  for (let i = 1; i <= Math.min(pdf.numPages, MAX_PAGES); i++) {
    const page = await pdf.getPage(i);
    if (signal.aborted) return "";
    // sharp on dense screens, without oversized canvases
    const width = Math.min(box.clientWidth * window.devicePixelRatio, 1200);
    const viewport = page.getViewport({ scale: width / page.getViewport({ scale: 1 }).width });
    const canvas = document.createElement("canvas");
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", `Trang ${i} trên ${pdf.numPages}`);
    box.append(canvas);
    await page.render({ canvas, viewport }).promise;
  }
  return pdf.numPages > MAX_PAGES ? `Chỉ hiển thị ${MAX_PAGES} trên ${pdf.numPages} trang.` : "";
}

export default function DocumentViewer({ url, name, onClose }: Doc & { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState("Đang mở tài liệu");

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
    const abort = new AbortController();
    const box = body.current!;
    box.replaceChildren();
    setStatus("Đang mở tài liệu");
    render(url, box, abort.signal).then(
      (note) => !abort.signal.aborted && setStatus(note),
      () => !abort.signal.aborted && setStatus("Không xem trước được tài liệu này. Hãy tải xuống để mở."),
    );
    return () => abort.abort();
  }, [url]);

  return (
    // the X button and Esc both close the dialog, which then unmounts it
    <dialog ref={dialog} className="doc-viewer" aria-label={name} onClose={onClose}>
      <header>
        <h2>{name}</h2>
        <a href={url} download={name} target="_blank" rel="noopener noreferrer" className="chip">Tải xuống</a>
        <button type="button" className="chip" onClick={() => dialog.current?.close()}>Đóng</button>
      </header>
      <p role="status" className="muted px-4 py-2 text-sm empty:hidden">{status}</p>
      <div ref={body} className="doc-body" />
    </dialog>
  );
}
