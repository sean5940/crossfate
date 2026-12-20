// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 열기 전 리포트 영역의 목차와 안내 문구를 jsdom 에서 확인한다.
 * 목차 항목과 연 뒤 섹션 제목이 같은 목록인지, 안내 문구가 단순 변심 한정을 담고 열어보기 버튼보다 앞에 있는지를 본다.
 * 궁합 리포트는 연 뒤 화면에 궁합 유료 항목 이름표를 넘겨서 그린다. 이름표가 비어 있으면 맨 앞의 가드에서 실패한다.
 * 이 파일은 openReport 를 부르지 않아서 server-only 나 리포트 원천을 바꿔 끼우지 않는다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { OpenStepReport } from "@/components/open-step/OpenStepReport";
import { OPEN_STEP_MESSAGES_KO, getMatchPaidItemsLabels } from "@/components/open-step/messages";
import { ReportArea } from "@/components/open-step/ReportArea";
import type { ReportView } from "@/server/open-step/report-view";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import {
  FIXTURE_SUBJECTS,
  React,
  SCREEN_OF_PRODUCT,
  UXDR_0002,
  expectLabelsFilled,
  expectMessagesMatchUxdr,
  expectNoticeMessagesMatchUxdr,
  expectUxKeysMatchRegistry,
  fixtureMatchPaidItems,
  fixtureReport,
  follows,
  found,
  keyed,
  keyedAll,
  textsOf,
} from "./support/widget-shared";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

afterEach(cleanup);

const PRODUCTS: readonly PremiumProduct[] = ["luck-deep", "match-deep"];

/** 리포트 자리 안에서 위에서 아래로 놓여야 하는 요소 여섯 개다. */
const AREA_ORDER = ["report_title", "toc_heading", "toc", "pre_open_notice", "anyone_opens_notice", "open_button"] as const;

/** 상품의 표준 subjectId 로 열기 전 뷰와 연 뒤 뷰를 만든다. 두 뷰는 같은 픽스처 리포트에서 나온다. */
function viewsOf(product: PremiumProduct) {
  const subjectId = FIXTURE_SUBJECTS[product][0];
  const report = found(fixtureReport(product, subjectId), `픽스처 리포트 ${product}`);
  const preOpen: Extract<ReportView, { kind: "pre_open" }> = {
    kind: "pre_open",
    product,
    subjectId,
    title: report.title,
    toc: report.sections.map((section) => section.title),
  };
  const opened: Extract<ReportView, { kind: "opened" }> = {
    kind: "opened",
    product,
    subjectId,
    title: report.title,
    sections: report.sections,
    paidItems: fixtureMatchPaidItems(subjectId),
  };
  return { report, preOpen, opened };
}

describe("열기 전 리포트 영역", () => {
  it("TC-open-to-unlock-005 화면의 목차 항목 목록과 섹션 제목 목록이 같다", () => {
    // V5 먼저 대조: uxkey: 레지스트리와 UXDR-0002·0003·0004 문구
    expectUxKeysMatchRegistry();
    expectMessagesMatchUxdr();
    const labels = getMatchPaidItemsLabels("ko");
    expectLabelsFilled(labels);

    for (const product of PRODUCTS) {
      const screen = SCREEN_OF_PRODUCT[product];
      const { report, preOpen, opened } = viewsOf(product);
      const titles = report.sections.map((section) => section.title);

      const before = render(<ReportArea view={preOpen} messages={OPEN_STEP_MESSAGES_KO} paidItemsLabels={labels} />);
      const toc = found(keyed(before.container, screen, "toc"), `${product} 열기 전 toc`);
      const tocItems = keyedAll(before.container, screen, "toc_item");
      const tocTexts = textsOf(tocItems);
      const bodiesBefore = keyedAll(before.container, screen, "section_body");
      cleanup();

      const after = render(<ReportArea view={opened} messages={OPEN_STEP_MESSAGES_KO} paidItemsLabels={labels} />);
      const sectionTitles = keyedAll(after.container, screen, "section_title");
      const sectionTexts = textsOf(sectionTitles);
      const firstTitle = found(sectionTitles[0], `${product} 연 뒤 첫 section_title`);

      expect(tocTexts, `${product} 목차 항목은 섹션 제목과 같다`).toEqual(sectionTexts);
      expect(sectionTexts, `${product} 섹션 제목은 픽스처 리포트의 섹션 제목이다`).toEqual(titles);
      expect(toc.tagName, `${product} toc 요소`).toBe("OL");
      expect(
        tocItems.map((item) => item.tagName),
        `${product} toc_item 요소`,
      ).toEqual(titles.map(() => "LI"));
      expect(
        tocItems.flatMap((item) => Array.from(item.querySelectorAll("a, button"))),
        `${product} toc_item 안의 링크와 버튼`,
      ).toHaveLength(0);
      expect(bodiesBefore, `${product} 열기 전 section_body`).toHaveLength(0);
      expect(document.activeElement, `${product} 연 뒤 초점`).not.toBe(firstTitle);
      cleanup();
    }
  });

  it("TC-open-to-unlock-006 안내 문구는 단순 변심 한정을 담고 같은 리포트 자리 안에서 열어보기 버튼보다 앞에 있다", () => {
    // V5 먼저 대조: uxkey: 레지스트리와 UXDR-0002·0003·0004 문구
    expectUxKeysMatchRegistry();
    expectMessagesMatchUxdr();
    expectNoticeMessagesMatchUxdr();

    for (const product of PRODUCTS) {
      const screen = SCREEN_OF_PRODUCT[product];
      const { preOpen } = viewsOf(product);

      const { container } = render(
        <OpenStepReport
          product={product}
          subjectId={preOpen.subjectId}
          title={preOpen.title}
          toc={preOpen.toc}
          messages={OPEN_STEP_MESSAGES_KO}
        />,
      );
      const area = found(keyed(container, screen, "report_area"), `${product} report_area`);
      const notice = found(keyed(container, screen, "pre_open_notice"), `${product} pre_open_notice`);
      const button = found(keyed(container, screen, "open_button"), `${product} open_button`);
      const heading = found(keyed(container, screen, "toc_heading"), `${product} toc_heading`);

      expect(area.contains(notice), `${product} 안내 문구는 report_area 안에 있다`).toBe(true);
      expect(area.contains(button), `${product} 버튼은 report_area 안에 있다`).toBe(true);
      expect(follows(notice, button), `${product} 버튼은 안내 문구 뒤에 온다`).toBe(true);
      expect(notice.textContent, `${product} 안내 문구`).toBe(UXDR_0002.notice);
      expect(notice.textContent, `${product} 안내 문구는 단순 변심 한정을 담는다`).toContain("단순 변심");
      expect(button.textContent, `${product} 버튼 문구`).toBe(UXDR_0002.openButton);
      expect(heading.textContent, `${product} 목차 머리말`).toBe(OPEN_STEP_MESSAGES_KO.tocHeading);

      let previous: Element | null = null;
      let previousName = "";
      for (const name of AREA_ORDER) {
        const current = found(keyed(container, screen, name), `${product} ${name}`);
        expect(area.contains(current), `${product} ${name} 는 report_area 안에 있다`).toBe(true);
        if (previous !== null) {
          expect(follows(previous, current), `${product} ${previousName} 다음에 ${name} 가 온다`).toBe(true);
        }
        previous = current;
        previousName = name;
      }
      cleanup();
    }
  });
});
