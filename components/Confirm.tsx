"use client";

export default function Confirm({ children, value }: { children: string; value?: string }) {
  return (
    <button name="op" value={value} className="chip chip-danger" onClick={(e) => {
      if (!confirm(`${children}? Không thể hoàn tác thao tác này.`)) e.preventDefault();
    }}>{children}</button>
  );
}
