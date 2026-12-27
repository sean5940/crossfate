/**
 * 열두 띠가 소반에 둘러앉은 그림이다. `host` 가 맨 위 주인 자리에 앉고 나머지는 지지 차례로 돌아 앉는다.
 * 어느 띠와 실로 잇고 이름 곁에 무슨 말을 적을지는 부르는 쪽이 정한다. 2027년 소반과 띠 궁합이 함께 쓴다.
 */
import type { JSX } from "react";

import { KitFigure } from "@/components/newyear/KitFigure";
import { KR_CAPTION } from "@/components/newyear/kr-ui";
import { kitAlt } from "@/components/newyear/newyear-copy";
import { Link } from "@/components/ui/Link";
import type { NewyearLocale } from "@/i18n/newyear-locales";
import { DDI_SLUGS } from "@/server/newyear/constants";
import { kitAssetOfBranch } from "@/server/newyear/kit-names";

/** 그림판의 크기와 소반의 가운데다. 화면 폭이 달라져도 이 비율로 늘고 준다. */
const W = 358;
const H = 466;
const CX = W / 2;
const CY = 238;

/** 주인에서 시계 방향으로 잰 앉은 자리다. 이름이 겹치지 않게 옆자리를 벌려 놓았다. */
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

/** 띠 궁합은 사이 말을 둘까지 적어 양옆 두 자리의 글이 상 테에 닿는다. 그 두 자리만 이만큼 바깥으로 민다. */
const SIDE_SHIFT: Readonly<Partial<Record<number, number>>> = { 3: 4, 9: -4 };

/** 주인에서 시계 방향으로 몇째 자리인지다. */
const stepOf = (host: number, branch: number): number => (branch - host + 12) % 12;

/** 십이각 소반의 꼭짓점이다. 변이 자리를 마주 보게 반 칸 돌린다. 서버와 브라우저가 같은 글자를 내도록 자릿수를 고정한다. */
function soban(rx: number, ry: number): string {
  const points = Array.from({ length: 12 }, (_, index) => {
    const angle = ((index * 30 + 15) * Math.PI) / 180;
    return `${(CX + Math.sin(angle) * rx).toFixed(1)} ${(CY - Math.cos(angle) * ry).toFixed(1)}`;
  });
  return `M${points.join("L")}Z`;
}

/** 실이 닿는 상 가장자리다. */
function edgeOf(step: number): readonly [number, number] {
  const angle = (step * 30 * Math.PI) / 180;
  return [CX + Math.sin(angle) * 104, CY - Math.cos(angle) * 117];
}

/** 실의 모양이다. 색이 안 보여도 굵기와 끊김으로 갈린다. */
const THREADS = {
  trio: { className: "stroke-(--kr-somok) dark:stroke-(--kr-jagae-pink)", width: 5 },
  pair: { className: "stroke-(--kr-somok) dark:stroke-(--kr-jagae-pink)", width: 7, double: true },
  season: { className: "stroke-(--kr-ssuk) dark:stroke-(--kr-jagae-teal)", width: 4, dash: "1 8" },
  opposite: { className: "stroke-(--kr-jjok) dark:stroke-(--kr-jagae-violet)", width: 3, dash: "14 6" },
  apart: { className: "stroke-(--kr-jjok) dark:stroke-(--kr-jagae-violet)", width: 2, dash: "4 8" },
  mend: { className: "stroke-(--kr-ink-muted) dark:stroke-(--kr-jagae)", width: 3, dash: "12 5 2 5" },
  wonjin: { className: "stroke-(--kr-jjok) dark:stroke-(--kr-jagae-violet)", width: 4, dash: "6 6" },
  slip: { className: "stroke-(--kr-ink-muted) dark:stroke-(--kr-jagae)", width: 2, dash: "2 5" },
} as const satisfies Record<string, { className: string; width: number; dash?: string; double?: boolean }>;

export type RingThread = keyof typeof THREADS;

