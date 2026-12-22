<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: dropped
epic-key: reading-accuracy-fix
task-id: TASK-2
deps: [TASK-1]
kind: impl
owner_function: qa
risk: medium
implements: []
derived: true
derived-reason: 새 계산으로 값이 바뀌어 깨지는 앞 에픽 인수 시험의 기대값을 맞추는 QA 후속이다. 상류 REQ 가 아니라 TASK-1 의 결과에서 나온다(ADR-0073 3절 Negative).
tested-by: [TC-reading-accuracy-fix-009, TC-reading-accuracy-fix-016]
authors: []
decided-by: [ADR-0073]
input-docs:
  - .planning/epics/reading-accuracy-fix/brief.md
  - .planning/epics/reading-accuracy-fix/context/TASK-2.md
  - .planning/epics/reading-accuracy-fix/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 앞 에픽 인수 시험 기대값 맞추기와 통합 흐름 확인

## 1. 목적

TASK-1 이 유형 키·시기 문장·지지 십신·태국 요일·달 황경을 바꾸면 앞 에픽 인수 시험 가운데 바뀐 값을 글자로 박은 것이 red 가 된다. 그 기대값을 새 계산과 재생성 자료에 맞춘다. 마지막 task 로서 에픽 전체 인수 명령과 검색·화면 정적 검사를 본다.

- 연결되는 brief 능력: REQ-reading-accuracy-fix-005·006 의 회귀 보존(테스트 계획 5절).
- 끝나면: CIC-0002 전체가 이 에픽과 앞 에픽 모두 green 이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 앞 에픽 인수 시험 가운데 TASK-1 PR 본문의 깨진 시험 목록. 후보는 `test/acceptance/epic-20261116{,-i2,-i3,-i4}/regression.test.ts`, `test/acceptance/epic-20261116-i3/type-page-view-events.test.tsx`, `test/acceptance/e2-e3-54-23/task2-golden.test.tsx` 와 `__golden__/extract/*`, `integration_test/acceptance/type-intro-pages-32/task1-type-page.test.ts`, `integration_test/acceptance/epic-20261116/subtype-coverage.test.ts`, `integration_test/acceptance/epic-20261116-i4/{type-page-overlap,four-pages}.test.ts`, `integration_test/acceptance/epic-20261116-i3/env.test.ts`, `integration_test/acceptance/e2-e3-54-23/task2-type-stability.test.ts`.
- 명시적 제외: 제품 코드와 재생성 자료(TASK-1). 이 에픽 인수 시험의 단언 바꾸기. 시험을 건너뛰기(`skip`)·지우기로 green 만들기. 앞 에픽 시험이 지키던 규칙(주소 목록·이벤트·문체·가드) 자체를 느슨하게 하기.
- 건드리면 회귀 나는 것: 이 에픽 TC 스물, ADR-0019 다시 쓰기 가드.

## 3. 의존성

- 선행 task: TASK-1(새 계산과 재생성 자료, PR 본문의 깨진 시험 목록).
- 외부 자원·결정: 없음.

## 4. 검증 기준

- [ ] V1: CIC-0002 명령 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json` 이 실패 0 이다. 바꾸기 전보다 건너뜀 수가 늘지 않았다.
- [ ] V2: 고친 시험마다 기대값의 새 출처(재생성 파일·새 계산 함수·TASK-1 영향 보고)를 PR 본문 표에 한 줄씩 적는다. 기대값을 시험 대상 구현에서 그대로 읽어 자기 자신과 견주는 꼴로 바꾸지 않았다.
- [ ] V3: `git diff --stat epic/reading-accuracy-fix...HEAD -- packages apps .github test/acceptance/reading-accuracy-fix` 가 비어 있다.
- [ ] V4: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다.
- [ ] V5: `corepack pnpm --filter @crossfate/web cf:build` 뒤 `~/.ai-config/rust-bin/aic-seo-static apps/web/.open-next --base-url https://crossfate.app` 가 0건이다.
- [ ] V6: `~/.ai-config/rust-bin/aic-ui-lint apps/web` 가 0건이다.

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md

