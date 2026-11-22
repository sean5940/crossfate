<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-20
last-reviewed: 2026-11-20
status: draft
epic-key: epic-20261116-i2
task-id: TASK-2
input-docs:
  - .planning/epics/epic-20261116-i2/brief.md
  - .planning/epics/epic-20261116-i2/tasks/TASK-2.md
  - .planning/epics/epic-20261116-i2/context/TASK-2.md
  - .planning/epics/epic-20261116-i2/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 유형 페이지와 나눌 수 없는 대유형 결과가 같은 `typePageSentences` 를 읽게 하고 성격·재물운 문장 묶음에 Key 를 달며 한국어 겹침 문장을 새로 쓴다

## 판정 요약

- 만드는 것: (1) 한국어 `TYPE_PAGE_FIXES` 420곳(성격 210·재물운 210)의 새 문장. (2) `applyTypePageSentences` 와 `applySubtypeSentences` 의 연결. (3) 유형 페이지 성격·재물운 절이 `typePageSentences` 를 읽고 문장 묶음에 Key 를 단다. (4) `listKoreanResultSentences()` 가 새 한국어 문장을 함께 낸다.
- 지금 판정할 것(task·ADR 과 다르게 가는 결정 포함):
  - 앞 에픽 인수 시험 `TC-epic-20261116-002`(`integration_test/acceptance/epic-20261116/subtype-screen.test.ts`)가 「나눌 수 없는 대유형의 글은 바꾸기 전과 같다」 를 단언해 이 task 가 의도해 바꾼 동작과 맞서 red 가 됐다. QA 소유 경로라 고치지 않고 시험 수정을 요청한다(6절 결정 기록).
  - 앞 에픽 렌더 골든 `TC-seo-geo-aeo-015`(`test/acceptance/seo-geo-aeo/__golden__/body-text/ko/type-*.txt` 31개)는 이 PR 에서 `-u` 로 다시 뽑았다. 영어 파일은 바뀌지 않았다.
  - 영어 `TYPE_PAGE_FIXES.en` 은 비어 있다. 영어 유형 페이지 문장은 이 task 에서 바뀌지 않고 TASK-3 이 쓴다. 영어 유형 페이지에도 두 Key 묶음은 선다(`ko` 만 서는 것이 아니다).
  - ko·en 밖 로캘(`ja` 등)의 유형 페이지는 지금 모양 그대로 영역 문구를 그리고 Key 묶음을 달지 않는다. 문장 자료(`typePageSentences`)가 ko·en 만 있어서다.
- 남은 위험: 새 문장 420개의 말맛·비슷한 틀·방향은 시험이 못 본다. PR 검토와 배포 체크리스트가 본다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `TC-epic-20261116-002` 의 나눌 수 없는 대유형 글 대조 세 줄이 옛 기대다 | QA 시험 수정 task | 기준 글과 같다는 단언 셋을 「고친 위치만 다르다」 로 바꾼다(`diffUndivided` 가 이미 그 일을 한다) |

## 1. 가정·전제

- A1: 고칠 위치 목록은 `.planning/epics/epic-20261116-i2/impl/type-page-fix-targets.json` 이 아니라 `typePageFixTargets('ko')` 의 계산 결과가 정본이다(420곳, 31개 유형이 나눠 갖는다. 훑기 순서 첫 위치 둘은 그대로 둔다).
- A2: 문장 420개는 유형 32개를 넷으로 나눈 병렬 작성 세션 넷이 썼고 다음 검사를 모두 넘겼다: 정규화 뒤 서로 다름·남는 문장과 다름·세부형 문장과 다름·원문 길이의 0.6~1.6배·문체 규칙·해요체·「반드시」·「틀림없이」·「확실히」 없음.
- A3: 유형 페이지 성격 절은 영역 A, 재물운 절은 영역 B 의 `[headline, copy, ...points]` 7칸이다. 절 제목(`domainCopy(...).title`)은 묶음 밖에 둔다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `packages/narrate/src/subtypes/type-page-fixes-ko.ts` | 수정 | 한국어 새 문장 420곳 | read |
| `apps/web/server/result-view/subtype-reading.ts` | 수정 | `applyTypePageSentences` 추가·`applySubtypeSentences` 연결 | read |
| `apps/web/app/[locale]/type/[slug]/page.tsx` | 수정 | 성격·재물운 문장을 `typePageSentences` 에서 읽고 Key 묶음 | read |
| `apps/web/server/type-pages/ux-key.ts` | 수정 | `TypePageSectionGroup`·`typePageUxKey` | read |
| `apps/web/server/results/korean-sentences.ts` | 수정 | `TYPE_PAGE_FIXES.ko` 문장 잇기 | read |
| `packages/narrate/src/subtypes/__tests__/type-page-fixes.test.ts` | 수정 | 한국어 필수 게이트 시험 | read |
| `apps/web/server/result-view/__tests__/{subtype-reading,type-sentence-index}.test.ts` | 수정 | 읽기 적용 시험·옛 기대값 | read |
| `apps/web/components/type-pages/__tests__/type-page-ko.test.tsx` | 수정 | Key 묶음 시험 | read |
| `apps/web/server/results/__tests__/type-page-fixes-ko-style.test.ts` | 신규 | 새 문장 문체·해요체·단정 낱말 시험 | read |
| `test/acceptance/seo-geo-aeo/__golden__/body-text/ko/type-*.txt` 31개 | 수정 | 앞 에픽 렌더 골든 다시 뽑기 | read |

