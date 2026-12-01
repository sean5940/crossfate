<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-01
last-reviewed: 2026-12-01
status: draft
epic-key: three-js-bucket
task-id: TASK-0d
input-docs:
  - .planning/epics/three-js-bucket/tasks/TASK-0d.md
  - .planning/epics/three-js-bucket/context/TASK-0d.md
  - .planning/epics/three-js-bucket/context/TASK-0a.md
  - .planning/epics/three-js-bucket/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 안내문 기준 파일·운영 빌드 도우미·인수 시험 TC-001~011

## 판정 요약

- 만드는 것: `test/acceptance/three-js-bucket/` 아래 기준 파일(`disclaimer-baseline.json`), 운영 빌드 도우미(`web-server.ts`), 공통 도우미(`support/kit.ts`·`support/scene-mocks.ts`), env 시험 둘, 자동 TC 열한 개.
- 기준 커밋 B: `git merge-base origin/epic/three-js-bucket origin/main` = `8c8d12ef959f2f6b76700ce84ee0665e0e6a3bdf`(main 의 svg-css-8-280ms 에픽 병합 커밋). B 의 임시 worktree 에서 앞 증분 `dumpOmikujiDisclaimerBaseline()` 을 한 번 불러 `sourceCommit` 을 더해 커밋했다. 뽑은 값은 앞 증분 기준 파일 값과 같다.
- V3: 이 가지에서 TC-008 (마)가 같은 함수로 다시 뽑은 뽑기·결과 화면 값이 기준 파일과 깊게 같다. TC-008 의 「(5) 안내」 묶음이 실패 목록에 없다. 처음에는 장면 수 단언과 한 묶음이라 안내문 비교까지 가지 않았다. 묶음을 나눠 다시 돌려 확인했다.
- 「실은 값」 해석: gtag 제어 키 셋(`transport_type`·`event_callback`·`event_timeout`)과 공통 전송 문맥 키 셋(`GA4_BASE_PARAMS`: `page_location`·`page_referrer`·`page_title`)을 뺀 나머지로 읽는다(앞 에픽 svg-css-8-280ms 해석, `support/kit.ts` 의 `carried`). 글자 그대로 제어 키만 빼면 TC-007 (2)(3) 키 집합 단언이 어떤 구현에서도 실패한다. 스텁 시점 실행에서 `omikuji_draw` 의 실은 키가 넷(`render` 없음)으로 읽혀 이 해석이 문맥 키를 실제로 걷어 낸다.
- 테스트 계획과 다르게 쓴 곳:
  - `stubMatchMedia` 는 test-support 에 없다. 움직임 줄이기·켬은 앞 증분 도우미 `installMatchMedia({ reduceMotion })`(epic-20261119 kit)로 놓는다(`setReducedMotion`).
  - TC-008 의 「동의를 고르지 않은 상태(`'pending'`)」 는 `installGtagProbe({ consent: null })` 로 놓는다. 대역의 「고르지 않음」 값이 `null` 이다.
  - TC-001 의 서버 응답 등급 `g` 는 시험 세계 저장소의 뽑기 행(`world.store.listDrawRows()`) 등급으로 읽는다. 발급 응답 본문(`DrawResponse`)에 등급 칸이 없어서다.
  - TC-007 의 「다시 그리기」 는 같은 props 의 패널 요소를 `rerender` 에 넘긴다(`panelElement`).
  - 패널 렌더 TC 의 `vi.mock` 공장은 vitest 말고 아무것도 부르지 않는 `support/scene-mocks.ts` 를 부른다. 공장이 무거운 kit 을 부르면 모듈 순환 위험이 있어서다.
