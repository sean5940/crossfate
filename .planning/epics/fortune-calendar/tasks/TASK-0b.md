<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-23
last-reviewed: 2026-10-23
status: done
epic-key: fortune-calendar
task-id: TASK-0b
deps: [TASK-0a, TASK-0d]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-fortune-calendar-001, TC-fortune-calendar-002, TC-fortune-calendar-003, TC-fortune-calendar-004, TC-fortune-calendar-005, TC-fortune-calendar-006, TC-fortune-calendar-007, TC-fortune-calendar-008, TC-fortune-calendar-009, TC-fortune-calendar-010, TC-fortune-calendar-011, TC-fortune-calendar-012, TC-fortune-calendar-013, TC-fortune-calendar-014, TC-fortune-calendar-015, TC-fortune-calendar-016, TC-fortune-calendar-017, TC-fortune-calendar-018, TC-fortune-calendar-020, TC-fortune-calendar-021, TC-fortune-calendar-022, TC-fortune-calendar-023, TC-fortune-calendar-024, TC-fortune-calendar-025, TC-fortune-calendar-026, TC-fortune-calendar-027, TC-fortune-calendar-028, TC-fortune-calendar-029, TC-fortune-calendar-030, TC-fortune-calendar-031, TC-fortune-calendar-032, TC-fortune-calendar-033, TC-fortune-calendar-034, TC-fortune-calendar-035, TC-fortune-calendar-036, TC-fortune-calendar-037, TC-fortune-calendar-038, TC-fortune-calendar-039, TC-fortune-calendar-040, TC-fortune-calendar-041, TC-fortune-calendar-043, TC-fortune-calendar-044, TC-fortune-calendar-045, TC-fortune-calendar-046, TC-fortune-calendar-047, TC-fortune-calendar-048, TC-fortune-calendar-049, TC-fortune-calendar-050, TC-fortune-calendar-051, TC-fortune-calendar-054, TC-fortune-calendar-055, TC-fortune-calendar-056, TC-fortune-calendar-057, TC-fortune-calendar-058, TC-fortune-calendar-059, TC-fortune-calendar-060, TC-fortune-calendar-061, TC-fortune-calendar-062, TC-fortune-calendar-063, TC-fortune-calendar-064, TC-fortune-calendar-065, TC-fortune-calendar-066, TC-fortune-calendar-067, TC-fortune-calendar-068, TC-fortune-calendar-069, TC-fortune-calendar-070, TC-fortune-calendar-071, TC-fortune-calendar-072, TC-fortune-calendar-073, TC-fortune-calendar-074, TC-fortune-calendar-075, TC-fortune-calendar-076, TC-fortune-calendar-077, TC-fortune-calendar-078, TC-fortune-calendar-079, TC-fortune-calendar-080, TC-fortune-calendar-081, TC-fortune-calendar-082, TC-fortune-calendar-083, TC-fortune-calendar-084, TC-fortune-calendar-085, TC-fortune-calendar-086, TC-fortune-calendar-087]
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/context/TASK-0b.md
  - .planning/epics/fortune-calendar/context/TASK-0a.md
  - .planning/epics/fortune-calendar/context/TASK-5.md
related: []
supersedes: null
superseded-by: null
evidence: verify-fortune-calendar-TASK-0b-3240dad868c5
---

# TASK-0b: 테스트 계획의 자동 TC 83개를 인수 테스트로 쓰고 스텁 대상으로 assertion 실패를 확인한다

## 1. 목적

- 연결되는 brief 능력 (Capability): 승인된 테스트 계획(`context/TASK-0b.md`)의 widget·integration·golden TC 전부. 진입 웨이브의 인수 테스트다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 구현 task 가 자기 V 의 TC 를 돌려 red 에서 green 으로 가는지 볼 수 있다. CIC-0002 job 이 AC-fortune-calendar-001~075 와 NFR-fortune-calendar-01·02·05 를 덮는 인수 테스트의 상태를 보인다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - widget·golden TC(006·018·025·028·039·040·050·073·087): `test/acceptance/fortune-calendar/` 아래, 파일 머리 `// @vitest-environment jsdom`. 골든 파일은 `test/acceptance/fortune-calendar/__golden__/` 에 둔다.
  - integration TC(나머지 74개): `integration_test/acceptance/fortune-calendar/` 아래, 파일 머리 `// @vitest-environment node`.
  - 테스트 이름 문자열 앞머리에 TC-ID 를 둔다(예: `it('TC-fortune-calendar-001 월요일 0시 KST 를 지나야 이번 주가 바뀐다', ...)`). 테스트는 `TZ` 를 정하지 않는다(테스트 계획 4절).
  - 공통 규칙(짝·그룹·구매 픽스처, 본문 금지 목록, 본문 읽기 감시, 호출 격리, 보호 경로 돌기, 페이지 렌더, 두 세션, 모듈 대체, Key·문구 상수의 먼저 대조, 날짜 기대값 표)은 TASK-0d 가 둔 지원 모듈을 쓴다. Key 는 테스트 계획 공통 규칙대로 `fcKey(screen, element)` 결과와 레지스트리 Key(`context/TASK-5.md` 의 `uxkey:` 를 뗀 값)를 둘 다 상수로 두고 같은지 먼저 확인한다. 문구 상수는 테스트 계획 1절 공통 규칙이 정한 정본(UXDR·ADR 6절 메시지 주석, 화면 명세 3절 표)에서 옮긴다.
  - 골든(TC-fortune-calendar-025·050): TASK-0a 가 머지된 epic root 에서 테스트 계획이 적은 시각·로캘·픽스처로 궁합·결과 페이지를 렌더해 남긴다. 남긴 커밋 sha 를 골든 디렉터리의 README 한 줄과 PR 본문에 적는다.
