import type { BirthInput } from "@crossfate/engines";
import { describe, expect, it } from "vitest";

import type { SmokeMarker } from "../../server/smoke-marker/marker";
import type { StoredReading } from "../db/types";
import { addGenderReading, genderPickView, readPickRequest, type GenderPickDeps } from "../genderPick";

describe("성별 고르기 구획을 보일지 정하는 판정", () => {
  it("성별이 없는 결과를 만든 브라우저에는 성별 고르기 구획을 보인다", () => {
    expect(genderPickView({ hasLuckReport: false, hasGender: false, owner: true })).toBe("pick");
  });

  it("성별이 없는 결과라도 링크로 들어온 사람에게는 아무것도 보이지 않는다", () => {
    expect(genderPickView({ hasLuckReport: false, hasGender: false, owner: false })).toBe("none");
  });

  it("상세 리포트가 있는 결과는 소유자든 아니든 결제 구획을 보인다", () => {
    expect(genderPickView({ hasLuckReport: true, hasGender: true, owner: true })).toBe("paywall");
    expect(genderPickView({ hasLuckReport: true, hasGender: true, owner: false })).toBe("paywall");
  });

  it("리포트가 없는데 성별이 있는 어긋난 결과는 소유자에게도 아무것도 보이지 않는다", () => {
    expect(genderPickView({ hasLuckReport: false, hasGender: true, owner: true })).toBe("none");
  });
});

describe("성별 고르기 폼 요청 읽기", () => {
  it("생년월일·시간·출생지 칸이 함께 와도 요청에는 결과 아이디와 성별만 담긴다", () => {
    const form = new FormData();
    form.set("readingId", "abc");
    form.set("gender", "female");
    form.set("date", "1999-01-01");
    form.set("time", "03:00");
    form.set("placeCity", "부산");

    expect(Object.keys(readPickRequest(form)).sort()).toEqual(["gender", "readingId"]);
  });

  it("결과 아이디는 앞뒤 공백을 떼고 칸이 없으면 빈 문자열로 읽는다", () => {
    const withSpaces = new FormData();
    withSpaces.set("readingId", "  abc ");
    withSpaces.set("gender", "male");

    expect(readPickRequest(withSpaces)).toEqual({ readingId: "abc", gender: "male" });
    expect(readPickRequest(new FormData())).toEqual({ readingId: "", gender: "" });
  });
});

const OLD_ID = "old-id";

/** 성별 없이 만든 옛 결과. 테스트마다 새로 만들어 서로 영향을 주지 않게 한다. */
function oldReading(overrides: Partial<StoredReading> = {}): StoredReading {
  const input: BirthInput = {
    date: "1988-12-01",
    time: "07:30",
    lat: 37.5665,
    lon: 126.978,
    tzOffsetMinutes: 540,
  };
  return { id: OLD_ID, nickname: "지민", input, createdAt: "2026-10-01T00:00:00.000Z", ...overrides };
}

/**
 * 소유 쿠키와 저장소를 메모리로 흉내 낸 인자 묶음.
 * 새로 저장한 결과는 `new-1`, `new-2` 순으로 아이디를 받고 부른 인자를 `calls` 에 남긴다.
 */
function fakeDeps(options: { owner: boolean; rows: StoredReading[] }) {
  const rows = [...options.rows];
  const calls = {
    getReading: [] as string[],
    saveReading: [] as { input: BirthInput; nickname: string | undefined; marker: SmokeMarker | null | undefined }[],
    grantOwnership: [] as string[],
  };
  const deps: GenderPickDeps = {
    async isOwner() {
      return options.owner;
    },
    async getReading(id) {
      calls.getReading.push(id);
      return rows.find((row) => row.id === id) ?? null;
    },
    async saveReading(input, nickname, marker) {
      calls.saveReading.push({ input, nickname, marker });
      const row: StoredReading = {
        id: `new-${calls.saveReading.length}`,
        nickname,
        input,
        createdAt: "2026-10-09T00:00:00.000Z",
      };
      rows.push(row);
      return row;
    },
    async grantOwnership(id) {
      calls.grantOwnership.push(id);
    },
  };
  return { deps, calls, rows };
}

function expectNothingTouched(calls: ReturnType<typeof fakeDeps>["calls"]) {
  expect(calls.getReading).toEqual([]);
  expect(calls.saveReading).toEqual([]);
  expect(calls.grantOwnership).toEqual([]);
}

