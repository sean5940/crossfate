import type { JSX } from "react";

/** 문장마다 줄을 새로 시작한다. 좁은 폭에서 뒤 문장의 첫 낱말만 앞줄에 남지 않는다. */
export function Sentences({ text }: { text: string }): JSX.Element {
  return (
    <>
      {text.split(/(?<=\.) /).map((sentence) => (
        <span key={sentence} className="block">
          {sentence}
        </span>
      ))}
    </>
  );
}
