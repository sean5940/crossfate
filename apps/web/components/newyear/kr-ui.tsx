/**
 * 신년 화면 부품이 함께 쓰는 글자 단계·조각·버튼·낙관·아이콘이다(brief 「프로젝트 DESIGN.md」 한국 판).
 * 색은 `--kr-*` 변수만 쓴다. 밝은 판과 어두운 판은 변수가 가른다.
 */
import type { ReactNode } from "react";

import { SEAL_STAMP_ATTR } from "@/server/newyear/motion";

const SERIF = "font-[family-name:var(--kr-font-serif)]";
const SANS = "font-[family-name:var(--kr-font-sans)]";

export const KR_DISPLAY = `${SERIF} text-[32px] leading-[40px] font-bold`;
export const KR_HEADLINE = `${SERIF} text-[24px] leading-[32px] font-bold`;
export const KR_BRAND = `${SERIF} text-[20px] leading-[28px] font-bold`;
/** 반 줄 조각에 드는 다른 언어 이름이다. `Compatibility`·`Numerology` 처럼 긴 낱말이 좁은 휴대폰에서도 한 줄에 들게 화면 폭을 따라 줄인다. */
export const KR_BRAND_HALF = `${KR_BRAND} max-[430px]:text-[clamp(15px,4.5vw,20px)]`;
export const KR_READING = `${SERIF} text-[19px] leading-[32px] font-normal`;
export const KR_BODY = `${SANS} text-[16px] leading-[26px]`;
export const KR_LABEL = `${SANS} text-[15px] leading-[22px] font-medium`;
export const KR_CAPTION = `${SANS} text-[13px] leading-[20px]`;

/** 주 버튼이다. 한 화면에 하나만 둔다. */
export const KR_PRIMARY_BUTTON =
  `${SANS} flex min-h-14 w-full items-center justify-center gap-2 rounded-[4px] bg-(--kr-hongwha) px-5 py-3 ` +
  "text-center text-[16px] leading-[26px] font-bold text-white disabled:opacity-60";

export const KR_SECONDARY_BUTTON =
  `${SANS} flex min-h-12 w-full items-center justify-center gap-2 rounded-[4px] border-[1.5px] border-(--kr-text) ` +
  "bg-transparent px-5 py-2.5 text-center text-[15px] leading-[22px] font-medium text-(--kr-text)";

/** 조각마다 솔기 선을 두른다. 틈 2px 에서 이웃의 선이 겹쳐 한 줄로 보인다. */
const PIECE = "relative isolate min-w-0 p-5 outline-2 outline-(--kr-seam-line)";

const PIECE_TONES = {
  read: "bg-(--kr-piece-1)",
  jjok: "bg-(--kr-piece-2)",
  ssuk: "bg-(--kr-piece-3)",
  /** 채운 단추는 이 조각이나 `read` 에만 올린다. */
  chija: "bg-(--kr-piece-4)",
} as const;

export type KrPieceTone = keyof typeof PIECE_TONES;

/** 줄 친 편지지다. 줄 간격은 읽기 글자의 줄 높이 32 와 같다. 글에 `KR_LETTER` 와 함께 건다. */
export const LETTER_LINES = {
  backgroundImage: "repeating-linear-gradient(180deg,transparent 0 31px,var(--kr-letter-line) 31px 32px)",
} as const;
export const KR_LETTER = `${KR_READING} [--kr-letter-line:var(--kr-seam)] dark:[--kr-letter-line:var(--kr-ink-muted)]`;

