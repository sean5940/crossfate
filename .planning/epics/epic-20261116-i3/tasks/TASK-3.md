<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-21
last-reviewed: 2026-11-27
status: todo
epic-key: epic-20261116-i3
task-id: TASK-3
deps: [TASK-0m, TASK-1, TASK-2]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-epic-20261116-i3-001, REQ-epic-20261116-i3-003, REQ-epic-20261116-i3-004]
tested-by: [TC-epic-20261116-i3-001, TC-epic-20261116-i3-005, TC-epic-20261116-i3-006, TC-epic-20261116-i3-009, TC-epic-20261116-i3-010]
decided-by: [ADR-0049]
input-docs:
  - .planning/epics/epic-20261116-i3/brief.md
  - .planning/epics/epic-20261116-i3/context/TASK-3.md
  - .planning/epics/epic-20261116-i3/impl/TASK-0a.md
  - .planning/epics/epic-20261116-i3/impl/type-page-fix-targets.json
related: []
supersedes: null
superseded-by: null
---

# TASK-3: 영어 유형 페이지 겹침 문장을 쓰고, 기대값 변경 목록 행을 채우며, 겹침 0·기존 인수 시험·고정 판 공유 그림 해시를 마지막으로 확인한다

## 1. 목적

마지막 통합 흐름 task 다. 세 가지를 한다.

- `TYPE_PAGE_FIXES_EN` 을 `typePageFixTargets('en')` 위치마다 새 영어 문장으로 채워 영어 겹침을 0 으로 만든다.
- `.planning/epics/epic-20261116-i3/acceptance-diff.md` 에 행을 쓴다. 이 경로는 엔지니어 소유라 QA task 가 쓰지 못한다. TASK-0d 와 시험 수정 task 가 고친 기존 인수 시험(`i3-001`·`i3-002`)과 B 에서 이미 red 인 시험(`pre-red`)이 대상이다.
- 두 로캘 겹침 0, 나눌 수 없는 대유형 결과의 따름, 기존 인수 시험 실패 목록, 공유 그림 해시(Linux CI)를 확인하고 배포 전 요약 값을 남긴다.

- 연결되는 brief 능력 (Capability): REQ-epic-20261116-i3-001(AC-001 영어 반쪽과 전체), REQ-epic-20261116-i3-003(AC-003 의 CI 해시 갈래), REQ-epic-20261116-i3-004(AC-004).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 유형 페이지 32장(한국어·영어)의 성격·재물운 문장에 겹침이 0 이다. 운영자가 `impl/TASK-3.md` 의 요약 값과 `acceptance-diff.md` 로 ADR-0049 2.7 배포 체크리스트를 채울 수 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `packages/narrate/src/subtypes/type-page-fixes-en.ts`. 영어 문장 규칙은 `context/TASK-3.md` 1절이다. 해요체 검사 대상이 아니고 단정 낱말 `certain`·`definitely`·`guaranteed` 를 쓰지 않는다. 위치는 `impl/type-page-fix-targets.json` 의 `en`(420개, 겹침 묶음 28).
  - 작업 단위: 대유형 묶음(`TYPE_KEYS` 순서 앞 네 유형씩)마다 쓰고 커밋한다.
  - 비인수 단위 시험 `type page fixes en`(CIC-0001 에서 돈다): `TYPE_PAGE_FIXES_EN` 칸이 `typePageFixTargets('en')` 위치와 정확히 같고 새 영어 문장에 단정 낱말이 0개다.
  - `.planning/epics/epic-20261116-i3/acceptance-diff.md` 행 쓰기(`context/TASK-3.md` 3절 규칙):
    - `i3-001`·`i3-002`: `git diff --name-only <B> -- test/acceptance integration_test/acceptance` 에서 이 에픽 디렉터리(`epic-20261116-i3`)를 뺀 파일마다 바뀐 시험 이름별로 한 줄. `<B>` 는 기준 파일 `sourceCommit`(`9b92f77671d0083e414ef3817edd89b7f912c988`)이다. TASK-0d·시험 수정 task PR 본문의 목록을 대조한다.
    - `pre-red`: `impl/TASK-0a.md` 6절 확인 6 의 B red 14건 가운데 고치지 않은 시험마다 한 줄. 증거 칸은 `.planning/epics/epic-20261116-i3/impl/TASK-0a.md 확인 6` 이다.
  - 통합 확인(코드를 바꾸지 않는 V): 아래 4절 V2~V5.
  - 공유 그림 해시: Linux CI 해시가 기준과 다르면 기준 파일 `apps/web/test-support/__fixtures__/subtype-regression-base.json` 의 해시 칸을 CI 값으로 바꾸고 `platform`·`arch` 를 CI 값으로 적는다(ADR-0049 2.5 의 3). 다른 칸은 고치지 않는다.
  - 기록: `.planning/epics/epic-20261116-i3/impl/TASK-3.md` 에 배포 전 요약 값(`context/TASK-3.md` 2절)을 적는다.
