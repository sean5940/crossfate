import { useId, type InputHTMLAttributes, type JSX } from "react";

import { KR_BODY, KR_LABEL } from "@/components/newyear/kr-ui";

/** 이름표와 오류 줄이 붙는 입력칸이다(ADR-0078 6절). */
export function Field({
  label,
  error,
  uxKey,
  id,
  className,
  "aria-describedby": describedBy,
  ...rest
}: { label: string; error?: string; uxKey?: string } & InputHTMLAttributes<HTMLInputElement>): JSX.Element {
  const ownId = useId();
  const inputId = id ?? ownId;
  const errorId = `${inputId}-error`;
  const invalid = Boolean(error);
  return (
    <div className="min-w-0">
      <label
        htmlFor={inputId}
        className={`${KR_LABEL} mb-1.5 block ${invalid ? "font-bold text-(--kr-somok) dark:text-(--kr-text)" : ""}`}
      >
        {label}
      </label>
      <input
        {...rest}
        id={inputId}
        data-ux-key={uxKey}
        aria-invalid={invalid || undefined}
        aria-describedby={[describedBy, invalid ? errorId : undefined].filter(Boolean).join(" ") || undefined}
        className={`${KR_BODY} min-h-14 w-full rounded-[4px] bg-(--kr-bg) px-4 text-(--kr-text) ${
          invalid ? "border-2 border-(--kr-somok) dark:border-(--kr-hongwha)" : "border border-(--kr-text-muted)"
        } ${className ?? ""}`}
      />
      {invalid ? (
        <p id={errorId} className={`${KR_LABEL} mt-1.5 text-(--kr-somok) dark:text-(--kr-text)`}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