- 기본 갈래: 앞 에픽 시험이 자·사·오·해 밖 지지 십신, 시각 없는 태국 요일, 태양 황경·상승궁, 유형 페이지 주소 목록이 바뀌었다고 실패하면 기대값을 고치지 않는다. 그것은 TASK-1 의 회귀다. 시험 이름과 차이를 PR 본문에 적고 `BLOCK_REASON=spec_gap` 으로 멈춘다(ADR-0073 1절 제약, 테스트 계획 5절).
- 기본 갈래: 렌더 스냅숏(`__golden__`)을 TASK-1 이 `owns.qa.snapshots` 규칙으로 이미 다시 뽑았으면 다시 뽑지 않는다.
- 기본 갈래: `aic-seo-static`·`aic-ui-lint` 가 이 에픽이 건드리지 않은 파일에서 위반을 내면 그 줄을 PR 본문에 적고 고치지 않는다(이 에픽은 화면·검색 파일을 바꾸지 않는다, PRD 3·5절).
- 나눈 까닭: 앞 에픽 인수 시험은 QA 소유(`owns.qa.source`)라 엔지니어 TASK-1 PR 이 고치면 `scope_violation` 이다. 이 에픽 TC 는 그 시험에 기대지 않아 TASK-1 이 이 task 없이 green 이 된다.

### blocked 사유 (2026-12-22)

멈춘 이유: PR 이 이 task 역할의 소유 범위 밖이나 다른 역할 소유 경로를 바꿨다(또는 세션이 메인 체크아웃·상태를 바꿨다) (`scope_violation`)
재개 조건: 범위 밖 변경을 PR 에서 빼거나 소유 역할의 task 로 옮긴 뒤 todo 로 되돌린다
근거: PR #1042 · head 859fbe2 · scope: {"foreign": [{"evidence": "harness_write:hw-20261222125647-68382-928cb72c", "kind": "cross_epic", "path": "epics/crossfate-s3-design-md/questions.md", "repo": "product"}, {"evidence": "harness_write:hw-20261222131629-4755-641f4bea", "kind": "cross_epic", "path": "epics/epic-20261220-i2/discoveries.md", "repo": "product"}, {"evidence": "harness_write:hw-20261222124821-34215-24f8c65a", "kind": "cros… · 검증: sdlc_task_verify (2026-12-22)

### 검토 지적 재작업 (2026-12-22)

무슨 일: 독립 검토의 차단 finding 이 반증에서 살아남았다. 막지 않고 task 를 todo 로 되돌렸다(재작업 1/2회째)
다음: 이 task 를 집은 워커가 열린 PR #1042 가지를 이어 받아 아래 지적을 고친 커밋을 push 한다. 지적이 구현 문서·PR 본문의 기록과 실제가 어긋난다는 것이면 기록을 사실대로 고친다. 지적이 틀렸다고 판단하면 코드를 바꾸지 말고 구현 문서 6절에 반박 근거(파일·줄·명령 출력)를 적은 커밋을 push 한다
근거: PR #1042 · head 859fbe2 · 검증: sdlc_task_verify (2026-12-22)
- F1 · build-engineer-01 · 차단 · 문서결함
  task TASK-2.md:50 V1 requires the CIC-0002 full acceptance command to finish with 0 failures. The producer's own impl/TASK-2.md:31-32 (pr.diff:31-32) says "V1 은 충족하지 못했다. 인수 시험 전체에서 75건이 실패한다" and "7건은 고친 계산 때문에 새로 실패한다". The self-verification table (pr.diff:43) also says "V1 미충족 · 실패 85건에서 75건으로". Task N section line 61 says that when a prior-epic test fails because of TASK-1, the producer should report it as BLOCK_REASON=spec_gap and stop. This PR presents the task as done anyway, so V1, which the task states explicitly, is not met. Neither the verify result nor unblock.md has a decision that waives V1.

### blocked 사유 (2026-12-22)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: 멈춘 이유: F1(build-engineer-01) — V1은 인수 시험 실패 0을 요구하지만 75건이 실패하고, 그중 새 실패 7건은 V3과 QA 소유 범위 밖인 `apps/web/test-support/__fixtures__` 기준 파일 세 개를 다시 뽑아야 풀린다. 기준 파일을 다시 뽑는 엔지니어 task와, 전부터 실패하던 68건의 처리 또는 V1  · 세션 16ff06da-8c36-4f0a-8c75-6bd8196a4f08 · 기록: ultra_run_one (2026-12-22)
