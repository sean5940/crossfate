<!-- template: context/v1.0 -->
---
doc-type: context
created: 2026-11-13
last-reviewed: 2026-11-13
status: active
epic-key: result-expectation-gap
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
related:
  - .planning/epics/result-expectation-gap/tasks/TASK-20.md
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
  - .planning/epics/result-expectation-gap/context/TASK-19.md
supersedes: null
superseded-by: null
---

# TASK-20 설계 사본 (ADR-0016 2026-11-13 판, 엔지니어 트랙)

S4b 워커는 Product 저장소를 읽지 못한다. S4a 계획 세션이 입력 사본의 ADR-0016 에서 2026-11-13 S3 재진입으로 바뀐 줄을 원문 그대로 옮겼다. 인용 줄(`> `)은 원문이다. 원문과 다르면 원문이 이긴다. 바뀌지 않은 2절·6절 줄은 `context/TASK-0a.md` 2.1 사본 그대로다. 둘이 다르면 이 파일이 이긴다. 이 판 TC 원문은 `context/TASK-19.md` 다.

## 1. 원본

| Product 경로 | git blob | sha256 |
|---|---|---|
| decisions/adr/0016-result-page-assembly.md | 1e39a21c76e23f7ad0be7a00db60612262fc4c4d | 368843450e8a863551f6289010691bf42431beb8f55ccdc0817bf9a0a2ea08dc |

ADR-0029(epic-20261104)·ADR-0027·ADR-0026(e2-e3-54-23) 본문은 이 계획 입력 사본에 없다. main 을 epic root 에 들인 뒤 그 결정의 코드(`RESULT_BODY_CHILD_ORDER`·`initiallyOpenSectionKeys`·`paidSlotContent`·`PurchaseGuideCard`·`FoldedSectionListProps.groups`·`ResultBodyModel.sectionGroups`)가 정본이다.

## 2. 1절 제약 새 줄

> - 이 ADR 뒤에 승인된 ADR-0029(epic-20261104, UXDR-0022)가 이 ADR 2절 몇 곳을 새 판으로 바꿨고 운영 코드가 그 모양이다. 결과 본문 직계 자식 순서를 유형 먼저로(2.1), 접힌 구획을 소제목 단 묶음 셋으로 나누고 구획이 3개 이상이면 성격 설명 하나를 처음부터 펼친 채로(2.2), 결과 화면의 결제 진입 폼(`paid_checkout_entry`)을 걷고 결제 화면으로 가는 안내 카드 링크로(2.1·2.3) 바꿨다. 이 가운데 순서와 처음 펼침 둘은 이 에픽 PRD(REQ-result-expectation-gap-001·AC-result-expectation-gap-001 운세 요약 먼저, REQ-result-expectation-gap-003·AC-result-expectation-gap-003 처음엔 나머지 구획 본문이 안 보임)와 맞선다. 그래서 2절은 이 둘을 구현 지시로 두지 않고 N절 상류 확인 요청 「결과 본문 순서와 처음 펼침」 으로 묻는다. 나머지는 PRD 와 맞서지 않아 ADR-0029 가 정본이다(2절 「ADR-0029 와의 관계」).

## 3. 2절 「ADR-0029 와의 관계」

