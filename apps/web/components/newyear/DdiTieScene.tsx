/** 그 띠와 2027년의 양이 어떤 사이인지 앉은 자리로 보이는 그림이다. 뜻은 곁의 글이 말한다. */
import type { JSX } from "react";

import { KitFigure } from "@/components/newyear/KitFigure";
import { kitAlt } from "@/components/newyear/newyear-copy";
import type { NewyearLocale } from "@/i18n/newyear-locales";
import { DDI_SLUGS, ddiSlugOf } from "@/server/newyear/constants";
import { branchesOfTie, DDI_TIES, type DdiTie } from "@/server/newyear/ddi-story";
import { kitAssetOfBranch } from "@/server/newyear/kit-names";

const GOAT = DDI_SLUGS.indexOf("goat");

/** 인형은 모두 왼쪽을 본다. `turn` 이면 오른쪽을 보게 뒤집는다. `left` 는 가운데의 가로 자리(%), `bottom` 은 px 다. */
interface Seat {
  branch: number;
  left: number;
  bottom: number;
  box: number;
  turn?: boolean;
}

/** 판 하나는 가로 320 에 맞춰 놓는다. 넓어져도 자리의 비율이 같다. */
function seatsOf(branch: number, tie: DdiTie): readonly Seat[] {
  switch (tie) {
    case "trio": {
      const other = branchesOfTie("trio").find((one) => one !== branch) ?? branch;
      return [
        { branch: GOAT, left: 50, bottom: 62, box: 96 },
        { branch, left: 21, bottom: 14, box: 104, turn: true },
        { branch: other, left: 79, bottom: 14, box: 104 },
      ];
    }
    case "pair":
      return [
        { branch, left: 37, bottom: 20, box: 120 },
        { branch: GOAT, left: 65, bottom: 20, box: 120 },
      ];
    case "season":
      return [
        { branch, left: 19, bottom: 20, box: 100 },
        { branch: DDI_SLUGS.indexOf("horse"), left: 50, bottom: 20, box: 100 },
        { branch: GOAT, left: 81, bottom: 20, box: 100 },
      ];
    case "opposite":
      return [
        { branch, left: 20, bottom: 20, box: 116, turn: true },
        { branch: GOAT, left: 80, bottom: 20, box: 116 },
      ];
    case "apart":
      return [
        { branch, left: 24, bottom: 20, box: 116 },
        { branch: GOAT, left: 76, bottom: 20, box: 116, turn: true },
      ];
    case "mend":
      return [
        { branch, left: 21, bottom: 20, box: 112, turn: true },
        { branch: GOAT, left: 79, bottom: 20, box: 112 },
      ];
    case "self":
      return [
        { branch: GOAT, left: 27, bottom: 20, box: 116, turn: true },
        { branch: GOAT, left: 73, bottom: 20, box: 116 },
      ];
    case "none":
      return [
        { branch, left: 20, bottom: 14, box: 116 },
        { branch: GOAT, left: 80, bottom: 44, box: 92 },
      ];
  }
}

const LINE = "stroke-(--kr-ottchil)";

