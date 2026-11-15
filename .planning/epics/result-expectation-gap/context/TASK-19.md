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
  - .planning/epics/result-expectation-gap/tasks/TASK-19.md
  - .planning/epics/result-expectation-gap/context/TASK-0b.md
  - .planning/epics/result-expectation-gap/context/TASK-20.md
supersedes: null
superseded-by: null
---

# TASK-19 테스트 계획 사본 (2026-11-13 S3 재진입 판, QA 트랙)

S4b 워커는 Product 저장소를 읽지 못한다. S4a 계획 세션이 입력 사본의 테스트 계획에서 2026-11-13 판에 바뀐 줄을 원문 그대로 옮겼다. 인용 줄(`> `)은 원문이다. 원문과 다르면 원문이 이긴다. 이 판에서 바뀌지 않은 TC(002·010~034)와 1절 나머지 규칙은 `context/TASK-0b.md` 2절 사본이 그대로 정본이다. 이 파일과 `context/TASK-0b.md` 가 같은 TC 를 다르게 적으면 이 파일이 이긴다.

## 1. 원본

| Product 경로 | git blob | sha256 |
|---|---|---|
| epics/result-expectation-gap/test-plan.md | 55e2a58c926d79eb9f6612e83806d6d4f1d7e156 | 3946ed1ce8eac02464e3c79c670d7c8a9f94799298c105659f43a8c48143c6a0 |
| decisions/adr/0016-result-page-assembly.md | 1e39a21c76e23f7ad0be7a00db60612262fc4c4d | 368843450e8a863551f6289010691bf42431beb8f55ccdc0817bf9a0a2ea08dc |

## 2. 1절 바뀐 줄

oracle 표 widget 행:

> | widget | jsdom 에서 `FoldedSectionList`·`ReactionList`·`ResultLoadingIndicator`·`loading.tsx` 기본 export 를 렌더하고 Testing Library 로 누른 뒤 `[data-ux-key="..."]`·`aria-*`·`hidden` 을 본다. 반응 요청은 1절 「반응 다리」 로 실제 `handleReactionRequest` 에 닿는다. `FoldedSectionList` 의 prop 꼴은 ADR-0029 6절 판(`groups` > `sections`, 구획마다 `sectionKey`·`initiallyOpen`)이다(ADR-0016 2절 「ADR-0029 와의 관계」) | 위 컴포넌트, `REACTION_MESSAGES_KO`·`RESULT_LAYOUT_MESSAGES_KO`, `reactionItemReducer` |

공통 규칙 Key 표기:

> - Key 표기: 이 문서는 Key 를 `<NN>.<element>` 로 줄여 적는다. 실제 값은 머리 `ux.result_expectation_gap.` 를 붙인 문자열이다(예: `01.paid_slot` = `ux.result_expectation_gap.01.paid_slot`). 테스트는 `resultUxKey(screen, element)` 로 만든 문자열과 레지스트리 Key(`uxkey:` 를 뗀 값)를 둘 다 상수로 두고 같은지 먼저 확인한 뒤 쓴다. 유료 안내 자리 안 요소는 UX-open-to-unlock-01 의 Key(`ux.open_to_unlock.01.*`, keys.md N절)를 open-to-unlock 테스트 계획이 쓰는 상수 그대로 쓴다. 이 에픽 뒤 결정이 결과 화면에 더한 Key 는 그 결정의 문자열을 상수로 그대로 쓴다: `TIMING_BLOCK` = `ux.e2_e3_54_23.01.timing_block`(다른 브라우저 문맥의 시기 특징 덩어리, ADR-0027 2.3), `GUIDE_CARD` = `ux.epic_20261104.03.guide_card`·`GUIDE_BUTTON` = `ux.epic_20261104.03.guide_button`(판매가 열린 판의 사지 않은 결과에서 유료 안내 자리 안 안내 카드와 결제 화면 링크, ADR-0029 2.1·6절 `PurchaseGuideCard`).

