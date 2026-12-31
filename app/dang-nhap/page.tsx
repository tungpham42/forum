"use client";
import { useState } from "react";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
  type User,
} from "firebase/auth";
import { FcGoogle } from "react-icons/fc";
import { clientAuth } from "@/lib/firebase-client";

// Firebase's own messages are in English, so they are replaced by error code
const AUTH_ERRORS: Record<string, string> = {
  "auth/invalid-credential": "Email hoặc mật khẩu không đúng.",
  "auth/invalid-email": "Địa chỉ email không hợp lệ.",
  "auth/email-already-in-use": "Email này đã được đăng ký.",
  "auth/weak-password": "Mật khẩu quá yếu. Hãy chọn mật khẩu dài hơn.",
  "auth/password-does-not-meet-requirements": "Mật khẩu chưa đáp ứng yêu cầu bảo mật.",
  "auth/user-disabled": "Tài khoản này đã bị khóa.",
  "auth/too-many-requests": "Bạn đã thử quá nhiều lần. Vui lòng thử lại sau.",
  "auth/network-request-failed": "Lỗi kết nối mạng. Vui lòng thử lại.",
  "auth/popup-blocked": "Trình duyệt đã chặn cửa sổ đăng nhập. Hãy cho phép cửa sổ bật lên rồi thử lại.",
  "auth/popup-closed-by-user": "Bạn đã đóng cửa sổ đăng nhập.",
  "auth/cancelled-popup-request": "Yêu cầu đăng nhập đã bị hủy.",
  "auth/account-exists-with-different-credential": "Email này đã được dùng với một cách đăng nhập khác.",
};

function message(e: unknown) {
  const failed = "Đăng nhập không thành công.";
  if (!(e instanceof Error)) return failed;
  const { code } = e as { code?: string };
  return code ? (AUTH_ERRORS[code] ?? failed) : e.message;
}

export default function Login() {
  const [isNew, setNew] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(signIn: () => Promise<User>) {
    setBusy(true);
    setError("");
    try {
      const user = await signIn();
      const res = await fetch("/api/phien-dang-nhap", {
        method: "POST",
        body: JSON.stringify({ idToken: await user.getIdToken(true) }),
      });
      if (!res.ok) throw new Error("Không thể bắt đầu phiên đăng nhập. Vui lòng thử lại.");
      location.assign("/");
    } catch (e) {
      setError(message(e));
      setBusy(false);
    }
  }

  return (
    <div className="card mx-auto mt-4 max-w-sm overflow-hidden sm:mt-10">
      <div
        aria-hidden
        className="h-2.5 bg-linear-to-r from-(--accent) to-(--accent2)"
      />
      <div className="space-y-4 p-6">
        <h1 className="text-3xl font-bold">
          {isNew ? "Tạo tài khoản" : "Đăng nhập"}
        </h1>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const email = String(f.get("email")),
              password = String(f.get("password"));
            run(async () => {
              if (!isNew)
                return (
                  await signInWithEmailAndPassword(
                    clientAuth(),
                    email,
                    password,
                  )
                ).user;
              const { user } = await createUserWithEmailAndPassword(
                clientAuth(),
                email,
                password,
              );
              await updateProfile(user, {
                displayName: String(f.get("name")).trim(),
              });
              return user;
            });
          }}
        >
          {isNew && (
            <input
              name="name"
              required
              maxLength={40}
              placeholder="Tên hiển thị"
              className="field"
            />
          )}
          <input
            name="email"
            type="email"
            required
            placeholder="Email"
            className="field"
          />
          <input
            name="password"
            type="password"
            required
            minLength={6}
            placeholder="Mật khẩu"
            className="field"
          />
          <button disabled={busy} className="btn w-full">
            {isNew ? "Tạo tài khoản" : "Đăng nhập"}
          </button>
        </form>
        <button
          type="button"
          disabled={busy}
          className="field flex cursor-pointer items-center justify-center gap-2.5 font-semibold transition-colors hover:border-(--accent) disabled:cursor-not-allowed disabled:opacity-60"
          onClick={() =>
            run(
              async () =>
                (await signInWithPopup(clientAuth(), new GoogleAuthProvider()))
                  .user,
            )
          }
        >
          <FcGoogle aria-hidden className="size-5 shrink-0" />
          Tiếp tục với Google
        </button>
        <button
          className="link block w-full text-center"
          onClick={() => setNew(!isNew)}
        >
          {isNew ? "Tôi đã có tài khoản" : "Tạo tài khoản mới"}
        </button>
        <p role="alert" className="chip-danger text-sm empty:hidden">
          {error}
        </p>
      </div>
    </div>
  );
}
