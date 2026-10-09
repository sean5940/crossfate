"use client";

import { useRef, type ReactNode } from "react";

import type { Product } from "@crossfate/narrate";

import type { FormState } from "@/app/actions";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/format";

import { CheckoutForm } from "./premium/CheckoutForm";
import { StickyBuyBar } from "./StickyBuyBar";

interface Props {
  product: Product;
  targetId: string;
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  /** 결제가 실제로 이뤄지지 않는 동안 사용자에게 밝힐 것. 없으면 빈 문자열. */
  notice: string;
  live: boolean;
  /** 리포트의 실제 일부. 서버가 리포트 카드로 그려 넘긴다. */
  preview?: ReactNode;
  /** 결제자 이름 칸의 처음 값. 결과를 만든 브라우저에서만 닉네임을 넘긴다. */
  payerName?: string;
}

/**
 * 유료 리포트 안내.
 *
 * 무료로 이미 본 것을 나란히 적는다. 무엇을 더 받는지 견줄 수 있어야
 * 사는 쪽도 사지 않는 쪽도 손해 봤다고 느끼지 않는다. 리포트의 한 부분은
 * 미리보기로 그대로 보여 준다.
 */
export function Paywall({ product, targetId, action, notice, live, preview, payerName }: Props) {
  const { locale, t: messages } = useI18n();
  const t = messages.paywall;
  // 상품 문구의 가격(priceLabel)과 천 단위 구분을 맞춘다. 서버와 브라우저가 같은 모양을 내도록 로캘을 고정한다.
  const thousands = locale === "id" || locale === "vi" ? "de-DE" : "en-US";

  const sectionRef = useRef<HTMLElement>(null);

  return (
    <>
    <section
      ref={sectionRef}
      tabIndex={-1}
      className="mt-12 scroll-mt-4 overflow-hidden rounded-3xl border-2 border-[var(--color-gold)]/70 bg-gradient-to-b from-[#262b3d] to-[var(--color-ink-soft)] shadow-[0_0_40px_rgba(216,178,106,0.18)] outline-none"
    >
      <div className="p-6">
        <p className="font-display text-xs font-bold tracking-[0.3em] text-[var(--color-gold)]">
          {product.eyebrow}
        </p>
        <h2 className="mt-2 font-display text-3xl font-bold leading-snug break-keep text-[var(--color-gold-soft)]">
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
            {t.freeAlready}
          </summary>
          <ul className="mt-2 space-y-1">
            {product.freeAlready.map((item) => (
              <li key={item} className="text-[12px] text-[var(--color-muted)]">
                {item}
              </li>
            ))}
          </ul>
        </details>

        {preview && (
          <div className="mt-6">
            <p className="text-[11px] font-semibold tracking-wider text-[var(--color-gold)]">
              {t.previewTitle}
            </p>
            <p className="mt-1 mb-3 text-[12px] leading-relaxed text-[var(--color-muted)]">
              {t.previewNote}
            </p>
            {preview}
          </div>
        )}
      </div>

      <div className="border-t border-[var(--color-line)] px-6 py-5">
        {!live && notice && (
          <p className="mb-4 rounded-xl border border-[var(--color-majority)]/30 bg-[var(--color-majority)]/10 px-4 py-3 text-[12px] leading-relaxed text-[var(--color-majority)]">
            {notice}
          </p>
        )}
        <CheckoutForm
          product={product}
          targetId={targetId}
          action={action}
          live={live}
          payerName={payerName}
        />
      </div>
    </section>
    <StickyBuyBar
      targetRef={sectionRef}
      name={product.name}
      price={fmt(t.stickyPrice, { price: product.price.toLocaleString(thousands) })}
    />
    </>
  );
}
