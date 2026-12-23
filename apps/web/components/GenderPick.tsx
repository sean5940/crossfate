"use client";

import { useActionState } from "react";

import type { Product } from "@crossfate/narrate";

import { pickGender, type FormState } from "@/app/actions";
import { useI18n } from "@/i18n/client";
import type { UiMessages } from "@/i18n/messages";

import { AREA_SPLIT_CLASS } from "./fortune-calendar/area-style";
import { GENDER_PICK_ANCHOR } from "./gender-pick-anchor";
import { LoadingScreen } from "./LoadingScreen";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_SECONDARY_BUTTON } from "./newyear/kr-ui";
import { CHECKOUT_ERROR_CLASS } from "./open-step/notice-style";
import { patchClass } from "./ui/Patch";

interface Props {
  readingId: string;
  product: Product;
  t: UiMessages["genderPick"];
  /** 무료 열기(ADR-0069 2.8)면 상품 소개와 금액 줄을 그리지 않는다. */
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

  return (
    <section
      id={GENDER_PICK_ANCHOR}
      tabIndex={-1}
      data-gender-pick
      data-ui="patch"
      className={`${patchClass("kr-saemosi")} scroll-mt-4`}
    >
      {/* 무료 열기에서는 상품 소개(무엇을 받는지)를 빼고 성별 고르기만 둔다. 위 리포트가 이미 그 내용을 펼친다. */}
      {!free && (
        <>
          <p className={`${KR_CAPTION} text-(--kr-text-muted)`}>{product.eyebrow}</p>
          <h2 className={`${KR_BRAND} mt-1 break-keep`}>{product.name}</h2>
          <p className={`${KR_BODY} mt-2`}>{product.tagline}</p>
          <ul className={`${KR_BODY} mt-4 list-disc space-y-1 pl-5`}>
            {product.includes.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </>
      )}

      <form action={formAction} className={free ? undefined : AREA_SPLIT_CLASS}>
        {/* 새 결과를 만드는 동안 눌렸는지 알 수 있게 계산 중 화면으로 가린다. */}
        {pending && <LoadingScreen variant="reading" />}

        <input type="hidden" name="readingId" value={readingId} />
        <input type="hidden" name="locale" value={locale} />

        {!free && (
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <span className={`${KR_CAPTION} text-(--kr-text-muted)`}>{messages.paywall.amount}</span>
            <span className={`${KR_BRAND} break-keep`}>{product.priceLabel}</span>
          </div>
        )}

        <h3 className={`${KR_BRAND} break-keep`}>{t.title}</h3>
        <p className={`${KR_BODY} mt-2`}>{t.lead}</p>

        {state.error && (
          <p role="alert" className={CHECKOUT_ERROR_CLASS}>
            {state.error}
          </p>
        )}

        <div className="mt-4 grid grid-cols-2 gap-2">
          {(["male", "female"] as const).map((gender) => (
            <button
              key={gender}
              type="submit"
              name="gender"
              value={gender}
              disabled={pending}
              data-ui="button-secondary"
              className={`${KR_SECONDARY_BUTTON} disabled:opacity-60`}
            >
              {messages.birthForm[gender]}
            </button>
          ))}
        </div>

        <p className={`${KR_CAPTION} mt-3 text-(--kr-text-muted)`}>{t.note}</p>
      </form>
    </section>
  );
}
