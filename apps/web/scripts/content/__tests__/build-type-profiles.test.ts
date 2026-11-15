import { describe, expect, it, vi } from "vitest";

import { serializeTypeProfiles, TYPE_PROFILES_PATH, TYPE_PROFILE_SCAN } from "@/server/type-pages/type-profiles";
import type { TypeProfilesFile } from "@/server/type-pages/type-profiles";

import { GENERATED_FILE, runBuildTypeProfiles } from "../build-type-profiles";

/** 유형 하나만 든 작은 통계다. 체계별 최대 끌림은 `maxLift` 로 바꿔 넣는다. */
function fakeFile(maxLift: Partial<TypeProfilesFile["maxLiftBySystem"]> = {}): TypeProfilesFile {
  return {
    version: 1,
    scan: TYPE_PROFILE_SCAN,
    totalInputs: 10,
    maxLiftBySystem: { saju: 2, western: 2, numerology: 2, thai: 2, ...maxLift },
    types: {
      가: {
        typeKey: "가",
        inputs: 10,
        systems: { saju: [], western: [], numerology: [], thai: [] },
        leading: { saju: ["jeong", "gap"], western: ["aquarius"], numerology: ["7"], thai: ["tue"] },
        examples: [{ date: "1992-02-11", gender: null }],
      },
    },
  };
}

function fakeDeps(file: TypeProfilesFile, existing = "") {
  return { build: () => file, readText: vi.fn(() => existing), writeText: vi.fn() };
}

describe("runBuildTypeProfiles", () => {
  it("인자 없이 돌리면 직렬화한 결과를 생성 파일 경로에 쓰고 wrote 바이트 수를 낸다", async () => {
    const file = fakeFile();
    const deps = fakeDeps(file);
    const result = await runBuildTypeProfiles([], deps);
    const text = serializeTypeProfiles(file);
    expect(deps.writeText).toHaveBeenCalledExactlyOnceWith(GENERATED_FILE, text);
    expect(result.exitCode).toBe(0);
    expect(result.stdout.at(-1)).toBe(`wrote ${Buffer.byteLength(text)}`);
  });

  it("유형마다 한 줄에 네 체계의 끌린 값과 입력 수와 예시 수를 낸다", async () => {
    const result = await runBuildTypeProfiles([], fakeDeps(fakeFile()));
    expect(result.stdout[0]).toBe("가 | 사주 정화·갑목 | 서양 점성술 물병자리 | 수비학 7 | 태국 점성술 화요일 | 입력 10 | 예시 1");
  });

  it("--check 는 파일이 계산 결과와 같으면 OK 로 끝내고 아무것도 쓰지 않는다", async () => {
    const file = fakeFile();
    const deps = fakeDeps(file, serializeTypeProfiles(file));
    const result = await runBuildTypeProfiles(["--check"], deps);
    expect(result.exitCode).toBe(0);
    expect(result.stdout.at(-1)).toBe("OK");
    expect(deps.writeText).not.toHaveBeenCalled();
  });

  it("--check 는 파일이 계산 결과와 한 글자라도 다르면 종료 코드 1 로 끝내고 아무것도 쓰지 않는다", async () => {
    const file = fakeFile();
    const deps = fakeDeps(file, `${serializeTypeProfiles(file)} `);
    const result = await runBuildTypeProfiles(["--check"], deps);
    expect(result.exitCode).toBe(1);
    expect(result.stdout).not.toContain("OK");
    expect(deps.writeText).not.toHaveBeenCalled();
  });

  it("체계 최대 끌림이 정확히 1.1 이면 경고 없이 쓰고 1.0999 이면 weak_system 줄을 내고 쓰지 않는다", async () => {
    const edge = fakeDeps(fakeFile({ saju: 1.1 }));
    const passed = await runBuildTypeProfiles([], edge);
    expect(passed.exitCode).toBe(0);
    expect(passed.stderr).toEqual([]);

    const weakDeps = fakeDeps(fakeFile({ saju: 1.0999 }));
    const weak = await runBuildTypeProfiles([], weakDeps);
    expect(weak.exitCode).toBe(1);
    expect(weak.stderr).toEqual(["weak_system saju 1.0999"]);
    expect(weakDeps.writeText).not.toHaveBeenCalled();
  });

  it("--check 도 최대 끌림이 1.1 보다 작은 체계가 있으면 weak_system 으로 종료 코드 1 이다", async () => {
    const file = fakeFile({ thai: 1.05 });
    const result = await runBuildTypeProfiles(["--check"], fakeDeps(file, serializeTypeProfiles(file)));
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toEqual(["weak_system thai 1.05"]);
  });

  it("모르는 인자를 주면 종료 코드 1 이고 아무것도 쓰지 않는다", async () => {
    const deps = fakeDeps(fakeFile());
    const result = await runBuildTypeProfiles(["--force"], deps);
    expect(result.exitCode).toBe(1);
    expect(deps.writeText).not.toHaveBeenCalled();
  });

  it("생성 파일 경로는 서버 모듈이 읽는 경로와 같은 파일이다", () => {
    expect(GENERATED_FILE.endsWith(TYPE_PROFILES_PATH)).toBe(true);
  });
});

// `node build-type-profiles.ts --check` 와 같은 대조를 필수 게이트에서 돈다.
// 65,745 입력을 실제로 훑어 직렬화한 글이 커밋된 생성 파일과 같은 바이트인지 본다.
// 엔진이나 끌림 규칙이 바뀌어 다르면 `corepack pnpm test apps/web/scripts/content -u` 나
// `node apps/web/scripts/content/build-type-profiles.ts` 로 파일을 다시 쓴다(둘은 같은 글을 쓴다).
describe("type profiles generated file", () => {
  it("실제 계산 결과에 끌림이 약한 체계가 없고 생성 파일과 같은 바이트다", async () => {
    const written: string[] = [];
    const result = await runBuildTypeProfiles([], { writeText: (_path, text) => written.push(text) });
    expect(result.stderr).toEqual([]);
    expect(result.exitCode).toBe(0);
    expect(written).toHaveLength(1);
    await expect(written[0]).toMatchFileSnapshot(GENERATED_FILE);
  }, 120_000);
});
