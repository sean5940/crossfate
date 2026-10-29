import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { unlockReport } from "@/app/actions";
import { PeriodCheckoutSection } from "@/components/fortune-calendar/PeriodCheckoutSection";
import { pageContext } from "@/i18n/server";
import { defaultPayerName } from "@/lib/checkoutCustomer";
import { isOwner } from "@/lib/ownership";
import { paymentAdapter } from "@/lib/purchase";
import { getReading } from "@/lib/store";
import { canShowPeriodCheckout } from "@/server/fortune-calendar/period-checkout";
import { getNow } from "@/server/fortune-calendar/now-source";

type Params = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { ui } = await pageContext(params);
  return { title: ui.result.metaTitle, robots: { index: false, follow: false } };
}

/** 올해 상세(year-deep) 결제 화면이다. 한국어가 아니거나 단계가 닫혔거나 결과가 없으면 404 다. */
export default async function ResultCheckoutPage({ params }: Params) {
  const { locale } = await pageContext(params);
  const { id } = await params;
  if (!(await canShowPeriodCheckout({ product: "year-deep", locale, subjectId: id }))) notFound();

  const now = getNow();
  const stored = await getReading(id);
  if (!stored) notFound();
  const owner = await isOwner(id);

  return (
    <main className="mx-auto w-full max-w-2xl px-6 pt-14 sm:px-8 sm:pt-20">
      <PeriodCheckoutSection
        product="year-deep"
        subjectId={id}
        locale={locale}
        now={now}
        live={paymentAdapter().live}
        payerName={defaultPayerName(stored.nickname, owner)}
        action={unlockReport}
      />
    </main>
  );
}
