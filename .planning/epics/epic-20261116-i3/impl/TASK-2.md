<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-27
last-reviewed: 2026-11-27
status: draft
epic-key: epic-20261116-i3
task-id: TASK-2
input-docs:
  - .planning/epics/epic-20261116-i3/brief.md
  - .planning/epics/epic-20261116-i3/tasks/TASK-2.md
  - .planning/epics/epic-20261116-i3/context/TASK-2.md
  - .planning/epics/epic-20261116-i3/impl/TASK-0a.md
  - .planning/epics/epic-20261116-i3/impl/type-page-fix-targets.json
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 유형 페이지 32장의 한국어 성격·재물운 겹침 문장을 `TYPE_PAGE_FIXES_KO` 에 새로 쓴다

## 판정 요약

- 만드는 것: `typePageFixTargets('ko')` 가 낸 420자리에 해요체 새 문장을 쓴다. 한국어 문체 검사 입력에 이 문장을 더한다. 칸 일치·겹침 0·해요체·단정 낱말을 지키는 단위 시험을 둔다.
- 지금 판정할 것: (1) 앞 에픽 인수 시험 두 건이 옛 글을 기준으로 단언해 새로 red 다. task V5 대로 고치지 않고 시험 수정 요청으로 넘긴다(6절 결정 기록). (2) 기록이 비어 있을 때만 맞던 단위 시험 두 파일(`type-page-fixes.test.ts` 한 줄, `type-sentence-index.test.ts` 두 곳)을 ADR-0049 2.1 동작에 맞게 고쳤다. task 2절 목록 밖 파일이다.
- 남은 위험: 문장의 뜻과 말맛, 비슷한 틀의 되풀이는 시험이 보지 못한다. 배포 전 사람 읽기(ADR-0049 2.7 의 5)가 본다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 앞 에픽 인수 시험 두 건(TC-seo-geo-aeo-015 본문 골든, TC-epic-20261116-002 나눌 수 없는 대유형 비교)이 새 문장으로 red | QA 시험 수정 task | 골든을 새 판에서 다시 뽑고, 나눌 수 없는 대유형 비교 기준을 `typePageSentences` 글로 바꾼다 |

## 1. 가정·전제

- 성격 절은 유형 키 첫 칸(발산·축적), 재물운 절은 둘째 칸(순환·축적)으로 공용 목록 넷 가운데 하나를 고른다(`sharedTypeSentences`). 목록마다 길이 7 이다. 목록마다 `TYPE_KEYS` 첫 유형만 남고 나머지 15유형의 7자리가 모두 고칠 위치다. 2 × 2 × 15 × 7 = 420 이다.
- 그래서 고칠 유형마다 그 절 일곱 자리를 모두 새로 쓴다. 같은 공용 목록을 쓰는 15유형끼리 글이 겹치지 않게 유형마다 다른 장면(모임·운동·책·가계부 같은)을 하나씩 잡았다. 자리 뜻(0 제목줄, 1 설명 두 문장, 2~6 짚을 점)은 공용 목록의 같은 자리 뜻을 따른다.
- 해요체 검사(ADR-0029)를 따로 하는 시험 파일을 찾지 못했다. 새 단위 시험에서 「문장 끝이 `요.`」 로 직접 본다.
- 작은 변경 예외: 바꾼 파일이 시험을 빼면 둘이라 impl-plan·impl-worker subagent 없이 이 세션이 직접 썼다. 커밋은 task 2절대로 대유형 네 개 묶음마다 나눴다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 |
|---|---|---|
| `packages/narrate/src/subtypes/type-page-fixes-ko.ts` | 수정 | 420자리 문장 |
| `apps/web/server/results/korean-sentences.ts` | 수정 | `listKoreanResultSentences()` 출처에 `TYPE_PAGE_FIXES.ko` 를 더한다(ADR-0049 2.1) |
| `packages/narrate/src/subtypes/__tests__/type-page-fixes-ko.test.ts` | 신규 | 비인수 단위 시험 `type page fixes ko` |
| `packages/narrate/src/subtypes/__tests__/type-page-fixes.test.ts` | 수정 | `TYPE_PAGE_FIXES` 가 `{ ko: {}, en: {} }` 라는 단언을 로캘 칸 두 개 단언으로 |
| `apps/web/server/result-view/__tests__/type-sentence-index.test.ts` | 수정 | 나눌 수 없는 대유형 결과가 바뀌지 않는다는 단언을 글만 유형 페이지 문장으로 바뀐다는 단언으로 |

## 3. Commit 로드맵

| batch | 내용 |
|---|---|
| 1~7 | `TYPE_KEYS` 앞 네 유형씩 문장을 쓴다(1~4 … 25~28) |
| 8 | 29~32 문장, 문체 검사 입력, `type page fixes ko` 시험, `type-page-fixes.test.ts` 한 줄 |
| 9 | `type-sentence-index.test.ts` 단언 고치기 |

## 4. 검증 매핑

