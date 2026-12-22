<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: reading-accuracy-fix
task-id: TASK-4
deps: [TASK-3]
kind: impl
owner_function: qa
risk: medium
implements: []
derived: true
derived-reason: 새 계산으로 깨지는 앞 에픽 인수 시험의 기대값 맞추기와 덤프 부동소수 비교 규칙(Q-reading-accuracy-fix-02 답) 반영이다. TASK-2 를 대신하고 V1 을 Q-reading-accuracy-fix-03 답대로 바꿨다.
tested-by: [TC-reading-accuracy-fix-002, TC-reading-accuracy-fix-009, TC-reading-accuracy-fix-010, TC-reading-accuracy-fix-016]
authors: [TC-reading-accuracy-fix-002, TC-reading-accuracy-fix-010]
decided-by: [ADR-0073]
input-docs:
  - .planning/epics/reading-accuracy-fix/brief.md
  - .planning/epics/reading-accuracy-fix/context/TASK-4.md
  - .planning/epics/reading-accuracy-fix/context/TASK-0d.md
related: [TASK-2]
supersedes: [TASK-2]
superseded-by: null
---

# TASK-4: 덤프 부동소수 비교 규칙 반영과 앞 에픽 인수 시험 기대값 맞추기, 통합 흐름 확인

## 1. 목적

세 가지를 한다.

- TC-reading-accuracy-fix-002·010 시험이 덤프의 부동소수 값을 `Object.is` 대신 차이 `1e-9` 이하로 견주게 고친다(테스트 계획 1절 비교 규칙, ADR-0073 2.12). 지금은 CI(Linux x64)에서만 실패한다.
- TASK-1·3 뒤에도 앞 에픽 인수 시험에 남은 새 실패의 기대값을 새 계산과 다시 뽑은 기준 파일에 맞춘다.
- 마지막 task 로서 에픽 시작 커밋 `1d9abb11` 과 견준 전체 인수 결과, 검색·화면 정적 검사를 본다.

TASK-2(dropped)를 대신한다. TASK-2 의 V1 「전체 인수 시험 실패 0」 은 에픽 시작 전부터 실패하던 68건 때문에 설 수 없었다. 기준 파일 재추출은 엔지니어 소유라 TASK-3 으로 옮겼다(Q-reading-accuracy-fix-03).

- 연결되는 brief 능력: AC-reading-accuracy-fix-001·005 의 비교 정밀도, REQ-reading-accuracy-fix-005·006 의 회귀 보존(테스트 계획 5절).
- 끝나면: 이 에픽 TC 스물이 맥과 CI 두 환경에서 green 이다. 에픽이 앞 에픽 시험에 새로 만든 실패가 0 이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정)
  - `test/acceptance/reading-accuracy-fix/timing.test.ts`(TC-002), `test/acceptance/reading-accuracy-fix/sky.test.ts`(TC-010)
  - TASK-3 PR 본문과 V1 비교에서 나온 앞 에픽 인수 시험. 후보는 `test/acceptance/epic-20261116{,-i2,-i3,-i4}/`, `test/acceptance/e2-e3-54-23/`(`__golden__/extract/*` 포함), `integration_test/acceptance/{type-intro-pages-32,epic-20261116*,e2-e3-54-23}/`
  - `.planning/epics/reading-accuracy-fix/impl/TASK-4.md`(구현 문서, 1d9abb11 대비 실패 표)
- 명시적 제외: 제품 코드와 기준 파일·재생성 자료(`apps`·`packages`, TASK-1·3). 이 에픽 인수 시험 가운데 위 두 파일 밖. 두 파일에서도 정수·글자 값의 완전 일치 비교. `.github/`. 시험을 `skip`·지우기로 green 만들기. 앞 에픽 시험이 지키던 규칙(주소 목록·이벤트·문체·가드) 자체를 느슨하게 하기.
- 건드리면 회귀 나는 것: 이 에픽 TC 스물, ADR-0019 다시 쓰기 가드, 같은 기계 바이트 비교(TC-012·013).

## 3. 의존성

- 선행 task: TASK-3(다시 뽑은 기준 파일 셋, PR 본문의 남은 실패 목록).
- 외부 자원·결정: 없음.

## 4. 검증 기준

