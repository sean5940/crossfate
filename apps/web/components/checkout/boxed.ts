/**
 * 요소가 테두리나 바탕으로 상자처럼 보이는지 가르는 판정이다 (ADR-0029 6절). 시험과 리뷰가 함께 쓴다.
 * 부수 효과가 없다.
 *
 * 클래스는 `md:`·`hover:` 같은 변형 접두를 떼고 읽는다. 어느 상태에서든 상자가 되면 상자로 센다.
 */

const BORDER_CLASS = /^border(?:-([trblxyse]))?(?:-(\d+|\[\d[^\]]*\]))?$/;
const RING_CLASS = /^ring(?:-(\d+|\[\d[^\]]*\]))?$/;
const ZERO_WIDTH = /^(?:0|\[0(?:\.0+)?(?:px|rem|em)?\])$/;
const INLINE_BORDER_PROPERTY = /^border(?:-(?:top|right|bottom|left))?(?:-width)?$/;
const INLINE_BACKGROUND_PROPERTY = /^background(?:-color|-image)?$/;
const EMPTY_INLINE_VALUE = /^(?:0(?:\.0+)?(?:px|rem|em)?|none|hidden|transparent|initial|unset|inherit)(?:\s.*)?$/i;

function classTokens(el: Element): readonly string[] {
  return (el.getAttribute("class") ?? "")
    .split(/\s+/)
    .filter((token) => token !== "")
    .map((token) => token.slice(token.lastIndexOf(":") + 1).replace(/^!/, ""));
}

function hasBoxClass(token: string): boolean {
  const border = BORDER_CLASS.exec(token);
  if (border !== null) return !(border[2] !== undefined && ZERO_WIDTH.test(border[2]));
  const ring = RING_CLASS.exec(token);
  if (ring !== null) return !(ring[1] !== undefined && ZERO_WIDTH.test(ring[1]));
  return token.startsWith("bg-") && token !== "bg-transparent";
}

function hasBoxInlineStyle(el: Element): boolean {
  const style = el.getAttribute("style") ?? "";
  return style.split(";").some((declaration) => {
    const colon = declaration.indexOf(":");
    if (colon === -1) return false;
    const property = declaration.slice(0, colon).trim().toLowerCase();
    const value = declaration.slice(colon + 1).trim();
    if (!INLINE_BORDER_PROPERTY.test(property) && !INLINE_BACKGROUND_PROPERTY.test(property)) return false;
    return value !== "" && !EMPTY_INLINE_VALUE.test(value);
  });
}

/** 0 이 아닌 테두리·링 클래스, `bg-transparent` 가 아닌 `bg-*` 클래스, 인라인 style 의 테두리·바탕이 있으면 참이다. */
export function isBoxedElement(el: Element): boolean {
  return classTokens(el).some(hasBoxClass) || hasBoxInlineStyle(el);
}

/** 상자 요소 안의 상자 요소 쌍을 `[바깥, 안]` 으로 낸다. `root` 도 바깥이 될 수 있다. */
export function boxedNesting(root: Element): readonly [Element, Element][] {
  const boxed = [root, ...Array.from(root.querySelectorAll("*"))].filter(isBoxedElement);
  const pairs: [Element, Element][] = [];
  for (const inner of boxed) {
    for (const outer of boxed) {
      if (outer !== inner && outer.contains(inner)) pairs.push([outer, inner]);
    }
  }
  return pairs;
}