> - 뒤 결정과의 관계(ADR-0016 2절 「ADR-0029 와의 관계」): 이 계획은 이 에픽의 승인된 AC 를 시험한다. ADR-0029(epic-20261104)가 바꾼 것 가운데 결과 본문 직계 자식 순서와 처음 펼침은 이 에픽 AC-result-expectation-gap-001·003 과 맞서 ADR-0016 N절 상류 확인 요청 「결과 본문 순서와 처음 펼침」 이 열려 있다. 그래서 순서 단언은 AC 가 정한 것(운세 요약이 첫 덩어리, 유료 안내 자리가 그 바로 다음, 유형 이름·그림과 성격 설명이 그 둘 뒤)만 두고, AC 가 정하지 않은 상대 순서(유형 이름·그림·반응 항목 묶음·시기 특징 덩어리·접힌 구획 목록 사이)는 단언하지 않는다. 맞서지 않는 것(접힌 구획 묶음과 소제목 `ux.epic_20261104.03.section_group`, 유료 안내 자리 안의 안내 카드, `result_body` 밖 머리 `h1`·다음 행동 덩어리, 결과 화면에서 걷힌 `01.paid_checkout_entry`)은 ADR-0029 판을 그대로 받는다.

## 3. TC 원문

### TC-result-expectation-gap-001 결과 본문 첫 덩어리가 운세 요약이고 유형 이름·성격 설명은 유료 안내 자리 뒤에 온다

> verifies: AC-result-expectation-gap-001, AC-result-expectation-gap-023; oracle: integration
>
> - 전제: `R_MAIN`, 사지 않음. 로캘 `ko`·`en`, 창작자 문맥과 다른 브라우저 문맥 (가).
> - 동작: 경우마다 `resultPageElement(locale, R_MAIN)` 을 렌더한다.
> - 관측 결과: `01.result_body` 가 하나다. 그 첫 요소 자식이 `01.fortune_summary` 이다. `ko` 는 다음 형제가 `01.paid_slot` 이다. `en` 사지 않음은 판매가 닫혀 `01.paid_slot` 이 페이지에 0개다(UXDR-0020, ADR-0016 2절 페이지 조립 2). `01.type_block`·`01.type_name`·`01.type_image` 와 첫 `02.section_toggle`(텍스트가 그 로캘 `personalityTitle`) 및 그 `02.section_body` 가 모두 `01.fortune_summary` 보다 뒤이고 `01.paid_slot` 이 있으면 그것보다도 뒤다. `01.fortune_summary_title` 텍스트가 그 로캘 `fortuneSummaryTitle` 이고 `01.type_name` 텍스트가 그 읽기의 `typeBlock.name` 이다. `en` 렌더도 운세 요약이 첫머리이고 유형 이름·성격 설명이 그 뒤인 같은 순서다(AC-result-expectation-gap-023 의 배치). `01.result_body` 의 직계 자식은 `01.fortune_summary`·`01.paid_slot`·`01.type_block`·`03.reaction_list`·`TIMING_BLOCK`·`02.section_list` 가운데 것뿐이고 같은 Key 가 둘 이상 없다. 창작자 문맥은 `03.reaction_list` 가 있고 `TIMING_BLOCK` 이 없다. 다른 브라우저 문맥은 `03.reaction_list` 가 없다. `01.type_block`·`03.reaction_list`·`TIMING_BLOCK`·`02.section_list` 사이의 상대 순서는 AC 가 정하지 않아 단언하지 않는다(1절 「뒤 결정과의 관계」). `en` 의 산 결과에서 자리가 운세 요약 바로 다음에 있는 것은 TC-result-expectation-gap-007 이 본다.

### TC-result-expectation-gap-003 처음 렌더에서 나머지 구획은 제목만 보이고 본문은 숨어 있다

