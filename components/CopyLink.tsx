"use client";
import { useState } from "react";
import { LuCheck, LuLink } from "react-icons/lu";

export default function CopyLink() {
  const [status, setStatus] = useState<"" | "done" | "failed">("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(location.href.split("#")[0]);
      setStatus("done");
    } catch {
      setStatus("failed");
    }
    setTimeout(() => setStatus(""), 2500);
  }
  return (
    <button type="button" className="chip" onClick={copy}>
      {status === "done" ? <LuCheck aria-hidden /> : <LuLink aria-hidden />}
      <span role="status">{status === "done" ? "Đã sao chép" : status === "failed" ? "Không sao chép được" : "Sao chép liên kết"}</span>
    </button>
  );
}
