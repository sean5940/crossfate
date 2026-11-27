<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-21
last-reviewed: 2026-11-27
status: todo
epic-key: epic-20261116-i3
task-id: TASK-2
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-epic-20261116-i3-001, UX-epic-20261116-i3-01]
tested-by: [TC-epic-20261116-i3-002, TC-epic-20261116-i3-003]
decided-by: [ADR-0049, UXDR-0031]
input-docs:
  - .planning/epics/epic-20261116-i3/brief.md
  - .planning/epics/epic-20261116-i3/context/TASK-2.md
  - .planning/epics/epic-20261116-i3/impl/TASK-0a.md
  - .planning/epics/epic-20261116-i3/impl/type-page-fix-targets.json
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 유형 페이지 32장의 한국어 성격·재물운 겹침 문장을 `TYPE_PAGE_FIXES_KO` 에 새로 쓴다

## 1. 목적

`typePageSentences`·`TYPE_PAGE_FIXES`·`typePageFixTargets`·`typePageOverlaps` 는 B 에 있다(TASK-0a 확인 1). 한국어 기록 `TYPE_PAGE_FIXES_KO` 는 `{}` 다. `typePageFixTargets('ko')` 가 낸 위치 420개마다 해요체 새 문장을 써서 한국어 겹침을 0 으로 만든다. 겹치지 않던 문장과 위치 밖 모든 것은 바꾸지 않는다. 화면이 이 자료를 읽게 잇는 일은 TASK-1, 영어는 TASK-3 이 한다.

- 연결되는 brief 능력 (Capability): REQ-epic-20261116-i3-001(AC-001 한국어 반쪽), UX-epic-20261116-i3-01(유형 페이지 성격·재물운 문장).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: TASK-1 이 들어온 판에서 한국어 유형 페이지 32장의 성격 절과 재물운 절에 다른 문장과 같은 문장이 없다. 나눌 수 없는 대유형의 한국어 개인 결과가 같은 문장을 따른다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `packages/narrate/src/subtypes/type-page-fixes-ko.ts`(문장 자료).
  - 한국어 문체 검사 입력 `apps/web/server/results/korean-sentences.ts`: `listKoreanResultSentences()` 출처에 `TYPE_PAGE_FIXES` 한국어 문장을 더한다(ADR-0049 2.1). 이미 들어 있으면 그대로 둔다.
  - 위치 목록: `impl/type-page-fix-targets.json` 의 `ko`(420개, 겹침 묶음 28. TASK-0a 확인 1).
  - 문장 쓰기 규칙: `context/TASK-2.md` 3절(ADR-0049 2.1 새 문장 조건, UX-epic-20261116-i3-01 2절). 해요체이고 고치는 자리 문장과 길이가 비슷하다. 단정 낱말(「반드시」·「틀림없이」·「확실히」)과 결과를 약속하는 문장을 쓰지 않는다. 같은 유형의 성격·재물운 성향과 그 자리의 뜻을 잇는다. 다른 모든 문장·세부형 문장 묶음과 정규화한 글이 같지 않다.
  - 작업 단위: 대유형 묶음(`TYPE_KEYS` 순서 앞 네 유형씩)마다 쓰고 커밋한다. 커밋마다 `typePageOverlaps()` 의 한국어 `page` 쌍이 줄었는지 본다.
  - 비인수 단위 시험 `type page fixes ko`(CIC-0001 에서 돈다): `TYPE_PAGE_FIXES_KO` 칸이 `typePageFixTargets('ko')` 위치와 정확히 같다(빠진 위치·더한 위치 0). 한국어 새 문장이 `findStyleViolations`·해요체 검사(ADR-0029)를 통과한다. 단정 낱말이 0개다. 앞 증분 `type-page-fixes.test.ts` 의 칸 일치 시험이 있으면 그것을 쓴다.
