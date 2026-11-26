import { describe, expect, it } from "vitest";

import { EPIC_20261119_I2_KEYS, MOVED_UX_KEYS, uxKeyI5 } from "@/components/omikuji/ux-key";
import { OMIKUJI_VERSES_KO } from "@/content/omikuji/verses.ko";
import { lastWordOf } from "@/server/omikuji/verses";
import { hyungPoolWithClosings } from "@/test-support/omikuji";

describe("omikuji i5 공용 심볼", () => {
  it("omikuji i5 ux key and moved keys stub are exported", () => {
    expect(uxKeyI5("02", "save_status")).toBe(["ux.omikuji_draw_i5", "02", "save_status"].join("."));
    expect(Array.isArray(MOVED_UX_KEYS)).toBe(true);
    // 앞 증분의 두 쌍(hold 단추, 저장 상태 문단)과 이 에픽이 뽑기 화면에서 옮긴 두 쌍(hold 단추, 소진 안내)이 앞에 오고 모두 새 접두 Key 로 간다.
    const targets = MOVED_UX_KEYS.map((pair) => pair.to);
    expect(targets.slice(0, 4)).toEqual([
      "ux.epic_20261119_i2.01.hold_draw",
      "ux.epic_20261119_i2.02.save_status",
      "ux.epic_20261119_i2.01.hold_draw",
      "ux.epic_20261119_i2.01.sold_out_message",
    ]);
    // 앞 네 짝, 결과·공유 화면 열아홉 짝, 앞 에픽 서른두 짝을 합쳐 쉰다섯 짝이고 도착 값은 모두 새 목록 안이다.
    expect(targets).toHaveLength(55);
    expect(targets.filter((key) => !EPIC_20261119_I2_KEYS.includes(key))).toEqual([]);
  });

  it("omikuji hyungPoolWithClosings fills only hyung grades with the given closings", () => {
    const closings = ["있어요", "좋아요", "와요", "와요"];
    const before = JSON.stringify(OMIKUJI_VERSES_KO);
    const pool = hyungPoolWithClosings(closings);
    const hyung = [...pool.sohyung, ...pool.junghyung, ...pool.daehyung];
    expect(hyung).toHaveLength(4);
    expect(hyung.map((verse) => lastWordOf(verse.reading)).sort()).toEqual([...closings].sort());
    for (const grade of ["daeun", "jungun", "soun", "botong"] as const) expect(pool[grade]).toEqual([]);
    expect(JSON.stringify(OMIKUJI_VERSES_KO)).toBe(before);
  });
});
