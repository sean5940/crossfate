/**
 * 그룹이 지워진 뒤 남은 판 시험(TC-fortune-calendar-065·066·067)이 같이 쓰는 도우미다.
 *
 * - `deepRecordOf(html, screen)`: 07 그룹 페이지나 09 남은 판에서 동료 표시·축 줄·풀이·요령 글자를 문서 순서로 모은다.
 * - `deletedWorld(watch, options)`: 멤버 A(만든 사람)·B·C 그룹 G 와 B 의 2027 그룹 상세 구매를 세운다.
 *   `record` 가 참이면 지우기 전 B 의 07 그룹 페이지에서 상세 글자를 기록한다. 이어서 A 의 쿠키로 지우기를 보내 응답을 낸다.
 * - `resultPageOf(session, resultId)`: 한국어 결과 페이지를 `{ html, thrown }` 으로 받는다.
 * - `opengraphOf(resultId)`: 결과 페이지의 공유 이미지 route 를 불러 응답 글자를 낸다. 던져도 값으로 받는다.
 *
 * apps/web 의 런타임 import 는 보호 경로 목록뿐이다. 나머지는 `import type` 으로만 가져온다.
 */

import { FORTUNE_CALENDAR_GUARDED_ROUTES } from "@/server/fortune-calendar/guarded-routes";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";

import { absoluteModulePath } from "../../open-to-unlock/support/page-env";

import { describeThrown, keyOf, textsOfKeyAll } from "./b11-deep-reading";
import { callGroupRoute, renderGroup, sessionOf, setupGroupWorld } from "./b17-group-env";
import type { GroupWorld, RouteReply } from "./b17-group-env";
import { settle } from "./observe";
import type { SettledRender } from "./observe";
import { purchaseSeed } from "./purchases";
import type { DeepReadWatch } from "./read-watch";

import type { BrowserSession } from "../../open-to-unlock/support/sessions";

export interface DeepRecord {
  labels: string[];
  axes: string[];
  readings: string[];
  tips: string[];
}

export function deepRecordOf(html: string, screen: "07" | "09"): DeepRecord {
  return {
    labels: textsOfKeyAll(html, keyOf(screen, "deep_member_label")),
    axes: textsOfKeyAll(html, keyOf(screen, "axis_score")),
    readings: textsOfKeyAll(html, keyOf(screen, "axis_reading")),
    tips: textsOfKeyAll(html, keyOf(screen, "work_tips")),
  };
}

/** 기록한 글자 가운데 이 html 에 그대로 나오는 것이다. */
export function recordedIn(record: DeepRecord, html: string): string[] {
  return [...record.axes, ...record.readings, ...record.tips].filter((text) => text !== "" && html.includes(text));
}

export interface DeletedWorld {
  world: GroupWorld;
  bought: PurchaseRecord;
  recorded: DeepRecord | null;
  deleteReply: RouteReply;
}

export interface DeletedOptions {
  purchase?: PurchaseRecord;
  /** 지우기 전 B 의 07 그룹 페이지에서 상세 글자를 기록한다. 열기 전 구매는 기록할 글자가 없어 거짓으로 둔다. */
  record: boolean;
}

export async function deletedWorld(watch: DeepReadWatch, options: DeletedOptions): Promise<DeletedWorld> {
  const bought = options.purchase ?? purchaseSeed("group-deep", "opened");
  const world = setupGroupWorld(watch, { members: ["A", "B", "C"], purchases: [bought] });
  let recorded: DeepRecord | null = null;
  if (options.record) {
    const page = await renderGroup(sessionOf("B"), world.groupId);
    recorded = deepRecordOf(page.html, "07");
  }
  const deleteReply = await callGroupRoute("groups-delete", world.groupId, sessionOf("A"));
  return { world, bought, recorded, deleteReply };
}

export function resultPageOf(session: BrowserSession, resultId: string): Promise<SettledRender> {
  return renderGroup(session, resultId, { name: "result-page", locale: "ko" });
}

export async function opengraphOf(resultId: string): Promise<string> {
  const settled = await settle(async () => {
    const route = FORTUNE_CALENDAR_GUARDED_ROUTES.find((entry) => entry.name === "result-opengraph");
    if (route === undefined) throw new Error("보호 경로 목록에 result-opengraph 가 없다");
    const imported = (await import(/* @vite-ignore */ absoluteModulePath(route.module))) as {
      default?: (props: { params: Promise<{ locale: string; id: string }> }) => Promise<Response>;
    };
    if (typeof imported.default !== "function") throw new Error("result-opengraph: default 가 함수가 아니다");
    const response = await imported.default({ params: Promise.resolve({ locale: "ko", id: resultId }) });
    return response.text();
  });
  return settled.ok ? settled.value : `던짐: ${describeThrown(settled.thrown)}`;
}
