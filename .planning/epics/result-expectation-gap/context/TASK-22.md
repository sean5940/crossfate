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
  - .planning/epics/result-expectation-gap/tasks/TASK-22.md
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
  - .planning/epics/result-expectation-gap/context/TASK-0b.md
supersedes: null
superseded-by: null
---

# TASK-22 설계 사본 (S4b 워커용)

S4b 워커는 Product 저장소를 읽지 못한다. 2026-11-13 S4a 계획 세션이 입력 사본에서 테스트 계획 새 판(S4b 수리 정정 뒤 S3 재진입, 원문 N절 19)의 바뀐 TC 원문과 그 판이 기대는 ADR-0016·0020 줄을 옮겼다. 인용 줄(`> `)은 원문 그대로다. 원문과 다르면 원문이 이긴다. 같은 TC 의 옛 사본(`context/TASK-0b.md` 2절, `context/TASK-19.md`)과 이 파일이 다르면 이 파일이 이긴다. `context/TASK-19.md`·`context/TASK-20.md` 는 ADR-0029 코드가 main 에 들었다는 틀린 전제로 쓴 옛 사본이라 따르지 않는다.

## 1. 입력 sha256

| Product 경로 | git blob | sha256 |
|---|---|---|
| epics/result-expectation-gap/test-plan.md | 0964bf5041ee02212a1a24ad05e0675e15a06182 | bf905557020791cb26f6983fa8cf5d573a26e8c2c66437d1dcbfd564c8bf486d |
| decisions/adr/0016-result-page-assembly.md | 04b311142e962491e178f53269db0928d48e64b7 | 43f3fa732b5088e10509ff2efb16be1adea4f27f3c42e3131a475285de00d4a0 |
| decisions/adr/0020-deployment.md | 03f69fafa7f9163c23393ab78b33d074d5b5d34a | 4a7d5f71392001098e19ee2aa102c3d4ad8c621a1e4f770f75a162ca19c84939 |

## 2. 테스트 계획 사본

### 2.1 1절 공통 규칙에서 바뀐 줄

widget 행:

> | widget | jsdom 에서 `FoldedSectionList`·`ReactionList`·`ResultLoadingIndicator`·`loading.tsx` 기본 export 를 렌더하고 Testing Library 로 누른 뒤 `[data-ux-key="..."]`·`aria-*`·`hidden` 을 본다. 반응 요청은 1절 「반응 다리」 로 실제 `handleReactionRequest` 에 닿는다. `FoldedSectionList` 의 prop 꼴은 ADR-0016 6절(`sections`, 구획마다 `id`·`title`·`body`)이다 | 위 컴포넌트, `REACTION_MESSAGES_KO`·`RESULT_LAYOUT_MESSAGES_KO`, `reactionItemReducer` |

> - Key 표기: 이 문서는 Key 를 `<NN>.<element>` 로 줄여 적는다. 실제 값은 머리 `ux.result_expectation_gap.` 를 붙인 문자열이다(예: `01.paid_slot` = `ux.result_expectation_gap.01.paid_slot`). 테스트는 `resultUxKey(screen, element)` 로 만든 문자열과 레지스트리 Key(`uxkey:` 를 뗀 값)를 둘 다 상수로 두고 같은지 먼저 확인한 뒤 쓴다. 유료 안내 자리 안 요소는 UX-open-to-unlock-01 의 Key(`ux.open_to_unlock.01.*`, keys.md N절)를 open-to-unlock 테스트 계획이 쓰는 상수 그대로 쓴다. 이 에픽 뒤 epic root 에 든 결정이 결과 화면에 더한 Key 는 그 결정의 문자열을 상수로 그대로 쓴다: `TIMING_BLOCK` = `ux.e2_e3_54_23.01.timing_block`(다른 브라우저 문맥의 시기 특징 덩어리, ADR-0027 2.3, epic root 코드에 있다).
> - 기준 코드(ADR-0016 1절 제약·2절 「ADR-0029 와의 관계」): 이 계획의 TC 는 epic root 의 지금 코드(main 과 그 위의 ADR-0026·0027)에 이 에픽 ADR-0016~0020 을 지은 판을 본다. ADR-0029(epic-20261104)의 코드(유형 먼저 순서 `RESULT_BODY_CHILD_ORDER`, 성격 설명 처음 펼침 `initiallyOpenSectionKeys`, 접힌 구획 묶음·소제목 `section_group`, 안내 카드 `PurchaseGuideCard`·`guide_button`, 결과 본문 밖 다음 행동 덩어리)는 main 에도 epic root 에도 없고 이 에픽이 짓지 않는다. 그래서 이 계획은 그 심볼·Key·prop 꼴을 찾지 않는다. ADR-0029 코드가 나중에 main 에 들면 이 계획의 순서·처음 접힘·`01.paid_checkout_entry` 단언을 고치는 일은 ADR-0029 2.9 대로 epic-20261104 몫이다(5절). 순서 단언은 AC 가 정한 것(운세 요약이 첫 덩어리, 유료 안내 자리가 그 바로 다음, 유형 이름·그림과 성격 설명이 그 둘 뒤)만 두고, AC 가 정하지 않은 상대 순서(유형 이름·그림·반응 항목 묶음·시기 특징 덩어리·접힌 구획 목록 사이)는 단언하지 않는다. ADR-0016 2절 「페이지 조립」 의 번호 순서는 구현 지시이고 시험은 AC 를 본다.

1절의 다른 줄(`server-only`, `READINGS`, `withReading`, 영어 문맥, `R_MAIN`·`R_SECOND`, 브라우저 문맥, 저장소 대체, 구매 상태, 반응 다리, 문구, 시각, 문서 순서)은 `context/TASK-0b.md` 2절 사본과 같다.

### 2.2 TC 원문

