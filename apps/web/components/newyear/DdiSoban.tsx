/**
 * 열두 띠가 소반에 둘러앉은 그림이다. 2027년의 양이 맨 위 주인 자리에 앉고 나머지는 지지 차례로 돌아 앉는다.
 * 그래서 소가 양의 맞은편, 말이 바로 옆자리다. 양과 사이가 있는 띠는 실로 잇고 이름 곁에 사이를 글로도 적는다.
 */
import Link from "next/link";
import type { JSX } from "react";

import { KitFigure } from "@/components/newyear/KitFigure";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";
import { fillCopy, kitAlt, newyearCopy } from "@/components/newyear/newyear-copy";
import type { NewyearLocale } from "@/i18n/newyear-locales";
import { DDI_SLUGS } from "@/server/newyear/constants";
import { branchesOfTie, DDI_TIES, ddiStoryCopy, THREAD_TIES, type DdiTie, type ThreadTie } from "@/server/newyear/ddi-story";
import { kitAssetOfBranch } from "@/server/newyear/kit-names";
import { newyearDdiPagePath } from "@/server/newyear/paths";
import { newyearTexts } from "@/server/newyear/texts";

const GOAT = DDI_SLUGS.indexOf("goat");

/** 그림판의 크기와 소반의 가운데다. 화면 폭이 달라져도 이 비율로 늘고 준다. */
const W = 358;
const H = 466;
const CX = W / 2;
const CY = 238;

/** 양에서 시계 방향으로 잰 앉은 자리다. 이름이 겹치지 않게 옆자리를 벌려 놓았다. */
const SEATS: readonly (readonly [x: number, y: number])[] = [
  [CX, 50],
  [262, 70],
  [322, 146],
  [325, 236],
  [322, 326],
  [257, 398],
  [CX, 420],
  [101, 398],
  [36, 326],
  [33, 236],
  [36, 146],
  [96, 70],
];

const seatOf = (branch: number) => SEATS[(branch - GOAT + 12) % 12] ?? SEATS[0]!;

/** 십이각 소반의 꼭짓점이다. 변이 자리를 마주 보게 반 칸 돌린다. 서버와 브라우저가 같은 글자를 내도록 자릿수를 고정한다. */
function soban(rx: number, ry: number): string {
  const points = Array.from({ length: 12 }, (_, index) => {
    const angle = ((index * 30 + 15) * Math.PI) / 180;
    return `${(CX + Math.sin(angle) * rx).toFixed(1)} ${(CY - Math.cos(angle) * ry).toFixed(1)}`;
  });
  return `M${points.join("L")}Z`;
}

/** 실이 닿는 상 가장자리다. */
function edgeOf(branch: number): readonly [number, number] {
  const angle = (((branch - GOAT + 12) % 12) * 30 * Math.PI) / 180;
  return [CX + Math.sin(angle) * 104, CY - Math.cos(angle) * 117];
}

/** 실의 모양이다. 색이 안 보여도 굵기와 끊김으로 갈린다. */
const THREADS: Readonly<Record<ThreadTie, { className: string; width: number; dash?: string; double?: boolean }>> = {
  trio: { className: "stroke-(--kr-somok) dark:stroke-(--kr-jagae-pink)", width: 5 },
  pair: { className: "stroke-(--kr-somok) dark:stroke-(--kr-jagae-pink)", width: 7, double: true },
  season: { className: "stroke-(--kr-ssuk) dark:stroke-(--kr-jagae-teal)", width: 4, dash: "1 8" },
  opposite: { className: "stroke-(--kr-jjok) dark:stroke-(--kr-jagae-violet)", width: 3, dash: "14 6" },
  apart: { className: "stroke-(--kr-jjok) dark:stroke-(--kr-jagae-violet)", width: 2, dash: "4 8" },
  mend: { className: "stroke-(--kr-ink-muted) dark:stroke-(--kr-jagae)", width: 3, dash: "12 5 2 5" },
};

