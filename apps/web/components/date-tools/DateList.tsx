import { Fragment, type JSX } from "react";

export interface DateListItem {
  key: string;
  text: string;
  bold?: boolean;
}

/** 「6일(수), 16일(토)」 처럼 날짜를 잇는다. 날짜 하나가 두 줄로 갈리지 않게 묶는다. */
export function DateList({ items, separator }: { items: readonly DateListItem[]; separator: string }): JSX.Element {
  const comma = separator.trimEnd();
  return (
    <>
      {items.map(({ key, text, bold = false }, index) => {
        const last = index === items.length - 1;
        return (
          <Fragment key={key}>
            <span className={`whitespace-nowrap ${bold ? "font-bold" : ""}`}>
              {text}
              {last ? null : comma}
            </span>
            {last ? null : separator.slice(comma.length)}
          </Fragment>
        );
      })}
    </>
  );
}
