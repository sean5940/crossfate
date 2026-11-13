<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-10
last-reviewed: 2026-11-10
status: draft
epic-key: e2-e3-54-23
task-id: TASK-23
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/tasks/TASK-23.md
  - .planning/epics/e2-e3-54-23/context/TASK-23.md
  - .planning/epics/e2-e3-54-23/context/TASK-22.md
  - .planning/epics/e2-e3-54-23/context/TASK-20.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-23 새 판 테스트 계획대로 TC-017 을 판매 자리 없는 렌더의 진입 0개와 접속 판매가 금액 기준으로 고쳐 쓰고 TC-019·028·029 의 진입 틀 머리 글·문맥 줄을 맞춘다

## 판정 요약

Gate 1 판정은 막힘 없음이다. 영향 파일이 경로로 정해져 있고 V1~V5 는 시험 이름·명령 출력으로 단언할 수 있다. 이 task 는 인수 시험 경로와 이 문서만 쓰고 `apps/web/**` 는 읽지도 않는다(QA 역할 규칙).

- 만드는 것
  - TC-017 을 새 원문대로 한 `it` 로 다시 쓴다. (결과 rA·rB, 로캘 ko·en, 나라 `KR`·`FOREIGN_SALE_COUNTRY`, 문맥 둘) 열여섯 조합을 모두 렌더하고 진입 수는 「`saleSpot` 이 null 이면 0, 아니면 1」 로 본다. 앞 판의 「상류 모순」 별도 `it` 는 새 원문이 그 렌더 기대를 진입 0개로 고쳐 본 `it` 에 합쳤다.
  - 진입 글 금액 기대를 언어 판 가격(`products(locale)["luck-deep"].priceLabel`)에서 같은 접속의 `obs.salePriceLabel` 로 바꿨다.
  - 지원 모듈: `copy.ts` 에 진입 틀(`ENTRY_LABEL_TEMPLATE`)·진입 틀 머리 글(`ENTRY_LABEL_HEAD`)·틀 채우기 머리 단언(`assertEntryTemplateFillHead`)을, `sale-spot.ts` 에 진입 글의 금액 머리 단언(`assertEntryPriceHead`)을 더했다. ko 예시 줄 상수 `ENTRY_LABEL_EXPECTED` 는 그대로다.
  - TC-019 는 HTML 에서 세는 글을 금액이 든 진입 글에서 그 로캘의 진입 틀 머리 글로 바꿨다. 나머지 단언은 원문과 같아 그대로 뒀다.
  - TC-028·029 는 `followLuckDeepEntryForTest` 호출 바로 앞에 `useCreator(rid)` 한 줄을 뒀다.
- 지금 판정할 것
  - `FOREIGN_SALE_COUNTRY = 'US'` 를 바꾸지 않았다. 스텁 위에서는 `salePriceLabel` 이 null 이라 두 나라 판매가가 다른지 아직 확인할 수 없다. TASK-24 뒤 금액 머리 단언이 두 값이 같다고 실패하면 상수만 바꾼다(테스트 계획 N절 2).
  - 원문은 금액 머리 단언을 「파일 머리」에 두라고 하지만 task 2절대로 TC-017 몸체 첫머리에 뒀다(context 2절 S4a 메모와 같은 뜻).
  - 파일 공통 머리 `assertEntryLabels`(`headers.ts`)는 언어 판 가격으로 채운 ko 글을 견주지만 고치지 않았다. task 2절 범위(TC-018 이 같은 머리를 쓴다)와 V3 의 검사 경로(`task6` 파일)가 그 파일을 다루지 않아서다. ko 판 가격이 `1,000원` 인 동안 뜻은 틀 채우기 머리와 같다.
- 남은 위험
  - 스텁 위에서 TC-017·019 는 파일 머리 `assertEntryLabels`(TASK-6 몫)에서 먼저 실패해 본문에 닿지 않는다. 머리를 임시로 걷어 본문이 assertion 으로만 끝나는 것을 확인했다(6절).
  - 스텁 관측이 모두 `0`·`null` 이라 TC-017 의 조합별 단언 묶음(`problems`)은 스텁에서 비어 통과한다. 같은 `it` 의 머리 단언과 「판매 자리가 있는 렌더」 선행 단언이 red 를 낸다(task 2절 묶기 규칙대로 한 `it` 에 둠).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- A1: 열여섯 조합의 렌더는 `readSaleInContext(kind, …)`, 따라가기는 `followInContext(kind, …)` 로 부른다. 두 함수가 같은 `useCreator`·`useOtherBrowser(resultId, 'none')` 로 `request-cookie` 모듈 대체 문맥을 정한다(TASK-20 이 둔 지원 모듈).