> ### TC-result-expectation-gap-001 결과 본문 첫 덩어리가 운세 요약이고 유형 이름·성격 설명은 유료 안내 자리 뒤에 온다
> verifies: AC-result-expectation-gap-001, AC-result-expectation-gap-023; oracle: integration
>
> - 전제: `R_MAIN`, 사지 않음. 로캘 `ko`·`en`, 창작자 문맥과 다른 브라우저 문맥 (가).
> - 동작: 경우마다 `resultPageElement(locale, R_MAIN)` 을 렌더한다.
> - 관측 결과: `01.result_body` 가 하나다. 그 첫 요소 자식이 `01.fortune_summary` 이다. `ko` 는 다음 형제가 `01.paid_slot` 이다. `en` 사지 않음은 판매가 닫혀 `01.paid_slot` 이 페이지에 0개다(UXDR-0020, ADR-0016 2절 페이지 조립 2). `01.type_block`·`01.type_name`·`01.type_image` 와 첫 `02.section_toggle`(텍스트가 그 로캘 `personalityTitle`) 및 그 `02.section_body` 가 모두 `01.fortune_summary` 보다 뒤이고 `01.paid_slot` 이 있으면 그것보다도 뒤다. `01.fortune_summary_title` 텍스트가 그 로캘 `fortuneSummaryTitle` 이고 `01.type_name` 텍스트가 그 읽기의 `typeBlock.name` 이다. `en` 렌더도 운세 요약이 첫머리이고 유형 이름·성격 설명이 그 뒤인 같은 순서다(AC-result-expectation-gap-023 의 배치). `01.result_body` 의 직계 자식은 `01.fortune_summary`·`01.paid_slot`·`01.type_block`·`03.reaction_list`·`TIMING_BLOCK`·`02.section_list` 가운데 것뿐이고 같은 Key 가 둘 이상 없다. 창작자 문맥은 `03.reaction_list` 가 있고 `TIMING_BLOCK` 이 없다. 다른 브라우저 문맥은 `03.reaction_list` 가 없다. `01.type_block`·`03.reaction_list`·`TIMING_BLOCK`·`02.section_list` 사이의 상대 순서는 AC 가 정하지 않아 단언하지 않는다(1절 「기준 코드」). `en` 의 산 결과에서 자리가 운세 요약 바로 다음에 있는 것은 TC-result-expectation-gap-007 이 본다.

> ### TC-result-expectation-gap-003 처음 렌더에서 나머지 구획은 제목만 보이고 본문은 숨어 있다
> verifies: AC-result-expectation-gap-003, AC-result-expectation-gap-023; oracle: integration
>
> - 전제: `R_MAIN`, 사지 않음. 로캘 `ko`·`en`, 창작자 문맥과 다른 브라우저 문맥 (가).
> - 동작: 결과 페이지를 렌더한다. 그 결과 읽기에서 아래 「기대 구획 목록」 규칙으로 기대 제목 목록(성격 설명 제목 + 나머지 구획 제목)을 만든다.
> - 관측 결과: `02.section_toggle` 텍스트 목록이 기대 제목 목록과 같은 원소를 같은 개수로 담고 첫째가 그 로캘 `personalityTitle` 이다(둘째부터의 차례는 AC 가 정하지 않아 원소로 견준다). 모든 `02.section_toggle` 이 `button` 이고 `aria-expanded="false"` 이며 `aria-controls` 가 가리키는 id 의 요소가 `02.section_body` 다. 모든 `02.section_body` 에 `hidden` 이 있고 모든 `02.section_sentence` 가 숨은 `02.section_body` 안에 있다. 읽기의 문장 구획마다 그 문장 글이 그 구획 `section_body` 안에 모두 있다(본문은 처음 HTML 에 담긴다). 성격 설명 본문은 창작자 문맥이면 특징 문장 앞 n 개(반응 항목 수)를 뺀 나머지와 `others` 이고, 다른 브라우저 문맥이면 특징 문장 전부와 `others` 이며 둘 다 원래 순서다. `01.fortune_summary`·`01.paid_slot`·`01.type_block`·`03.reaction_list` 와 그 조상에는 `hidden` 이 없다. `en` 렌더도 같다(AC-result-expectation-gap-023 의 접힘). 성격 설명 `02.section_body` 도 처음 렌더에서 숨어 있다(ADR-0016 2절 「접힘 구현」 의 처음은 모두 접힘, N절 19).
> - 빈 구획(Q-result-expectation-gap-31 답대로 [log:32]): `withReading` 으로 `R_MAIN` 의 문장 구획 하나(`R_EMPTY_SECTION`, 그 id 와 제목을 적어 둔다)의 `sentences` 를 빈 목록으로 바꾼 변형을 렌더한다. 그 제목의 `02.section_toggle` 이 0개이고 빈 `02.section_body`(`02.section_sentence` 도 다른 자식도 없는 것)가 0개다. 나머지 `02.section_toggle` 텍스트는 원래 읽기의 렌더에서 그 구획 제목 하나만 뺀 것과 같은 원소·개수다. `kind: 'custom'` 구획은 빠지지 않는다. `READINGS` 전부의 렌더에서도 `02.section_sentence` 가 0개인 문장 구획 본문이 없다.
> - 기대 구획 목록(Q-result-expectation-gap-35 답대로 [log:36], ADR-0016 2절 「기존 인수 시험 맞추기」): 위 단언의 기대 제목 목록은 그 픽스처 결과 읽기에서 문장이 1개 이상인 문장 구획과 `custom` 구획으로 만든다. 모든 결과에 같은 고정 목록을 적지 않는다. 그래서 성별을 넣지 않은 입력처럼 대운 구획이 만들어지지 않는 결과에 그 구획을 요구하지 않는다. `READINGS` 에 성별 없는 입력이 있으면 그 결과의 `02.section_toggle` 텍스트에 대운 구획 제목이 0건이고 렌더가 오류 없이 끝나는지 본다. 없으면 `withReading` 으로 `R_MAIN` 의 대운 구획 `sentences` 를 빈 목록으로 바꾼 변형이 이 경우를 대신한다(위 빈 구획 단언과 같은 규칙이다).

