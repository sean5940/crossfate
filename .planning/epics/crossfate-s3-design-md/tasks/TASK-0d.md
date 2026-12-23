<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: crossfate-s3-design-md
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: high
implements: []
tested-by: []
authors: [TC-crossfate-s3-design-md-001, TC-crossfate-s3-design-md-002, TC-crossfate-s3-design-md-003, TC-crossfate-s3-design-md-004, TC-crossfate-s3-design-md-005, TC-crossfate-s3-design-md-006, TC-crossfate-s3-design-md-007, TC-crossfate-s3-design-md-008, TC-crossfate-s3-design-md-009, TC-crossfate-s3-design-md-010, TC-crossfate-s3-design-md-011, TC-crossfate-s3-design-md-012, TC-crossfate-s3-design-md-013, TC-crossfate-s3-design-md-014, TC-crossfate-s3-design-md-015, TC-crossfate-s3-design-md-016]
decided-by: [ADR-0078]
input-docs:
  - .planning/epics/crossfate-s3-design-md/brief.md
  - .planning/epics/crossfate-s3-design-md/context/TASK-0d.md
  - .planning/epics/crossfate-s3-design-md/context/TASK-1.md
  - .planning/epics/crossfate-s3-design-md/context/TASK-3.md
  - .planning/epics/crossfate-s3-design-md/context/TASK-4.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 이 에픽 인수 시험(TC-001~016), 빌드 셋 실행 환경, 새 배치로 깨질 앞 에픽 시험 고치기

## 1. 목적

테스트 계획의 TC 열여섯을 문장 그대로 인수 시험으로 옮긴다. 시험은 TASK-0a 스텁 위에서 컴파일되고 assertion 으로 red 다. 보존 TC 둘(008·011)은 처음부터 green 이다. 새 배치와 산통 때문에 기대값이 바뀌는 앞 에픽 인수 시험도 구현 앞에서 고친다. 엔지니어 PR 은 QA 소유 시험을 고칠 수 없기 때문이다.

- 연결되는 brief 능력: AC-crossfate-s3-design-md-001~008 의 자동 판정.
- 끝나면: CIC-0002 가 이 에픽 시험을 돌리고, 구현 task 가 자기 `tested-by` TC 를 green 으로 바꾼다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `test/acceptance/crossfate-s3-design-md/`. 구현 task 경계대로 파일을 나눈다.

    | 파일 | TC | green 으로 만드는 task |
    |---|---|---|
    | `tokens.test.ts` | 002 | TASK-1 |
    | `home.test.ts` | 003·004·011 | TASK-1 |
    | `omikuji-scene.test.ts` | 005·006·012·013 | TASK-3 |
    | `omikuji-result.test.ts` | 007·016 | TASK-3 |
    | `all-screens.test.ts` | 001·009·010·014·015 | TASK-4 |
    | `indexed-pages.test.ts` | 008 | TASK-4 |

  - 같은 디렉토리의 `helpers.ts`(`extractIndexedText`·`linkTargets`)와 `support/`: `EPIC_ROOT_COMMIT`, `PUBLIC_SCREENS`, `CALM_MARKERS`, 판별 색 표, 대비 쌍 기대표 A·B, 기능 입구 기대표, 시험용 D1 고정 기록. 값의 원본은 `impl/TASK-0a.md` 확인표와 brief 4.5(DESIGN.md v5 사본)다.
  - `test/acceptance/three-js-bucket/web-server.ts`: 배포 전 빌드(`startProductionWeb({ ref })`)는 이미 있다. 시험 빌드(글 늘림·장면 탐침)를 다른 산출 디렉토리와 포트로 띄우는 선택 칸을 더한다.
  - 기대값이 바뀌는 앞 에픽 시험(test-plan 5절). 대신 보는 TC 가 있는 단언은 지우고 나머지 단언은 남긴다.
    - 첫 화면: `epic-20261102`, `ko-omikuji-2026-11`, `newyear-screens` 의 첫 화면 입구 단언, `omikuji-draw*` 의 `layout` 단언
    - calm: `epic-20261119`·`epic-20261119-i2` 의 `tc-001-calm-source`, `epic-20261119-i3` 의 calm 단언
    - 뽑기·결과: `epic-20261220`(`render`·`result`·`draw-flow`), `epic-20261220-i2`(`draw-page`·`result`)의 육각 상자·쪽지·크기·`svg_only` 단언
    - 옛 토큰: `epic-20261122/slot-and-tokens`, `epic-20261104/task3-pastel`
- 명시적 제외 (non-goals): 제품 코드, `apps/web/test-support/`, `apps/web/**/__tests__/`(엔지니어 소유), 렌더 스냅숏 다시 뽑기(그 화면을 바꾸는 구현 task 몫), 궁합 공유 상자의 「다시 결제해야 해요」 문구.
- 건드리면 회귀 나는 것: 뽑기 동작 흐름·하루 세 번·첫 청크 three 0개 시험, 무료 열기 시험, i2 의 앞 증분 기록 보존 시험(epic-20261220-i2 REQ-003), 기존 `startProductionWeb` 호출부.

