import type { ReactNode } from "react";

import { JagaeBand } from "@/components/newyear/JagaeBand";
import { JagaeHero } from "@/components/newyear/JagaeHero";
import { JogakHeroDay } from "@/components/newyear/JogakHeroDay";
import { KitFigure } from "@/components/newyear/KitFigure";
import { KR_BODY, KR_BRAND, KR_DISPLAY, KR_LABEL, KrIcon, KrSeal } from "@/components/newyear/kr-ui";
import { kitAlt, newyearCopy } from "@/components/newyear/newyear-copy";
import { Link } from "@/components/ui/Link";
import { DDI_HANJA } from "@/server/newyear/constants";
import { KIT_HEAD_ASSET, type KitAsset } from "@/server/newyear/kit-names";
import type { NewyearLocale } from "@/server/newyear/texts";

/** 양은 지지 여덟 번째다. */
const GOAT_BRANCH = 7;

/** 화면마다 그림과 그 자리의 크기가 다르다. 넓은 폭 값은 1100 부터 쓴다. */
const SIZES = {
  // 입력 화면은 낮은 휴대폰에서 그림과 여백을 줄인다. 줄일 만큼은 `squeeze.ts` 의 `NEWYEAR_SQUEEZE` 가 정한다.
  form: {
    box: 120,
    zone: 140,
    wideZone: 212,
    titlePad: "pt-[calc(20px-var(--newyear-squeeze,0px)*.11)]",
    zoneClass: "h-[calc(140px-var(--newyear-squeeze,0px))] min-[1100px]:h-[212px]",
    figure: "max-[1100px]:size-[calc(120px-var(--newyear-squeeze,0px)*.6)]! min-[1100px]:size-[192px]!",
    seal: "right-[calc(-12px-var(--newyear-squeeze,0px)*.17)]",
  },
  result: { box: 160, zone: 176, wideZone: 264, titlePad: "pt-5", zoneClass: "h-[176px] min-[1100px]:h-[264px]", figure: "min-[1100px]:size-[240px]!", seal: "-right-3" },
  // `result` 와 같은 크기이고 낮은 휴대폰에서만 줄어든다. 첫 방문의 쿠키 안내 위로 다음 조각의 단추를 올린다.
  year: {
    box: 160,
    zone: 176,
    wideZone: 264,
    titlePad: "pt-[calc(20px-var(--newyear-squeeze,0px)*.11)]",
    zoneClass: "h-[calc(176px-var(--newyear-squeeze,0px))] min-[1100px]:h-[264px]",
    figure: "max-[1100px]:size-[calc(160px-var(--newyear-squeeze,0px)*.65)]! min-[1100px]:size-[240px]!",
    seal: "-right-3",
  },
  notice: { box: 120, zone: 140, wideZone: 140, titlePad: "pt-5", zoneClass: "h-[140px]", figure: "", seal: "-right-3" },
  // 연하장을 받아 연 사람이 단추 아래의 첫 풀이까지 첫 화면에서 보게 좁은 폭의 그림을 작게 둔다.
  ddi: { box: 84, zone: 96, wideZone: 212, titlePad: "pt-5", zoneClass: "h-[96px] min-[1100px]:h-[212px]", figure: "min-[1100px]:size-[192px]!", seal: "-right-8" },
} as const;

/** 넓은 폭의 그림 칸 너비다. 띠 쪽은 `(Wonsungi)` 처럼 긴 영어 이름이 제목에 들어가 칸을 좁힌다. */
const WIDE_ZONE = { width: 272, className: "min-[1100px]:w-[272px]" };
const DDI_WIDE_ZONE = { width: 220, className: "min-[1100px]:w-[220px]" };

/** 뒤로 가기와 서비스 이름이 있는 머리줄이다. 넓은 폭은 서비스 이름이 서랍에 있어 뒤로 가기만 남긴다. */
export function NewyearBar({ locale, backHref, backUxKey }: { locale: NewyearLocale; backHref: string; backUxKey: string }) {
  const copy = newyearCopy(locale);
  // 아주 좁은 폭에서는 서비스 이름이 오른쪽의 언어 고르기와 겹친다. 이름이 긴 언어는 더 일찍 숨긴다.
  const narrow = locale === "ko" || locale === "en" ? "max-[339px]:hidden" : "max-[389px]:hidden";
  return (
    <div data-print-hide="" className="-mx-4 min-[1100px]:mx-0">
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
        <span className={`${KR_BRAND} ${narrow} min-[840px]:hidden`}>{copy.brand}</span>
      </div>
      <JagaeBand />
    </div>
  );
}

/** 입력·결과 화면의 머리다. 그림은 늘 양이다. */
export function NewyearHead({ locale, kind }: { locale: NewyearLocale; kind: keyof typeof SIZES }) {
  const copy = newyearCopy(locale);
  return (
    <NewyearHeadPanel
      title={copy.title}
      subtitle={copy.subtitle}
      asset={KIT_HEAD_ASSET}
      alt={kitAlt(locale, "head", KIT_HEAD_ASSET)}
      hanja={DDI_HANJA[GOAT_BRANCH] ?? ""}
      kind={kind}
    />
  );
}

/**
 * 제목과 띠 동물이 있는 주인공 머리 조각이다. 밝은 판은 조각보, 어두운 판은 나전을 바탕에 깐다.
 * 바탕만 판마다 갈리고 제목과 그림은 한 벌이라 화면 읽기 도구가 두 번 읽지 않는다.
 * 동물은 아래 솔기를 16 넘어 다음 조각에 걸친다.
 */
export function NewyearHeadPanel({
  title,
  subtitle,
  asset,
  alt,
  hanja,
  kind,
}: {
  title: ReactNode;
  subtitle: ReactNode;
  asset: KitAsset;
  alt: string;
  hanja: string;
  kind: keyof typeof SIZES;
}) {
  const size = SIZES[kind];
  const wide = kind === "ddi" ? DDI_WIDE_ZONE : WIDE_ZONE;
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
        <div className={`px-[52px] ${size.titlePad} text-center min-[1100px]:min-w-0 min-[1100px]:p-0 min-[1100px]:text-left`}>
          <h1 className={`${KR_DISPLAY} kr-hero-title text-balance`}>{title}</h1>
          <p className={`${KR_BODY} mt-1 dark:text-(--kr-text-muted)`}>{subtitle}</p>
        </div>
        <div
          className={`relative flex w-full items-end justify-center ${wide.className} min-[1100px]:shrink-0 ${size.zoneClass}`}
        >
          <span className="absolute inset-0 min-[1100px]:hidden">
            <JagaeHero width={354} height={size.zone} className="h-full w-full" />
          </span>
          <span className="absolute inset-0 hidden min-[1100px]:block">
            <JagaeHero width={wide.width} height={size.wideZone} className="h-full w-full" />
          </span>
          <span className="relative -mb-4 inline-flex">
            <KitFigure
              asset={asset}
              size={384}
              box={size.box}
              alt={alt}
              eager
              surface="head"
              className={`bg-transparent! ${size.figure}`}
            />
            <KrSeal hanja={hanja} className={`absolute top-2 ${size.seal} min-[1100px]:right-0`} />
          </span>
        </div>
      </div>
    </header>
  );
}
