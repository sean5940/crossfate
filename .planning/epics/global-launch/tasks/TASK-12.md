<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-06
status: todo
epic-key: global-launch
task-id: TASK-12
deps: [TASK-0m, TASK-0e, TASK-8]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-global-launch-017, UX-global-launch-05]
tested-by: [TC-global-launch-029]
decided-by: [ADR-0014, UXDR-0013]
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/context/TASK-12.md
related:
  - .planning/epics/global-launch/tasks/TASK-0e.md
  - .planning/epics/global-launch/tasks/TASK-15.md
supersedes: null
superseded-by: null
---

# TASK-12: 공통 영어 환불 정책의 결제 통화 그대로 환불 문장을 새 화면 명세 값으로 바꾼다

## 1. 목적

- 연결되는 brief 능력 (Capability): S3 재실행(2026-11-05)이 바꾼 UX-global-launch-05 3절의 결제 통화 그대로 환불 문장(ADR-0014 N절, 원문 사본 `context/TASK-12.md` 1~3절). REQ-global-launch-017, UX-global-launch-05.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: `/en/legal/<환불 정책 slug>` 의 `refund_same_currency` 글이 달러 결제·원화 결제·카드사 환율 문장을 담은 새 문장이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `apps/web/i18n/legal/global-en-clauses.json` 의 `refundSameCurrency` 를 `context/TASK-12.md` 1절 표의 문장으로 글자 그대로 바꾼다. `COMMON_ENGLISH_LEGAL_MESSAGES` 는 이 JSON 을 import 하므로 따로 고치지 않는다(TASK-8 구현 문서 A6). 다르게 되어 있으면 두 곳을 같은 값으로 맞춘다.
- 명시적 제외 (non-goals): 인수 테스트(TASK-0e 몫), `GLOBAL.en.json`·`KR.ko.json`·다른 약관 판, 환불 판정·통화 처리 코드, `deploy-checklist.md`(모델 검수 대상 줄은 TASK-15).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TC-global-launch-027·028(같은 인수 시험 파일), `apps/web/lib/__tests__/commonEnglishLegalParts.test.ts`·`legalEditions.test.ts`·`legalPageGlobalEn.test.ts`.

## 3. 의존성

- 선행 task: TASK-0m(머지 게이트), TASK-0e(TC-global-launch-029 기대값을 새 문장으로 바꾸는 QA task. TASK-0m 이 첫 웨이브 done 으로 남아 있어도 TASK-0e 머지 전에 이 task 가 ready 가 되지 않게 직접 선행으로 둔다), TASK-8(`global-en-clauses.json` 을 만든 task)
- 외부 자원·결정: ADR-0013 N절 상류 확인 요청(엑심베이 결제의 청구·조회 통화)의 답이 원화면 PRD CR 뒤 이 문장도 다시 바뀐다. 답 전에는 화면 명세 값 그대로다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/global-launch/legal-en.test.ts` 가 TC-global-launch-027·028·029 의 테스트를 모두 통과한다(`global-en-clauses.json` 과 `COMMON_ENGLISH_LEGAL_MESSAGES` 의 엄격한 같음, 렌더한 `refund_same_currency` 글이 새 문장, 문서 순서, 한글 0).
- [ ] V2 [static]: `rg -n -F "If your card company converted the charge into another currency" apps/web/i18n/legal/global-en-clauses.json` 가 한 줄을 내고, `git diff origin/epic/global-launch...HEAD -- apps/web/i18n/legal` 이 `global-en-clauses.json` 의 `refundSameCurrency` 한 줄 말고 바뀐 줄을 내지 않는다.
- [ ] V3 [static]: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이고, CIC-0002 명령(`corepack pnpm test test/acceptance integration_test/acceptance`)에서 base 에 통과하던 테스트가 하나도 실패하지 않는다.

## N. Notes

- 2026-11-05 첫 판은 체크리스트 검증 배포 행 고침도 맡았다. 2026-11-06 재계획에서 체크리스트를 ADR-0015 새 판으로 다시 쓰는 TASK-15 로 옮겼다. 첫 판은 승인되지 않았다.
- 이 task 가 `apps/web/i18n` 을 바꾸므로 모델 검수·공통 영어 약관 운영자 확인은 이 task 머지 뒤 커밋을 본다. 그보다 앞선 커밋으로 검수하면 TC-global-launch-008 의 `git diff --quiet` 가 0 이 아니다(ADR-0015 3절 리스크).
