/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁: 구현이 인자를 쓰면 이 줄을 지운다 */
/**
 * 리포트 영역에 무엇을 그릴지 구매 기록으로 판정한다.
 *
 * 세 갈래를 낸다.
 * - `pre_open`: 결제가 확인됐고 환불하지 않았고 열람 시각이 없다. 리포트 제목과
 *   섹션 제목 목록만 담는다. 환불 처리 중인 구매도 환불이 끝나기 전까지는 여기다.
 * - `opened`: 열람 시각이 있다. 섹션 제목과 본문을 담는다.
 * - `unchanged`: 결제 확인 전이거나 환불됐거나 구매가 없다. 기존 렌더 경로에 넘겨
 *   지금 동작을 바꾸지 않는다.
 *
 * 이 파일은 스텁이다. `getReportView` 는 항상 `unchanged` 를 돌려주므로 연결되어도
 * 기존 화면이 그대로 나온다.
 */

import type { PremiumProduct, PurchaseStore } from "@/server/purchases/purchase-store";

import type { ReportSection } from "./report-content";

export type ReportView =
  | { kind: "pre_open"; product: PremiumProduct; subjectId: string; title: string; toc: string[] }
  | {
      kind: "opened";
      product: PremiumProduct;
      subjectId: string;
      title: string;
      sections: ReportSection[];
    }
  | { kind: "unchanged" };

export interface ReportViewDeps {
  store: PurchaseStore;
}

/**
 * `deps` 를 빼면 `getPurchaseStore()` 를 쓴다. `pre_open` 은 `loadReportOutline` 만
 * 부르고 `opened` 는 `loadReportSections` 를 부른다.
 */
export async function getReportView(
  product: PremiumProduct,
  subjectId: string,
  deps?: ReportViewDeps,
): Promise<ReportView> {
  return { kind: "unchanged" };
}
