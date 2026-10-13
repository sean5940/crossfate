import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { uxKey } from "@/components/open-step/ux-key";
import { I18nProvider } from "@/i18n/client";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import type { Purchase } from "@/lib/db/types";
import type { ReportView } from "@/server/open-step/report-view";

import MatchPage from "../../app/[locale]/match/[id]/page";

// 페이지가 읽는 리포트 뷰·구매 행·소유 여부를 시험마다 여기서 정한다.
const given = vi.hoisted(() => ({
  view: { kind: "unchanged" } as ReportView,
  purchase: null as Purchase | null,
  owner: false,
}));

// 리포트 뷰는 구매 저장소와 리포트 원천을 거치지 않고 시험이 정한 값을 그대로 돌려준다.
vi.mock("@/server/open-step/report-view", () => ({ getReportView: async () => given.view }));
// 구매 행도 시험이 정한 값이다. 결제 어댑터는 환경 변수를 읽지 않게 개발용 모양으로 고정한다.
vi.mock("@/lib/purchase", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  findUnlockedPurchase: async () => given.purchase,
  paymentAdapter: () => ({ live: false, notice: null }),
}));
// 두 사람의 생년월일을 다르게 두어 잘 맞는 부분과 부딪히는 부분이 둘 다 나오게 한다.
vi.mock("@/lib/store", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getMatch: async (id: string) => ({ id, a: `${id}-a`, b: `${id}-b`, createdAt: "2026-10-12T01:00:00.000Z" }),
  getReading: async (id: string) => ({
    id,
    input: { date: id.endsWith("-a") ? "1990-05-15" : "1993-11-02" },
    createdAt: "2026-10-12T01:00:00.000Z",
  }),
}));
// 소유 확인은 쿠키를 읽는다. 초대받아 생일을 넣은 쪽(b)을 만든 브라우저인지만 시험이 정한다.
vi.mock("@/lib/ownership", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  isOwner: async (id: string) => given.owner && id.endsWith("-b"),
}));
// 서버 액션은 렌더 중에 부르지 않는다. 실제 모듈이 끌어오는 저장소와 요청 범위를 피하려고 빈 함수로 둔다.
vi.mock("@/app/actions", () => ({
  unlockReport: async () => ({}),
  confirmPayment: async () => ({}),
  deleteMyReading: async () => ({}),
}));
// 라우터 맥락이 없는 렌더에서는 결제 폼의 useSearchParams 가 null 을 돌려줘 던진다.
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useSearchParams: () => new URLSearchParams(),
}));

const ui = getMessages("ko").ui;
const t = ui.match;

const PRE_OPEN: ReportView = {
  kind: "pre_open",
  product: "match-deep",
  subjectId: "m1",
  title: "궁합 풀이",
  toc: ["섹션 제목 1", "섹션 제목 2"],
};
const OPENED: ReportView = {
  kind: "opened",
  product: "match-deep",
  subjectId: "m1",
  title: "궁합 풀이",
  sections: [
    { title: "섹션 제목 1", body: "섹션 본문 문장 1" },
    { title: "섹션 제목 2", body: "섹션 본문 문장 2" },
  ],
};
const PAID: Purchase = {
  id: "p1",
  productId: "match-deep",
  targetId: "m1",
  transactionId: null,
  paidAt: "2026-10-12T01:00:00.000Z",
  settled: true,
  amount: 4900,
  paymentId: "pay-1",
  refundedAt: null,
  consentedAt: "2026-10-12T00:59:00.000Z",
};

// 연 뒤에만 보여야 하는 유료 항목의 머리 문구다. 점수(MatchHero), 강점과 부딪힘 카드 묶음, 조언, 중립 묶음 순이다.
const PAID_ITEM_HEADINGS = [
  t.heroEyebrow,
  t.strengthsTitle,
  t.frictionsTitle,
  t.ordinaryTitle,
  t.adviceTitle,
  t.neutralTitle,
];

const KEY = (element: Parameters<typeof uxKey>[1]) => `data-ux-key="${uxKey("02", element)}"`;

// 결제창 구획의 표지다. 버튼 문구는 상품마다 달라서 구획 id 로 찾는다.
const PAYWALL = 'id="paywall"';

// 앱 레이아웃이 감싸 주는 문구 공급자를 직접 감싼다. 공유 막대 같은 클라이언트 컴포넌트가 문구를 읽는다.
const render = async () => {
  const page = await MatchPage({ params: Promise.resolve({ locale: "ko", id: "m1" }) });
  return renderToStaticMarkup(
    <I18nProvider locale="ko" messages={pickClientMessages(ui)}>
      {page}
    </I18nProvider>,
  );
};

// 머리 문구가 글자 노드 하나를 통째로 차지할 때만 센다. 결제창의 상품 설명 문장이 "잘 맞는 부분" 같은 말을 품고 있어서다.
const shownHeadings = (html: string) => PAID_ITEM_HEADINGS.filter((heading) => html.includes(`>${heading}<`));

beforeEach(() => {
  given.view = { kind: "unchanged" };
  given.purchase = null;
  given.owner = false;
});

describe("궁합 페이지의 열기 전 화면", () => {
  // 아래 열기 전 단언이 저절로 통과하지 않는지 먼저 본다. 연 뒤에는 같은 머리 문구가 실제로 나온다.
  it("연 뒤에는 점수·강점과 부딪힘 카드·조언이 보이고 리포트 본문이 나온다", async () => {
    given.view = OPENED;
    given.purchase = PAID;

    const html = await render();

    expect(shownHeadings(html)).toEqual(expect.arrayContaining([t.heroEyebrow, t.strengthsTitle, t.frictionsTitle, t.adviceTitle]));
    expect(html).toContain(KEY("section_body"));
    expect(html).not.toContain(KEY("open_button"));
  });

  it("열기 전에는 점수·강점과 부딪힘 카드·조언·중립 묶음을 그리지 않고 잠긴 점수 자리와 열어보기 버튼을 그린다", async () => {
    given.view = PRE_OPEN;
    given.purchase = PAID;

    const html = await render();

    expect(shownHeadings(html), "열기 전에 보인 유료 항목").toEqual([]);
    expect(html).toContain(t.lockedNote);
    expect(html).toContain(KEY("report_area"));
    expect(html).toContain(KEY("open_button"));
    expect(html).not.toContain(KEY("section_body"));
  });

  it("열기 전에는 결제창을 다시 띄우지 않고 공유 막대와 두 결과 링크를 남긴다", async () => {
    given.view = PRE_OPEN;
    given.purchase = PAID;

    const html = await render();

    expect(html).not.toContain(PAYWALL);
    expect(html).toContain(ui.share.match.note);
    expect(html).toContain("/result/m1-a");
    expect(html).toContain("/result/m1-b");
  });

  // 결제창 단언이 저절로 통과하지 않는지 본다. 구매 전에는 같은 표지가 나온다.
  it("구매 전에는 결제창이 나오고 열어보기 버튼은 없다", async () => {
    const html = await render();

    expect(html).toContain(PAYWALL);
    expect(html).not.toContain(KEY("open_button"));
    expect(shownHeadings(html)).toEqual([]);
  });

  it.each([
    { browser: "궁합을 만든 브라우저", owner: true, shown: true },
    { browser: "링크만 받은 브라우저", owner: false, shown: false },
  ])("열기 전 화면의 계약 내용은 $browser 에서 shown=$shown 이다", async ({ owner, shown }) => {
    given.view = PRE_OPEN;
    given.purchase = PAID;
    given.owner = owner;

    const html = await render();

    expect(html.includes(ui.receipt.title)).toBe(shown);
  });
});