/** 인형 사이에 놓이는 물건이다. 상·울타리·거울 테·길섶이 사이를 말한다. */
function Prop({ tie }: { tie: DdiTie }): JSX.Element | null {
  switch (tie) {
    case "trio":
    case "opposite":
      // 다리 달린 둥근 소반이다. 셋이 둘러앉을 때는 앞으로 나온다.
      return (
        <g transform={tie === "trio" ? "translate(160 142)" : "translate(160 130)"} className={LINE} strokeWidth={2}>
          <path d="M-30 6L-36 30M30 6L36 30M-10 9L-11 32M10 9L11 32" fill="none" strokeWidth={4} strokeLinecap="square" />
          <ellipse rx={44} ry={13} className="fill-(--kr-chija)" />
          <ellipse rx={34} ry={8} className="fill-(--kr-chija-mid)" strokeWidth={1} />
          <ellipse cx={-13} cy={-2} rx={9} ry={4} className="fill-(--kr-saemosi)" strokeWidth={1} />
          <ellipse cx={13} cy={-2} rx={9} ry={4} className="fill-(--kr-saemosi)" strokeWidth={1} />
          {tie === "trio" ? <ellipse cy={3} rx={9} ry={4} className="fill-(--kr-saemosi)" strokeWidth={1} /> : null}
        </g>
      );
    case "pair":
      // 둘이 함께 앉은 긴 방석이다.
      return <path d="M56 118H264L292 168H28Z" className={`fill-(--kr-yeonssuk) ${LINE}`} strokeWidth={2} />;
    case "season":
      // 세 달이 이어 붙은 자리다.
      return (
        <g className={LINE} strokeWidth={2}>
          <path d="M22 118H112L108 168H6Z" className="fill-(--kr-yeonssuk)" />
          <path d="M112 118H208L212 168H108Z" className="fill-(--kr-chija)" />
          <path d="M208 118H298L314 168H212Z" className="fill-(--kr-yeonssuk)" />
        </g>
      );
    case "mend":
      // 고쳐 엮는 울타리다. 가운데 살 하나를 새로 댔다.
      return (
        <g className={LINE} strokeWidth={2}>
          <path d="M126 118H194V128H126ZM126 144H194V154H126Z" className="fill-(--kr-chija-mid)" />
          <path d="M132 104H142V172H132ZM178 104H188V172H178Z" className="fill-(--kr-chija-mid)" />
          <path d="M154 96H166V172H154Z" className="fill-(--kr-hongwha)" />
        </g>
      );
    case "self":
      // 오른쪽 양은 거울에 비친 모습이다.
      return (
        <g className={LINE} strokeWidth={2}>
          <path d="M160 14H308V178H160Z" className="fill-(--kr-chija)" />
          <path d="M170 24H298V168H170Z" className="fill-(--kr-saemosi)" />
        </g>
      );
    case "none":
      // 저마다 가는 길이다.
      return (
        <path
          d="M0 176C70 168 120 176 160 160S250 134 320 140"
          fill="none"
          className={LINE}
          strokeWidth={2}
          strokeDasharray="2 7"
          strokeLinecap="square"
        />
      );
    case "apart":
      return null;
  }
}

/** 바닥 두 쪽의 색이다. 쥐는 밤, 양은 낮이라 서먹한 사이만 바닥이 갈린다. */
function Ground({ tie }: { tie: DdiTie }): JSX.Element {
  return (
    <>
      <path d="M0 0H320V188H0Z" className="fill-(--kr-yeonchija) dark:fill-(--kr-mosi-muted)" />
      {tie === "apart" ? <path d="M0 0H160V188H0Z" className="fill-(--kr-yeonjjok)" /> : null}
      <path d={tie === "apart" ? "M160 0V188" : "M0 188H320"} fill="none" className="stroke-(--kr-seam-day)" strokeWidth={2} />
    </>
  );
}

export function DdiTieScene({ locale, branch, className = "" }: { locale: NewyearLocale; branch: number; className?: string }): JSX.Element {
  const tie = DDI_TIES[ddiSlugOf(branch)];
  // 상과 울타리는 인형 앞에 놓이고 방석과 길은 인형 밑에 깔린다.
  const front = tie === "trio" || tie === "opposite";
  const layer = "absolute inset-0 h-full w-full";
  return (
    <div data-tie={tie} className={`relative aspect-[320/188] w-full overflow-hidden outline-2 outline-(--kr-seam-line) ${className}`}>
      <svg viewBox="0 0 320 188" className={layer} aria-hidden="true" focusable="false">
        <Ground tie={tie} />
        {front ? null : <Prop tie={tie} />}
      </svg>
      {seatsOf(branch, tie).map((seat, index) => {
        const asset = kitAssetOfBranch(seat.branch);
        return (
          <span
            key={`${seat.branch}-${index}`}
            className="absolute -translate-x-1/2"
            style={{ left: `${seat.left}%`, bottom: `${((seat.bottom / 188) * 100).toFixed(2)}%`, width: `${((seat.box / 320) * 100).toFixed(2)}%` }}
          >
            <KitFigure
              asset={asset}
              size={384}
              box={seat.box}
              alt={kitAlt(locale, "ddi", asset)}
              className={`h-auto! w-full! bg-transparent! ${seat.turn ? "-scale-x-100" : ""}`}
            />
          </span>
        );
      })}
      {front ? (
        <svg viewBox="0 0 320 188" className={`${layer} pointer-events-none`} aria-hidden="true" focusable="false">
          <Prop tie={tie} />
        </svg>
      ) : null}
    </div>
  );
}
