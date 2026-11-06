<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-06
last-reviewed: 2026-11-06
status: draft
epic-key: global-launch
task-id: TASK-12
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/tasks/TASK-12.md
  - .planning/epics/global-launch/context/TASK-12.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-12 공통 영어 환불 정책의 결제 통화 그대로 환불 문장을 새 화면 명세 값으로 바꾼다

## 판정 요약

- 만드는 것: `apps/web/i18n/legal/global-en-clauses.json` 의 `refundSameCurrency` 한 줄을 `context/TASK-12.md` 1절 표의 문장으로 글자 그대로 바꾼다. `COMMON_ENGLISH_LEGAL_MESSAGES` 는 이 JSON 을 그대로 import 하므로(`apps/web/components/global-launch/common-english-legal.ts`) 따로 고치지 않는다.
- 지금 판정할 것:
  - 앞 에픽(epic-20261102) 골든 `test/acceptance/epic-20261102/__golden__/legal-pages.en.json` 의 en 환불 정책 본문이 옛 문장("Payments are made in Korean won, so you get back ...")을 담고 있다. 이 task 가 의도해 바꾼 문장이라 TC-epic-20261102-018(로케일 en 환불 정책 본문 골든 대조)이 base 에서는 통과하고 이 가지에서 실패한다. QA 소유 경로라 엔지니어가 고치지 않고 시험 수정을 요청한다(`needs_test_fix`).
- 남은 위험: ADR-0013 N절 상류 확인(엑심베이 결제의 청구·조회 통화)의 답이 원화면 이 문장이 다시 바뀐다. 이 task 범위 밖이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-epic-20261102-018 골든의 en 환불 정책 본문 | QA 시험 수정 task | 골든 `refund` 본문의 옛 환불 문장을 새 문장으로 바꾼다(아래 6절 탐침과 같은 한 군데) |

## 1. 가정·전제

- 바뀔 값은 `context/TASK-12.md` 1절 표가 정본이다. 인수 시험 상수 `integration_test/acceptance/global-launch/support/keys.ts` 의 `SPEC_EN.legal.refundSameCurrency` 가 같은 문장인 것을 확인했다.
- context 1절이 적은 「지금 Source 값」(달러 한 문장)과 실제 base 값(d121dc11 이 바꾼 원화 문장)이 다르다. 어느 쪽이든 바꿀 줄은 같은 한 줄이라 결과에 영향이 없다.

## 2. 영향 파일

| 파일 | 변경 |
|---|---|
| `apps/web/i18n/legal/global-en-clauses.json` | `refundSameCurrency` 값 한 줄 |

## 3. Commit 로드맵

- batch 1: JSON 한 줄 교체 + 이 구현 문서. 커밋 하나.

## 4. 검증 매핑

| V | 방법 |
|---|---|
| V1 | `corepack pnpm test integration_test/acceptance/global-launch/legal-en.test.ts` 3건 통과 |
| V2 | JSON 에 새 문장의 "If your card company converted the charge into another currency" 가 한 줄, `git diff origin/epic/global-launch -- apps/web/i18n/legal` 이 `refundSameCurrency` 한 줄만 |
| V3 | `gate_verify.sh` green, 인수 시험 전체를 base 와 testcase 이름으로 대조 |

## 5. 리스크·트레이드오프

- 앞 에픽 골든 하나가 옛 문장을 담고 있어 V3 의 「base 에 통과하던 테스트가 하나도 실패하지 않는다」를 이 가지만으로는 채우지 못한다. 시험 수정 task 가 골든을 고쳐 이 가지에 머지하면 채워진다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · integration legal-en.test.ts 3건 통과(027·028·029). base 에서는 029 가 실패했다<br>V2 충족 · JSON 에서 새 문장 한 줄, diff 는 `refundSameCurrency` 한 줄<br>V3 게이트 충족 · gate_verify.sh GATE_VERIFY_RESULT=green checks=5<br>V3 인수 시험 미충족 · base(1c039500) 실패 16건. 이 가지에서는 legal-en·golden-unchanged 두 파일을 직접 돌려 029 가 풀리고 TC-epic-20261102-018 의 "로케일 ko·en 마다 이용약관과 환불 정책 본문이 골든과 글자 그대로 같다" 가 새로 실패한다. 나머지 15건(007 여섯·052 둘·053 넷·054 둘·epic-20261102-040 하나)은 base 와 이름이 같다<br>결정 기록: TC-epic-20261102-018 은 이 task 가 의도해 바꾼 문장의 옛 기대값을 골든(`test/acceptance/epic-20261102/__golden__/legal-pages.en.json` 의 `refund`)에 담고 있다. 계획 원문은 화면 명세 UX-global-launch-05 3절(`context/TASK-12.md` 1절)이다. 탐침으로 골든의 그 문장 한 군데만 새 문장으로 바꾸고 인수 시험 전체를 돌리자 실패가 base 의 16건에서 029 를 뺀 15건이 됐고 018 은 통과했다. 탐침은 되돌렸다 | skip: 데이터 한 줄 교체라 심볼 관계가 바뀌지 않는다 | 안 돌림: 문구 값 교체다. base 에서 029 가 빨갛고 바꾼 뒤 초록인 것이 정방향 증거다 | 테스트: 새로 쓴 테스트 없음. 기존 integration_test/acceptance/global-launch/legal-en.test.ts 로 확인 |

- 결정 기록 (2026-11-06, 하네스): `test/acceptance/epic-20261102/__golden__/legal-pages.en.json` 은 낡았거나 테스트 계획과 달라 이 task 구현 위에서 red 였다. 엔지니어 쓰기 범위 밖이라 이 PR 에서 바꾸지 않았고 QA 시험 수정 task TASK-17(PR #416)가 테스트 계획대로 고쳐 에픽 브랜치에 머지했다. 이 브랜치에 에픽 브랜치를 합쳤고 V 판정은 합친 코드에서 다시 돈 검증 결과를 따른다 <!-- test-fix: TASK-17 -->

## N. Notes

- 이 task 가 `apps/web/i18n` 을 바꾸므로 모델 검수·공통 영어 약관 운영자 확인은 이 task 머지 뒤 커밋을 본다(task N절).