> - ADR-0029 와의 관계. ADR-0029 가 이 ADR 위에 바꾼 것을 둘로 나눈다.
>   - 이 에픽 PRD 와 맞서는 둘: 결과 본문 직계 자식 순서(ADR-0029 2.1 `RESULT_BODY_CHILD_ORDER`, 이 에픽 REQ-result-expectation-gap-001·AC-result-expectation-gap-001 과 맞섬)와 처음 펼침(ADR-0029 2.2 `initiallyOpenSectionKeys`, 구획이 3개 이상이면 성격 설명 본문이 처음 렌더에 보인다. 이 에픽 REQ-result-expectation-gap-003·AC-result-expectation-gap-003 은 운세 요약·유료 안내 자리·유형·반응 항목 밖 구획의 본문이 처음 렌더에 보이지 않기를 요구한다). 이 ADR 아래 「페이지 조립」 의 번호 순서와 「접힘 구현」 의 「처음은 모두 접힘」 은 이 에픽 PRD 가 정한 모양을 적은 것이고, 둘 다 N절 상류 확인 요청 「결과 본문 순서와 처음 펼침」 의 답이 오기 전에는 구현 지시가 아니다. 답 전에는 S4a 가 운영 `RESULT_BODY_CHILD_ORDER` 와 `initiallyOpenSectionKeys` 를 바꾸는 task 를 두지 않는다.
>   - 맞서지 않는 것: 접힌 구획 묶음과 소제목(`section_group`, ADR-0029 2.2. 이 에픽 PRD 는 접힌 목록 안 순서와 소제목을 정하지 않는다), 유료 안내 자리 안 모양(ADR-0029 2.1 `paidSlotContent`, 결제 진입 폼 대신 `PurchaseGuideCard` 의 `guide_button` 링크. REQ-result-expectation-gap-006 은 자리 안을 이 에픽이 바꾸지 말라는 요구이고 이 에픽은 바꾸지 않는다), 결과 본문 밖 다음 행동 덩어리와 `h1` 제목, 6절 `ResultBodyModel`·`assembleResultBody` 입력·`FoldedSectionListProps`·`FoldedSectionProps` 의 칸. 이것들은 ADR-0029 2절·6절이 정본이고 이 ADR 6절의 같은 줄은 옛 판이다. S4a 는 ADR-0029 판으로 짓는다.
>   - 이 ADR 의 나머지(결과 읽기·운세 요약·문장 경계·출생 시각 없음 안내·반응 항목·항목 키·창작자 판정·접힘 본문을 처음 HTML 에 담고 `hidden` 과 `useState` 로 펼치는 구현·빈 구획 빼기·불러오는 중·덩어리 세기)는 ADR-0029 가 그대로 쓴다.

## 4. 2절 「페이지 조립」 머리와 `paid_slot` 줄

> - 페이지 조립(`assembleResultBody`, 순수 함수). 입력은 결과 읽기, 창작자 여부, 저장된 반응(창작자일 때만), 로캘 문구다. 결과 본문 컨테이너(`result_body`)의 직계 자식은 아래 다섯 가지 밖에 없다. 아래 번호 순서는 이 에픽의 승인된 PRD(REQ-result-expectation-gap-001·006, AC-result-expectation-gap-001)가 정한 순서다. 이 ADR 뒤에 승인된 ADR-0029 2.1(UXDR-0022, epic-20261104)이 이 순서를 `type_block` → `fortune_summary` → `paid_slot` → `section_list` → `reaction_list`·`timing_block` 으로 바꿨고 지금 운영 코드의 순서 정본은 그 ADR 의 `RESULT_BODY_CHILD_ORDER` 다. 두 결정이 맞서므로 어느 순서가 정본인지는 N절 상류 확인 요청 「결과 본문 순서와 처음 펼침」 으로 PO 에게 묻는다. 답이 오기 전에는 이 순서가 구현 지시가 아니다. S4a 는 결과 본문 직계 자식 순서를 바꾸는 task 를 두지 않고 운영 `RESULT_BODY_CHILD_ORDER` 를 되돌리지 않는다. 다섯 자식의 안 모양과 덩어리 세기(아래)는 두 순서 어느 쪽에서나 그대로다.

> 2. `paid_slot`: 기존 리포트 자리를 감싸는 컨테이너. 안 모양의 지금 정본은 ADR-0029 2.1 `paidSlotContent` 다(판매가 켜졌고 사지 않은 결과는 결제 진입 폼 대신 `PurchaseGuideCard` 의 `guide_button` 링크, 위 「ADR-0029 와의 관계」). 아래 이 단락의 사기 전 표시와 `paid_checkout_entry` 는 ADR-0029 전의 옛 판이고, 자리를 둘지 말지(`shouldOmitPaidOffer`)와 산 결과의 `ReportArea` 는 ADR-0029 도 그대로다. (뒤 옛 판 문장은 `context/TASK-0a.md` 2.1 과 같다.)

