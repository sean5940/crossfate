<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: todo
epic-key: epic-20261116-i2
task-id: TASK-2
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-epic-20261116-i2-004, UX-epic-20261116-i2-02]
tested-by: [TC-epic-20261116-i2-006]
decided-by: [ADR-0045, UXDR-0037]
input-docs:
  - .planning/epics/epic-20261116-i2/brief.md
  - .planning/epics/epic-20261116-i2/context/TASK-2.md
  - .planning/epics/epic-20261116-i2/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 유형 페이지와 나눌 수 없는 대유형 결과가 같은 `typePageSentences` 를 읽게 하고 성격·재물운 문장 묶음에 Key 를 달며, 한국어 겹침 문장(`TYPE_PAGE_FIXES` ko)을 새로 쓴다

## 1. 목적

유형 페이지 32장의 성격·재물운 절에 겹쳐 있는 한국어 공용 문장을 덮어쓰기 표로 정리하고 그 문장을 유형 페이지와 나눌 수 없는 대유형의 개인 결과가 함께 읽게 한다. 공용 목록 데이터는 건드리지 않는다.

- 연결되는 brief 능력 (Capability): REQ-epic-20261116-i2-004(한국어 몫), ADR-0045 2.4, UX-epic-20261116-i2-02.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 한국어 유형 페이지 32장의 성격 절·재물운 절 문장에 겹치는 글이 0개다. 나눌 수 없는 대유형의 한국어 개인 결과가 그 유형 페이지의 같은 절 문장을 쓴다. 주소·제목·메타·절 제목·순서·그 밖 본문은 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 지금 이름과 자리는 `context/TASK-2.md` 와 `impl/TASK-0a.md` 확인 항목 1·4 가 정한다.
  - `packages/narrate/src/subtypes/type-page-fixes-ko.ts`(한국어 문장. `typePageFixTargets('ko')` 위치 전부. 영어 파일은 건드리지 않는다).
  - `applyTypePageSentences`(`apps/web/server/result-view/subtype-reading.ts` 쪽, `applySubtypeSentences` 안에서 나눌 수 없는 대유형에 부른다)와 유형 페이지 문장 읽기(`apps/web/server/type-pages/type-page-content.ts` 와 `apps/web/app/[locale]/type/[slug]/page.tsx` 의 성격·재물운 절이 `typePageSentences` 를 읽는다).
  - Key 도우미 `typePageUxKey`(`apps/web/server/type-pages/ux-key.ts`)와 유형 페이지 컴포넌트의 문장 묶음 두 곳(`<div data-ux-key=… class="contents">`, 절 제목은 묶음 밖).
  - `apps/web/server/results/korean-sentences.ts` 의 `listKoreanResultSentences()` 가 `TYPE_PAGE_FIXES` 의 한국어 문장을 함께 내게 잇는다(ADR-0019 문체 검사·ADR-0029 해요체 검사 대상).
  - ADR-0019 골든(`apps/web/server/results/__fixtures__/selection-base.json` 등)에 고친 위치가 든 것이 있으면 이 task 의 변경 뒤 커밋에서 다시 뽑고 차이가 `TYPE_PAGE_FIXES` 위치 밖에 없음을 `diffTypePageFixes` 로 본다.
  - 비인수 단위 시험(CIC-0001, 한국어 판): `type page fixes match overlaps (ko)`·`type page sentences do not overlap (ko)`·`undivided results follow type page sentences (ko)`(`context/TASK-2.md` 2절). `apply type page sentences keeps slots`(출처·순서 그대로, 나눌 수 있는 대유형은 그대로, `{ subtypeSentences: false }`·궁합·열람 경로는 바뀌지 않음). 한국어 새 문장이 `findStyleViolations`·해요체 검사 위반 0 이고 「반드시」·「틀림없이」·「확실히」 가 0개인 시험.
- 명시적 제외 (non-goals): 영어 문장(TASK-3), 반응 항목·`reaction_view`·집계(TASK-1), 인수 테스트와 앞 에픽 인수 시험(TASK-0d, QA 소유 경로), 유형 페이지의 주소·제목·설명 메타·절 제목·절 순서·이벤트(`type_page_view`·`type_cta_click`), 공용 목록 `sharedTypeSentences` 의 값, 궁합 결과 화면.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 겹치지 않던 한국어 문장, 나눌 수 있는 대유형 개인 결과의 성격·재물운 절 문장, 궁합·`{ subtypeSentences: false }`·유료 열람 스냅숏의 문장, 유형 페이지의 두 절 밖 본문, 유형 이름, 공유 그림, 결정성, 앞 에픽 유형 페이지 시험(TASK-0d 가 고친 것).

