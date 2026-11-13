<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-13
last-reviewed: 2026-11-13
status: draft
epic-key: epic-20261104
task-id: TASK-18
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/tasks/TASK-18.md
  - .planning/epics/epic-20261104/context/TASK-6.md
related:
  - .planning/epics/epic-20261104/tasks/TASK-6.md
supersedes: null
superseded-by: null
---

# Impl: TASK-18 TASK-6 을 막은 QA 소유 시험 두 건을 테스트 계획대로 고친다

## 판정 요약

- 지금 판정할 것
  1. 계약 내용 화면 제공 방법 칸 상수(`OPEN_STEP_CONTRACT_MESSAGES_KO.deliveryMethod`)의 글이 계획 원문과 한 군데 다르다. 계획(brief 「보이는 문구」 표 「제공 방법 칸 문장」 행)은 「버튼이 보이고, 열어보기를」 이고 TASK-6 구현은 「버튼이 보여요. 열어보기를」 이다. <!-- style-exempt: 원문 인용 -->
     TASK-6 구현 문서 6절 batch 4 는 「연결어미 뒤 쉼표를 뺐다」 고 적었다. 시험은 계획 원문대로 고쳤으므로 TC-open-to-unlock-052 는 TASK-6 가지에서 이 한 단언만 red 로 남는다. TASK-6 이 값을 계획 글로 고치거나 사람이 이 차이를 받아들여 계획을 고친다.
- 미결 사안

| 사안 | 주인 | 풀 방법 |
|---|---|---|
| 제공 방법 칸 상수 글이 계획 원문과 다름 | TASK-6(엔지니어) 또는 사람 | `apps/web/i18n/open-step-checkout.json` ko `openStepContract.deliveryMethod` 를 계획 글로 바꾼다. 쉼표 규칙을 앞세운다면 계획 원문을 먼저 고친 뒤 이 시험 상수를 맞춘다 |

## 1. 가정·전제

- 테스트 계획 TC-epic-20261104-043 원문(`context/TASK-6.md` 99~104줄) 전제의 「결제창 여는 쪽은 결제 대행 대역」 을 `getPaymentWindowOpener` 대역으로 읽었다. 앞 에픽 같은 단언(`test/acceptance/epic-20261102/checkout-events.test.tsx` 206줄)도 `purchase_button_click` 을 결제창 열기(`opener.open`)와 견준다.
- 결제창 열기까지 가려면 서버 준비가 결제창 값을 돌려줘야 해서 `paymentAdapter` 대역의 `prepare` 를 `mode: "window"` 성공으로 바꿨다. `live` 는 `false` 로 둔다. `true` 로 두면 결제 화면이 결제자 이름·휴대폰·이메일 칸을 그리고 빈 칸 검사에 막혀 준비 요청이 0건이다(탐침으로 확인).
- 제공 방법 칸의 해요체 글은 brief 388줄 「제공 방법 칸 문장」 과 635줄 「영수증 제공 방법 칸」 이 같은 글로 적었다. 381줄이 이 칸 Key 를 `ux.open_to_unlock.05.delivery_method` 로 가리킨다.
- 골든: 고친 두 시험은 골든 파일을 읽거나 쓰지 않는다. 다시 뽑을 골든이 없다.

## 2. 영향 파일

- `test/acceptance/epic-20261104/task6-events.test.tsx` — `installGatewayDouble` 와 TC-043 세 번째 시험의 대기·순서 단언
- `integration_test/acceptance/open-to-unlock/support/ux-copy.ts` — `CONTRACT_DELIVERY_METHOD_HAEYO_KO` 상수 추가, `expectContractMessagesMatchUxdr` 가 그 상수와 견줌. `UXDR_0003.contract.deliveryMethod` 는 open-to-unlock brief 원문 대조(`support-ux-copy.test.ts`)가 계속 써서 그대로 둔다
- `.planning/epics/epic-20261104/impl/TASK-18.md` — 이 문서

## 3. Commit 로드맵

1. 시험 두 파일과 이 문서를 한 커밋으로 올린다(시험 수정 한 책임).

## 4. 검증 매핑

