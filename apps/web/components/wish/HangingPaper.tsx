"use client";

/**
 * 새끼줄에 걸린 소원지다. 접힌 종이는 세로로 세 겹이고 펴면 접힌 자리를 따라 왼쪽과 오른쪽이 차례로 넘어간다.
 * 움직임은 1초 안에 끝난다. 동작 줄이기를 켠 기기에서는 바로 펴진 모습을 보인다.
 */
import { useEffect, useRef, type CSSProperties, type JSX } from "react";

import { BELL_NIGHT } from "@/components/bell/bell-night";
import { KR_CAPTION } from "@/components/newyear/kr-ui";
import { visibleLetters } from "@/lib/bell/own-wish";
import { wishPaper } from "@/lib/bell/wish";

import { PaperWords, paperRows } from "./PaperWords";
import { PANELS, PAPER_MARGIN, ROPE_WIDTH, ROPE_Y, paintFolded, paintKnot, paintPanel, paintRope, panelBox, paperHeight, paperSize, type Panel, type PaperSize } from "./wish-canvas";

/** 글의 길이와 상관없이 종이 크기가 같다. 글이 늦게 와도 아래 단추가 움직이지 않는다. */
const BIG = paperSize(264, 226, 22);
const SMALL = paperSize(160, 180, 16);
/** 어느 소원지나 종이 끝이 고르게 떨어지는 씨앗이다. */
const SEED = 3;

/** 마흔 글자까지 종이 안에 들게 글이 길면 글자를 줄인다. */
function fontFor(body: string, small: boolean): string {
  const letters = visibleLetters(body).length;
  if (small) return letters > 24 ? "text-[13px] leading-[20px]" : "text-[15px] leading-[23px]";
  // 지어 둔 문장은 숨 자리에서 나뉜 줄이 큰 종이 한 줄에 드는 크기를 고른다.
  const rows = paperRows(body);
  if (rows !== null) {
    const longest = Math.max(...rows.map((row) => row.length));
    if (longest <= 12) return "text-[23px] leading-[33px]";
    return longest === 13 ? "text-[21px] leading-[30px]" : "text-[19px] leading-[28px]";
  }
  if (letters > 26) return "text-[19px] leading-[28px]";
  return letters > 14 ? "text-[23px] leading-[33px]" : "text-[26px] leading-[38px]";
}

export interface HungSheet {
  whom: number;
  /** 종이에 적힌 글이다. 접힌 동안에는 눈에도 화면 읽기에도 나오지 않는다. */
  body: string | null;
  open: boolean;
  /** 종이 아래에 적는 글이다. 두 장을 나란히 걸 때만 쓴다. */
  caption?: string;
}