/** `table` 은 실 뒤의 바탕색 이름이다. 겹실의 가운데를 이 색으로 가른다. */
export function Thread({ tie, d, table }: { tie: RingThread; d: string; table: string }): JSX.Element {
  const { className, width, dash, double }: { className: string; width: number; dash?: string; double?: boolean } = THREADS[tie];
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

/** 상 위의 실 한 가닥이다. `from` 을 빼면 주인에게서 나온다. */
export interface RingLine {
  tie: RingThread;
  from?: number;
  to: number;
}

/** 「이웃·거리」 처럼 사이 말이 둘이면 가운뎃점 뒤에서만 줄을 바꾼다. 태국어는 좁은 칸에서 낱말이 글자마다 끊긴다. 뒤돌아보는 정규식은 오래된 아이폰이 읽지 못해 쓰지 않는다. */
function WholeWords({ text }: { text: string }): JSX.Element {
  return (
    <>
      {(text.match(/[^\u00b7]*\u00b7|[^\u00b7]+$/g) ?? []).map((word) => (
        <span key={word} className="inline-block whitespace-nowrap">
          {word}
        </span>
      ))}
    </>
  );
}

export function SobanRing({
  locale,
  host,
  label,
  lines,
  nameOf,
  wordOf,
  hrefOf,
  uxKey,
  narrow = false,
}: {
  locale: NewyearLocale;
  host: number;
  /** 그림 전체를 읽어 주는 글이다. */
  label: string;
  /** 앞의 것부터 긋는다. */
  lines: readonly RingLine[];
  nameOf: (branch: number) => string;
  /** 이름 아래에 적는 사이다. 없으면 null 이다. */
  wordOf: (branch: number) => string | null;
  hrefOf: (branch: number) => string;
  uxKey: string;
  /** 띠 궁합처럼 넓은 화면에서도 소반이 좁은 칸에 놓이면 참이다. 인형을 줄이고 양옆 자리를 밀어 글이 인형이나 상에 닿지 않게 한다. */
  narrow?: boolean;
}): JSX.Element {
  return (
    <div className="relative mx-auto w-full max-w-[560px]" style={{ aspectRatio: `${W} / ${H}` }}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" role="img" aria-label={label}>
        <path d={soban(120, 134)} className="fill-(--kr-chija) stroke-(--kr-ottchil) dark:fill-(--kr-ottchil) dark:stroke-(--kr-jagae)" strokeWidth={2} />
        <path d={soban(108, 122)} className="fill-(--kr-yeonchija) stroke-(--kr-seam-day) dark:fill-(--kr-ottchil-raised) dark:stroke-(--kr-jagae-deep)" strokeWidth={1.5} />
        {lines.map(({ tie, from = host, to }) => (
          <Thread key={`${from}-${to}`} tie={tie} table={TABLE_STROKE} d={line(edgeOf(stepOf(host, from)), edgeOf(stepOf(host, to)))} />
        ))}
        <path d={`M${CX - 7} ${CY - 124}h14v14h-14Z`} className="fill-(--kr-somok) dark:fill-(--kr-jagae)" />
      </svg>
      <ul data-ux-key={uxKey}>
        {DDI_SLUGS.map((slug, branch) => {
          const step = stepOf(host, branch);
          const [seatX, y] = SEATS[step] ?? SEATS[0]!;
          const x = seatX + (narrow ? (SIDE_SHIFT[step] ?? 0) : 0);
          const asset = kitAssetOfBranch(branch);
          const word = wordOf(branch);
          const isHost = branch === host;
          const href = hrefOf(branch);
          const className = `${KR_CAPTION} flex flex-col items-center text-center leading-[18px]! ${isHost ? "w-24" : "w-[66px]"} min-[600px]:w-24`;
          const seat = (
            <>
              <KitFigure
                asset={asset}
                size={160}
                box={isHost ? 68 : 52}
                alt={kitAlt(locale, "grid", asset)}
                eager
                className={`rounded-full bg-transparent! dark:bg-(--kr-mosi-muted)! ${isHost ? "min-[600px]:size-[104px]!" : "max-[389px]:size-11! max-[339px]:size-9! min-[600px]:size-20!"}${narrow && !isHost ? " min-[1100px]:size-14!" : ""}`}
              />
              <span className="font-bold">{nameOf(branch)}</span>
              {word === null ? null : <span className={isHost ? "font-bold" : ""}>{narrow && locale === "th" ? <WholeWords text={word} /> : word}</span>}
            </>
          );
          return (
            <li
              key={slug}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${((x / W) * 100).toFixed(2)}%`, top: `${((y / H) * 100).toFixed(2)}%` }}
            >
              {/* 같은 쪽 안으로 뛸 때는 브라우저가 스스로 옮겨야 `:target` 테두리가 켜진다. */}
              {href.startsWith("#") ? (
                <a href={href} className={className}>
                  {seat}
                </a>
              ) : (
                <Link href={href} prefetch={false} className={className}>
                  {seat}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