## 5. 2절 「접힘 구현」

> - 접힘 구현(`FoldedSectionList`, 'use client'). 구획마다 `button[aria-expanded][aria-controls]`(`section_toggle`)과 본문 `div[hidden]`(`section_body`)이다. 본문은 서버 렌더가 처음 HTML 에 담고(구획 본문은 서버 컴포넌트가 만든 `ReactNode` 를 prop 으로 넘긴다) 펼침은 컴포넌트 안 상태만 바꾼다. 라우터 이동·`fetch`·서버 액션을 부르지 않아 오프라인에서도 펼친다(AC-result-expectation-gap-005). 구획마다 펼침 상태가 따로이고 기억하지 않는다(PRD 5절). 처음 렌더의 펼침은 이 에픽 REQ-result-expectation-gap-003·AC-result-expectation-gap-003 대로 모두 접힘이다. 그런데 이 ADR 뒤에 승인된 ADR-0029 2.2 가 구획이 3개 이상이면 성격 설명(`personality`) 하나를 처음부터 펼친 채로(`initiallyOpenSectionKeys`, 본문에 `hidden` 이 없다) 바꿨고 운영 코드가 그 모양이다. 처음 펼친 성격 설명 본문은 처음 렌더에 보이므로 AC-result-expectation-gap-003 과 맞선다. 어느 쪽이 정본인지는 N절 상류 확인 요청 「결과 본문 순서와 처음 펼침」 이 순서와 함께 묻고, 답 전에는 이 문장의 「모두 접힘」 이 구현 지시가 아니며 S4a 가 운영 `initiallyOpenSectionKeys` 를 바꾸지 않는다. 처음 펼친 구획이 있든 없든 본문을 처음 HTML 에 담고 `hidden` 과 컴포넌트 상태로 펼치는 구현은 같다. 텍스트 구획의 문장 요소에는 `section_sentence` Key 를 단다. 교차 비교 구획처럼 문장 목록이 아닌 본문은 기존 마크업을 그대로 본문으로 넣는다.

## 6. 2절 「기존 인수 시험 맞추기」 결제 진입 줄 끝

> … 관측은 6절 `submitPaidCheckoutEntryForTest` 하나로 한다. 지금 진입이 결과 id 를 어떻게 넘기는지(서버 액션에 묶인 인자, 숨은 칸, 요청 문맥 등)는 TASK-0a 가 확인해 N절에 적고 그 길을 도우미가 그대로 탄다. 결제창 요청 값에 결과 id 가 없어 이 관측이 서지 않으면 폼을 고치지 않고 N절 상류 확인 요청으로 올린다. ADR-0029 뒤 지금 운영에서는 이 폼이 결과 화면에 없고 결과 화면의 진입은 `guide_button` 링크(`premiumCheckoutPath('luck-deep', locale, id)`)다. 그래서 도우미는 그 링크가 여는 결제 화면의 `CheckoutOpenStepBlock` 을 제출해 같은 값을 관측한다. 옛 Key `paid_checkout_entry` 를 찾던 단언은 ADR-0029 2.9 「다른 에픽 시험 맞추기」 대로 `guide_button` 으로 옮기고 결제 진입 골든은 결제 화면에서 다시 뽑는다. 관측하는 것(결제창 요청 값의 상품 id·대상 id)은 Q-result-expectation-gap-38 답 그대로이고 이 에픽은 결제 화면 폼도 바꾸지 않는다.

## 7. 6절 머리와 바뀐 주석

