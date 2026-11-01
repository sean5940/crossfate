// @vitest-environment node
/**
 * 결과 읽기 인수 테스트가 node 환경에서 기대는 사실을 확인하는 파일이다.
 * HTML 문자열을 JSDOM 으로 읽어 data-ux-key 요소를 찾고 문서 순서·숨김을 판정하는지,
 * 문구 상수 견주기가 다른 값과 없는 키를 항목으로 내는지를 본다.
 * 구현 task 가 스텁을 채워도 이 파일이 깨지면 안 되므로 스텁 몸체에 기대는 단언은 두지 않는다.
 */

import { describe, expect, it } from "vitest";

import { LAYOUT_KO, diffCopy } from "./support/copy";
import { attributeValues, childKeys, countByKeyPrefix, findByKey, isBefore, isHidden, parseHtml, textsByKey } from "./support/html-reading";

describe("env: HTML 읽기 도우미", () => {
  it("env: node 파일에서 HTML 문자열을 JSDOM 으로 읽어 [data-ux-key=\"x\"] 를 찾는다", () => {
    const { document, close } = parseHtml('<div data-ux-key="x">본문</div>');

    const found = findByKey(document, "x");
    close();

    expect(found?.tagName).toBe("DIV");
  });

  it("env: 문서 순서 판정은 앞 요소는 참이고 뒤 요소는 거짓이다", () => {
    const { document, close } = parseHtml('<div><p data-ux-key="a"></p><p data-ux-key="b"></p></div>');
    const a = findByKey(document, "a") as Element;
    const b = findByKey(document, "b") as Element;

    const result = { aBeforeB: isBefore(a, b), bBeforeA: isBefore(b, a), childKeys: childKeys(a.parentElement as Element) };
    close();

    expect(result).toEqual({ aBeforeB: true, bBeforeA: false, childKeys: ["a", "b"] });
  });

  it("env: 숨김 판정은 조상에 hidden 이 있는 요소만 참이다", () => {
    const { document, close } = parseHtml(
      '<section hidden><p data-ux-key="inside"></p></section><p data-ux-key="outside"></p>',
    );

    const result = {
      inside: isHidden(findByKey(document, "inside") as Element),
      outside: isHidden(findByKey(document, "outside") as Element),
    };
    close();

    expect(result).toEqual({ inside: true, outside: false });
  });

  it("env: 텍스트와 속성 값 모으기가 같은 키 요소 여럿을 문서 순서로 낸다", () => {
    const { document, close } = parseHtml(
      '<ul><li data-ux-key="ux.x.line" id="first">하나</li><li data-ux-key="ux.x.line" id="second">둘</li><li data-ux-key="ux.y.other">셋</li></ul>',
    );

    const result = {
      texts: textsByKey(document, "ux.x.line"),
      ids: attributeValues(document, "id"),
      prefixed: countByKeyPrefix(document, "ux.x."),
    };
    close();

    expect(result).toEqual({ texts: ["하나", "둘"], ids: ["first", "second"], prefixed: 2 });
  });
});

describe("env: 문구 상수 견주기", () => {
  it("env: diffCopy 는 같은 값이면 빈 배열이고 다른 값과 없는 키는 항목으로 낸다", () => {
    const same = diffCopy(LAYOUT_KO, { ...LAYOUT_KO });
    const different = diffCopy(LAYOUT_KO, { personalityTitle: "성격", loading: LAYOUT_KO.loading });

    expect(same).toEqual([]);
    expect(different).toEqual([
      'fortuneSummaryTitle: 기대 "올해와 이달의 운세" 실제 (없음)',
      'personalityTitle: 기대 "성격 설명" 실제 "성격"',
    ]);
  });
});
