"use client";

import { useEffect, useRef, type ReactNode } from "react";

import type { Product } from "@crossfate/narrate";

import type { FormState } from "@/app/actions";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/format";
import { formatPriceLine, isLocaleClosedOffer, type SaleOffer } from "@/server/global-launch/sale-offer";
import { isFreeOpen } from "@/server/paid-sale/free-open";

import { CheckoutUnavailable } from "./global-launch/CheckoutUnavailable";
import { getSaleMessages } from "./global-launch/sale-messages";
import { uxKeyGL } from "./global-launch/ux-key";
import { CheckoutForm, saleLegalHref, toAppLocale, type PayFlowDeps } from "./premium/CheckoutForm";
import { PRODUCT_SECTION_CLASS } from "./premium/productSection";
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
  /** 시험용이다. `CheckoutForm` 으로 그대로 넘긴다. 운영 페이지는 넘기지 않는다. */
  initialPhase?: "idle" | "pending" | "failed";
  /** 판매 제안이다. 서버 페이지가 접속 나라로 정해 넘긴다. 없으면 이 에픽 전 결제 구획 그대로다. */
  sale?: SaleOffer;
  /** 시험용이다. `CheckoutForm` 으로 그대로 넘긴다. 운영 페이지는 넘기지 않는다. */
  payFlowDeps?: PayFlowDeps;
  /** 결제 진입 `<form>` 의 data-ux-key 다. `CheckoutForm` 으로 그대로 넘긴다. */
  entryUxKey?: string;
}

/**
 * 유료 리포트 안내.
 *
 * 무료로 이미 본 것을 나란히 적는다. 무엇을 더 받는지 견줄 수 있어야
 * 사는 쪽도 사지 않는 쪽도 손해 봤다고 느끼지 않는다. 리포트의 한 부분은
 * 미리보기로 그대로 보여 준다.
 */
export function Paywall({
  product,
  targetId,
  action,
  notice,
  live,
  preview,
  payerName,
  initialPhase,
  sale,
  payFlowDeps,
  entryUxKey,
}: Props) {
  const { locale, t: messages } = useI18n();
  const t = messages.paywall;
  // 상품 문구의 가격(priceLabel)과 천 단위 구분을 맞춘다. 서버와 브라우저가 같은 모양을 내도록 로캘을 고정한다.
  const thousands = locale === "id" || locale === "vi" ? "de-DE" : "en-US";

  const sectionRef = useRef<HTMLElement>(null);

  // 성별을 고르면 서버 액션이 새 결과의 `#paywall` 로 보낸다. 그 사이 loading.tsx 대기 화면이
  // 먼저 그려지면 Next 는 해시 대상을 못 찾은 채 스크롤을 끝내 버린다. 구획이 실제로 붙은 뒤 한 번 내린다.
  useEffect(() => {
    if (window.location.hash !== "#paywall") return;
    sectionRef.current?.scrollIntoView({ block: "start" });
    sectionRef.current?.focus({ preventScroll: true });
  }, []);

  // 무료 열기 동안은 결제 자리를 그리지 않는다(ADR-0069 2.8).
  if (isFreeOpen()) return null;

  // 판매 스위치가 꺼진 영어 화면은 결제 화면 자리를 그리지 않는다. 결제 불가 안내도 두지 않는다(ADR-0012 2절).
  if (sale !== undefined && isLocaleClosedOffer(sale)) return null;

  // 판매 불가(EU·영국 등) 접속은 결제 불가 화면만 그린다. 고정 막대·가격 줄·고지는 없다.
  if (sale?.kind === "unavailable") {
    return (
      <section ref={sectionRef} id="paywall" tabIndex={-1} className={PRODUCT_SECTION_CLASS}>
        <div className="p-6">
          <CheckoutUnavailable
            product={sale.product}
            messages={getSaleMessages(toAppLocale(locale))}
            termsHref={saleLegalHref(toAppLocale(locale), "terms")}
            refundHref={saleLegalHref(toAppLocale(locale), "refund")}
            termsLabel={t.termsLink}
            refundLabel={t.refundLink}
          />
        </div>
      </section>
    );
  }

  const stickyPrice =
    (sale ? formatPriceLine(sale, toAppLocale(locale)) : null) ?? fmt(t.stickyPrice, { price: product.price.toLocaleString(thousands) });

  return (
    <>
    <section ref={sectionRef} id="paywall" tabIndex={-1} className={PRODUCT_SECTION_CLASS}>
      <div className="p-6">
        <p className="font-display text-xs font-bold tracking-[0.08em] text-[var(--color-gold)]">
          {product.eyebrow}
        </p>
        <h2
          {...(sale ? { "data-ux-key": uxKeyGL("04", "product_name") } : {})}
          className="mt-2 font-display text-3xl font-bold leading-snug break-keep text-[var(--color-gold-soft)]">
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
          initialPhase={initialPhase}
          sale={sale}
          payFlowDeps={payFlowDeps}
          entryUxKey={entryUxKey}
        />
      </div>
    </section>
    <StickyBuyBar targetRef={sectionRef} name={product.name} price={stickyPrice} />
    </>
  );
}
