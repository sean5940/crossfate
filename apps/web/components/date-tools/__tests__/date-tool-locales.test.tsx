// @vitest-environment jsdom
/** 한국어 밖 화면이 해외에서 태어나고 해외에서 보는 사람에게도 맞는 값을 내는지 본다. */
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { computeManseTable } from "@crossfate/engines/date-tools";

import { DateToolScreen } from "@/components/date-tools/DateToolScreen";
import { dateToolScreenCopy } from "@/content/date-tools";
import type { AppLocale } from "@/i18n/config";
import { DATE_TOOL_BIRTH_STORAGE_KEY } from "@/lib/date-tools/birth";
import type { DateTool } from "@/lib/date-tools/entries";
import { todayFor } from "@/lib/date-tools/today";
import { parseBirthFields } from "@/lib/parse";

const NEW_YORK = { tz: ["America/New_York"], admin: [], cities: [[5128581, 40.71427, -74.00597, 0, -1, "New York City"], [4930956, 42.35843, -71.05977, 0, -1, "Boston"]] };
const BANGKOK = { tz: ["Asia/Bangkok"], admin: [], cities: [[1609350, 13.75398, 100.50144, 0, -1, "Bangkok"]] };

const timeZone = process.env.TZ;

beforeEach(() => {
  window.sessionStorage.clear();
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      if (url === "/geo/base/US.json") return Response.json(NEW_YORK);
      if (url === "/geo/base/TH.json") return Response.json(BANGKOK);
      return new Response(null, { status: 404 });
    }),
  );
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  if (timeZone === undefined) delete process.env.TZ;
  else process.env.TZ = timeZone;
});

function open(tool: DateTool, locale: AppLocale, defaultCountry: string) {
  const { container } = render(<DateToolScreen tool={tool} copy={dateToolScreenCopy(locale)} defaultCountry={defaultCountry} />);
  const input = (part: string) => container.querySelector<HTMLInputElement>(`#date-tool-${part}`)!;
  return {
    container,
    input,
    fill: () => {
      for (const [part, value] of [["year", "1987"], ["month", "7"], ["day", "5"], ["time", "23:40"]] as const) {
        fireEvent.change(input(part), { target: { value } });
      }
    },
    submit: () => fireEvent.submit(container.querySelector("form")!),
    text: (name: string) => container.querySelector(`[data-ux-key$=".${name}"]`)?.textContent,
    status: () => container.querySelector("[data-date-tool]")?.getAttribute("data-status"),
  };
}

const stored = () => JSON.parse(window.sessionStorage.getItem(DATE_TOOL_BIRTH_STORAGE_KEY) ?? "null") as { place: string } | null;