> verifies: AC-result-expectation-gap-003, AC-result-expectation-gap-023; oracle: integration
>
> - 전제: `R_MAIN`, 사지 않음. 로캘 `ko`·`en`, 창작자 문맥과 다른 브라우저 문맥 (가).
> - 동작: 결과 페이지를 렌더한다. 그 결과 읽기에서 아래 「기대 구획 목록」 규칙으로 기대 제목 목록(성격 설명 제목 + 나머지 구획 제목)을 만든다.
> - 관측 결과: `02.section_toggle` 텍스트 목록이 기대 제목 목록과 같은 원소를 같은 개수로 담고 첫째가 그 로캘 `personalityTitle` 이다. 구획이 묶음(`ux.epic_20261104.03.section_group`)으로 나뉘어 차례가 달라도 이 단언은 선다(묶음 안 차례는 AC 가 정하지 않는다). 묶음 소제목(`h2`)은 보여도 된다(제목이지 구획 본문이 아니다). 모든 `02.section_toggle` 이 `button` 이고 `aria-expanded="false"` 이며 `aria-controls` 가 가리키는 id 의 요소가 `02.section_body` 다. 모든 `02.section_body` 에 `hidden` 이 있고 모든 `02.section_sentence` 가 숨은 `02.section_body` 안에 있다. 읽기의 문장 구획마다 그 문장 글이 그 구획 `section_body` 안에 모두 있다(본문은 처음 HTML 에 담긴다). 성격 설명 본문은 창작자 문맥이면 특징 문장 앞 n 개(반응 항목 수)를 뺀 나머지와 `others` 이고, 다른 브라우저 문맥이면 특징 문장 전부와 `others` 이며 둘 다 원래 순서다. `01.fortune_summary`·`01.paid_slot`·`01.type_block`·`03.reaction_list` 와 그 조상에는 `hidden` 이 없다. `en` 렌더도 같다(AC-result-expectation-gap-023 의 접힘). 성격 설명 `02.section_body` 도 처음 렌더에서 숨어 있어야 한다. ADR-0029 2.2 의 처음 펼친 성격 설명(`initiallyOpenSectionKeys`)과 맞서는 단언이고 ADR-0016 N절 상류 확인 요청 「결과 본문 순서와 처음 펼침」 의 답이 오기 전에는 AC-result-expectation-gap-003 문장대로 둔다(N절 17).
> - 빈 구획(Q-result-expectation-gap-31 답대로 [log:32]): `withReading` 으로 `R_MAIN` 의 문장 구획 하나(`R_EMPTY_SECTION`, 그 id 와 제목을 적어 둔다)의 `sentences` 를 빈 목록으로 바꾼 변형을 렌더한다. 그 제목의 `02.section_toggle` 이 0개이고 빈 `02.section_body`(`02.section_sentence` 도 다른 자식도 없는 것)가 0개다. 나머지 `02.section_toggle` 텍스트는 원래 읽기의 렌더에서 그 구획 제목 하나만 뺀 것과 같은 원소·개수다. `kind: 'custom'` 구획은 빠지지 않는다. `READINGS` 전부의 렌더에서도 `02.section_sentence` 가 0개인 문장 구획 본문이 없다.
> - 기대 구획 목록(Q-result-expectation-gap-35 답대로 [log:36], ADR-0016 2절 「기존 인수 시험 맞추기」): 위 단언의 기대 제목 목록은 그 픽스처 결과 읽기에서 문장이 1개 이상인 문장 구획과 `custom` 구획으로 만든다. 모든 결과에 같은 고정 목록을 적지 않는다. 그래서 성별을 넣지 않은 입력처럼 대운 구획이 만들어지지 않는 결과에 그 구획을 요구하지 않는다. `READINGS` 에 성별 없는 입력이 있으면 그 결과의 `02.section_toggle` 텍스트에 대운 구획 제목이 0건이고 렌더가 오류 없이 끝나는지 본다. 없으면 `withReading` 으로 `R_MAIN` 의 대운 구획 `sentences` 를 빈 목록으로 바꾼 변형이 이 경우를 대신한다(위 빈 구획 단언과 같은 규칙이다).

### TC-result-expectation-gap-004 구획 하나를 펼쳐도 다른 구획은 접힌 채이고 다시 누르면 접힌다

> verifies: AC-result-expectation-gap-004; oracle: widget
>
> - 전제: `FoldedSectionList` 에 묶음 하나(`groups: [{ id: 'self', heading: '시험 묶음', sections: [A, B, C] }]`, ADR-0029 6절 prop 꼴)를 넘긴다. 구획 A·B·C 의 `sectionKey` 는 `personality`·`love`·`work`, `initiallyOpen` 은 셋 다 false 이고 본문은 각각 `본문-A`·`본문-B`·`본문-C` 글이다. 펼침 이벤트(`trackEvent`, ADR-0024)는 대체하지 않고 `window.gtag` 를 두지 않는다.
> - 동작: A 의 `02.section_toggle` 을 누른다. B 의 제목을 누른다. A 의 제목을 한 번 더 누른다.
> - 관측 결과: 처음에는 세 본문 모두 보이지 않는다. 첫 누름 뒤 A 본문이 보이고 A 제목이 `aria-expanded="true"`, B·C 본문은 보이지 않고 `aria-expanded="false"` 다. 둘째 누름 뒤 A·B 본문이 보이고 C 는 숨어 있다. 셋째 누름 뒤 A 본문이 보이지 않고 `aria-expanded="false"`, B 본문은 그대로 보인다.

