<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: todo
epic-key: epic-20261116-i2
task-id: TASK-3
deps: [TASK-0m, TASK-1, TASK-2]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-epic-20261116-i2-004, REQ-epic-20261116-i2-005, REQ-epic-20261116-i2-007]
tested-by: [TC-epic-20261116-i2-005, TC-epic-20261116-i2-007, TC-epic-20261116-i2-008, TC-epic-20261116-i2-009]
decided-by: [ADR-0045]
input-docs:
  - .planning/epics/epic-20261116-i2/brief.md
  - .planning/epics/epic-20261116-i2/context/TASK-3.md
  - .planning/epics/epic-20261116-i2/context/TASK-2.md
  - .planning/epics/epic-20261116-i2/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-3: 영어 유형 페이지 겹침 문장(`TYPE_PAGE_FIXES` en)을 쓰고 겹침 0·바뀌지 않음·기존 인수 시험 통과를 마지막으로 확인한다

## 1. 목적

유형 페이지 32장의 영어 성격·재물운 절 겹침을 TASK-2 와 같은 규칙으로 정리해 한국어·영어 모두 겹침 0 을 닫고, 이 증분의 바뀌지 않음(결정성·화면·궁합·공유 그림)과 기존 인수 시험 통과를 통합 흐름으로 확인한다.

- 연결되는 brief 능력 (Capability): REQ-epic-20261116-i2-004(영어 몫)·005·007, ADR-0045 2.4~2.6, AC-epic-20261116-i2-005·006·008.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 영어 유형 페이지 32장의 성격·재물운 문장에 겹치는 글이 0개다. 한국어·영어 모두 겹침 0, 나눌 수 없는 대유형의 개인 결과가 유형 페이지 문장을 따른다. 운영자는 `impl/TASK-3.md` 의 요약값으로 배포 체크리스트를 쓴다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 지금 이름과 자리는 `context/TASK-3.md` 가 정한다.
  - `packages/narrate/src/subtypes/type-page-fixes-en.ts`(영어 문장. `typePageFixTargets('en')` 위치 전부. 한국어 파일은 건드리지 않는다).
  - 영어 판 필수 게이트 시험(비인수, CIC-0001): `type page fixes match overlaps (en)`·`type page sentences do not overlap (en)`·`undivided results follow type page sentences (en)`. 그리고 두 로캘을 합친 `typePageOverlaps()` 빈 목록 단언(`page`·`subtype` 모두).
  - ADR-0019 골든 가운데 영어 고친 위치를 담은 것이 있으면 다시 뽑고 차이가 `TYPE_PAGE_FIXES` 위치 밖에 없음을 `diffTypePageFixes` 로 본다.
  - `.planning/epics/epic-20261116-i2/impl/TASK-3.md`: 배포 체크리스트 요약 값(`context/TASK-3.md` 1절).
