<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-06
status: todo
epic-key: global-launch
task-id: TASK-0e
deps: [TASK-0f]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-global-launch-007, TC-global-launch-029, TC-global-launch-052, TC-global-launch-053, TC-global-launch-054]
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/context/TASK-0e.md
related:
  - .planning/epics/global-launch/tasks/TASK-0f.md
  - .planning/epics/global-launch/tasks/TASK-12.md
  - .planning/epics/global-launch/tasks/TASK-13.md
  - .planning/epics/global-launch/tasks/TASK-14.md
  - .planning/epics/global-launch/tasks/TASK-15.md
supersedes: null
superseded-by: null
---

# TASK-0e: 인수 테스트를 2026-11-05·11-06 S3 재실행 판 테스트 계획에 맞추고 새 TC 셋(052·053·054)을 쓴다

## 1. 목적

- 연결되는 brief 능력 (Capability): 테스트 계획 S3 재실행 판(git_blob `9f5bd88`)이 바꾸거나 더한 TC(원문 사본 `context/TASK-0e.md`). 판매 스위치를 끈 지금 운영 판(TC-052), 스위치 조합(TC-053), 90일 구간(TC-054), 엑심베이 결제 열기 기준 체크리스트(TC-007), 새 결제 통화 그대로 환불 문장(TC-029), 시험 진입점 칸 `salesOpen`.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: TC-global-launch-007·029·052·053·054 가 TASK-0f 스텁과 지금 Source 위에서 컴파일되고 assertion 으로 red 다. 이름만 바뀐 TC 와 관측을 보강한 TC 는 green 그대로다. 뒤 구현 task(12·13·14·15)가 각자 맡은 TC 를 하나씩 green 으로 만든다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 모두 `integration_test/acceptance/global-launch/`·`test/acceptance/global-launch/` 아래다.
  - TC-global-launch-007: 테스트 계획 원문대로 다시 쓴다(열 항목, `EXIMBAY_OPEN_PREREQUISITES` 일곱, 픽스처 (a)~(f), `eximbayOpenedAtOf`). 각 `it` 의 첫 단언은 `GLOBAL_LAUNCH_CHECKLIST_ITEMS`·`EXIMBAY_OPEN_PREREQUISITES` 값 대조로 둔다. 그래야 스텁 위에서 `parseLaunchChecklist` 의 예외가 아니라 assertion 으로 red 다.
  - TC-global-launch-029: `support/keys.ts` 의 `SPEC_EN.legal.refundSameCurrency` 를 `context/TASK-0e.md` 2절 새 문장으로 글자 그대로 바꾼다. `expectLegalSpecMatches`(afterEach 머리 단언)는 `refundSameCurrency` 를 뺀 칸만 견주고, TC-029 본문에 `COMMON_ENGLISH_LEGAL_MESSAGES.refundSameCurrency` 와 `SPEC_EN.legal.refundSameCurrency` 가 같다는 단언을 더한다(같은 파일 TC-027·028 이 이 값에 묶이지 않게, `plan-qa-07`).
  - 새 TC 셋: TC-global-launch-052(판매 스위치 끈 판), 053(스위치 조합과 `assertGlobalLaunchConfig`, env 객체를 인자로 넘기고 `process.env` 를 바꾸지 않는다), 054(90일 구간, `sqliteD1()` 에 이관 적용, `TZ=UTC`). 새 파일 이름은 자유이고 테스트 이름 앞머리에 TC-ID 를 둔다.
  - 이름 바꾸기: 시험 진입점·`startCheckoutForTest`·`saleContextFor` 에 넘기던 `globalLaunch` 칸을 `salesOpen` 으로(TC-009·015·032·033·040 등 원문이 `salesOpen` 을 쓰는 곳). 한국어 대조값은 `salesOpen: false`·`ko` 이고 그 머리 단언(국내·KRW·`domesticPriceKrw`)을 테스트 계획 1절대로 둔다. `entryResponseForTest` 의 `globalLaunch` 는 그대로 둔다.
  - 관측 보강(새 단언이 지금 동작으로 green 이어야 하는 것): TC-026 의 영어판 스위치 끈 `/ko` 요청, TC-035 의 `entryRedirectLocation` null 둘과 스위치 끔 대조, TC-041 의 `pickEntryLocale`·`entryRedirectLocation` 다섯 값.
  - 지원 모듈: 파일 머리 단언 `isLocaleEnabled('en')` 을 걷는다(테스트 계획 N절 2026-11-06 줄). 영어를 켜는 지원 도우미(`support/switch.ts` 의 mock, `env.test` 의 stub)는 `ENABLED_LOCALES: 'ko,en'` 과 `GLOBAL_LAUNCH: 'on'` 을 함께 둔다. TASK-13 뒤 en 은 `ENABLED_LOCALES` 로만 켜지므로 `GLOBAL_LAUNCH` 하나에 기대면 TC-016·017 등이 TASK-13 에서 깨진다(`plan-qa-10`).
