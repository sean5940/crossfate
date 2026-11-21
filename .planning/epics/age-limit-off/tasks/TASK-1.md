<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: done
epic-key: age-limit-off
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-age-limit-off-001, REQ-age-limit-off-002, REQ-age-limit-off-003, REQ-age-limit-off-005, UX-age-limit-off-01]
tested-by: [TC-age-limit-off-001, TC-age-limit-off-002, TC-age-limit-off-003, TC-age-limit-off-005]
decided-by: [ADR-0036, UXDR-0029]
input-docs:
  - .planning/epics/age-limit-off/brief.md
  - .planning/epics/age-limit-off/context/TASK-1.md
  - .planning/epics/age-limit-off/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-age-limit-off-TASK-1-038b02a1a533
---

# TASK-1: 생년월일을 받는 세 서버 경로가 언어판별 런타임 스위치(`AGE_GATE_KO`·`AGE_GATE_EN`, 기본 ko 없음·en 13)를 읽는 `checkBirthAge` 하나로 거절을 가르게 하고, 거절 안내·폼·연기 시험·GA4 나이 키 금지 시험을 맞춘다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-age-limit-off-001(한국어판 제한 해제), 002(영어판 만 13세 미만 거절), 003(언어판별 되돌리기 스위치), 005(GA4 나이 신호 없음). 화면 UX-age-limit-off-01.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 한국어판에서 어느 나이의 생년월일로든 개인 결과·궁합·그룹 참여를 만든다. 영어판은 만 13세 미만이면 13 을 밝힌 안내를 본다. 운영자는 Worker 시크릿 `AGE_GATE_KO`·`AGE_GATE_EN` 값만 바꿔 다시 빌드 없이 언어판별 기준 나이를 바꾸고, 둘을 `14` 로 두면 이 에픽 전 동작·문구로 돌아간다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/age-gate/`(TASK-0a 스텁을 채운다): `age.ts` 의 `birthDateInputBounds`, `age-gate-config.ts` 의 `parseMinAge`·`ageGateConfigFrom`·`minAgeFor`, `age-gate-source.ts` 의 `getAgeGateConfig`(요청마다 `process.env`, 틀린 값마다 `console.error('age_gate_invalid <이름>')`), `check.ts` 의 `checkBirthAge`, `notice.ts` 의 `underAgeNoticeText`. `age.ts` 의 `ageOnKst`·`isUnderMinAge` 와 상수는 TASK-0a 값 그대로 쓴다.
  - 거절 지점(`AGE_GATE_CHECKPOINTS`): `apps/web/lib/birth-submit.ts` 의 `readForm`(개인·궁합)과 `apps/web/server/groups/result-creator.ts` 의 `parseJoinInput`(그룹)이 `checkBirthAge({ birthDate, locale, at: 서버 시각 })` 만 부른다. 거절이면 지금과 같은 꼴(개인·궁합은 `errors.underAge` 자리의 안내 글과 `errorField: 'date'`, 그룹은 `invalid_input`)이다. 안내 글은 `underAgeNoticeText(minAge, 그 언어판 메시지)` 다.
  - `apps/web/lib/parse.ts`: `MIN_AGE` 와 숫자 14 비교를 지우고 `checkAge(date, today)` 는 export 를 남겨 `isUnderMinAge(date, LEGACY_MIN_AGE, today)` 로 판정한다(`context/TASK-1.md` 2절 「옛 checkAge」). 서버 경로는 이 함수를 부르지 않는다.
  - `apps/web/i18n/ko/ui.json`·`apps/web/i18n/en/ui.json` 에 `errors.underAgeMin`(ADR-0036 6절 글자). 기존 `underAge` 는 지우지 않는다. 메시지 타입이 모든 언어판에 같은 키를 요구하면 다른 일곱 언어판에도 키를 두되 그 판은 `LEGACY_MIN_AGE` 라 화면에 나오지 않는다(PR 본문에 적는다).
  - 폼과 페이지: `apps/web/components/BirthForm.tsx`, `apps/web/components/fortune-calendar/JoinForm.tsx`, `apps/web/app/[locale]/birth/page.tsx`, `apps/web/app/[locale]/invite/[id]/page.tsx`, 그룹 참여 페이지. 폼이 `minAge: number | null` 을 받고 페이지(서버 컴포넌트)가 `minAgeFor(locale, getAgeGateConfig())` 를 넘긴다. 정적 렌더인 페이지는 요청 때 렌더로 바꾼다. 나이 거절일 때만 오류 요소가 `ux.age_limit_off.01.under_age_notice` 와 `role="alert"` 를 가진다(`context/TASK-1.md` 2절 「안내 요소 Key 고르기」).
  - 한국어판 입력·결과 화면 안내 글의 만 14세 미만·법정대리인 동의 문장 삭제(ADR-0036 2.3 끝 줄. `impl/TASK-0a.md` 에 그런 문장이 없다고 적혔으면 할 일 없음).
  - 연기 시험: `scripts/smoke.mjs`(한국어 거절 단계를 영어판 13번째 생일 하루 전 단계로, 인자 `--age-gate-en <off|N>`)와 인자 해석 `scripts/smoke-lib.mjs`, 그 단위 시험 `scripts/smoke-lib.test.mjs` 에 새 인자 단언을 더한다(기존 단언은 그대로).
  - GA4: `apps/web/lib/analytics/age-signal.ts` 의 `ageSignalParamKeys` 와 `apps/web/lib/analytics/__tests__/age-signal.test.ts`(`analytics params carry no age key`). 이벤트·매개변수는 더하지 않는다. `impl/TASK-0a.md` 가 제출 뒤 이동 주소 경로 조각에 생년월일이 든다고 적었으면 그 이동을 결과 아이디 주소로 바꾼다.
  - 단위 시험: `apps/web/server/age-gate/__tests__/age-gate.test.ts` 에 ADR-0036 6절 이름 넷(`age gate config parse`·`age gate invalid falls back to 14`·`under age notice keeps legacy text at 14`·`birth date bounds max today when off`)을 더한다.