### TC-result-expectation-gap-005 오프라인에서도 접힌 구획을 펼치면 본문이 보이고 네트워크 요청이 0이다

> verifies: AC-result-expectation-gap-005; oracle: widget
>
> - 전제: TC-result-expectation-gap-004 의 세 구획. 렌더 뒤 `navigator.onLine` 을 false 로 두고 전역 `fetch`, `XMLHttpRequest.prototype.open`, `navigator.sendBeacon` 을 부르면 reject·throw 하면서 수를 세는 대역으로 바꾼다. `next/navigation` 의 `useRouter` 를 모듈 대체해 `push`·`replace`·`refresh`·`prefetch` 호출을 센다.
> - 동작: B 의 제목을 누른다.
> - 관측 결과: B 본문이 보이고 `aria-expanded="true"` 다. 누른 동안 `fetch`·`XMLHttpRequest`·`sendBeacon` 호출 수 합이 0이고 라우터 호출 수가 0이다.

### TC-result-expectation-gap-006 사지 않은 결과에서 운세 요약 바로 뒤 접힘 밖에 유료 안내와 결제 화면 진입이 있다

> verifies: AC-result-expectation-gap-006; oracle: integration
>
> - 전제: `R_MAIN`, 사지 않음. 로캘 `ko`(판매가 열린 판), 창작자 문맥과 다른 브라우저 문맥 (가). TC-result-expectation-gap-008 의 골든 파일. 판매가 닫힌 `en` 의 사지 않은 갈래는 아래 「`en`」 이 따로 본다.
> - 동작: 결과 페이지를 렌더한다.
> - 관측 결과(`ko`): 두 문맥 모두 `01.fortune_summary` 의 다음 요소 형제가 `01.paid_slot` 이고 `01.paid_slot` 의 조상에 `02.section_list`·`02.section_body` 와 `hidden` 이 없다. `01.paid_slot` 안에 `GUIDE_CARD` 가 하나 있고 그 안에 결제 화면 진입 `GUIDE_BUTTON`(`a`)이 정확히 하나 있으며 둘 다 숨어 있지 않다. 유료 상품 안내 글(안내 카드 글)이 골든의 사지 않음 조각과 같고 `GUIDE_BUTTON` 의 `href` 가 골든의 같은 요소 값과 같다. 페이지 전체에 옛 Key `01.paid_checkout_entry` 요소와 `01.paid_slot` 안 `form` 이 0개다(ADR-0029 2.1·2.9 가 결과 화면의 결제 진입 폼을 걷고 진입을 안내 카드 링크로 바꿨다, ADR-0016 2절 「결제 진입」). 진입 마크업에 결과 id 가 있다는 단언은 따로 두지 않는다(Q-result-expectation-gap-36 답대로 [log:37]. `href` 는 골든과 견줄 뿐이다).
> - 진입을 누른 결과(AC-result-expectation-gap-006 의 「그 결과의 결제 화면이 열린다」, ADR-0016 2절 결제 진입의 읽기, Q-result-expectation-gap-38 답대로 [log:39]): 마크업 글자가 아니라 진입을 제출했을 때 결제창을 여는 요청 값으로 본다. 사지 않음 구매 저장소(메모리 대체) 위에서 시험 도우미 `submitPaidCheckoutEntryForTest({ locale: 'ko', resultId: R_MAIN })`(ADR-0016 6절)를 부른다. 도우미는 렌더한 결과 화면의 `GUIDE_BUTTON` 링크가 여는 결제 화면의 폼(ADR-0023 `CheckoutOpenStepBlock`)이 제출하는 값(TASK-0a 가 ADR-0016 N절에 적는 길)을 그대로 모아 운영 `unlockReport` 를 한 번 부르고 결제 대행사는 대역이다(ADR-0016 6절 도우미 주석). 관측: 반환이 `checkoutOpened` true, `productId` `'luck-deep'`, `targetId` `R_MAIN`, `error` null 이다. 대조로 `resultId: R_SECOND` 로 부르면 `targetId` 가 `R_SECOND` 다(결과마다 다른 값이 실린다). 구매 기록 수·상품·대상을 보는 단언은 두지 않고 결제 확인(`confirmPayment`)까지 흉내 내지 않는다(지금 결제는 결제창 단계에서 구매 기록을 만들지 않는다, Q-result-expectation-gap-38). 결제 화면 표시 자체를 견주는 일은 TC-result-expectation-gap-008 의 결제 진입 골든이 맡는다. 반환의 `targetId` 가 그 결과 id 가 아니거나 null 이면 이 단언을 `skip`·`todo` 로 green 만들지 않고 ADR-0016 N절 상류 확인 요청(AC-result-expectation-gap-006 관측)으로 올린다.
> - `en`(UXDR-0020, Q-result-expectation-gap-34 답대로 [log:35]): 같은 두 문맥으로 `R_MAIN` 을 세 구매 상태로 렌더한다. (가) 사지 않음, (나) luck-deep 결제 확인 전 행만 있음, (다) 결제 확인 뒤 환불 시각이 있는 luck-deep 행만 있음. 세 경우 모두 `01.paid_slot`·`01.paid_checkout_entry`·`GUIDE_CARD`·`GUIDE_BUTTON`·`ux.open_to_unlock.01.*` Key 요소가 페이지에 0개이고 `data-empty` 속성을 가진 요소가 0개이며 `01.result_body` 의 직계 자식이 TC-result-expectation-gap-001 의 Key 목록 가운데 것뿐이다(결제 확인 전·환불된 구매는 산 결과로 보지 않는다). 빈자리 안내 글(살 수 없다는 글 같은)을 두지 않는다는 것은 `01.fortune_summary` 의 다음 요소 형제가 그 Key 목록 가운데 하나라는 것(자리를 대신하는 Key 없는 요소가 없다)으로 본다. 다음 형제가 무엇인지는 AC 가 정하지 않아 단언하지 않는다(1절 「뒤 결정과의 관계」).

