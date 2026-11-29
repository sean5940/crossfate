<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-29
last-reviewed: 2026-11-29
status: done
epic-key: svg-css-8-280ms
task-id: TASK-0d
input-docs:
  - .planning/epics/svg-css-8-280ms/brief.md
  - .planning/epics/svg-css-8-280ms/tasks/TASK-0d.md
  - .planning/epics/svg-css-8-280ms/context/TASK-0d.md
  - .planning/epics/svg-css-8-280ms/context/TASK-0a.md
  - .planning/epics/svg-css-8-280ms/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 안내 기준 파일을 B 에서 뽑고 자동 TC 열과 시험 실행 환경 확인을 인수 테스트로 쓴다

## 판정 요약

- 만드는 것: `test/acceptance/svg-css-8-280ms/` 아래 자동 TC 열 개(TC 하나에 파일 하나)와 env 시험 둘, 기준 파일 `disclaimer-baseline.json`·도움 모듈 `disclaimer-baseline.ts`, 이 에픽 도우미 `support/kit.ts` 를 둔다. 앱·패키지 소스는 바꾸지 않았다.
- 지금 판정할 것:
  - TC-svg-css-8-280ms-007 이 이 task 시점에 green 이다. 단언은 모두 시험 안 독립 상수(`FORBID`·`DRAW_REQUIRED`·`DRAW_ALLOWED`·`REQUEST_KEYS`)로 견준다. 지금 코드도 센서 값을 요청·이벤트·저장소에 싣지 않고 `omikuji_draw` 의 실은 키(grade·draw_index·input·visit)가 허용 표 안이다. 첫 판에서는 테스트 계획에 `baseline: green` 이 없어 `needs_human` 으로 멈췄다. S3 재개(Q-svg-css-8-280ms-01)로 승인된 새 판 테스트 계획이 TC-007 에 `baseline: green` 을 달았다(`context/TASK-0d.md` 2절·3절). 그래서 이어받은 판에서는 green 이 맞고 시험을 바꾸지 않았다.
  - TC-001 은 새 판 테스트 계획을 따라 표본을 소수 셋째 자리 미끼(`WEAK`·`STRONG`)로 바꾸고 미끼 글 `BAIT_TEXT` 와 관측 (5) 를 새로 썼다. 머리 단언으로 미끼 글이 Key 상수 열한 개에 들어 있지 않은지 본다. (5) 는 표본마다 통과 자손의 `data-*` 값(`data-ux-key` 제외)에 미끼 글과 정수 아닌 각도 글(`String`·소수 둘째 자리로 자른 글)이 없는지 본다.
  - 「실은 값」(TC-007·009)은 `context/TASK-0d.md` 5절 해석을 따랐다. TC-007 은 gtag 제어 키 셋과 공통 문맥 키 셋(`page_location`·`page_referrer`·`page_title`)을 뺀 나머지, TC-009 는 제어 키 셋과 `page_referrer`·`page_title` 을 뺀 나머지다. 근거는 공통 전송이 모든 이벤트에 문맥 키를 덧붙이는 자리(`apps/web/lib/analytics/client.ts:46-60`)다. 파일 머리 주석에도 적었다.
  - `dumpOmikujiDisclaimerBaseline()` 의 반환은 `{ drawScreen, resultScreen }`(`Omit<OmikujiDisclaimerBaseline, 'sourceCommit'>`)이다. ADR-0056 6절은 `drawScreen` 꼴 하나로 적었다(테스트 계획 N절 상류 확인 권고 (a)).
  - TC-008 머리 단언 「`'허용'` 과 `'허용 안 함'` 을 담는다」 는 선택지 두 글자 가운데 하나가 정확히 `'허용 안 함'` 이고 다른 하나가 `'허용'` 을 품는 것으로 읽었다. 동의 띠의 허용 단추 글자가 「분석 쿠키 허용」 이라 글자 그대로 `'허용'` 원소는 어떤 판에서도 없다.
  - 테스트 계획 1절은 jsdom 에 `DeviceMotionEvent` 생성자가 없다고 보았다. 이 저장소 jsdom 30 에는 생성자가 있다. env 시험은 이 사실대로 `animate` 가 없는 것만 보고, 센서 표본은 생성자 대신 TASK-0a 시험 도움 `motionSample` 이 내는 `devicemotion` 이벤트를 쓴다(`impl/TASK-0a.md` 판정 요약 「`DeviceMotionSample`」).
  - TC-004 에 브라우저 실측을 더하지 않았다. task 의 기본 갈래(`context/TASK-0d.md` 5절)를 따른 것이다. CIC-0002 명령(ADR-0056 7절)은 vitest 만 돌리고 이 증분은 그 명령을 바꾸지 않는다. 실측에는 운영 빌드와 서버 띄우기가 들어 테스트 계획 4절 「네트워크를 쓰지 않는다」 와 맞지 않는다. 화면 전환 몫(520ms)은 TC-011 서명과 S5 화면 검토가 본다. TC 번호와 기준은 그대로다.
  - 움직임 줄이기 문맥은 테스트 계획의 `stubMatchMedia` 대신 앞 증분 도우미 `installMatchMedia({ reduceMotion: true })` 로 놓았다. 센서 문맥(`installMotion`)이 `matchMedia` 를 통째로 바꾸므로 그 위에 덧놓는 도우미가 필요했다. 뜻은 같다.
  - TC-009 는 뽑기 라우트 기본 export 를 시험 세계 홀더(`drawStoreModule`·`nextHeadersModule` 대체)로 부르고 그 요소를 동의 제공자로 감싸 jsdom 에 그렸다(앞 증분 「페이지 deps」 의 기본 export 갈래, `test/acceptance/omikuji-draw-i4/support/pages.ts:70`).