- 명시적 제외 (non-goals): 약관·처리방침·결제 화면·판정 집계(TASK-2). 인수 시험 경로와 골든(TASK-0d, QA 소유). `wrangler.jsonc` 의 `vars`(운영 값은 시크릿, ADR-0036 2.2). 그룹 참여 폼에 나이 안내를 새로 보이기(`context/TASK-1.md` 2절 「그룹 참여」). `ANALYTICS_EVENT_PARAMS`·이벤트 정의. `ultra.config.json`·CI workflow.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 미래 날짜·잘못된 날짜 검증, 결과 저장 칸과 결과 주소, 궁합 초대 폼의 `ux.global_launch.03.partner_error`(나이 밖 오류), `apps/web/lib/__tests__/parse.test.ts`·`birth-submit.test.ts`·`server/groups/__tests__/result-creator.test.ts` 의 단언, epic-20261104 `form-errors.json` 골든, 앞 에픽 GA4 시험, 연기 시험의 다른 단계.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: `impl/TASK-0a.md` 의 확인 기록((가) 거절 지점, (다) 날짜 칸 범위, (라) 오류 요소, (마) 연기 시험, (바) 앞 거절 시험, 폼 페이지 렌더 방식, 제출 뒤 이동 주소). 이 task 는 TASK-2 와 나란히 돌고 파일이 겹치지 않는다(INDEX 3절).

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/age-limit-off integration_test/acceptance/age-limit-off -t "TC-age-limit-off-00[1235]"` 에서 TC-age-limit-off-001·002·003·005 가 통과하고 건너뜀이 0 이다(integration 001, widget 002·005, golden 003).
- [ ] V2: `corepack pnpm test apps/web/server/age-gate apps/web/lib` 에서 `age-gate.test.ts` 의 ADR-0036 6절 이름 여섯과 `age-signal.test.ts` 의 `analytics params carry no age key` 가 통과하고 건너뜀이 0 이다. `git diff --stat epic/age-limit-off -- apps/web/lib/__tests__/parse.test.ts apps/web/lib/__tests__/birth-submit.test.ts apps/web/server/groups/__tests__` 출력이 비어 있다(앞 거절 시험 단언 무변경, ADR-0036 2.4).
- [ ] V3: `git grep -n "checkAge(" -- apps/web/lib/birth-submit.ts apps/web/server/groups` 출력이 비어 있고 `git grep -n "MIN_AGE = 14" -- apps/web` 출력이 비어 있다(거절 지점이 `checkBirthAge` 만 부른다). PR 본문에 `AGE_GATE_CHECKPOINTS` 의 경로마다 `checkBirthAge` 를 부르는 줄을 한 줄씩 적는다.
- [ ] V4: `node --check scripts/smoke.mjs` 가 0 으로 끝나고 `corepack pnpm test scripts` 가 통과한다. `git diff epic/age-limit-off -- scripts/smoke-lib.test.mjs` 에 지운 줄(`-` 로 시작하는 단언 줄)이 0 이다. dev 서버를 띄운 연기 시험 실행은 사람 몫이라 PR 본문에 「smoke 실행은 사람 몫」 을 적는다.
- [ ] V5: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). `corepack pnpm test test/acceptance integration_test/acceptance` 에서 `age-limit-off` 디렉토리 밖 실패 시험 목록이 이 task 를 시작한 epic root 에서 돌린 목록과 같다(새 실패 0). PR 본문에 두 목록의 수를 적는다.

## N. Notes

- stack_references: `~/.ai-config/references/ui-quality.md`
- 화면 변화는 거절 안내 요소의 Key·역할과 영어 안내 글뿐이다(UXDR-0029). 새 띠 칸·배지·아이콘을 두지 않는다. 오류 꼴은 `brief.md` 4.1절(split 테두리, 경고 아이콘은 이미 있으면 그대로)이고 지금 오류 요소의 자리·클래스를 바꾸지 않는다.
- TC-003 (3) 은 같은 프로세스에서 `vi.stubEnv` 만으로 동작이 바뀌는지 본다. `getAgeGateConfig` 가 모듈을 불러올 때 한 번만 읽거나 값을 캐시하면 실패한다.
- 남은 위험:
  - 그룹 참여 폼은 나이 거절에 서버 오류 문구를 보인다(이 에픽 전 그대로). 스위치를 숫자로 둔 판에서 그룹 참여 거절의 안내가 나이를 말하지 않는다. AC 밖이라 PR 본문에 적고 끝난다.
  - 폼 페이지를 요청 때 렌더로 바꾸면 그 페이지 응답이 조금 느려진다(ADR-0036 3절 Negative).
