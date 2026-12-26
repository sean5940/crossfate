"use client";

import { useState, type JSX } from "react";

import { KR_BODY, KR_LABEL, KR_SECONDARY_BUTTON, KrIcon } from "@/components/newyear/kr-ui";

export interface GreetingSendWords {
  send: string;
  copy: string;
  copied: string;
  copyFailed: string;
}

/** 새해 인사 한 편과 그 띠 쪽 주소를 보낸다. 기기의 공유 창을 먼저 쓰고 없으면 복사한다. 누가 무엇을 보냈는지 세지 않는다. `longWords` 는 단추 글이 긴 언어다. 자리가 좁으면 두 단추를 위아래로 놓아 낱말이 끊기지 않게 한다. */
export function DdiGreetingSend({ text, path, words, uxKey, longWords = false }: { text: string; path: string; words: GreetingSendWords; uxKey: string; longWords?: boolean }): JSX.Element {
  const [notice, setNotice] = useState<"none" | "copied" | "copy_failed">("none");
  const pageUrl = () => new URL(path, window.location.origin).toString();
  const message = () => `${text}\n${pageUrl()}`;

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message());
      setNotice("copied");
    } catch {
      setNotice("copy_failed");
    }
  }

  async function send() {
    setNotice("none");
    if (typeof navigator.share !== "function") return copyMessage();
    try {
      await navigator.share({ text, url: pageUrl() });
    } catch (error) {
      // 창을 닫았거나 이미 열려 있으면 끝낸 것으로 본다. 창을 열지 못했을 때만 복사로 넘어간다.
      const name = (error as { name?: unknown } | null)?.name;
      if (name !== "AbortError" && name !== "InvalidStateError") await copyMessage();
    }
  }

  return (
    <div className="mt-4">
      <div className={longWords ? "grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-2" : "grid grid-cols-2 gap-2"}>
        <button type="button" data-ux-key={`${uxKey}.send`} onClick={() => void send()} className={KR_SECONDARY_BUTTON}>
          <KrIcon name="send" size={20} />
          {words.send}
        </button>
        <button type="button" data-ux-key={`${uxKey}.copy`} onClick={() => void copyMessage()} className={KR_SECONDARY_BUTTON}>
          <KrIcon name="link" size={20} />
          {words.copy}
        </button>
      </div>
      <div role="status" className={KR_LABEL}>
        {notice === "copied" ? (
          <p className="mt-2 flex items-center gap-1.5">
            <KrIcon name="check" size={20} />
            {words.copied}
          </p>
        ) : null}
        {notice === "copy_failed" ? (
          <>
            <p className="mt-2">{words.copyFailed}</p>
            <p className={`${KR_BODY} mt-1 break-all whitespace-pre-wrap select-all`}>{message()}</p>
          </>
        ) : null}
      </div>
    </div>
  );
}
