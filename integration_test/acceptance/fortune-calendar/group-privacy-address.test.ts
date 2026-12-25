// @vitest-environment node
/**
 * 그룹·초대 주소와 페이지에 생년월일이 없고 검색에 잡히지 않게 막혀 있는지 본다. TC-fortune-calendar-043.
 * 생년월일 1990-05-17 인 A 가 그룹을 만들고 1988-11-02 인 B 가 초대 입력(출생 시각 09:30 포함)으로 들어온다.
 * 검색 비노출의 관측 자리는 두 페이지 모듈의 `generateMetadata()` 반환값이다. 서버 렌더 HTML 에는 프레임워크가 넣는 head 가 없어 meta 를 단언하지 않는다.
 * 이 파일은 Key 나 문구 상수를 쓰지 않는다. 주소 문자열과 `href` 와 반환값만 본다.
 * 서버 모듈 대체는 TASK-0d module-mocks.ts 머리 주석의 복사용 줄이다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { fixtureJoinForm, ownershipCookieHeader } from "@/server/groups/__tests__/fixtures";
import { newGroupId } from "@/server/groups/group-actions";

import { absoluteModulePath } from "../open-to-unlock/support/page-env";
import { SESSION_O, sessionP } from "../open-to-unlock/support/sessions";
import { describeThrown } from "./support/b11-deep-reading";
import { hrefsOf, postCreateGroup, postJoinGroup, prepareGroupWorld, renderGroupPage, renderJoinPage, sessionFromSetCookie } from "./support/b14-groups";
import { resetFortuneCalendar } from "./support/module-mocks";
import { settle } from "./support/observe";

vi.setConfig({ testTimeout: 120_000 }); // 첫 페이지 렌더가 페이지 모듈 전체를 불러온다
// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/fortune-calendar/now-source", async (importOriginal) => (await import("./support/module-mocks")).nowSourceModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/release", async (importOriginal) => (await import("./support/module-mocks")).releaseModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/person-source", async (importOriginal) => (await import("./support/module-mocks")).personSourceModuleOf(await importOriginal<object>()));
vi.mock("@/server/purchases/purchase-store", async (importOriginal) => (await import("./support/module-mocks")).purchaseStoreModuleOf(await importOriginal<object>()));
vi.mock("@/server/groups/group-store", async (importOriginal) => (await import("./support/module-mocks")).groupStoreModuleOf(await importOriginal<object>()));
vi.mock("@/server/metrics/weekly-views", async (importOriginal) => (await import("./support/module-mocks")).weeklyViewsModuleOf(await importOriginal<object>()));
vi.mock("@/server/groups/result-creator", async (importOriginal) => (await import("./support/module-mocks")).resultCreatorModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/payment-requester", async (importOriginal) => (await import("./support/module-mocks")).paymentRequesterModuleOf(await importOriginal<object>()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/module-mocks")).nextHeadersFortuneModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).libDbModule,
}));

afterEach(resetFortuneCalendar);

const BIRTH_TRACES = ["19900517", "1990-05-17", "900517", "19881102", "1988-11-02", "881102", "0930", "09:30"];
const ROBOTS = { index: false, follow: false };

interface MetadataModule {
  generateMetadata: (props: { params: Promise<{ locale: string; id: string }> }) => Promise<{ robots?: unknown }>;
}

async function robotsOf(path: string): Promise<unknown> {
  const loaded = await settle(async () => {
    const pageModule = (await import(/* @vite-ignore */ absoluteModulePath(path))) as MetadataModule;
    // 미리보기 카드의 글을 언어에 맞춰 내느라 Next 처럼 `params` 를 넘겨 부른다.
    return (await pageModule.generateMetadata({ params: Promise.resolve({ locale: "ko", id: "g-1" }) })).robots;
  });
  return loaded.ok ? loaded.value : { thrown: describeThrown(loaded.thrown) };
}

function tracesIn(texts: readonly string[]): string[] {
  return BIRTH_TRACES.filter((trace) => texts.some((text) => text.includes(trace)));
}

describe("그룹 주소의 개인정보", () => {
  it("TC-fortune-calendar-043 그룹·초대 주소와 페이지에 생년월일이 없고 검색 비노출이다", async () => {
    prepareGroupWorld();
    const cookie = await settle(() => ownershipCookieHeader(["r-a"]));
    expect(cookie.ok, `소유 쿠키를 만들지 못했다: ${cookie.ok ? "" : describeThrown(cookie.thrown)}`).toBe(true);

    // A 가 그룹을 만들고 B 가 출생 시각까지 넣어 들어온다.
    const created = await postCreateGroup({ resultId: "r-a", requestId: "q1", locale: "ko" }, cookie.ok ? cookie.value : null);
    const groupPath = typeof created.json?.groupPath === "string" ? created.json.groupPath : "";
    const invitePath = typeof created.json?.invitePath === "string" ? created.json.invitePath : "";
    const groupId = groupPath.split("/")[3] ?? "";
    expect({ http: created.status, groupPath: groupPath !== "" && invitePath !== "", groupId: groupId.length > 0 }, "만들기 응답").toEqual({
      http: 200,
      groupPath: true,
      groupId: true,
    });

    const form = fixtureJoinForm({ requestId: "j1", locale: "ko", birth: { year: 1988, month: 11, day: 2 } });
    form.delete("unknownTime");
    form.set("time", "09:30");
    const joined = await postJoinGroup(groupId, form);
    expect({ http: joined.status, status: joined.json?.status }, "들어오기 응답").toEqual({ http: 200, status: "joined" });

    // 두 페이지: 그룹 페이지는 A 의 쿠키로 들어오기 페이지는 쿠키 없이 그린다.
    const groupPage = await renderGroupPage(groupId, sessionP(["r-a"]));
    const joinPage = await renderJoinPage(groupId, SESSION_O);
    const newcomer = await renderGroupPage(groupId, sessionFromSetCookie(joined.setCookie));
    const hrefs = [...hrefsOf(groupPage.html), ...hrefsOf(joinPage.html), ...hrefsOf(newcomer.html)];
    expect(
      {
        pagesRendered: [groupPage.html, joinPage.html, newcomer.html].map((html) => html.length > 0),
        hrefsFound: hrefs.length > 0,
        traces: tracesIn([groupPath, invitePath, ...hrefs]),
      },
      "주소와 링크의 생년월일 흔적",
    ).toEqual({ pagesRendered: [true, true, true], hrefsFound: true, traces: [] });

    // 새 그룹 아이디 1000개: 열 글자이고 헷갈리는 글자가 없다.
    const ids = Array.from({ length: 1000 }, () => newGroupId());
    const badShape = ids.filter((id) => !/^[a-z0-9]{10}$/.test(id));
    const confusing = ids.filter((id) => /[ilo01]/.test(id));
    expect({ count: ids.length, badShape: badShape.length, confusing: confusing.length }, "newGroupId 1000개").toEqual({ count: 1000, badShape: 0, confusing: 0 });

    // 검색 비노출: 두 페이지 모듈의 generateMetadata() 반환값
    expect(
      {
        group: await robotsOf("apps/web/app/[locale]/group/[id]/page.tsx"),
        join: await robotsOf("apps/web/app/[locale]/group/[id]/join/page.tsx"),
      },
      "robots 메타데이터",
    ).toEqual({ group: ROBOTS, join: ROBOTS });
  });
});
