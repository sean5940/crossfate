import { afterEach, describe, expect, it, vi } from "vitest";
import { currentMeasurementId, measurementIdFromEnv, setActiveMeasurementId } from "../measurement-id";

const read = (value: string | undefined) => measurementIdFromEnv({ GA4_MEASUREMENT_ID: value });

describe("measurementIdFromEnv", () => {
  it("G- 뒤에 대문자와 숫자 네 자가 오면 그 값을 돌려준다", () => {
    expect(read("G-AB12")).toBe("G-AB12");
  });

  it("G- 뒤가 세 자뿐이면 null 을 돌려준다", () => {
    expect(read("G-AB1")).toBeNull();
  });

  it("소문자가 섞이거나 앞뒤에 공백이 있으면 null 을 돌려준다", () => {
    expect([read("G-ab12cd"), read(" G-AB12CD"), read("G-AB12CD ")]).toEqual([null, null, null]);
  });

  it("값이 없거나 비어 있으면 null 을 돌려준다", () => {
    expect([read(undefined), read("")]).toEqual([null, null]);
  });
});

describe("currentMeasurementId", () => {
  afterEach(() => {
    setActiveMeasurementId(null);
    vi.unstubAllEnvs();
  });

  it("제공자가 측정 ID 를 정하면 환경값이 없어도 그 값을 돌려준다", () => {
    vi.stubEnv("GA4_MEASUREMENT_ID", "");
    setActiveMeasurementId("G-TEST1234");
    expect(currentMeasurementId()).toBe("G-TEST1234");
  });

  it("제공자가 정하지 않았으면 환경값을 돌려준다", () => {
    vi.stubEnv("GA4_MEASUREMENT_ID", "G-ENV12345");
    expect(currentMeasurementId()).toBe("G-ENV12345");
  });

  it("제공자도 환경값도 없으면 null 을 돌려준다", () => {
    vi.stubEnv("GA4_MEASUREMENT_ID", "");
    expect(currentMeasurementId()).toBeNull();
  });
});
