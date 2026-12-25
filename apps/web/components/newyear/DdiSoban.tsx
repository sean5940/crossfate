/**
 * 2027년의 양이 주인 자리에 앉은 소반이다. 소가 양의 맞은편, 말이 바로 옆자리다.
 * 양과 사이가 있는 띠는 실로 잇고 이름 곁에 사이를 글로도 적는다.
 */
import type { JSX } from "react";

import { KR_BODY, KR_BRAND, KR_LABEL } from "@/components/newyear/kr-ui";
import { fillCopy, newyearCopy } from "@/components/newyear/newyear-copy";
import { SobanRing, Thread, type RingLine } from "@/components/newyear/SobanRing";
import type { NewyearLocale } from "@/i18n/newyear-locales";
import { DDI_SLUGS, ddiSlugOf } from "@/server/newyear/constants";
import { branchesOfTie, DDI_TIES, ddiStoryCopy, THREAD_TIES, type DdiTie } from "@/server/newyear/ddi-story";
import { newyearDdiPagePath } from "@/server/newyear/paths";
import { newyearTexts } from "@/server/newyear/texts";

const GOAT = DDI_SLUGS.indexOf("goat");

const SHEET_STROKE = "stroke-(--kr-saemosi) dark:stroke-(--kr-ottchil-raised)";

/** 영어 이름은 `Rat (Jwi)` 꼴이라 괄호 앞만 쓴다. */
const shortName = (name: string) => name.replace(/ \(.*\)$/, "");

export function DdiSoban({ locale }: { locale: NewyearLocale }): JSX.Element {
  const { hub, ties } = ddiStoryCopy(locale);
  const texts = newyearTexts(locale);
  const [first = GOAT, second = GOAT] = branchesOfTie("trio");
  const lines: RingLine[] = [
    ...THREAD_TIES.flatMap((tie) => branchesOfTie(tie).map((to) => ({ tie, to }))),
    // 삼합은 양과 둘만이 아니라 셋이 서로 이어진다.
    { tie: "trio", from: first, to: second },
  ];
  return (
    <SobanRing
      locale={locale}
      host={GOAT}
      label={hub.scene}
      lines={lines}
      nameOf={(branch) => shortName(texts.ddiName(branch))}
      wordOf={(branch) => {
        const tie = DDI_TIES[ddiSlugOf(branch)];
        if (tie === "none") return null;
        return branch === GOAT ? hub.host : ties[tie].word;
      }}
      hrefOf={(branch) => newyearDdiPagePath(locale, ddiSlugOf(branch))}
      uxKey="ux.newyear_ddi.02.soban"
    />
  );
}

const LEGEND: readonly DdiTie[] = [...THREAD_TIES, "none"];

/** 실의 뜻이다. 실 모양과 그 실로 이어진 띠를 함께 적는다. */
export function DdiTieLegend({ locale }: { locale: NewyearLocale }): JSX.Element {
  const { ties } = ddiStoryCopy(locale);
  const texts = newyearTexts(locale);
  const { ddiName } = newyearCopy(locale).result;
  return (
    <dl data-ux-key="ux.newyear_ddi.02.ties" className="mt-3">
      {LEGEND.map((tie) => {
        const names = branchesOfTie(tie).map((branch) => fillCopy(ddiName, { name: shortName(texts.ddiName(branch)) }));
        return (
          <div key={tie} className="grid grid-cols-[48px_minmax(0,1fr)] gap-x-3 border-t border-(--kr-seam-line) py-3">
            <svg viewBox="0 0 48 28" width={48} height={28} aria-hidden="true" focusable="false">
              {tie === "none" || tie === "self" ? null : <Thread tie={tie} table={SHEET_STROKE} d="M0 14H48" />}
            </svg>
            <dt className={KR_BRAND}>
              {names.join(" · ")}
            </dt>
            <dd className={`${KR_BODY} col-start-2`}>
              <span className={`${KR_LABEL} font-bold!`}>
                {ties[tie].word} ({ties[tie].name})
              </span>{" "}
              {ties[tie].text}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
