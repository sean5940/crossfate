/**
 * 첫 화면과 신년 화면에서 종으로 잇는 조각이다. 12월 25일부터 설날까지만 보인다(서버가 날짜를 본다).
 * 종 화면이 없는 언어이거나 철이 아니면 아무것도 그리지 않는다.
 */
import type { JSX } from "react";

import { KR_BODY, KR_BRAND } from "@/components/newyear/kr-ui";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { bellCopy } from "@/content/bell";
import { isBellLocale } from "@/i18n/bell-locales";
import type { AppLocale } from "@/i18n/config";
import { publicPath } from "@/i18n/public-path";
import { BELL_PIECES } from "@/lib/bell/pieces";
import { BELL_STEP_SIZE, bellStepSrc } from "@/lib/bell/art";
import { isBellSeason } from "@/server/bell/season";

export function BellEntry({ locale, now, className }: { locale: AppLocale; now: Date; className?: string }): JSX.Element | null {
  if (!isBellLocale(locale) || !isBellSeason(now)) return null;
  const { name, desc } = bellCopy(locale).entry;
  return (
    <PatchGrid columns={1} className={className}>
      <Patch tone="kr-ottchil-raised" href={publicPath(locale, "/bell")} uxKey="ux.bell.entry" className="overflow-hidden">
        <span className="flex items-center gap-4">
          <span className="relative block h-28 w-22 shrink-0 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element -- 이미 구워 둔 작은 그림이라 이미지 최적화를 거치지 않는다 */}
            <img
              src={bellStepSrc(BELL_PIECES)}
              alt=""
              width={BELL_STEP_SIZE.width}
              height={BELL_STEP_SIZE.height}
              loading="lazy"
              className="absolute inset-x-0 bottom-0 h-auto w-full"
            />
          </span>
          <span className="min-w-0 flex-1">
            <span className={`${KR_BRAND} block`}>{name}</span>
            <span className={`${KR_BODY} mt-1 block`}>{desc}</span>
          </span>
        </span>
      </Patch>
    </PatchGrid>
  );
}
