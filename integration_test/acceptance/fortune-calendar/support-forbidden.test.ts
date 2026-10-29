// @vitest-environment node
/**
 * 본문 금지 목록 도우미가 빈 사전을 알리고, 무료 문장에 든 조각을 빼고, 새는 글을 원문과 HTML 텍스트 양쪽에서 찾는지 확인한다.
 */

import { describe, expect, it } from "vitest";

import { buildPeriodForbidden, leakedIn, splitSentences } from "./support/forbidden";

describe("env: 금지 목록 만들기", () => {
  it("env: 재료가 모두 비면 라벨을 밝히고 조각 0개라고 던진다", () => {
    expect(() => buildPeriodForbidden("이번 주 상세", {})).toThrow("이번 주 상세: 금지 목록 조각 0개");
    expect(() => buildPeriodForbidden("이번 주 상세", { prose: [], exact: [], free: ["무료 문장"] })).toThrow("조각 0개");
  });

  it("env: 모든 조각이 무료 문장 안에 들어 있으면 뺀 뒤 남은 조각이 없어 던진다", () => {
    const free = ["이번 주는 새로운 사람을 만나기 좋은 흐름이에요."];

    const build = () => buildPeriodForbidden("이번 주 상세", { prose: ["새로운 사람을 만나기 좋은 흐름이에요."], free });

    expect(build).toThrow("조각 0개");
  });

  it("env: 무료 문장 안에 든 조각은 빼고 나머지는 남기며 뺀 조각을 따로 알려 준다", () => {
    const free = ["오늘의 한 줄: 천천히 가도 도착해요."];

    const forbidden = buildPeriodForbidden("올해 상세", {
      prose: ["천천히 가도 도착해요. 올해 하반기에는 결정을 미루지 않는 편이 낫습니다."],
      free,
    });

    expect(forbidden.removed).toEqual(["천천히 가도 도착해요."]);
    expect(forbidden.fragments).toEqual(["올해 하반기에는 결정을 미루지 않는 편이 낫습니다."]);
  });

  it("env: 무료 문장이 조각 안에 들어 있는 반대 방향은 빼지 않는다", () => {
    const longer = "천천히 가도 도착해요 그리고 올해 하반기에는 결정을 미루지 마세요.";

    const forbidden = buildPeriodForbidden("올해 상세", { prose: [longer], free: ["천천히 가도 도착해요"] });

    expect(forbidden.fragments).toEqual([longer]);
    expect(forbidden.removed).toEqual([]);
  });

  it("env: 열 글자 문장은 남기고 아홉 글자 문장은 버린다", () => {
    const ten = "가나다라마바사아자차"; // 10자
    const nine = "가나다라마바사아자"; // 9자

    const forbidden = buildPeriodForbidden("경계", { prose: [nine, ten] });

    expect(ten).toHaveLength(10);
    expect(nine).toHaveLength(9);
    expect(forbidden.fragments).toEqual([ten]);
  });

  it("env: 그대로 넣는 문자열은 길이와 상관없이 남고 빈 문자열은 던진다", () => {
    const forbidden = buildPeriodForbidden("로또", { exact: ["3 · 11 · 19 · 24 · 32 · 41", "[3,11,19,24,32,41]", "7"] });

    expect(forbidden.fragments).toEqual(["3 · 11 · 19 · 24 · 32 · 41", "[3,11,19,24,32,41]", "7"]);
    expect(() => buildPeriodForbidden("로또", { exact: [""] })).toThrow("빈 문자열");
  });

  it("env: 같은 조각이 여러 번 들어와도 한 번만 남는다", () => {
    const forbidden = buildPeriodForbidden("중복", { prose: ["같은 문장이 두 번 나온다. 같은 문장이 두 번 나온다."] });

    expect(forbidden.fragments).toEqual(["같은 문장이 두 번 나온다."]);
  });

  it("env: 마침표와 느낌표와 물음표 뒤 공백에서 문장을 나눈다", () => {
    expect(splitSentences("하나다. 둘이다! 셋인가? 넷이다.")).toEqual(["하나다.", "둘이다!", "셋인가?", "넷이다."]);
  });
});

describe("env: 새는 글 찾기", () => {
  const forbidden = buildPeriodForbidden("이번 주 상세", {
    prose: ['그는 "다음 주에 만나자"고 말했다.'],
    exact: ["3 · 11 · 19 · 24 · 32 · 41", "[3,11,19,24,32,41]"],
  });

  it("env: 응답 원문에 조각이 그대로 있으면 그 조각을 돌려준다", () => {
    const found = leakedIn(forbidden, "앞글 3 · 11 · 19 · 24 · 32 · 41 뒷글");

    expect(found).toEqual(["3 · 11 · 19 · 24 · 32 · 41"]);
  });

  it("env: HTML 엔티티로 바뀐 따옴표 문장도 텍스트로 풀어 찾아내고 JSON 이스케이프 꼴도 찾아낸다", () => {
    const html = "<p>그는 &quot;다음 주에 만나자&quot;고 말했다.</p>";
    const json = JSON.stringify({ body: '그는 "다음 주에 만나자"고 말했다.' });

    expect(leakedIn(forbidden, html)).toEqual(['그는 "다음 주에 만나자"고 말했다.']);
    expect(leakedIn(forbidden, json)).toEqual(['그는 "다음 주에 만나자"고 말했다.']);
  });

  it("env: 로또 JSON 배열 꼴은 숫자 사이 공백 없이 쓴 문자열에서 찾아낸다", () => {
    const found = leakedIn(forbidden, '{"lines":[[3,11,19,24,32,41]]}');

    expect(found).toEqual(["[3,11,19,24,32,41]"]);
  });

  it("env: 금지 조각이 없는 응답은 빈 배열을 돌려주고 같은 조각을 넣으면 찾아낸다", () => {
    const clean = "<main>이번 주 한 줄 운세만 있다</main>";

    expect(leakedIn(forbidden, clean)).toEqual([]);
    expect(leakedIn(forbidden, `${clean}<p>3 · 11 · 19 · 24 · 32 · 41</p>`)).toHaveLength(1);
  });

  it("env: 금지 조각을 빈 배열로 넘기면 누출 없음으로 답하지 않고 던진다", () => {
    expect(() => leakedIn([], "<p>아무 본문</p>")).toThrow(/조각 0개/);
  });
});
