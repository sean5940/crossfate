import type { RefObject } from "react";

interface PayerFieldProps {
  id: string;
  inputRef: RefObject<HTMLInputElement | null>;
  label: string;
  error: string;
  invalid: boolean;
  type: "text" | "tel" | "email";
  inputMode?: "numeric" | "tel" | "email";
  autoComplete: string;
  value: string;
  onValueChange: (value: string) => void;
  onBlur: () => void;
}

/** 결제창에 넘길 구매자 정보 한 칸. name 이 없어 서버로 가지 않는다. */
export function PayerField({
  id,
  inputRef,
  label,
  error,
  invalid,
  type,
  inputMode,
  autoComplete,
  value,
  onValueChange,
  onBlur,
}: PayerFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-[13px] font-semibold">
        {label}
      </label>
      <input
        id={id}
        ref={inputRef}
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete}
        spellCheck={false}
        required
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        onBlur={onBlur}
        aria-invalid={invalid}
        aria-describedby={invalid ? `${id}-error` : undefined}
        className="mt-2 h-12 w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-ink-soft)] px-4 text-base outline-none focus:border-[var(--color-gold)]/60 aria-[invalid=true]:border-[var(--color-split)]/60"
      />
      {invalid && (
        <p id={`${id}-error`} role="alert" className="mt-2 text-[12px] text-[var(--color-split)]">
          {error}
        </p>
      )}
    </div>
  );
}
