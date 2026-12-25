/**
 * 소원을 직접 적는 자리다. 고르기 칸의 맨 위에 빈 한지 한 장으로 놓이고 누르면 그 자리에서 적는 칸으로 바뀐다.
 * 쓴 글은 부르는 쪽의 상태에만 둔다. 요청·주소·분석 이벤트에 싣지 않는다. 브라우저의 맞춤법 검사가 글을 밖으로 보내지 않게 꺼 둔다.
 */
import { useEffect, useId, useRef, useState, type JSX, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";

import { KR_BRAND, KR_CAPTION, KR_LABEL, KR_PRIMARY_BUTTON } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import type { BellWriteCopy } from "@/content/bell";
import { fillBell } from "@/lib/bell/fill";
import { OWN_WISH_UNITS, tidyOwnWish, visibleLetters } from "@/lib/bell/own-wish";

/** 칸을 열고 닫을 때와 거는 자리를 두 줄이 함께 쓴다. */
export interface WishDraft {
  copy: BellWriteCopy;
  /** 쓴 글이 어디에 남는지 적은 글이다. 줄마다 다르다. */
  note: string;
  limit: number;
  text: string;
  onText(text: string): void;
  onHang(own: string): void;
}

export function WishWriter({ draft, locked }: { draft: WishDraft; /** 보내고 답을 기다린다. */ locked: boolean }): JSX.Element {
  const { copy, note, limit, text, onText, onHang } = draft;
  const id = useId();
  /** 걸지 못하고 돌아온 글이 있으면 펼친 채로 시작한다. */
  const [writing, setWriting] = useState(text !== "");
  const boxRef = useRef<HTMLDivElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const hangRef = useRef<HTMLButtonElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);

  const own = tidyOwnWish(text);
  const left = limit - visibleLetters(own).length;
  const ready = own !== "" && left >= 0 && !locked;

  /** 휴대폰 자판이 올라와 거는 단추를 가리면 적는 칸을 화면 위로 올린다. */
  useEffect(() => {
    const view = window.visualViewport;
    if (!writing || !view) return;
    const lift = () => {
      const bottom = actionsRef.current?.getBoundingClientRect().bottom ?? 0;
      if (document.activeElement === areaRef.current && bottom > view.offsetTop + view.height) boxRef.current?.scrollIntoView({ block: "start" });
    };
    view.addEventListener("resize", lift);
    return () => view.removeEventListener("resize", lift);
  }, [writing]);

  const open = () => {
    // 누른 그 순간에 초점을 옮겨야 아이폰이 자판을 올린다.
    flushSync(() => setWriting(true));
    areaRef.current?.focus({ preventScroll: true });
    boxRef.current?.scrollIntoView({ block: "start" });
  };
  const close = () => {
    flushSync(() => setWriting(false));
    openRef.current?.focus({ preventScroll: true });
  };
  /** Enter 로는 걸지 않는다. 하루 한 장이라 되돌릴 수 없다. 자판을 내리고 거는 단추로 간다. 한글을 조합하는 동안의 Enter 는 그대로 둔다. */
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== "Enter" || event.nativeEvent.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    if (ready && !event.repeat) hangRef.current?.focus({ preventScroll: true });
  };

  if (!writing) {
    return (
      <button
        ref={openRef}
        type="button"
        disabled={locked}
        onClick={open}
        data-ux-key="ux.bell.02.write"
        className="flex min-h-[104px] w-full flex-col bg-(--kr-saemosi) px-4 pt-3.5 pb-5 text-left text-(--kr-ottchil) focus-visible:outline-offset-2 disabled:opacity-60"
      >
        <span className={KR_BRAND}>{copy.open}</span>
        <span className={`${KR_LABEL} mt-0.5 text-(--kr-ink-muted)`}>{copy.hint}</span>
        <span aria-hidden="true" className="mt-auto block w-full border-b border-(--kr-ink-muted)/45" />
      </button>
    );
  }
  return (
    <div ref={boxRef} className="scroll-mt-3">
      <div className="bg-(--kr-saemosi) px-4 pt-3 pb-3.5 text-(--kr-ottchil) has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--kr-jagae)">
        <label htmlFor={id} className={`${KR_LABEL} block text-(--kr-ink-muted)`}>
          {copy.open}
        </label>
        <textarea
          ref={areaRef}
          id={id}
          rows={2}
          value={text}
          maxLength={OWN_WISH_UNITS}
          readOnly={locked}
          onChange={(event) => onText(event.target.value)}
          onKeyDown={onKeyDown}
          aria-describedby={`${id}-left ${id}-note`}
          aria-invalid={left < 0 || undefined}
          autoComplete="off"
          spellCheck={false}
          translate="no"
          dir="auto"
          enterKeyHint="done"
          data-ux-key="ux.bell.02.write_text"
          className={`${KR_BRAND} mt-1 block max-h-[140px] w-full resize-none border-b border-(--kr-ink-muted)/45 bg-transparent pb-1 caret-(--kr-hongwha) [field-sizing:content] min-h-[60px] [overflow-wrap:anywhere] [outline:none]!`}
        />
      </div>
      <p id={`${id}-left`} role="status" aria-live={left < 0 ? "polite" : "off"} className={`${KR_LABEL} mt-2 text-right tabular-nums ${left < 0 ? "font-bold" : "text-(--kr-text-muted)"}`}>
        {fillBell(left < 0 ? copy.over : copy.left, { n: Math.abs(left) })}
      </p>
      <div ref={actionsRef} className="mt-1.5 grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-center gap-2">
        <button ref={hangRef} type="button" disabled={!ready} onClick={() => onHang(own)} data-ux-key="ux.bell.02.write_hang" className={KR_PRIMARY_BUTTON}>
          {copy.hang}
        </button>
        <Button variant="secondary" className="min-h-14!" disabled={locked} onClick={close} uxKey="ux.bell.02.write_cancel">
          {copy.cancel}
        </Button>
      </div>
      <p id={`${id}-note`} className={`${KR_CAPTION} mt-2 text-balance text-(--kr-text-muted)`}>
        {note}
      </p>
    </div>
  );
}
