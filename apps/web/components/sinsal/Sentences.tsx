import type { JSX } from "react";

/** 문장마다 줄을 새로 시작한다. 좁은 폭에서 뒤 문장의 첫 낱말만 앞줄에 남지 않는다. 오래된 아이폰이 못 읽는 뒤돌아보기 정규식은 쓰지 않는다. */
export function Sentences({ text }: { text: string }): JSX.Element {
  return (
    <>
      {text.split(". ").map((sentence, index, all) => (
        <span key={sentence} className="block">
          {index < all.length - 1 ? `${sentence}.` : sentence}
        </span>
      ))}
    </>
  );
}
