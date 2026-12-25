"use client";

/**
 * 대문에 붙인 입춘첩과 보내기, 뽑기, 그림 저장이다. 글귀가 둘 이상이면 고르는 칸이 나온다.
 * 사람이 적는 값은 없다. 고른 글귀는 보내는 주소의 `#` 뒤에만 실리고 이 화면의 주소는 바꾸지 않는다.
 */
import { useEffect, useRef, useState, useSyncExternalStore, type JSX, type ReactNode } from "react";

import { ShareLink } from "@/components/bell/BellShare";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_LABEL, KR_SECONDARY_BUTTON } from "@/components/newyear/kr-ui";
import { ipchunKey as key, ipchunShareUrl, paperPath, pdfPath, picturePath, PICTURE_SIZE } from "@/lib/ipchun/paths";
import type { PhraseId } from "@/content/ipchun/phrases";

import { Door, type DoorTones } from "./Door";

export interface DeskSheet {
  id: PhraseId;
  name: string;
  /** 종이를 말로 옮긴 글이다. */
  alt: string;
  /** 한자 글귀를 읽는 소리다. 한글로 쓴 것은 null 이다. */
  sound: string | null;
  meaning: string;
  /** 이 글귀로 열린 주소에서 뜻 앞에 붙는 말까지 넣은 글이다. */
  opened: string;
}

export interface DeskCopy {
  send: { label: string; copy: string; copied: string; copyFailed: string; mourning: string };
  paper: { pdf: string; save: string; saved: string; savedAlt: string; print: string; pick: string };
}

const TONES: DoorTones = { wood: "var(--door-wood)", seam: "var(--door-seam)", batten: "var(--door-batten)", ring: "var(--door-ring)" };
const TONE_VARS =
  "[--door-wood:var(--kr-chija)] [--door-seam:var(--kr-seam-day)] [--door-batten:var(--kr-chija-mid)] [--door-ring:var(--kr-ink-muted)] " +
  "dark:[--door-wood:var(--kr-ottchil-raised)] dark:[--door-seam:var(--kr-ink-muted)] dark:[--door-batten:var(--kr-ottchil)] dark:[--door-ring:var(--kr-jagae)]";
/** 낮은 휴대폰에서는 문을 낮춰 쿠키 안내 위에 보내는 단추까지 보인다. */
const DOOR_HEIGHT = {
  plain: "h-[300px] max-[1099px]:supports-[height:1svh]:h-[clamp(190px,calc(100svh-400px),360px)] min-[1100px]:h-[440px]",
  /** 문 아래에 한자를 읽는 소리가 한 줄 붙는다. 그만큼 낮춘다. */
  sounded: "h-[270px] max-[1099px]:supports-[height:1svh]:h-[clamp(190px,calc(100svh-430px),330px)] min-[1100px]:h-[410px]",
} as const;
const FOCUS = "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--kr-ottchil) dark:has-focus-visible:outline-(--kr-jagae)";

const onHash = (listener: () => void) => {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
};