## 3. 의존성

- 선행 task: TASK-0a(스텁, 시험 빌드 스크립트, 확인표)
- 외부 자원·결정: 없음. `@axe-core/playwright` 와 `playwright` 는 루트 devDependency 에 이미 있다.

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/crossfate-s3-design-md --reporter=default` 에서 TC-crossfate-s3-design-md-001~007·009·010·012~016 열넷이 모두 돌고 모두 assertion 으로 실패한다. import 실패·`TypeError`·수집 실패는 0건이다. TC 마다 실패 까닭 한 줄을 PR 본문에 붙인다.
- [ ] V2: 같은 실행에서 승인된 테스트 계획이 `baseline: green` 을 단 TC-crossfate-s3-design-md-008·011 은 green 이다.
- [ ] V3: `git grep -n "it('TC-crossfate-s3-design-md-\|it(\"TC-crossfate-s3-design-md-" -- test/acceptance/crossfate-s3-design-md` 로 센 TC 이름이 001~016 마다 정확히 하나이고 2절 표의 파일에 있다.
- [ ] V4: 이벤트 TC 가 analytics-spec 의 이벤트를 본다. TC-004 는 `home_view`·`home_card_click`, TC-005 는 `omikuji_render`·`omikuji_draw`, TC-012 는 `omikuji_render`(`render`=`fallback`)를 단언한다(plan-qa-06).
- [ ] V5: 기대값을 구현 상수에서 가져오지 않는다. 판별 색 표의 hex 가 brief 4.5 「한국 판 색 역할」·「한국 판 다크 쌍」 표와 같고, `git grep -n "KR_TOKENS\|SANTONG_SCENE\|HOME_LAYOUT" -- test/acceptance/crossfate-s3-design-md/support` 가 0줄이다.
- [ ] V6: 고치거나 지운 앞 에픽 단언마다 「파일, 옛 단언, 대신 보는 TC」 표를 PR 본문에 둔다. 대신 보는 TC 가 없는 단언을 지운 것은 0건이다.
- [ ] V7: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다. 인수 시험은 `corepack pnpm test --exclude '**/acceptance/**'` 로 빠진다.
- [ ] V8: `git diff --name-only epic/crossfate-s3-design-md...HEAD` 가 `test/acceptance/`·`integration_test/acceptance/`·루트 시험 설정 밖을 건드리지 않는다.

층: widget(TC-002)·integration(나머지 열다섯), CIC-0002.

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md

- TC 원문은 green 으로 만드는 구현 task 의 context 에 한 번씩만 실었다. 이 task 는 `context/TASK-1.md`·`TASK-3.md`·`TASK-4.md` 의 TC 원문과 `context/TASK-0d.md` 의 공통 규칙을 함께 읽는다.
- 기본 갈래: 배포 전 빌드의 머리·바닥에는 `data-frame-chrome` 표지가 없다. 그대로 견주면 TC-008 이 첫날부터 red 다. `extractIndexedText` 가 두 빌드 모두에서 확인표 9번의 머리·바닥 요소도 빼게 한다(ADR-0078 2.7 마지막 문장, test-plan 판단 3).
- 승인 조건(2026-12-22 S3 디자인 승인): 바닥 링크 이름은 지금 운영 이름을 그대로 둔다. 한국어는 「취소·환불 정책」 이고 영어는 「Cancellation & Refund Policy」 다. 승인 질문이 구현할 때 지금 이름으로 되돌리겠다고 밝혔고 사용자가 승인했다. 그래서 TC-crossfate-s3-design-md-003 은 바닥 링크가 이 이름이고 대상이 `/legal/refund` 로 끝나는지 본다. 「결제」·「환불」(영어 `payment`·`refund`·`checkout`) 0개 검사에서는 그 링크 요소 하나의 글만 뺀다. 다른 곳은 그대로 센다. 시험 머리 주석에 이 조건을 적는다.
- 기본 갈래: `/ko` 와 `/ko/omikuji` 가 접두어 없는 주소로 옮겨 가면 옮겨 간 뒤의 화면을 잰다. 링크 대상은 `publicPath` 규칙으로 맞춘 경로끼리 견준다(test-plan TC-004 「언어 접두」).
- 기본 갈래: 큰 글자 3:1 예외는 brief 4.5 가 허용하므로 TC-001 에서 쓴다.
- 기본 갈래: Rapier 가 Node 에서 돌면 TC-013 은 Node 갈래로만 돌고 탐침 빌드를 만들지 않는다. 동작 칸은 `action: 'shake' | 'hold'` 다(TASK-0a).
- 기본 갈래: 공통 머리 단언에는 다른 task 가 채울 상수 값을 넣지 않는다(plan-qa-07).
- 실행이 무겁다. 운영·배포 전·글 늘림 빌드를 실행 한 번에 한 번씩만 만들어 여러 TC 가 함께 쓴다(test-plan 4절).
