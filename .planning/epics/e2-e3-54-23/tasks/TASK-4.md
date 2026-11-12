<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-05
status: done
epic-key: e2-e3-54-23
task-id: TASK-4
deps: [TASK-0m, TASK-1, TASK-3]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-e2-e3-54-23-006, REQ-e2-e3-54-23-007, REQ-e2-e3-54-23-008]
tested-by: [TC-e2-e3-54-23-008, TC-e2-e3-54-23-009, TC-e2-e3-54-23-010, TC-e2-e3-54-23-011, TC-e2-e3-54-23-012]
decided-by: [ADR-0026, ADR-0028]
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/context/TASK-4.md
  - .planning/epics/e2-e3-54-23/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-e2-e3-54-23-TASK-4-1e502c869daf
---

# TASK-4: 엔진·축·문장 패키지에서 고정 기준 시각 상수와 인자 없는 현재 시각 읽기를 없애 그해 값이 필요한 함수만 기준 시각을 필수 인자로 받고 연도를 kstYear 하나로 셈하며 기존 시험은 2026-09-06 KST 를 인자로 넘긴다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0026 2.4(기준 시각과 KST 연도)·2.8 둘째 줄과 6절의 `packages/axes/src/time/kst.ts`·`packages/narrate/src/year.ts`·`apps/web/server/fortune-calendar/kst-period.ts`·`apps/web/test-support/clock-scan.ts`, ADR-0028 7절 「이 에픽이 지킬 전제」 의 정의 변경 PR 묶음 ③·시각과 시간대·소스 검사(원문 사본 `context/TASK-4.md`).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: `packages/` 시험 밖 소스에 고정 기준 시각 상수·인자 없는 `new Date()`·`Date.now()` 가 0곳이다. 올해 운세 문장과 운세 달력은 호출 쪽이 넘긴 기준 시각의 KST 연도로 계산되고 실행 환경 시간대와 상관없으며, 같은 기준 시각이면 바꾸기 전과 같은 문장·같은 칸이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `packages/axes/src/time/kst.ts`: `KST_OFFSET_MS`·`kstYear`(TZ 를 읽지 않는다).
  - `packages/engines/src/index.ts`·`saju/index.ts`·`numerology/index.ts`: `COMPUTE_ALL_REFERENCE_NOW_ISO` 와 `now: Date = new Date(…)` 기본값을 없애고 `now` 를 필수 인자로 한다. 세운 해는 `now.getFullYear()`(실행 환경 시간대) 대신 `kstYear(now)` 로 셈하고, 개인년도 같은 함수로 셈한다. 세운·개인년·일진 식은 고치지 않는다(REQ-e2-e3-54-23-008).
  - `packages/narrate/src/year.ts`: `yearFortuneText(input, locale, referenceTime)`(기존 올해 운세 문장 함수에 맞춰 이름을 잇고 기본값 없는 필수 인자).
  - `apps/web/server/fortune-calendar/kst-period.ts`: `kstYear` 를 `packages/axes` 에서 다시 내보낸다(시그니처 그대로).
  - 호출 쪽: `computeAll` 을 기준 시각 없이 부르던 곳(결과 페이지·OG·궁합·그룹·유료 본문 소스·운세 달력 사람 소스, `context/TASK-0a.md` 5절 목록)이 요청마다 ADR-0005 `getNow()` 를 한 번 읽어 넘기거나, 유형·소축만 쓰는 곳이면 TASK-11(dropped 된 TASK-2 를 대신한다)의 `computeAxes(input)` 로 바꾼다. 결과 읽기의 `referenceTime` 은 올해 운세 글에만 흐른다. luck-deep·match-deep 본문이 지금 고정 기준 시각으로 내던 값이 바뀌지 않게 그 호출은 `REFERENCE_TIME_2026_09_06` 와 같은 값의 앱 쪽 상수를 넘기는지, `getNow()` 를 넘기는지 ADR-0026 2.4 와 대조해 구현 문서에 적는다(기본은 지금 동작 보존).
  - `apps/web/test-support/clock-scan.ts`: `findClockReads`(`packages/` 아래 `.ts`·`.tsx`, `*.test.*`·`__tests__/` 제외, 종류 셋).
  - 정의 변경 PR 묶음 ③: 2026-09-06 고정에 기대던 비인수 단위 시험(`packages/**/__tests__/**`, `apps/web/**/__tests__/**`, `apps/web/**/*.test.ts` 가운데 `COMPUTE_ALL_REFERENCE_NOW_ISO`·`computeAll(` 기본값에 기대던 것)을 `REFERENCE_TIME_2026_09_06`(시험 도움 상수) 인자로 고친다. 패키지 고정 상수를 import 하는 시험이 0개가 된다.
