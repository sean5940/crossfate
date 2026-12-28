import type { Metadata } from "next";

import { submitNewyearInput } from "@/app/[locale]/newyear/actions";
import { BellEntry } from "@/components/bell/BellEntry";
import { newyearKakaoKey, newyearPageLocale } from "@/components/newyear/newyear-page";
import { NewyearFrame } from "@/components/newyear/NewyearFrame";
import { NewyearMyResult } from "@/components/newyear/NewyearMyResult";

/** 제목은 언어마다 달라 신년 레이아웃이 붙인다. */
export const metadata: Metadata = { robots: { index: false, follow: false } };

/** 내 신년 결과 화면이다(ADR-0077 6절). 켜지 않은 언어면 404 다. */
export default async function NewyearMyResultPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await newyearPageLocale(params);
  return (
    <NewyearFrame locale={locale} path="/newyear/me">
      <NewyearMyResult
        locale={locale}
        kakaoKey={newyearKakaoKey(locale)}
        submit={submitNewyearInput}
        bell={<BellEntry locale={locale} now={new Date()} />}
      />
    </NewyearFrame>
  );
}