## 3. 의존성

- 선행 task: TASK-0m(TASK-0a 의 `typePageFixTargets`·`typePageSentences`·빈 `type-page-fixes-ko.ts` 와 TASK-0d 의 인수 테스트·미리 고친 앞 시험이 머지돼 있어야 한다).
- 외부 자원·결정: ADR-0045 2.4, UX-epic-20261116-i2-02(사본 `context/TASK-2.md`). TC 원문은 `context/TASK-0d.md` 3절. 새 외부 도구가 없다.

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). `git diff --stat epic/epic-20261116-i2 -- test/acceptance integration_test/acceptance .github packages/narrate/src/subtypes/type-page-fixes-en.ts` 출력이 비어 있다.
- [ ] V2: 2절 한국어 판 필수 게이트 시험과 `apply type page sentences keeps slots`·한국어 문체 시험이 `corepack pnpm test packages/narrate apps/web/server/result-view apps/web/server/type-pages apps/web/server/results` 에서 통과하고 건너뜀이 0 이다. 한국어 `typePageFixTargets('ko')` 위치 수와 `type-page-fixes-ko.ts` 의 칸 수가 같고 PR 본문에 고친 위치 수(절마다)를 적는다. `node apps/web/scripts/dump-subtype-regression.ts --check-all` 이 `diffTypePageFixes` 한국어 차이 0(고친 위치 밖에서 달라진 글 0개), `diffOutsideSubtype`·`diffDividedSections` 차이 0 이다.
- [ ] V3: TC-epic-20261116-i2-006(`baseline: green`)이 그대로 통과한다: `corepack pnpm test test/acceptance/epic-20261116-i2/regression.test.ts`. 영어 유형 페이지는 이 task 에서 바뀌지 않아 TC-006 의 영어 칸도 통과한다.
- [ ] V4: 유형 페이지 두 Key 묶음이 서 있다. `corepack pnpm test apps/web/server/type-pages apps/web/components/type-pages` 에서 `ko` 유형 페이지 32장의 `personality_section`·`wealth_section` 요소가 페이지마다 정확히 1개이고 절 제목을 포함하지 않으며 그 안 글이 `typePageSentences` 와 같음을 보는 시험이 있다. 앞 에픽 인수 시험이 통과한다: `corepack pnpm test test/acceptance integration_test/acceptance --exclude '**/epic-20261116-i2/**'` 가 고치기 전과 같은 통과·실패 결과다(TASK-0d 가 미리 고친 것 포함). 새로 red 인 시험이 QA 소유 경로면 고치지 말고 `BLOCK_REASON=needs_test_fix` 로 멈춘다.
- [ ] V5: 한국어 새 문장 규칙이 지켜졌다. `listKoreanResultSentences()` 위반 0 이다(`corepack pnpm test apps/web/server/results`). `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 위반이 0 건이다. PR 본문에 고친 한국어 위치 가운데 반응 항목에 드는 나눌 수 없는 대유형 문장 수와 그 유형·절을 적는다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`
- 이 task 시점에 영어 문장은 겹침이 남아 있다. 그래서 필수 게이트 시험은 로캘별로 쪼갰고 합친 `typePageOverlaps()` 빈 목록 단언은 TASK-3 에서만 선다(TC-005 도 TASK-3 이 닫는다). TASK-0d 가 쓴 TC-005 는 이 task PR 에서 red 로 남는다. CIC-0002 는 비필수라 이 PR 을 막지 않는다.
- 겹침 위치 수가 많아 한 세션에 못 끝내면 유형 단위로 끊어 `needs_human` 으로 멈춘다. 문장의 뜻이 유형과 자리에 맞는지는 시험이 보지 못하고 PR 검토와 배포 체크리스트(말맛·비슷한 틀·방향)가 본다.
- 나눌 수 없는 대유형 반응 항목이 고친 문장이면 항목 키·개수·순서는 그대로이고 글만 바뀐다(ADR-0045 2.4 해석. 상류 확인 요청 「나눌 수 없는 대유형 반응 항목의 글」). 그런 결과 수를 PR 본문에 적는다.
- 남은 위험: TASK-0a 가 고칠 위치 0 개를 확인했다면 이 task 는 시작되지 않는다(TASK-0a V5 (2)). 유형 페이지 Key 도우미의 실제 위치는 ADR 6절과 다르다(`apps/web/server/type-pages/ux-key.ts`).
