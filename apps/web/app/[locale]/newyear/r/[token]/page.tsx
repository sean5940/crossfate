import type { Metadata } from "next";

import { TrackOnMount } from "@/components/analytics/TrackOnMount";
import { newyearCopy } from "@/components/newyear/newyear-copy";
import { newyearKakaoKey, newyearPageLocale } from "@/components/newyear/newyear-page";
import { NewyearFrame } from "@/components/newyear/NewyearFrame";
import { NewyearResultError } from "@/components/newyear/NewyearResultError";
import { NewyearResultSheet } from "@/components/newyear/NewyearResultSheet";
import { newyearShareTitle } from "@/server/newyear/share";
import { loadNewyearReadings } from "@/server/newyear/texts";
import { buildSharedNewyearView } from "@/server/newyear/view";

type Params = Promise<{ locale: string; token: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const locale = await newyearPageLocale(params);
  await loadNewyearReadings(locale);
  const view = buildSharedNewyearView(locale, (await params).token);
  return {
    title: view === null ? newyearCopy(locale).title : newyearShareTitle(locale, view.ddi.ipchun.name),
    robots: { index: false, follow: false },
  };
}

/** 공유로 연 신년 결과 화면이다(ADR-0077 6절). 깨진 주소는 404 대신 다시 넣는 길을 보인다. 꺼진 언어만 404 다. */
export default async function NewyearSharedPage({ params }: { params: Params }) {
  const locale = await newyearPageLocale(params);
  await loadNewyearReadings(locale);
  const { token } = await params;
  const view = buildSharedNewyearView(locale, token);
  return (
    <NewyearFrame locale={locale} path={`/newyear/r/${token}`}>
      {view === null ? (
        <NewyearResultError locale={locale} />
      ) : (
        <>
          <TrackOnMount event="newyear_shared_open" params={{ lang: locale }} />
          <TrackOnMount event="newyear_content_view" params={{ surface: "result", lang: locale }} />
          <NewyearResultSheet view={view} kakaoKey={newyearKakaoKey(locale)} shared />
        </>
      )}
    </NewyearFrame>
  );
}
