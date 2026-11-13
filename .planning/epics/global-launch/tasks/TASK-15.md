<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-06
last-reviewed: 2026-11-06
status: todo
epic-key: global-launch
task-id: TASK-15
deps: [TASK-0m, TASK-0e, TASK-5, TASK-11]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-global-launch-004, NFR-global-launch-02]
tested-by: [TC-global-launch-007, TC-global-launch-054]
decided-by: [ADR-0013, ADR-0015]
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/context/TASK-15.md
related:
  - .planning/epics/global-launch/tasks/TASK-12.md
supersedes: null
superseded-by: null
---

# TASK-15: 배포 체크리스트와 준비 판정을 엑심베이 결제 열기 기준으로 바꾸고 90일 셈을 그 시각의 KST 날짜부터의 구간으로 센다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0015 2절 배포 순서 0~6·90일 지표·롤백과 6절 체크리스트, ADR-0013 2절 세기의 KST 구간(원문 사본 `context/TASK-15.md`). REQ-global-launch-004(AC-global-launch-006), NFR-global-launch-02(AC-global-launch-025).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자가 체크리스트를 위에서 아래로 따라 판매 스위치를 켠 배포 전에 일곱 문턱을 확인하고, 그 배포 시각을 「엑심베이 결제 열기」 칸에 적으며, 90일째 날이 끝난 뒤 `count-purchases-by-channel --channel eximbay --first-day <그 날짜> --days 90` 으로 센다. 검증 배포 행에는 TC 마다 맞는 서명 근거(TC-012 는 포트원 콘솔 통화·금액 포함)를 적는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/scripts/lib/launch-checklist.ts`: `GlobalLaunchChecklistItem`·`GLOBAL_LAUNCH_CHECKLIST_ITEMS` 를 ADR-0015 6절 열 항목 순서로, `EXIMBAY_OPEN_PREREQUISITES` 일곱, `checkLaunchReadiness(items, eximbayOpenedAt)`, `eximbayOpenedAtOf`, `ninetyDayWindowOf`(KST +09:00 고정, 실행기 시간대를 읽지 않음). `parseLaunchChecklist` 는 지난 판 행 이름 `스위치 끈 코드 배포` 를 `판매 스위치 끈 코드 배포` 로 읽는다.
  - `apps/web/server/purchases/count-by-channel.ts`: `countConfirmedByChannel(db, channel, window?)` 가 SQL 한 문장으로 읽은 뒤 `paid_at` 을 `parseIsoWithOffset` 로 바꿔 `[firstDay 00:00 KST, firstDay + days 일 00:00 KST)` 안의 행만 남기고 `count`·`refunded` 도 남긴 행으로 센다. `purchases[].paidAt` 은 저장된 문자열 그대로.
  - 운영 스크립트 `count-purchases-by-channel`(TASK-5 가 둔 자리): `--first-day <YYYY-MM-DD> --days <N>` 를 받아 window 로 넘기고 행마다 `<id> <currency> <amountMajor> <paidAt>` 을 낸다. 둘 중 하나만 주면 사용법 오류로 끝난다.
  - `.planning/epics/global-launch/deploy-checklist.md`: ADR-0015 6절 열 항목 표와 2절 순서 0~6·90일·롤백으로 다시 쓴다. `영어판 켜기 배포` 행에 base 에 있는 2026-11-01 기록(ADR-0022)이 있으면 글자 그대로 옮긴다. `검증 배포 확인` 행 근거 칸의 TC 서명 자리는 TC-012(해외 카드·테스트 카드 결제·결제창 금액 US$1.99·포트원 콘솔에 잡힌 통화와 금액), TC-039(US en·ko 손님 취소·결제 실패 뒤 실패 안내와 다시 결제), TC-043(`--eu-uk` 끝 두 줄과 종료 코드), TC-051(XX·T1)이다. 통화가 USD 가 아니면 ADR-0013 N절 상류 확인 요청으로 돌린다는 한 줄을 순서 3 에 둔다. TC-008 서명은 `엑심베이 결제 열기` 행, TC-044 는 `90일 해외 결제 건수` 행이다. 2 의 코드 배포 전 확인에 운영 빌드·Worker 의 `ENABLED_LOCALES=ko,en` 과 `GLOBAL_SALES` 없음을, 6 의 배포 전 확인에 빌드와 Worker 의 `GLOBAL_SALES=on` 이 같은지를 둔다. 모델 검수 대상 7절의 `global-en-clauses.json` 줄에 결제 통화 문장이 바뀌어 검수는 TASK-12 머지 뒤 커밋에서 한다고 덧붙인다. 근거 칸에 `|` 를 쓰지 않는다.
  - 깨지는 `apps/web/**/__tests__/`·`apps/web/scripts/lib/launch-checklist.test.ts` 단위 시험을 새 항목으로 고친다(실제 파일을 읽어 열 항목 순서를 보고, `영어판 켜기 배포` 밖은 미확인·시각 null 인지 본다).