> ### TC-result-expectation-gap-004 구획 하나를 펼쳐도 다른 구획은 접힌 채이고 다시 누르면 접힌다
> verifies: AC-result-expectation-gap-004; oracle: widget
>
> - 전제: `FoldedSectionList` 에 `sections: [A, B, C]`(ADR-0016 6절 `FoldedSectionListProps`)를 넘긴다. 구획 A·B·C 의 `id` 는 `personality`·`love`·`work`, `title` 은 `제목-A`·`제목-B`·`제목-C`, `body` 는 각각 `본문-A`·`본문-B`·`본문-C` 글을 담은 `p` 다. `window.gtag` 를 두지 않는다.
> - 동작: A 의 `02.section_toggle` 을 누른다. B 의 제목을 누른다. A 의 제목을 한 번 더 누른다.
> - 관측 결과: 처음에는 세 본문 모두 보이지 않는다. 첫 누름 뒤 A 본문이 보이고 A 제목이 `aria-expanded="true"`, B·C 본문은 보이지 않고 `aria-expanded="false"` 다. 둘째 누름 뒤 A·B 본문이 보이고 C 는 숨어 있다. 셋째 누름 뒤 A 본문이 보이지 않고 `aria-expanded="false"`, B 본문은 그대로 보인다.

> ### TC-result-expectation-gap-005 오프라인에서도 접힌 구획을 펼치면 본문이 보이고 네트워크 요청이 0이다
> verifies: AC-result-expectation-gap-005; oracle: widget
>
> - 전제: TC-result-expectation-gap-004 의 세 구획. 렌더 뒤 `navigator.onLine` 을 false 로 두고 전역 `fetch`, `XMLHttpRequest.prototype.open`, `navigator.sendBeacon` 을 부르면 reject·throw 하면서 수를 세는 대역으로 바꾼다. `next/navigation` 의 `useRouter` 를 모듈 대체해 `push`·`replace`·`refresh`·`prefetch` 호출을 센다.
> - 동작: B 의 제목을 누른다.
> - 관측 결과: B 본문이 보이고 `aria-expanded="true"` 다. 누른 동안 `fetch`·`XMLHttpRequest`·`sendBeacon` 호출 수 합이 0이고 라우터 호출 수가 0이다.

> ### TC-result-expectation-gap-006 사지 않은 결과에서 운세 요약 바로 뒤 접힘 밖에 유료 안내와 결제 화면 진입이 있다
> verifies: AC-result-expectation-gap-006; oracle: integration
>
> - 전제: `R_MAIN`, 사지 않음. 로캘 `ko`(판매가 열린 판), 창작자 문맥과 다른 브라우저 문맥 (가). TC-result-expectation-gap-008 의 골든 파일. 판매가 닫힌 `en` 의 사지 않은 갈래는 아래 「`en`」 이 따로 본다.
> - 동작: 결과 페이지를 렌더한다.
> - 관측 결과(`ko`): 두 문맥 모두 `01.fortune_summary` 의 다음 요소 형제가 `01.paid_slot` 이고 `01.paid_slot` 의 조상에 `02.section_list`·`02.section_body` 와 `hidden`, 닫힌 `details` 가 없다. `01.paid_slot` 안에 결제 진입 `01.paid_checkout_entry` 가 정확히 하나 있고(epic root 의 기존 사기 전 표시 `OfferArea`·`Paywall` 가운데 결제 구획의 진입 요소에 단 Key, ADR-0016 2절 `paid_slot`) 그 요소와 조상에 `hidden` 이 없다. `01.paid_checkout_entry` 가 페이지 전체에 하나이고 `01.paid_slot` 밖에 0개다. 유료 상품 안내와 결제 진입이 든 자리 안 조각은 TC-result-expectation-gap-008 의 사지 않음 골든과 같다(그 TC 가 본다). 진입 마크업에 결과 id 가 있다는 단언은 따로 두지 않는다(Q-result-expectation-gap-36 답대로 [log:37]).
> - 진입을 누른 결과(AC-result-expectation-gap-006 의 「그 결과의 결제 화면이 열린다」, ADR-0016 2절 결제 진입의 읽기, Q-result-expectation-gap-38 답대로 [log:39]): 마크업 글자가 아니라 진입을 제출했을 때 결제창을 여는 요청 값으로 본다. 사지 않음 구매 저장소(메모리 대체) 위에서 시험 도우미 `submitPaidCheckoutEntryForTest({ locale: 'ko', resultId: R_MAIN })`(ADR-0016 6절)를 부른다. 도우미는 렌더한 결과 화면 안 기존 결제 진입(`01.paid_checkout_entry`, 결제 구획 `Paywall` 의 폼)이 제출하는 값(TASK-0a 가 ADR-0016 N절에 적는 길)을 그대로 모아 운영 `unlockReport` 를 한 번 부르고 결제 대행사는 대역이다(ADR-0016 6절 도우미 주석). 관측: 반환이 `checkoutOpened` true, `productId` `'luck-deep'`, `targetId` `R_MAIN`, `error` null 이다. 대조로 `resultId: R_SECOND` 로 부르면 `targetId` 가 `R_SECOND` 다(결과마다 다른 값이 실린다). 구매 기록 수·상품·대상을 보는 단언은 두지 않고 결제 확인(`confirmPayment`)까지 흉내 내지 않는다(지금 결제는 결제창 단계에서 구매 기록을 만들지 않는다, Q-result-expectation-gap-38). 결제 화면 표시 자체를 견주는 일은 TC-result-expectation-gap-008 의 결제 진입 골든이 맡는다. 반환의 `targetId` 가 그 결과 id 가 아니거나 null 이면 이 단언을 `skip`·`todo` 로 green 만들지 않고 ADR-0016 N절 상류 확인 요청(AC-result-expectation-gap-006 관측)으로 올린다.
> - `en`(UXDR-0020, Q-result-expectation-gap-34 답대로 [log:35]): 같은 두 문맥으로 `R_MAIN` 을 세 구매 상태로 렌더한다. (가) 사지 않음, (나) luck-deep 결제 확인 전 행만 있음, (다) 결제 확인 뒤 환불 시각이 있는 luck-deep 행만 있음. 세 경우 모두 `01.paid_slot`·`01.paid_checkout_entry`·`ux.open_to_unlock.01.*` Key 요소가 페이지에 0개이고 `data-empty` 속성을 가진 요소가 0개이며 `01.result_body` 의 직계 자식이 TC-result-expectation-gap-001 의 Key 목록 가운데 것뿐이다(결제 확인 전·환불된 구매는 산 결과로 보지 않는다). 빈자리 안내 글(살 수 없다는 글 같은)을 두지 않는다는 것은 `01.fortune_summary` 의 다음 요소 형제가 그 Key 목록 가운데 하나라는 것(자리를 대신하는 Key 없는 요소가 없다)으로 본다. 다음 형제가 무엇인지는 AC 가 정하지 않아 단언하지 않는다(1절 「기준 코드」).

