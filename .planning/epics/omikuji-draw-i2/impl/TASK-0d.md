<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: omikuji-draw-i2
task-id: TASK-0d
input-docs:
  - .planning/epics/omikuji-draw-i2/brief.md
  - .planning/epics/omikuji-draw-i2/tasks/TASK-0d.md
  - .planning/epics/omikuji-draw-i2/context/TASK-0d.md
  - .planning/epics/omikuji-draw-i2/context/TASK-0a.md
  - .planning/epics/omikuji-draw-i2/context/TASK-1.md
  - .planning/epics/omikuji-draw-i2/context/TASK-2.md
  - .planning/epics/omikuji-draw-i2/context/TASK-3.md
related:
  - .planning/epics/omikuji-draw-i2/impl/TASK-0a.md
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 자동 TC 스물의 인수 시험, env 시험, 앞 증분 미룬 AC 시험 걷기, 앞 에픽 인수 시험 기대값 맞춤

## 판정 요약

- 만드는 것: 화면 변화 없음. `test/acceptance/omikuji-draw-i2/` 아래에 TC 파일 여덟과 env 시험 둘, 도우미 `support/` 를 둔다. 앞 증분 미룬 AC 시험(TC-omikuji-draw-005·006·008~015)을 걷고 이벤트 값 표·해요체 출처·처리방침 판 목록을 글자로 견주는 앞 에픽 인수 시험에 이 에픽 항목만 더한다.
- 지금 판정할 것: 없음. task V·테스트 계획과 다르게 가는 결정이 없다.
- 남은 위험: (1) 이 PR 머지부터 TASK-1 머지까지 앞 에픽 인수 시험의 이벤트 값 표·처리방침 판 목록 단언이 CIC-0002 에서 red 다(task INDEX N절 남은 위험, 비필수 job). (2) QA 규칙상 구현 코드를 읽지 않고 시그니처(`context/TASK-0a.md` 3절)와 시험 세계(`apps/web/test-support/omikuji.ts`)만 본다. 스텁이 시그니처와 달라 import 가 깨지면 시험이 아니라 스텁 쪽 문제로 적는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: worktree 는 `origin/epic/omikuji-draw-i2`(`6eb92f8a`)에서 잘랐다. 선행 TASK-0a 는 PR #676 으로 머지됐다.
- A2: 인수 시험 실행은 CIC-0002 명령의 경로 인자판(`corepack pnpm test test/acceptance/omikuji-draw-i2`)에 `--reporter=json --outputFile=<저장소 밖>` 을 붙여 받고 결과는 Grep 으로 센다. 게이트 래퍼는 인수 경로를 빼고 돈다.
- A3: 「테스트 안 독립 상수」(단계·흉 문구 기준·공유 주소 꼴·시각)는 `support/constants.ts` 에 두고 시험 대상 심볼에서 끌어오지 않는다. 도우미는 시험 대상 심볼만 부른다.
- A4: 머리 단언은 그 파일의 TC 를 가진 task 와 TASK-0a 가 채우는 값만 견준다(INDEX 「TC 와 파일 배치」 표).
- A5: TC-019 의 `checkoutFlowScreenElement` 는 Source 에 있다(`test/acceptance/epic-20261102/golden-unchanged.test.tsx`). task N절 멈춤 조건은 성립하지 않는다.
- A6: 이 task 는 `apps/**` 를 고치지 않는다(V4).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 |
|---|---|---|
| `test/acceptance/omikuji-draw-i2/support/*` | 신규 | 공통 상수·도우미·대역 |
| `test/acceptance/omikuji-draw-i2/env.test.ts`·`env.test.tsx` | 신규 | 실행 환경 확인 |
| `test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts`·`task1-events.test.tsx` | 신규 | TC-004·007·013·020 / 016·017·019 |
| `test/acceptance/omikuji-draw-i2/task2-draw-server.test.ts`·`task2-draw-panel.test.tsx`·`task2-result.test.tsx`·`task2-events.test.tsx` | 신규 | TC-001·006·018 / 002·012 / 003·005 / 014·015 |
| `test/acceptance/omikuji-draw-i2/task3-burn-server.test.ts`·`task3-burn-ui.test.tsx` | 신규 | TC-008 / 009·010·011 |
| `test/acceptance/omikuji-draw/**`·`integration_test/acceptance/omikuji-draw/**` | 수정·삭제 | 미룬 AC 시험 걷기(context 3절 배치) |
| 앞 에픽 인수 시험(이벤트 값 표·해요체 출처·처리방침 판 목록) | 수정 | 이 에픽 항목만 더함 |

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 공통 도우미와 env 시험 | `support/*`·`env.test.ts`·`env.test.tsx` | env 시험 실패 0·건너뜀 0 |
| 2 | TASK-1 몫 TC 파일 | `task1-*` | 각 TC assertion red, TC-019 green |
| 3 | TASK-2 몫 TC 파일 | `task2-*` | 각 TC assertion red, TC-018 green |
| 4 | TASK-3 몫 TC 파일 | `task3-*` | 각 TC assertion red |
| 5 | 옛 미룬 AC 시험 걷기와 앞 에픽 기대값 맞춤 | `omikuji-draw/**`·앞 에픽 인수 시험 | V3·V4 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 |
|---|---|---|---|
| V1 | 1~4 | acceptance | `corepack pnpm test test/acceptance/omikuji-draw-i2` JSON 리포트에서 TC 열여덟 assertion 실패, TC-018·019 통과, `env:` 실패 0 |
| V2 | 2~4 | acceptance | TC 별 첫 실패 단언이 TASK-0a 값 머리 단언이 아니다 |
| V3 | 5 | acceptance | `corepack pnpm test test/acceptance integration_test/acceptance` 실패 이름을 base 리포트와 견줌 |
| V4 | 5 | static | TC-ID 집합·옛 TC 줄 수·`git diff --stat -- apps` 빈 출력 |
| V5 | 끝 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/omikuji-draw-i2` green |

## 5. 리스크·트레이드오프

- 옛 시험 도우미 `test/acceptance/omikuji-draw/support/browser-doubles.ts` 는 TC-omikuji-draw-001~004 가 쓰므로 고치지 않고 import 해 쓴다.
- 인수 경로는 typecheck·lint 범위 밖이라 타입 오류가 게이트에 걸리지 않는다. red 사유가 `TypeError` 가 아닌지는 JSON 리포트로 본다.

## 6. 자가검증 기록

| Batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 중 env 부분 충족 · acceptance `corepack pnpm test test/acceptance/omikuji-draw-i2` (66개 통과·실패 0·건너뜀 0·수집 오류 0). V1 의 TC 열여덟 red·TC-018·019 green 은 batch 2~4 몫이라 이 batch 에서는 대기 | skip: 이 batch 는 `apps/**` 를 바꾸지 않고 export 심볼 변경이 없다(`git diff --stat origin/epic/omikuji-draw-i2 -- apps` 빈 출력) | 안 돌림: 환경 확인 시험이라 되돌릴 판정 코드가 없다. 도우미 성질 단언(`pathOf`·`shareIdOf`·`pngSize`·fakeServer hold/offline 등)을 깨뜨려 보는 일은 하지 않았다 | 테스트: `test/acceptance/omikuji-draw-i2/env.test.ts`·`env.test.tsx` ← V1 — 케이스 66개(node 39·jsdom 27) / 결함 종류 다섯에는 해당하지 않는 환경 확인 시험<br>테스트 이름: 제목 66개 대조, 걸린 것 없음(`붙잡는다`·`가른다` 를 `보류한다`·`낸다` 로 고침)<br>케이스 판단: 시나리오 66개 = 케이스 66개, 모두 시험 환경·도우미 성질 확인으로 V1 env 항목에 대응<br>주석 문체: 직역·의인화·자리 0건 |

