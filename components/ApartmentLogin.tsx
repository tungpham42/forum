"use client";
import { useState } from "react";
import { signInApartment } from "@/app/dang-nhap/actions";
import ApartmentField from "@/components/ApartmentField";

export default function ApartmentLogin() {
  const [number, setNumber] = useState("");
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
      <div className="font-bold">Số căn hộ<ApartmentField onChange={setNumber} /></div>
      <button disabled={busy || !number} className="btn w-full">Đăng nhập</button>
      <p role="alert" className="chip-danger text-sm empty:hidden">{error}</p>
    </form>
  );
}