> ### TC-result-expectation-gap-007 산 결과의 유료 리포트 자리가 운세 요약 바로 뒤에 있고 열기 전에는 본문이 응답에 없다
> verifies: AC-result-expectation-gap-007; oracle: integration
>
> - 전제: `R_MAIN` 은 열기 전, `R_SECOND` 는 연 구매다. 경우마다 메모리 구매 저장소를 새로 seed 한다. 리포트 섹션 본문 금지 목록(1절 구매 상태).
> - 동작: 로캘 `ko`·`en`, 창작자 문맥과 다른 브라우저 문맥 (가)로 두 결과의 결과 페이지를 렌더한다.
> - 관측 결과: 로캘 둘 × 문맥 둘의 네 경우 모두 두 결과의 `01.fortune_summary` 의 다음 요소 형제가 `01.paid_slot` 이고 `01.paid_slot` 의 조상에 `hidden` 이 없다. 판매가 닫힌 `en` 에서도 산 결과는 자리가 있다(UXDR-0020, Q-result-expectation-gap-34 답대로 [log:35]). 로캘마다 `R_MAIN` 은 `01.paid_slot` 안에 UX-open-to-unlock-01 의 목차·열기 전 안내 문구·열어보기 버튼 Key 요소가 있고, HTML 원문과 텍스트 어디에도 금지 목록 문자열이 0건이다. `R_SECOND` 는 열어보기 버튼 Key 요소가 없고 섹션 본문 Key 요소가 있으며 그 텍스트에 금지 목록 문자열이 보인다(금지 목록이 비어 거짓 통과하는 일을 막는 대조). 두 결과 모두 `ux.open_to_unlock.01.*` Key 요소가 `01.paid_slot` 밖에 0개이고 `01.paid_checkout_entry` 가 페이지에 0개다(산 결과의 자리 안은 그 구매 상태의 `ReportArea` 다, ADR-0016 2절 `paid_slot`). `en` 렌더의 `01.paid_slot` 안 `data-ux-key` 값 목록(문서 순서)은 같은 구매 상태 `ko` 렌더의 목록과 같다(판매 켜짐 여부·언어 판으로 자리 안 요소가 달라지지 않는다, UXDR-0020 부연). `R_MAIN`(열기 전) `en` 렌더의 `01.paid_slot` 텍스트에 `LUCK_DEEP_AMOUNT` 의 숫자(쉼표를 넣은 꼴과 넣지 않은 꼴)가 0건이다(가격 줄 없음). `en` 자리 안 영어 문구는 기존 open-to-unlock 영어 문구 그대로라 이 TC 는 글을 견주지 않는다.

> ### TC-result-expectation-gap-008 유료 안내 자리 안 표시가 바꾸기 전 렌더와 같다
> verifies: AC-result-expectation-gap-006, AC-result-expectation-gap-007; oracle: golden
>
> - 전제: 작성 task(TASK-0b)가 기준 커밋에서 `R_MAIN` 을 세 구매 상태(사지 않음·열기 전·연 구매)로, 로캘 `ko` 로 결과 페이지를 렌더해 유료 안내 자리 안 조각을 뽑아 `test/acceptance/result-expectation-gap/__golden__/paid-slot.<상태>.ko.html` 로 커밋한다. 기준 커밋은 `git merge-base origin/main <epic root>` 가 내는 커밋이다. ADR-0016 2절 「기존 인수 시험 맞추기」 의 「epic root 가 갈라진 main 커밋」 이고, epic root 가 그 뒤 main 을 받아들였으면(ADR-0026·0027) 마지막으로 받아들인 main 커밋이다. 이 에픽이 자리 안을 바꾸기 전 커밋이고(REQ-result-expectation-gap-006) 자리 안을 그 전에 바꾼 결정(ADR-0023 결제 화면 `CheckoutOpenStepBlock`)이 담긴 지금 main 의 렌더다(Q-result-expectation-gap-33 답대로 [log:34]). 조각은 기준 커밋 렌더에 `01.paid_slot` 이 없으므로 기존 리포트 자리 전체(사지 않음은 사기 전 표시 `OfferArea`·`Paywall`, 산 결과는 `ReportArea`, ADR-0016 2절 `paid_slot`)를 담는 가장 작은 공통 조상의 자식 HTML 이다. 이 조각이 지금 판의 `01.paid_slot` 자식 HTML 과 같은 범위다. TASK-0b 는 고른 선택자와 기준 커밋 sha 를 골든 파일 머리 주석에 적는다. 결과 id 는 픽스처가 고정한 `R_MAIN` 이라 골든이 실행마다 흔들리지 않는다. 결제 진입에 결과 아이디를 넣으려고 구현을 바꾸지 않고 골든에 결과 아이디가 있기를 따로 요구하지 않는다(Q-result-expectation-gap-36 답대로 [log:37]이 Q-result-expectation-gap-35 답 [log:36] 의 「결과 아이디가 든 렌더」 를 대신한다). 사지 않음 골든이 결제 진입 골든이다(결제 진입 폼이 자리 안에 있다). `en` 은 골든을 두지 않는다. 사지 않은 `en` 은 자리가 없고(TC-result-expectation-gap-006), 산 `en` 의 자리 안 요소는 TC-result-expectation-gap-007 이 `ko` 와 Key 목록으로 견준다.
> - 동작: 지금 판에서 같은 세 경우를 창작자 문맥으로 렌더해 `01.paid_slot` 의 자식 HTML 을 얻는다. 이 에픽이 자리 안에 더하는 것은 기존 결제 진입 요소의 `data-ux-key="ux.result_expectation_gap.01.paid_checkout_entry"` 속성 하나뿐이라(ADR-0016 2절 `paid_slot`) 지금 판 조각에서 그 속성 하나만 지우고 골든과 견준다. 지우기 전에 사지 않음 조각에 그 속성이 정확히 하나, 산 결과 조각에 0개인지 본다. 골든 머리 주석의 커밋 sha 가 비어 있지 않은지 본다.
> - 관측 결과: 세 자리 조각이 모두 골든과 글자 그대로 같다. 결과 id 가 골든에 있는지는 따로 보지 않는다(Q-result-expectation-gap-36 답대로, TC-result-expectation-gap-006 도 결과 id 를 마크업에서 따로 보지 않아 두 TC 가 맞서지 않는다). 대조로 골든 하나의 글자 하나를 바꾼 사본과 견주면 다르다고 나온다(견줌이 빈 비교가 아님).