- TC-011: red 다. 실패 이름이 epic 뿌리 기준선의 epic-20261119-i2 세 이름과 같다(아래 「앞 증분 기준선」). task Notes 대로 시험을 비틀지 않고 적고 진행한다.
- TC-002·003·005: 모든 관측이 green 인 경우는 없다. 셋 다 three 가 빌드에 들어가지 않은 스텁 시점이라 three 덩어리 관측에서 단언 실패한다. 그래서 `needs_human` 조건에 들지 않는다.
- 남은 위험:
  - TC-003·005 는 Playwright Chromium swiftshader WebGL2 에 기댄다. 이 맥에서는 켜진다(TASK-0a 확인 항목 8). CIC-0002 컨테이너에서 꺼지면 TC-003 (2)·TC-005 (1) 이 실패로 알린다.
  - TC-003 은 B 를 임시 worktree 로 받아 설치·빌드한다. 한 번에 수십 분이 들 수 있다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 앞 증분 기준선

epic 뿌리(`origin/epic/three-js-bucket` eff9f1f0)에서 `corepack pnpm test test/acceptance/epic-20261119 test/acceptance/epic-20261119-i2 test/acceptance/epic-20261119-i3 test/acceptance/svg-css-8-280ms` 를 돌린 결과다. 57건 가운데 11건 실패, 46건 통과다. 실패 이름 앞머리는 아래와 같다.

- TC-epic-20261119-001 (차분한 뽑기 소스)
- TC-epic-20261119-009 (연출 시각표)
- TC-epic-20261119-010 (움직임 줄이기 연출)
- TC-epic-20261119-011 (연출 실패와 다시 시도)
- TC-epic-20261119-i2-001 (넘침 위험 소스)
- TC-epic-20261119-i2-014 (연출이 끝난 뒤 결과 주소로 이동)
- TC-epic-20261119-i2-015 (효과는 결과 단계로 넘어갈 때 한 번)
- TC-epic-20261119-i3-002 (뽑기 계보의 나머지 인수 시험 디렉터리 넷)
- TC-epic-20261119-i3-007 (효과 순서)
- TC-svg-css-8-280ms-003 (화선지 판이 두 겹을 펼친다)
- TC-svg-css-8-280ms-010 (뽑기 계보 앞 증분 인수 시험)

이 PR 의 TC-011 실패 이름(i2-001·i2-014·i2-015)은 위 목록 안에 있다. 이 PR 은 앞 증분 시험을 바꾸지 않는다.

## 6. 자가검증 기록

쓴 시험 파일과 시험 이름이다. 실행 명령은 `corepack pnpm exec vitest run test/acceptance/three-js-bucket --reporter=default --reporter=json --outputFile.json=/tmp/three-js-bucket-TASK-0d-head.json` 이다.

| 파일 | 시험 이름 앞머리 | 결과 | 첫 실패 단언 |
|---|---|---|---|
| `env.test.ts` | `env:` 2건 | 통과 | - |
| `env.test.tsx` | `env:` 2건 | 통과 | - |
| `tc-001-handover.test.tsx` | TC-three-js-bucket-001 | 실패(단언) | (1) SLOT 수 0 |
| `tc-002-initial-js.test.ts` | TC-three-js-bucket-002 | 실패(단언) | (3) three 표지가 있는 빌드 덩어리 수 0 |
| `tc-003-mobile-lcp.test.ts` | TC-three-js-bucket-003 | 실패(단언) | (2) 배정 webgl 의 data-render 가 null |
| `tc-004-fallback.test.tsx` | TC-three-js-bucket-004 | 실패(단언) | (1) (B) 한도 앞 data-render 가 null |
| `tc-005-no-three-contexts.test.ts` | TC-three-js-bucket-005 | 실패(단언) | (1) 대조(K) U 가 빈 집합 |
| `tc-006-arm-split.test.tsx` | TC-three-js-bucket-006 | 실패(단언) | (1) 저장 값이 webgl·svg_control 밖(1000개 null) |
| `tc-007-render-events.test.tsx` | TC-three-js-bucket-007 | 실패(단언) | (1) S1 렌더 열이 빈 배열 |
| `tc-008-sensor-disclaimer.test.tsx` | TC-three-js-bucket-008 | 실패(단언) | (1) (가) 뒤 data-render 가 null |
| `tc-009-svg-only.test.tsx` | TC-three-js-bucket-009 | 실패(단언) | (1) (R) data-render 가 null |
| `tc-010-warmup-fps.test.tsx` | TC-three-js-bucket-010 | 실패(단언) | (1) (L) 처음 pending 밖이 된 값이 null |
| `tc-011-prior-acceptance.test.ts` | TC-three-js-bucket-011 | 실패(단언, 앞 증분 기준선) | (가) epic-20261119-i2 failed 3 |

