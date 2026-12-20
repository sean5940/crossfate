"use client";

import { useActionState, useRef } from "react";

import type { Product } from "@crossfate/narrate";

import { pickGender, type FormState } from "@/app/actions";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/format";
import type { UiMessages } from "@/i18n/messages";

import { GENDER_PICK_ANCHOR } from "./gender-pick-anchor";
import { LoadingScreen } from "./LoadingScreen";
import { PRODUCT_SECTION_CLASS } from "./premium/productSection";
import { StickyBuyBar } from "./StickyBuyBar";
import { buttonPrimary } from "./ui";

interface Props {
  readingId: string;
  product: Product;
  t: UiMessages["genderPick"];
  /** 무료 열기(ADR-0069 2.8)면 금액 줄과 붙박이 구매 막대를 그리지 않는다. */
  free?: boolean;
}

/**
 * 성별 없이 만든 결과에서 결제 구획 대신 보이는 성별 고르기 구획. 결과를 만든 브라우저에만 보인다.
 *
 * 상세 리포트는 성별이 있어야 계산된다. 무엇을 얼마에 받는지 먼저 보여 주고, 성별을 고르면
 * 같은 생년월일로 만든 새 결과의 결제 구획으로 보낸다. 생년월일은 다시 받지 않는다.
 */
export function GenderPick({ readingId, product, t, free = false }: Props) {
  const { locale, t: messages } = useI18n();
  const [state, formAction, pending] = useActionState<FormState, FormData>(pickGender, {});
  const sectionRef = useRef<HTMLElement>(null);
  // Paywall 과 같은 가격 표기다. 서버와 브라우저가 같은 모양을 내도록 로캘을 고정한다.
  const thousands = locale === "id" || locale === "vi" ? "de-DE" : "en-US";

  return (
    <>
      <section ref={sectionRef} id={GENDER_PICK_ANCHOR} tabIndex={-1} data-gender-pick className={PRODUCT_SECTION_CLASS}>
        {/* 무료 열기에서는 상품 소개(무엇을 받는지)를 빼고 성별 고르기만 둔다. 위 리포트가 이미 그 내용을 펼친다. */}
        {!free && <div className="p-6">
          <p className="font-display text-xs font-bold tracking-[0.08em] text-[var(--color-gold)]">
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
        </div>}

        <form action={formAction} className={`${free ? "" : "border-t border-[var(--color-line)] "}px-6 py-5`}>
          {/* 새 결과를 만드는 동안 눌렸는지 알 수 있게 계산 중 화면으로 가린다. */}
          {pending && <LoadingScreen variant="reading" />}

          <input type="hidden" name="readingId" value={readingId} />
          <input type="hidden" name="locale" value={locale} />

          {!free && (
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
              <span className="text-[13px] whitespace-nowrap text-[var(--color-muted)]">
                {messages.paywall.amount}
              </span>
              <span className="font-display text-2xl font-bold break-keep text-[var(--color-gold)] sm:text-right">
                {product.priceLabel}
              </span>
            </div>
          )}

          <h3 className={`${free ? "" : "mt-5 "}font-display text-xl font-bold break-keep text-[var(--color-gold-soft)]`}>
            {t.title}
          </h3>
          <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-muted)]">{t.lead}</p>

          {state.error && (
            <p
              role="alert"
              className="mt-4 rounded-xl border-2 border-[var(--color-split)]/70 bg-[var(--color-split)]/15 px-4 py-3.5 text-[14px] leading-relaxed font-semibold text-[var(--color-split)]"
            >
              {state.error}
            </p>
          )}

          <div className="mt-4 grid grid-cols-2 gap-3">
            {(["male", "female"] as const).map((gender) => (
              <button
                key={gender}
                type="submit"
                name="gender"
                value={gender}
                disabled={pending}
                className={buttonPrimary}
              >
                {messages.birthForm[gender]}
              </button>
            ))}
          </div>

          <p className="mt-3 text-[12px] leading-relaxed text-[var(--color-muted)]">{t.note}</p>
        </form>
      </section>
      {!free && (
        <StickyBuyBar
          targetRef={sectionRef}
          name={product.name}
          price={fmt(messages.paywall.stickyPrice, { price: product.price.toLocaleString(thousands) })}
        />
      )}
    </>
  );
}
