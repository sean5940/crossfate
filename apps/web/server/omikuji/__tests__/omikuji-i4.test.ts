/**
 * omikuji-draw-i4 가 여러 task 와 시험에 공용으로 내놓는 값을 고정한다 (TASK-0a, ADR-0044 6절).
 * 구현 task 의 시험은 각자 따로 둔 파일에 둔다.
 */
import { describe, expect, it } from "vitest";

import { OMIKUJI_RESULT_COPY_KO } from "@/components/omikuji/copy";
import { uxKeyI4 } from "@/components/omikuji/ux-key";
import { OMIKUJI_RESULT_ROBOTS } from "@/server/omikuji/paths";
import { HYUNG_CLOSING_CLEAR_MAX, HYUNG_CLOSING_MAX_SAME } from "@/server/omikuji/verses";
import { stubAudio } from "@/test-support/omikuji";

describe("omikuji i4 공용 값", () => {
  it("uxKeyI4 가 i4 Key 이름을 만든다", () => {
    expect(uxKeyI4("02", "redraw_past")).toBe("ux.omikuji_draw_i4.02.redraw_past");
  });

  it("redrawPast 문구가 notFoundLink 와 같다", () => {
    expect(OMIKUJI_RESULT_COPY_KO.redrawPast).toBe("오늘의 운세 뽑으러 가기");
    expect(OMIKUJI_RESULT_COPY_KO.redrawPast).toBe(OMIKUJI_RESULT_COPY_KO.notFoundLink);
  });

  it("robots 상수가 색인과 링크 따라가기를 함께 끈다", () => {
    expect(OMIKUJI_RESULT_ROBOTS).toEqual({ index: false, follow: false });
  });

  it("흉 끝맺음 상수", () => {
    expect(HYUNG_CLOSING_MAX_SAME).toBe(3);
    expect(HYUNG_CLOSING_CLEAR_MAX).toBe(2);
  });
});

describe("stubAudio", () => {
  it("만든 src 와 재생한 src 를 기록하고 restore 가 앞 값을 되돌린다", async () => {
    const before = globalThis.Audio;
    const stub = stubAudio();
    try {
      await new Audio("/a.wav").play();
      expect(stub.created).toEqual(["/a.wav"]);
      expect(stub.plays).toEqual(["/a.wav"]);
    } finally {
      stub.restore();
    }
    expect(globalThis.Audio).toBe(before);
  });

  it("delay 옵션이면 play 가 끝나지 않는다", async () => {
    const stub = stubAudio({ delay: true });
    try {
      const settled = Symbol("settled");
      const result = await Promise.race([
        new Audio("/a.wav").play().then(() => settled),
        new Promise((resolve) => setTimeout(() => resolve("pending"), 20)),
      ]);
      expect(result).toBe("pending");
    } finally {
      stub.restore();
    }
  });

  it("reject 옵션이면 NotAllowedError 로 reject 한다", async () => {
    const stub = stubAudio({ reject: true });
    try {
      await expect(new Audio("/a.wav").play()).rejects.toMatchObject({ name: "NotAllowedError" });
    } finally {
      stub.restore();
    }
  });
});