- 명시적 제외 (non-goals): `scripts/smoke.mjs`(6절 인자 꼴은 바뀌지 않았다), 체크리스트의 상태·확인 시각 값 채우기(운영자 몫), 환불 판정, 인수 테스트, 스위치 판정(TASK-13·14).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TC-global-launch-018(창 없는 셈), 환불 스크립트, `parseIsoWithOffset` 를 쓰는 다른 시각 비교.

## 3. 의존성

- 선행 task: TASK-0m(머지 게이트), TASK-0e(TC-global-launch-007·054 를 고치거나 쓴 QA task), TASK-5(세기 스크립트), TASK-11(체크리스트와 `launch-checklist.ts`)
- 외부 자원·결정: 없음. 체크리스트를 따르는 배포 여섯 단계는 사람 몫이다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/global-launch` 에서 TC-global-launch-007·054 의 테스트가 모두 통과하고 TC-global-launch-018 도 통과한다.
- [ ] V2 [static]: `corepack pnpm test apps/web/scripts/lib/launch-checklist.test.ts` 가 통과하고, 실제 `deploy-checklist.md` 에 `parseLaunchChecklist` 를 돌린 열 항목 이름이 ADR-0015 6절 순서와 같다(그 시험이 본다). `rg -n "포트원 콘솔" .planning/epics/global-launch/deploy-checklist.md` 가 `검증 배포 확인` 행을 내고 그 행의 TC-012·039·043·051 서명 자리가 2절과 맞는다(PR 본문에 행 앞뒤를 적는다).
- [ ] V3 [unit]: 세기 스크립트의 인자 해석 단위 시험이 `--first-day 2026-11-20 --days 90` 을 `{ firstDay: '2026-11-20', days: 90 }` 로 읽고 `--first-day` 만 준 경우 사용법 오류로 끝나는지 보고 통과한다(`corepack pnpm test --exclude '**/acceptance/**'` 에서 돈다).
- [ ] V4 [static]: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이고, CIC-0002 명령(`corepack pnpm test test/acceptance integration_test/acceptance`)에서 base 에 통과하던 테스트가 하나도 실패하지 않는다.

## N. Notes

- ADR-0015 2·6절과 ADR-0013 2·6절의 세기 줄이 정본이다. 사본은 `context/TASK-15.md`.
- device_manual TC 여섯(008·012·039·043·044·051)은 이 task 가 서명 자리를 체크리스트에 마련하고 서명은 사람이 한다. 008·044 는 `phase: post_deploy` 라 S5 가 배포 뒤로 넘긴다.
- 체크리스트 고침과 코드 고침을 한 task 에 둔 까닭: `launch-checklist.test.ts` 가 실제 파일을 읽어 항목을 본다. 둘을 나누면 어느 한쪽 PR 의 CIC-0001 이 red 다.