- 명시적 제외 (non-goals): device_manual TC(019·042·052·053)는 코드로 쓰지 않는다(사람 서명이 앵커, TASK-10). `apps/web/**`·`scripts/**`·CI·`vitest.config.ts`·`ultra.config.json` 을 고치지 않는다. 공유 vitest 설정 파일을 만들지 않는다(테스트 계획 4절).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): CIC-0001 필수 체크(`corepack pnpm test --exclude '**/acceptance/**'`)가 인수 테스트를 돌리지 않는 것. open-to-unlock 인수 테스트 파일은 그대로다.

## 3. 의존성

- 선행 task: TASK-0a(스텁·이관 0006·`fixtures.ts`), TASK-0d(공통 픽스처·지원 모듈·환경 확인)
- 외부 자원·결정: 결제 대행사·운영 저장소에 닿지 않는다(`PaymentRequester` 스텁, 환불 취소 포트 대역, 전역 `fetch` 감시, 메모리 저장소·`sqliteD1()`·임시 파일 저장소). 테스트 계획 N절 4·5·6 의 엔지니어 확인 요청은 TASK-0a PR 대응표의 값을 따른다. 대응표에 없는 값이 필요하면 엔지니어 트랙에 묻는다.

## 4. 검증 기준

- [ ] V1 [static]: `rg -o --no-filename "TC-fortune-calendar-[0-9]{3}" test/acceptance/fortune-calendar integration_test/acceptance/fortune-calendar | sort -u` 출력이 frontmatter `authors` 의 83개 ID 와 정확히 같다(빠짐 0, 남는 것 0). 각 ID 는 `it`/`test` 이름 문자열 앞머리에 있고, widget·golden TC 는 `test/acceptance/fortune-calendar/`, integration TC 는 `integration_test/acceptance/fortune-calendar/` 에 있다(테스트 계획 4절 층 배정과 같다). TC 와 파일 대응표가 PR 본문에 있다.
- [ ] V2 [integration·widget·golden] red-first: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 스텁 위에서 돌리면 모듈 import·수집·변환 오류가 0건이다. 승인된 테스트 계획이 `baseline: green` 을 단 TC-fortune-calendar-025·050 두 개는 처음부터 green 이어도 된다. 나머지 81개는 모두 실패하고 실패 사유가 모두 assertion 실패(`AssertionError`·`expect` 불일치)다. 이 예외는 S3 승인본의 `baseline` 칸이 정한 것이고 이 task 글로 다른 TC 를 풀지 않는다. vitest 요약과 TC 별 결과·실패 사유 표가 PR 본문에 있다.
- [ ] V3 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이고(CIC-0001 명령), 두 번째 명령의 실행 파일 목록(`--reporter=verbose`)에 `acceptance` 가 든 경로가 0개다.
- [ ] V4 [static]: Key 상수(`fcKey` 결과)와 레지스트리 Key, 메시지 상수(`periodDeepMessagesKo`·`periodCheckoutMessagesKo`·`WEEK_AREA_MESSAGES_KO`·`YEAR_AREA_MESSAGES_KO`·`GROUP_AREA_MESSAGES_KO`·`JOIN_MESSAGES_KO`·`GROUP_PAGE_MESSAGES_KO`·`KEPT_PANEL_MESSAGES_KO`)와 정본 문구를 먼저 대조하는 단언이 그것을 쓰는 TC 파일마다 있다(`rg -n "uxkey:|UXDR-000[5-8]" test/acceptance/fortune-calendar integration_test/acceptance/fortune-calendar` 결과를 PR 본문에 싣는다).
- [ ] V5 [static]: `git diff --name-only epic/fortune-calendar` 가 `test/acceptance/fortune-calendar/**`·`integration_test/acceptance/fortune-calendar/**` 밖의 경로를 담지 않는다.

## N. Notes

- 스텁이 어떤 TC 를 우연히 통과시키면(예: 누출 0 을 보는 TC-fortune-calendar-004·059 가 스텁의 빈 응답으로 통과) 테스트 계획이 적은 대조군(연 구매로 바꾸면 금지 목록이 보인다, 금지 목록 조각이 상품마다 하나 이상이다)을 먼저 단언해 assertion 으로 실패하게 한다. 관측을 테스트 계획보다 약하게 바꾸지 않는다.
- 골든 두 TC 가 처음부터 red 이면(기존 luck-deep·match-deep 생성이 시계를 읽음) TASK-0a 가 시계를 고정하지 못한 것이다. 테스트 계획 N절 7 대로 엔지니어 트랙에 돌린다.
- TC-fortune-calendar-008·017 은 메모리·D1·파일 세 구매 저장소로 같은 단언을 돌고(테스트 계획 4절 시험 DB), TC-fortune-calendar-017 (나)는 기존 `confirmPayment` 가 부르는 결제 대행사 승인 호출 수를 TASK-0d 의 대역으로 센다. 그 대체 자리가 TASK-0a 대응표에 없으면 테스트 계획 N절 4 대로 `precheckPeriodPayment`·`confirmPeriodPayment` 의 반환값과 행 칸으로 판정한다. 같은 기간 환불 안 된 행은 한 seed 에 하나만 둔다(테스트 계획 1절 구매 픽스처).
- 페이지가 async 서버 컴포넌트를 품어 `renderToString` 으로 HTML 이 나오지 않으면 `renderToReadableStream` 을 쓴다(open-to-unlock TASK-0b 와 같다).
