// @vitest-environment jsdom
/** 오늘의 일진에서 다른 날로 옮기고 돌아오는 길을 본다. */
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { DateToolScreen } from "@/components/date-tools/DateToolScreen";
import { dateToolScreenCopy } from "@/content/date-tools";
import { DATE_TOOL_BIRTH_STORAGE_KEY } from "@/lib/date-tools/birth";

/** 지어낸 생년월일이다. */
const DRAFT = { year: "1991", month: "4", day: "17", time: "", place: "", gender: "" };

beforeEach(() => {
  window.sessionStorage.setItem(DATE_TOOL_BIRTH_STORAGE_KEY, JSON.stringify(DRAFT));
  // 한국 2026년 12월 31일 낮이다.
  vi.useFakeTimers({ toFake: ["Date"], now: Date.UTC(2026, 11, 31, 3) });
  vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { status: 404 })));
});

afterEach(() => {
  cleanup();
  window.sessionStorage.clear();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

async function openIljin() {
  const { container } = render(<DateToolScreen tool="iljin" copy={dateToolScreenCopy("ko")} />);
  const part = (name: string) => container.querySelector<HTMLElement>(`[data-ux-key$=".${name}"]`);
  const day = () => `${part("today_month")?.textContent} ${part("today_day")?.textContent}일 ${part("today_iljin")?.textContent}`;
  await waitFor(() => expect(part("today_day")).not.toBeNull());
  return { part, day, field: () => part("day_field") as HTMLInputElement };
}

it("처음에는 오늘이고 다음 날로 옮기면 그날의 일진과 「이날」 글이 나온다", async () => {
  const { part, day, field } = await openIljin();
  expect(day()).toBe("2026년 12월 31일 기묘일");
  expect(field().value).toBe("2026-12-31");
  expect(part("relation_lead")?.textContent).toContain("오늘");
  expect(part("midnight_note")).not.toBeNull();
  expect(part("day_today")).toBeNull();

  fireEvent.click(part("day_next")!);
  // 한국천문연구원 음양력변환이 2027-01-01 을 경진일로 낸다.
  await waitFor(() => expect(day()).toBe("2027년 1월 1일 경진일"));
  expect(part("relation_lead")?.textContent).toContain("이날");
  expect(part("result_title")?.textContent).toBe("1월 1일 하루");
  expect(part("midnight_note")).toBeNull();

  fireEvent.click(part("day_today")!);
  await waitFor(() => expect(day()).toBe("2026년 12월 31일 기묘일"));
  expect(part("day_today")).toBeNull();
});

it("날짜 칸은 범위 안의 날만 받고 끝 날에서는 다음 날을 누를 수 없다", async () => {
  const { part, day, field } = await openIljin();
  fireEvent.change(field(), { target: { value: "2028-01-01" } });
  expect(day()).toBe("2026년 12월 31일 기묘일");
  fireEvent.blur(field());
  expect(field().value).toBe("2026-12-31");

  fireEvent.change(field(), { target: { value: "2027-12-31" } });
  await waitFor(() => expect(part("today_day")?.textContent).toBe("31"));
  await waitFor(() => expect(part("today_month")?.textContent).toBe("2027년 12월"));
  expect((part("day_next") as HTMLButtonElement).disabled).toBe(true);
  expect((part("day_previous") as HTMLButtonElement).disabled).toBe(false);
});

it("고른 날은 화면으로 돌아와도 그대로이고 오늘은 자정을 따라간다", async () => {
  const { part, day } = await openIljin();
  vi.setSystemTime(Date.UTC(2026, 11, 31, 16));
  document.dispatchEvent(new Event("visibilitychange"));
  await waitFor(() => expect(day()).toBe("2027년 1월 1일 경진일"));
  expect(part("day_today")).toBeNull();

  fireEvent.click(part("day_previous")!);
  await waitFor(() => expect(part("today_day")?.textContent).toBe("31"));
  vi.setSystemTime(Date.UTC(2027, 0, 1, 16));
  document.dispatchEvent(new Event("visibilitychange"));
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(part("today_day")?.textContent).toBe("31");
});

it("저장 안내는 서버에 두지 않고 탭을 닫으면 지워진다고 적는다", async () => {
  const { part } = await openIljin();
  expect(part("privacy_note")?.textContent).toBe("여기 넣은 생년월일은 서버에 저장하지 않아요. 이 탭을 닫으면 지워져요.");
});