| V | 방법 | 기준 |
|---|---|---|
| V1 | static | 바꾼 줄마다 따른 계획 원문 줄을 6절에 적는다 |
| V2 | integration | 게이트 래퍼 `--only` 로 고친 시험이 통과하는지 본다 |
| V3 | static | `git diff --stat origin/feat/epic-20261104-TASK-6` 이 세 파일뿐이다 |

## 5. 리스크·트레이드오프

- 대역이 결제창 열기에서 `cancelled` 로 답한다. 실제 포트원 SDK 는 부르지 않는다. 결제 뒤 흐름은 이 TC 가 보지 않는다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · 아래 「바꾼 줄과 계획 원문」 표. V2 일부 충족 · `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261104-TASK-6 --only test/acceptance/epic-20261104/task6-events.test.tsx --only test/acceptance/open-to-unlock/contract-screen.test.tsx --only integration_test/acceptance/open-to-unlock/support-ux-copy.test.ts` → `GATE_PARTIAL_RESULT=red checks=1 sha=ef151863 files=3`, Tests 1 failed 10 passed. `task6-events.test.tsx` 7건 green(TC-043 셋 포함). `support-ux-copy.test.ts` 3건 green. `contract-screen.test.tsx` TC-open-to-unlock-052 1건 red(상수 대조 줄에서 구현 「보여요.」 와 계획 글이 갈림) — 구현 상수가 계획 글과 달라서다(판정 요약 1). 전체 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=ef151863`. V3 충족 · 변경 파일 셋 | skip: 시험 파일만 바꿨고 운영 심볼 변경 없음 | TC-043: 고치기 전 판(`prepare` 가 `{ ok: false }`)에서 같은 시험이 red 였고 고친 뒤 green. 탐침으로 대역 `live: true` 를 넣으면 준비 요청 0건·결제창 열기 0건으로 red(결제자 칸 검사에 막힘). TC-052: 탐침으로 `CONTRACT_DELIVERY_METHOD_HAEYO_KO` 를 구현 글(「보여요.」)로 바꾸면 `contract-screen.test.tsx` 1건 green — 화면 단언(`RECEIPT_COPY.deliveryMethod`)과 나머지는 모두 통과하고 상수 대조 한 줄만 갈린다. 탐침은 되돌렸다 | 테스트: `test/acceptance/epic-20261104/task6-events.test.tsx` ← TC-epic-20261104-043 — 고친 케이스 1개 / 판정 순서 1<br>테스트: `integration_test/acceptance/open-to-unlock/support/ux-copy.ts` ← TC-open-to-unlock-052 — 고친 대조 함수 1개 / 문구 대조 1<br>테스트 이름: 바꾸지 않음<br>케이스 판단: 새 TC 없음. 기대값만 계획 원문으로 옮김<br>모킹: `paymentAdapter`·`getPaymentWindowOpener` 2개(TC 원문 전제의 결제 대행 대역)<br>주석 문체: 새 주석 넷, 직역·의인화 0건 |

### 바꾼 줄과 계획 원문

| 바꾼 줄 | 따른 계획 원문 |
|---|---|
| `task6-events.test.tsx` `installGatewayDouble`: 대역을 `getPaymentWindowOpener` 에 두고 `prepare` 는 결제창 값 성공으로 답함 | `context/TASK-6.md` 102줄 「결제창 여는 쪽은 결제 대행 대역」 |
| `task6-events.test.tsx` TC-043 세 번째 시험: 결제창 열기 1건을 기다리고 `purchase_button_click` 이 `gateway.open` 보다 앞인지 봄 | `context/TASK-6.md` 104줄 「결제 버튼 누름에서 `purchase_button_click` 이 `product`=`luck-deep` 로 1건이고 결제 대행 대역 호출보다 먼저다」 |
| `ux-copy.ts` `CONTRACT_DELIVERY_METHOD_HAEYO_KO` 와 `expectContractMessagesMatchUxdr` 두 줄 | `brief.md` 381줄(제공 방법 칸 `ux.open_to_unlock.05.delivery_method` 는 문장 끝만 해요체), 388줄 「제공 방법 칸 문장」, 635줄 「영수증 제공 방법 칸」 글 |

## N. Notes

- 원 task TASK-6 의 다시 돈 검증에서 TC-open-to-unlock-052 는 구현 상수를 계획 글로 고치기 전까지 red 다.