- 명시적 제외 (non-goals): `apps/web/**`(시험 진입점 이름 바꾸기는 TASK-0f, 진짜 판정은 TASK-13·14·15), open-to-unlock 인수 테스트, 다른 TC 의 기대값, device_manual TC.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 위 다섯 밖의 global-launch TC 전부와 `env:` 테스트, 앞 에픽 인수 테스트.

## 3. 의존성

- 선행 task: TASK-0f(새 심볼 스텁과 `salesOpen` 칸. 없으면 새 TC 가 `undefined` 호출 예외로 red 다)
- 외부 자원·결정: 없음. 진입 웨이브 task 라 TASK-0m 이 이 task 의 머지를 기다린다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/global-launch` 에서 TC-global-launch-007·029·052·053·054 의 테스트가 모두 assertion 실패이고 예외(`TypeError`·`ReferenceError`·파싱 예외)·skip 이 없다. 결과 표(TC 별 테스트 수와 실패 사유 첫 줄)를 PR 본문에 적는다.
- [ ] V2 [integration·widget]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 base 와 이 PR 에서 돌린 결과 표가 PR 본문에 있고, 위 다섯 TC 밖에서 base 에 통과하던 테스트가 하나도 실패하지 않는다. TC-026·035·041 의 보강한 테스트가 이 PR 에서 통과한다.
- [ ] V3 [static]: `rg -n "globalLaunch" integration_test/acceptance/global-launch test/acceptance/global-launch` 가 내는 줄이 모두 `entryResponseForTest`·`entryRedirectLocation` 호출이나 그 입력 객체다. `rg -n -F "If you paid in Korean won, you get back the same Korean won amount." integration_test/acceptance/global-launch/support/keys.ts` 가 한 줄을 낸다.
- [ ] V4 [static]: `git diff --name-only origin/epic/global-launch...HEAD` 가 `integration_test/acceptance/global-launch/`·`test/acceptance/global-launch/` 아래 파일과 이 task 의 구현 문서 `.planning/epics/global-launch/impl/TASK-0e.md` 밖을 내지 않는다.

## N. Notes

- 작성 task 의 red-first 는 `authors` 다섯 TC 에 건다. 테스트 계획에 `baseline: green` 이 없다. 029 는 base 에서 green 이던 테스트가 이 PR 에서 assertion 실패로 바뀌는 「관측이 바뀐 테스트」 다(pipeline.md S4b task 검증).
- TC-026·035·041 을 `authors` 에 넣지 않은 까닭: 보강한 단언이 ADR-0022 구현(main `f8a2b4f`, TASK-0f V1 이 base 에 있는지 본다)으로 이미 green 이라 red-first 대상이 아니다. 그 TC 는 TASK-13 V 가 회귀로 본다. base 에서 보강 단언이 red 면(ko 를 `/ko` 로 보내는 옛 코드) 이 task 를 멈추고 사유에 그 TC 를 적는다.
- TC 별 대응 구현 task: 007·054 는 TASK-15, 029 는 TASK-12, 052 는 TASK-14, 053 은 TASK-13.
- 2026-11-05 첫 판(환불 문장 기대값만)을 2026-11-06 재계획에서 넓혔다. 첫 판은 승인되지 않았다.
