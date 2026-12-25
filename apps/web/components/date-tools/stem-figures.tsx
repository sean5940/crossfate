// 일간 열 가지의 그림이다. 천 조각을 솔기로 이은 조각보 한 장에 옛 책이 빗댄 물건을 앉힌다.
// 좌표가 모두 고정 숫자라 서버와 브라우저, 공유 그림이 같은 모양을 낸다. 색은 부르는 쪽이 넘긴다.
import type { JSX } from "react";

import type { SajuElement, StemId } from "@/content/date-tools/codes";
import type { KrColorToken } from "@/lib/design/kr-tokens";

export type FigureRole = "ground" | "ground2" | "main" | "deep" | "light";
export type FigurePaint = Readonly<Record<FigureRole | "seam", string>>;

/** 오행마다 밝은 판과 어두운 판에서 쓰는 물감이다. 어두운 판은 자개 빛이다. */
export const FIGURE_TOKENS: Readonly<Record<SajuElement, Readonly<Record<FigureRole, readonly [KrColorToken, KrColorToken]>>>> = {
  목: {
    ground: ["kr-yeonssuk", "kr-ssuk-night"],
    ground2: ["kr-yeonchija", "kr-jjok-night"],
    main: ["kr-ssuk", "kr-jagae-teal"],
    deep: ["kr-ottchil", "kr-chija-mid"],
    light: ["kr-saemosi", "kr-jagae-deep"],
  },
  화: {
    ground: ["kr-yeonchija", "kr-ottchil-raised"],
    ground2: ["kr-yeonjjok", "kr-jjok-night"],
    main: ["kr-somok", "kr-jagae-pink"],
    deep: ["kr-ottchil", "kr-chija-mid"],
    light: ["kr-chija", "kr-chija"],
  },
  토: {
    ground: ["kr-yeonjjok", "kr-jjok-night"],
    ground2: ["kr-saemosi", "kr-ottchil-raised"],
    main: ["kr-chija", "kr-chija"],
    deep: ["kr-ssuk", "kr-jagae-deep"],
    light: ["kr-yeonchija", "kr-chija-mid"],
  },
  금: {
    ground: ["kr-yeonjjok", "kr-jjok-night"],
    ground2: ["kr-yeonchija", "kr-ottchil-raised"],
    main: ["kr-ink-muted", "kr-jagae"],
    deep: ["kr-ottchil", "kr-jagae-deep"],
    light: ["kr-saemosi", "kr-jagae-violet"],
  },
  수: {
    ground: ["kr-yeonjjok", "kr-jjok-night"],
    ground2: ["kr-saemosi", "kr-ottchil-raised"],
    main: ["kr-jjok", "kr-jagae-teal"],
    deep: ["kr-jjok-night", "kr-jagae-violet"],
    light: ["kr-saemosi", "kr-jagae"],
  },
};

type Shapes = (paint: FigurePaint) => JSX.Element;

const SEAM = 2;

/** 물결 비늘 한 장이다. 겹겹이 쌓아 큰물을 만든다. */
function scale(x: number, y: number, paint: FigurePaint, odd: boolean): JSX.Element {
  return (
    <g key={`${x}-${y}`} stroke={paint.seam} strokeWidth={SEAM}>
      <circle cx={x} cy={y} r="30" fill={odd ? paint.main : paint.deep} />
      <circle cx={x} cy={y} r="20" fill={paint.ground} />
      <circle cx={x} cy={y} r="10" fill={odd ? paint.deep : paint.main} />
    </g>
  );
}

