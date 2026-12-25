/** 소원을 고르는 자리다. 맨 위에 직접 쓰는 빈 한지가 있고 그 아래에 열두 소원을 조각보 칸으로 펼친다. 두 줄이 함께 쓴다. */
import type { JSX, ReactNode, RefObject } from "react";

import { KR_BRAND } from "@/components/newyear/kr-ui";
import { wishPaper } from "@/lib/bell/wish";

import { WishWords } from "./WishWords";
import { WishWriter, type WishDraft } from "./WishWriter";

/** 직접 쓴 소원을 보내고 있다는 표시다. 소원 번호는 1부터라 겹치지 않는다. */
export const SENDING_OWN = 0;

/** 누른 단추가 사라져도 초점이 갈 곳을 잃지 않게 옮긴다. 화면은 따로 움직이므로 여기서는 움직이지 않는다. */
export function focusSoon(target: RefObject<HTMLElement | null>): void {
  requestAnimationFrame(() => target.current?.focus({ preventScroll: true }));
}

export function WishPicker({
  title,
  wishes,
  rows,
  draft,
  sending = null,
  onPick,
  boxRef,
  titleRef,
  children,
}: {
  title: string;
  wishes: readonly string[];
  /** 종이에 적을 때 줄을 나누는 자리다. 칸에서도 이 자리에서만 줄을 바꾼다. */
  rows?: readonly (readonly string[])[];
  /** 직접 쓰는 자리 */
  draft: WishDraft;
  /** 보내고 있는 소원 번호(직접 쓴 것은 `SENDING_OWN`)다. 칸을 모두 잠그고 고른 칸만 흐리지 않게 둔다. */
  sending?: number | null;
  onPick(wish: number): void;
  boxRef: RefObject<HTMLDivElement | null>;
  titleRef: RefObject<HTMLParagraphElement | null>;
  /** 칸 아래에 적는 글 */
  children: ReactNode;
}): JSX.Element {
  return (
    <div ref={boxRef} className="mx-auto max-w-[640px] scroll-mt-4 px-5">
      <p ref={titleRef} tabIndex={-1} className={`${KR_BRAND} mb-3 text-center`}>
        {title}
      </p>
      <WishWriter draft={draft} locked={sending !== null} />
      <ul className="mt-4 grid grid-cols-[repeat(5,minmax(0,1fr))] gap-[2px] bg-(--kr-seam-line) p-[2px]">
        {wishes.map((text, i) => (
          <li key={text} className={i % 4 === 0 || i % 4 === 3 ? "col-span-3" : "col-span-2"}>
            <button
              type="button"
              disabled={sending !== null}
              onClick={() => onPick(i + 1)}
              data-ux-key="ux.bell.02.pick"
              className={`flex min-h-[92px] size-full items-end p-3 text-left font-[family-name:var(--kr-font-serif)] text-[16px] leading-[24px] font-bold text-(--kr-ottchil) focus-visible:relative focus-visible:z-10 focus-visible:outline-offset-[-4px] focus-visible:outline-(--kr-ottchil)! ${sending === i + 1 ? "" : "disabled:opacity-60"}`}
              style={{ backgroundColor: `var(--${wishPaper(i + 1)})` }}
            >
              <span className="text-balance"><WishWords text={text} row={rows?.[i]} /></span>
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-3">{children}</div>
    </div>
  );
}
