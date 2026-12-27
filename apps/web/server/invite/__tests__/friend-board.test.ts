// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

import { crossRead } from "@crossfate/axes";
import { computeAll, type BirthInput } from "@crossfate/engines";
import { birthCellSeasonView, buildProfile } from "@crossfate/narrate";

import type { MatchWithReadings, StoredReading } from "@/lib/store";
import { FIXED_READING_REFERENCE_TIME } from "@/server/reading-reference-time";

vi.mock("@/node_modules/server-only/index.js", () => ({}));

const { getReading, listMatchesOf } = vi.hoisted(() => ({ getReading: vi.fn(), listMatchesOf: vi.fn() }));
vi.mock("@/lib/store", () => ({ getReading, listMatchesOf }));
vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ get: () => undefined }) }));

import { buildFriendBoard, loadFriendBoard, type FriendBoardNames } from "../friend-board";
import { FRIEND_BOARD_LIMIT } from "../same-person";

const NAMES: FriendBoardNames = { locale: "ko", someone: "이름을 안 적은 사람", inviter: "초대한 사람" };
const BIRTH: BirthInput = { date: "1994-03-15", time: "07:20" };
const OTHER: BirthInput = { date: "1991-08-23" };

function reading(id: string, input: BirthInput, nickname?: string): StoredReading {
  return { id, input, nickname, createdAt: "2026-12-01T00:00:00.000Z" };
}
const me = (nickname?: string) => reading("me", BIRTH, nickname);

/** 저장소처럼 최근 것부터 낸다. 앞에 적은 사람이 더 최근에 봤다. `invitedMe` 면 내가 그 사람의 링크로 들어갔다. */
function matchesOf(self: StoredReading, others: readonly (StoredReading & { invitedMe?: boolean })[]): MatchWithReadings[] {
  return others.map((other, i) => ({
    id: `m-${other.id}`,
    createdAt: new Date(Date.UTC(2026, 11, 20) - i * 60_000).toISOString(),
    ...(other.invitedMe ? { a: other, b: self } : { a: self, b: other }),
  }));
}
const board = (self: StoredReading, others: Parameters<typeof matchesOf>[1], owned: string[] = []) =>
  buildFriendBoard(self, matchesOf(self, others), new Set(owned), NAMES);
const namesOf = (self: StoredReading, others: Parameters<typeof matchesOf>[1], owned?: string[]) =>
  board(self, others, owned).people.map((p) => p.name);

describe("내 시험 빼기", () => {
  it.each([
    ["나만 이름이 비었다", me(), reading("x", BIRTH, "현우"), []],
    ["상대만 이름이 비었다", me("지민"), reading("x", BIRTH), []],
    ["둘 다 이름이 비었다", me(), reading("x", BIRTH), []],
    ["이름이 같다", me("지민"), reading("x", BIRTH, " 지민 "), []],
    ["이름은 다르지만 내가 만든 결과다", me("지민"), reading("x", BIRTH, "현우"), ["x"]],
    ["시간은 다르지만 생일과 이름이 같다", me("지민"), reading("x", { date: BIRTH.date }, "지민"), []],
    ["열쇠 차례만 다르다", me(), reading("x", { time: "07:20", date: "1994-03-15" }), []],
  ] as const)("%s", (_name, self, other, owned) => {
    expect(namesOf(self, [other], [...owned])).toEqual([]);
  });

  it("생일이 같은 다른 이름의 친구는 남긴다", () => {
    expect(namesOf(me("지민"), [reading("x", BIRTH, "현우")])).toEqual(["현우님"]);
    expect(namesOf(me("지민"), [reading("x", { date: BIRTH.date }, "현우")])).toEqual(["현우님"]);
  });

  it("생일만 같고 둘 다 이름이 빈 사람은 남긴다", () => {
    expect(namesOf(me(), [reading("x", { date: BIRTH.date })])).toEqual(["이름을 안 적은 사람"]);
  });

  it("내가 만든 결과라도 생일이 다르면 남긴다", () => {
    expect(namesOf(me("지민"), [reading("x", OTHER, "엄마")], ["x"])).toEqual(["엄마님"]);
  });
});

describe("링크를 처음 만든 브라우저 안내", () => {
  it("남의 화면에 넣은 내 시험만 있으면 그 링크의 결과를 알려 준다", () => {
    const first = { ...reading("first", BIRTH, "지민"), invitedMe: true };
    expect(board(me("지민"), [first])).toMatchObject({ people: [], slots: [], elsewhere: "first" });
  });

  it("내 링크에 내가 시험한 것뿐이면 알릴 곳이 없다", () => {
    expect(board(me("지민"), [reading("x", BIRTH, "지민")]).elsewhere).toBeNull();
  });

  it("친구가 하나라도 있으면 알리지 않는다", () => {
    const first = { ...reading("first", BIRTH, "지민"), invitedMe: true };
    expect(board(me("지민"), [first, reading("x", OTHER, "현우")])).toMatchObject({ elsewhere: null });
  });
});