### TC-result-expectation-gap-007 산 결과의 유료 리포트 자리가 운세 요약 바로 뒤에 있고 열기 전에는 본문이 응답에 없다

> verifies: AC-result-expectation-gap-007; oracle: integration
>
> - 전제: `R_MAIN` 은 열기 전, `R_SECOND` 는 연 구매다. 경우마다 메모리 구매 저장소를 새로 seed 한다. 리포트 섹션 본문 금지 목록(1절 구매 상태).
> - 동작: 로캘 `ko`·`en`, 창작자 문맥과 다른 브라우저 문맥 (가)로 두 결과의 결과 페이지를 렌더한다.
> - 관측 결과: 로캘 둘 × 문맥 둘의 네 경우 모두 두 결과의 `01.fortune_summary` 의 다음 요소 형제가 `01.paid_slot` 이고 `01.paid_slot` 의 조상에 `hidden` 이 없다. 판매가 닫힌 `en` 에서도 산 결과는 자리가 있다(UXDR-0020, Q-result-expectation-gap-34 답대로 [log:35]). 로캘마다 `R_MAIN` 은 `01.paid_slot` 안에 UX-open-to-unlock-01 의 목차·열기 전 안내 문구·열어보기 버튼 Key 요소가 있고, HTML 원문과 텍스트 어디에도 금지 목록 문자열이 0건이다. `R_SECOND` 는 열어보기 버튼 Key 요소가 없고 섹션 본문 Key 요소가 있으며 그 텍스트에 금지 목록 문자열이 보인다(금지 목록이 비어 거짓 통과하는 일을 막는 대조). 두 결과 모두 `ux.open_to_unlock.01.*` Key 요소가 `01.paid_slot` 밖에 0개이고 `01.paid_checkout_entry`·`GUIDE_CARD`·`GUIDE_BUTTON` 이 페이지에 0개다(산 결과의 자리 안은 `ReportArea` 하나다, ADR-0029 2.1 `paidSlotContent`). `en` 렌더의 `01.paid_slot` 안 `data-ux-key` 값 목록(문서 순서)은 같은 구매 상태 `ko` 렌더의 목록과 같다(판매 켜짐 여부·언어 판으로 자리 안 요소가 달라지지 않는다, UXDR-0020 부연). `R_MAIN`(열기 전) `en` 렌더의 `01.paid_slot` 텍스트에 `LUCK_DEEP_AMOUNT` 의 숫자(쉼표를 넣은 꼴과 넣지 않은 꼴)가 0건이다(가격 줄 없음). `en` 자리 안 영어 문구는 기존 open-to-unlock 영어 문구 그대로라 이 TC 는 글을 견주지 않는다.