- 남은 위험:
  - TC-004 의 `t1 - t0` 는 지금 2,384ms 다(앞 판 2,380ms 에 측정 눈금 4ms). TASK-1 뒤 기대는 1,380ms 안팎이고 상한은 1,396ms 다.
  - TC-002 는 `t0 + MIN_SHAKE` 순간에 `data-stage` 가 `pull` 인지와 막대 `animate` 호출을 읽는다. TASK-1 이 막대 단계 전이를 그 순간에 커밋하지 않으면 한 프레임 늦게 잡혀 red 로 남는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 앞 증분 기준선

이 task 를 시작할 때 epic root(`fc7f9544`)에서 `corepack pnpm test test/acceptance/epic-20261119 test/acceptance/epic-20261119-i2 test/acceptance/epic-20261119-i3` 를 돌렸다. 39파일 42건 통과, 실패 이름 목록: 없음.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 커밋 1 (기준 파일·도움 모듈·도우미·TC 열·env) | V1 충족 · `corepack pnpm test test/acceptance/svg-css-8-280ms` 에서 TC-001~006·009 실패(모두 `AssertionError`), TC-007·008·010 통과, env 5건 통과·건너뜀 0. V2 충족 · TC 별 첫 실패 단언은 PR 본문 표. 각 TC 머리 단언(독립 상수·`stubAnimate`·`rotationDeg` 성질·기준 파일 꼴)은 통과한다. V3 충족 · `sourceCommit` = `git merge-base epic/svg-css-8-280ms origin/main` = `d18a17a0c9e6eef80b3c3dc7914b036feb8326b9`, 이 브랜치의 덤프가 기준 파일과 깊게 같다(TC-008 통과). V4 충족 · `git diff --name-only epic/svg-css-8-280ms` 가 `test/acceptance/svg-css-8-280ms/`·`impl/TASK-0d.md` 만 낸다. V5 는 게이트 래퍼 결과로 본다 | 사용 안 함(qmd MCP 연결 실패. 파일 단위 읽기와 단일 경로 grep 으로 좌표를 잡았다) | 해당 없음(스텁 위 red-first 시험이라 구현이 없다). 대신 TC-007 이 green 인 것을 실제 관측(`omikuji_draw` 1건)으로 확인했다 | 테스트: `test/acceptance/svg-css-8-280ms/tc-001-live-tilt.test.tsx`, `tc-002-stick-pull.test.tsx`, `tc-003-paper-unfold.test.tsx`, `tc-004-motion-budget.test.tsx`, `tc-005-reduced-motion.test.tsx`, `tc-006-hold-fallback.test.tsx`, `tc-007-sensor-privacy.test.tsx`, `tc-008-disclaimer-baseline.test.tsx`, `tc-009-draw-page-view.test.tsx`, `tc-010-prior-acceptance.test.ts`, `env.test.ts`, `env.test.tsx`<br>테스트 이름: TC-svg-css-8-280ms-001~010 각 하나, env: 다섯<br>케이스 판단: TC 마다 관측 항목을 `softChecks`·`runSteps` 로 묶어 앞 항목이 실패해도 뒤 항목을 본다<br>모킹: `server-only`·`@/lib/__tests__/sqliteD1`·`next/font/local`·`next/headers`·`next/navigation`(TC-009 는 `draw-store` 홀더도). 앞 증분 jsdom 인수 시험과 같은 대체<br>주석 문체: 한국어 평서문 |
| 커밋 2 (리뷰 반영) | V1·V2 다시 확인 · 같은 명령에서 TC-001~006·009 단언 실패, TC-007·008·010·env 통과. 게이트 래퍼 green | 사용 안 함 | 해당 없음 | 테스트: 커밋 1 과 같은 파일<br>테스트 이름: 커밋 1 과 같다<br>케이스 판단: 리뷰가 짚은 약한 단언을 조였다. TC-002 는 막대 `animate` 호출을 pull 단계 프레임마다 다시 센다. TC-007 은 패널을 내리기 전 `data-*` 도 모은다. TC-002 의 같은 출처 판정이 `//` 로 시작하는 주소를 밖으로 본다. TC-003 은 겹 노드를 읽는 시점마다 다시 찾고 (1) 을 관측별로 나눴다. TC-005 는 `STRONG` 다섯을 다 보낸다. `confirmHold` 는 구현 쪽 `HOLD_ADVANCE_MS` 대신 독립 상수 `HOLD_MS - 150` 으로 앞당긴다<br>모킹: 커밋 1 과 같다<br>주석 문체: 한국어 평서문 |
| 커밋 3 (이어받기: 새 판 테스트 계획 반영) | V1 다시 확인 · `corepack pnpm test test/acceptance/svg-css-8-280ms` 12파일 15건 가운데 TC-001~006·009 실패 7건(모두 `AssertionError`), TC-007·008·010·env 5건 통과 8건, import 오류·건너뜀 0. TC-001 첫 실패 단언은 「(3) 셈에 든 각도 0 는 0 보다 크다」 다(지금 통이 기울지 않는다). 머리 단언(미끼 글 열 개·Key 상수와 겹침 없음·`rotationDeg` 성질)은 통과한다. V3 · B 는 `d18a17a0c9e6eef80b3c3dc7914b036feb8326b9` 로 그대로다(epic root `398f54c7` 와 `origin/main` 의 merge-base, 2026-11-29 다시 확인). TC-008 통과 | 사용 안 함(qmd MCP 연결 실패) | 해당 없음(스텁 위 red-first 시험) | 테스트: `test/acceptance/svg-css-8-280ms/tc-001-live-tilt.test.tsx`<br>테스트 이름: TC-svg-css-8-280ms-001 하나<br>케이스 판단: 미끼 소수 표본과 관측 (5) 를 새 판 계획대로 바꿨다<br>모킹: 커밋 1 과 같다<br>주석 문체: 한국어 평서문 |

