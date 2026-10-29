import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { unlockReport } from "@/app/actions";
import { PeriodCheckoutSection } from "@/components/fortune-calendar/PeriodCheckoutSection";
import { pageContext } from "@/i18n/server";
import { defaultPayerName } from "@/lib/checkoutCustomer";
import { paymentAdapter } from "@/lib/purchase";
import { canShowPeriodCheckout } from "@/server/fortune-calendar/period-checkout";
import { getNow } from "@/server/fortune-calendar/now-source";
import { getGroupStore } from "@/server/groups/group-store";

type Params = { params: Promise<{ locale: string; id: string }> };

/** 남의 그룹 결제 화면이 검색에 잡히면 사고라 색인을 막는다. */
export async function generateMetadata(): Promise<Metadata> {
  return { robots: { index: false, follow: false } };
}

/**
 * 그룹 상세(group-deep) 결제 화면이다. 한국어가 아니거나 단계가 닫혔거나 그룹이 없으면 404 다.
 * 보는 사람이 멤버인지는 결제 시작이 거절하므로 여기서 따로 막지 않는다.
 */
export default async function GroupCheckoutPage({ params }: Params) {
  const { locale } = await pageContext(params);
  const { id } = await params;
  if (!(await canShowPeriodCheckout({ product: "group-deep", locale, subjectId: id }))) notFound();
  if (!(await getGroupStore().findGroup(id))) notFound();

  return (
    <main className="mx-auto w-full max-w-2xl px-6 pt-14 sm:px-8 sm:pt-20">
      <PeriodCheckoutSection
        product="group-deep"
        subjectId={id}
        locale={locale}
        now={getNow()}
        live={paymentAdapter().live}
        payerName={defaultPayerName(undefined, false)}
        action={unlockReport}
      />
    </main>
  );
}