const SHAPES: Readonly<Record<StemId, Shapes>> = {
  // 곧은 줄기에 가지를 층층이 얹은 큰 나무
  gap: (p) => (
    <g stroke={p.seam} strokeWidth={SEAM} strokeLinejoin="round">
      <path d="M0 0h70v112H0z" fill={p.ground2} stroke="none" />
      <path d="M0 146h176v30H0z" fill={p.light} />
      <path d="M81 96h14v58H81z" fill={p.deep} />
      <path d="M88 84v44H26z" fill={p.main} />
      <path d="M88 84l62 44H88z" fill={p.ground2} />
      <path d="M88 84l62 44H88z" fill={p.main} fillOpacity="0.72" />
      <path d="M88 50v42H36z" fill={p.main} />
      <path d="M88 50l52 42H88z" fill={p.light} />
      <path d="M88 14v44H46z" fill={p.main} />
      <path d="M88 14l42 44H88z" fill={p.ground2} />
      <path d="M88 14l42 44H88z" fill={p.main} fillOpacity="0.72" />
    </g>
  ),
  // 휘어 오르는 덩굴과 잎
  eul: (p) => (
    <g>
      <path d="M106 0h70v176h-70z" fill={p.ground2} stroke={p.seam} strokeWidth={SEAM} />
      <path d="M40 176C40 136 128 132 128 94S52 66 60 30c4-18 26-20 32-8" fill="none" stroke={p.deep} strokeWidth="5" strokeLinecap="round" />
      <g stroke={p.seam} strokeWidth={SEAM}>
        <path d="M52 144c-26 4-38-8-40-26 22-2 36 8 40 26z" fill={p.main} />
        <path d="M96 128c2 20 18 30 38 28 0-20-14-32-38-28z" fill={p.light} />
        <path d="M128 98c12-20 28-22 42-14-8 18-24 24-42 14z" fill={p.main} />
        <path d="M104 72c0-22 12-34 32-34 2 22-10 34-32 34z" fill={p.main} />
        <path d="M76 62c-20 10-38 4-46-12 18-12 36-6 46 12z" fill={p.light} />
        <path d="M60 32c-14-8-18-18-12-28 14 4 18 14 12 28z" fill={p.main} />
      </g>
    </g>
  ),
  // 지평선 위로 다 떠오른 해
  byeong: (p) => (
    <g stroke={p.seam} strokeWidth={SEAM}>
      <path d="M0 132h176v44H0z" fill={p.ground2} />
      <path d="M0 154h176" />
      <path
        d="M88 6l9 24H79zM140 22l-8 25-13-13zM36 22l21 12-13 13zM156 74l-24 9V65zM20 74l24-9v18zM140 124l-21-11 13-13zM36 124l8-24 13 13z"
        fill={p.light}
      />
      <circle cx="88" cy="74" r="38" fill={p.main} />
      <path d="M44 143h88M60 165h56" stroke={p.main} strokeWidth="4" strokeLinecap="round" />
    </g>
  ),
  // 등잔대에 얹힌 등잔불
  jeong: (p) => (
    <g stroke={p.seam} strokeWidth={SEAM} strokeLinejoin="round">
      <path d="M0 0h176v176H0z" fill={p.ground2} />
      <circle cx="88" cy="58" r="50" fill={p.ground} />
      <circle cx="88" cy="58" r="33" fill={p.light} />
      <path d="M88 24c17 20 19 32 12 42-6 8-18 8-24 0-7-10-5-22 12-42z" fill={p.main} />
      <path d="M58 74h60c-2 14-14 20-30 20s-28-6-30-20z" fill={p.deep} />
      <path d="M83 94h10v52H83z" fill={p.deep} />
      <path d="M50 146h76v14H50z" fill={p.deep} />
    </g>
  ),
  // 앞뒤로 겹친 산
  mu: (p) => (
    <g stroke={p.seam} strokeWidth={SEAM} strokeLinejoin="round">
      <path d="M0 0h58v80H0z" fill={p.ground2} />
      <path d="M118 40l58 78v58H60z" fill={p.light} />
      <path d="M74 22L0 132v44h74z" fill={p.main} />
      <path d="M74 22l70 110v44H74z" fill={p.deep} />
      <path d="M74 22L52 55l12-4 10 10 10-8 12 6z" fill={p.ground2} />
      <path d="M0 150l54-22 58 20 64-18v46H0z" fill={p.light} />
    </g>
  ),
  // 이랑을 낸 밭에 싹이 줄지어 돋았다
  gi: (p) => (
    <g stroke={p.seam} strokeWidth={SEAM} strokeLinejoin="round">
      <path d="M0 0h176v58H0z" fill={p.ground} />
      <path d="M120 0h56v58h-56z" fill={p.ground2} />
      <path d="M0 58h48L0 116z" fill={p.main} />
      <path d="M48 58h32L34 176H0v-60z" fill={p.light} />
      <path d="M80 58h16l12 118H34z" fill={p.main} />
      <path d="M96 58h32l48 104v14h-68z" fill={p.light} />
      <path d="M128 58h48v104z" fill={p.main} />
      <g fill={p.deep}>
        <path d="M70 106c-10-2-14-8-14-16 9 0 14 6 14 16zM70 106c0-10 5-16 14-16 0 8-4 14-14 16z" />
        <path d="M58 150c-13-2-18-10-18-20 12 0 18 8 18 20zM58 150c0-12 6-20 18-20 0 10-5 18-18 20z" />
        <path d="M112 106c-10-2-14-8-14-16 9 0 14 6 14 16zM112 106c0-10 5-16 14-16 0 8-4 14-14 16z" />
        <path d="M130 150c-13-2-18-10-18-20 12 0 18 8 18 20zM130 150c0-12 6-20 18-20 0 10-5 18-18 20z" />
      </g>
    </g>
  ),
  // 무쇠 가마솥
  gyeong: (p) => (
    <g stroke={p.seam} strokeWidth={SEAM} strokeLinejoin="round">
      <path d="M0 0h88v84H0z" fill={p.ground2} />
      <path d="M0 140h176v36H0z" fill={p.ground2} />
      <path d="M80 34h16v14H80z" fill={p.deep} />
      <path d="M34 78c4-22 26-32 54-32s50 10 54 32z" fill={p.main} />
      <path d="M12 78h152v14H12z" fill={p.deep} />
      <path d="M24 92h128c0 34-24 56-64 56s-64-22-64-56z" fill={p.main} />
      <path d="M42 102c2 18 12 30 28 34" fill="none" stroke={p.light} strokeWidth="5" strokeLinecap="round" />
      <path d="M46 138l-8 24h12l10-18zM130 138l8 24h-12l-10-18z" fill={p.deep} />
    </g>
  ),
  // 옥 고리와 구슬을 꿴 노리개
  sin: (p) => (
    <g stroke={p.seam} strokeWidth={SEAM}>
      <path d="M88 0h88v96H88z" fill={p.ground2} />
      <path d="M88 0v20" stroke={p.deep} strokeWidth="5" />
      <circle cx="88" cy="56" r="37" fill={p.light} />
      <circle cx="88" cy="56" r="16" fill={p.ground} />
      <path d="M62 40a31 31 0 0 1 20-14" fill="none" stroke={p.deep} strokeWidth="3" strokeLinecap="round" />
      <circle cx="88" cy="106" r="14" fill={p.main} />
      <circle cx="58" cy="112" r="9" fill={p.light} />
      <circle cx="118" cy="112" r="9" fill={p.light} />
      <path d="M80 120h16l8 46H72z" fill={p.deep} />
      <path d="M80 134l-3 32M88 134v32M96 134l3 32" stroke={p.ground} />
    </g>
  ),
  // 겹겹이 밀려오는 물결
  im: (p) => (
    <g>
      <path d="M0 0h176v70H0z" fill={p.ground2} stroke={p.seam} strokeWidth={SEAM} />
      <path d="M104 0h72v70h-72z" fill={p.ground} stroke={p.seam} strokeWidth={SEAM} />
      {[0, 1, 2, 3, 4].flatMap((row) =>
        Array.from({ length: row % 2 === 0 ? 4 : 3 }, (_, at) =>
          scale((row % 2 === 0 ? -2 : 28) + at * 60, 86 + row * 24, p, (row + at) % 2 === 0),
        ),
      )}
    </g>
  ),
  // 빗줄기와 잎끝에 맺힌 이슬
  gye: (p) => (
    <g>
      <path d="M0 0h60v104H0z" fill={p.ground2} stroke={p.seam} strokeWidth={SEAM} />
      <path d="M116 0h60v104h-60z" fill={p.ground2} stroke={p.seam} strokeWidth={SEAM} />
      <path
        d="M24 14v30M52 40v26M82 10v34M112 34v24M144 12v32M30 72v18M160 62v22"
        stroke={p.main}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <g stroke={p.seam} strokeWidth={SEAM}>
        <path d="M6 150c44-44 112-46 164-8-44 36-118 40-164 8z" fill={p.main} />
        <path d="M6 150c52-10 110-12 164-8" fill="none" />
        <path d="M88 62c18 24 26 36 26 50 0 15-11 25-26 25s-26-10-26-25c0-14 8-26 26-50z" fill={p.light} />
      </g>
      <path d="M74 112c0 8 4 13 11 14" fill="none" stroke={p.deep} strokeWidth="4" strokeLinecap="round" />
    </g>
  ),
};