- [ ] V1: CIC-0002 명령 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json` 을 이 브랜치 머리와 에픽 시작 커밋 `1d9abb11` 에서 각각 돌린다. 1d9abb11 은 `git worktree add` 로 연 별도 worktree 에서 돌린다. 다음 셋을 모두 만족한다.
  - 1d9abb11 에서 통과하던 시험 가운데 머리에서 실패하는 것이 0 이다.
  - 머리의 건너뜀 수가 1d9abb11 보다 많지 않다.
  - 1d9abb11 에서도 실패하던 시험은 구현 문서 표에 한 줄씩 적는다. 칸은 시험 이름, 1d9abb11 실패 이유, 머리 실패 이유다. 그 시험을 지우거나 건너뛰지 않는다.
- [ ] V2: 위 표에서 epic-20261116 TC-004, epic-20261116-i2 TC-006, epic-20261116-i3 TC-003 셋은 머리의 실패 자리(실패한 단언 줄)가 1d9abb11 과 같다. 다르면 이 에픽이 바꾼 값 때문이므로 기대값을 새 출처로 고쳐 1d9abb11 의 실패 자리로 되돌린다.
- [ ] V3: `corepack pnpm exec vitest run test/acceptance/reading-accuracy-fix` 에서 TC-reading-accuracy-fix-001~020 이 모두 green 이다. `git grep -n "1e-9" -- test/acceptance/reading-accuracy-fix/timing.test.ts test/acceptance/reading-accuracy-fix/sky.test.ts` 가 두 파일 모두에서 1줄 이상이다.
- [ ] V4: `git diff --stat epic/reading-accuracy-fix...HEAD -- packages apps .github` 가 비어 있다. `git diff --name-only epic/reading-accuracy-fix...HEAD -- test/acceptance/reading-accuracy-fix` 는 `timing.test.ts`·`sky.test.ts` 둘만 낸다.
- [ ] V5: 고친 앞 에픽 시험마다 기대값의 새 출처를 PR 본문 표에 한 줄씩 적는다. 출처는 TASK-3 기준 파일, TASK-1 재생성 파일, 새 계산 함수 가운데 하나다. 기대값을 시험 대상 구현에서 그대로 읽어 자기 자신과 견주는 꼴로 바꾸지 않았다.
- [ ] V6: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다.
- [ ] V7: `corepack pnpm --filter @crossfate/web cf:build` 뒤 `~/.ai-config/rust-bin/aic-seo-static apps/web/.open-next --base-url https://crossfate.app` 가 0건이고 `~/.ai-config/rust-bin/aic-ui-lint apps/web` 가 0건이다.

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md

- 비교 규칙(`context/TASK-4.md` 1절): 부동소수 한도 `1e-9` 는 시험 파일에 숫자 상수로 적는다. 각도는 원 위의 거리 `min(|a − b|, 360 − |a − b|)` 로 잰다. 실패 메시지에 한도를 넘은 첫 표본(시각)·두 값·차이를 적는다. TC-002 의 부호(양·0·음) 비교는 그대로 둔다. 도움 함수를 `apps/web/test-support` 에 더하지 않는다(ADR-0073 2.12).
- 기본 갈래: PR #1042(TASK-2 가지)에 이미 고친 앞 에픽 시험이 있으면 `git fetch` 로 그 가지를 받아 `git diff` 로 보고 이 브랜치에 다시 적는다. 이 브랜치는 `epic/reading-accuracy-fix` 머리에서 새로 딴다. 그 가지를 머지하지 않는다. 새 기준 파일로 필요 없어진 고침은 옮기지 않는다.
- 기본 갈래: 1d9abb11 실패 목록을 이미 적은 기록(PR #1042 구현 문서)이 있으면 그 목록을 출발점으로 쓴다. 그래도 V1 대로 1d9abb11 에서 한 번 돌려 확인한다. 이 일감은 다음 증분 몫이라 구현 문서 표가 그 기록이다(Q-reading-accuracy-fix-03).
- 기본 갈래: 앞 에픽 시험이 바꾸면 안 되는 값 때문에 실패하면 기대값을 고치지 않는다. 그 값은 자·사·오·해 밖 지지 십신, 시각 없는 태국 요일, 태양 황경·상승궁, 유형 페이지 주소 목록, 이벤트다. 시험 이름과 차이를 PR 본문에 적고 `BLOCK_REASON=spec_gap` 으로 멈춘다. 이것은 TASK-1·3 의 회귀이고 이 에픽의 제약 위반이다(ADR-0073 1절 제약, 테스트 계획 5절).
- 기본 갈래: 렌더 스냅숏(`__golden__`)이 새 값으로 깨지면 그 스냅숏을 다시 뽑는다. 이 task 가 앞 에픽 시험을 고치는 QA task 다(INDEX N절 사람 대기 5).
- 기본 갈래: `aic-seo-static`·`aic-ui-lint` 가 이 에픽이 건드리지 않은 파일에서 위반을 내면 그 줄을 PR 본문에 적고 고치지 않는다(이 에픽은 화면·검색 파일을 바꾸지 않는다, PRD 3·5절).
- 남은 위험: V1 은 전체 인수 명령을 두 번 돈다(한 번 30분 안팎). task 시간 상한(3600초)에 가깝다. 1d9abb11 판은 먼저 백그라운드 없이 한 번 돌려 리포트를 `impl/` 밖 임시 경로에 남기고 머리 판과 견준다.