describe("사람 세기", () => {
  it("같은 이름과 같은 생일로 두 번 넣은 사람은 최근 궁합 하나만 남긴다", () => {
    const found = board(me(), [reading("new", OTHER, "현우"), reading("old", OTHER, "현우 "), reading("y", OTHER, "민지")]);
    expect(found.people.map((p) => p.matchId)).toEqual(["m-new", "m-y"]);
  });

  it("보이는 이름이 겹치면 먼저 본 사람부터 번호를 붙인다", () => {
    const people = [
      reading("c", { date: "1990-01-03" }),
      reading("b", { date: "1990-01-02" }, "민지"),
      reading("z", { date: "1990-01-09" }, "현우"),
      reading("a", { date: "1990-01-01" }, "민지"),
      reading("d", { date: "1990-01-04" }),
    ];
    expect(namesOf(me(), people)).toEqual(["이름을 안 적은 사람 2", "민지님 2", "현우님", "민지님 1", "이름을 안 적은 사람 1"]);
  });

  it("번호를 붙인 이름이 다른 사람의 이름과 같아지지 않는다", () => {
    const people = [
      reading("c", { date: "1990-01-03" }, "Sam"),
      reading("b", { date: "1990-01-02" }, "Sam 1"),
      reading("a", { date: "1990-01-01" }, "Sam"),
    ];
    const shown = buildFriendBoard(me(), matchesOf(me(), people), new Set(), { ...NAMES, locale: "en" }).people.map((p) => p.name);
    expect(shown).toEqual(["Sam 3", "Sam 1", "Sam 2"]);
  });

  it("나를 초대한 사람도 들어가고 이름이 비면 초대한 사람이라고 부른다", () => {
    expect(namesOf(me(), [{ ...reading("x", OTHER), invitedMe: true }])).toEqual(["초대한 사람"]);
    expect(namesOf(me(), [{ ...reading("x", OTHER, "현우"), invitedMe: true }])).toEqual(["현우님"]);
  });

  it("예전에 저장한 긴 이름과 줄바꿈이 든 이름을 다듬어 낸다", () => {
    expect(namesOf(me(), [reading("x", OTHER, "가".repeat(200))])).toEqual([`${"가".repeat(12)}님`]);
    expect(namesOf(me(), [reading("x", OTHER, "\u202e현\n우")])).toEqual(["현우님"]);
  });

  it("한 사람이면 이름에 번호가 붙지 않아 이름 뒤에 조사를 쓸 수 있다", () => {
    for (const other of [reading("x", OTHER), reading("x", OTHER, "민지"), { ...reading("x", OTHER), invitedMe: true }]) {
      expect(namesOf(me(), [other, { ...other, id: "again" }])[0]).not.toMatch(/\d$/);
    }
  });
});

describe("밖으로 나가는 값", () => {
  it("상대의 생년월일과 결과 아이디가 없다", () => {
    const people = [reading("secret-1", OTHER, "현우"), { ...reading("secret-2", { date: "1988-01-02" }), invitedMe: true }];
    const made = board(me("지민"), people);
    // 궁합 아이디(`m-…`)는 링크에 쓰여 나간다.
    const out = JSON.stringify(made).replaceAll(/"m-[^"]*"/g, "");
    expect(out).not.toMatch(/secret|1991|1988|1994/);
    expect(made.slots).toHaveLength(5);
  });

  it("그림은 궁합 화면이 쓰는 그 사람의 유형 그림이고 자리와 목록이 같은 그림을 쓴다", () => {
    const people = Array.from({ length: 12 }, (_, i) => reading(`p${i}`, { date: `19${80 + i}-0${(i % 9) + 1}-1${i % 9}` }, `친구${i}`));
    const made = board(me(), people);
    expect(made.people.map((p) => p.art)).toEqual(
      people.map((p) => buildProfile(crossRead(computeAll(p.input, FIXED_READING_REFERENCE_TIME)), undefined, "ko").typeArt),
    );
    const artOf = new Map(made.people.map((p) => [p.name, p.art]));
    for (const { people: placed } of made.slots) for (const { name, art } of placed) expect(art).toBe(artOf.get(name));
  });

  it("태어난 계절과 띠가 담긴 별명이 없다", () => {
    const out = JSON.stringify(board(me("지민"), [reading("x", OTHER, "현우")]));
    const season = birthCellSeasonView(OTHER, "ko");
    expect(season).not.toBeNull();
    expect(out).not.toContain(season!.name);
  });

  it("사람마다 한 줄이 있고 두 번 셈해도 같다", () => {
    const people = Array.from({ length: 12 }, (_, i) => reading(`p${i}`, { date: `19${80 + i}-0${(i % 9) + 1}-1${i % 9}` }, `친구${i}`));
    const first = board(me(), people);
    expect(first.people.every((p) => p.line !== undefined)).toBe(true);
    expect(board(me(), people)).toEqual(first);
  });

  it("읽을 수 있는 만큼 꽉 차면 그렇다고 알린다", () => {
    const same = (n: number) => Array.from({ length: n }, (_, i) => reading(`p${i}`, OTHER, "현우"));
    expect(board(me(), same(FRIEND_BOARD_LIMIT)).capped).toBe(true);
    expect(board(me(), same(FRIEND_BOARD_LIMIT - 1)).capped).toBe(false);
  });
});

describe("loadFriendBoard", () => {
  beforeEach(() => {
    listMatchesOf.mockReset();
    getReading.mockReset().mockImplementation(async (id: string) => (id === "me" ? me() : null));
  });

  it("이 결과 하나에 걸린 궁합만 200건까지 읽는다", async () => {
    listMatchesOf.mockResolvedValue(matchesOf(me(), [reading("x", OTHER, "현우")]));
    expect((await loadFriendBoard("me", NAMES))?.people.map((p) => p.name)).toEqual(["현우님"]);
    expect(listMatchesOf.mock.calls).toEqual([["me", 200]]);
  });

  it("지운 결과면 null 을 낸다", async () => {
    listMatchesOf.mockResolvedValue([]);
    expect(await loadFriendBoard("gone", NAMES)).toBeNull();
  });

  it("저장소가 던지면 로그를 남기고 null 을 낸다", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    listMatchesOf.mockRejectedValue(new Error("읽기 실패"));
    expect(await loadFriendBoard("me", NAMES)).toBeNull();
    expect(log).toHaveBeenCalledOnce();
    log.mockRestore();
  });
});
