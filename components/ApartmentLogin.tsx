"use client";
import { useState } from "react";
import { signInApartment } from "@/app/dang-nhap/actions";
import ApartmentField from "@/components/ApartmentField";

export default function ApartmentLogin() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <form className="space-y-3" onSubmit={async (e) => {
      e.preventDefault();
      setBusy(true);
      setError("");
      try {
        const failed = await signInApartment(String(new FormData(e.currentTarget).get("apartment")));
        if (!failed) return location.assign("/");
        setError(failed);
      } catch {
        setError("Đăng nhập không thành công. Vui lòng thử lại.");
      }
      setBusy(false);
    }}>
      <label className="block font-bold">Số căn hộ<ApartmentField /></label>
      <button disabled={busy} className="btn w-full">Đăng nhập</button>
      <p role="alert" className="chip-danger text-sm empty:hidden">{error}</p>
    </form>
  );
}