> ### TC-result-expectation-gap-009 반응 항목은 성격 설명 앞에서부터 이어진 특징 문장 3~4개이고 항목마다 선택지 둘이 있다
> verifies: AC-result-expectation-gap-008; oracle: integration
>
> - 전제: `READINGS` 전부, 사지 않음, 창작자 문맥, 반응 저장소 비어 있음. 로캘 `ko`·`en`.
> - 동작: 결과마다 결과 페이지를 렌더한다. 따로 `pickReactionItems` 를 길이 2·3·4·6 의 특징 문장 목록으로 부른다.
> - 관측 결과: 결과마다 `03.reaction_list` 가 하나이고 그 안 `03.reaction_item` 이 3개 이상 4개 이하다. 같은 묶음 안에 ADR-0027 이 더한 시기 항목(`ux.e2_e3_54_23.02.*`)과 진입 링크가 있어도 세지 않는다(Key 가 다르다). 특징 문장 목록은 그 결과 읽기의 `personality.features` 그대로다(ADR-0027 이 E2·E3 문장을 뺀 뒤의 값이다). 항목 차례대로 `03.reaction_text` 텍스트 목록이 그 읽기 `personality.features` 의 첫 문장부터 같은 개수만큼 뗀 글 목록과 같다. 항목마다 `03.reaction_yes`·`03.reaction_no` 가 하나씩 있고 둘 다 `button` 이다. 같은 결과의 `ko`·`en` 읽기에서 `pickReactionItems` 가 낸 `itemKey` 목록이 같다(ADR-0017 N절). 길이 2 는 `[]`, 3 은 3개, 4 는 4개, 6 은 앞 4개다. `REACTION_ITEMS_MIN` 이 3, `REACTION_ITEMS_MAX` 가 4 다.

> ### TC-result-expectation-gap-035 처음 렌더에서 접힘 밖 덩어리가 모든 언어 판·구매 상태·브라우저 문맥에서 5개 이하다
> verifies: NFR-result-expectation-gap-04, AC-result-expectation-gap-026; oracle: integration
>
> - 측정 방법: 결과 `R_MAIN` 을 세 구매 상태(사지 않음·열기 전·연 구매) × 로캘 `ko`·`en` × 창작자 문맥·다른 브라우저 문맥 (가) 열두 경우마다 메모리 저장소를 새로 seed 해 렌더한다. 출생 시각 없음 안내가 덩어리 수를 바꾸지 않는지 보려고 `R_MAIN` 에 `birthTimeKnown: false` 를 준 변형(`withReading`)으로 사지 않음 × `ko` × 두 문맥 두 경우를 더한다(Q-result-expectation-gap-32 답). 경우마다 넷을 센다.
>   - (1) `01.result_body` 의 직계 자식 가운데 `data-ux-key` 가 `RESULT_BODY_CHUNK_ELEMENTS` 에 드는 요소 수(빈 덩어리 요소가 없으므로 예외 없이 센다, ADR-0016 2절 접힘 밖 덩어리 세기).
>   - (2) `01.result_body` 직계 자식 가운데 그 이름들과 `02.section_list` 밖의 요소 수.
>   - (3) `01.result_body` 밖에 보이는 본문 덩어리 수. 페이지 본문(`main`) 안에서 `01.result_body` 의 조상도 자손도 아니고 숨은 조상이 없는 `p`·`li`·`blockquote`·`article` 가운데 글이 모두 `a`·`button`·`label` 안에 있지 않은 것을 모아, 그 요소가 든 `main` 직계 자식(`01.result_body` 를 담은 직계 자식이면 그 안에서 `01.result_body` 의 형제) 단위로 묶은 묶음 수다. 덩어리마다 1개로 센다는 NFR-result-expectation-gap-04 의 세는 법을 AC-result-expectation-gap-026 의 「그 밖에 접힘 밖에 보이는 본문 덩어리」 에 쓴다. 제목(`h1`·`h2`)과 조작만 있는 요소(머리줄의 공유 같은 조작, 페이지 끝 결과 지우기, ADR-0016 2절 「결과 본문 밖」)는 문단이 아니라 세지 않는다.
>   - (4) 숨은 조상이 없는(처음 렌더에서 펼친) `02.section_body` 수. 펼친 구획 본문은 접힘 밖에 보이는 본문 덩어리라 하나씩 센다. AC-result-expectation-gap-003 대로면 0 이다.
>   - 덩어리 수 n 은 (1) + (2) + (3) + (4) 이고 `접힘 밖 덩어리: <n> (<경우>)` 한 줄로 출력한다. 접힌 구획의 제목(`02.section_toggle`)은 세지 않는다. 먼저 `RESULT_BODY_CHUNK_ELEMENTS` 가 `01.fortune_summary`·`01.paid_slot`·`01.type_block`·`03.reaction_list`·`TIMING_BLOCK` 다섯 이름인지 본다(ADR-0016 6절 주석, ADR-0027 2.3 이 `TIMING_BLOCK` 을 더했다). 대조로 연 구매 경우의 `01.paid_slot` 안 `li`·`p` 수가 1 이상인지 본다(덩어리 안 줄 수가 개수를 바꾸지 않는다는 세는 법이 실제 많은 줄에서 돈다는 확인).
> - 기준값: 열네 경우 모두 덩어리 수 n ≤ 5 이다. (1) 은 `ko` 세 구매 상태와 `en` 열기 전·연 구매에서 창작자 문맥 4(요약·자리·유형·반응 묶음), 다른 브라우저 문맥 4(요약·자리·유형·`TIMING_BLOCK`)다(판매가 닫힌 `en` 에서도 산 결과는 자리가 있다, UXDR-0020. 다른 브라우저 문맥의 시기 특징 덩어리는 ADR-0027 2.3). `en` 사지 않음은 `01.paid_slot` 이 없어 두 문맥 모두 3 이고 `data-empty` 속성을 가진 요소가 0개다. 모든 경우 (2) = 0, (4) = 0 이다. (3) 은 값을 따로 정하지 않고 n 에 넣는다(결과 본문 밖에 본문 문단을 두지 않는다는 ADR-0016 2절 「결과 본문 밖」 대로면 0 이지만, epic root 의 다른 에픽 요소가 밖에 덩어리를 두면 그것도 접힘 밖 덩어리로 세어 n ≤ 5 를 판정한다). 출생 시각 없음 변형의 (1)~(4) 는 같은 문맥의 `ko` 사지 않음 경우와 같다(`01.birth_time_notice` 는 `01.fortune_summary` 안이라 (3) 에 들지 않는다). (4) 가 0 이 아닌 렌더는 AC-result-expectation-gap-003 위반이라 TC-result-expectation-gap-003 이 먼저 red 다. 그래도 n ≤ 5 판정은 (4) 를 넣고 따로 한다.

