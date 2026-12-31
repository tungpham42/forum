"use client";
import { useState } from "react";
import DocumentViewer, { type Doc } from "@/components/DocumentViewer";

/* Opens the previewer for any attachment clicked inside: in the editor or in a published post. */
export default function DocumentPreviews({ children }: { children: React.ReactNode }) {
  const [doc, setDoc] = useState<Doc | null>(null);

  function open(e: React.MouseEvent) {
    const link = (e.target as Element).closest<HTMLAnchorElement>("a[data-doc]");
    // leave "open in a new tab" clicks to the browser
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    setDoc({ url: link.href, name: link.textContent ?? "" });
  }

  return (
    <>
      <div onClick={open}>{children}</div>
      {doc && <DocumentViewer {...doc} onClose={() => setDoc(null)} />}
    </>
  );
}
