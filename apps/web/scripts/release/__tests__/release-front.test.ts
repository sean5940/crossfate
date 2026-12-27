import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { createFrontLane } from "../front-lane";
import { finishFront } from "../run";
import type { ReleaseConfig } from "../types";

const OFF = "00000000-0000-0000-0000-00000000000f";
const ON = "00000000-0000-0000-0000-0000000000aa";
const FRESH_OFF = "00000000-0000-0000-0000-0000000000ff";
const BACK = "back-1";
let dir: string;
beforeEach(() => void (dir = mkdtempSync(join(tmpdir(), "front-lane-"))));
afterEach(() => rmSync(dir, { recursive: true, force: true }));

/** 앞단과 뒤의 활성 판을 기억하는 대역이다. `fail` 에 적은 글이 든 명령은 실패한다. */
function world(options: { active?: string; back?: string; backAfterShow?: string; fail?: string[]; failOnce?: string; steps?: string[]; offVersion?: string } = {}) {
  const state = { front: options.active ?? ON, back: options.back ?? BACK, calls: [] as string[] };
  const runner = {
    async run(_command: string, args: readonly string[]) {
      const line = args.join(" ");
      state.calls.push(line);
      if (options.failOnce && line.includes(options.failOnce) && state.calls.filter((call) => call.includes(options.failOnce!)).length === 1) return { code: 1, stdout: "", stderr: "한 번 안 됨" };
      if (options.fail?.some((text) => line.includes(text))) return { code: 1, stdout: "", stderr: "안 됨" };
      if (line.includes("deployments status")) {
        const id = line.includes("--config") ? state.front : state.back;
        return { code: 0, stdout: JSON.stringify({ versions: [{ version_id: id, percentage: 100 }] }), stderr: "" };
      }
      const shown = /versions deploy (\S+)@100%/.exec(line);
      if (shown) state.front = shown[1]!;
      if (shown?.[1] === ON) state.back = options.backAfterShow ?? state.back;
      if (line.includes("versions upload")) return { code: 0, stdout: `Worker Version ID: ${line.includes("--tag off") ? FRESH_OFF : ON}`, stderr: "" };
      return { code: 0, stdout: line.includes("compare") ? "같음 34, 다름 0, 오늘 낼 것 없음 0" : "", stderr: "" };
    },
  };
  const config = {
    productionOrigin: "https://crossfate.app",
    front: { enabled: true, offVersion: options.offVersion ?? OFF, attachedSteps: options.steps ?? ["guides"] },
  } as ReleaseConfig;
  return { state, lane: createFrontLane({ runner, config, env: {}, cwd: "/", dir })! };
}

describe("앞단 끄기", () => {
  it("저장소의 설정은 꺼져 있어 배포가 앞단 일을 건너뛴다", () => {
    const config = JSON.parse(readFileSync(new URL("../../../release.config.json", import.meta.url), "utf8")) as ReleaseConfig;
    expect(config.front).toEqual({ enabled: false, offVersion: "", attachedSteps: [] });
    expect(createFrontLane({ runner: world().lane as never, config, env: {}, cwd: "/", dir })).toBeNull();
  });

  it("꺼진 판으로 바꾸고 이미 꺼졌으면 아무것도 바꾸지 않는다", async () => {
    const on = world();
    await on.lane.turnOff();
    expect(on.state.front).toBe(OFF);
    const off = world({ active: OFF });
    await off.lane.turnOff();
    expect(off.state.calls.some((line) => line.includes("versions deploy"))).toBe(false);
  });

  it("적어 둔 꺼진 판을 다시 낼 수 없으면 새로 올려 끈다", async () => {
    const { state, lane } = world({ fail: [`versions deploy ${OFF}`] });
    await lane.turnOff();
    expect(state.front).toBe(FRESH_OFF);
    expect(state.calls).toContain("pnpm exec wrangler versions upload --config front/wrangler.jsonc --tag off");
    // 같은 배포 안에서 다시 볼 때는 새 판을 꺼진 판으로 안다.
    const before = state.calls.length;
    await lane.turnOff();
    expect(state.calls).toHaveLength(before + 1);
  });

  it("끄지 못하거나 꺼진 판을 모르면 던진다", async () => {
    await expect(world({ fail: ["versions deploy"] }).lane.turnOff()).rejects.toThrow("안 됨");
    await expect(world({ offVersion: "" }).lane.turnOff()).rejects.toThrow("offVersion");
  });
});