- A2: 금액 머리 단언은 rA(P1) 결과를 구매 없음으로 두고 다른 브라우저 문맥에서 `KR`·`FOREIGN_SALE_COUNTRY` ko·판매 열림 `followInContext` 두 번의 `salePriceLabel` 을 견준다. `salePriceLabel` 은 접속 문맥(로캘·나라·판매 스위치)에만 달린 값이라 문맥 하나로 본다.
- A3: 진입 틀 머리 글은 틀에서 `({price})` 를 빼고 양끝 공백을 다듬어 만든다. ko 는 `10년 단위 인생 흐름 상세 보기`, en 은 틀 전체다.
- A4: 「시기 특징 문장 요소 S 의 바로 다음 요소가 `01.timing_block` 밖」 은 `nextElementAfter(S)` 가 null 이거나 덩어리 밖 요소인 것으로 읽는다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `integration_test/acceptance/e2-e3-54-23/task6-luck-deep-entry.test.ts` | 수정 | TC-017 다시 쓰기, TC-019 진입 틀 머리 글 | read |
| `integration_test/acceptance/e2-e3-54-23/support/copy.ts` | 수정 | 진입 틀·머리 글 상수, 틀 채우기 머리 단언 | read |
| `integration_test/acceptance/e2-e3-54-23/support/sale-spot.ts` | 수정 | 진입 글의 금액 머리 단언 | read |
| `test/acceptance/e2-e3-54-23/task7-result-flow.test.tsx` | 수정 | TC-028·029 문맥 줄 | read |
| `.planning/epics/e2-e3-54-23/impl/TASK-23.md` | 신규 | 이 문서 | - |

손대지 않은 것: `headers.ts`(`assertEntryLabels`·TC-018 머리), `render-in-context.ts`, TC-018 과 다른 TC, `apps/**`·`packages/**`.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | TC-017·019·028·029 새 판으로 고쳐 쓰기 | 위 4절의 시험 파일 넷과 이 문서 | 인수 시험 전체 JSON 을 base 와 대조, 게이트 래퍼 |

파일 넷이 한 원문 판(Q-08·09 답)을 함께 따르고 머리 단언 도움 함수와 그것을 부르는 TC 가 떨어지면 쓰임을 보일 수 없어 한 batch 로 묶었다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 |
|---|---|---|---|
| V1 | 1 | integration·widget | `corepack pnpm test test/acceptance/e2-e3-54-23 integration_test/acceptance/e2-e3-54-23 --reporter=json` 에서 017·019·028·029 테스트가 모두 failed 이고 사유가 AssertionError |
| V2 | 1 | integration·widget | base 와 head 의 `corepack pnpm test test/acceptance integration_test/acceptance` JSON 대조 |
| V3 | 1 | static | `priceLabel`·`2,900원|1,000원` 검색 출력 |
| V4 | 1 | static | 머리 단언 도움 함수 호출 자리와 `useCreator(rid)` 줄 |
| V5 | 1 | static | 게이트 래퍼와 `git diff --name-only` |

## 5. 리스크·트레이드오프

- 열여섯 조합을 렌더와 따라가기로 두 번씩 그린다. 스텁 위 실행은 2초 안팎이다. 시간 제한은 파일의 `vi.setConfig({ testTimeout: 300_000 })` 를 그대로 쓴다.
- 앞 판의 TC-017 테스트 둘이 하나로 줄어 인수 시험 전체 수가 921 에서 920 이 된다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · `/tmp/task23-final-files.json` 에서 TC-017 1개·019 1개·018 1개·028 1개·029 1개가 모두 failed 이고 첫 실패가 모두 AssertionError 다(017·019 는 파일 머리 `assertEntryLabels` 의 `진입 문구가 화면 명세와 다른 칸`, 028·029 는 머리 `assertProbeAlive` 의 `result_section_view 이벤트 1건이 대역에 잡혀야 한다`). V2 충족 · base `/tmp/task23-base-acc.json` 921건 중 통과 910·실패 11, head `/tmp/task23-head-acc.json` 920건 중 통과 910·실패 10. 줄어든 1건은 합친 TC-017 별도 `it` 다. 네 TC 밖 실패(TC-018·022·023·025·026·`TC-epic-20261102-040 ko`)는 base 와 이름이 같고 통과 910건 수도 같다. head JSON 의 TypeError 글자 한 건은 통과한 `env:` 시험 이름 안의 글자다. V3 충족 · 아래 출력. V4 충족 · 아래 출력. V5 충족 · `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/e2-e3-54-23` 이 `GATE_VERIFY_RESULT=green checks=5` | skip: 시험 지원 모듈에 새 export(`ENTRY_LABEL_TEMPLATE`·`ENTRY_LABEL_HEAD`·`assertEntryTemplateFillHead`·`assertEntryPriceHead`)만 더했고 기존 export 의 이름·시그니처는 그대로다 | 해당 없음(red-first 시험). 대신 파일 머리 `beforeEach(() => headers())` 를 임시로 끄고 세 머리 단언을 `catch` 로 감싼 뒤 선행 단언을 `expect.soft` 로 바꿔 TC-017 을 돌렸다. 세 머리는 `머리: 진입 문구 틀에 금액 글을 채운 글이 화면 명세와 다른 칸`·`머리: KR·ko·판매 열림·구매 없음 렌더의 salePriceLabel: expected null not to be null`·`머리: US·ko·판매 열림·구매 없음 렌더의 판매 자리: expected null to be 'offer_buy_button'` 로, 선행 단언 넷은 `rA 의 ko 네 조합 가운데 판매 자리가 null 인 조합`·`en 여덟 조합 가운데 진입이 있는 조합 수`·`rB 여덟 조합 가운데 진입이 있는 조합 수`·`국내 판매 갈래에서 진입이 결제 구획으로 가는 조합 수` 로 모두 AssertionError 였다. 열여섯 조합 렌더·따라가기와 조합별 판정 함수는 예외 없이 끝났다. 임시 변경은 모두 되돌렸고 `PROBE`·`expect.soft` 가 파일에 0건이다 | 테스트: `integration_test/acceptance/e2-e3-54-23/task6-luck-deep-entry.test.ts` ← V1·V3·V4 — 케이스 2개(TC-017·019) / 화면 동작 2 (판매 자리와 구매 상태에 따른 진입 노출·문구·금액 판정)<br>테스트: `test/acceptance/e2-e3-54-23/task7-result-flow.test.tsx` ← V1·V4 — 케이스 2개(TC-028·029, 문맥 줄만 바꿈)<br>테스트 이름: TC-017 제목을 새 원문 제목으로 바꿨고 019·028·029 제목은 그대로다<br>주석 문체: 직역·의인화·자리 0건 |