function Thread({ tie, d, table }: { tie: ThreadTie; d: string; table: string }): JSX.Element {
  const { className, width, dash, double } = THREADS[tie];
  return (
    <>
      <path d={d} fill="none" className={className} strokeWidth={width} strokeDasharray={dash} strokeLinecap={tie === "season" ? "round" : "butt"} />
      {/* 겹실은 굵은 실 가운데를 바탕색으로 갈라 두 가닥으로 보인다. */}
      {double ? <path d={d} fill="none" className={table} strokeWidth={2.5} /> : null}
    </>
  );
}

const line = (from: readonly [number, number], to: readonly [number, number]) =>
  `M${from.map((v) => v.toFixed(1)).join(" ")}L${to.map((v) => v.toFixed(1)).join(" ")}`;

const TABLE_STROKE = "stroke-(--kr-yeonchija) dark:stroke-(--kr-ottchil-raised)";
const SHEET_STROKE = "stroke-(--kr-saemosi) dark:stroke-(--kr-ottchil-raised)";

/** 영어 이름은 `Rat (Jwi)` 꼴이라 괄호 앞만 쓴다. */
const shortName = (name: string) => name.replace(/ \(.*\)$/, "");

export function DdiSoban({ locale }: { locale: NewyearLocale }): JSX.Element {
  const { hub, ties } = ddiStoryCopy(locale);
  const texts = newyearTexts(locale);
  const trio = branchesOfTie("trio");
  return (
    <div className="relative mx-auto w-full max-w-[560px]" style={{ aspectRatio: `${W} / ${H}` }}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" role="img" aria-label={hub.scene}>
        <path d={soban(120, 134)} className="fill-(--kr-chija) stroke-(--kr-ottchil) dark:fill-(--kr-ottchil) dark:stroke-(--kr-jagae)" strokeWidth={2} />
        <path d={soban(108, 122)} className="fill-(--kr-yeonchija) stroke-(--kr-seam-day) dark:fill-(--kr-ottchil-raised) dark:stroke-(--kr-jagae-deep)" strokeWidth={1.5} />
        {THREAD_TIES.flatMap((tie) =>
          branchesOfTie(tie).map((branch) => (
            <Thread key={branch} tie={tie} table={TABLE_STROKE} d={line(edgeOf(GOAT), edgeOf(branch))} />
          )),
        )}
        {/* 삼합은 양과 둘만이 아니라 셋이 서로 이어진다. */}
        <Thread tie="trio" table={TABLE_STROKE} d={line(edgeOf(trio[0] ?? GOAT), edgeOf(trio[1] ?? GOAT))} />
        <path d={`M${CX - 7} ${CY - 124}h14v14h-14Z`} className="fill-(--kr-somok) dark:fill-(--kr-jagae)" />
      </svg>
      <ul data-ux-key="ux.newyear_ddi.02.soban">
        {DDI_SLUGS.map((slug, branch) => {
          const [x, y] = seatOf(branch);
          const asset = kitAssetOfBranch(branch);
          const tie = DDI_TIES[slug];
          const host = branch === GOAT;
          return (
            <li
              key={slug}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${((x / W) * 100).toFixed(2)}%`, top: `${((y / H) * 100).toFixed(2)}%` }}
            >
              <Link href={newyearDdiPagePath(locale, slug)} prefetch={false} className={`${KR_CAPTION} flex flex-col items-center text-center leading-[18px]! ${host ? "w-24" : "w-[66px]"} min-[600px]:w-24`}>
                <KitFigure
                  asset={asset}
                  size={160}
                  box={host ? 68 : 52}
                  alt={kitAlt(locale, "grid", asset)}
                  eager
                  className={`rounded-full bg-transparent! dark:bg-(--kr-mosi-muted)! ${host ? "min-[600px]:size-[104px]!" : "max-[389px]:size-11! max-[339px]:size-9! min-[600px]:size-20!"}`}
                />
                <span className="font-bold">{shortName(texts.ddiName(branch))}</span>
                {tie === "none" ? null : <span className={host ? "font-bold" : ""}>{host ? hub.host : ties[tie].word}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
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
