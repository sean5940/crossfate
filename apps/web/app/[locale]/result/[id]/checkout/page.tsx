import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { unlockReport } from "@/app/actions";
import { checkoutPageContent } from "@/components/checkout/checkout-page";
import { PeriodCheckoutSection } from "@/components/fortune-calendar/PeriodCheckoutSection";
import { PageFrame } from "@/components/ui/PageFrame";
import { pageContext } from "@/i18n/server";
import { defaultPayerName } from "@/lib/checkoutCustomer";
import { isOwner } from "@/lib/ownership";
import { paymentAdapter } from "@/lib/purchase";
import { getReading } from "@/lib/store";
import { canShowPeriodCheckout } from "@/server/fortune-calendar/period-checkout";
import { getNow } from "@/server/fortune-calendar/now-source";
import { checkoutRedirectPath } from "@/server/paid-sale/checkout-redirect";
import { checkoutRedirectLookup } from "@/server/paid-sale/checkout-redirect-lookup";
import { isFreeOpen } from "@/server/paid-sale/free-open";

type Params = {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { ui } = await pageContext(params);
  return { title: ui.result.metaTitle, robots: { index: false, follow: false } };
}

/**
 * 결과 결제 화면이다. 기간 상품 링크(`?product=year-deep|week-deep`)로 들어오면 올해 상세(year-deep) 결제 화면이고
 * 그 밖이면 결과 리포트(luck-deep) 결제 화면이다(impl A2). 한국어·영어 밖 언어는 결과 리포트를 팔지 않아 404 다.
 */
export default async function ResultCheckoutPage({ params, searchParams }: Params) {
  const { locale } = await pageContext(params);
  const { id } = await params;
  // 무료 열기 동안은 next.config 의 rewrite 가 이 주소를 307 라우트로 먼저 돌린다. 여기는 그 rewrite 를 거치지 않은 경우의 대비다.
  if (isFreeOpen()) redirect(await checkoutRedirectPath({ kind: "result", id, locale }, checkoutRedirectLookup()));
  const { product } = await searchParams;

  if (product !== "year-deep" && product !== "week-deep") {
    if (locale !== "ko" && locale !== "en") notFound();
    return (
      <PageFrame locale={locale} pathname={`/result/${id}/checkout`}>
        <div className="max-w-2xl pt-4">
          {await checkoutPageContent({ product: "luck-deep", id, locale, now: getNow() })}
        </div>
      </PageFrame>
    );
  }

  if (!(await canShowPeriodCheckout({ product: "year-deep", locale, subjectId: id }))) notFound();

  const now = getNow();
  const stored = await getReading(id);
  if (!stored) notFound();
  const owner = await isOwner(id);

  return (
    // 상품까지 적어야 언어 링크가 다른 상품(luck-deep) 결제로 가지 않고 첫 화면으로 간다.
    <PageFrame locale={locale} pathname={`/result/${id}/checkout?product=year-deep`}>
      <div className="max-w-2xl pt-4">
        <PeriodCheckoutSection
          product="year-deep"
          subjectId={id}
          locale={locale}
          now={now}
          live={paymentAdapter().live}
          payerName={defaultPayerName(stored.nickname, owner)}
          action={unlockReport}
        />
      </div>
    </PageFrame>
  );
}