describe("출생지", () => {
  it("고르지 않으면 그 나라의 가장 큰 도시로 계산하고 개인 결과 폼과 같은 기둥이 나온다", async () => {
    const screen = open("manse", "en", "US");
    screen.fill();
    await waitFor(() => expect(screen.input("place").value).toBe("New York City"));
    screen.submit();
    await waitFor(() => expect(screen.status()).toBe("result"));

    const parsed = parseBirthFields({
      date: "19870705",
      time: "2340",
      unknownTime: false,
      gender: "",
      locale: "en",
      place: { country: "US", city: "5128581", name: "New York City", lat: "40.71427", lon: "-74.00597", tz: "America/New_York" },
    });
    if (!parsed.ok) throw new Error("지어낸 생년월일이 틀렸다");
    const table = computeManseTable(parsed.input);
    if (!table.ok) throw new Error(table.error);
    const { stems, branches } = dateToolScreenCopy("en").names;
    for (const column of ["hour", "day", "month", "year"] as const) {
      const pillar = table[column]?.pillar;
      expect(screen.text(`stem_${column}`), column).toBe(pillar && stems[pillar.stem]);
      expect(screen.text(`branch_${column}`), column).toBe(pillar && branches[pillar.branch]);
    }
    expect(screen.text("input_summary")).toContain("New York City");
  });

  it("나라를 바꾸면 그 나라 도시로 바뀌고, 고르지 않고 떠난 글은 앞서 고른 도시를 풀지 않는다", async () => {
    const screen = open("manse", "en", "US");
    await waitFor(() => expect(screen.input("place").value).toBe("New York City"));
    fireEvent.change(screen.input("place"), { target: { value: "Bos" } });
    await waitFor(() => expect(screen.input("place").getAttribute("aria-activedescendant")).not.toBeNull());
    fireEvent.keyDown(screen.input("place"), { key: "Enter" });
    expect(screen.input("place").value).toBe("Boston");
    fireEvent.change(screen.input("place"), { target: { value: "zzz" } });
    fireEvent.blur(screen.input("place"));
    expect(screen.input("place").value).toBe("Boston");

    fireEvent.change(screen.container.querySelector("#date-tool-country")!, { target: { value: "TH" } });
    await waitFor(() => expect(screen.input("place").value).toBe("Bangkok"));
  });

  it("도시 목록을 받지 못하면 한국 시각으로 계산한다고 알린다", async () => {
    const screen = open("manse", "en", "FR");
    await waitFor(() => expect(screen.container.textContent).toContain(dateToolScreenCopy("en").birth.cityError));
    screen.fill();
    screen.submit();
    await waitFor(() => expect(screen.status()).toBe("result"));
    expect(stored()?.place).toBe("");
  });

  it("출생지 없이 넘어온 입력은 저절로 계산하지 않고 폼을 연다", async () => {
    window.sessionStorage.setItem(
      DATE_TOOL_BIRTH_STORAGE_KEY,
      JSON.stringify({ year: "1991", month: "4", day: "17", time: "", place: "", gender: "" }),
    );
    const screen = open("manse", "en", "US");
    await waitFor(() => expect(screen.input("year").value).toBe("1991"));
    await waitFor(() => expect(screen.input("place").value).toBe("New York City"));
    expect(screen.status()).toBe("input");
  });

  it("한국어 화면에는 나라 칸이 없다", () => {
    expect(open("manse", "ko", "KR").container.querySelector("#date-tool-country")).toBeNull();
  });
});

describe("오늘", () => {
  // 한국은 2027년 1월 1일 낮 12시이고 뉴욕은 전날 밤 10시다.
  const NOW = Date.UTC(2027, 0, 1, 3);

  it("한국어는 한국 날짜, 다른 언어는 기기 날짜다", () => {
    process.env.TZ = "America/New_York";
    expect(todayFor("ko", NOW)).toBe("2027-01-01");
    expect(todayFor("en", NOW)).toBe("2026-12-31");
    process.env.TZ = "Asia/Bangkok";
    expect(todayFor("th", NOW)).toBe("2027-01-01");
  });

  it("뉴욕에서 연 영어 화면은 뉴욕 날짜의 일진을 보인다", async () => {
    process.env.TZ = "America/New_York";
    vi.useFakeTimers({ toFake: ["Date"], now: NOW });
    const screen = open("iljin", "en", "US");
    screen.fill();
    await waitFor(() => expect(screen.input("place").value).toBe("New York City"));
    screen.submit();
    await waitFor(() => expect(screen.status()).toBe("result"));
    expect([screen.text("today_month"), screen.text("today_day")]).toEqual(["December 2026", "31"]);
    // 한국천문연구원 음양력변환이 2026-12-31 을 기묘일로 낸다.
    const { stems, branches } = dateToolScreenCopy("en").names;
    expect(screen.text("today_iljin")).toContain(stems.기);
    expect(screen.text("today_iljin")).toContain(branches.묘);
  });
});

it.each(["en", "ja", "zh-hant", "th", "vi"] as const)("%s 의 세 화면은 결과까지 한글이 없다", async (locale) => {
  vi.useFakeTimers({ toFake: ["Date"], now: Date.UTC(2027, 0, 5, 3) });
  for (const tool of ["manse", "iljin", "taekil"] as const) {
    window.sessionStorage.clear();
    const screen = open(tool, locale, "US");
    screen.fill();
    fireEvent.click(screen.container.querySelector("[data-ux-key$='.gender_female']")!);
    await waitFor(() => expect(screen.input("place").value).not.toBe(""));
    expect(screen.container.innerHTML, `${tool} 입력`).not.toMatch(/[가-힣]/);
    screen.submit();
    await waitFor(() => expect(screen.status()).toBe("result"));
    expect(screen.container.innerHTML, `${tool} 결과`).not.toMatch(/[가-힣]|undefined/);
    cleanup();
  }
});
