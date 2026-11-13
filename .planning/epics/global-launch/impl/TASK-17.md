<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-06
last-reviewed: 2026-11-06
status: draft
epic-key: global-launch
task-id: TASK-17
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/context/TASK-12.md
  - .planning/epics/global-launch/tasks/TASK-12.md
related:
  - .planning/epics/global-launch/impl/TASK-12.md
supersedes: null
superseded-by: null
---

# Impl: TASK-17 앞 에픽 en 환불 정책 골든의 결제 통화 그대로 환불 문장을 새 화면 명세 문장으로 고친다

## 판정 요약

- 만드는 것: `test/acceptance/epic-20261102/__golden__/legal-pages.en.json` 의 `refund` 본문에서 결제 통화 그대로 환불 문장 하나를 화면 명세 UX-global-launch-05 3절 문장으로 바꾼다. 그 밖의 본문 글자는 그대로다.
- 지금 판정할 것:
  - 이 골든은 원천 커밋(`4acae5c3`) 렌더를 뽑은 것이고 추출기(`golden-write.ts`)는 앱 코드가 원천 커밋과 다르면 쓰기를 거절한다. 그래서 이 가지에서는 다시 뽑을 수 없어 그 문장 하나만 손으로 바꿨다. `source_commit` 은 계획 원문(골든 머리는 epic root 가 갈라진 main 커밋)과 시험 단언대로 두고 `extracted_by` 끝에 손으로 바꾼 한 군데를 적었다. 원천 커밋에서 다시 뽑으면 옛 문장으로 돌아가니 그때 다시 바꿔야 한다.
- 남은 위험: ADR-0013 N절 상류 확인 결과로 이 문장이 또 바뀌면 이 골든도 같이 고쳐야 한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- 새 문장의 정본은 에픽 `brief.md` 560행(UX-global-launch-05 3절 표 「결제 통화 그대로 환불 문장」)과 `context/TASK-12.md` 11행이다. 두 줄은 글자가 같다.
- 원 task 명세(`tasks/TASK-12.md` 36·48행)도 `refundSameCurrency` 를 그 문장으로 바꾼다고 적는다. 계획 원문과 원 task 명세가 같은 새 동작을 말하므로 시험 기대값을 고친다.
- TC-epic-20261102-018 계획 원문(`epic-20261102/context/TASK-0b.md` 186~191행): "로케일마다 두 약관 페이지 본문 텍스트가 골든과 글자 그대로 같다. 골든 머리의 `source_commit` 이 이 에픽 epic root 가 갈라진 main 커밋이다." 시험 파일은 고치지 않고 골든 값만 바꾸므로 두 관측 모두 그대로 지킨다.

## 2. 영향 파일

| 파일 | 변경 |
|---|---|
| `test/acceptance/epic-20261102/__golden__/legal-pages.en.json` | `refund` 본문의 환불 문장 하나, `extracted_by` 끝 한 문장 |

## 3. Commit 로드맵

- batch 1: 골든 수정 + 이 구현 문서. 커밋 하나.

## 4. 검증 매핑

| V | 방법 |
|---|---|
| V1 | 바꾼 줄과 계획 원문 줄 대조(1절·6절) |
| V2 | `gate_verify.sh --only test/acceptance/epic-20261102/golden-unchanged.test.tsx` green, 전체 게이트 green |
| V3 | `git diff --stat origin/feat/global-launch-TASK-12` 가 골든과 이 문서 둘만 |

## 5. 리스크·트레이드오프

- 손으로 바꾼 골든은 "원천 커밋 렌더 그대로" 라는 성질을 문장 하나만큼 잃는다. 그 사실을 골든 머리 `extracted_by` 에 남겨 다음에 다시 뽑는 사람이 알게 했다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · 바꾼 줄: `refund` 의 "Refunds are made in the currency and amount you paid. If you paid in US dollars, you get back the same US dollar amount you paid. If you paid in Korean won, you get back the same Korean won amount. If your card company converted the charge into another currency, the refund on your statement can differ slightly because of the exchange rate." 따른 계획 원문: `brief.md` 560행 UX-global-launch-05 3절 「결제 통화 그대로 환불 문장」(같은 글이 `context/TASK-12.md` 11행). 시험 단언 원문: `epic-20261102/context/TASK-0b.md` 191행<br>V2 충족 · `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/global-launch-TASK-12 --only test/acceptance/epic-20261102/golden-unchanged.test.tsx` → `GATE_PARTIAL_RESULT=green checks=1 sha=53eedd71`(6건 통과). 전체 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=53eedd71`. 골든은 추출기가 원천 커밋 밖에서 쓰기를 거절해 다시 뽑지 못했고 한 문장만 손으로 바꿨다<br>V3 충족 · 변경 파일은 골든과 이 문서 둘 | skip: 시험 데이터 한 줄이라 심볼 관계가 바뀌지 않는다 | 확인함: 골든에 옛 문장을 임시로 다시 넣으면 같은 래퍼가 `GATE_PARTIAL_RESULT=red` 를 내고 실패는 TC-epic-20261102-018 "로케일 ko·en 마다 이용약관과 환불 정책 본문이 골든과 글자 그대로 같다" 1건, 차이는 그 환불 문장뿐이다. 새 문장으로 되돌렸다 | 테스트: 새로 쓴 테스트 없음. 기존 test/acceptance/epic-20261102/golden-unchanged.test.tsx 로 확인 |
