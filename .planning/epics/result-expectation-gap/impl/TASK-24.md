<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-22
last-reviewed: 2026-11-22
status: draft
epic-key: result-expectation-gap
task-id: TASK-24
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/tasks/TASK-24.md
  - .planning/epics/result-expectation-gap/context/TASK-23.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-24 TC-036(폭 1024 이상 배치 마크업 계약) 작성과 TC-035 (3) 수정

## 판정 요약

- 만드는 것: 새 파일 `integration_test/acceptance/result-expectation-gap/wide-layout.test.ts` 의 TC-036(`it` 하나). 기존 `page-chunks.test.ts` 의 TC-035 는 (3) 의 덩어리 단위 고르기만 `chunkUnitOf` 함수로 뽑아 틀 요소 갈래를 더했다.
- 지금 판정할 것: TC-035 가 이 task 를 하기 전 base 부터 red 다(사지 않음 ko 창작자 접힘 밖 덩어리 6 > 5). 원인은 이 task 와 무관하다. task 3절의 「이 task 와 무관한 까닭으로 이미 red」 갈래라 고치지 않고 base 실패를 PR 에 적는다.
- 남은 위험: TC-036 (나) 의 첫 요소 자식 기대는 테스트 계획 글(운세 요약)이 아니라 epic-20261104 순서(유형 덩어리)를 따랐다. page-order TC-001 과 같은 「CR 대기」 처리다. TC-036 은 스텁 위에서 assertion 으로만 red 이고 TASK-25 가 두 단 배치를 지어야 green 이 된다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-035 base red(접힘 밖 덩어리 6 > 5) | QA·사람(S3 테스트 계획) | epic-20261104 이 더한 `next_actions` 구획과 처음 펼친 구획 하나가 NFR-result-expectation-gap-04 상한 5 를 넘긴다. 상한이나 세는 법을 정한다 |
| TC-036 첫 요소 자식 기대(CR 대기) | QA(S3 테스트 계획) | 테스트 계획 TC-036 의 「`01.fortune_summary` 가 첫 요소 자식」 을 epic-20261104 순서(유형 덩어리 먼저)에 맞춘다 |

## 1. 가정·전제

- A1 (읽기 범위): QA 규칙대로 구현 코드는 읽지 않았다. 스텁 두 파일(`layout.ts`·`ResultPageFrame.tsx`)의 시그니처와 기존 인수 시험 지원 모듈만 읽었다.
- A2 (구매 상태 다섯): 기존 지원 모듈 `purchaseStoreFor` 의 `none`·`unconfirmed`·`refunded`·`before-open`·`opened` 를 그대로 쓴다. 새 seed 도우미는 만들지 않았다. 「결제 확인 전 행만」 은 `unconfirmed`, 「환불 시각이 있는 행만」 은 `refunded` 다.
- A3 (결제 확인 대기 렌더): task 는 만드는 길이 없으면 (가)만 두라고 했다. 길이 있었다. `unconfirmedPurchase` seed 로 `ko` 결제 확인 전 행만 경우를 렌더하면 유료 안내 자리 안에 리포트 미리보기와 「돈을 받지 않았어요」 안내가 나온다. 이 경우도 (나)에 넣었다. ADR 6절은 이 상태를 `offer`(두 단)로 정하고 TC-036 도 `ko` 는 두 단으로 본다.
- A4 (판매 갈래 확인): task 3절의 멈춤 조건(판매 갈래가 `guide_card`·`report_area` 밖) 확인으로 스텁 위에서 자리 안 Key 를 찍어 보았다. `ko` 사지 않음·환불은 결제 안내 카드(`guide_card`) `ko` 열기 전·연 구매는 `report_area` 다. 결제 확인 전 행만은 Key 없는 리포트 미리보기다. `sales_off`·`reward_card` 는 어느 경우에도 나오지 않아 멈춤 조건에 걸리지 않았다.
- A5 (첫 요소 자식): 테스트 계획 글은 운세 요약이 결과 본문의 첫 요소 자식이라고 본다. epic root 는 ADR-0029 로 유형 덩어리가 맨 앞이다(page-order TC-001 이 같은 자리를 「CR 대기」 로 처리). 이 시험은 첫 요소 자식을 `01.type_block` 으로 보고 운세 요약을 그 바로 뒤로 본다. 유료 안내 자리가 있으면 운세 요약의 다음 요소 형제라는 기대는 글 그대로다.
- A6 (덩어리 수 기대): TC-035 와 같은 값이다. 자리가 있으면 4 없으면(판매 닫힌 `en` 의 사지 않음·결제 확인 전·환불) 3 이다.
- A7 (오른쪽 단 클래스): 토큰 이름은 적지 않는다. `ko` 창작자 사지 않음(두 단)과 연 구매(한 단)의 `paid_slot`·`result_body` 클래스 토큰 차로 `RIGHT`·`WIDE` 를 만든다. 두 단 경우마다 `RIGHT`·`WIDE` 가 자기 요소에 있고 `paid_slot` 밖 직계 자식에 `RIGHT` 가 없다. 한 단 경우마다 `paid_slot`·`result_body` 에 두 집합이 없다.
- A8 (단언 방식): 한 `it` 안에서 `expect.soft` 로 단언한다. 앞 경우가 틀려도 뒤 경우까지 돌고 모든 메시지에 경우 이름이 실린다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `integration_test/acceptance/result-expectation-gap/wide-layout.test.ts` | 신규 | TC-036 | context/TASK-23.md 4절 |
| `integration_test/acceptance/result-expectation-gap/page-chunks.test.ts` | 수정 | TC-035 (3) 의 덩어리 단위를 틀 요소(`data-result-part`) 기준 갈래와 main 직계 갈래로 고른다 | context/TASK-23.md 4절 |
| `.planning/epics/result-expectation-gap/impl/TASK-24.md` | 신규 | 이 문서 | 워커 절차 |

