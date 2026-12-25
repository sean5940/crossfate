import { useId, type InputHTMLAttributes, type JSX } from "react";

import { KR_BODY, KR_LABEL } from "@/components/newyear/kr-ui";

const FIELD_LOOK =
  `${KR_BODY} w-full min-w-0 rounded-[4px] border border-(--kr-text-muted) bg-(--kr-bg) px-4 text-(--kr-text) ` +
  "aria-invalid:border-2 aria-invalid:border-(--kr-somok) dark:aria-invalid:border-(--kr-hongwha) disabled:opacity-60";

/** 입력칸 한 줄의 모양이다. `select` 처럼 `Field` 로 그릴 수 없는 칸이 같은 모양을 내려고 쓴다. */
export const FIELD_CLASS = `${FIELD_LOOK} min-h-14`;

/** 칸이 여럿이라 단추까지 첫 화면에 들어야 하는 폼의 낮은 입력칸이다. 누르는 높이 48px 을 지킨다. */
export const FIELD_COMPACT_CLASS = `${FIELD_LOOK} min-h-12`;

/** 오류 글이다. 어두운 판에서는 글이 읽히게 글자를 본문 색으로 두고 테두리로만 알린다. */
export const FIELD_ERROR_CLASS = `${KR_LABEL} text-(--kr-somok) dark:text-(--kr-text)`;

/**
 * 여럿 중 하나를 고르는 칸(성별, 양력·음력)이다. 고른 칸은 면 색과 굵은 테두리로 구분한다.
 * 테두리 한 겹은 안쪽 그림자다. `border-2` 로 바꾸면 고를 때마다 칸 폭이 달라진다.
 */
export function choiceClass(selected: boolean): string {
  const base =
    `flex min-h-12 min-w-0 flex-1 cursor-pointer text-[15px] leading-[22px] items-center justify-center rounded-[4px] border px-2 py-2 ` +
    "text-center has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--kr-ottchil) " +
    "dark:has-focus-visible:outline-(--kr-jagae)";
  return selected
    ? `${base} border-(--kr-text) bg-(--kr-piece-2) font-bold text-(--kr-text) inset-ring-1 inset-ring-(--kr-text)`
    : `${base} border-(--kr-text-muted) bg-(--kr-bg) font-medium text-(--kr-text)`;
}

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