- import·타입·`TypeError`·`ENOENT` 실패는 없다. 첫 실행에서 TC-003 이 `support/kit.ts` 의 `median` 을 부르며 server-only 로 싣지 못했다. 중앙값을 TC-003 안 함수로 옮겨 고쳤다(테스트 계획 「중앙값은 시험 안 함수」).
- TC-003 은 단독으로 돌렸다(`--outputFile.json=/tmp/three-js-bucket-TASK-0d-tc003.json`). 첫 실행은 배포 전 판 첫 측정이 0(`lb=[0,2464,2452,2460,2472]`)이라 (1) 에서 떨어졌다. 차가운 서버에서 3초 안에 LCP 가 안 잡힌 것이다. `measureMobileLcp` 에 값을 버리는 데우기 1회와 최대 15초 LCP 기다림을 더하자 (1) 이 통과하고 (2) 에서 단언 실패했다.
- 실패한 TC 의 첫 실패 단언이 서로 다르다(V2).
- 스텁에서도 통과하는 묶음이 있다: TC-001 (5) 등급 연결, TC-004 (5) 꾹 눌러 뽑기 요청·이동·결과 화면, TC-008 (2)(3)「(5) 안내」(6), TC-009 (3) 배정 보존. 지금 화면 그대로 지켜지는 성질이라서다. 묶음 안 첫 단언이 실패한 묶음은 뒤 단언을 보지 않았으므로 통과로 세지 않는다.
- TC-006 씨(20261201)의 첫 1,000개가 반 경계로 450~550 안에 든다는 시험 도구 성질은 `env.test.tsx` 가 본다.

## N. Notes

- 시험 위치·Key·값 표는 테스트 계획 1절을 각 TC 파일 안 독립 상수로 옮겼다. 구현 상수를 기대값으로 import 하지 않았다. 예외는 TC-001 (4) 의 `OMIKUJI_GRADES.indexOf(g)` 다. 테스트 계획 원문이 그 심볼로 적었다. 입력으로만 부르는 상수는 있다: `SHAKE_TARGET_BASE`(TC-001·008·010 흔들기 횟수)와 `panelElement` 의 `OMIKUJI_DRAW_COPY_KO`·`OMIKUJI_DRAWS_ENDPOINT` 다.
- 리뷰 반영: `web-server.ts` 빌드 잠금에 pid 를 적어 죽은 프로세스의 잠금을 걷는다. `next start` 는 SIGTERM 5초 뒤 SIGKILL 로 끝내고 신호로 끝날 때도 걷는다. TC-008 의 늘 참인 「덤프 뒤 장면 수」 단언을 지웠다. TC-002 는 스크립트 응답이 200 인지 먼저 본다.
- TC-011 red 를 B 에서 다시 재지는 않았다. epic 뿌리 기준선과 실패 이름이 같다는 것까지만 확인했다.
- 제한 시간은 TC-002·005 600000ms, TC-003 1800000ms, TC-011 330000ms 를 `it` 셋째 인자로만 줬다. 렌더가 많은 jsdom TC 는 파일 머리 `vi.setConfig` 로 올렸다.
- B 임시 worktree(`.worktrees/wt-three-js-bucket-TASK-0d-base`)는 덤프에만 썼다. QA 쓰기 범위 밖이라 이 task 에서 지우지 않는다.
- TC-003 은 B 를 `tmpdir()` 아래 `three-js-bucket-ref-<sha>` worktree 로 받는다. sha 별 캐시라 다음 실행이 설치·빌드를 건너뛴다. 지우는 코드는 두지 않았다.
