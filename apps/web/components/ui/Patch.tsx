import type { JSX, ReactNode } from "react";

import { KrWeave } from "@/components/newyear/kr-ui";

import { LinkWait } from "./LinkWait";
import { NavLink } from "./NavLink";

export type PatchTone =
  | "kr-saemosi"
  | "kr-yeonjjok"
  | "kr-yeonchija"
  | "kr-yeonssuk"
  | "kr-chija"
  | "kr-ottchil-raised"
  | "kr-jjok-night"
  | "kr-ssuk-night";

/**
 * 조각의 바탕이다. 밝은 톤은 어두운 판에서 짝이 되는 톤으로 바뀐다. 부르는 쪽은 판을 모르기 때문이다.
 * 밤 톤을 고르면 두 판에서 같은 색이고 글자는 모시 색이다.
 */
const TONE_CLASS: Readonly<Record<PatchTone, string>> = {
  "kr-saemosi": "bg-(--kr-saemosi) text-(--kr-text) dark:bg-(--kr-ottchil-raised)",
  "kr-yeonjjok": "bg-(--kr-yeonjjok) text-(--kr-text) dark:bg-(--kr-jjok-night)",
  "kr-yeonchija": "bg-(--kr-yeonchija) text-(--kr-text) dark:bg-(--kr-ottchil-raised)",
  "kr-yeonssuk": "bg-(--kr-yeonssuk) text-(--kr-text) dark:bg-(--kr-ssuk-night)",
  "kr-chija": "bg-(--kr-chija) text-(--kr-text) dark:bg-(--kr-ottchil)",
  "kr-ottchil-raised": "bg-(--kr-ottchil-raised) text-(--kr-mosi)",
  "kr-jjok-night": "bg-(--kr-jjok-night) text-(--kr-mosi)",
  "kr-ssuk-night": "bg-(--kr-ssuk-night) text-(--kr-mosi)",
};

/** 읽는 글이 얹히는 조각은 결을 더 옅게 깐다. */
const READING_TONES: ReadonlySet<PatchTone> = new Set(["kr-saemosi", "kr-ottchil-raised"]);

/**
 * 테두리 굵기는 0 이다. 색을 적어 두지 않으면 계산값이 글자 색을 따라가 조각마다 달라진다.
 * 화면 전체를 덮는 로딩 덮개를 품은 조각은 이웃 조각과 내비 위로 올린다. `isolate` 때문에 덮개의 z 값이 조각 밖에서 통하지 않는다.
 */
const PATCH_SHAPE =
  "relative isolate block min-w-0 rounded-none border-(--kr-seam-line) p-5 has-[[data-loading-cover]]:z-50";

/** 누름을 스스로 다루는 링크가 조각과 같은 모양을 내려고 쓴다. */
export function patchClass(tone: PatchTone): string {
  return `${PATCH_SHAPE} ${TONE_CLASS[tone]} focus-visible:z-10`;
}

/**
 * 조각 한 장이다(ADR-0078 6절). `href` 를 주면 조각 전체가 링크 하나다. 솔기는 `PatchGrid` 가 맡는다.
 * 첫눈에 보이는 큰 입구만 `ahead` 로 미리 받는다.
 */
export function Patch({
  tone,
  href,
  uxKey,
  weave = false,
  ahead = false,
  children,
  className,
}: {
  tone: PatchTone;
  href?: string;
  uxKey?: string;
  weave?: boolean;
  ahead?: boolean;
  children: ReactNode;
  className?: string;
}): JSX.Element {
  const look = {
    "data-ui": "patch",
    "data-ux-key": uxKey,
    className: `${PATCH_SHAPE} ${TONE_CLASS[tone]} ${className ?? ""}`,
  };
  const body = (
    <>
      {weave ? <KrWeave faint={READING_TONES.has(tone)} /> : null}
      {children}
    </>
  );
  if (href === undefined) return <div {...look}>{body}</div>;
  return (
    // 포커스 고리가 이웃 조각에 덮이지 않게 올린다.
    <NavLink href={href} ahead={ahead} {...look} className={`${look.className} focus-visible:z-10`}>
      {body}
      <LinkWait />
    </NavLink>
  );
}

const COLUMN_CLASS = {
  1: "grid-cols-1",
  2: "grid-cols-[repeat(2,minmax(0,1fr))]",
  3: "grid-cols-[repeat(3,minmax(0,1fr))]",
} as const;

/** 조각을 2px 솔기로 잇는 격자다. 묶음 바깥 가장자리에도 같은 솔기를 두른다. */
export function PatchGrid({
  columns,
  children,
  className,
}: {
  columns: 1 | 2 | 3;
  children: ReactNode;
  className?: string;
}): JSX.Element {
  return (
    <div className={`grid gap-[2px] bg-(--kr-seam-line) p-[2px] ${COLUMN_CLASS[columns]} ${className ?? ""}`}>
      {children}
    </div>
  );
}
