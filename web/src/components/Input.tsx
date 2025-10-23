"use client";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  passwordToggle?: boolean;
};

export function Input({ label, passwordToggle, type, ...props }: InputProps) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  const actualType = isPassword && passwordToggle ? (show ? "text" : "password") : type;

  return (
    <label className="block w-full">
      {label && <span className="mb-1 block text-sm text-zinc-700">{label}</span>}
      <div className="relative">
        <input
          {...props}
          type={actualType}
          className="w-full rounded-md border border-zinc-300 px-3 py-2 text-base outline-none focus:ring-2 focus:ring-black"
        />
        {isPassword && passwordToggle && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500"
            aria-label={show ? "Hide password" : "Show password"}
          >
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
    </label>
  );
}