### TC-result-expectation-gap-008 유료 안내 자리 안 표시가 바꾸기 전 렌더와 같다

> verifies: AC-result-expectation-gap-006, AC-result-expectation-gap-007; oracle: golden
>
> - 전제: 작성 task(TASK-0b)가 기준 커밋에서 `R_MAIN` 을 세 구매 상태(사지 않음·열기 전·연 구매)로, 로캘 `ko` 로 결과 페이지를 렌더해 유료 안내 자리 안 조각을 뽑아 `test/acceptance/result-expectation-gap/__golden__/paid-slot.<상태>.ko.html` 로 커밋한다. 기준 커밋은 epic root 가 마지막으로 받아들인 main 커밋이다. 이 에픽은 자리 안을 바꾸지 않고(REQ-result-expectation-gap-006) 자리 안을 마지막으로 바꾼 결정은 main 에 든 ADR-0029(안내 카드)·ADR-0023(결제 화면 `CheckoutOpenStepBlock`)이라, 지금 main 의 렌더가 「바뀌기 전 판」 이다(Q-result-expectation-gap-33 답대로 [log:34] 지금 main 기준으로 다시 맞춘다, ADR-0016 「기존 인수 시험 맞추기」). 조각은 기준 커밋 렌더에 `01.paid_slot` 이 있으면 그 자식 HTML 이고, 없으면 `ux.open_to_unlock.01.` Key 요소(사지 않음은 `GUIDE_CARD`)를 모두 담는 가장 작은 공통 조상의 `outerHTML` 이다. 같은 기준 커밋에서 결제 진입 골든 `__golden__/paid-entry.checkout.ko.html` 도 뽑는다. 사지 않음 렌더의 `GUIDE_BUTTON` `href` 가 여는 결제 화면을 ADR-0004 `checkoutScreenElement`(ADR-0029 6절이 가리키는 결제 화면 시험 진입점)로 렌더해 `CheckoutOpenStepBlock` 조각을 뽑는다(ADR-0029 2.9 「결제 진입 골든은 결제 화면에서 다시 뽑는다」). TASK-0b 는 고른 선택자와 기준 커밋 sha 를 골든 파일 머리 주석에 적는다. 결과 id 는 픽스처가 고정한 `R_MAIN` 이라 골든이 실행마다 흔들리지 않는다. 결제 진입에 결과 아이디를 넣으려고 구현을 바꾸지 않고 골든에 결과 아이디가 있기를 따로 요구하지 않는다(Q-result-expectation-gap-36 답대로 [log:37]이 Q-result-expectation-gap-35 답 [log:36] 의 「결과 아이디가 든 렌더」 를 대신한다). 옛 결제 진입 폼(`01.paid_checkout_entry`)이 든 골든은 버린다. `en` 은 골든을 두지 않는다. 사지 않은 `en` 은 자리가 없고(TC-result-expectation-gap-006), 산 `en` 의 자리 안 요소는 TC-result-expectation-gap-007 이 `ko` 와 Key 목록으로 견준다.
> - 동작: 지금 판에서 같은 세 경우를 창작자 문맥으로 렌더해 `01.paid_slot` 의 자식 HTML 을 얻고 같은 규칙으로 결제 화면 조각을 얻어 견준다. 이 에픽은 자리 안 요소에 속성을 더하지 않으므로 지우고 견주는 속성은 없다. 골든 머리 주석의 커밋 sha 가 비어 있지 않은지 본다.
> - 관측 결과: 세 자리 조각과 결제 화면 조각이 모두 골든과 글자 그대로 같다. 결과 id 가 골든에 있는지는 따로 보지 않는다(Q-result-expectation-gap-36 답대로, TC-result-expectation-gap-006 도 결과 id 를 마크업에서 따로 보지 않아 두 TC 가 맞서지 않는다). 대조로 골든 하나의 글자 하나를 바꾼 사본과 견주면 다르다고 나온다(견줌이 빈 비교가 아님).