**손대지 말 것**: `type-page-fixes-en.ts`, 인수 시험 코드, `.github`.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 읽기 적용·Key 묶음·문체 검사 연결 | `subtype-reading.ts`, `page.tsx`, `ux-key.ts`, `korean-sentences.ts` | 단위 시험 |
| 2 | 한국어 새 문장 420곳 | `type-page-fixes-ko.ts` | 겹침 0·문체 0 |
| 3 | 시험·골든 | 2절의 시험과 골든 | 게이트 래퍼 green |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1~3 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh` | green, 금지 경로 diff 없음 |
| V2 | 2·3 | unit | `corepack pnpm test packages/narrate apps/web/server/result-view apps/web/server/type-pages apps/web/server/results` | 위치 수 420, `--check` 차이 0 |
| V3 | 3 | integration | `corepack pnpm test test/acceptance/epic-20261116-i2/regression.test.ts` | TC-006 통과 |
| V4 | 1·3 | unit·integration | 유형 페이지 시험·앞 에픽 인수 시험 | 새 red 둘의 처리(6절) |
| V5 | 2 | unit·static | `corepack pnpm test apps/web/server/results`·`ui_lint.py apps/web` | 위반 0 |

## 5. 리스크·트레이드오프

- 리스크 1(새 문장의 말맛): 시험은 겹침·문체·길이만 본다. 대응: 병렬 작성 세션 넷이 유형 이름·장면의 낱말을 살려 쓰게 했고 PR 검토가 읽는다.
- 리스크 2(반응 항목): 나눌 수 없는 대유형의 반응 항목은 항목 키·개수·순서가 그대로이고 글만 바뀔 수 있다. 604명 표본에서는 그런 결과가 없다(6절).

## 6. 자가검증 기록

### batch 1~3 테스트(새로 쓴 파일·고친 파일)

- 테스트: `packages/narrate/src/subtypes/__tests__/type-page-fixes.test.ts`(`type page fixes match overlaps (ko)`·`type page sentences do not overlap (ko)`·고친 위치만 새 문장이다·겹치지 않던 문장은 고치지 않는다·영어 기록은 비어 있다), `apps/web/server/result-view/__tests__/subtype-reading.test.ts`(`apply type page sentences keeps slots`·`undivided results follow type page sentences (ko)`), `apps/web/server/result-view/__tests__/type-sentence-index.test.ts`(옛 기대값을 유형 페이지 문장으로 고침), `apps/web/components/type-pages/__tests__/type-page-ko.test.tsx`(성격·재물운 문장 묶음), `apps/web/server/results/__tests__/type-page-fixes-ko-style.test.ts`(문체·해요체·단정 낱말).
- 명령: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261116-i2`.
- 결과: `GATE_VERIFY_RESULT=green`(설치·단위 시험·타입 검사·린트·빌드 모두 통과).
- 고친 위치 수: 한국어 420곳 = 성격 210 + 재물운 210. `typePageFixTargets('ko')` 의 위치 수와 `type-page-fixes-ko.ts` 의 칸 수가 같다(`type page fixes match overlaps (ko)`).
- 확인: `node apps/web/scripts/dump-subtype-regression.ts --check` 가 「기준과 다른 경로가 없다」(`diffOutsideSubtype`·`diffUndivided`·`diffUnchangedReactions`·`diffTypePageFixes`·`diffDividedSections` 모두 0). `--check-all` 은 나눌 수 없는 대유형 픽스처 셋(`s183`·`s409`·`s537`)의 `subtypeSections` 를 더 낸다. 이 셋은 `diffUndivided` 가 고친 위치만 다르다고 통과시킨 자리다.
- `TC-epic-20261116-i2-006`: `corepack pnpm test test/acceptance/epic-20261116-i2/regression.test.ts` 통과.
- `ui_lint.py apps/web`: 위반 0.
- 나눌 수 없는 대유형: 유형 3종(`발산-축적-속전-심화-만기`·`축적-순환-만전-심화-조기`·`축적-축적-속전-심화-조기`)이 모두 성격 7곳·재물운 7곳을 고친다. 604명 표본에서 이 유형의 결과는 3명이고 반응 항목(성격 특징 앞 3~4개)에 든 고친 문장은 0개다.

