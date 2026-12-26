import { cloneElement, isValidElement, type CSSProperties, type ReactElement, type ReactNode } from "react";

import { fontCodes } from "@/server/newyear/font-codes";
import { OG_THAI_FONT, type OgFont } from "@/server/newyear/og-fonts";
import { FIRST_THAI_MARK, thaiOgText } from "@/server/newyear/thai-og-text";

/**
 * `ImageResponse` 에 넘기기 직전의 요소다. 공유 이미지는 모두 이 함수를 거친다.
 * 태국어 글꼴을 쓰는 그림이면 글을 부호가 제자리에 놓인 글자로 바꾼다. 그 밖의 그림은 받은 요소를 그대로 낸다.
 */
export function ogElement(element: ReactElement, fonts: readonly OgFont[]): ReactElement {
  const thai = fonts.find(({ name }) => name === OG_THAI_FONT);
  // 배포하는 동안 옛 글꼴을 받으면 글자를 바꾸지 않는다. 글꼴에 없는 글자는 바깥에 묻기 때문이다.
  if (thai === undefined || !fontCodes(thai.data).has(FIRST_THAI_MARK)) return element;
  return withThaiMarks(element) as ReactElement;
}

/**
 * 요소 나무의 글만 바꾼다. 부품은 먼저 불러서 펼친다. 글자 크기를 글 길이로 정하는 부품이 바꾸기 전 글을 보게 하려는 것이다.
 * 공유 이미지의 부품은 훅을 쓰지 않는 함수라 그냥 불러도 된다.
 */
function withThaiMarks(node: ReactNode): ReactNode {
  if (typeof node === "string") return thaiOgText(node);
  if (Array.isArray(node)) return node.map(withThaiMarks);
  if (!isValidElement<{ children?: ReactNode; style?: CSSProperties }>(node)) return node;
  if (typeof node.type === "function") {
    const drawn = withThaiMarks((node.type as (props: unknown) => ReactNode)(node.props));
    return isValidElement(drawn) && node.key !== null ? cloneElement(drawn, { key: node.key }) : drawn;
  }
  const { children, style } = node.props;
  if (children === undefined) return node;
  const before: ReactNode[] = Array.isArray(children) ? children : [children];
  const after = before.map(withThaiMarks);
  // `keep-all` 이면 Satori 가 옮긴 부호를 따로 떼어 너비가 없는 낱말로 보고 그리지 않는다. 태국어는 `normal` 이어도 낱말 안에서 줄이 나뉘지 않는다.
  const placed = after.some((child, at) => typeof child === "string" && child !== before[at]);
  return cloneElement(node, placed ? { style: { ...style, wordBreak: "normal" } } : undefined, ...after);
}
