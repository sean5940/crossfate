/** 태국어 글에서 줄 끝에 갈리면 안 되는 낱말을 붙든다. 다른 언어 글에는 이 낱말이 없어 그대로 나온다. */
import { Fragment, type JSX } from "react";

import { HangulText } from "@/components/ui/HangulText";

/**
 * 브라우저 사전이 낱말 가운데를 끊는 말이다. 사람 이름(이몽룡, 성춘향, 방자, 지민, 시리폰, 골프, 민트)은 사전에 없고
 * 나머지(한글, 빈칸, 공주, 궁합의 두 낱말, 색칠하다, 저장하다)는 앞뒤 말과 붙어 잘못 잘리거나 갈리면 뜻이 달라진다.
 */
const THAI_HELD = /(อีมงรยง|ซองชุนฮยัง|บังจา|จีมิน|ศิริพร|กอล์ฟ|มิ้นท์|ฮันกึล|ช่องว่าง|เจ้าหญิง|สมพงษ์|ดวง|ระบาย|บันทึก)/;

/** `marked` 면 글 속 한글과 낱자에 `lang="ko"` 를 단다. */
export function HeldText({ text, marked = false }: { text: string; marked?: boolean }): JSX.Element {
  return (
    <>
      {text.split(THAI_HELD).map((part, at) =>
        at % 2 === 1 ? (
          <span key={at} className="whitespace-nowrap">
            {part}
          </span>
        ) : marked ? <HangulText key={at} text={part} locale="" jamo /> : part,
      )}
    </>
  );
}

/** 안에서 줄이 바뀌지 않는 한 덩어리다. 칸보다 길 때만 안에서 나눈다. */
const CHUNK = "inline-block max-w-full";

/** 「(이름) 먼저」 한 줄이다. 태국어는 사전에 없는 이름이 가운데서 끊기니 빈칸에서만 줄을 바꾼다. 일본어는 이름을 붙들고 칸보다 길면 가운뎃점 뒤에서 먼저 나눈다. */
export function HeadText({ text }: { text: string }): JSX.Element {
  const japanese = /^(.+)(\u304c\u5148)$/.exec(text);
  if (japanese !== null) {
    const [, name = "", first] = japanese;
    return (
      <>
        <span className={CHUNK}>
          {(name.match(/[^\u30fb]*\u30fb|[^\u30fb]+/g) ?? [name]).map((part, at) => (
            <span key={at} className={CHUNK}>
              {part}
            </span>
          ))}
        </span>
        <span className={CHUNK}>{first}</span>
      </>
    );
  }
  if (!/[\u0e01-\u0e5b]/.test(text)) return <>{text}</>;
  return (
    <>
      {text.split(" ").map((word, at) => (
        <Fragment key={at}>
          {at === 0 ? null : " "}
          <span className={CHUNK}>{word}</span>
        </Fragment>
      ))}
    </>
  );
}
