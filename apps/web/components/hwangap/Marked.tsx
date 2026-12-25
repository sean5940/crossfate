/** 우리 집 이야기로 바꿀 자리에 밑줄을 긋는다. 복사할 글에는 밑줄도 표시도 섞이지 않는다. */
import type { JSX } from "react";

const MARK = /\*\*(.+?)\*\*/g;

export const plainText = (text: string): string => text.replace(MARK, "$1");

export function Marked({ text }: { text: string }): JSX.Element {
  return (
    <>
      {text.split(MARK).map((part, index) =>
        // 홀수 자리가 표시로 감싼 글이다.
        index % 2 === 0 ? (
          part
        ) : (
          <span key={index} className="underline decoration-(--kr-hongwha) decoration-2 underline-offset-[5px]">
            {part}
          </span>
        ),
      )}
    </>
  );
}
