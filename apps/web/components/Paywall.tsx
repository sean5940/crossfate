"use client";

import { useActionState } from "react";

import type { Product } from "@crossfate/narrate";

import type { FormState } from "@/app/actions";

import { LoadingScreen } from "./LoadingScreen";

interface Props {
  product: Product;
  targetId: string;
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  /** 결제가 실제로 이뤄지지 않는 동안 사용자에게 밝힐 것. */
  notice: string;
  live: boolean;
}

/**
 * 유료 리포트 안내.
 *
 * 무료로 이미 본 것을 나란히 적는다. 무엇을 더 받는지 견줄 수 있어야
 * 사는 쪽도 사지 않는 쪽도 손해 봤다고 느끼지 않는다.
 */
export function Paywall({ product, targetId, action, notice, live }: Props) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    action,
    {},
  );

  return (
    <section className="mt-12 overflow-hidden rounded-3xl border border-[var(--color-gold)]/30 bg-gradient-to-b from-[var(--color-card)] to-[var(--color-ink-soft)]">
      {/* 여는 순간 서버가 상세 풀이를 계산한다. 버튼 글자만 바뀌면 눌렸는지
          알기 어려워 계산 중 화면을 덮는다. */}
      {pending && (
        <LoadingScreen variant={product.id === "match-deep" ? "match" : "luck"} />
      )}
      <div className="p-6">
        <p className="font-display text-[11px] tracking-[0.3em] text-[var(--color-gold)]/70">
          {product.eyebrow}
        </p>
        <h2 className="mt-2 font-display text-2xl font-bold text-[var(--color-gold-soft)]">
          {product.name}
        </h2>
        <p className="mt-2 text-[14px] leading-relaxed text-[var(--color-muted)]">
          {product.tagline}
        </p>

        <ul className="mt-5 space-y-2">
          {product.includes.map((item) => (
            <li key={item} className="flex gap-2.5 text-[14px] leading-relaxed">
              <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-[var(--color-gold)]" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        {/* 무료로 이미 본 것을 숨기지 않는다. */}
        <details className="mt-4">
          <summary className="cursor-pointer list-none text-[12px] text-[var(--color-muted)] underline underline-offset-4">
            무료로 이미 보신 것
          </summary>
          <ul className="mt-2 space-y-1">
            {product.freeAlready.map((item) => (
              <li key={item} className="text-[12px] text-[var(--color-muted)]">
                {item}
              </li>
            ))}
          </ul>
        </details>
      </div>

      <div className="border-t border-[var(--color-line)] px-6 py-5">
        {!live && (
          <p className="mb-4 rounded-xl border border-[var(--color-majority)]/30 bg-[var(--color-majority)]/10 px-4 py-3 text-[12px] leading-relaxed text-[var(--color-majority)]">
            {notice}
          </p>
        )}

        <form action={formAction}>
          <input type="hidden" name="productId" value={product.id} />
          <input type="hidden" name="targetId" value={targetId} />

          <div className="flex items-baseline justify-between">
            <span className="text-[13px] text-[var(--color-muted)]">결제 금액</span>
            <span className="font-display text-xl font-bold text-[var(--color-gold)]">
              {product.priceLabel}
            </span>
          </div>

          {state.error && (
            <p className="mt-3 rounded-xl border border-[var(--color-split)]/40 bg-[var(--color-split)]/10 px-4 py-3 text-[13px] text-[var(--color-split)]">
              {state.error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="mt-4 flex h-14 w-full items-center justify-center rounded-full bg-[var(--color-gold)] text-lg font-semibold text-[var(--color-ink)] transition-transform active:scale-[0.98] disabled:opacity-60"
          >
            {pending ? "여는 중" : live ? "결제하고 열어보기" : product.unlockLabel}
          </button>
        </form>

        <p className="mt-3 text-center text-[11px] leading-relaxed text-[var(--color-muted)]">
          {product.delivery}
          <br />
          디지털 콘텐츠 특성상 열람 후에는 청약철회가 제한됩니다.
        </p>
      </div>
    </section>
  );
}