### 2.3 4절·5절에서 이 task 가 지킬 줄

> - 영어 켜기 대입 검사(Q-result-expectation-gap-37 답대로 [log:38]): S4b 리뷰가 `rg -n 'process\.env\.ENABLED_LOCALES\s*=' test/acceptance/result-expectation-gap integration_test/acceptance/result-expectation-gap` 로 0줄인지 본다. 대상은 이 에픽 두 폴더뿐이다. 이 에픽 전부터 대입을 쓰던 fortune-calendar 인수 시험 네 파일은 이 검사 대상이 아니고 이 조건 때문에 고치지 않는다.

> - e2-e3-54-23 인수 테스트(ADR-0026·0027, epic root 에 있다): 이 계획은 그 에픽 시험을 고치지 않는다. 이 에픽 TC 는 그 결정이 더한 `TIMING_BLOCK` 과 반응 묶음 안 시기 항목을 받아들인다(TC-result-expectation-gap-001·009·035).
> - epic-20261104 인수 테스트(ADR-0029): 그 에픽 코드는 epic root 에 없어 이 에픽이 건드리지 않는다. ADR-0029 코드가 main 에 들 때 이 계획의 순서(TC-result-expectation-gap-001·006 의 `01.paid_slot` 자리)·처음 접힘(TC-result-expectation-gap-003·035 의 성격 설명 본문)·`01.paid_checkout_entry`(TC-result-expectation-gap-006·007·008, `submitPaidCheckoutEntryForTest` 진입 길) 단언을 고치는 일은 ADR-0029 2.9 대로 그 에픽 몫이다(ADR-0016 2절 「ADR-0029 와의 관계」). 그 차례가 거꾸로면(ADR-0029 코드가 이 에픽보다 먼저 main 에 듦) 이 에픽은 epic root 를 그 main 에 다시 맞추고 ADR-0016 3절 리스크 행대로 그 판을 되돌리지 않는다. 그때 이 계획을 다시 S3 에서 고친다.

### 2.4 원문 N절 19 요지(TASK-17 판 TC 와 견준 바뀐 곳)

테스트 계획 N절 19 가 적은, TASK-17 판(지금 epic root 의 시험 글)에서 이 판으로 바뀐 곳이다. 원문 그대로 옮긴다.

