// @vitest-environment node
/**
 * 인수 테스트가 함께 쓰는 DOM 읽기 도우미(dom-reading.ts)가 약속한 대로 동작하는지 확인하는 파일이다.
 * data-ux-key 로 요소를 찾고 화면 문구(텍스트와 title·aria-label·placeholder 값)를 모으고 그 문구에서 needle 을 찾는다.
 * 열기 전 HTML 에 새는 문구가 없다는 시험이 이 도우미를 쓰므로 도우미 동작을 먼저 확인한다.
 * 줄바꿈 태그(br)로 끊긴 문구와 빈 문자열 needle 도 여기서 확인한다.
 */

import { describe, expect, it } from "vitest";

import { findAllByKey, findByKey, parseHtml, phrasesIn, visibleStrings } from "./support/dom-reading";

// 읽은 문서에서 값을 뽑고 창을 닫는다. 요소가 아니라 뽑아낸 값을 돌려준다.
function withDocument<T>(html: string, read: (document: Document) => T): T {
  const { document, close } = parseHtml(html);
  try {
    return read(document);
  } finally {
    close();
  }
}

describe("env: Key 로 요소 찾기", () => {
  it("env: data-ux-key 가 b 인 요소를 찾으면 findByKey 가 그 요소를 돌려준다", () => {
    const html = '<p data-ux-key="a">가</p><p data-ux-key="b">나</p>';

    const text = withDocument(html, (document) => findByKey(document, "b")?.textContent);

    expect(text).toBe("나");
  });

  it("env: 문서에 없는 Key 를 찾으면 findByKey 는 null 을 findAllByKey 는 빈 배열을 돌려준다", () => {
    const found = withDocument('<p data-ux-key="a">가</p>', (document) => ({
      one: findByKey(document, "missing"),
      all: findAllByKey(document, "missing"),
    }));

    expect(found).toEqual({ one: null, all: [] });
  });

  it("env: 같은 Key 가 여러 곳에 있으면 findAllByKey 가 문서 순서대로 돌려준다", () => {
    const html =
      '<section><p data-ux-key="k">하나</p></section><p data-ux-key="other">끼어든 요소</p>' +
      '<footer><p data-ux-key="k">둘</p></footer><p data-ux-key="k">셋</p>';

    const texts = withDocument(html, (document) => findAllByKey(document, "k").map((element) => element.textContent));

    expect(texts).toEqual(["하나", "둘", "셋"]);
  });
});

describe("env: 화면 문구 모으기", () => {
  it("env: visibleStrings 는 텍스트와 title·aria-label·placeholder 값을 모으고 alt 와 data-* 값은 모으지 않는다", () => {
    const html =
      '<div title="제목값"><button aria-label="라벨값">버튼</button><input placeholder="안내값">' +
      '<img alt="대체값" data-note="내부값"></div>';

    const strings = withDocument(html, (document) => visibleStrings(document.body));

    expect(strings).toEqual(["버튼", "제목값", "라벨값", "안내값"]);
  });

  it("env: Document 를 넘겨도 visibleStrings 가 문서 본문 텍스트를 모은다", () => {
    const strings = withDocument("<p>문서 본문</p>", (document) => visibleStrings(document));

    expect(strings).toEqual(["문서 본문"]);
  });
});

describe("env: 문구 찾기", () => {
  it("env: 문구가 aria-label 에만 있어도 phrasesIn 이 그 문구를 찾는다", () => {
    const html = '<button aria-label="결제한 사람만 열 수 있어요">열기</button>';

    const found = phrasesIn(html, ["결제한 사람만"]);

    expect(found).toEqual(["결제한 사람만"]);
  });

  it("env: phrasesIn 은 문자열과 정규식 needle 을 모두 받고 찾지 못한 needle 은 돌려주지 않는다", () => {
    const hit = /볼 수 (있|없)다/;
    const needles = ["결제한 분", hit, "없는 문구", /안녕+/];

    const found = withDocument("<p>결제한 분만 볼 수 있다</p>", (document) => phrasesIn(document, needles));

    expect(found).toEqual(["결제한 분", hit]);
  });

  it("env: 화면 문구에 NBSP·줄바꿈·겹공백이 끼어 있어도 phrasesIn 이 정규식 needle 로 그 문구를 찾는다", () => {
    const html = "<p>결제한&nbsp;사람만 열 수 있어요</p><p>구매한\n      분만 볼 수 있어요</p><p>구매자만   열 수 있어요</p>";
    const needles = [/결제한 (사람|분)만/, /구매한 분만/, /구매자만 열/];

    const found = phrasesIn(html, needles);

    expect(found).toEqual(needles);
  });

  it("env: 화면 문구와 문자열 needle 의 공백 모양이 서로 달라도 phrasesIn 이 문자열 needle 로 그 문구를 찾는다", () => {
    const html = "<p>결제한&nbsp;사람만 열 수\n      있어요</p>";
    const needles = ["결제한 사람만 열 수 있어요", "결제한  사람만", "열 수 있어요"];

    const found = phrasesIn(html, needles);

    expect(found).toEqual(needles);
  });

  it("env: 문구 중간에 br 이 끼어 있어도 phrasesIn 이 br 을 공백으로 보고 문자열과 정규식 needle 로 그 문구를 찾는다", () => {
    const html = "<p>결제한<br>사람만 열 수 있어요</p><p>구매한<br/>분만 볼 수 있어요</p>";
    const needles = ["결제한 사람만", /구매한 분만/];

    const found = phrasesIn(html, needles);

    expect(found).toEqual(needles);
  });

  it("env: br 이 든 루트를 phrasesIn 에 넘겨도 원본 루트의 br 요소와 텍스트가 그대로 남는다", () => {
    const html = "<p>결제한<br>사람만 열 수 있어요</p>";

    const after = withDocument(html, (document) => {
      phrasesIn(document.body, ["결제한 사람만"]);
      return { breaks: document.querySelectorAll("br").length, text: document.body.textContent };
    });

    expect(after).toEqual({ breaks: 1, text: "결제한사람만 열 수 있어요" });
  });

  it("env: 빈 문자열이나 공백만 있는 문자열 needle 을 넘기면 phrasesIn 이 던진다", () => {
    const withEmpty = () => phrasesIn("<p>x</p>", [""]);
    const withBlank = () => phrasesIn("<p>x</p>", ["문구", " \n"]);

    expect(withEmpty).toThrow("빈 문자열");
    expect(withBlank).toThrow("빈 문자열");
  });

  it("env: g 나 y 플래그가 붙은 정규식 needle 을 넘기면 phrasesIn 이 던진다", () => {
    const withGlobal = () => phrasesIn("<p>문구</p>", [/문구/g]);
    const withSticky = () => phrasesIn("<p>문구</p>", [/문구/y]);

    expect(withGlobal).toThrow("플래그");
    expect(withSticky).toThrow("플래그");
  });
});