이 판의 작성 task 는 TASK-19 다(원문 「작성 task(TASK-0b)」 는 첫 작성 task 이름이다).

### TC-result-expectation-gap-009 반응 항목은 성격 설명 앞에서부터 이어진 특징 문장 3~4개이고 항목마다 선택지 둘이 있다

> verifies: AC-result-expectation-gap-008; oracle: integration
>
> - 전제: `READINGS` 전부, 사지 않음, 창작자 문맥, 반응 저장소 비어 있음. 로캘 `ko`·`en`.
> - 동작: 결과마다 결과 페이지를 렌더한다. 따로 `pickReactionItems` 를 길이 2·3·4·6 의 특징 문장 목록으로 부른다.
> - 관측 결과: 결과마다 `03.reaction_list` 가 하나이고 그 안 `03.reaction_item` 이 3개 이상 4개 이하다. 같은 묶음 안에 ADR-0027 이 더한 시기 항목(`ux.e2_e3_54_23.02.*`)과 진입 링크가 있어도 세지 않는다(Key 가 다르다). 특징 문장 목록은 그 결과 읽기의 `personality.features` 그대로다(ADR-0027 이 E2·E3 문장을 뺀 뒤의 값이다). 항목 차례대로 `03.reaction_text` 텍스트 목록이 그 읽기 `personality.features` 의 첫 문장부터 같은 개수만큼 뗀 글 목록과 같다. 항목마다 `03.reaction_yes`·`03.reaction_no` 가 하나씩 있고 둘 다 `button` 이다. 같은 결과의 `ko`·`en` 읽기에서 `pickReactionItems` 가 낸 `itemKey` 목록이 같다(ADR-0017 N절). 길이 2 는 `[]`, 3 은 3개, 4 는 4개, 6 은 앞 4개다. `REACTION_ITEMS_MIN` 이 3, `REACTION_ITEMS_MAX` 가 4 다.

### TC-result-expectation-gap-035 처음 렌더에서 접힘 밖 덩어리가 모든 언어 판·구매 상태·브라우저 문맥에서 5개 이하다

> verifies: NFR-result-expectation-gap-04, AC-result-expectation-gap-026; oracle: integration
>
> - 측정 방법: 결과 `R_MAIN` 을 세 구매 상태(사지 않음·열기 전·연 구매) × 로캘 `ko`·`en` × 창작자 문맥·다른 브라우저 문맥 (가) 열두 경우마다 메모리 저장소를 새로 seed 해 렌더한다. 출생 시각 없음 안내가 덩어리 수를 바꾸지 않는지 보려고 `R_MAIN` 에 `birthTimeKnown: false` 를 준 변형(`withReading`)으로 사지 않음 × `ko` × 두 문맥 두 경우를 더한다(Q-result-expectation-gap-32 답). 경우마다 넷을 센다.
>   - (1) `01.result_body` 의 직계 자식 가운데 `data-ux-key` 가 `RESULT_BODY_CHUNK_ELEMENTS` 에 드는 요소 수(빈 덩어리 요소가 없으므로 예외 없이 센다, ADR-0016 2절 접힘 밖 덩어리 세기).
>   - (2) `01.result_body` 직계 자식 가운데 그 이름들과 `02.section_list` 밖의 요소 수.
>   - (3) `01.result_body` 밖에 보이는 본문 덩어리 수. 페이지 본문(`main`) 안에서 `01.result_body` 의 조상도 자손도 아니고 숨은 조상이 없는 `p`·`li`·`blockquote`·`article` 가운데 글이 모두 `a`·`button`·`label` 안에 있지 않은 것을 모아, 그 요소가 든 `main` 직계 자식(`01.result_body` 를 담은 직계 자식이면 그 안에서 `01.result_body` 의 형제) 단위로 묶은 묶음 수다. 덩어리마다 1개로 센다는 NFR-result-expectation-gap-04 의 세는 법을 `result_body` 밖에도 쓴다. 제목(`h1`, 묶음 소제목)과 조작만 있는 요소(다음 행동 덩어리의 버튼·링크, 결과 지우기)는 문단이 아니라 세지 않는다.
>   - (4) 숨은 조상이 없는(처음 렌더에서 펼친) `02.section_body` 수. 펼친 구획 본문은 접힘 밖에 보이는 본문 덩어리라 하나씩 센다. AC-result-expectation-gap-003 대로면 0 이다.
>   - 덩어리 수 n 은 (1) + (2) + (3) + (4) 이고 `접힘 밖 덩어리: <n> (<경우>)` 한 줄로 출력한다. 접힌 구획의 제목(`02.section_toggle`)은 세지 않는다. 먼저 `RESULT_BODY_CHUNK_ELEMENTS` 가 `01.fortune_summary`·`01.paid_slot`·`01.type_block`·`03.reaction_list`·`TIMING_BLOCK` 다섯 이름인지 본다(ADR-0027 2.3 이 `TIMING_BLOCK` 을 더했다, ADR-0029 2.1 도 다섯 이름 그대로 센다). 대조로 연 구매 경우의 `01.paid_slot` 안 `li`·`p` 수가 1 이상인지 본다(덩어리 안 줄 수가 개수를 바꾸지 않는다는 세는 법이 실제 많은 줄에서 돈다는 확인).
> - 기준값: 열네 경우 모두 덩어리 수 n ≤ 5 이다. (1) 은 `ko` 세 구매 상태와 `en` 열기 전·연 구매에서 창작자 문맥 4(요약·자리·유형·반응 묶음), 다른 브라우저 문맥 4(요약·자리·유형·`TIMING_BLOCK`)다(판매가 닫힌 `en` 에서도 산 결과는 자리가 있다, UXDR-0020. 다른 브라우저 문맥의 시기 특징 덩어리는 ADR-0027 2.3). `en` 사지 않음은 `01.paid_slot` 이 없어 두 문맥 모두 3 이고 `data-empty` 속성을 가진 요소가 0개다. 모든 경우 (2) = 0, (4) = 0 이다. 출생 시각 없음 변형의 (1)~(4) 는 같은 문맥의 `ko` 사지 않음 경우와 같다(`01.birth_time_notice` 는 `01.fortune_summary` 안이라 (3) 에 들지 않는다). (4) 가 0 이 아닌 렌더(처음 펼친 성격 설명)는 AC-result-expectation-gap-003 위반이라 TC-result-expectation-gap-003 이 먼저 red 다. 그래도 n ≤ 5 판정은 (4) 를 넣고 따로 한다.

