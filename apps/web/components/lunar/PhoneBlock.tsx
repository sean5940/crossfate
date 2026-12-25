"use client";

import { useState, type JSX } from "react";

import { KR_BODY, KR_CAPTION, KR_LABEL, KR_PRIMARY_BUTTON, KrIcon } from "@/components/newyear/kr-ui";
import { fmt } from "@/i18n/format";
import { isInApp, kakaoOpenUrl, type LunarDevice } from "@/lib/lunar/device";
import { lunarFeedText, type FeedDay } from "@/lib/lunar/schedule";
import type { LunarWords } from "@/lib/lunar/words";

import { lunarKey } from "./keys";

/** 받은 파일을 여는 창이 늦게 떠도 주소가 살아 있어야 한다. */
const KEEP_FILE_MS = 60_000;

/** 파일은 이 브라우저 안에서만 만든다. `type` 을 빠뜨리면 아이폰에서 달력 창이 뜨지 않는다. */
function openFeed(text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: "text/calendar" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "lunar.ics";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), KEEP_FILE_MS);
}

/** 앱 안 브라우저에서 보이는 안내다. 다 넣은 뒤에 알리면 헛일이 되므로 명단 위에 둔다. */
export function InAppNote({ words, device, path }: { words: LunarWords; device: LunarDevice; path: string }): JSX.Element | null {
  const { inApp } = words.tool;
  if (!isInApp(device)) return null;
  return (
    <div data-ux-key={lunarKey("in_app")} className="border-2 border-(--kr-text) p-4">
      <p className={`${KR_BODY} font-bold`}>{inApp.note}</p>
      {device === "kakao" ? (
        <a href={kakaoOpenUrl(new URL(path, window.location.origin).toString())} data-ux-key={lunarKey("open_browser")} className={`${KR_PRIMARY_BUTTON} mt-3 max-w-[560px]`}>
          {inApp.open}
        </a>
      ) : null}
      <p className={`${KR_LABEL} mt-3`}>{device === "kakao" ? inApp.kakao : inApp.other}</p>
    </div>
  );
}

/** 달력 파일 단추와 그 기기에서 다음에 할 일이다. */
export function PhoneButton({
  words,
  device,
  days,
  count,
  pageUrl,
}: {
  words: LunarWords;
  /** 첫 그림에서는 아직 모른다. */
  device: LunarDevice | null;
  days: readonly FeedDay[];
  /** 「네 사람 날짜 41일을 넣어요.」 */
  count: string;
  pageUrl: string;
}): JSX.Element {
  const { phone } = words.tool;
  const [made, setMade] = useState<{ days: readonly FeedDay[] } | null>(null);
  const hint = device === null || isInApp(device) ? null : phone.hints[device];
  const done = made !== null && made.days === days;

  function make() {
    openFeed(lunarFeedText({ days, name: phone.calendarName, pageUrl, now: new Date() }));
    setMade({ days });
  }

  return (
    <div className="max-w-[560px]">
      <p className={`${KR_LABEL} mb-2`}>{count}</p>
      <button type="button" disabled={days.length === 0} onClick={make} data-ux-key={lunarKey("phone_file")} className={KR_PRIMARY_BUTTON}>
        {phone.button}
      </button>
      {hint === null || done ? null : <p className={`${KR_CAPTION} mt-2`}>{hint}</p>}
      <div role="status">
        {done ? (
          <div className="mt-3 border-l-4 border-(--kr-jjok) pl-3 dark:border-(--kr-jagae)">
            <p className={`${KR_LABEL} flex items-start gap-1.5 font-bold`}>
              <KrIcon name="check" size={20} />
              {fmt(phone.done, { n: days.length })}
            </p>
            {hint === null ? null : <p className={`${KR_BODY} mt-1`}>{hint}</p>}
            <p className={`${KR_LABEL} mt-1`}>{phone.again}</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
