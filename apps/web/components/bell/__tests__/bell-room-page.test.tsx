// @vitest-environment jsdom
/** 여럿이 치는 종의 쪽을 서버가 그린 모습과 메타데이터로 본다. */
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import BellRoomPage, { generateMetadata } from "@/app/[locale]/bell/[id]/page";
import { sanitizePageUrl } from "@/lib/analytics/events";
import { roomPollDelay } from "@/lib/bell/room";
import type { BellRecord } from "@/server/bell/bell-store";

const ID = "abcdeABCDE";
const rooms = vi.hoisted(() => new Map<string, unknown>());

vi.mock("server-only", () => ({}));
vi.mock("@/server/bell/bell-room", () => ({
  loadBell: async (id: string) => {
    const bell = rooms.get(id) ?? null;
    if (bell instanceof Error) throw bell;
    return bell;
  },
}));
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  useRouter: () => ({ push: () => {} }),
}));
vi.setConfig({ testTimeout: 60_000 });

const props = (locale: string, id = ID, w?: string) => ({
  params: Promise.resolve({ locale, id }),
  searchParams: Promise.resolve(w === undefined ? {} : { w }),
});

function hang(goal: number, strikes: number): void {
  const bell: BellRecord = { id: ID, goal, strikes, createdAt: "2026-12-30T00:00:00.000Z", lastStruckAt: null, completedAt: null };
  rooms.set(ID, bell);
}

beforeEach(() => {
  vi.stubEnv("ENABLED_LOCALES", "ko,en,ja");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("BELL_TOGETHER", "on");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.app");
});

afterEach(() => {
  rooms.clear();
  vi.unstubAllEnvs();
});

describe("여럿이 치는 종 쪽", () => {
  it("색인을 막고 울린 횟수를 제목과 그림에 싣는다", async () => {
    hang(33, 12);
    const meta = await generateMetadata(props("ko"));
    expect(meta.robots).toEqual({ index: false, follow: false });
    expect([meta.title, meta.description]).toEqual(["우리 종, 12번 울렸어요", "서른세 번이면 다 차요. 이어서 쳐 주세요."]);
    expect(meta.openGraph).toMatchObject({ url: `/bell/${ID}`, title: "우리 종, 12번 울렸어요", images: [{ url: "/bell-art/v1/og/12.jpg" }] });
  });

  it("친구가 소원을 보냈으면 카드가 그 소원을 보이고 철이 지나면 울린 횟수로 돌아간다", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-31T21:00:00+09:00") });
    hang(33, 12);
    const sent = await generateMetadata(props("ko", ID, "02"));
    expect(sent.openGraph).toMatchObject({
      url: `/bell/${ID}?w=2`,
      title: "미뤄 둔 말을 올해는 꺼내기를",
      description: "친구가 보낸 소원이에요. 종을 치고 같은 소원지를 걸어 보세요.",
      images: [{ url: "/bell-art/v1/wish/ko/02.jpg" }],
    });
    expect(sent.robots).toEqual({ index: false, follow: false });
    const plain = { url: `/bell/${ID}`, title: "우리 종, 12번 울렸어요" };
    expect((await generateMetadata(props("ko", ID, "99"))).openGraph).toMatchObject(plain);
    vi.setSystemTime(new Date("2027-02-22T00:00:00+09:00"));
    expect((await generateMetadata(props("ko", ID, "2"))).openGraph).toMatchObject(plain);
    vi.useRealTimers();
  });

  it("다 찬 종은 다 찼다고 말한다", async () => {
    hang(108, 108);
    expect((await generateMetadata(props("ja"))).openGraph).toMatchObject({ url: `/ja/bell/${ID}`, title: "108回つき終わった鐘が届きました", description: "新しい鐘を始めて、つないでみてください。" });
  });

  it("없는 종도 색인을 막고 화면은 404 다", async () => {
    expect((await generateMetadata(props("ko"))).robots).toEqual({ index: false, follow: false });
    await expect(BellRoomPage(props("ko"))).rejects.toThrow(/404|NOT_FOUND/);
  });

  it("서버가 그린 화면에 울린 횟수와 남은 횟수가 있다", async () => {
    hang(33, 12);
    const html = renderToStaticMarkup(await BellRoomPage(props("ko")));
    expect(html).toContain("/bell-art/v1/step/12.webp");
    expect(html).toContain("12번 울렸어요. 21번 남았어요.");
    expect(html).toContain("한 사람이 3번까지 쳐요. 나는 3번 남았어요.");
  });

  it("같은 소원줄이 있고 친구의 소원이 종 아래에 먼저 보인다", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-29T12:00:00+09:00") });
    hang(33, 12);
    const html = renderToStaticMarkup(await BellRoomPage(props("ko", ID, "2")));
    vi.useRealTimers();
    expect(html).toContain('id="wish-line"');
    expect(html.indexOf("미뤄 둔 말을 올해는 꺼내기를")).toBeLessThan(html.indexOf('id="wish-line"'));
  });

  it("횟수가 다른 언어로 오면 그 언어의 혼자 치는 종으로 보낸다", async () => {
    hang(108, 12);
    await expect(BellRoomPage(props("en"))).rejects.toMatchObject({ digest: expect.stringContaining("/en/bell;") });
    await expect(BellRoomPage(props("en", ID, "3"))).rejects.toMatchObject({ digest: expect.stringContaining("/en/bell?w=3;") });
  });

  it("스위치를 끄면 이미 퍼진 주소가 혼자 치는 종으로 가고 친구의 소원 번호를 잃지 않는다", async () => {
    vi.stubEnv("BELL_TOGETHER", "off");
    await expect(BellRoomPage(props("ko", ID, "3"))).rejects.toMatchObject({ digest: expect.stringContaining(";/bell?w=3;") });
    // 소원 번호가 아닌 값은 넘기지 않는다.
    await expect(BellRoomPage(props("ja", ID, "99"))).rejects.toMatchObject({ digest: expect.stringContaining(";/ja/bell;") });
  });

  it("저장소를 읽지 못해도 500 대신 혼자 치는 종으로 보낸다", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    rooms.set(ID, new Error("D1_ERROR"));
    expect((await generateMetadata(props("ko"))).robots).toEqual({ index: false, follow: false });
    await expect(BellRoomPage(props("ko", ID, "3"))).rejects.toMatchObject({ digest: expect.stringContaining(";/bell?w=3;") });
    expect(error).toHaveBeenCalled();
    error.mockRestore();
  });
});

describe("주소와 묻는 때", () => {
  it("분석 이벤트 주소에서 종 아이디를 가린다", () => {
    const origin = "https://crossfate.app";
    expect(sanitizePageUrl(`${origin}/ja/bell/${ID}?utm_source=bell_share`, origin)).toBe(`${origin}/ja/bell/_`);
    expect(sanitizePageUrl(`${origin}/bell`, origin)).toBe(`${origin}/bell`);
  });

  it("1분까지 5초, 5분까지 20초마다 묻고 그 뒤에는 1분마다 묻는다", () => {
    expect([0, 59_999, 60_000, 299_999, 300_000].map(roomPollDelay)).toEqual([5_000, 5_000, 20_000, 20_000, 60_000]);
  });
});