- 명시적 제외 (non-goals): 영어 문장(TASK-3). 유형 페이지 라우트·결과 조립·`applyTypePageSentences`·Key(TASK-1). 겹치지 않던 문장 고치기. 애정·직업·흐름 절. 세부형 문장 묶음(`SUBTYPE_SENTENCES`). 인수 테스트와 앞 에픽 인수 시험(QA 소유). `acceptance-diff.md`(TASK-3).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 겹치지 않던 위치 문장(TC-002). 나눌 수 있는 대유형 개인 결과 문장·궁합·공유 그림(TC-003). 영어 판 문장. `selection-base.json`: ADR-0019 골든 가운데 고친 위치를 담은 것만 다시 뽑는다. 차이가 `TYPE_PAGE_FIXES` 위치 밖에 없는지 `diffTypePageFixes` 로 본다.

## 3. 의존성

- 선행 task: TASK-0m. TASK-1 과 나란히 돈다. 자료 파일만 바꾸므로 TASK-1 의 라우트 연결 없이도 `typePageSentences`·`typePageOverlaps` 로 검증한다.
- 외부 자원·결정: ADR-0049 2.1·6절, UX-epic-20261116-i3-01(사본 `context/TASK-2.md`). TASK-0a 확인 1·7(`impl/TASK-0a.md` 6절)과 `impl/type-page-fix-targets.json`. 새 외부 도구가 없다.

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 뺀다. `git diff --stat epic/epic-20261116-i3 -- test/acceptance integration_test/acceptance .github` 출력이 비어 있다.
- [ ] V2: 한국어 겹침이 0 이다. `corepack pnpm test packages/narrate/src/subtypes apps/web/server/results` 가 통과한다. `typePageOverlaps()` 의 `locale` 이 `ko` 인 항목이 0개다. `TYPE_PAGE_FIXES_KO` 칸이 `typePageFixTargets('ko')` 위치와 정확히 같다. 시험 출력의 위치 수와 쓴 문장 수를 PR 본문에 적는다.
- [ ] V3: TC-epic-20261116-i3-002·003 이 통과한다(`corepack pnpm test test/acceptance/epic-20261116-i3/regression.test.ts`). 겹치지 않던 위치와 겹침 묶음 첫 위치 문장이 `before` 와 글까지 같다. 위치별 문장 목록 길이가 같다. 바뀐 곳이 `diffTypePageFixes` 가 허용한 위치뿐이다.
- [ ] V4: 새 한국어 문장이 문체 검사와 해요체 검사를 통과한다(`corepack pnpm test apps/web/server/results` 의 한국어 문장 시험). `git grep -n "반드시\|틀림없이\|확실히" -- packages/narrate/src/subtypes/type-page-fixes-ko.ts` 출력이 비어 있다.
- [ ] V5: 범위 밖이 그대로다. `git diff --stat epic/epic-20261116-i3 -- packages/narrate/src/subtypes/type-page-fixes-en.ts packages/narrate/src/subtypes/type-page-fixes.ts apps/web/app apps/web/components` 출력이 비어 있다. `corepack pnpm test test/acceptance integration_test/acceptance --exclude '**/epic-20261116-i3/**'` 의 실패 목록이 이 task 를 시작할 때 epic root 의 같은 명령 결과보다 늘지 않는다(두 목록을 PR 본문에 적는다). 고친 위치 문장을 글자로 단언한 앞 에픽 시험이 새로 깨지면 고치지 않고 `BLOCK_REASON=needs_test_fix` 로 멈춘다. 멈출 때 시험마다 `TEST_FIX path=<경로> tc=<TC> why=<이유>` 줄을 남긴다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`
- 앞 증분 i2 TASK-2 가 이 위치 수 때문에 시간 상자에 닿았다. 한 번에 다 쓰려 하지 않는다. 대유형 묶음 단위 batch·커밋으로 나눈다. 세션 안에 못 끝내면 쓴 범위를 PR 에 적고 남은 위치 수를 `discoveries` 에 적는다. 이어받는 워커는 같은 가지에서 남은 위치부터 쓴다.
- 문장이 자연스러운지와 비슷한 틀이 되풀이되는지는 시험이 보지 못한다. 배포 전 사람 읽기(ADR-0049 2.7 의 5)가 본다.
- TASK-1 이 먼저 머지되면 유형 페이지·나눌 수 없는 대유형 결과 화면 글이 이 task 에서 바뀐다. 그때 앞 에픽 시험이 깨질 수 있어 V5 의 `needs_test_fix` 규칙을 따른다. TASK-1 이 뒤에 머지되면 같은 깨짐이 TASK-1 에서 드러난다.
