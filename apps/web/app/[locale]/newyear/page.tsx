import type { Metadata } from "next";

import { submitNewyearInput } from "@/app/[locale]/newyear/actions";
import { newyearPageLocale } from "@/components/newyear/newyear-page";
import { NewyearForm } from "@/components/newyear/NewyearForm";
import { NewyearFrame } from "@/components/newyear/NewyearFrame";

/** 제목은 언어마다 달라 신년 레이아웃이 붙인다. */
export const metadata: Metadata = { robots: { index: false, follow: true } };

/** 신년 입력 화면이다(ADR-0077 6절). 켜지 않은 언어면 404 다. */
export default async function NewyearInputPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await newyearPageLocale(params);
  return (
    <NewyearFrame locale={locale}>
      <NewyearForm locale={locale} submit={submitNewyearInput} />
    </NewyearFrame>
  );
}
