"use client";

export default function Confirm({ children, value }: { children: string; value?: string }) {
  return (
    <button name="op" value={value} className="chip chip-danger" onClick={(e) => {
      if (!confirm(`${children}? This can’t be undone.`)) e.preventDefault();
    }}>{children}</button>
  );
}
