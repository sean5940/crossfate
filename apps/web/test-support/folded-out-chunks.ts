// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
//
// 결과 본문 안에서 접힘 밖에 놓인 덩어리를 문서 순서로 낸다(ADR-0054 2.4).
// (가) 구획 목록이 아닌 결과 본문 직계 자식, (나) 구획 목록 안에서 자신과 조상에 `hidden` 이 없는 구획 본문을 센다.
// 결과 본문 밖(서비스 이름 줄·h1·다음 행동·버튼 아래 안내·지우기)은 보지 않는다. 몇 개까지 되는지는 부르는 시험이 정한다.

const RESULT_BODY_KEY = "ux.result_expectation_gap.01.result_body";
const SECTION_LIST_KEY = "ux.result_expectation_gap.02.section_list";
const SECTION_BODY_KEY = "ux.result_expectation_gap.02.section_body";

export interface FoldedOutChunk {
  /** 덩어리 요소의 `data-ux-key` 다. Key 가 없는 직계 자식은 `<태그 이름>` 이다. */
  key: string;
  kind: "direct_child" | "open_section_body";
}

/** 그 요소부터 `stop` 직전 조상까지 `hidden` 속성이 하나라도 있으면 참이다. */
function hiddenUpTo(element: Element, stop: Element): boolean {
  for (let node: Element | null = element; node !== null && node !== stop; node = node.parentElement) {
    if (node.hasAttribute("hidden")) return true;
  }
  return false;
}

/** root 안 결과 본문 하나를 찾아 접힘 밖 덩어리를 낸다. 결과 본문이 없거나 둘 이상이면 던진다. */
export function countFoldedOutChunks(root: ParentNode): readonly FoldedOutChunk[] {
  const bodies = root.querySelectorAll(`[data-ux-key="${RESULT_BODY_KEY}"]`);
  const body = bodies[0];
  if (bodies.length !== 1 || body === undefined) {
    throw new Error(`result_body 요소가 하나가 아니다: ${bodies.length}개`);
  }

  const chunks: FoldedOutChunk[] = [];
  for (const child of Array.from(body.children)) {
    const key = child.getAttribute("data-ux-key");
    if (key !== SECTION_LIST_KEY) {
      chunks.push({ key: key ?? `<${child.tagName.toLowerCase()}>`, kind: "direct_child" });
      continue;
    }
    for (const sectionBody of Array.from(child.querySelectorAll(`[data-ux-key="${SECTION_BODY_KEY}"]`))) {
      if (!hiddenUpTo(sectionBody, child)) chunks.push({ key: SECTION_BODY_KEY, kind: "open_section_body" });
    }
  }
  return chunks;
}
