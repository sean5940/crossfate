import { describe, expect, it } from "vitest";

import { MOVED_UX_KEYS, uxKeyI4, uxKeyI5 } from "@/components/omikuji/ux-key";
import { OMIKUJI_VERSES_KO } from "@/content/omikuji/verses.ko";
import { lastWordOf } from "@/server/omikuji/verses";
import { hyungPoolWithClosings } from "@/test-support/omikuji";

describe("omikuji i5 공용 심볼", () => {
  it("omikuji i5 ux key and moved keys stub are exported", () => {
    expect(uxKeyI5("02", "save_status")).toBe("ux.omikuji_draw_i5.02.save_status");
    expect(Array.isArray(MOVED_UX_KEYS)).toBe(true);
    // 앞 증분의 두 쌍(hold 단추, 저장 상태 문단)에 이 에픽이 뽑기 화면에서 옮긴 두 쌍(hold 단추, 소진 안내)이 붙는다.
    expect(MOVED_UX_KEYS.map((pair) => pair.to)).toEqual([
      uxKeyI4("01", "hold_draw"),
      "ux.omikuji_draw_i5.02.save_status",
      "ux.epic_20261119.01.hold_draw",
      "ux.epic_20261119.01.sold_out_message",
    ]);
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