리뷰가 짚은 TC-003 「(다) 시점에 FOLD3 호출이 0건인지」 는 테스트 계획 원문에 없는 관측이라 더하지 않았다.

기준 파일은 임시 탐침 시험(커밋하지 않음, `git add` 뒤 `git rm -f` 로 지움)으로 이 브랜치(B 위 TASK-0a 머지본)에서 한 번 뽑았다. TASK-0a 는 바닥 안내·동의 띠를 바꾸지 않아 B 와 같은 값이다.

배정 TC 미리보기(`tc_preview.py`)는 TC 열 개를 모두 기대대로 판정했다(001~006·009 `assertion_red`, 007·008·010 green). 그래도 `TC_PREVIEW=red reason=red_first_missing` 로 끝났다. 인수 시험 밖 나머지 실행에서 9건이 실패해서다. 9건 모두 epic root `398f54c7` 의 깨끗한 worktree 에서도 같은 이름으로 실패한다(base red). 이 PR 은 `test/acceptance/svg-css-8-280ms/` 와 이 문서만 바꿔 그 시험이 import 할 수 없다.

| 시험 파일 | testcase | base `398f54c7` | 이 가지 | 실패 사유 |
|---|---|---|---|---|
| `scripts/i18n/check-locale.test.mjs` | 번역 파일 > ar·en·id·ja·th·vi·zh-hans·zh-hant 는 기준본과 키·자리 표시·태그가 같고 한글이 남지 않는다(8건) | 실패 | 실패 | `<locale>/home-omikuji-entry.json: 파일 없음` |
| `apps/web/lib/__tests__/messageKeys.test.ts` | 문구 파일 키 짝 점검 > 저장소의 한국어 문구 키가 영어 문구에 모두 있고 영어 값에 빈 문자열이 없다 | 실패 | 실패 | `home-omikuji-entry.homeOmikujiEntry.lead`·`.link` 가 영어 문구에 없다 |

