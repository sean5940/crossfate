/** 첫 화면의 네 체계 조각이다. 조각 전체가 그 체계의 해설 화면으로 가는 링크 하나다. */
import type { JSX } from "react";

import { KR_BODY, KR_BRAND, KR_BRAND_HALF, KR_LABEL } from "@/components/newyear/kr-ui";
import { Patch, type PatchTone } from "@/components/ui/Patch";
import { publicPath } from "@/i18n/public-path";
import type { AppLocale } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { systemGuides } from "@/lib/systemGuide";
import { homeJogakboCopy } from "./jogakbo-copy";

const KEY = "ux.home_first_screen_ac.01.system";

const SYSTEMS = [
  { slug: "saju", tone: "kr-yeonchija" },
  { slug: "western", tone: "kr-yeonjjok" },
  { slug: "numerology", tone: "kr-saemosi" },
  { slug: "thai", tone: "kr-yeonssuk" },
] as const satisfies readonly { slug: string; tone: PatchTone }[];

export function HomeSystems({ locale, moreLabel }: { locale: AppLocale; moreLabel: string }): JSX.Element {
  // 체계 이름은 해설 화면과 같은 자료에서 읽는다.
  const names = new Map(systemGuides(locale).map(({ slug, name }) => [slug, name]));
  const copy = homeJogakboCopy(locale).systems;
  // 태국어처럼 낱말 사이를 띄지 않는 이름이 「…/끝말」 로 갈리지 않게 두 줄을 고르게 나눈다.
  return (
    <ul
      data-ux-key={`${KEY}s`}
      className="mt-4 grid grid-cols-[repeat(2,minmax(0,1fr))] gap-[2px] bg-(--kr-seam-line) p-[2px]"
    >
      {SYSTEMS.map(({ slug, tone }) => {
        const name = names.get(slug) ?? slug;
        return (
          <li key={slug} className="grid min-w-0">
            <Patch tone={tone} href={publicPath(locale, `/system/${slug}`)} uxKey={`${KEY}_${slug}`} weave>
              <h3 data-ux-key={`${KEY}_${slug}_name`} className={`${locale === "ko" ? KR_BRAND : `${KR_BRAND_HALF} text-balance`} wrap-break-word`}>
                {name}
              </h3>
              <p data-ux-key={`${KEY}_${slug}_desc`} className={`${KR_BODY} mt-1`}>
                {copy[slug]}
              </p>
              <span className={`${KR_LABEL} mt-2 block ${locale === "ko" ? "" : "text-balance "}underline underline-offset-4`}>{fmt(moreLabel, { name })}</span>
            </Patch>
          </li>
        );
      })}
    </ul>
  );
}