읽기만 한 파일: `apps/web/components/result-layout/layout.ts`·`ResultPageFrame.tsx`(TASK-23 스텁)와 이 에픽·open-to-unlock 인수 시험 지원 모듈.

## 3. Commit 로드맵

커밋 메시지 끝에 `Refs: TASK-result-expectation-gap-24` 줄을 넣는다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | TC-035 (3) 덩어리 단위를 틀 요소 기준으로 고침 | `page-chunks.test.ts` | 게이트 래퍼 `--only` 로 단독 실행. base 와 같은 경우에서 같은 실패 |
| 2 | TC-036 작성 | `wide-layout.test.ts` | 스텁 위 red-first JSON 확인 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1·2 | static | `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 두 시험 파일과 이 문서뿐 | TC-001~034 `it` 줄이 바뀌지 않았다는 diff hunk |
| V2 | 2 | integration | TC-036 이 컴파일되고 실행 1 skip 0 이며 assertion 으로만 실패 | 실패 메시지 첫 줄. TC-035 는 base 부터 red 라 통과 줄을 싣지 못한다 |
| V3 | 1·2 | static | `.skip`·`.todo`·`.only` 0줄 · `ENABLED_LOCALES` 대입 0줄 · 새 `it` 이름의 TC 번호 한 번 | 출력 |
| V4 | 2 | integration | CIC-0002 명령의 TC-036 밖 결과가 base 와 같다 | 두 목록 |
| V5 | 1·2 | static | 게이트 래퍼 한 줄 | `GATE_VERIFY_RESULT=green` |

## 5. 리스크·트레이드오프

- 리스크 1 (TC-035 base red): task 3절 두 갈래(코드 원인이면 멈춤 · 무관하게 이미 red 이면 기록) 가운데 뒤를 골랐다. 이 task 의 수정 전후 TC-035 결과가 같다(같은 경우에서 같은 값 6). 앞 갈래는 「고친 뒤 red 가 되는」 경우를 뜻한다고 읽었다. 반대로 읽으면 이 task 는 멈춰야 한다. PR 을 draft 로 두어 사람이 가른다.
- 리스크 2 (렌더 시간): 20 경우에 폭 390·1280 렌더를 더해 60번 렌더한다. `it` 시간 한도를 900초로 두었다.
- 리스크 3 (토큰 집합 차): TASK-25 가 클래스 대신 속성 선택자만 쓰면 `RIGHT` 가 비어 red 로 남는다. 테스트 계획 N절 21 이 정한 대로 ADR 주석을 먼저 고칠 상류 일이다.
- 트레이드오프: `expect.soft` 라 red 때 실패가 수백 건 나온다. 대신 경우별 원인이 한 번에 보인다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | TC-035 단독 실행: 수정 전후 모두 「사지 않음 ko 창작자 접힘 밖 덩어리 수: expected 6 to be less than or equal to 5」(덩어리 4 + 본문 밖 1 + 처음 펼친 구획 1) | skip: 인수 시험만 바꿈 | 해당 없음 | `page-chunks.test.ts` TC-result-expectation-gap-035 |
| 2 | TC-036 스텁 위: 실행 1 · 통과 0 · 실패 1 · skip 0 · todo 0. 실패는 전부 AssertionError 이고 수집·import 오류 0 | skip: 같은 사유 | 스텁이 곧 base 라 red 확인으로 갈음 | `wide-layout.test.ts` TC-result-expectation-gap-036 |

## N. Notes

- 스텁 위 TC-036 실패 첫 줄: `(가) paidSlotShown=true viewKind=unchanged 의 paidSlotStateOf: expected null to be 'offer'`. (나) 첫 줄은 `(나) 사지 않음 ko 창작자 의 data-result-layout 요소 수: expected +0 to be 2`.
- 스텁 위에서 틀린 단언은 모두 두 단 배치 판정·속성·틀 마크업에서 난다. 렌더 오류·폭 값 동일성·직계 자식 Key 차례·덩어리 수 단언은 base 에서 선다.
- V2 재확인(JSON 리포트): TC-036 은 실행 1·통과 0·실패 1·skip 0·todo 0 이고 실패 메시지는 모두 AssertionError 다. TypeError·ReferenceError·import 오류·UnimplementedError 는 0건이다.
- V4 재확인(CIC-0002 명령 `test/acceptance integration_test/acceptance` 을 base 작업트리와 이 가지에서 각각 JSON 으로 받아 testcase 이름으로 견줌): base 는 1863건 중 통과 1849·실패 14 이고 이 가지는 1864건 중 통과 1849·실패 15 다. 늘어난 1건이 TC-036 이고 나머지 실패 14건의 이름이 두 쪽에서 같다(TC-035 포함, 나머지는 epic-20261115-i2·20261116-i2·20261119·20261104 의 앞 에픽 시험으로 이 task 와 무관하다).
- TC-035 는 수정 전후 같은 값에서 같은 줄로 실패한다: `사지 않음 ko 창작자 접힘 밖 덩어리 수: expected 6 to be less than or equal to 5`(덩어리 Key 4 + 본문 밖 1 + 처음 펼친 구획 본문 1). 지금 판 마크업에 `data-result-part` 요소가 없어 수정본은 옛 판과 같은 갈래를 타고, 틀 요소 갈래는 TASK-25 가 틀을 지은 뒤에야 실제로 돈다. 원인은 epic-20261104(ADR-0029) 가 더한 구획 본문 처음 펼침이고 이 task 의 변경이 아니다.