### V1 표

| TC | 테스트 수 | 결과 | 첫 실패 메시지 | 실패 종류 |
|---|---|---|---|---|
| 017 | 1 | 실패 | `진입 문구가 화면 명세와 다른 칸: expected [ …(4) ] to deeply equal []` (파일 머리 `assertEntryLabels`) | AssertionError |
| 019 | 1 | 실패 | 017 과 같음 | AssertionError |
| 028 | 1 | 실패 | `result_section_view 이벤트 1건이 대역에 잡혀야 한다: expected [] to have a length of 1 but got +0` (머리 `assertProbeAlive`) | AssertionError |
| 029 | 1 | 실패 | 028 과 같음 | AssertionError |

### V3 출력

`rg -n "priceLabel" integration_test/acceptance/e2-e3-54-23/task6-luck-deep-entry.test.ts`

```text
174:  const priceLabel = { sale: obs.salePriceLabel ?? null, entry: obs.entryPriceLabel ?? null };
175:  const salePrice = priceLabel.sale;
176:  const entryPrice = priceLabel.entry;
```

`rg -n "2,900원|1,000원" test/acceptance/e2-e3-54-23 integration_test/acceptance/e2-e3-54-23`

```text
integration_test/acceptance/e2-e3-54-23/support/copy.ts:34:  ko: "10년 단위 인생 흐름 상세 보기 (1,000원)",
integration_test/acceptance/e2-e3-54-23/support/copy.ts:61:    ["luckDeepEntryLabel('ko', '1,000원')", luckDeepEntryLabel("ko", "1,000원"), ENTRY_LABEL_EXPECTED.ko],
integration_test/acceptance/e2-e3-54-23/support/copy.ts:62:    ["luckDeepEntryLabel('ko', '2,900원')", luckDeepEntryLabel("ko", "2,900원"), "10년 단위 인생 흐름 상세 보기 (2,900원)"],
integration_test/acceptance/e2-e3-54-23/support/copy.ts:63:    ["luckDeepEntryLabel('en', '2,900원')", luckDeepEntryLabel("en", "2,900원"), ENTRY_LABEL_EXPECTED.en],
```

34행은 화면 명세 예시 줄 상수이고 61~63행은 틀 채우기 머리 단언이다.

### V4 출력

`rg -n "assertEntryTemplateFillHead|assertEntryPriceHead" test/acceptance/e2-e3-54-23 integration_test/acceptance/e2-e3-54-23` 가운데 정의·import 밖 호출은 `task6-luck-deep-entry.test.ts` 260행(`await assertEntryTemplateFillHead();`)과 267행(`await assertEntryPriceHead(rA);`) 두 줄이고 둘 다 TC-017 몸체 첫머리다.

TC-028·029 의 문맥 줄:

```text
test/acceptance/e2-e3-54-23/task7-result-flow.test.tsx:307:    useCreator(rid);
test/acceptance/e2-e3-54-23/task7-result-flow.test.tsx:308:    await followLuckDeepEntryForTest({ locale: "ko", resultId: rid, country: "KR", salesOpen: true });
test/acceptance/e2-e3-54-23/task7-result-flow.test.tsx:394:      useCreator(rid);
test/acceptance/e2-e3-54-23/task7-result-flow.test.tsx:395:      const observed = await followLuckDeepEntryForTest({ locale: "ko", resultId: rid, country: "KR", salesOpen: true });
```

## N. Notes

- 이 task 는 무인 워커가 impl-plan·impl-worker 위임 없이 메인 세션에서 직접 썼다. 바꾼 곳이 시험 파일 넷이고 원문 대조가 핵심이라 위임 brief 를 쓰는 비용이 더 컸다.
