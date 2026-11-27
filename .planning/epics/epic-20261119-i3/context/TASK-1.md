# TASK-1 정본 사본

워커는 Product 를 읽지 못하므로 이 task 가 따르는 TC 원문과 ADR 절을 그대로 옮겼다.

- 원본: `product:epics/epic-20261119-i3/test-plan.md` (입력 매니페스트 `git_blob` 656312941d8b71fa47b7ace356190896ad3da634)
- 원본: `product:decisions/adr/0052-close-i2-discoveries.md` (`git_blob` 191d2ec8b103b8f4f550a9562d1985c71d90cbf7)
- 원본: `product:epics/epic-20261119-i3/prd.md` (`git_blob` 6cc7988d4824f91aa8632dbc27e099f7a0e22d4c)

## 1. TC 원문(테스트 계획 2절 사본)

### TC-epic-20261119-i3-001 앞 증분 인수 시험 디렉터리 넷을 한 번 돌리면 실패·로딩 실패·건너뜀·todo 가 모두 0건이고 시험 수가 기준보다 줄지 않았다
verifies: AC-epic-20261119-i3-001; oracle: integration; baseline: green

- 전제: Node 환경(`// @vitest-environment node`). acceptance-run.ts 에서 `runAcceptanceDirs`·`OMIKUJI_ACCEPTANCE_BASELINE` 을 import 한다. `MUST = ['test/acceptance/omikuji-draw-i2', 'test/acceptance/omikuji-draw-i3', 'test/acceptance/omikuji-draw-i4', 'test/acceptance/omikuji-draw-i5']`(테스트 안 독립 상수). 먼저 `process.env.OMIKUJI_NESTED_RUN` 이 비어 있고 `OMIKUJI_ACCEPTANCE_BASELINE` 에 `MUST` 네 키가 모두 있으며 값이 1 이상의 정수인지 본다. 시험 제한 시간은 330000ms 로 준다(`timeoutMs` 보다 길게, ADR-0052 7절). 이 에픽의 디렉터리(`test/acceptance/epic-20261119-i3`)는 인자로 넘기지 않는다.
- 동작: `run = await runAcceptanceDirs(MUST, { timeoutMs: 300000 })` 를 한 번 부른다.
- 관측 결과: (1) `run.dirs` 가 `MUST` 와 같고 `run.perDir` 의 키가 정확히 그 넷이다. (2) 디렉터리마다 `failed` 0, `failedFiles` 0, `skipped` 0, `todo` 0 이고 `passed === total` 이며 `total` 이 `OMIKUJI_ACCEPTANCE_BASELINE` 의 그 디렉터리 값 이상이다(시험을 지워 통과시키지 않았다). (3) 합계도 `run.failed`·`run.failedFiles`·`run.skipped`·`run.todo` 가 0 이고 `run.failedNames`·`run.skippedNames` 가 빈 배열이다. 어긋나면 실패 메시지에 디렉터리와 `failedNames`·`skippedNames` 를 낸다.

### TC-epic-20261119-i3-002 뽑기 계보의 나머지 인수 시험 디렉터리 넷을 한 번 돌리면 실패와 로딩 실패가 0건이고 판정 기준이 기대는 이벤트 시험이 통과한 쪽에 있다
verifies: AC-epic-20261119-i3-002; oracle: integration; observes: EVT-epic-20261119-i3-03, EVT-epic-20261119-i3-04, EVT-epic-20261119-i3-05, EVT-epic-20261119-i3-07

- 전제: TC-001 과 같은 환경·import·제한 시간이고 머리 단언은 이 TC 안에서 `SHOULD` 네 키로 다시 한다. `SHOULD = ['test/acceptance/omikuji-draw', 'test/acceptance/epic-20261119', 'test/acceptance/epic-20261119-i2', 'integration_test/acceptance/omikuji-draw']`. 이벤트 시험 앞머리 `WATCH = ['TC-epic-20261119-i2-003', 'TC-epic-20261119-i2-005', 'TC-epic-20261119-i2-007']`(앞 증분 계획에서 차례로 `omikuji_draw` 의 `visit=first`·`return`, `omikuji_share_view`·`omikuji_share`, `checkout_view`·`purchase_button_click` 이 나는지 보는 TC 다). `node:fs` 로 저장소 루트의 `test/acceptance/epic-20261119-i2/` 아래 `.ts`·`.tsx` 파일 텍스트를 읽는다.
- 동작: (가) `run = await runAcceptanceDirs(SHOULD, { timeoutMs: 300000 })` 를 한 번 부른다. (나) 읽은 파일 텍스트에서 `WATCH` 의 각 앞머리가 나오는 횟수를 센다.
- 관측 결과: (가) `run.perDir` 의 키가 정확히 `SHOULD` 넷이고 디렉터리마다 `failed` 0, `failedFiles` 0 이며 `total` 이 `OMIKUJI_ACCEPTANCE_BASELINE` 의 그 디렉터리 값 이상이다. `run.failedNames` 가 빈 배열이다(건너뜀 수는 이 TC 가 0 을 요구하지 않는다. AC-002 는 실패 0건이다). (나) `WATCH` 의 각 앞머리가 파일 텍스트에 1번 이상 나오고, `run.failedNames`·`run.skippedNames` 에 그 앞머리로 시작하는 이름이 0개다(세 시험이 있고 실패도 건너뜀도 아니므로 통과했다). 어긋나면 실패 메시지에 `failedNames` 를 낸다.

