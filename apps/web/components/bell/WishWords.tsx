/** 소원 글을 한 덩이로 읽는 말이 줄 끝에서 끊기지 않게 적는다. `row` 는 종이에 적을 때 줄을 나누는 자리다. 없으면 글 그대로다. */
import { Fragment, type JSX } from "react";

export function WishWords({ text, row }: { text: string; row: readonly string[] | undefined }): JSX.Element {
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
