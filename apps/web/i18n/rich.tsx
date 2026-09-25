import { Fragment, type ReactNode } from "react";

const TAG = /<(\w+)>(.*?)<\/\1>/g;

/**
 * 문구 틀 안의 <b>…</b> 같은 표시를 요소로 바꾼다.
 *
 * 굵게 보일 낱말이 문장 어디에 오는지는 언어마다 다르다. 문장을 앞뒤로
 * 쪼개 두면 번역할 때 어순을 못 바꾸므로 한 문장 안에 표시를 둔다.
 */
export function rich(
  template: string,
  tags: Record<string, (chunk: string) => ReactNode>,
): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let key = 0;
  for (const m of template.matchAll(TAG)) {
    const at = m.index ?? 0;
    if (at > last) out.push(template.slice(last, at));
    const render = tags[m[1]!];
    out.push(<Fragment key={key++}>{render ? render(m[2]!) : m[2]}</Fragment>);
    last = at + m[0].length;
  }
  if (last < template.length) out.push(template.slice(last));
  return out;
}