export function IpchunDesk({
  sheets,
  copy,
  text,
  pageUrl,
  image,
  kakaoKey,
  hasPicture,
  children,
}: {
  sheets: readonly [DeskSheet, ...DeskSheet[]];
  copy: DeskCopy;
  /** 주소와 함께 보내는 글이다. 뒤에 글귀의 뜻이 붙는다. */
  text: string;
  pageUrl: string;
  image: string;
  kakaoKey: string | null;
  /** 저장하는 그림에는 날짜가 있어 그해에만 내놓는다. */
  hasPicture: boolean;
  /** 날짜와 시각이다. */
  children: ReactNode;
}): JSX.Element {
  const linked = useSyncExternalStore(onHash, () => window.location.hash.slice(1), () => "");
  const [picked, setPicked] = useState<PhraseId | null>(null);
  const [saved, setSaved] = useState<PhraseId | null>(null);
  const savedNote = useRef<HTMLDivElement>(null);
  const sent = sheets.find(({ id }) => id === linked);
  const sheet = sheets.find(({ id }) => id === picked) ?? sent ?? sheets[0];
  const many = sheets.length > 1;
  const { paper, send } = copy;

  // 처음 온 사람은 화면 아래를 쿠키 안내가 가린다. 저장 안내가 그 뒤에 숨으면 보이는 데까지 올린다.
  useEffect(() => {
    if (saved !== null) savedNote.current?.scrollIntoView?.({ block: "nearest" });
  }, [saved]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-x-8 gap-y-3 min-[1100px]:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] min-[1100px]:grid-rows-[1fr_auto]">
      <div className="min-[1100px]:self-end">{children}</div>
      <div className="min-w-0 min-[1100px]:col-start-2 min-[1100px]:row-span-2 min-[1100px]:row-start-1">
        <div data-ux-key={key("door")} data-sheet={sheet.id} className={`relative overflow-hidden outline-2 outline-(--kr-seam-line) ${DOOR_HEIGHT[sheet.sound === null ? "plain" : "sounded"]} ${TONE_VARS}`}>
          <Door tones={TONES} className="absolute inset-0 size-full" />
          {/* eslint-disable-next-line @next/next/no-img-element -- 미리 구워 둔 SVG 라 최적화할 것이 없다 */}
          <img src={paperPath(sheet.id)} alt={sheet.alt} fetchPriority="high" className="absolute inset-0 m-auto h-[88%] w-auto max-w-none" />
        </div>
        {sheet.sound === null ? null : <p className={`${KR_LABEL} mt-1 text-center`}>{sheet.sound}</p>}
      </div>
      <div className="grid min-w-0 content-start gap-2 print:hidden">
        <ShareLink
          copy={send}
          label={send.label}
          url={ipchunShareUrl(pageUrl, sheet.id)}
          text={`${text} ${sheet.meaning}.`}
          image={image}
          kakaoKey={kakaoKey}
          quiet={false}
          uxKeys={{ pass: key("send"), copy: key("copy") }}
          note={send.mourning}
        />
        <div className={`grid gap-2 ${hasPicture ? "grid-cols-2" : ""}`}>
          <a href={pdfPath(sheet.id)} target="_blank" rel="noopener" data-ux-key={key("pdf")} className={KR_SECONDARY_BUTTON}>
            {paper.pdf}
          </a>
          {hasPicture ? (
            <a href={picturePath(sheet.id)} download onClick={() => setSaved(sheet.id)} data-ux-key={key("save")} className={KR_SECONDARY_BUTTON}>
              {paper.save}
            </a>
          ) : null}
        </div>
        <div ref={savedNote} role="status" className={`${KR_LABEL} text-center text-balance`}>
          {saved === sheet.id ? (
            <>
              <p>{paper.saved}</p>
              {/* eslint-disable-next-line @next/next/no-img-element -- 저장하는 파일을 그대로 보여 길게 눌러 저장하게 한다 */}
              <img src={picturePath(sheet.id)} alt={paper.savedAlt} {...PICTURE_SIZE} className="mx-auto mt-3 h-auto w-full max-w-60" />
            </>
          ) : null}
        </div>
        <p className={`${KR_CAPTION} text-(--kr-text-muted)`}>{paper.print}</p>
        {many ? (
          <fieldset data-ux-key={key("pick")} className="mt-3 min-w-0">
            <legend className={KR_BRAND}>{paper.pick}</legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {sheets.map(({ id, name }) => (
                <label
                  key={id}
                  className={
                    `${KR_LABEL} relative flex min-h-12 cursor-pointer items-center justify-center rounded-[4px] px-1 py-2 text-center ${FOCUS} ` +
                    (id === sheet.id
                      ? "border-2 border-(--kr-ottchil) bg-(--kr-yeonchija) font-bold dark:border-(--kr-jagae) dark:bg-(--kr-jagae) dark:text-(--kr-ottchil)"
                      : "border border-(--kr-text-muted) bg-(--kr-bg)")
                  }
                >
                  <input type="radio" name="ipchun-phrase" checked={id === sheet.id} onChange={() => setPicked(id)} className="sr-only" />
                  {name}
                </label>
              ))}
            </div>
            <p aria-live="polite" className={`${KR_BODY} mt-2`}>
              {picked === null && sent !== undefined ? sheet.opened : `${sheet.meaning}.`}
            </p>
          </fieldset>
        ) : null}
      </div>
    </div>
  );
}
