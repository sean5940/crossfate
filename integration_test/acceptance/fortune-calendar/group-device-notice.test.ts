// @vitest-environment node
/**
 * 들어오기 화면에 처음 들어온 기기에서 열라는 안내가 보이는지 본다. TC-fortune-calendar-074.
 * 멤버 A·B 그룹 G 의 초대 링크와 그룹 주소를 쿠키 없는 브라우저로 그린다. 두 화면 모두 들어오기 화면이어야 한다.
 *
 * Key 는 화면 명세 06 의 레지스트리와 먼저 맞춰 본다. 문구는 UXDR-0007 2절 표(화면 명세 06 3절)와 먼저 맞춰 본다.
 *   uxkey:ux.fortune_calendar.06.join_area  uxkey:ux.fortune_calendar.06.group_exists_notice  uxkey:ux.fortune_calendar.06.device_notice
 *   uxkey:ux.fortune_calendar.06.join_form  uxkey:ux.fortune_calendar.06.birth_input
 * 서버 모듈 대체는 TASK-0d module-mocks.ts 머리 주석의 복사용 줄이다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { JOIN_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";
import { fcKey } from "@/components/fortune-calendar/ux-key";

import { SESSION_O } from "../open-to-unlock/support/sessions";
import { keysInside, registryKey, textOfKey } from "./support/b07-page";
import { prepareGroupWorld, renderGroupPage, renderJoinPage } from "./support/b14-groups";
import { GROUP_CREATED_AT, GROUP_IDS } from "./support/groups";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { resetFortuneCalendar } from "./support/module-mocks";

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
  { actual: fcKey("06", "group_exists_notice"), registry: "uxkey:ux.fortune_calendar.06.group_exists_notice" },
  { actual: fcKey("06", "device_notice"), registry: "uxkey:ux.fortune_calendar.06.device_notice" },
  { actual: fcKey("06", "join_form"), registry: "uxkey:ux.fortune_calendar.06.join_form" },
  { actual: fcKey("06", "birth_input"), registry: "uxkey:ux.fortune_calendar.06.birth_input" },
] as const;
const [JOIN_AREA, GROUP_EXISTS, DEVICE_NOTICE, JOIN_FORM, BIRTH_INPUT] = KEY_PAIRS.map((pair) => registryKey(pair.registry)) as [string, string, string, string, string];

const DEVICE_TEXT = "이미 이 그룹에 들어왔다면 처음 들어온 기기에서 그룹을 열어 주세요. 여기서 다시 들어오면 새 동료로 한 번 더 들어가게 돼요.";
const GROUP_EXISTS_TEXT = "동료가 직장 그룹 궁합에 초대했어요. 내 생년월일을 넣고 들어오면 그룹 동료들과 나 사이의 궁합을 볼 수 있어요.";
const GROUP_ID = GROUP_IDS.G;

function readJoinScreen(html: string) {
  const inside = keysInside(html, JOIN_AREA) ?? [];
  return {
    order: inside.filter((key) => [GROUP_EXISTS, DEVICE_NOTICE, JOIN_FORM].includes(key)),
    device: textOfKey(html, DEVICE_NOTICE),
    birthInForm: (keysInside(html, JOIN_FORM) ?? []).includes(BIRTH_INPUT),
  };
}

describe("들어오기 화면 기기 안내", () => {
  it("TC-fortune-calendar-074 들어오기 화면에 처음 들어온 기기에서 열라는 안내가 보인다", async () => {
    expectKeysEqualRegistry(KEY_PAIRS);
    expectMessagesEqual(
      { groupExists: JOIN_MESSAGES_KO.groupExists, deviceNotice: JOIN_MESSAGES_KO.deviceNotice },
      { groupExists: GROUP_EXISTS_TEXT, deviceNotice: DEVICE_TEXT },
    );

    prepareGroupWorld({
      groups: [{ id: GROUP_ID, creatorResultId: "r-a", createdAt: GROUP_CREATED_AT, nextMemberNo: 3 }],
      members: [
        { groupId: GROUP_ID, resultId: "r-a", memberNo: 1, joinedAt: GROUP_CREATED_AT },
        { groupId: GROUP_ID, resultId: "r-b", memberNo: 2, joinedAt: GROUP_CREATED_AT },
      ],
    });

    // 쿠키 없는 브라우저로 초대 링크와 그룹 주소를 그린다. 둘 다 들어오기 화면이다.
    const invite = await renderJoinPage(GROUP_ID, SESSION_O);
    const group = await renderGroupPage(GROUP_ID, SESSION_O);
    const expected = { order: [GROUP_EXISTS, DEVICE_NOTICE, JOIN_FORM], device: DEVICE_TEXT, birthInForm: true };
    expect({ invite: readJoinScreen(invite.html), group: readJoinScreen(group.html) }, "두 화면의 들어오기 안내").toEqual({ invite: expected, group: expected });
  });
});