/** 줄에 한 장이나 두 장을 건다. 두 장이면 작게 건다. */
export function WishStage({ sheets }: { sheets: readonly HungSheet[] }): JSX.Element {
  const ropeRef = useRef<HTMLCanvasElement>(null);
  const count = sheets.length, small = count > 1;
  const size = small ? SMALL : BIG;
  const height = paperHeight(size);

  useEffect(() => {
    const apart = size.width + PAPER_MARGIN * 2;
    const centers = Array.from({ length: count }, (_, i) => (i - (count - 1) / 2) * apart);
    paintRope(ropeRef.current, height, size.rope, centers, size);
  }, [count, height, size]);

  return (
    <div className={`${BELL_NIGHT} pt-1 pb-2`}>
      <canvas ref={ropeRef} aria-hidden="true" className="absolute top-1 left-1/2 max-w-none -translate-x-1/2" style={{ width: ROPE_WIDTH, height }} />
      <div className="relative flex justify-center">
        {sheets.map((sheet, i) => (
          <div key={i} className="shrink-0" style={{ width: size.width + PAPER_MARGIN * 2 }}>
            <HangingPaper {...sheet} size={size} font={fontFor(sheet.body ?? "", small)} />
            {sheet.caption === undefined ? null : <p className={`${KR_CAPTION} mt-1 px-1 text-center text-balance text-(--kr-text-muted)`}>{sheet.caption}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

const FADE = "motion-reduce:transition-none!";
const layer = (box: { left: number; width: number }, height: number): CSSProperties => ({ left: box.left, width: box.width, height });

function HangingPaper({ whom, body, open, size, font }: HungSheet & { size: PaperSize; font: string }): JSX.Element {
  const foldedRef = useRef<HTMLCanvasElement>(null);
  const knotRef = useRef<HTMLCanvasElement>(null);
  const panelsRef = useRef<HTMLDivElement>(null);
  const token = wishPaper(whom);
  const { width, length, knot, rope } = size;
  const height = paperHeight(size), full = { left: 0, width: width + PAPER_MARGIN * 2 };

  useEffect(() => {
    paintFolded(foldedRef.current, size, token, SEED);
    paintKnot(knotRef.current, size, token, SEED);
    for (const canvas of panelsRef.current?.querySelectorAll("canvas") ?? []) {
      paintPanel(canvas, size, canvas.dataset.panel as Panel, token, SEED, canvas.dataset.back !== undefined);
    }
  }, [size, token]);

  /** 접힌 동안 바깥 토막은 가운데 토막 위로 넘어와 있다. 왼쪽을 먼저 펴야 하므로 왼쪽이 위에 놓인다. */
  const turn: Record<Panel, CSSProperties> = {
    left: { transformOrigin: "100% 50%", transform: open ? "rotateY(0deg)" : "rotateY(176deg)", transition: "transform 420ms cubic-bezier(.3,.1,.2,1) 90ms" },
    center: {},
    right: { transformOrigin: "0% 50%", transform: open ? "rotateY(0deg)" : "rotateY(-178deg)", transition: "transform 460ms cubic-bezier(.3,.1,.2,1) 270ms" },
  };
  const delay = { left: 90, center: 0, right: 270 };

  return (
    <div className="relative" style={{ height, width: full.width }}>
      <div aria-hidden="true" ref={panelsRef} className={`absolute inset-0 ${open ? "" : "opacity-0"} ${FADE}`} style={{ perspective: 900, perspectiveOrigin: "50% 40%", transition: "opacity 60ms linear" }}>
        {[...PANELS].reverse().map((panel) => {
          const shade: CSSProperties = { filter: open ? "brightness(1)" : "brightness(.72)", transition: `filter 460ms ease-out ${delay[panel]}ms` };
          return (
            <div key={panel} className={`absolute top-0 [transform-style:preserve-3d] ${FADE}`} style={{ ...layer(panelBox(size, panel), height), ...turn[panel] }}>
              <canvas data-panel={panel} className={`absolute inset-0 size-full backface-hidden ${FADE}`} style={shade} />
              {panel === "center" ? null : <canvas data-panel={panel} data-back="" className="absolute inset-0 size-full [transform:rotateY(180deg)] brightness-90 backface-hidden" />}
            </div>
          );
        })}
      </div>
      {/* 접은 자리에 남는 자국이다. */}
      {[1, 2].map((fold) => (
        <span
          key={fold}
          aria-hidden="true"
          className={`absolute w-[7px] bg-linear-to-r from-(--kr-ottchil)/0 via-(--kr-ottchil)/14 to-(--kr-saemosi)/40 ${open ? "" : "opacity-0"} ${FADE}`}
          style={{ left: PAPER_MARGIN + (width / 3) * fold - 4, top: ROPE_Y + rope * 0.55 + knot * 0.6, height: length * 0.72, transition: "opacity 200ms linear 640ms" }}
        />
      ))}
      <canvas ref={foldedRef} aria-hidden="true" className={`absolute top-0 ${open ? "opacity-0" : ""} ${FADE}`} style={{ ...layer(full, height), transition: "opacity 160ms ease-out" }} />
      <canvas ref={knotRef} aria-hidden="true" className="absolute top-0" style={layer(full, height)} />
      {/* 글 칸은 글이 오기 전부터 둔다. 글과 함께 생기면 종이가 펴지는 동안 글이 먼저 보인다. */}
      <div
        className={`absolute flex items-center justify-center text-center text-(--kr-ottchil) ${open ? "" : "invisible opacity-0"} ${FADE}`}
        style={{ left: PAPER_MARGIN + 14, right: PAPER_MARGIN + 14, top: ROPE_Y + rope * 0.55 + knot * 0.46, height: length * 0.9 - knot * 0.32, transition: "opacity 240ms ease-out 660ms" }}
      >
        {body === null ? null : (
          <p className={`${font} max-w-full font-[family-name:var(--kr-font-serif)] font-bold text-balance`}>
            <PaperWords body={body} />
          </p>
        )}
      </div>
    </div>
  );
}
