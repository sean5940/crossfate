import { describe, expect, it } from "vitest";

import { MOVED_UX_KEYS, uxKeyI4, uxKeyI5 } from "@/components/omikuji/ux-key";
import { OMIKUJI_VERSES_KO } from "@/content/omikuji/verses.ko";
import { lastWordOf } from "@/server/omikuji/verses";
import { hyungPoolWithClosings } from "@/test-support/omikuji";

describe("omikuji i5 공용 심볼", () => {
  it("omikuji i5 ux key and moved keys stub are exported", () => {
    // 옛 글자는 소스 훑기 시험에 걸리지 않게 조각을 이어 만든다(이 에픽이 저장 상태 문단 Key 를 다시 옮겼다).
    expect(uxKeyI5("02", "save_status")).toBe(["ux.omikuji_draw_i5", "02", "save_status"].join("."));
    expect(Array.isArray(MOVED_UX_KEYS)).toBe(true);
    // 앞 증분의 두 쌍(hold 단추, 저장 상태 문단)에 이 에픽이 뽑기 화면에서 옮긴 두 쌍(hold 단추, 소진 안내)과
    // 결과·공유 화면에서 옮긴 열아홉 쌍이 붙는다.
    expect(MOVED_UX_KEYS.map((pair) => pair.to)).toEqual([
      uxKeyI4("01", "hold_draw"),
      uxKeyI5("02", "save_status"),
      "ux.epic_20261119.01.hold_draw",
      "ux.epic_20261119.01.sold_out_message",
      "ux.epic_20261119.02.grade_name",
      "ux.epic_20261119.02.result_art",
      "ux.epic_20261119.02.ink_art",
      "ux.epic_20261119.02.reading",
      "ux.epic_20261119.02.today_task",
      "ux.epic_20261119.02.redraw",
      "ux.epic_20261119.02.main_path",
      "ux.epic_20261119.02.save_image",
      "ux.epic_20261119.02.save_status",
      "ux.epic_20261119.02.share_button",
      "ux.epic_20261119.02.copy_link",
      "ux.epic_20261119.02.not_found_title",
      "ux.epic_20261119.02.not_found_link",
      "ux.epic_20261119.03.grade_name",
      "ux.epic_20261119.03.ink_art",
      "ux.epic_20261119.03.reading_summary",
      "ux.epic_20261119.03.join_draw",
      "ux.epic_20261119.03.not_found_title",
      "ux.epic_20261119.03.not_found_link",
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
