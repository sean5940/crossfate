import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { unlockReport } from "@/app/actions";
import { PeriodCheckoutSection } from "@/components/fortune-calendar/PeriodCheckoutSection";
import { pageContext } from "@/i18n/server";
import { defaultPayerName } from "@/lib/checkoutCustomer";
import { isOwner } from "@/lib/ownership";
import { paymentAdapter } from "@/lib/purchase";
import { getMatch, getReading } from "@/lib/store";
import { canShowPeriodCheckout } from "@/server/fortune-calendar/period-checkout";
import { getNow } from "@/server/fortune-calendar/now-source";

type Params = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { ui } = await pageContext(params);
  return { title: ui.match.metaTitle, robots: { index: false, follow: false } };
}

/** 이번 주 상세(week-deep) 결제 화면이다. 한국어가 아니거나 단계가 닫혔거나 궁합이 없으면 404 다. */
export default async function MatchCheckoutPage({ params }: Params) {
  const { locale } = await pageContext(params);
  const { id } = await params;
  if (!(await canShowPeriodCheckout({ product: "week-deep", locale, subjectId: id }))) notFound();

  const now = getNow();
  const match = await getMatch(id);
  if (!match) notFound();
  const [a, b] = await Promise.all([getReading(match.a), getReading(match.b)]);
  const ownId = (await isOwner(match.b)) ? match.b : (await isOwner(match.a)) ? match.a : null;
  const nickname = ownId === match.a ? a?.nickname : b?.nickname;

  return (
    <main className="mx-auto w-full max-w-2xl px-6 pt-14 sm:px-8 sm:pt-20">
      <PeriodCheckoutSection
        product="week-deep"
        subjectId={id}
        locale={locale}
        now={now}
        live={paymentAdapter().live}
        payerName={defaultPayerName(nickname, ownId !== null)}
        action={unlockReport}
      />
    </main>
  );
}
