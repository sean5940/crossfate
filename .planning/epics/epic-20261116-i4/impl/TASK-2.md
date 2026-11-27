<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-27
last-reviewed: 2026-11-27
status: draft
epic-key: epic-20261116-i4
task-id: TASK-2
input-docs:
  - .planning/epics/epic-20261116-i4/brief.md
  - .planning/epics/epic-20261116-i4/tasks/TASK-2.md
  - .planning/epics/epic-20261116-i4/context/TASK-2.md
  - .planning/epics/epic-20261116-i4/context/TASK-0a.md
  - .planning/epics/epic-20261116-i4/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 나눌 수 없는 대유형 결과의 유형 페이지 따름·공용 문장 묶음과 한국어 유형 페이지 새 문장

## 판정 요약

- 만드는 것: (가) 나눌 수 없는 대유형 결과가 대응표 구획 다섯의 유형 단위 문장을 유형 페이지 문장으로 따르고 그 줄을 `ux.epic_20261116_i4.02.shared_sentences` 묶음으로 감싼다. (나) 한국어 유형 페이지 다섯 절 고칠 위치 1050 칸에 새 문장을 쓴다.
- 지금 판정할 것(task·ADR 과 다르게 가거나 보충한 결정):
  1. 성격 구획은 특징 문장(짚을 점, slot 2~6) 뒤에 나머지 문장(제목줄 slot 0 부터)을 잇는다. 둘이 이웃해 공용 문장 구간이 특징 묶음(`personality_traits`) 경계를 넘었다(표본 s183·s409·s537). `sharedSentenceRuns` 가 유형 페이지 순번이 커지지 않으면 새 구간을 열게 했다. ADR-0053 2.2 의 「공용 문장이 이어진 줄마다」 를 「유형 페이지 순번도 이어진 줄」 로 좁혀 읽은 것이다. TC-001 (라) 는 `sharedSentenceRuns(list, true)` 구간 수와 묶음 수를 견주므로 이 판정과 맞는다.
  2. `isTypeSentenceSource`·`typeSentenceIndexOf`·`isTypeSentenceItemKey` 의 절 타입을 다섯 절(`TypePageSection`)로 넓혔다(애정 C·직업 D·흐름 E). context 2.2 S4a 덧붙임이 허용한 범위다. 성격·재물 판정 값은 그대로다.
  3. `dump-subtype-regression.ts --check-all` 의 통째 견줌에서 나눌 수 없는 대유형 `subtypeSections` 는 `diffUndivided` 에 맡겼다. task 2절 파일 목록에 없지만 V3 가 이 명령의 종료 0 을 요구하고 새 문장이 들어가면 통째 견줌이 반드시 걸린다.
  4. 한국어 기록은 절마다 유형 15개씩 두 파일(`type-page-fixes-ko-<절>.ts`·`-<절>-2.ts`)에 나눴다. task 2절은 절별 파일 하나를 허용했는데 하네스 커밋 크기 훅(파일 하나 200줄)이 절 파일 하나(276줄)를 막았다.
  5. QA 소유 인수 시험 `integration_test/acceptance/epic-20261116/subtype-screen.test.ts`(TC-epic-20261116-002)의 `undividedTexts` 묶음이 나눌 수 없는 대유형 성격·재물 글을 바꾸기 전 기준과 글자로 견줘 red 다. 이 task 가 의도해 바꾼 동작의 옛 기대값이라 시험 수정을 요청한다(6절 결정 기록).
- 남은 위험: 새 문장 1050개의 뜻과 말맛은 시험이 보지 못한다. 문장은 절마다 하위 에이전트가 썼고 위치·문체·겹침은 게이트가 지킨다. 배포 전 운영자 읽기(ADR-0053 2.6)가 본다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-epic-20261116-002 `undividedTexts` 가 옛 기대값이다 | QA 시험 수정 task | 나눌 수 없는 대유형의 성격·재물 글을 기준과 글자로 견주지 말고 `diffUndivided` 묶음(고친 위치 허용)으로만 보게 한다 |
| TC-001 (바) 가 `diffTypePageFixes` 를 「달라진 위치 전부」 로 읽는다. ADR-0053 6절·구현은 「허용되지 않은 변경 경로」 다 | QA(TASK-3 전) | TC-001 은 TASK-3 이 돌린다. (바) 의 「달라진 위치 0이면 실패」 단언이 ADR 정의와 맞지 않는다 |

## 1. 가정·전제

