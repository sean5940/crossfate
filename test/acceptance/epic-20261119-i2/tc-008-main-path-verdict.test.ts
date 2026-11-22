// @vitest-environment node
/**
 * 본편 길 판정과 흉 문구 풀 인수 시험이다. TC-epic-20261119-i2-008 을 다룬다(oracle: integration).
 * `showsMainPath` 가 길·보통 네 단계에만 참인지, 흉 세 단계 문구 풀에 불태우기·가격이 없는지,
 * 일곱 단계 모든 풀이에 「오늘 해 볼 일」 글이 있는지 본다.
 *
 * 순수 함수 시험이라 저장소·시계를 쓰지 않는다. 흉 셋·길·보통 넷은 앞 증분 support 의 독립 상수다.
 * 관측 항목 (1)~(4) 는 `runSteps` 로 차례로 돌아 앞 항목이 실패해도 뒤 항목이 돈다.
 * (5) 는 알 수 없는 값으로 부르지 않는다는 제약이라 단언이 없다.
 */

import { describe, expect, it, vi } from "vitest";

import { OMIKUJI_VERSES_KO } from "@/content/omikuji/verses.ko";
import { HYUNG_GRADES, showsMainPath } from "@/server/omikuji/grades";
import { verseFor } from "@/server/omikuji/verses";

import { GRADES, HYUNG, NON_HYUNG, type Grade } from "../epic-20261119/support/constants";
import { runSteps } from "../omikuji-draw-i5/support/helpers";

vi.mock("server-only", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/node_modules/server-only/index.js", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const BURN = "불태";
const PRICE = /[0-9][0-9,]*\s*원/;

interface VerseItem {
  no: number;
  chojang: string;
  jungjang: string;
  jongjang: string;
  reading: string;
  todo: string;
  retired?: boolean;
}

/** 단계 `grade` 의 문구 항목 목록이다. 은퇴한 항목도 넣는다. */
function versesOf(grade: Grade): readonly VerseItem[] {
  return (OMIKUJI_VERSES_KO as unknown as Readonly<Record<Grade, readonly VerseItem[] | undefined>>)[grade] ?? [];
}

/** 항목 하나의 「오늘 해 볼 일」 글이다. `verseFor` 로 같은 번호의 항목을 다시 읽어 낸다. */
function todayTaskOf(grade: Grade, verse: VerseItem): string {
  const found = verseFor(grade, verse.no) as VerseItem | null;
  return found?.todo ?? "";
}

describe("TC-epic-20261119-i2-008 본편 길 판정과 흉 문구 풀", () => {
  it("TC-epic-20261119-i2-008 본편 길 판정은 길·보통 네 단계만 참이고 흉 단계 문구 풀에는 불태우기·가격이 없으며 일곱 단계 모든 풀이에 오늘 해 볼 일이 있다", async () => {
    expect([...HYUNG], "머리: 흉 단계 셋").toEqual(GRADES.filter((grade) => grade.includes("hyung")));
    expect([...NON_HYUNG], "머리: 길·보통 단계 넷").toEqual(GRADES.filter((grade) => !grade.includes("hyung")));

    await runSteps([
      [
        "(1) showsMainPath 는 길·보통 네 단계에 참이고 흉 세 단계에 거짓이다",
        () => {
          expect(
            GRADES.map((grade) => `${grade}:${String(showsMainPath(grade))}`),
            "(1) 단계별 showsMainPath",
          ).toEqual(GRADES.map((grade) => `${grade}:${String(NON_HYUNG.includes(grade))}`));
        },
      ],
      [
        "(2) HYUNG_GRADES 가 흉 세 단계와 같은 집합이다",
        () => {
          expect([...HYUNG_GRADES].sort(), "(2) HYUNG_GRADES").toEqual([...HYUNG].sort());
          expect(new Set(HYUNG_GRADES).size, "(2) HYUNG_GRADES 중복 없는 개수").toBe(HYUNG.length);
        },
      ],
      [
        "(3) 흉 세 단계 모든 항목의 시조·풀이·오늘 해 볼 일 글에 불태우기·가격이 없다",
        () => {
          const texts = HYUNG.flatMap((grade) =>
            versesOf(grade).flatMap((verse) =>
              [verse.chojang, verse.jungjang, verse.jongjang, verse.reading, verse.todo].map((text) => ({ at: `${grade} ${verse.no}번`, text: text ?? "" })),
            ),
          );
          expect(texts.length, "(3) 모은 흉 문구 수").toBeGreaterThan(0);
          expect(
            texts.filter(({ text }) => text.includes(BURN)).map(({ at, text }) => `${at}: ${text}`),
            `(3) ${BURN} 이 든 흉 문구`,
          ).toEqual([]);
          expect(
            texts.filter(({ text }) => PRICE.test(text)).map(({ at, text }) => `${at}: ${text}`),
            "(3) 가격 꼴이 든 흉 문구",
          ).toEqual([]);
        },
      ],
      [
        "(4) 일곱 단계 풀이 비어 있지 않고 모든 항목에 공백만이 아닌 오늘 해 볼 일 글이 있다",
        () => {
          expect(
            GRADES.filter((grade) => versesOf(grade).length === 0),
            "(4) 문구 풀이 빈 단계",
          ).toEqual([]);
          const blank = GRADES.flatMap((grade) =>
            versesOf(grade)
              .filter((verse) => todayTaskOf(grade, verse).trim() === "")
              .map((verse) => `${grade} ${verse.no}번`),
          );
          expect(blank, "(4) 오늘 해 볼 일 글이 비었거나 공백뿐인 항목").toEqual([]);
        },
      ],
    ]);
  });
});