/** 고르지 않은 모시 올이다. 읽는 조각은 글 뒤에서 거의 보이지 않게 옅게 깐다. */
export function KrWeave({ faint = false }: { faint?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 -z-10 ${
        faint ? "opacity-5 dark:opacity-[.14]" : "opacity-[.09] dark:opacity-[.22]"
      } [--kr-weave:var(--kr-seam-day)] dark:[--kr-weave:var(--kr-ink-muted)]`}
      style={{ backgroundImage: `${weave("90deg")},${weave("0deg")}` }}
    />
  );
}

function weave(angle: string): string {
  const c = "var(--kr-weave)";
  return (
    `repeating-linear-gradient(${angle},${c} 0 .5px,transparent .5px 1.9px,${c} 1.9px 2.5px,transparent 2.5px 4.2px,` +
    `${c} 4.2px 4.6px,transparent 4.6px 5.9px,${c} 5.9px 6.4px,transparent 6.4px 7.9px,${c} 7.9px 8.5px,` +
    `transparent 8.5px 9.6px,${c} 9.6px 10px,transparent 10px 12.6px,${c} 12.6px 13.7px)`
  );
}

export function KrPiece({
  tone = "read",
  className,
  children,
  as: Tag = "section",
  id,
  labelledBy,
}: {
  tone?: KrPieceTone;
  className?: string;
  children: ReactNode;
  as?: "section" | "div" | "aside";
  id?: string;
  labelledBy?: string;
}) {
  return (
    <Tag id={id} className={`${PIECE} ${PIECE_TONES[tone]} ${className ?? ""}`} aria-labelledby={labelledBy}>
      <KrWeave faint={tone === "read"} />
      {children}
    </Tag>
  );
}

/** 붉은 낙관이다. 글자는 장식이라 이름은 곁의 글이 맡는다. `stamp` 를 주면 한 번 찍힌다. */
export function KrSeal({ hanja, stamp = false, className }: { hanja: string; stamp?: boolean; className?: string }) {
  return (
    <span
      aria-hidden="true"
      {...(stamp ? { [SEAL_STAMP_ATTR]: "" } : {})}
      className={`inline-flex size-7 shrink-0 items-center justify-center rounded-[2px] bg-(--kr-hongwha) font-[family-name:var(--kr-font-seal)] text-[18px] leading-none font-bold text-white min-[1100px]:size-9 min-[1100px]:text-[23px] ${className ?? ""}`}
    >
      {hanja}
    </span>
  );
}

export type KrIconName =
  | "back"
  | "home"
  | "birth"
  | "omikuji"
  | "guide"
  | "types"
  | "warning"
  | "offline"
  | "retry"
  | "send"
  | "link"
  | "check"
  | "next"
  | "down"
  | "add"
  | "close";

/** 24 칸 선 아이콘이다. `filled` 는 고른 내비 항목에만 쓴다. */
const ICON_PATHS: Record<KrIconName, string> = {
  back: "M15 5l-7 7 7 7",
  home: "M4 11l8-7 8 7v9h-5.5v-6h-5v6H4z",
  birth: "M12 3l2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4z",
  omikuji: "M7 9h10l-1 12H8zM10 9V3M14 9V4.5",
  guide: "M4 5h6.5L12 6.5 13.5 5H20v14h-6.5L12 20.5 10.5 19H4z",
  types: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  warning: "M12 4l9 16H3zM12 10v5M12 17.2v.6",
  offline: "M4 4l16 16M2.5 9.5a14 14 0 0 1 4-2.6M10.5 5.6a14 14 0 0 1 11 3.9M6 13a9 9 0 0 1 4-2.2M15 11.3a9 9 0 0 1 3 1.7M12 18.5v.5",
  retry: "M19 12a7 7 0 1 1-2.2-5.1M19 4v4.5h-4.5",
  send: "M4 11.5L20 4l-5 16-3.5-6.5z",
  link: "M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1",
  check: "M5 12.5l4.5 4.5L19 7.5",
  next: "M9 5l7 7-7 7",
  down: "M5 9l7 7 7-7",
  add: "M12 5v14M5 12h14",
  close: "M6 6l12 12M18 6L6 18",
};

export function KrIcon({
  name,
  filled = false,
  size = 24,
  className,
}: {
  name: KrIconName;
  filled?: boolean;
  size?: 20 | 24;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      focusable="false"
      className={`shrink-0 ${className ?? ""}`}
    >
      <path d={ICON_PATHS[name]} />
    </svg>
  );
}
