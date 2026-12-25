/** 소원 글을 한 덩이로 읽는 말이 줄 끝에서 끊기지 않게 적는다. `row` 는 종이에 적을 때 줄을 나누는 자리다. 없으면 글 그대로다. 직접 쓴 글(`own`)이 있으면 그것을 적는다. */
import { Fragment, type JSX } from "react";

export function WishWords({ text, row, own }: { text: string; row: readonly string[] | undefined; own?: string }): JSX.Element {
  // 쓴 글은 옮기지 않는다. 브라우저의 번역 기능이 글을 바깥으로 보내지 않게도 한다. 빈칸 없는 긴 글은 글자에서 끊는다.
  if (own !== undefined) {
    return (
      <span translate="no" dir="auto" className="[overflow-wrap:anywhere] [&:lang(ja)]:[word-break:auto-phrase]">
        {own}
      </span>
    );
  }
  if (row === undefined) return <>{text}</>;
  const gap = row.join(" ") === text ? " " : "";
  return (
    <>
      {row.map((phrase, i) => (
        <Fragment key={phrase}>
          {i === 0 ? "" : gap}
          <span className="inline-block">{phrase}</span>
        </Fragment>
      ))}
    </>
  );
}