| V | 확인 |
|---|---|
| V1 | `gate_verify.sh --base origin/epic/epic-20261116-i3` green. 인수 시험·`.github` diff 빈 출력 |
| V2 | `corepack pnpm test packages/narrate/src/subtypes apps/web/server/results`, `type page fixes ko` |
| V3 | `corepack pnpm test test/acceptance/epic-20261116-i3/regression.test.ts` |
| V4 | `korean-style.test.ts` 문체 검사, `git grep` 단정 낱말 |
| V5 | 범위 밖 diff 빈 출력, 앞 에픽 인수 시험 실패 목록 base 대조 |

## 5. 리스크·트레이드오프

- 고친 유형 페이지 본문과 나눌 수 없는 대유형 결과 글이 바뀌므로 그 글을 옛 판 기준으로 단언한 앞 에픽 인수 시험이 깨진다. task V5 가 이 경우 시험을 고치지 않고 멈추라고 정했다.
- `selection-base.json`(ADR-0019 골든)은 다시 뽑지 않았다. `selection-golden.test.ts` 가 이 판에서 그대로 통과했다(`{ subtypeSentences: false }` 읽기는 `applySubtypeSentences` 를 거치지 않는다).

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1~7 | 문장만 쓴 batch 라 묶음마다 게이트를 돌리지 않고 batch 8 뒤에 한 번에 돌렸다 | skip: 자료 파일 한 개의 값만 바꿨다 | 해당 없음 | 테스트: 미작성 — 이 batch 들은 자료 값만 더했다. 칸 일치·겹침 시험은 batch 8 이 쓴다<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V2 충족 · `gate_verify.sh --only` 로 `type-page-fixes-ko`·`type-page-fixes`·`korean-style` 시험 green(`GATE_PARTIAL_RESULT=green checks=1 sha=adfa3a54 files=3`). `corepack pnpm test packages/narrate/src/subtypes apps/web/server/results` 8파일 55건 통과. 시험이 센 위치 420곳 = 쓴 문장 420개, `typePageOverlaps()` 의 `ko` 항목 0개<br>V4 충족 · `korean-style.test.ts` 「모든 문장에 문체 규칙 위반이 없다」 통과(새 문장 420개 포함). `git grep -n "반드시\|틀림없이\|확실히" -- packages/narrate/src/subtypes/type-page-fixes-ko.ts` 빈 출력 | skip: export 서명 변화 없음. `TYPE_PAGE_FIXES` 는 이미 `TYPE_PAGE_FIXES_KO` 를 읽는다 | 기록이 비어 있던 epic root 판에서는 칸 일치 케이스가 420 대 0 으로 red 다. 새 문장 하나에 금지어 「다만」 을 Edit 로 임시로 넣어 `korean-style` 시험이 `typePage.축적-축적-만전-심화-조기.wealth[0] [banned-ai-15]` 로 red 인 것을 보고 지웠다 | 테스트: `packages/narrate/src/subtypes/__tests__/type-page-fixes-ko.test.ts` ← V2·V4 — 케이스 7개 / 경계값 1·단위 변환 0·판정 순서 1·null 빈값 1·화면 동작 0<br>테스트 이름: 제목 7개 대조, 걸린 것 없음(describe `type page fixes ko` 는 task 가 정한 이름)<br>케이스 판단: 시나리오 7개 = 케이스 7개(칸 일치 / 겹침 0 / 위치 밖 그대로 / 해요체·쉼표 / 단정 낱말 / 길이 / 같은 자리 공용 문장과 다름)<br>고친 시험: `packages/narrate/src/subtypes/__tests__/type-page-fixes.test.ts` 한 줄(`TYPE_PAGE_FIXES` 가 빈 기록이라는 단언 → 로캘 칸 두 개)<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | V1 충족 · 전체 `gate_verify.sh --base origin/epic/epic-20261116-i3` 첫 회 red: `type-sentence-index.test.ts` 2건(나눌 수 없는 대유형 결과가 바뀌기 전과 같다는 단언). 고친 뒤 green(`GATE_VERIFY_RESULT=green checks=4 sha=ab9bba5e tree=9c68d4c4dd81db156f65ec9bd28c3ba94a4c3153`). 빌드는 래퍼가 CI 몫으로 뺐다<br>V1 범위 · `git diff --stat origin/epic/epic-20261116-i3 -- test/acceptance integration_test/acceptance .github` 빈 출력<br>V3 충족 · `corepack pnpm test test/acceptance/epic-20261116-i3/regression.test.ts` 2건 통과(달라진 위치 420곳 모두 겹침 묶음 나머지, 겹치지 않던 위치 0곳·첫 위치 56곳 그대로)<br>V5 범위 · `git diff --stat origin/epic/epic-20261116-i3 -- packages/narrate/src/subtypes/type-page-fixes-en.ts packages/narrate/src/subtypes/type-page-fixes.ts apps/web/app apps/web/components` 빈 출력<br>V5 대조 · 아래 결정 기록 | skip: 시험 파일만 고쳤다 | 고친 단언은 고치기 전 판에서 red 를 직접 봤다(위 첫 회 red) | 테스트: `apps/web/server/result-view/__tests__/type-sentence-index.test.ts` ← V3 — 고친 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 1<br>테스트 이름: 제목 바꾸지 않음<br>케이스 판단: 기존 시나리오 2개의 나눌 수 없는 대유형 갈래 기대값만 ADR-0049 2.1 로 바꿨다<br>주석 문체: 직역·의인화·자리 0건 |
| 리뷰 반영 | 독립 리뷰 지적으로 문장 20개를 고쳤다. 재물운 축적 목록 6번 자리 15문장이 또래와 견준 돈의 결과(「또래보다 넉넉해 보여요」·「큰 돈이 되어 있곤 해요」)로 기울어 오래 이어 온 습관을 사람 행동으로 쓴 문장으로 바꿨다. 비유가 서지 않던 문장 1개, 순환 성향과 어긋난 문장 3개(축적 쪽 말맛, 수입이 아니라 고정 수입·지출 이야기), 띄어쓰기 1개(「허둥지둥해요」), 누구에게나 들어맞는 칭찬 1개를 고쳤다<br>`type-sentence-index.test.ts` 의 나눌 수 없는 대유형 단언을 결과 전체 비교로 되돌리고(두 절 대유형 판정 자리 글만 기대값에서 바꿈) 실제로 글이 바뀐 결과가 하나 이상이라는 단언을 더했다<br>전체 `gate_verify.sh --base origin/epic/epic-20261116-i3` green(`GATE_VERIFY_RESULT=green checks=4 sha=9e63d80f tree=7c3f9561ea7eae9eef28a8cf69490b1ef1edd7d4`) | skip: 값과 시험만 바꿨다 | 해당 없음(단언을 넓히지 않고 좁혔다) | 테스트: `apps/web/server/result-view/__tests__/type-sentence-index.test.ts` ← V3 — 고친 케이스 1개<br>테스트 이름: 제목 바꾸지 않음<br>케이스 판단: 나눌 수 없는 대유형 갈래 기대값을 결과 전체로 넓혔다<br>주석 문체: 직역·의인화·자리 0건 |
| 리뷰 반영하지 않음 | 「`TYPE_PAGE_FIXES.en` 이 빈 기록이라는 가드를 남기자」 는 따르지 않았다. 영어 문장을 쓰는 TASK-3 이 머지되면 그 단언이 거짓 실패한다. TASK-1 도 같은 까닭으로 영어 기록을 시험에서 실제 파일로 읽지 않게 바꿨다. 「설명 자리가 두 문장인지 시험으로 보자」 는 공용 목록에도 그런 규칙 시험이 없어 더하지 않았다 | - | - | - |