- 대응표 값은 TASK-0a 확인 2 의 `{ personality_features: "personality", domain_c: "love", domain_d: "career", domain_b: "wealth", domain_e: "flow" }` 그대로다.
- 나눌 수 없는 대유형 판정은 `isDividedType(typeKey)`(따름)와 `reading.subtype.axis === null`(조립) 두 곳이다. 같은 값이다.
- 묶음은 ko·en 결과에만 둔다. 따름도 그 두 로캘에서만 한다(유형 페이지 문장 자료가 그 둘뿐이다).
- 세부형 칸 없이 만든 옛 꼴 읽기(인수 시험 픽스처)는 묶음 없이 둔다.

## 2. 영향 파일

| 파일 | 바꾼 것 |
|---|---|
| `apps/web/server/result-view/follow-type-page.ts` | `followTypePageSentences` 실제 |
| `apps/web/server/result-view/subtype-reading.ts` | 나눌 수 없는 대유형 갈래를 `followTypePageSentences` 호출로 |
| `apps/web/server/result-view/subtypes.ts` | 판정 열쇠 다섯 절, 절 타입 넓힘 |
| `apps/web/components/result-layout/shared-sentences.tsx` | `sharedSentenceRuns` 실제 |
| `apps/web/components/result-layout/SectionSentences.tsx`·`ResultBody.tsx` | `sharedRuns` 묶음 렌더 |
| `apps/web/server/result-view/assemble.ts` | 대응표 구획의 `sharedRuns` |
| `apps/web/test-support/subtype-regression.ts`·`apps/web/scripts/dump-subtype-regression.ts` | 회귀 견줌 넓힘 |
| `packages/narrate/src/subtypes/type-page-fixes-ko*.ts` | 한국어 새 문장 1050 과 합치기 |
| `apps/web/server/results/korean-sentences.ts` | 문체 검사 입력에 새 문장 |
| `test/acceptance/seo-geo-aeo/__golden__/body-text/ko/type-*.txt` | 갱신 명령으로 다시 뽑은 스냅숏 31장 |

## 3. Commit 로드맵

- batch 1(결과 화면): 따름 → 회귀 견줌 → 묶음, 세 커밋.
- batch 2(한국어 문장): 절마다 두 커밋(성격·애정·직업·재물·흐름) → 합치기와 게이트 시험 커밋.
- batch 3(마무리): 옛 꼴 읽기 회귀 수정, 스냅숏 다시 뽑기, 옛 기대값 단위 시험 고치기.

## 4. 검증 매핑

| Task 검증 (Vn) | 확인한 것 |
|---|---|
| V1 | 게이트 래퍼 green. 금지 경로 diff 는 다시 뽑은 스냅숏 경로뿐 |
| V2 | `type page fixes match overlaps (ko)`·`type page sentences do not overlap (ko)`·한국어 새 문장 문체 시험 통과. TC-009 통과 |
| V3 | `undivided results follow type page sentences`·`shared sentence runs wrap only type sentences`·`diffUndivided 대응표 구획` 시험 통과. `--check-all` 종료 0. `ui_lint` 출력 0줄 |
| V4 | TC-002·006·008 통과. `apps/web/server/results` 시험 통과. `selection-base.json` 은 다시 뽑지 않았다 |
| V5 | 기존 인수 시험 실패 20건 가운데 B 목록 밖 셋: 둘은 고쳤고(옛 꼴 읽기 회귀, 스냅숏) 하나는 시험 수정 요청 |

## 5. 리스크·트레이드오프