describe("성별을 더한 새 결과 만들기", () => {
  it("소유자가 아니면 거절하고 저장소를 한 번도 부르지 않는다", async () => {
    const { deps, calls } = fakeDeps({ owner: false, rows: [oldReading()] });

    const result = await addGenderReading({ readingId: OLD_ID, gender: "female" }, deps);

    expect(result).toEqual({ ok: false, code: "not_owner" });
    expectNothingTouched(calls);
  });

  it("결과 아이디가 비어 있으면 소유자 확인이 통과하는 환경에서도 거절한다", async () => {
    const { deps, calls } = fakeDeps({ owner: true, rows: [oldReading()] });

    const result = await addGenderReading({ readingId: "", gender: "female" }, deps);

    expect(result).toEqual({ ok: false, code: "not_owner" });
    expectNothingTouched(calls);
  });

  it("성별이 비었거나 대소문자가 다르면 성별 오류로 거절하고 저장하지 않는다", async () => {
    for (const gender of ["", "MALE"]) {
      const { deps, calls } = fakeDeps({ owner: true, rows: [oldReading()] });

      const result = await addGenderReading({ readingId: OLD_ID, gender }, deps);

      expect(result).toEqual({ ok: false, code: "bad_gender" });
      expect(calls.saveReading).toEqual([]);
      expect(calls.grantOwnership).toEqual([]);
    }
  });

  it("없는 결과 아이디면 결과를 찾지 못했다고 거절하고 저장하지 않는다", async () => {
    const { deps, calls } = fakeDeps({ owner: true, rows: [oldReading()] });

    const result = await addGenderReading({ readingId: "gone", gender: "female" }, deps);

    expect(result).toEqual({ ok: false, code: "not_found" });
    expect(calls.saveReading).toEqual([]);
    expect(calls.grantOwnership).toEqual([]);
  });

  it("소유자가 성별을 고르면 옛 입력에 성별만 더한 새 결과가 한 번 저장된다", async () => {
    const old = oldReading();
    const { deps, calls } = fakeDeps({ owner: true, rows: [old] });

    const result = await addGenderReading({ readingId: OLD_ID, gender: "female" }, deps);

    expect(calls.saveReading).toHaveLength(1);
    expect(calls.saveReading[0]!.input).toEqual({ ...old.input, gender: "female" });
    expect(result).toEqual({ ok: true, id: "new-1", created: true });
  });

  it("닉네임이 있는 결과는 닉네임을 그대로 옮겨 새 결과를 만든다", async () => {
    const { deps, calls } = fakeDeps({ owner: true, rows: [oldReading({ nickname: "지민" })] });

    await addGenderReading({ readingId: OLD_ID, gender: "male" }, deps);

    expect(calls.saveReading[0]!.nickname).toBe("지민");
  });

  it("닉네임이 없는 결과는 닉네임 없이 새 결과를 만든다", async () => {
    const { deps, calls } = fakeDeps({ owner: true, rows: [oldReading({ nickname: undefined })] });

    await addGenderReading({ readingId: OLD_ID, gender: "male" }, deps);

    expect(calls.saveReading).toHaveLength(1);
    expect(calls.saveReading[0]!.nickname).toBeUndefined();
  });

  it("표지를 받으면 새 결과 저장이 그 표지를 셋째 인자로 받는다", async () => {
    const marker = { runId: "20261115T000000Z-ab12cd" };
    const { deps, calls } = fakeDeps({ owner: true, rows: [oldReading()] });

    await addGenderReading({ readingId: OLD_ID, gender: "female" }, deps, marker);

    expect(calls.saveReading).toHaveLength(1);
    expect(calls.saveReading[0]!.marker).toBe(marker);
  });

  it("표지를 받지 않으면 새 결과 저장이 셋째 인자로 null 을 받는다", async () => {
    const { deps, calls } = fakeDeps({ owner: true, rows: [oldReading()] });

    await addGenderReading({ readingId: OLD_ID, gender: "female" }, deps);

    expect(calls.saveReading).toHaveLength(1);
    expect(calls.saveReading[0]!.marker).toBeNull();
  });

  it("새 결과를 만들어도 옛 결과의 저장된 입력에는 성별이 생기지 않는다", async () => {
    const old = oldReading();
    const before = { ...old.input };
    const { deps } = fakeDeps({ owner: true, rows: [old] });

    await addGenderReading({ readingId: OLD_ID, gender: "female" }, deps);

    expect(old.input).toEqual(before);
    expect(old.input.gender).toBeUndefined();
  });

  it("새 결과의 소유 쿠키를 새 아이디로 한 번 준다", async () => {
    const { deps, calls } = fakeDeps({ owner: true, rows: [oldReading()] });

    await addGenderReading({ readingId: OLD_ID, gender: "female" }, deps);

    expect(calls.grantOwnership).toEqual(["new-1"]);
  });

  it("이미 성별이 있는 결과는 새 결과를 만들지 않고 같은 아이디를 돌려준다", async () => {
    const withGender = oldReading({ input: { date: "1988-12-01", gender: "male" } });
    const { deps, calls } = fakeDeps({ owner: true, rows: [withGender] });

    const result = await addGenderReading({ readingId: OLD_ID, gender: "female" }, deps);

    expect(result).toEqual({ ok: true, id: OLD_ID, created: false });
    expect(calls.saveReading).toEqual([]);
    expect(calls.grantOwnership).toEqual([]);
  });
});