describe("앞단 켜기", () => {
  it("견주고 올리고 열쇠를 다시 본 뒤에 켜고 답을 확인한다", async () => {
    const { state, lane } = world({ active: OFF });
    expect(await lane.capture("abc")).toBeNull();
    expect(await lane.turnOn("abc", BACK)).toBe(`켬 ${ON} (같음 34, 다름 0, 오늘 낼 것 없음 0)`);
    const order = ["front:capture", "front:version build", "front:version compare", "versions upload", "front:version key", "versions deploy", "front:version served"];
    const places = order.map((text) => state.calls.findIndex((line) => line.includes(text)));
    expect(places).toEqual([...places].sort((a, b) => a - b));
    expect(places).not.toContain(-1);
    expect(state.calls.at(-1)).toContain("--steps guides");
  });

  it.each([
    ["견주기", { fail: ["compare"] }],
    ["올리기", { fail: ["versions upload"] }],
    ["열쇠", { fail: ["front:version key"] }],
    ["뒤가 바뀜", { back: "back-2" }],
    ["만들기", { fail: ["front:version build"] }],
    ["붙인 길이 없음", { steps: [] }],
  ])("%s 에서 막히면 켜지 않는다", async (_name, options) => {
    const { state, lane } = world({ active: OFF, ...options });
    expect(await lane.turnOn("abc", BACK)).toMatch(/^꺼 둠\./);
    expect(state.front).toBe(OFF);
  });

  it("저장본은 한 번 실패하면 한 번 더 뜨고 또 실패하면 까닭을 돌려준다", async () => {
    const once = world({ failOnce: "front:capture" });
    expect(await once.lane.capture("abc")).toBeNull();
    expect(once.state.calls).toHaveLength(2);
    expect(await world({ fail: ["front:capture"] }).lane.capture("abc")).toContain("안 됨");
  });

  it("켠 답이 저장본과 다르면 바로 끈다", async () => {
    const { state, lane } = world({ active: OFF, fail: ["served"] });
    expect(await lane.turnOn("abc", BACK)).toMatch(/^켰다가 끔\./);
    expect(state.front).toBe(OFF);
  });

  it("켜는 사이에 겹쳐 돈 배포가 뒤를 바꿨으면 끈다", async () => {
    const { state, lane } = world({ active: OFF, backAfterShow: "back-2" });
    expect(await lane.turnOn("abc", BACK)).toMatch(/^켰다가 끔\. 뒤의 활성 판이 back-2/);
    expect(state.front).toBe(OFF);
  });

  it("끄지도 못하면 손으로 끄라고 적는다", async () => {
    const { lane } = world({ active: OFF, fail: ["served", `versions deploy ${OFF}`, "--tag off"] });
    expect(await lane.turnOn("abc", BACK)).toContain("손으로 꺼야 한다");
  });

  it("앞단 Worker 를 새로 만들거나 Route 를 바꾸는 명령을 부르지 않는다", async () => {
    const { state, lane } = world();
    await lane.turnOff();
    await lane.capture("abc");
    await lane.turnOn("abc", BACK);
    expect(state.calls.filter((line) => /wrangler (?!versions (upload|deploy) |deployments status )/.test(line))).toEqual([]);
  });

  it("감시에서 앞단이 실패했거나 저장본을 못 떴으면 켜지 않고 켜져 있던 것도 끈다", async () => {
    const { state, lane } = world({ active: ON });
    expect(await finishFront(lane, null, 2, "abc", BACK)).toContain("2건");
    expect(await finishFront(lane, "저장본을 뜨지 못했다", 0, "abc", BACK)).toContain("저장본을 뜨지 못했다");
    expect(state.front).toBe(OFF);
    expect(state.calls.some((line) => line.includes("versions upload"))).toBe(false);
  });
});
