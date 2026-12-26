/** 상담전화 번호나 메일 주소가 든 글이다. 누르면 전화와 메일로 이어진다. */
import type { JSX } from "react";

const PLACE = /(109|[\w.]+@[\w.]+\w)/;

export function LinkedText({ text }: { text: string }): JSX.Element {
  return (
    <>
      {text.split(PLACE).map((part, i) =>
        i % 2 === 0 ? (
          part
        ) : (
          <a key={i} href={part.includes("@") ? `mailto:${part}` : `tel:${part}`} className="font-bold underline underline-offset-4">
            {part}
          </a>
        ),
      )}
    </>
  );
}