- 명시적 제외 (non-goals): 한국어 문장(TASK-2), 반응 항목·`reaction_view`·집계(TASK-1), 인수 테스트와 앞 에픽 인수 시험(QA 소유 경로), 배포와 `deploy-checklist.md` 만들기(운영자 몫, ADR-0045 2.7), `.github/workflows/ci.yml`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 겹치지 않던 영어 문장, 한국어 문장, 나눌 수 있는 대유형 개인 결과 문장, 궁합·공유 그림, 결정성, 기존 인수 시험.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(반응 항목 규칙이 머지된 상태에서 통합 확인), TASK-2(유형 페이지 연결·Key·한국어 문장이 머지된 상태에서 영어를 채운다).
- 외부 자원·결정: ADR-0045 2.4~2.7(사본 `context/TASK-3.md`). TC 원문은 `context/TASK-0d.md` 3절. 새 외부 도구가 없다.

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). `git diff --stat epic/epic-20261116-i2 -- test/acceptance integration_test/acceptance .github packages/narrate/src/subtypes/type-page-fixes-ko.ts` 출력이 비어 있다.
- [ ] V2: 영어 판 필수 게이트 시험과 합친 겹침 단언이 `corepack pnpm test packages/narrate apps/web/server/type-pages apps/web/server/result-view apps/web/server/results` 에서 통과하고 건너뜀이 0 이다. `typePageFixTargets('en')` 위치 수와 `type-page-fixes-en.ts` 의 칸 수가 같고 `typePageOverlaps()` 가 빈 목록이다. 영어 새 문장이 어떤 세부형 문장과도 정규화한 글이 같지 않다.
- [ ] V3: TC-epic-20261116-i2-005·007·008·009 가 통과한다: `corepack pnpm test integration_test/acceptance/epic-20261116-i2/type-page-overlap.test.ts test/acceptance/epic-20261116-i2/node-pin-and-share-hash.test.ts integration_test/acceptance/epic-20261116-i2/changed-expectations.test.ts test/acceptance/epic-20261116-i2/result-checkout-events.test.tsx`. TC-007 이 판 차이나 플랫폼 차이로 실패하면 해시 칸을 바꾸지 말고 `BLOCK_REASON=needs_human` 으로 멈추며 사유에 기준 파일 `nodeVersion`·실행기 판·`platform`·`arch` 를 적는다.
- [ ] V4: 이 증분의 바뀌지 않음이 서 있고 기존 인수 시험 전체가 green 이다. `corepack pnpm test test/acceptance integration_test/acceptance` 에서 TASK-0a 의 N절 「알려진 기준 red 여섯」 밖의 실패가 0, 건너뜀 0 이다(그 여섯은 이 증분 전 epic root 에서도 red 라 셈에서 뺀다. 여섯이 B 와 다른 사유로 실패하면 셈에 넣는다). `reaction_view` 를 보는 TC-003 포함 이 에픽 TC 아홉이 모두 통과한다. `node apps/web/scripts/dump-subtype-regression.ts --check-all` 이 `diffOutsideSubtype`·`diffDividedSections`·`diffTypePageFixes` 차이 0 이고(고친 위치 밖에서 달라진 글 0개) `axis-only` 반응 항목은 마지막 자리 하나만 다르다.
- [ ] V5: 배포 체크리스트 요약 값이 `impl/TASK-3.md` 에 있다: 604명 표본 갈래별 결과 수, `axis-only` 중 반응 후보가 있는 수, 반응 항목 마지막 자리가 바뀐 결과 수, `TYPE_PAGE_FIXES` 로 고친 문장 수(로캘·절마다)와 위치 목록, `.nvmrc` 판과 기준 파일 `nodeVersion`, 나눌 수 없는 대유형 반응 항목이 고친 문장인 결과 수. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 위반이 0 건이다.

## N. Notes

- 이 task 가 TC-005 를 닫는다. 한국어(TASK-2)와 영어(이 task)가 모두 채워져야 `typePageOverlaps()` 가 빈 목록이다. TASK-3 은 TASK-2 뒤에 도는 둘째 사슬이다(TASK-0m → TASK-2 → TASK-3).
- 통합 흐름 task 로 TC-007·008·009(`baseline: green`)와 인수 시험 전체 통과를 마지막에 한 번 더 본다. 기존 인수 시험이 이 task 에서 새로 깨지면 그 시험이 QA 소유 경로라 고치지 말고 `BLOCK_REASON=needs_test_fix` 로 멈춘다(사람이 QA 시험 수정 task 를 더하는 재계획을 정한다. lite 상한이 이미 찼다).
- 남은 위험: 영어 겹침 위치 수가 많아 한 세션에 못 끝내면 유형 단위로 끊어 `needs_human` 으로 멈춘다. 영어 문장의 말맛은 시험이 못 본다. 판정 기준 criteria.json 과 GA4 설정, 지인 발송 기록, 운영 언어 확인은 ADR-0045 2.7 배포 체크리스트가 맡는 운영자 몫이다.
