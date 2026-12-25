// @vitest-environment jsdom
/** 택일 결과를 보내는 글과 주소에 태어난 날이 드러나는 값이 없는지 본다. */
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { pickTaekil, type TaekilPurpose } from "@crossfate/engines/date-tools";

import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";
import { resetAnalyticsForTest } from "@/lib/analytics/client";
import { resetConsentForTest } from "@/lib/analytics/consent-client";
import { dateToolScreenCopy } from "@/content/date-tools";
import { checkBirthDraft } from "@/lib/date-tools/birth";
import { monthOptions } from "@/lib/date-tools/today";

import { taekilShareText } from "../share-text";
import { TaekilShare } from "../TaekilShare";

const KO = dateToolScreenCopy("ko");

/** 지어낸 생년월일이다. */
const DRAFT = { year: "1991", month: "4", day: "17", time: "09:30", place: "KR|1838524|부산|35.1|129.04|Asia/Seoul", gender: "female" } as const;

function picksOf(purpose: TaekilPurpose, month: string) {
  const checked = checkBirthDraft(DRAFT, "2026-12-24");
  if (!checked.ok) throw new Error("지어낸 생년월일이 틀렸다");
  const picked = pickTaekil(checked.input, purpose, month);
  if (!picked.ok) throw new Error(picked.error);
  return picked.picks;
}

const EXPECTED =
  "이사 날로 골라 본 날이에요.\n" +
  "2027년 1월 6일 수요일 · 음력 11월 29일 · 손 없는 날\n" +
  "2027년 1월 16일 토요일 · 음력 12월 9일 · 손 없는 날\n" +
  "2027년 1월 26일 화요일 · 음력 12월 19일 · 손 없는 날";

const URL_WITH_MARKER = `${window.location.origin}/taekil?share=taekil`;

describe("보내는 글", () => {
  it("목적과 고른 날의 양력·요일·음력·손 없는 날만 적는다", () => {
    expect(taekilShareText(KO, "move", picksOf("move", "2027-01"))).toEqual({ title: "이사 날 후보", text: EXPECTED });
  });

  it("모든 목적과 달에서 태어난 날·곳·사주 글자·까닭이 들어가지 않는다", () => {
    // 줄마다 정해진 꼴만 허락한다. 무엇이 새로 섞여도 이 꼴을 벗어난다.
    const line = /^20\d\d년 \d{1,2}월 \d{1,2}일 [일월화수목금토]요일 · 음력 윤?\d{1,2}월 \d{1,2}일( · 손 없는 날)?$/;
    let seen = 0;
    for (const purpose of ["move", "marriage", "opening", "contract"] as const) {
      for (const month of monthOptions("2026-12-24")) {
        const picks = picksOf(purpose, month);
        const { title, text } = taekilShareText(KO, purpose, picks);
        const [head, ...lines] = text.split("\n");
        expect(`${title} ${head}`).toMatch(/^(이사|혼인|개업|계약) 날 후보 \1 날로 골라 본 날이에요\.$/);
        expect(lines).toHaveLength(picks.length);
        for (const each of lines) expect(each).toMatch(line);
        for (const hidden of ["1991", "09:30", "부산", ...picks.flatMap((pick) => [pick.relationLabel, pick.reason, `${pick.iljin.stem}${pick.iljin.branch}`])]) {
          expect(`${title}\n${text}`).not.toContain(hidden);
        }
        seen += lines.length;
      }
    }
    expect(seen).toBeGreaterThan(20);
  });
});

describe("보내기 버튼", () => {
  let probe: ReturnType<typeof installGtagProbe>;
  const writeText = vi.fn(async () => {});

  beforeEach(() => {
    writeText.mockReset();
    writeText.mockResolvedValue(undefined);
    vi.stubGlobal("navigator", Object.assign(Object.create(window.navigator), { clipboard: { writeText }, share: undefined }));
    probe = installGtagProbe({ consent: "granted" });
  });

  afterEach(() => {
    cleanup();
    probe.restore();
    resetAnalyticsForTest();
    resetConsentForTest();
    vi.unstubAllGlobals();
  });

  const clicks = () => probe.calls.filter(({ name }) => name === "share_click").map(({ params }) => params);

  function press() {
    const view = render(<TaekilShare copy={KO} purpose="move" picks={picksOf("move", "2027-01")} />);
    fireEvent.click(view.getByRole("button", { name: "가족에게 보내기" }));
    return view;
  }

  it("기기 공유 창이 있으면 글과 표지만 붙은 주소를 넘긴다", async () => {
    const share = vi.fn(async () => {});
    Object.assign(navigator, { share });
    press();
    await waitFor(() => expect(clicks()).toHaveLength(1));
    expect(share).toHaveBeenCalledWith({ title: "이사 날 후보", text: EXPECTED, url: URL_WITH_MARKER });
    expect(clicks()[0]).toMatchObject({ surface: "taekil", method: "system" });
    expect(writeText).not.toHaveBeenCalled();
  });

  it("공유 창이 없으면 글과 주소를 복사하고 알린다", async () => {
    const view = press();
    await view.findByText(/날짜를 복사했어요/);
    expect(writeText).toHaveBeenCalledWith(`${EXPECTED}\n${URL_WITH_MARKER}`);
    expect(clicks()).toEqual([expect.objectContaining({ surface: "taekil", method: "link" })]);
  });

  it("공유 창을 닫으면 복사하지도 세지도 않는다", async () => {
    Object.assign(navigator, { share: vi.fn(async () => Promise.reject(new DOMException("닫음", "AbortError"))) });
    press();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(writeText).not.toHaveBeenCalled();
    expect(clicks()).toEqual([]);
  });

  it("복사도 막히면 직접 복사할 글을 보인다", async () => {
    writeText.mockRejectedValue(new Error("막힘"));
    const view = press();
    await view.findByText(/복사하지 못했어요/);
    expect(view.container.querySelector("[data-ux-key$='.share_text']")?.textContent).toBe(`${EXPECTED}\n${URL_WITH_MARKER}`);
    expect(clicks()).toEqual([]);
  });
});