- 명시적 제외 (non-goals): 한국어 문장(TASK-2). 겹치지 않던 문장 고치기. 유형 페이지 컴포넌트·Key·메타·반응 코드·`calc_start`·`applyTypePageSentences`(TASK-1). 인수 테스트와 앞 에픽 인수 시험(QA 소유. 고쳐야 하면 `needs_test_fix`). `.github/workflows/ci.yml`(두 job 이 이미 `.nvmrc` 를 쓴다, TASK-0a 확인 5). B red 14건 고치기.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 겹치지 않던 영어 문장, 한국어 문장, 나눌 수 있는 대유형 개인 결과 문장, 궁합, 공유 그림 응답 바이트, 반응 항목, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1, TASK-2(통합 흐름 task 라 앞 task 결과가 있어야 마지막 확인이 선다. TC-001 은 TASK-1 의 연결과 TASK-2 의 한국어 문장이 함께 있어야 green 이다).
- 외부 자원·결정: ADR-0049 2.1·2.5·2.6·2.7·7절, 테스트 계획 TC-001·005·006·009·010(사본 `context/TASK-3.md`). TASK-0a 확인 6(`impl/TASK-0a.md`). TASK-0d PR 본문의 고친 시험 목록. 새 외부 도구가 없다.

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 뺀다. `git diff --stat epic/epic-20261116-i3 -- test/acceptance integration_test/acceptance .github packages/narrate/src/subtypes/type-page-fixes-ko.ts` 출력이 비어 있다.
- [ ] V2: TC-epic-20261116-i3-001 이 통과한다(`corepack pnpm test integration_test/acceptance/epic-20261116-i3/type-page-overlap.test.ts`). 두 로캘 모두 겹침 위치쌍이 0 이다. `typePageOverlaps()` 가 빈 목록이다. 나눌 수 없는 대유형 결과가 유형 페이지 문장을 따른다. 한국어 새 문장이 문체·해요체 검사를 통과한다. 영어 새 문장에 단정 낱말이 0개다(`git grep -n -i "certain\|definitely\|guaranteed" -- packages/narrate/src/subtypes/type-page-fixes-en.ts` 출력이 비어 있다).
- [ ] V3: TC-epic-20261116-i3-005 가 통과한다(`corepack pnpm test test/acceptance/epic-20261116-i3/node-pin-and-share-hash.test.ts`). 이 시험은 `process.platform` 이 `linux` 일 때 해시를 늘 견준다. 결론은 PR 의 CIC-0002 리포트(`ultra-acceptance-report`)에서 이 TC 의 결과로 읽는다. Linux 해시가 기준과 갈려 red 이면 2절 「공유 그림 해시」 대로 기준을 바꾸고 다시 돌린 리포트에서 green 임을 `impl/TASK-3.md` 에 적는다. 그림 바이트를 바꿔야 같아지면 멈추고 `BLOCK_REASON=spec_gap` 으로 CR 을 요청한다.
- [ ] V4: TC-epic-20261116-i3-006·009·010 이 통과한다(`corepack pnpm test integration_test/acceptance/epic-20261116-i3/changed-expectations.test.ts test/acceptance/epic-20261116-i3/result-checkout-events.test.tsx test/acceptance/epic-20261116-i3/type-page-view-events.test.tsx`). `acceptance-diff.md` 의 `i3-001`·`i3-002` 행 `시험 파일` 집합이 2절 diff 목록과 같다. `pre-red` 행마다 증거 칸이 차 있다. `corepack pnpm test apps/web/test-support/__tests__/acceptance-diff-list.test.ts` 가 통과한다.
- [ ] V5: `corepack pnpm test test/acceptance integration_test/acceptance` 의 실패 목록이 `acceptance-diff.md` 의 `pre-red` 행 목록의 부분집합이다. 그 밖의 실패가 0개다. `pre-red` 행 가운데 지금 통과하는 시험과 아직 red 인 시험을 `impl/TASK-3.md` 에 나눠 적는다. 아직 red 인 `pre-red` 가 있으면 AC-004 의 「실패 0건」 이 서지 않음을 함께 적는다(INDEX N절 사람 대기).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`
- TASK-2 와 같은 위험: 영어 위치도 420개라 대유형 묶음 batch·커밋으로 나눈다. 세션 안에 못 끝내면 남은 위치 수를 `discoveries` 에 적어 이어받게 한다. 행 쓰기와 통합 확인은 문장을 다 쓴 뒤에 한다.
- TC-005 는 Linux 에서만 결론이 난다. 로컬 darwin 에서는 해시 견줌이 `skipped` 로 알려지는 갈래가 있어 CIC-0002 리포트가 증거다.
- 영어 문장으로 앞 에픽 시험이 깨지면 고치지 않고 `BLOCK_REASON=needs_test_fix` 로 멈춘다. 시험 수정 task 가 머지된 뒤 이 task 가 다시 열리면 그 시험 행(`i3-001`)을 더한다.
- `i3-002` 행의 시험 본문에 TC-006 의 갈래 확인 글(`subtype-regression`·`regression-base`·`shareImage`·`nodeVersion`·`readSubtypeRegressionBase`)이 없으면 갈래를 지어 바꾸지 않는다. `BLOCK_REASON=spec_gap` 으로 멈추고 그 파일을 적는다.
- 배포는 운영자 몫이다(release.json `target: none`, S6 가 열리지 않는다). `deploy-checklist.md` 는 운영자가 ADR-0049 2.7 로 쓴다.
