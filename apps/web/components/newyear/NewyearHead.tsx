import Link from "next/link";

import { JagaeBand } from "@/components/newyear/JagaeBand";
import { JagaeHero } from "@/components/newyear/JagaeHero";
import { JogakHeroDay } from "@/components/newyear/JogakHeroDay";
import { KitFigure } from "@/components/newyear/KitFigure";
import { KR_BODY, KR_BRAND, KR_DISPLAY, KR_LABEL, KrIcon, KrSeal } from "@/components/newyear/kr-ui";
import { kitAlt, newyearCopy } from "@/components/newyear/newyear-copy";
import { DDI_HANJA } from "@/server/newyear/constants";
import { KIT_HEAD_ASSET } from "@/server/newyear/kit-names";
import type { NewyearLocale } from "@/server/newyear/texts";

/** 양은 지지 여덟 번째다. */
const GOAT_BRANCH = 7;

/** 화면마다 양과 그 자리의 크기가 다르다. 넓은 폭 값은 1100 부터 쓴다. */
const SIZES = {
  form: { box: 120, zone: 140, wideZone: 212, zoneClass: "h-[140px] min-[1100px]:h-[212px]", figure: "min-[1100px]:size-[192px]!" },
  result: { box: 160, zone: 176, wideZone: 264, zoneClass: "h-[176px] min-[1100px]:h-[264px]", figure: "min-[1100px]:size-[240px]!" },
  notice: { box: 120, zone: 140, wideZone: 140, zoneClass: "h-[140px]", figure: "" },
} as const;

/** 뒤로 가기와 서비스 이름이 있는 머리줄이다. 넓은 폭은 서비스 이름이 서랍에 있어 뒤로 가기만 남긴다. */
export function NewyearBar({ locale, backHref, backUxKey }: { locale: NewyearLocale; backHref: string; backUxKey: string }) {
  const copy = newyearCopy(locale);
  return (
    <div className="-mx-4 min-[1100px]:mx-0">
      <div className="flex h-14 items-center gap-1 px-1 min-[1100px]:px-0">
        <Link
          href={backHref}
          prefetch={false}
          className={`${KR_LABEL} flex min-h-11 min-w-11 items-center justify-center gap-1`}
          data-ux-key={backUxKey}
        >
          <KrIcon name="back" />
          <span className="sr-only min-[840px]:not-sr-only min-[840px]:pr-2">{copy.back}</span>
        </Link>
        <span className={`${KR_BRAND} min-[840px]:hidden`}>{copy.brand}</span>
      </div>
      <JagaeBand />
    </div>
  );
}

/**
 * 제목과 양이 있는 주인공 머리 조각이다. 밝은 판은 조각보, 어두운 판은 나전을 바탕에 깐다.
 * 바탕만 판마다 갈리고 제목과 그림은 한 벌이라 화면 읽기 도구가 두 번 읽지 않는다.
 * 양은 아래 솔기를 16 넘어 다음 조각에 걸친다.
 */
export function NewyearHead({ locale, kind }: { locale: NewyearLocale; kind: keyof typeof SIZES }) {
  const copy = newyearCopy(locale);
  const size = SIZES[kind];
  return (
    <header className="relative z-10 min-w-0 bg-(--kr-piece-hero) outline-2 outline-(--kr-seam-line)">
      <JogakHeroDay
        width={960}
        height={0}
        sidePiece={44}
        className="absolute inset-0 min-[1100px]:grid-cols-[64px_minmax(0,1fr)_64px]!"
      >
        {null}
      </JogakHeroDay>
      <div className="relative flex flex-col items-center min-[1100px]:flex-row min-[1100px]:justify-between min-[1100px]:pr-14 min-[1100px]:pl-[84px]">
        <div className="px-[52px] pt-5 text-center min-[1100px]:min-w-0 min-[1100px]:p-0 min-[1100px]:text-left">
          <h1 className={`${KR_DISPLAY} text-balance`}>{copy.title}</h1>
          <p className={`${KR_BODY} mt-1 dark:text-(--kr-text-muted)`}>{copy.subtitle}</p>
        </div>
        <div
          className={`relative flex w-full items-end justify-center min-[1100px]:w-[272px] min-[1100px]:shrink-0 ${size.zoneClass}`}
        >
          <span className="absolute inset-0 min-[1100px]:hidden">
            <JagaeHero width={354} height={size.zone} className="h-full w-full" />
          </span>
          <span className="absolute inset-0 hidden min-[1100px]:block">
            <JagaeHero width={272} height={size.wideZone} className="h-full w-full" />
          </span>
          <span className="relative -mb-4 inline-flex">
            <KitFigure
              asset={KIT_HEAD_ASSET}
              size={384}
              box={size.box}
              alt={kitAlt(locale, "head", KIT_HEAD_ASSET)}
              eager
              surface="head"
              className={`bg-transparent! ${size.figure}`}
            />
            <KrSeal hanja={DDI_HANJA[GOAT_BRANCH] ?? ""} className="absolute top-2 -right-3 min-[1100px]:right-0" />
          </span>
        </div>
      </div>
    </header>
  );
}
