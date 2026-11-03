"use client";

/**
 * 결제 전 안내를 접고 펴는 컴포넌트다 (ADR-0023 6절 `CheckoutNoticeFold`).
 * 본문은 처음 서버 HTML 에 들어 있고 `hidden` 속성만 바꾼다. 상태는 `useState` 하나이며 네트워크·라우터 호출은 없다.
 * 폼 안에 놓이므로 단추는 `type="button"` 이어야 제출되지 않는다.
 */

import { useId, useState } from "react";
import type { JSX, ReactNode } from "react";

import type { CheckoutFoldMessages } from "./checkout-messages";
import { UX_KEY_ATTR, uxKeyCheckoutFold } from "./ux-key";

export interface CheckoutNoticeFoldProps {
  messages: CheckoutFoldMessages;
  children: ReactNode;
}

export function CheckoutNoticeFold({ messages, children }: CheckoutNoticeFoldProps): JSX.Element {
  const [open, setOpen] = useState(false);
  const bodyId = useId();

  return (
    <div {...{ [UX_KEY_ATTR]: uxKeyCheckoutFold("notice_fold") }} className="mt-4">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={() => setOpen((prev) => !prev)}
        {...{ [UX_KEY_ATTR]: uxKeyCheckoutFold("notice_toggle") }}
        className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border border-[var(--color-line)] bg-[var(--color-ink-soft)] px-4 py-2 text-left text-sm text-[var(--color-text)]"
      >
        <span>{open ? messages.foldClose : messages.foldOpen}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          className={`h-4 w-4 shrink-0 fill-none stroke-current stroke-2 transition-transform ${open ? "rotate-180" : ""}`}
        >
          <path d="M5 8l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div id={bodyId} hidden={!open}>
        {children}
      </div>
    </div>
  );
}
