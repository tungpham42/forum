import type { InputHTMLAttributes } from "react";

export default function ApartmentField(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input name="apartment" required maxLength={5} placeholder="Ví dụ: B605" aria-label="Số căn hộ"
      autoCapitalize="characters" autoComplete="off" className="field mt-1 font-normal uppercase placeholder:normal-case" {...props} />
  );
}