/** 그림의 속이다. 공유 그림은 이것을 색 값과 함께 바로 부른다. */
export function stemFigureShapes(id: StemId, paint: FigurePaint): JSX.Element {
  return (
    <>
      <rect width="176" height="176" fill={paint.ground} />
      {SHAPES[id](paint)}
    </>
  );
}

const ROLES: readonly FigureRole[] = ["ground", "ground2", "main", "deep", "light"];

/** 화면에 놓는 그림이다. 뜻은 곁의 글이 다 전하므로 읽어 주지 않는다. */
export function StemFigure({ id, element, className }: { id: StemId; element: SajuElement; className?: string }): JSX.Element {
  const tokens = FIGURE_TOKENS[element];
  const variables = Object.fromEntries(
    ROLES.flatMap((role) => [
      [`--day-${role}`, `var(--${tokens[role][0]})`],
      [`--night-${role}`, `var(--${tokens[role][1]})`],
    ]),
  );
  return (
    <svg
      viewBox="0 0 176 176"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
      style={variables}
      className={
        "[--fig-deep:var(--day-deep)] [--fig-ground2:var(--day-ground2)] [--fig-ground:var(--day-ground)] " +
        "[--fig-light:var(--day-light)] [--fig-main:var(--day-main)] " +
        "dark:[--fig-deep:var(--night-deep)] dark:[--fig-ground2:var(--night-ground2)] dark:[--fig-ground:var(--night-ground)] " +
        `dark:[--fig-light:var(--night-light)] dark:[--fig-main:var(--night-main)] ${className ?? ""}`
      }
    >
      {stemFigureShapes(id, {
        ground: "var(--fig-ground)",
        ground2: "var(--fig-ground2)",
        main: "var(--fig-main)",
        deep: "var(--fig-deep)",
        light: "var(--fig-light)",
        seam: "var(--kr-seam-line)",
      })}
    </svg>
  );
}
