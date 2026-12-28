// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

import { type FetchHandler, type LandingSink, landingModeOf, recordLanding, withLanding } from "../landing-fetch";
import { capturingLandingDataset, htmlResponse, landingRequest, throwingLandingDataset } from "@/test-support/landing";

const UA_IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
const SEVEN_FIELDS = ["src_class", "utm_source", "utm_medium", "utm_campaign", "path_group", "locale", "ref_host"];

type Env = { LANDING?: LandingSink; LANDING_MODE?: string };

const isLandingHost = (host: string) => host === "crossfate.app";
const ctx = { waitUntil: () => {} };
const later = { ...ctx, wait: async () => {} };

function pageRequest(host = "crossfate.app") {
  return landingRequest({
    url: `https://${host}/type/x`,
    headers: { referer: "https://www.google.com/", "user-agent": UA_IPHONE },
  });
}

const okInner: FetchHandler<Env> = async () => htmlResponse();

describe("모드 읽기", () => {
  it("landingModeOf 는 빈값과 undefined 가 prod 이고 모르는 값은 off 다", () => {
    expect(landingModeOf(undefined)).toBe("prod");
    expect(landingModeOf("")).toBe("prod");
    expect(landingModeOf("prod")).toBe("prod");
    expect(landingModeOf("capture")).toBe("capture");
    expect(landingModeOf("off")).toBe("off");
    expect(landingModeOf("bogus")).toBe("off");
    expect(landingModeOf("PROD")).toBe("off");
  });
});

describe("recordLanding 모드별 쓰기", () => {
  it("off 는 쓰지 않고 prod 는 바인딩이 없으면 아무것도 하지 않는다", () => {
    const ds = capturingLandingDataset();
    const log: string[] = [];
    const deps = { ...later, isLandingHost, log: (line: string) => log.push(line) };

    recordLanding(pageRequest(), htmlResponse(), { ...deps, dataset: ds, mode: "off" });
    recordLanding(pageRequest(), htmlResponse(), { ...deps, dataset: null, mode: "prod" });
    expect(ds.points()).toHaveLength(0);
    expect(log).toEqual([]);

    recordLanding(pageRequest(), htmlResponse(), { ...deps, dataset: ds, mode: "prod" });
    expect(ds.points()).toHaveLength(1);
  });

  it("capture 는 호스트를 보지 않고 dataset 이 null 이어도 일곱 칸 줄만 낸다", () => {
    const log: string[] = [];
    const hostCheck = vi.fn(() => false);

    recordLanding(pageRequest("crossfate-preview.example.workers.dev"), htmlResponse(), {
      ...later,
      dataset: null,
      mode: "capture",
      isLandingHost: hostCheck,
      log: (line) => log.push(line),
    });

    expect(hostCheck).not.toHaveBeenCalled();
    expect(log).toHaveLength(1);
    const line = log[0] ?? "";
    expect(line.startsWith("landing_point ")).toBe(true);
    const parsed = JSON.parse(line.slice("landing_point ".length)) as Record<string, unknown>;
    expect(Object.keys(parsed)).toEqual(SEVEN_FIELDS);
  });

  it("log 가 던져도 recordLanding 은 던지지 않는다", () => {
    const deps = {
      ...later,
      dataset: throwingLandingDataset(),
      mode: "prod" as const,
      isLandingHost,
      log: () => {
        throw new Error("로그 쓰기 실패");
      },
    };

    expect(() => recordLanding(pageRequest(), htmlResponse(), deps)).not.toThrow();
  });
});

describe("withLanding 감싸개", () => {
  it("모르는 모드는 처리기마다 landing_mode_invalid 를 한 번만 낸다", async () => {
    const log: string[] = [];
    const ds = capturingLandingDataset();
    const env: Env = { LANDING: ds, LANDING_MODE: "bogus" };
    const invalidLines = () => log.filter((line) => line.includes("landing_mode_invalid"));

    const first = withLanding(okInner, { log: (line) => log.push(line) });
    await first(pageRequest(), env, ctx);
    await first(pageRequest(), env, ctx);
    await first(pageRequest(), env, ctx);
    expect(invalidLines()).toHaveLength(1);
    expect(log.some((line) => line.includes("bogus"))).toBe(false);
    expect(ds.points()).toHaveLength(0);

    const second = withLanding(okInner, { log: (line) => log.push(line) });
    await second(pageRequest(), env, ctx);
    expect(invalidLines()).toHaveLength(2);
  });

  it("LANDING_MODE 가 off 면 landing_mode_invalid 를 내지 않는다", async () => {
    const log: string[] = [];
    const wrapped = withLanding(okInner, { log: (line) => log.push(line) });

    await wrapped(pageRequest(), { LANDING_MODE: "off" }, ctx);

    expect(log).toEqual([]);
  });

  it("overrides 의 dataset: null 은 env.LANDING 보다 앞선다", async () => {
    const envDataset = capturingLandingDataset();
    const env: Env = { LANDING: envDataset };

    const forcedNull = withLanding(okInner, { dataset: null, isLandingHost, log: () => {} });
    await forcedNull(pageRequest(), env, ctx);
    expect(envDataset.points()).toHaveLength(0);

    const fromEnv = withLanding(okInner, { isLandingHost, log: () => {} });
    await fromEnv(pageRequest(), env, ctx);
    expect(envDataset.points()).toHaveLength(1);
  });

  it("overrides 없이 env 만 주면 prod 모드로 운영 호스트 요청만 쓴다", async () => {
    const envDataset = capturingLandingDataset();
    const wrapped = withLanding(okInner);

    await wrapped(pageRequest("crossfate-preview.example.workers.dev"), { LANDING: envDataset }, ctx);
    expect(envDataset.points()).toHaveLength(0);

    await wrapped(pageRequest(), { LANDING: envDataset }, ctx);
    expect(envDataset.points()).toHaveLength(1);
  });

  it("안쪽 처리기가 reject 하면 그대로 reject 하고 기록하지 않는다", async () => {
    const ds = capturingLandingDataset();
    const failure = new Error("안쪽 처리 실패");
    const failing: FetchHandler<Env> = async () => {
      throw failure;
    };
    const wrapped = withLanding(failing, { dataset: ds, mode: "prod", isLandingHost, log: () => {} });

    await expect(wrapped(pageRequest(), {}, ctx)).rejects.toBe(failure);
    expect(ds.points()).toHaveLength(0);
  });
});