## 4. 5절 회귀 보존 새 줄

> - epic-20261104·e2-e3-54-23 인수 테스트(ADR-0029·0027): 이 계획의 2026-11-13 판은 그 에픽 시험을 고치지 않는다. 결과 화면의 결제 진입 Key 를 `01.paid_checkout_entry` 에서 `GUIDE_BUTTON` 으로 옮긴 일과 결과 순서 단언 고치기는 ADR-0029 2.9 대로 그 에픽 몫이다. 이 에픽 TC 는 그 결정이 더한 `TIMING_BLOCK`·묶음 소제목·안내 카드를 받아들이게 고쳤다(1절 「뒤 결정과의 관계」).

## 5. 원문 N절 17 요약

TC-001·003 은 ADR-0029 판 운영 코드(유형 먼저, 성격 설명 처음 펼침)에서 red 다. 답이 (a)·(c) 면 AC 가 CR 로 바뀌고 두 TC 를 그 AC 에 맞춰 다시 쓴다. (b) 면 그대로다. AC 가 정하지 않은 상대 순서를 TC-001·006 에서 뺐다. 결제 진입은 `GUIDE_CARD`·`GUIDE_BUTTON`, `submitPaidCheckoutEntryForTest` 는 그 링크가 여는 결제 화면 폼을 탄다. 골든 기준 커밋을 「epic root 가 마지막으로 받아들인 main 커밋」 으로 바꾸고 결제 화면 조각 골든을 더했으며 견주기 전 속성 지우기를 걷었다. `TIMING_BLOCK` 을 직계 자식으로 받고 `RESULT_BODY_CHUNK_ELEMENTS` 다섯 이름, 다른 브라우저 (1) 기대값 3 → 4(`en` 사지 않음 2 → 3). 반응 묶음 안 시기 항목은 세지 않는다. `FoldedSectionList` prop 은 `groups` 꼴, TC-003 구획 제목은 원소 대조. TC-035 (3) 은 덩어리 단위 묶음 수, (4) 펼친 구획 본문을 더함. TC-030·031·032 에 `phase: post_deploy`. 다음 새 TC 는 036 부터다.