### 결정 기록: 앞 에픽 인수 시험 시험 수정 요청

- 명령 `corepack pnpm test test/acceptance integration_test/acceptance --exclude '**/epic-20261116-i3/**'` 을 epic root(`b63af155`, 비교용 worktree)와 이 가지 head(`6eae5ab0`)에서 JSON 리포트로 돌려 실패 testcase 이름을 견줬다.
- epic root 실패 14건: TC-epic-20261104-034, TC-epic-20261115-i2-002·003·004·007, TC-epic-20261116-i2-005·008, TC-result-expectation-gap-035, TC-epic-20261119-001·002·014·015·016·017. TASK-1 구현 문서 기록과 같은 집합이다.
- head 실패 16건: 위 14건과 새로 둘.
  - `test/acceptance/seo-geo-aeo/golden-body-text.test.ts` TC-seo-geo-aeo-015: 유형 페이지 본문 골든이 「이 에픽 전과 같다」 를 단언한다. 첫 어긋남은 스냅숏 2번(한국어 유형 페이지 둘째 장, 첫 고친 유형)이다. 이 task 가 성격·재물운 두 절 글을 바꾸는 것이 ADR-0049 2.1 의 의도다. 두 절 밖 본문·메타가 그대로인 것은 TC-epic-20261116-i3-003(통과)이 본다.
  - `integration_test/acceptance/epic-20261116/subtype-screen.test.ts` TC-epic-20261116-002: 「나눌 수 없는 대유형은 바꾸기 전 커밋과 같다」 를 단언한다. ADR-0049 2.1 은 그 결과의 성격·재물운 대유형 판정 자리 글이 유형 페이지 문장을 따른다고 정했다.
- 계획 원문 위치: `context/TASK-2.md` 1절 「바뀌는 곳은 유형 페이지 두 절과 나눌 수 없는 대유형 개인 결과의 두 절뿐이다」, task V5 「고친 위치 문장을 글자로 단언한 앞 에픽 시험이 새로 깨지면 고치지 않고 `needs_test_fix` 로 멈춘다」.
- 탐침: 골든 시험을 `-u` 로 다시 뽑는 탐침은 돌리지 않았다. 다시 뽑은 골든 파일을 이 가지에서 되돌릴 명령(`checkout`·`restore`)이 무인 권한에 없다. 게이트(CIC-0001)는 인수 시험을 빼고 돌아 두 시험과 무관하게 green 이다.
- `fallback_docs`·`deleted`·`skipped` 는 PR 본문 확인 기록에 옮긴다.

## N. Notes

- 남은 위치 수 0. 이어받을 것이 없다.
