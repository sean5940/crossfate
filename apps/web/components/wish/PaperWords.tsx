/**
 * 종이에 적힌 소원이다. 미리 지어 둔 문장은 숨이 들어가는 자리에서 먼저 줄을 바꾼다. 고쳐 쓴 글은 그대로 적는다.
 * 숨 자리는 `content/wish/breaks.ko.json` 에만 있다. 서버로 보내고 저장하고 견주는 글에는 표시가 없다.
 */
import type { JSX } from "react";

import { WishWords } from "@/components/bell/WishWords";
import breaks from "@/content/wish/breaks.ko.json";

/** `/` 는 먼저 나뉘는 자리, `|` 는 종이가 좁을 때 더 나뉘는 자리다. */
const ROWS: ReadonlyMap<string, readonly (readonly string[])[]> = new Map(
  breaks.map((marked) => {
    const rows = marked.split(" / ").map((row) => row.split(" | "));
    return [rows.flat().join(" "), rows];
  }),
);

/** 지어 둔 문장이면 줄마다의 글이다. 고쳐 쓴 글이면 null 이다. */
export function paperRows(body: string): readonly string[] | null {
  return ROWS.get(body)?.map((row) => row.join(" ")) ?? null;
}

/** 덩이 안에 다 들어가면 덩이째 다음 줄로 넘어간다. */
const spaced = (pieces: readonly (string | JSX.Element)[]) =>
  pieces.flatMap((piece, i) => [
    ...(i === 0 ? [] : [" "]),
    <span key={i} className="inline-block">
      {piece}
    </span>,
  ]);

export function PaperWords({ body }: { body: string }): JSX.Element {
  const rows = ROWS.get(body);
  if (rows === undefined) return <WishWords text="" row={undefined} own={body} />;
  return (
    <span translate="no">
      {/* 토막으로 나눈 글은 화면 읽기가 하나씩 끊어 읽을 수 있다. 읽을 글은 한 문장으로 따로 둔다. */}
      <span className="sr-only">{body}</span>
      <span aria-hidden="true">{spaced(rows.map((row) => <>{spaced(row)}</>))}</span>
    </span>
  );
}
