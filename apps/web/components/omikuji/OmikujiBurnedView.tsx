/**
 * 재 상태 보기다 (ADR-0041 2.6·6절, UX-omikuji-draw-i2-02·03). 서버·클라이언트 공용이다.
 *
 * 단계 이름 대신 「태워 보낸 뽑기」 제목, 재 그림, 안내 한 문장을 그린다. 단계 이름·시조·풀이·수묵화는 그리지 않는다.
 * 결과 화면(02)만 회차 줄과 「다시 뽑기」 주 버튼을 두고 본편 길은 `children` 으로 받는다.
 * 공유 페이지(03)의 날짜 줄과 「나도 뽑아 보기」 는 `OmikujiShared` 가 둔다.
 * 연출이 끝나면 결과 화면이 제목에 포커스를 옮기므로 제목에 `tabIndex={-1}` 을 둔다.
 */

import Link from "next/link";
import type { JSX, ReactNode } from "react";

import { buttonPrimary } from "@/components/ui";

import { uxKeyI2 } from "./ux-key";

const ASHES_SRC = "/omikuji/burn/ashes.webp";

export function OmikujiBurnedView(props: {
  screen: "02" | "03";
  copy: { burnedTitle: string; burnedArtAlt: string; burnedNote: string };
  ordinal?: string;
  redraw?: { href: string; label: string } | null;
  children?: ReactNode;
}): JSX.Element {
  const { screen, copy, ordinal, redraw, children } = props;
  const key = (element: string) => uxKeyI2(screen, element);
  const onResult = screen === "02";
  return (
    <>
      {onResult && ordinal !== undefined && <p className="text-sm text-[var(--color-muted)]">{ordinal}</p>}
      <h1 data-ux-key={key("burned_title")} tabIndex={-1} className="mt-1 break-keep font-display text-3xl font-bold">
        {copy.burnedTitle}
      </h1>
      {/* eslint-disable-next-line @next/next/no-img-element -- 정적 자산 그림이라 이미지 최적화를 쓰지 않는다 */}
      <img data-ux-key={key("burned_art")} src={ASHES_SRC} alt={copy.burnedArtAlt} className="mt-4 h-32 w-full object-contain" />
      <p data-ux-key={key("burned_note")} className="mt-4 text-base leading-relaxed">
        {copy.burnedNote}
      </p>
      {onResult && redraw && (
        <Link data-ux-key={key("redraw")} href={redraw.href} className={`${buttonPrimary} mt-6 w-full break-keep`}>
          {redraw.label}
        </Link>
      )}
      {children}
    </>
  );
}