> 아래 가운데 `ResultBodyModel`·`assembleResultBody` 입력·`FoldedSectionListProps`·`FoldedSectionProps`·`ResultBody` 의 자식 순서는 ADR-0029 6절이 새 판으로 바꿨고 그쪽이 정본이다(2절 「ADR-0029 와의 관계」). 이 절의 그 줄은 이 ADR 의 첫 판 기록이다. `submitPaidCheckoutEntryForTest` 의 진입 길은 2절 「결제 진입」 끝 문장대로 결과 화면의 `guide_button` 링크가 여는 결제 화면을 탄다.

```text
apps/web/test-support/paid-entry-flow.ts   // 시험 진입점(도움 모듈). 운영 코드가 import 하지 않는다
  export interface PaidEntryCheckoutObservation { checkoutOpened: boolean; productId: string | null; targetId: string | null; error: string | null }
    // checkoutOpened 는 unlockReport 반환에 checkout 이 있는가. productId·targetId 는 그 checkout 값(결제창을 여는 요청)이 싣는 상품 id·대상 id 이고 confirmPayment 의 productId·targetId(ADR-0001 6절)와 같은 값. 없으면 null. error 는 반환의 error 값
  export function submitPaidCheckoutEntryForTest(input: { locale: AppLocale; resultId: string }): Promise<PaidEntryCheckoutObservation>
    // resultPageElement(locale, resultId) 를 렌더해 결과 화면 진입(지금 운영은 guide_button 링크, 2절 「결제 진입」)이 여는 결제 화면 폼이 제출하는 값(TASK-0a 가 확인한 길: 숨은 칸·묶인 인자·요청 문맥)을 그대로 모아
    // ADR-0021 runUnlockReportForTest 로 운영 unlockReport 를 한 번 부른다. 결제 대행사는 대역이다. 구매 기록 수는 관측값에 없다(Q-result-expectation-gap-38)
    // AC-result-expectation-gap-006: 판매가 켜진 판의 사지 않은 결과면 checkoutOpened true, productId 'luck-deep', targetId === resultId

apps/web/components/result-layout/FoldedSectionList.tsx   // 'use client'
    // … 펼침은 useState 만. fetch·router·server action 을 부르지 않는다. 처음은 모두 접힘(이 에픽 PRD 판. 운영은 ADR-0029 2.2 의 성격 설명 처음 펼침이고 정본은 N절 상류 확인 요청 「결과 본문 순서와 처음 펼침」 의 답이 정한다)
```

## 8. 3절 리스크 새 행

> | 결과 본문 순서와 처음 펼침이 이 에픽 PRD(운세 요약 먼저, 처음엔 모두 접힘)와 운영 ADR-0029(유형 먼저, 성격 설명 처음 펼침)로 갈린 채 S4 에 들어감 | 이 에픽 S4 가 운영 순서·펼침을 되돌려 epic-20261104 판정 기간 중 화면이 바뀌거나, 운영 모양을 둔 채 AC-result-expectation-gap-001·003 TC 가 red 로 남는다 | N절 상류 확인 요청 「결과 본문 순서와 처음 펼침」 의 답을 S4a 전에 받는다. 답 전에는 S4a 가 순서와 처음 펼침을 바꾸는 task 를 두지 않는다(2절 「ADR-0029 와의 관계」). S4a 검토가 `RESULT_BODY_CHILD_ORDER`·`initiallyOpenSectionKeys` 를 고치는 task 가 답과 맞는지 본다 |

## 9. N절 상류 확인 요청 「결과 본문 순서와 처음 펼침」 요약

PO 질문. 선택지 (a) 운영 모양(ADR-0029)을 둘 다 따르고 이 에픽 two-pager G-01·REQ-001·AC-001·REQ-003·AC-003 을 고친다 / (b) 이 에픽 모양을 지켜 이 에픽 S4 가 운영 순서를 운세 요약 먼저로, 처음 펼침을 모두 접힘으로 되돌리고 epic-20261104 를 CR 로 고친다 / (c) 순서와 처음 펼침을 이 에픽 범위에서 빼는 CR. 제안 (a), 표지 없음(S1). 이 질문은 2026-11-13 계획 시점에 questions.md 에 없고 답도 없다.