> - 1절: 「뒤 결정과의 관계」 를 「기준 코드」 로 바꿔 ADR-0029 심볼·Key·prop 을 찾지 않는다고 적었다. `GUIDE_CARD`·`GUIDE_BUTTON` 상수를 걷고 `TIMING_BLOCK`(ADR-0027, epic root 에 있다)만 남겼다. widget 행의 `FoldedSectionList` prop 꼴을 ADR-0016 6절 `sections`(`id`·`title`·`body`)로 되돌렸다.
> - TC-result-expectation-gap-003: 묶음·소제목 문장과 「ADR-0029 2.2 와 맞서는 단언」 문장을 걷고 성격 설명 본문도 처음 숨는다는 단언의 근거를 ADR-0016 2절 「접힘 구현」 으로 적었다. 구획 제목 원소 대조는 그대로다(AC-result-expectation-gap-003 이 둘째부터의 차례를 정하지 않는다).
> - TC-result-expectation-gap-004·005: `sections: [A, B, C]` prop 으로 되돌렸고 ADR-0024 펼침 이벤트 줄을 걷었다.
> - TC-result-expectation-gap-006: `GUIDE_CARD`·`GUIDE_BUTTON` 단언과 `01.paid_checkout_entry`·`form` 0개 단언을 걷고, `01.paid_slot` 안 `01.paid_checkout_entry` 가 정확히 하나이고 숨지 않음으로 되돌렸다. `submitPaidCheckoutEntryForTest` 의 진입 길을 결과 화면 안 결제 구획 `Paywall` 폼으로 적었다(ADR-0016 6절 주석). 관측 값(결제창 요청의 상품 id·대상 id)은 Q-result-expectation-gap-38 답 그대로다. `en` 단언의 안내 카드 Key 를 걷었다.
> - TC-result-expectation-gap-007: 안내 카드 0개 단언을 걷고 산 결과에 `01.paid_checkout_entry` 0개만 남겼다.
> - TC-result-expectation-gap-008: 결제 화면 골든(`paid-entry.checkout.ko.html`, ADR-0029 2.9)을 걷었다. 사지 않음 골든이 결제 진입 골든이다. 지금 판 조각에서 이 에픽이 더하는 `paid_checkout_entry` Key 속성 하나만 지우고 견준다(17 에서 걷은 속성 지우기를 되돌림). 기준 커밋은 `git merge-base origin/main <epic root>` 로 정했다. ADR-0016 의 「epic root 가 갈라진 main 커밋」 과 같은 값이고 epic root 가 main 을 받아들인 뒤에는 마지막으로 받아들인 main 커밋이라, 17 의 엔지니어 확인 요청(기준 커밋 맞춤)은 거둔다. 조각 범위를 기존 리포트 자리 전체로 적었다.
> - TC-result-expectation-gap-035: (3)(4) 셈은 남겼다. ADR-0029 몫이 아니라 AC-result-expectation-gap-026 이 「그 밖에 접힘 밖에 보이는 본문 덩어리」 와 처음 렌더의 접힘 밖을 모두 세라고 정했기 때문이다. (3) 의 예시에서 ADR-0029 의 다음 행동 덩어리를 걷고 ADR-0016 2절 「결과 본문 밖」 의 머리줄·결과 지우기로 바꿨다. (3) 은 값을 따로 단언하지 않고 n 에 넣는다고 적었다. 18 이 이 TC 를 ADR-0029 몫으로 든 것은 (3) 의 그 예시 글 때문으로 읽었다. epic root 렌더에서 (3) 이 0 이 아니면 그 덩어리가 무엇인지 TASK-0b 가 ADR-0016 N절에 적는다.
> - 그대로 둔 것: TC-result-expectation-gap-001 의 AC 밖 상대 순서를 단언하지 않는 규칙(AC-result-expectation-gap-001 만 시험한다), `TIMING_BLOCK` 과 반응 묶음 안 시기 항목 처리(TC-result-expectation-gap-001·009·035), 다른 TC 의 기대값.

## 3. ADR-0016 사본(2026-11-13 수리 정정 뒤 판)

2절 부연 첫 항목:

> - ADR-0029 와의 관계. 이 에픽이 짓는 것은 이 ADR 2절과 6절이다. 기준 코드는 epic root 의 지금 코드이고 거기에 ADR-0029 코드는 없다(1절 제약).
>   - 이 에픽 S4 는 ADR-0029 의 것을 짓지 않는다: `RESULT_BODY_CHILD_ORDER`(유형 먼저 순서), `initiallyOpenSectionKeys`(성격 설명 처음 펼침), 접힌 구획 묶음과 소제목(`section_group`), `PurchaseGuideCard`·`guide_button`·`paidSlotContent`, 결과 본문 밖 다음 행동 덩어리. 그것들은 epic-20261104 S4 가 짓는다. 이 ADR 아래 「페이지 조립」 의 번호 순서와 「접힘 구현」 의 「처음은 모두 접힘」 은 이 에픽 PRD(REQ-result-expectation-gap-001·003, AC-result-expectation-gap-001·003)가 정한 모양이고 이 에픽 S4 의 구현 지시다.
>   - 그 뒤 ADR-0029 코드가 main 에 들면 순서·처음 펼침·묶음·유료 안내 자리 안 모양은 ADR-0029 판이 된다. 이 에픽 인수 시험 가운데 그것과 맞서는 단언(순서, 처음 렌더에 보이지 않는 본문, `paid_checkout_entry`)을 고치는 일은 ADR-0029 2.9 대로 epic-20261104 몫이다. 이 에픽은 그 일을 미리 하지 않는다.
>   - ADR-0029 코드가 이 에픽보다 먼저 main 에 들면 이 에픽은 epic root 를 그 main 에 다시 맞추고 그 판의 순서·처음 펼침·자리 안 모양을 되돌리지 않는다. ADR-0029 가 이 ADR 의 순서 규칙을 대신한다고 적은 나중 결정이기 때문이다. 그때 남은 이 에픽 task 는 ADR-0029 6절 칸(`ResultBodyModel`·`FoldedSectionListProps` 등)으로 짓는다.
>   - 어느 차례든 이 ADR 의 나머지(결과 읽기·운세 요약·문장 경계·출생 시각 없음 안내·반응 항목·항목 키·창작자 판정·접힘 본문을 처음 HTML 에 담고 `hidden` 과 `useState` 로 펼치는 구현·빈 구획 빼기·불러오는 중·덩어리 세기)는 그대로 선다. ADR-0029 도 이것을 그대로 쓴다(ADR-0029 2.1·2.2).

「페이지 조립」 머리와 4번(시기 덩어리):

> - 페이지 조립(`assembleResultBody`, 순수 함수). 입력은 결과 읽기, 창작자 여부, 저장된 반응(창작자일 때만), 로캘 문구다. 결과 본문 컨테이너(`result_body`)의 직계 자식은 아래 다섯 가지와 ADR-0027 의 `timing_block` 밖에 없고 이 순서다. 번호 순서는 이 에픽의 승인된 PRD(REQ-result-expectation-gap-001·006, AC-result-expectation-gap-001)가 정한 순서이고 이 에픽 S4 의 구현 지시다. ADR-0029 2.1 의 다음 판 순서(`type_block` → `fortune_summary` → `paid_slot` → `section_list` → `reaction_list`·`timing_block`)는 그 에픽 코드가 들 때 바뀐다(위 「ADR-0029 와의 관계」). 자식들의 안 모양과 덩어리 세기(아래)는 두 순서 어느 쪽에서나 그대로다.