## 2. 고치는 규칙(ADR-0052 2.1 사본)

- 고치는 규칙(PRD N절): 앞 증분 시험에서 바꾸는 기대값은 다섯 갈래뿐이다. ① 옛 Key 이름 → 지금 코드가 다는 Key. ② 응답 직후 이동 → 가짜 타이머를 `STAGE_MOTION` 합만큼 앞당긴 뒤 이동. ③ 흉 결과의 본편 길 → 흉에는 0개 단언, 보기·누름 이벤트 단언은 길·보통 단계 픽스처로(발견 4·8 의 나눔을 받아들인다). ④ 소진 때 남은 횟수 → 0. ⑤ 옛 확률표 → ADR-0047 2.1 표. 그 밖 단언을 지우거나 느슨하게 하지 않고 실패를 건너뜀으로 돌리지 않는다. 다섯 갈래로 고칠 수 없는 시험은 고치지 않고 발견 목록에 적는다. 기준 커밋의 건너뜀이 다섯 갈래로 풀리지 않으면 AC-001 을 지킬 수 없으므로 상류 결함으로 올린다.
- 담당: 시험 파일은 QA 소유 경로라 구현 task 가 고치지 않는다. 앞 증분 시험을 고치는 일은 새 TC 를 쓰는 task 와 다른 QA task 로 둔다. 같은 커밋에 넣으면 AC-001·002 를 보는 TC 가 쓰자마자 green 이 된다.
- 앱이 승인된 동작과 달라서 실패하는 시험이 나오면 시험이 아니라 앱을 구현 task 가 고친다.
- Key: 이번 증분은 화면 요소에 달린 Key 를 바꾸지 않는다(UXDR-0045 결정 4). `uxKeyE20261119I2`·`EPIC_20261119_I2_KEYS`(32개)·`MOVED_UX_KEYS` 는 ADR-0050 그대로다. 그래서 앞 증분 시험이 찾는 Key 는 이번에 하나도 움직이지 않는다. 시험 쪽 Key 도우미가 레지스트리 요소만 새 Key 로 바꾸는 방식(발견 9)과 `integration_test/acceptance/omikuji-draw/support/constants.ts` 한 줄(발견 5)은 받아들인다.

## 3. 판정 범위(ADR-0052 2.1 판정 사본)

must 는 `test/acceptance/omikuji-draw-i2`·`-i3`·`-i4`·`-i5` 네 디렉터리에서 실패 0·로딩 실패 0·건너뜀 0·`todo` 0(AC-001), should 는 `test/acceptance/omikuji-draw`·`test/acceptance/epic-20261119`·`test/acceptance/epic-20261119-i2`·`integration_test/acceptance/omikuji-draw` 네 디렉터리에서 실패 0·로딩 실패 0(AC-002)이다.

## 4. 이미 알려진 실패(PRD N절·ADR-0052 1절 요약)

- 앞 증분 테스트 보고(시험 대상 커밋 36c138d)는 기준 커밋에서도 fail 인 뽑기 계보 TC 로 `TC-epic-20261119-001` 하나만 적었다. `omikuji-draw-i2`~`i5` 의 TC 는 그 목록에 없었다.
- 소진 때 남은 횟수: 앞 증분 계획 TC-epic-20261119-i2-016 (라)의 「숫자 3 그대로」 는 옛 값이다. 소진 응답 뒤 값은 0 이다(④). 500·끊김에서 3 그대로인 것은 바뀌지 않는다.
- 다섯 갈래 밖의 예: 알약 클래스 이름 단언, `main` 의 첫 요소·첫 글자 순서 단언(서비스 이름 줄 때문에 깨질 수 있다).

## 5. 2026-11-27 재계획

- 원본: `product:epics/epic-20261119-i3/questions.md` (`git_blob` f3b6d1e0eb1db154564bbfaa49450e12f56c67b5) Q-epic-20261119-i3-01
- 지난 실행에서 `TC-epic-20261119-001`(`test/acceptance/epic-20261119/tc-001-calm-source.test.ts`)의 단언 (3) 세 라우트 틀 `data-calm="true"` 와 (5) 테마의 rounded calm 8px 토큰이 다섯 갈래 밖이라 멈췄다. 둘은 승인된 앱 동작이라 앱을 고치는 쪽으로 정했고 TASK-2 가 한다. 단언 (4) `rounded-full` 0건도 TASK-2 의 컨트롤 교체가 닫는다.
- 이 task 는 TASK-2 가 머지된 에픽 루트에서 시작한다. 그 시험 파일은 고치지 않는다. 시작할 때 그 시험이 아직 red 면 고치지 말고 어느 단언이 왜 남았는지 발견 목록에 적고 멈춘다(TASK-2 결함이다).
