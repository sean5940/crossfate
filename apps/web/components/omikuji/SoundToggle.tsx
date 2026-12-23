"use client";

/**
 * 「소리·진동 켜기」 토글 버튼이다 (ADR-0042 2.7·6절, UX-omikuji-draw-i3-01, UXDR-0033). 뽑기 판이 남은 횟수 줄 오른쪽에 둔다.
 * 이름은 늘 「소리·진동 켜기」 이고 켜짐·꺼짐은 `aria-pressed` 로 말한다. 화면에서는 색만이 아니라 아이콘 모양으로도 가른다.
 * 꼴은 조각보 판의 보조 버튼이다. 켜짐 꼴은 `aria-pressed` 변형으로만 바뀌어 켜짐·꺼짐의 클래스 문자열이 같다.
 * 테두리 굵기를 바꾸지 않아 켜고 꺼도 너비가 같다(UXDR-0036, UX-omikuji-draw-i4-01).
 * 좁은 폭에서는 버튼을 줄이지 않고 왼쪽 남은 횟수 글이 접힌다.
 */

import type { JSX } from "react";

import { KR_LABEL } from "@/components/newyear/kr-ui";

import { uxKeyE20261119I2 } from "./ux-key";

const TOGGLE =
  `${KR_LABEL} inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-[4px] border-[1.5px] border-(--kr-text) px-4 text-(--kr-text) ` +
  "aria-pressed:bg-(--kr-jjok) aria-pressed:text-(--kr-mosi) dark:aria-pressed:bg-(--kr-jagae) dark:aria-pressed:text-(--kr-ottchil)";

/** 스피커 몸통에 사선을 그은 꼴(꺼짐)과 소리 파동 두 줄을 더한 꼴(켜짐)이다. 장식이라 읽지 않는다. */
const SPEAKER = "M2.5 6h2.5l3.5-3v10l-3.5-3h-2.5z";
const ICON_PATHS = {
  off: `${SPEAKER}M1.5 1.5l13 13`,
  on: `${SPEAKER}M11 5.5a3.5 3.5 0 0 1 0 5M13 3.5a6 6 0 0 1 0 9`,
};

export function SoundToggle(props: { label: string; on: boolean; onChange(on: boolean): void }): JSX.Element {
  const { label, on, onChange } = props;
  return (
    <button data-ux-key={uxKeyE20261119I2("01", "sound_toggle")} type="button" aria-pressed={on} onClick={() => onChange(!on)} className={TOGGLE}>
      <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
        <path d={ICON_PATHS[on ? "on" : "off"]} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {label}
    </button>
  );
}