>   4. `reaction_list`(창작자이고 반응 항목이 3개 이상일 때만): ADR-0017 의 `ReactionList` 에 항목·저장 값·문구를 넘긴다. 다른 브라우저 문맥에서는 이 자리에 ADR-0027 의 시기 덩어리 `timing_block` 이 `type_block` 바로 다음 형제로 온다(ADR-0027 2절, epic root 코드에 있다). 이 에픽은 그 덩어리의 안 모양을 바꾸지 않는다.

「기존 인수 시험 맞추기」 결제 진입 줄의 끝 두 문장:

> 도우미가 타는 진입은 epic root 코드의 결과 화면 안 기존 진입(구매 버튼이 가리키는 결제 구획 `Paywall` 의 폼, 2절 `paid_slot`)이다. ADR-0029 코드가 들어 결과 화면의 진입이 `guide_button` 링크가 되면 `paid_checkout_entry` 를 찾는 단언과 이 도우미의 진입 길을 고치는 일은 ADR-0029 2.9 대로 epic-20261104 몫이고, 관측하는 값(결제창 요청 값의 상품 id·대상 id)은 그때도 Q-result-expectation-gap-38 답 그대로다.

N절 수리 정정 근거(요지): `origin/main`(7eb59099)과 epic root(`origin/epic/result-expectation-gap`, 4feec4e1)의 `apps/web` 에 `guide_button`·`guide_card`·`PurchaseGuideCard`·`sectionGroups`·`RESULT_BODY_CHILD_ORDER` 가 0건이고 `FoldedSectionList` prop 은 `sections` 하나다. 잡히는 것은 ADR-0027 의 `timing_block` 뿐이다. epic root 4feec4e1 에서 이 에픽 인수 시험 61건이 모두 통과한다(TASK-19 워커가 base 에서 돌린 결과). N절 끝 줄: 「S4a 에 남기는 것: TASK-19 처럼 ADR-0029 심볼을 찾거나 만드는 task 를 걷고 다시 짠다. 이 에픽 인수 시험의 순서·접힘·`paid_checkout_entry` 단언은 고치지 않는다.」

## 4. ADR-0020 사본

7절 CIC-0002 「다른 에픽 인수 시험」 문단 끝(새로 더한 문장):

> 이 에픽 시험의 기준 코드는 epic root 의 지금 코드(main 과 ADR-0026·0027)이고 ADR-0029 코드는 아직 main 에 없다(ADR-0016 N절 2026-11-13 수리 정정). 그래서 이 job 에서 이 에픽 인수 시험의 순서·접힘·결제 진입 단언은 지금 판 그대로 돈다. ADR-0029 코드가 나중에 main 에 들어 그 단언이 깨지면 그 시험을 고치는 일은 ADR-0029 2.9 대로 epic-20261104 몫이고 이 에픽이 job 정의를 바꾸지 않는다.

CI 명령(job 정의 그대로): CIC-0001 `corepack pnpm install --frozen-lockfile --prefer-offline` → `corepack pnpm test --exclude '**/acceptance/**'` → `corepack pnpm typecheck` → `corepack pnpm --filter @crossfate/web lint` → `corepack pnpm build`. CIC-0002 `corepack pnpm test test/acceptance integration_test/acceptance`(비필수, 리포트 `acceptance-report.json`).

## N. Notes

- 이 사본은 2026-11-13 12:45 S4a 계획 세션이 썼다. 이 세션은 Source 의 로컬 작업 트리(HEAD `c5fd3c26`)만 읽었고 원격 epic root 4feec4e1 의 시험 글은 보지 못했다. 로컬 트리의 `integration_test/acceptance/result-expectation-gap/head-checks.ts` 는 `RESULT_BODY_CHUNK_ELEMENTS` 길이 4 를 단언하고 `apps/web/components/result-layout/ux-key.ts` 의 그 상수에 `timing_block` 이 없다. epic root 4feec4e1 이 main 을 받아들이며 이 둘이 어떻게 바뀌었는지는 TASK-22 워커가 착수 때 본다.
- 2026-11-13 12:52 S4a 실행 반복 1 이 로컬 작업 트리(HEAD `4feec4e1`, 원격 epic root 와 같은 커밋)를 다시 읽었다. `apps/web/components/result-layout/ux-key.ts` 57~62행의 `RESULT_BODY_CHUNK_ELEMENTS` 에 `ux.e2_e3_54_23.01.timing_block` 이 들어 있고 `TimingBlock.tsx` 가 그 Key 를 단다. `apps/web` 에 `RESULT_BODY_CHILD_ORDER`·`guide_button`·`PurchaseGuideCard`·`initiallyOpenSectionKeys`·`section_group` 은 0건이다(3절 멈춤 조건에 걸리지 않는다). 인수 시험 쪽은 `integration_test/acceptance/result-expectation-gap/head-checks.ts` 61행이 `TIMING_BLOCK_CHUNK_KEY` 를 두고 `page-order.test.ts`·`page-chunks.test.ts` 가 그 키를 `RESULT_BODY_CHUNK_ELEMENTS` 에 들었는지에 따라 갈라 받는다(`timingBlockAdded`). 이 갈래를 이 판 글(다섯 이름을 단언, 다른 브라우저 4)로 고정하는 것이 TASK-22 의 TC-001·035 몫이다.
- 2026-11-15 S4a 실행 반복 1 이 1절 표를 테스트 계획(blob `0964bf5…`)·ADR-0016(blob `04b3111…`) 새 판으로 고쳤다. 앞 판(`5b7610c…`·`a619424…`)과 다른 곳은 테스트 계획 N절 20 과 ADR-0016 N절 2026-11-15 줄(DESIGN.md 대조 기록), 머리 `last-reviewed` 뿐이라 2·3절 사본은 그대로 맞다.
