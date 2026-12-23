import { describe, expect, it } from "vitest";

import { entryPageType } from "@/lib/analytics/entry-source";

import nextConfig from "../../../next.config";
import { omikujiPath, omikujiResultPath, omikujiSharePath } from "../paths";
import { santongRedirects } from "../santong-redirects";

/** 규칙의 `:이름` 자리에 값을 넣어 옛 주소가 닿는 새 주소를 낸다. */
function moved(path: string): string | null {
  for (const rule of santongRedirects()) {
    const names = [...rule.source.matchAll(/:(\w+)/g)].map((m) => m[1] ?? "");
    const match = new RegExp(`^${rule.source.replace(/:\w+/g, "([^/]+)")}$`).exec(path);
    if (match !== null) return names.reduce((to, name, i) => to.replace(`:${name}`, match[i + 1] ?? ""), rule.destination);
  }
  return null;
}

describe("옛 뽑기 주소", () => {
  it("뽑기·결과·공유 주소가 모두 새 주소로 영구히 넘어간다", () => {
    for (const prefix of ["", "/ko"]) {
      expect(moved(`${prefix}/omikuji`)).toBe(omikujiPath());
      expect(moved(`${prefix}/omikuji/result/2026-12-24/2`)).toBe(omikujiResultPath("2026-12-24", 2));
      expect(moved(`${prefix}/omikuji/s/abc123`)).toBe(omikujiSharePath("abc123"));
    }
    expect(santongRedirects().every((rule) => rule.permanent)).toBe(true);
  });

  it("그림 파일과 새 주소는 넘기지 않는다", () => {
    for (const path of ["/omikuji/og/v1/1-1.png", "/omikuji/santong/santong.glb", "/api/omikuji/draws", "/santong"]) {
      expect(moved(path), path).toBeNull();
    }
  });

  it("next.config 가 규칙을 싣는다", async () => {
    expect(await nextConfig.redirects?.()).toEqual(expect.arrayContaining([...santongRedirects()]));
  });

  it("새 주소로 들어온 방문도 옛 주소와 같은 화면 종류로 센다", () => {
    expect([entryPageType("/santong"), entryPageType("/omikuji")]).toEqual(["omikuji", "omikuji"]);
  });
});
