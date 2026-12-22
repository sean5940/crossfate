<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: reading-accuracy-calendar
task-id: TASK-2
deps: [TASK-1]
kind: impl
owner_function: qa
risk: medium
implements: []
tested-by: [TC-reading-accuracy-calendar-007, TC-reading-accuracy-calendar-011, TC-reading-accuracy-calendar-012, TC-reading-accuracy-calendar-013]
authors: []
derived: true
derived-reason: 이 에픽의 바뀐 계산 값 때문에 깨지는 앞 에픽 인수 시험(QA 소유)을 고치고 배포 전 정적 검사를 묶는 통합 흐름 task
decided-by: [ADR-0080]
input-docs:
  - .planning/epics/reading-accuracy-calendar/brief.md
  - .planning/epics/reading-accuracy-calendar/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 앞 에픽 인수 시험의 바뀐 기대값 맞춤과 통합 흐름 확인

## 1. 목적

TASK-1 이 바꾼 값(태국 세 요일 피할 색, 음력일, 이력·경도·23시 기둥, 다시 뽑은 유형 자료)을 글자로 단언하던 앞 에픽 인수 시험을 새 기준에 맞춘다. 앞 에픽 시험은 QA 소유라 엔지니어 task 가 고치면 `scope_violation` 이다. 마지막 통합 흐름으로 운영 빌드와 SEO·UI 정적 검사를 확인한다.

- 연결되는 brief 능력: REQ-reading-accuracy-calendar-006(바뀐 결과를 손으로 고치지 않고 다시 뽑은 자료로 받는다)의 회귀 마감.
- 끝나면: 에픽 브랜치에서 인수 시험 전체가 시작 커밋 대비 새 실패 없이 돈다. 배포 직전 검사가 0건이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `test/acceptance/` 아래 앞 에픽 디렉토리 가운데 TASK-1 V6 표가 바뀐 값 탓이라 적은 시험 파일과 그 fixture. 예상 자리는 `test/acceptance/reading-accuracy-fix/`(saju·thai·timing·regeneration)와 `test/acceptance/epic-20261115/pillars.test.ts` 다.
- 명시적 제외: 제품 코드·`apps/web/test-support/`(엔지니어 소유). 이 에픽 인수 시험(TASK-0d 몫). 앞 에픽 바꾸기 전 덤프(`test/acceptance/reading-accuracy-fix/fixtures/base-dump.json`)는 그 에픽 기준이라 다시 뽑지 않는다.
- 건드리면 회귀 나는 것: 앞 에픽 TC 의 뜻. 기대값만 이 에픽 기준(테스트 계획 1.2~1.5, ADR-0080)으로 바꾸고 단언을 지우거나 넓히지 않는다.

## 3. 의존성

- 선행 task: TASK-1(바뀐 값과 V6 실패 표).
- 외부 자원·결정: 없음.

## 4. 검증 기준

- [ ] V1: 이 task 머리와 에픽 시작 커밋 `b1dddedb`(`git worktree add` 로 띄운 트리)에서 `corepack pnpm test test/acceptance integration_test/acceptance` 를 돌린다. 시작 커밋에서 통과하던 시험 가운데 이 task 머리에서 실패하는 것이 0 이고 skip 수가 늘지 않는다. 시작 커밋에서 이미 실패하던 시험은 표로 impl 문서에 적는다.
- [ ] V2: 고친 앞 에픽 시험마다 바꾼 기대값과 그 근거(이 에픽 테스트 계획 표 행이나 ADR-0080 절)를 impl 문서 표에 적는다. `git diff epic/reading-accuracy-calendar...HEAD -- test/acceptance` 에서 지워진 `expect(` 줄 수와 더해진 `expect(` 줄 수가 같다(단언을 빼지 않았다).
- [ ] V3: `corepack pnpm test test/acceptance/reading-accuracy-calendar` 에서 TC-reading-accuracy-calendar-007·011·012·013 을 포함한 이 에픽 TC 가 모두 green 이다.
- [ ] V4: 운영 빌드와 배포 전 검사. `corepack pnpm --filter @crossfate/web release:build` 가 종료 코드 0 이다. 이어서 `~/.ai-config/rust-bin/aic-seo-static apps/web/.open-next --base-url https://crossfate.app` 가 0건, `~/.ai-config/rust-bin/aic-ui-lint apps/web` 이 0건이다.
- [ ] V5: `git diff --stat epic/reading-accuracy-calendar...HEAD` 의 경로가 모두 `test/acceptance/` 아래다.

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md

- 기본 갈래: TASK-1 V6 표에 바뀐 값 탓 실패가 하나도 없으면 V2 는 「고친 시험 없음」 으로 적고 V1·V3·V4 만 확인한다(이 task 를 빈 PR 로 끝내도 된다).
- 기본 갈래: 앞 에픽 시험이 렌더 스냅숏(`__golden__`)만 비교해 깨졌으면 이 task 가 다시 뽑는다. `owns.qa.snapshots` 가 없으면 QA 소유 `test/acceptance/**` 안이라 그대로 고칠 수 있다(sdlc-plan 처리 절차 4).
- 기본 갈래: 바뀐 값 탓인지 가리기 어려운 실패는 `NO_CORRECTIONS` 로 같은 입력을 돌려 시작 커밋 값이 나오는지 본다. 나오면 바뀐 값 탓이다(ADR-0080 2.7).
- `--base-url` 은 앞 에픽 통합 task 와 같은 운영 주소다.
