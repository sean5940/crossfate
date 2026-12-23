// 만세력·오늘의 일진·택일 라우트가 한국어에서만 열리는지 본다(ADR-0081).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import IljinPage, { generateMetadata as iljinMetadata } from "@/app/[locale]/iljin/page";
import MansePage, { generateMetadata as manseMetadata } from "@/app/[locale]/manse/page";
import TaekilPage, { generateMetadata as taekilMetadata } from "@/app/[locale]/taekil/page";

vi.mock("server-only", () => ({}));
vi.setConfig({ testTimeout: 60_000 });

const NOT_FOUND = { digest: "NEXT_HTTP_ERROR_FALLBACK;404" };

function paramsOf(locale: string) {
  return { params: Promise.resolve({ locale }) };
}

beforeEach(() => {
  // 영어를 켜야 「꺼진 언어라서 404」 가 아니라 「한국어 전용이라서 404」 를 본다.
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe.each([
  ["/manse", "만세력", MansePage, manseMetadata],
  ["/iljin", "오늘의 일진", IljinPage, iljinMetadata],
  ["/taekil", "택일", TaekilPage, taekilMetadata],
] as const)("%s 라우트", (_path, name, Page, generateMetadata) => {
  it("한국어로 열면 화면을 내고 제목은 도구 이름이다", async () => {
    await expect(Page(paramsOf("ko"))).resolves.toBeTruthy();
    expect((await generateMetadata(paramsOf("ko"))).title).toBe(name);
  });

  it("영어가 켜져 있어도 영어로 열면 404 오류를 던진다", async () => {
    await expect(Page(paramsOf("en"))).rejects.toMatchObject(NOT_FOUND);
    await expect(generateMetadata(paramsOf("en"))).rejects.toMatchObject(NOT_FOUND);
  });
});