## N. Notes

- 다시 연 판(2026-11-29, 하네스 자동 1/2) 확인: `tc_preview.py --base origin/epic/svg-css-8-280ms` 가 TC 열 개를 앞 판과 똑같이 판정했다(001~006·009 `assertion_red`, 007·008·010 green, 불러오기 오류 0). `red_first_missing` 의 원인은 위 표의 9건뿐이다. `origin/main`(`d18a17a0`) 에도 `apps/web/i18n/<locale>/home-omikuji-entry.json` 이 `ko` 판만 있고 나머지 여덟 언어 판이 없다. 그래서 main 의 CIC-0001 단위 시험부터 red 다. 이것을 고치려면 `apps/web/i18n/` 번역 파일을 더해야 한다. 그 경로는 엔지니어 소유라 QA task 가 바꾸면 `scope_violation` 이다. 이 task 의 시험 코드는 바꾸지 않았다.
- 다시 연 판(2026-11-29, 막힘 해소 뒤) 확인: 하네스가 위 9건을 PR #933 으로 main(`e692ac0d`)에서 고치고 epic root(`0db541e5`)와 이 가지(`847fdc4e`)에 병합했다. 이 가지 `847fdc4e` 에서 게이트 래퍼(`--base origin/epic/svg-css-8-280ms`)가 `GATE_VERIFY_RESULT=green` 이다. `tc_preview.py` 는 `TC_PREVIEW=green` 이고 나머지 실행 6,372건이 green 이다(`exclude_green: true`, 불러오기 오류 0). TC 판정은 앞 판과 같다(001~006·009 `assertion_red`, 007·008·010 green). 그래서 위 표의 base red 9건은 더 이상 red 가 아니다. 시험 코드는 바꾸지 않았다.
- TC-010 은 자식 vitest 로 `test/acceptance/epic-20261119-i2` 를 돌린다. 이 세션에서 통과했다(디렉터리 17건 이상, 실패 0).
- 처음 덤프 탐침이 jsdom 에서 `new URL(상대, import.meta.url)` 로 파일 경로를 만들다 던졌다. jsdom 의 `URL` 이 `import.meta.url` 을 기준으로 받지 못해서다. 탐침만의 문제라 저장소 루트 기준 경로로 바꿨다.
