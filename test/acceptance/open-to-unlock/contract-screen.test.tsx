// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 계약 내용 화면의 제공 방법 칸이 열어보기 흐름을 적는지 jsdom 에서 확인한다.
 * 칸 이름과 칸 문구가 화면에 있고 결제하면 바로 볼 수 있다는 옛 문구는 화면 어디에도 없다.
 * 칸 문구(`deliveryMethod`)만 글자 그대로 견준다. 기대값은 epic-20261104 영수증 화면 명세(UX-epic-20261104-05 3절)의 해요체 문장이다.
 * UXDR-0003 합니다체 문장에서 문장 끝만 해요체로 바꾼 글이라 낱말·조건과 아래 흐름 구절은 그대로다(UXDR-0023).
 * 칸 이름(`deliveryMethodLabel`)의 값은 brief 에 없어서 비어 있지 않음과 화면에 그려진 텍스트가 모듈 값과 같음만 본다.
 * 시험 진입점 `contractScreenElement` 는 모듈 대체 없이 그려진다(첫 실행에서 확인했다).
 * 진입점 모듈이 결제 화면 컴포넌트도 불러 오지만 이 파일은 결제 폼을 렌더하지 않아 라우터 훅이나 서버 액션 모듈을 바꾸지 않는다.
 * 페이지 모듈을 처음 불러오는 데 오래 걸릴 수 있어 파일 머리에서 시간 제한을 늘린다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { contractScreenElement } from "@/components/open-step/__tests__/premium-screens";
import { OPEN_STEP_CONTRACT_MESSAGES_KO } from "@/components/open-step/checkout-messages";
import { ContractDeliveryMethod } from "@/components/open-step/ContractDeliveryMethod";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { RECEIPT_COPY } from "../../../integration_test/acceptance/epic-20261104/support/copy";

import {
  AC_RETIRED_PHRASES,
  FIXTURE_SUBJECTS,
  React,
  describeError,
  expectContractMessagesMatchUxdr,
  expectUxKeysMatchRegistry,
  findAllByKey,
  found,
  phrasesIn,
  registryKey,
  settle,
} from "./support/widget-shared";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

vi.setConfig({ testTimeout: 60_000 });

afterEach(cleanup);

const PRODUCTS: readonly PremiumProduct[] = ["luck-deep", "match-deep"];

const LABEL_KEY = registryKey("05", "delivery_method_label");
const VALUE_KEY = registryKey("05", "delivery_method");

/** 제공 방법 칸이 열어보기 흐름을 말하는지 보는 구절이다. UXDR-0003 표의 칸 문구에서 골랐다. */
const FLOW_PHRASES = ["목차와 열어보기 버튼", "열어보기를 눌러야", "제공이 시작"];

/** 화면 어디에도 없어야 하는 옛 문구다. 지목된 문구 하나와 결제 기준으로 바로 볼 수 있다는 두 표현이다. */
const IMMEDIATE_VIEW_PHRASES = [AC_RETIRED_PHRASES[0], /결제하면 바로/, /바로 (이 화면에서 )?(보실|볼) 수 있/];

describe("계약 내용 화면 제공 방법 칸", () => {
  it("TC-open-to-unlock-052 계약 내용 화면의 제공 방법 칸이 열어보기 흐름을 적고 바로 볼 수 있다는 문구가 없다", async () => {
    // V5 먼저 대조: uxkey: 레지스트리와 UXDR-0002·0003·0004 문구
    expectUxKeysMatchRegistry();
    expectContractMessagesMatchUxdr();

    for (const product of PRODUCTS) {
      const subjectId = FIXTURE_SUBJECTS[product][0];
      const element = await settle(() => contractScreenElement({ product, subjectId, locale: "ko" }));
      expect(element.ok, `${product} 계약 내용 화면: ${element.ok ? "" : describeError(element.error)}`).toBe(true);
      if (!element.ok) throw element.error;
      const { container } = render(element.value);

      const labels = findAllByKey(container, LABEL_KEY);
      const values = findAllByKey(container, VALUE_KEY);
      expect(labels, `${product} 제공 방법 칸 이름 요소는 하나다`).toHaveLength(1);
      expect(values, `${product} 제공 방법 칸 값 요소는 하나다`).toHaveLength(1);
      const label = found(labels[0], `${product} 제공 방법 칸 이름 요소`);
      const value = found(values[0], `${product} 제공 방법 칸 값 요소`);

      expect(label.textContent, `${product} 칸 이름은 메시지 모듈 값이다`).toBe(OPEN_STEP_CONTRACT_MESSAGES_KO.deliveryMethodLabel);
      expect(value.textContent, `${product} 칸 문구는 영수증 화면 명세의 해요체 문구다`).toBe(RECEIPT_COPY.deliveryMethod);
      for (const phrase of FLOW_PHRASES) {
        expect(value.textContent, `${product} 칸 문구가 담는 구절`).toContain(phrase);
      }
      expect(phrasesIn(container, IMMEDIATE_VIEW_PHRASES), `${product} 화면에 남은 바로 볼 수 있다는 문구`).toEqual([]);
      cleanup();
    }

    const defaultMarkup = render(
      <dl>
        <ContractDeliveryMethod messages={OPEN_STEP_CONTRACT_MESSAGES_KO} />
      </dl>,
    ).container;
    expect(found(defaultMarkup.querySelector(`[data-ux-key="${LABEL_KEY}"]`), "기본 칸 이름 요소").tagName, "기본 칸 이름 요소 종류").toBe("DT");
    expect(found(defaultMarkup.querySelector(`[data-ux-key="${VALUE_KEY}"]`), "기본 칸 값 요소").tagName, "기본 칸 값 요소 종류").toBe("DD");
    cleanup();

    const tableMarkup = render(
      <table>
        <tbody>
          <tr>
            <ContractDeliveryMethod messages={OPEN_STEP_CONTRACT_MESSAGES_KO} labelAs="th" valueAs="td" />
          </tr>
        </tbody>
      </table>,
    ).container;
    expect(found(tableMarkup.querySelector(`[data-ux-key="${LABEL_KEY}"]`), "표 칸 이름 요소").tagName, "표 칸 이름 요소 종류").toBe("TH");
    expect(found(tableMarkup.querySelector(`[data-ux-key="${VALUE_KEY}"]`), "표 칸 값 요소").tagName, "표 칸 값 요소 종류").toBe("TD");
  });
});
