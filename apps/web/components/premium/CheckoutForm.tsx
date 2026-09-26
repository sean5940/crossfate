"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";

import type { Product } from "@crossfate/narrate";

import type { FormState } from "@/app/actions";
import { useI18n } from "@/i18n/client";
import { localePath } from "@/i18n/config";

import { LoadingScreen } from "../LoadingScreen";

interface Props {
  product: Product;
  targetId: string;
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  live: boolean;
}

/**
 * 결제 버튼과 그 앞의 확인.
 *
 * 디지털 콘텐츠의 청약철회를 막으려면 철회 제한을 알리고 시험 사용(미리보기)을
 * 제공해야 한다(전자상거래법 제17조 제6항). 안내를 버튼 앞에 두고 미리 체크하지
 * 않은 확인 칸을 체크해야 버튼이 켜진다. 서버도 한 번 더 확인한다.
 */
export function CheckoutForm({ product, targetId, action, live }: Props) {
  const { locale, t: messages } = useI18n();
  const t = messages.paywall;
  const [state, formAction, pending] = useActionState<FormState, FormData>(action, {});
  const [agreed, setAgreed] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  // 궁합은 열리면 화면 전체가 바뀌어 점수와 공유 칸이 맨 위에 온다. 스크롤이
  // 결제 칸 자리에 남으면 본문 한가운데서 시작하므로 보내는 순간 맨 위로 올린다.
  // 계산 중 화면이 덮고 있어 올라가는 모습은 보이지 않는다.
  function scrollForMatch() {
    if (product.id === "match-deep") window.scrollTo({ top: 0 });
  }

  // 열지 못하면 폼이 그대로 남는다. 오류 문구가 보이게 폼으로 돌아온다.
  useEffect(() => {
    if (state.error) formRef.current?.scrollIntoView({ block: "center" });
  }, [state]);

  return (
    <form ref={formRef} action={formAction} onSubmit={scrollForMatch}>
      {/* 여는 순간 서버가 상세 풀이를 계산한다. 버튼 글자만 바뀌면 눌렸는지
          알기 어려워 계산 중 화면을 덮는다. */}
      {pending && <LoadingScreen variant={product.id === "match-deep" ? "match" : "luck"} />}

      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="productId" value={product.id} />
      <input type="hidden" name="targetId" value={targetId} />

      <div className="flex items-baseline justify-between">
        <span className="text-[13px] text-[var(--color-muted)]">{t.amount}</span>
        <span className="font-display text-xl font-bold text-[var(--color-gold)]">
          {product.priceLabel}
        </span>
      </div>

      <p className="mt-4 text-[12px] leading-relaxed text-[var(--color-muted)]">
        {product.delivery} {t.withdrawalNote}
        <br />
        {t.minorsNote}
      </p>

      <label className="mt-3 flex cursor-pointer items-start gap-2 rounded-xl border border-[var(--color-line)] bg-[var(--color-ink-soft)] px-4 py-3 text-[13px] leading-relaxed">
        <input
          type="checkbox"
          name="consent"
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
          className="mt-1 accent-[var(--color-gold)]"
        />
        <span>{t.consent}</span>
      </label>

      {state.error && (
        <p className="mt-3 rounded-xl border border-[var(--color-split)]/40 bg-[var(--color-split)]/10 px-4 py-3 text-[13px] text-[var(--color-split)]">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending || !agreed}
        className="mt-4 flex h-14 w-full items-center justify-center rounded-full bg-[var(--color-gold)] text-lg font-semibold text-[var(--color-ink)] transition-transform active:scale-[0.98] disabled:opacity-50"
      >
        {pending ? t.pending : live ? t.payAndOpen : product.unlockLabel}
      </button>

      <p className="mt-3 flex justify-center gap-4 text-[11px]">
        <Link href={localePath(locale, "/legal/terms")} className="text-[var(--color-muted)] underline underline-offset-4">
          {t.termsLink}
        </Link>
        <Link href={localePath(locale, "/legal/refund")} className="text-[var(--color-muted)] underline underline-offset-4">
          {t.refundLink}
        </Link>
      </p>
    </form>
  );
}