### 앞 에픽 인수 시험 견줌(V4)

- 명령: `corepack pnpm exec vitest run test/acceptance integration_test/acceptance --exclude '**/epic-20261116-i2/**' --reporter=json`(task 브랜치와 `epic/epic-20261116-i2` 끝을 따로 받은 worktree 에서 각각).
- base: 통과 1729·실패 7(`TC-epic-20261104-034`·`20261104-043`·`20261115-i2-002`·`003`·`004`·`007`·`result-expectation-gap-035`).
- 이 브랜치: 통과 1728·실패 8. base 와 같은 실패 여섯, base 에서만 실패한 `TC-epic-20261104-043`(이 브랜치에서는 통과. 원인 확인 안 함), 이 브랜치에서 새로 실패한 둘이다.
- 새로 실패한 둘: (1) `TC-seo-geo-aeo-015`: 유형 페이지 본문 골든. 이 task 가 의도해 바꾼 글이라 `corepack pnpm exec vitest run test/acceptance/seo-geo-aeo/golden-body-text.test.ts -u` 로 다시 뽑았다(31개 갱신, 한 줄씩, 영어 0). 바뀐 곳은 유형 페이지 성격·재물운 문장뿐이고 `--check` 의 `diffTypePageFixes` 가 0 이라 고친 위치 밖은 같다. (2) `TC-epic-20261116-002`: 아래 결정 기록.
- 이 에픽 인수 시험(`epic-20261116-i2`): 통과 12·실패 5. 실패는 TC-001~004(반응 고르기·집계 task 몫)와 TC-005(TASK-3 이 영어를 쓴 뒤에 닫힌다)다. TC-006 은 통과한다.

### 결정 기록: 시험 수정 요청

- `integration_test/acceptance/epic-20261116/subtype-screen.test.ts`(`TC-epic-20261116-002`): 나눌 수 없는 대유형의 글이 기준 파일과 같다는 단언 셋(재물 글 `sameMultiset(observed.wealthTexts, baseW)`·성격 글 `sameMultiset(other.personalityTexts, baseP)`·만든 사람 쪽 `missingFrom`)이 옛 기대다. ADR-0045 2.4 가 나눌 수 없는 대유형의 개인 결과를 유형 페이지 문장으로 바꾸기로 했다.
- 계획 원문 위치: `context/TASK-2.md` 1절(마지막 두 단락 「나눌 수 없는 대유형 개인 결과는 `typePageSentences` 의 같은 자리 문장을 쓴다」).
- 탐침 결과: 위 세 단언을 임시로 끄면 이 시험이 통과한다(`diffUndivided` 는 계속 서서 고친 위치 밖이 같음을 지킨다). 탐침은 되돌렸다.

## N. Notes

- 발견(`discoveries`):
  - 유형 페이지 성격·재물운 문장은 영역 A·B 문구(`domainCopy`)에서 온다. 영역 방향(발산·축적, 순환·축적)이 같은 유형 16개씩이 같은 문장을 써서 겹침이 56묶음이었다.
  - 병렬 작성 세션 둘이 같은 유형 하나를 겹쳐 써서(경계 한 칸 어긋남) 앞 파일 쪽만 썼다. 빠진 위치는 없다.
- 착수 지점: `ee942bb3`(epic root 끝).