- fan-in: `isTypeSentenceSource`·`typeSentenceIndexOf` 호출처는 운영 3곳(조립·세부형 읽기·반응 항목)과 시험 도움·인수 시험이다. 절 타입을 넓히기만 해 기존 호출은 그대로 컴파일되고 값도 같다.
- 결과 화면 묶음이 있는 구획은 컨테이너가 `space-y-2` 에서 `flex flex-col gap-2` 로 바뀐다. 기존 판정 묶음과 같은 꼴이고 간격은 8px 그대로다.
- 되돌리기: 커밋 단위 `git revert`. 한국어 문장 커밋을 되돌리면 합치기 커밋이 없는 파일을 가져와 깨지므로 합치기 커밋부터 되돌린다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V3 충족(`--check-all` 종료 0). 돌린 것: 래퍼 `--only` 일곱 파일 green | skip(무인 경로) | `sharedSentenceRuns` 의 순번 조건을 빼면 표본 결과 화면 시험이 「s183 ko 방문자 personality_features 묶음 [4,7) / 판정 묶음 [0,5)」 로 red 였다가 되돌려 green | `apps/web/server/result-view/__tests__/follow-type-page.test.ts`: undivided results follow type page sentences(ko·en 다섯 구획, 이미 따른 읽기 재호출, 나눌 수 있는 대유형·ja 그대로)<br>`apps/web/components/result-layout/__tests__/shared-sentences.test.tsx`: shared sentence runs wrap only type sentences(구간 단위 셋, 렌더 모양, 표본 결과 화면 둘)<br>`apps/web/test-support/__tests__/subtype-regression.test.ts`: diffUndivided 대응표 구획(애정·직업·흐름) 다섯<br>`apps/web/test-support/__tests__/adr-0053-exports.test.ts`: 스텁 두 시험을 실제 동작 세 시험으로<br>주석 문체: 해요 없이 「~다」 체 |
| 2 | V2 충족. 돌린 것: 절별 임시 점검 다섯 green(커밋 안 함), 래퍼 `--only` green, TC-009 green | skip(무인 경로) | 기록을 비운 판의 겹침 수가 0보다 큰지 보는 시험으로 대신(게이트 시험이 빈 검사로 통과하지 않음) | `packages/narrate/src/subtypes/__tests__/type-page-fixes-ko.test.ts`: type page fixes match overlaps (ko), type page sentences do not overlap (ko), 새 문장 기록을 비우면 같은 검사가 겹침을 낸다<br>`apps/web/server/results/__tests__/type-page-fixes-ko-style.test.ts`: 한국어 유형 페이지 새 문장 문체 다섯<br>`packages/narrate/src/subtypes/__tests__/type-page-fixes.test.ts`: 기록이 비어 있다던 줄을 첫 유형 기록 없음으로<br>주석 문체: 「~다」 체 |
| 3 | V1·V4·V5 대조. 돌린 것: 래퍼 전체 green(sha 1588774f), 인수 시험 넷 green, 기존 인수 시험 전체(1982건 중 실패 20) | skip(무인 경로) | 옛 꼴 읽기 시험은 수정 전 코드에서 TC-ad-open-global-007 이 TypeError 로 red 였다 | `apps/web/server/result-view/__tests__/assemble.test.ts`: 공용 문장 묶음 구간 둘<br>`apps/web/server/result-view/__tests__/type-sentence-index.test.ts`: 나눌 수 없는 대유형 기대값 두 곳을 따름 결과로<br>주석 문체: 「~다」 체 |

- 스냅숏 다시 뽑기: `test/acceptance/seo-geo-aeo/__golden__/body-text/ko/type-*.txt` 31장을 `corepack pnpm test test/acceptance/seo-geo-aeo/golden-body-text.test.ts -u` 로 다시 뽑았다. 바뀐 장은 한국어 유형 페이지 31장뿐이다(첫 유형 1장·영어 32장·해설·비교 페이지는 그대로). 유형 페이지 다섯 절 겹친 문장을 새 문장으로 바꾼 이 task 의 의도다(task V1·ADR-0053 2.1).
- 결정 기록(시험 수정 요청): `integration_test/acceptance/epic-20261116/subtype-screen.test.ts`(TC-epic-20261116-002)의 `undividedTexts` 묶음이 나눌 수 없는 대유형 결과의 성격·재물 글을 바꾸기 전 기준 파일과 글자로 견준다(184·186·188행). ADR-0053 2.2·task 1절은 이 결과가 유형 페이지 새 문장을 따르게 했다. 같은 시험의 `diffUndivided` 묶음(고친 위치만 허용)은 0건이다. 탐침으로 `undividedTexts` 를 비우면 그 시험이 green 이었고 탐침은 지웠다.
- 기존 인수 시험 대조(V5): 실패 20건 가운데 `baseline-red.json` 의 17건은 그대로이고 밖의 셋은 위 스냅숏(TC-seo-geo-aeo-015, 다시 뽑아 green)·옛 꼴 읽기 회귀(TC-ad-open-global-007, 고쳐 green)·시험 수정 요청(TC-epic-20261116-002)이다.
- 참고: TC-001(TASK-3 몫)을 돌리면 영어 겹침·영어 기록 칸과 (바) 가 red 다. (바) 는 위 미결 사안 둘째 줄이다.

- 결정 기록 (2026-11-27, 하네스): `integration_test/acceptance/epic-20261116/subtype-screen.test.ts` 은 낡았거나 테스트 계획과 달라 이 task 구현 위에서 red 였다. 엔지니어 쓰기 범위 밖이라 이 PR 에서 바꾸지 않았고 QA 시험 수정 task TASK-4(PR #893)가 테스트 계획대로 고쳐 에픽 브랜치에 머지했다. 이 브랜치에 에픽 브랜치를 합쳤고 V 판정은 합친 코드에서 다시 돈 검증 결과를 따른다 <!-- test-fix: TASK-4 -->
