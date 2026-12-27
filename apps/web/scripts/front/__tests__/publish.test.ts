import { describe, expect, it } from "vitest";

import { snapshotAssetPath, type FrontTable } from "../../../front/table";
import { decideEntry, withLocaleOutcome } from "../../../lib/geo/entry-gate";
import { assertFresh, compareMoves, comparePages, firstDifference, frontConfig, onlySteps, readFrontConfig, readSnapKey, type Ask } from "../publish";
import { digest } from "../snapshot";

const NOW = 1_000;
const HTML = "<html>글</html>";
const FILE = digest(HTML);
const part = { from: 0, until: 2_000, file: FILE, styled: null, headers: 0 };
const TABLE: FrontTable = {
  state: "on", build: "B", key: "K", expiresAt: 2_000, hosts: ["crossfate.app"], switches: {},
  headers: [[["vary", "rsc, next-url"], ["content-type", "text/html"]]],
  pages: { "/guides": [part], "/birth": [part], "/santong": [{ ...part, from: 1_500 }] },
};
const answer = (body = HTML, headers: Record<string, string> = {}, status = 200) =>
  new Response(body, { status, headers: { "content-type": "text/html", vary: "rsc, next-url, accept-encoding", ...headers } });
const compare = (served: boolean, get: Ask) =>
  comparePages({ table: TABLE, readFile: () => HTML, origin: "https://crossfate.app", served, nowMs: NOW, get });

describe("저장본과 받은 화면 견주기", () => {
  it("뒤를 볼 때는 앞단을 건너뛰는 표지와 점검 표지를 단다", async () => {
    const seen: Record<string, string>[] = [];
    const got = await compare(false, async (_url, headers) => (seen.push(headers), answer()));
    expect(got).toEqual({ same: ["/birth", "/guides"], different: {}, absent: ["/santong"] });
    expect(seen.every((headers) => headers["x-crossfate-live"] === "1" && headers["x-crossfate-smoke"] === "1")).toBe(true);
  });

  it("켠 뒤에는 앞단이 낸 답만 같다고 본다", async () => {
    expect((await compare(true, async () => answer(HTML, { "x-crossfate-front": "hit" }))).same).toHaveLength(2);
    expect((await compare(true, async () => answer())).different["/guides"]).toBe("앞단이 내지 않음: 표지 없음");
  });

  it("켠 뒤에는 브라우저가 받는 모양 넣은 사본도 본다", async () => {
    const styled = "<html>모양과 글</html>";
    const table = { ...TABLE, pages: { "/guides": [{ ...part, styled: digest(styled) }] } };
    const ask = (served: boolean, body: string) =>
      comparePages({
        table, readFile: () => styled, origin: "https://crossfate.app", served, nowMs: NOW,
        get: async (_url, headers) => answer(headers["sec-fetch-dest"] === "document" ? body : HTML, { "x-crossfate-front": "hit" }),
      });
    expect((await ask(true, styled)).same).toEqual(["/guides"]);
    expect((await ask(true, HTML)).different["/guides"]).toContain("모양을 넣은 사본: 글이 다름");
    // 뒤는 사본을 내지 않으므로 뒤와 견줄 때는 묻지 않는다.
    expect((await ask(false, HTML)).same).toEqual(["/guides"]);
  });

  it.each<[string, () => Response, string]>([
    ["글", () => answer("<html>다</html>"), "글이 다름"],
    ["상태", () => answer(HTML, {}, 503), "상태 503"],
    ["머리글", () => answer(HTML, { vary: "rsc" }), "머리글 vary 이 다름"],
  ])("%s 이 다르면 까닭을 남긴다", async (_name, get, why) => {
    expect((await compare(false, async () => get())).different["/guides"]).toContain(why);
  });

  it("부르지 못한 쪽도 다른 것으로 센다", async () => {
    const got = await compare(false, () => Promise.reject(new Error("끊김")));
    expect(got.different["/guides"]).toBe("부르지 못함: 끊김");
  });

  it("처음 달라지는 자리를 적는다", () => {
    expect(firstDifference("abc", "abd")).toContain("2번째 글자");
  });
});

describe("켜기 앞의 확인", () => {
  const day = 86_400_000;
  it("빌드가 다르거나 하루 안에 끝나면 던진다", () => {
    expect(() => assertFresh({ build: "A", expiresAt: 3 * day }, { build: "B" }, 0)).toThrow("빌드");
    expect(() => assertFresh({ build: "B", expiresAt: day - 1 }, { build: "B" }, 0)).toThrow("하루");
    expect(() => assertFresh({ build: "B", expiresAt: 2 * day }, { build: "B" }, 0)).not.toThrow();
  });

  it("열쇠를 만들지 못한 답이면 던진다", async () => {
    await expect(readSnapKey("https://x", async () => new Response("{}", { status: 503 }))).rejects.toThrow("503");
  });

  it("붙인 단계의 쪽만 남긴다", () => {
    expect(Object.keys(onlySteps(TABLE, ["guides"]).pages)).toEqual(["/guides"]);
    expect(Object.keys(onlySteps(TABLE, ["guides", "tools"]).pages)).toEqual(["/guides", "/birth", "/santong"]);
  });
});

describe("켜진 판의 설정", () => {
  it.each([["production", "crossfate-front", "crossfate", false], ["preview", "crossfate-front-preview", "crossfate-preview", true]] as const)(
    "%s 은 제 이름과 제 뒤를 쓰고 Route 와 저장소가 없다",
    (env, name, back, workersDev) => {
      const config = frontConfig(readFrontConfig(), env);
      expect(config).toMatchObject({ name, services: [{ binding: "BACK", service: back }], workers_dev: workersDev, preview_urls: false });
      expect(config.assets).toMatchObject({ run_worker_first: true });
      for (const key of ["routes", "route", "vars", "d1_databases", "triggers", "env"]) expect(config).not.toHaveProperty(key);
    },
  );

  it("저장본 자산은 앞단만 읽는 폴더에 둔다", () => {
    expect(snapshotAssetPath("a")).toBe("/_snap/a.snap");
  });
});

describe("언어 이동 견주기", () => {
  const switches = { ENABLED_LOCALES: "ko,en,ja,zh-hant,th", GLOBAL_LAUNCH: "on" };
  /** 운영 값이 `env` 인 뒤를 흉내 낸다. */
  const back = (env: typeof switches): Ask => async (url, headers) => {
    if (url.endsWith("/api/front-probe")) return Response.json({ country: "KR" });
    const decision = decideEntry(new Request(url, { headers }), "KR", env);
    return decision.kind === "respond" ? decision.response : withLocaleOutcome(answer(), decision);
  };

  it("운영 값이 표와 같으면 다른 것이 없다", async () => {
    expect(await compareMoves({ ...TABLE, switches }, "https://crossfate.app", back(switches))).toEqual({});
  });

  it("비밀값에서 태국어를 뺀 뒤와는 태국어 손님의 이동이 다르다", async () => {
    const closed = { ...switches, ENABLED_LOCALES: "ko,en,ja,zh-hant" };
    const got = await compareMoves({ ...TABLE, switches }, "https://crossfate.app", back(closed));
    expect(Object.keys(got)).toEqual(["/ (th)", "/guides (th)"]);
    expect(got["/ (th)"]).toContain("앞단 상태 307, 이동 https://crossfate.app/th");
  });
});
