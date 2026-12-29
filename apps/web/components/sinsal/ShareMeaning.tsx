"use client";

/** 뜻 쪽의 주소를 보낸다. 결과는 담지 않아 누구의 사주인지 드러나지 않는다. */
import type { JSX } from "react";

import { ShareMessage } from "@/components/date-tools/ShareMessage";
import { josa } from "@/lib/sinsal/words";

const WORDS = {
  share: "이 쪽 보내기",
  note: "뜻과 찾는 표가 있는 주소만 나가요. 내 결과는 담지 않아요.",
  copied: "주소를 복사했어요. 대화방에 붙여 넣으면 돼요.",
  copyFailed: "복사하지 못했어요. 아래 글을 길게 눌러 복사해 주세요.",
} as const;

export function ShareMeaning({ name, url, ux }: { name: string; url: string; ux: string }): JSX.Element {
  return (
    <div className="max-w-[480px]">
      <ShareMessage title={name} text={`${josa(name, "이")} 있는지 찾아보기`} url={url} words={WORDS} uxKey={(part) => `${ux}.${part}`} />
    </div>
  );
}
