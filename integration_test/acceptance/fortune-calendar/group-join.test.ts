// @vitest-environment node
/**
 * 초대 링크에서 넣은 한 사람 분 생년월일이 새 결과로 저장되고 그 사람이 멤버가 되는지 본다. TC-fortune-calendar-029.
 * 멤버가 A 하나인 그룹 G 에 쿠키 없는 브라우저가 들어온다. 결과 만들기는 대역(`creatorDouble`)이 맡는다.
 * 실제 `ResultCreator` 로 한 번 더 돌리는 일은 테스트 계획 N절이 TASK-0a 대응표가 대역 자리를 적은 뒤로 미뤘다.
 *
 * Key 는 화면 명세 06·07 의 레지스트리와 먼저 맞춰 본다. 문구 상수는 쓰지 않는다.
 *   uxkey:ux.fortune_calendar.06.join_area  uxkey:ux.fortune_calendar.06.join_form  uxkey:ux.fortune_calendar.06.birth_input
 *   uxkey:ux.fortune_calendar.07.group_page
 * 서버 모듈 대체는 TASK-0d module-mocks.ts 머리 주석의 복사용 줄이다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { fcKey } from "@/components/fortune-calendar/ux-key";
import { fixtureJoinForm } from "@/server/groups/__tests__/fixtures";

import { ownerCookieName, ownerCookieValue, sessionP } from "../open-to-unlock/support/sessions";
import { keysInside, registryKey } from "./support/b07-page";
import { countKey, describeThrown } from "./support/b11-deep-reading";
import { GROUP_NOW, postJoinGroup, prepareGroupWorld, redirectOf, renderGroupPage, renderJoinPage, sessionFromSetCookie } from "./support/b14-groups";
import { GROUP_CREATED_AT, GROUP_IDS, GROUP_RESULTS } from "./support/groups";
import { expectKeysEqualRegistry } from "./support/key-check";
import { resetFortuneCalendar, SESSION_O } from "./support/module-mocks";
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

const KEY_PAIRS = [
  { actual: fcKey("06", "join_area"), registry: "uxkey:ux.fortune_calendar.06.join_area" },
  { actual: fcKey("06", "join_form"), registry: "uxkey:ux.fortune_calendar.06.join_form" },
  { actual: fcKey("06", "birth_input"), registry: "uxkey:ux.fortune_calendar.06.birth_input" },
  { actual: fcKey("07", "group_page"), registry: "uxkey:ux.fortune_calendar.07.group_page" },
] as const;
const [JOIN_AREA, JOIN_FORM, BIRTH_INPUT, GROUP_PAGE] = KEY_PAIRS.map((pair) => registryKey(pair.registry)) as [string, string, string, string];

const GROUP_ID = GROUP_IDS.G;

describe("초대 링크로 들어오기", () => {
  it("TC-fortune-calendar-029 초대 링크에서 넣은 한 사람 분 생년월일이 새 결과로 저장되고 멤버가 된다", async () => {
    expectKeysEqualRegistry(KEY_PAIRS);

    const { groups, creator } = prepareGroupWorld({
      now: GROUP_NOW,
      groups: [{ id: GROUP_ID, creatorResultId: "r-a", createdAt: GROUP_CREATED_AT, nextMemberNo: 2 }],
      members: [{ groupId: GROUP_ID, resultId: "r-a", memberNo: 1, joinedAt: GROUP_CREATED_AT }],
    });

    // 들어오기 페이지: 한 사람 분 입력만 있고 멤버 정보가 없다.
    const joinPage = await renderJoinPage(GROUP_ID, SESSION_O);
    const birthA = GROUP_RESULTS.A.birth;
    const memberTraces = [birthA, birthA.replaceAll("-", ""), birthA.replaceAll("-", "").slice(2), "r-a"].filter((trace) => joinPage.html.includes(trace));
    expect(
      {
        area: countKey(joinPage.html, JOIN_AREA),
        form: countKey(joinPage.html, JOIN_FORM),
        birthInputsInForm: (keysInside(joinPage.html, JOIN_FORM) ?? []).filter((key) => key === BIRTH_INPUT).length,
        memberTraces,
      },
      "들어오기 페이지",
    ).toEqual({ area: 1, form: 1, birthInputsInForm: 1, memberTraces: [] });

    // 들어오기 요청: 새 결과가 만들어지고 쿠키는 헤더로만 간다.
    const form = fixtureJoinForm({ requestId: "j1", locale: "ko", birth: { year: 1988, month: 11, day: 2 } });
    const joined = await postJoinGroup(GROUP_ID, form);
    const newResultId = creator.creates[0]?.resultId ?? "";
    const expectedCookie = `${ownerCookieName(newResultId)}=${ownerCookieValue(newResultId)}`;
    const count = await settle(() => groups.countMembers(GROUP_ID));
    const members = await settle(() => groups.listMembers(GROUP_ID));
    expect(
      {
        http: joined.status,
        status: joined.json?.status,
        cookieHeader: (joined.setCookie ?? "").includes(expectedCookie) && newResultId !== "",
        bodyHasSetCookie: joined.json !== null && "setCookie" in joined.json,
        creates: creator.creates.length,
        removes: creator.removes.length,
        count: count.ok ? count.value : describeThrown(count.thrown),
        members: members.ok ? members.value.map((member) => [member.resultId, member.memberNo]) : describeThrown(members.thrown),
      },
      "들어오기 요청",
    ).toEqual({
      http: 200,
      status: "joined",
      cookieHeader: true,
      bodyHasSetCookie: false,
      creates: 1,
      removes: 0,
      count: 2,
      members: [["r-a", 1], [newResultId, 2]],
    });

    // 받은 쿠키의 그룹 페이지는 멤버 화면이다.
    const newcomer = await renderGroupPage(GROUP_ID, sessionFromSetCookie(joined.setCookie));
    expect(countKey(newcomer.html, GROUP_PAGE), "새 멤버의 그룹 페이지").toBe(1);

    // 이미 멤버인 A 의 브라우저는 들어오기 폼 대신 그룹 주소로 307 이동한다.
    const member = await renderJoinPage(GROUP_ID, sessionP(["r-a"]));
    expect(
      { redirect: redirectOf(member.thrown), joinForms: countKey(member.html, JOIN_FORM) },
      "멤버의 들어오기 페이지 요청",
    ).toEqual({ redirect: { to: `/ko/group/${GROUP_ID}`, status: "307" }, joinForms: 0 });
  });
});