- 명시적 제외 (non-goals): E2·E3 판정과 유형(TASK-11), 문장(TASK-3), 결과 화면(TASK-5), 올해 운세 문장·운세 달력의 꼴과 식, 앞 에픽 인수 시험(QA 경로, 고정 상수 import 는 TASK-1 이 이미 뺐다), `.github/**`, job 환경 값(`TZ` 를 넣지 않는다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 운세 달력 화면 값과 fortune-calendar 시험, luck-deep·match-deep 본문과 그 골든, 궁합·그룹 계산, ADR-0019 골든(이 task 는 고르기 결과를 바꾸지 않아야 한다), 유형이 기준 시각과 상관없는 것(TC-e2-e3-54-23-001·033).

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(앞 에픽 인수 지원 모듈의 고정 상수 import 를 먼저 뺀다), TASK-3(같은 `packages/engines`·`packages/narrate`·결과 읽기 파일과 `selection-base.json` 을 앞 task 들이 고친 뒤에 잇는다)
- 외부 자원·결정: 올해 운세 문장이나 운세 달력이 E2·E3 원값이나 유형 키를 읽는다고 TASK-0a 대응표가 적었으면 이 task 는 시작하지 않고 blocked 로 둔다(ADR-0026 N절 상류 확인 요청 첫째, CR 대상).

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/e2-e3-54-23` 에서 TC-e2-e3-54-23-008(임시 디렉터리 셋 검출, `packages/` 0건)·009(시험 시계 두 날짜에서 같은 결과, `yearFortuneText.length` 3)·011(KST 0시 앞뒤 2026·2027, `TZ=UTC`·`TZ=Asia/Seoul` 자식 프로세스 같은 값, 앱 `kstYear` 같은 값)의 테스트가 모두 통과한다.
- [ ] V2 [golden]: `corepack pnpm test test/acceptance/e2-e3-54-23` 에서 TC-e2-e3-54-23-012(ko·en 골든과 같은 문장·같은 칸 0 차이, 2027 기준 시각이면 2027 값)의 테스트가 통과한다.
- [ ] V3 [static]: CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이다. `rg -n "COMPUTE_ALL_REFERENCE_NOW_ISO" packages apps/web` 가 0줄이고, `rg -n "2026-09-06" packages --glob '!**/__tests__/**' --glob '!**/*.test.*'` 가 주석 밖에서 0줄이다.
- [ ] V4 [device]: TC-e2-e3-54-23-010 서명 준비 — main 커밋(`git merge-base origin/main origin/epic/e2-e3-54-23`)과 이 PR 머리에서 `rg -l "2026-09-06|COMPUTE_ALL_REFERENCE_NOW_ISO" test integration_test packages apps/web --glob '*.test.*' --glob '**/__tests__/**'` 로 뽑은 두 파일 목록과, 이 PR 에서 각 파일이 `REFERENCE_TIME_2026_09_06`(또는 같은 값의 인자)를 넘기는 줄이 PR 본문에 있다. 서명 자체는 S5 시험 대상 커밋에서 사람이 한다.
- [ ] V5 [integration·widget·golden]: `corepack pnpm test test/acceptance integration_test/acceptance` 에서 base(epic root)에서 통과하던 테스트가 하나도 실패하지 않는다(fortune-calendar 인수 시험, TC-e2-e3-54-23-001~007·013·015·033·034·035 포함). `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 `test/acceptance/**`·`integration_test/acceptance/**`·`.github/**` 를 담지 않는다.

## N. Notes

- 지금 `computeSaju` 의 세운 해는 `now.getFullYear()` 라 실행 환경 시간대를 따른다(S4a 가 본 값, `context/TASK-0a.md` 5절). 기준 시각이 2026-12-31T15:00Z 근처면 UTC 실행기와 KST 터미널에서 갈린다. 이 task 의 `kstYear` 교체가 그 차이를 없앤다. 한쪽 실행기에서만 red 면 시간대 의존으로 보고 코드를 고친다(ADR-0028 7절).
- 고정 상수를 지우는 PR 은 묶음 ③ 을 함께 담는다. 뒤 PR 로 미루면 CIC-0001 이 red 가 되어 그 뒤 모든 task PR 이 막힌다.
