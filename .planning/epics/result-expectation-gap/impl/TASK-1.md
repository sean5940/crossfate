<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-01
last-reviewed: 2026-11-01
status: active
epic-key: result-expectation-gap
task-id: TASK-1
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/tasks/TASK-1.md
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
  - .planning/epics/result-expectation-gap/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 결과 읽기 어댑터와 운세 요약·반응 항목·항목 키 고르기를 짓고 바꾸기 전 선택 골든을 뽑아 커밋한다

## 판정 요약

- 만드는 것: 기존 결과 계산과 문장 고르기 출력을 꼴만 옮기는 `buildResultReading`(문장마다 출처 자리 `{ system, verdict, slot }` 포함)을 채웁니다. 운세 요약·반응 항목·항목 키 고르기 함수를 채웁니다. 같은 어댑터 위에 판정 값을 더한 `dumpSelection`과 골든 뽑기 스크립트를 채웁니다. 바꾸기 전 판에서 뽑은 골든 `selection-base.json`과 비인수 골든 단위 시험을 더합니다. 고르는 규칙은 바꾸지 않습니다.
- 지금 판정할 것:
  - 출처 자리는 규칙 변경 없이 꺼낼 수 있다고 판정했습니다(근거는 1절 A1). 그래서 blocked 가 아닙니다. 다만 `buildProfile`이 고른 자리를 밖으로 내지 않아 `packages/narrate/src/profile.ts`에 출력 칸 둘(`Profile.typeKey`·`DomainSection.pointSources`)을 더합니다. 문장 글과 고르는 순서는 그대로입니다. 이 수정이 TASK 범위("어댑터가 꺼낸다")에 드는지 승인자가 봅니다.
  - 이달 운세 문장이 코드에 없습니다. `thisYearLine`이 올해 한 줄만 냅니다. 그래서 `monthFortune`은 늘 빈 목록이고 `pickFortuneSummary`는 모든 입력에서 `short: true`(1줄)를 냅니다. 이는 brief UX-01의 "운세 요약은 늘 3줄"(brief.md 5.1 default 둘째 줄)과 TC-001·TC-002와 다르게 가는 결정입니다. TASK-1 N절이 "새 문장을 만들지 않는다"고 정했으므로 따릅니다. V4 표의 수를 INDEX N절 상류 확인 요청 1로 넘깁니다.
  - 골든 로캘은 `ko`·`en` 둘입니다. 이 main에서 `en`은 `LOCALE_SETTINGS.en.enabled=false`라 `ENABLED_LOCALES`가 `ko`뿐입니다. 인수 TC-024·026이 `ko`·`en`을 고정으로 요구하므로 상수 `SELECTION_LOCALES = ["ko","en"]`을 씁니다.
  - 한글 판정 값(`type32` 열쇠·십신 이름)은 `ITEM_KEY_PATTERN`을 벗어나므로 1절 A5의 고정 영문 이름표를 씁니다. TASK-0a 대응표는 PR 본문에만 있어 읽지 못했습니다. 대응표와 다르면 대응표를 따릅니다.
- 남은 위험: 운세 요약 3줄 보장이 상류 답 전까지 성립하지 않아 TASK-5의 TC-001·002가 red로 남을 수 있습니다. 올해 문장은 틀에 연도를 끼운 조합 글이라 TASK-8의 `listKoreanResultSentences`가 이 글을 덮어야 TC-025가 통과합니다. 골든을 뽑을 실행기가 불확실합니다(5절 R3). 32개 유형 입력은 탐색 실행으로 정해야 합니다. `verify_gate_mapping.py`는 task 파일의 V 항목을 `[golden]` 같은 꼬리표 형식 때문에 못 읽어 `GATE_MAPPING=skipped`(형식 밖)를 냈습니다. 판정을 하지 않은 것이라 4절의 V1~V5 배정을 손으로 확인했습니다(V 다섯 개 모두 행이 있고 게이트 값은 integration·unit·static뿐).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 이달 운세 문장이 코드에 없어 운세 요약이 1줄(`short: true`)이 됨 | PO·S4a (INDEX N절 상류 확인 요청 1) | V4 표의 수를 넘기고 CR 여부 답을 받는다. 답 전까지 이 task는 새 문장을 만들지 않고 진행한다 |
| `profile.ts`에 출력 칸 둘을 더하는 일이 "규칙 변경 없음" 범위에 드는지 | 사람(승인자) | 드는 것으로 보고 진행한다. 아니라고 하면 ADR-0016을 먼저 고친다(TASK-1 3절) |

## 1. 가정·전제

- A1 (핵심 확인 1: 출처 자리를 꺼낼 수 있는가). 읽은 파일은 `packages/narrate/src/{profile,domainCopy,fortune,typeNames}.ts`·`copy/index.ts`·`locales/ko/{domains,axes,fortune,types}.json`입니다. 문장은 모두 사전 목록에서 결정적으로 고릅니다. 사전 목록 안 순번이 곧 slot입니다.
  - 성격 설명 특징 문장은 영역 A의 `DomainSection.points`(최대 5개)로 봅니다. `buildProfile` 안에서 `points = [...new Set([...fromAxes, ...copy.points])].slice(0, 5)`입니다. `fromAxes`는 소축 `book[축].<positive|negative>.points.slice(0,2)`에서 오고 모자란 몫은 `domainCopy(영역 평균).points`에서 옵니다. 출처(사전 종류·판정 키·목록 안 순번)는 고르는 시점에 이미 정해져 있으나 합친 뒤 밖으로 나오지 않습니다. `Set`이 중복을 빼고 `slice`가 자르므로 어댑터가 글만 보고 자리를 되짚으면 같은 글이 두 목록에 있을 때 모호합니다.
  - 그래서 `buildProfile`의 같은 `flatMap` 안에서 글과 자리를 나란히 모으는 병렬 배열 `pointSources`를 더합니다. 글·순서·개수·분기는 그대로입니다. 이로써 "규칙 변경 없이 꺼낼 수 있다"고 판정합니다. 영역 A는 `domain.copy.points` 5개가 늘 후보에 있어 길이가 5입니다. 특징 문장이 3 미만인 유형은 0으로 예상하며 V4가 숫자로 확인합니다.
  - 올해 문장은 `thisYearLine(readings, locale)` 한 줄입니다(`fortune.thisYear` 틀에 연도·`stages[십신].headline`·`.year`를 끼움). 출처는 `stage`·십신 이름·slot 3으로 정합니다. 이달 운세는 `packages/` 어디에도 없습니다(`fortune.ts` 전문을 읽어 확인).
- A2 (핵심 확인 2: 인수 TC가 기대하는 것). `test/acceptance/result-expectation-gap/selection-golden.test.ts`를 읽었습니다.
  - 골든 경로는 `apps/web/server/results/__fixtures__/selection-base.json`입니다.
  - `@/server/results/selection-snapshot`이 `SELECTION_FIXTURE_INPUTS`(길이 32 이상·원소 `{ id, input }`)·`SELECTION_REFERENCE_TIME`·`dumpSelection(input, locale, referenceTime): Promise<SelectionSnapshot>`를 내보냅니다. `@/server/result-view/result-reading`이 `buildResultReading(input, 'en', SELECTION_REFERENCE_TIME)`을 내보냅니다.
  - 골든은 `{ baseCommit, referenceTime, snapshots: { [입력id]: { ko, en } } }`입니다. 키 목록은 `SELECTION_FIXTURE_INPUTS`의 id와 정렬 뒤 같아야 하고 `new Date(referenceTime).getTime()`이 `SELECTION_REFERENCE_TIME`과 같아야 합니다.
  - 견줌은 `type32`·`scores`·`crossVerdicts`를 `JSON.stringify`로 비교합니다. 구획은 `[sectionId, sources]` 목록(차례 포함)을 `JSON.stringify`로 비교하므로 객체 키 삽입 순서까지 같아야 합니다. `en`은 구획별 `texts` 전체를 `ko`는 구획별 `texts.length`만 견줍니다. 골든 전체의 서로 다른 `type32`가 32개여야 하고 `sources`가 비지 않은 구획이 있어야 합니다.
  - TC-026은 `buildResultReading(input,'en',…)`의 `yearFortune`·`monthFortune`·`personality.features`·`personality.others`·`sections[].sentences` 모든 `text`가 골든 `en` 구획 `texts`의 합집합에 들어야 합니다. 그래서 골든 구획은 읽기에서 만들어 문장을 빠짐없이 담습니다(A6).
  - `expectFixturesReady()`는 `loadReadings()`(입력마다 `ko`·`en` `buildResultReading`)에서 `pickReactionItems`가 4개(없으면 3개)인 결과와 그다음 결과를 요구합니다. 영역 A 특징 문장이 늘 5개라 4개 항목이 나옵니다.
- A3. `SELECTION_REFERENCE_TIME`은 스텁의 `2026-09-06T12:00:00+09:00`을 유지합니다. 기존 결과 시험의 고정 시각은 `new Date("2026-09-06T00:00:00Z")`(`packages/*/src/__tests__/*.test.ts` 일곱 곳)로 KST 같은 날입니다. `computeAll(input, now)`가 `now`의 날짜로 대운과 올해를 계산한다고 보아 판정이 같다고 가정합니다. 틀리면 ADR-0019 6절을 고치라고 돌립니다.
- A4 (핵심 확인 3: baseCommit). 이 worktree에서 `git merge-base origin/main origin/epic/result-expectation-gap` 출력은 `f5662a4058d7f2c23a48933848804d98dc6cd92d`입니다(`origin/main`은 그 뒤 `121d06f`까지 나아갔지만 merge-base는 같음). 골든 `baseCommit`은 이 값으로 적습니다. 스크립트는 ADR 계약대로 `git rev-parse HEAD`를 쓰므로 뽑은 뒤 워커가 `Edit`로 `"baseCommit"` 한 줄만 이 값으로 고치고 PR 본문에 두 값을 적습니다. 함께 `git diff --stat f5662a4058d7f2c23a48933848804d98dc6cd92d..HEAD -- packages/narrate/src/locales`가 빈 출력임을 적습니다. 이 task에서 `packages/narrate/src/profile.ts`는 출력 칸만 더하므로 글·순서는 그 커밋과 같다고 봅니다. 이 가정은 골든 단위 시험(`ko` 글 길이와 `en` 글 전체)과 기존 `narrate` 시험이 지킵니다.
- A5 (출처 이름표). `ITEM_KEY_PATTERN`은 system `[a-z0-9_]+`·verdict `[A-Za-z0-9_-]+`·slot 0~999입니다. 아래 이름은 모두 이 꼴입니다.

  | system | verdict | slot (그 판정의 목록 안 순번) |
  |---|---|---|
  | `axis` | `<축 id>_<positive 또는 negative>` (예: `A1_positive`) | 소축 `points` 목록의 순번(0부터) |
  | `axis` | `<축 id>_split` | 0 (`split` 글 하나) |
  | `axis` | `<축 id>_about` | 0 (`splitNote`가 없어 `about`을 쓴 경우) |
  | `domain` | `<영역 id>_<positive 또는 negative>` (예: `A_positive`) | 목록 `[headline, copy, ...points]`의 순번(headline 0·copy 1·points 2부터) |
  | `domain` | `<영역 id>_nuance` | 0 |
  | `stage` | 십신 영문 이름 | 목록 `[headline, life, decade, year, childHeadline, childCopy]`의 순번 0~5 |
  | `repeat` | `<adjacent 또는 later>_<life 또는 decade>` | 0 (`repeatAdjacent`·`repeatLater` 틀) |

  십신 영문 이름(고정)은 비견 `bigyeon`·겁재 `geobjae`·식신 `siksin`·상관 `sanggwan`·정재 `jeongjae`·편재 `pyeonjae`·정관 `jeonggwan`·편관 `pyeongwan`·정인 `jeongin`·편인 `pyeonin`이고 사전에 없어 `plain`으로 물러선 경우는 `plain`입니다. `type32` 값은 다섯 방향을 `-`로 이은 영문 코드입니다. 성향 발산 `out`·축적 `acc`. 재물 순환 `cir`·축적 `acc`. 관계 속전 `fast`·만전 `slow`. 일 확장 `exp`·심화 `dep`. 시기 만기 `late`·조기 `early`. 예: `발산-순환-속전-확장-만기`는 `out-cir-fast-exp-late`입니다. 이름표는 `result-reading.ts` 안 상수 표로 둡니다.
- A6. 구획 id와 칸 이름은 이 문서가 정합니다(ADR에 없음). 골든 전용 구획은 `year_fortune`·`month_fortune`·`personality_features`·`personality_others`입니다. 읽기의 `sections`는 화면 순서(성격 → 애정 → 직업 → 재물 → 인생 흐름 → 10년 흐름 → 올해 → 시기 → 조심할 것 → 행운 → 계산 근거)에서 성격과 올해를 뺀 차례로 `domain_c`·`domain_d`·`domain_b`·`life_flow`·`luck_flow`·`domain_e`·`cautions`(모두 `kind:'sentences'`)와 `lucky_items`·`cross_compare`(`kind:'custom'`)입니다. `custom` 둘은 골든에서 제외합니다. 이 구획을 화면에 어떻게 그릴지는 TASK-5가 정합니다.
- A7. `ReadingSection.title`은 영역 구획이면 `DomainSection.title`을 씁니다. 나머지는 기존 화면 문구(`getMessages(locale).ui`)의 키를 씁니다: `fortune.lifeTitle`·`fortune.luckTitle`·`fortune.luckyTitle`·`result.cautionsTitle`·`result.howSummary`. 키 이름은 `i18n/ko/ui.json` 135~165행에서 확인했으며 워커가 `getMessages` 반환 꼴로 한 번 더 확인합니다. 개별 항목 제목(조심할 것 카드 제목 등)은 `ReadingSentence`가 글 하나뿐이라 담지 않습니다(5절 R6).
- A8. 이 task는 UI를 바꾸지 않습니다. 결과 페이지·컴포넌트·i18n 문구 파일을 만지지 않으므로 디자인·UI 명세 표는 두지 않습니다(화면 명세는 TASK-3·5 몫).
- A9. 새 화면·뷰가 없어 컨테이너 대안 검토는 해당 없습니다. 결함 수정 task가 아니라 근본 원인 표도 뺍니다.

## 2. 영향 파일

존재를 확인한 경로만 적었습니다(신규는 부모 디렉터리 존재를 확인). 스텁은 TASK-0a가 만든 파일입니다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `packages/narrate/src/profile.ts` | 수정 | `Profile.typeKey`(유형 열쇠 원문)와 `DomainSection.pointSources`(`points`와 같은 순서·길이의 자리 목록) 칸만 더한다. 같은 `flatMap` 안에서 글과 자리를 나란히 모은다. 글·순서·개수·분기는 그대로 | read |
| `apps/web/server/result-view/result-reading.ts` | 수정(스텁 채움) | `buildResultReading`: `computeAll`→`crossRead`→`buildProfile`·`lifeChapters`·`luckChapters`·`thisYearLine` 출력을 `ResultReading`으로 옮기고 A5 이름표를 적용한다. `dumpSelection`이 같이 쓰는 내부 함수도 낸다 | read |
| `apps/web/server/result-view/result-reading-source.ts` | 수정(스텁 채움) | `getResultReadingSource().reading(id, locale)`: `getReading(id)`(`@/lib/store`)로 저장된 입력을 읽어 `buildResultReading(stored.input, locale, new Date())`를 부르고 `resultId`를 채워 돌려준다. 없으면 null. 타입은 이 파일에 둔다 | read |
| `apps/web/server/result-view/fortune-summary.ts` | 수정(스텁 채움) | `pickFortuneSummary`: 올해·이달을 번갈아 모아 앞 3개. 합이 3 미만이면 있는 것 전부와 `short: true` | read |
| `apps/web/server/result-view/reaction-items.ts` | 수정(스텁 채움) | `itemKeyOf`와 `pickReactionItems`(앞 `min(4, 길이)`·3 미만이면 `[]`) | read |
| `apps/web/server/results/selection-snapshot.ts` | 수정(스텁 채움) | `dumpSelection`·`SELECTION_FIXTURE_INPUTS`(32개 유형과 경계 입력)·`SELECTION_LOCALES` | read |
| `apps/web/scripts/ops/dump-selection.ts` | 수정(스텁 채움) | `--out`으로 골든 JSON을 쓰는 운영 스크립트. CI에서 돌리지 않는다 | read |
| `apps/web/server/results/__fixtures__/selection-base.json` | 신규 | 바꾸기 전 판에서 뽑은 골든(생성 파일) | read |
| `apps/web/server/result-view/__tests__/fortune-summary.test.ts` | 신규 | `pickFortuneSummary` 경계(TC-002 가~다) | read |
| `apps/web/server/result-view/__tests__/reaction-items.test.ts` | 신규 | `pickReactionItems`·`itemKeyOf` 경계(TC-009 길이 2·3·4·6) | read |
| `apps/web/server/result-view/__tests__/result-reading.test.ts` | 신규 | 출처 자리 꼴(패턴·길이·slot 범위·`pointSources` 길이)과 결정론 | read |
| `apps/web/server/results/__tests__/selection-golden.test.ts` | 신규 | 비인수 골든 단위 시험(경로에 `acceptance` 없음·TC-ID 없음) | read |

읽기만 한 참조(수정 금지)는 `test/acceptance/result-expectation-gap/selection-golden.test.ts`·`integration_test/acceptance/result-expectation-gap/support/reading-fixture.ts`·`head-checks.ts`·`apps/web/app/[locale]/result/[id]/page.tsx`·`packages/narrate/src/{fortune,domainCopy,typeNames}.ts`·`apps/web/i18n/{config,messages}.ts`·`apps/web/scripts/ops/ops-cli.ts`입니다.

**손대지 말 것**: `packages/narrate/src/locales/**`(V3가 diff 0을 요구). 사전 글·키·목록 길이. `fortune.ts`·`domainCopy.ts`·`typeNames.ts`의 고르는 로직. `packages/engines`·`axes`. 결과 페이지와 컴포넌트. `apps/web/lib/db/**`. 다른 task 몫 스텁(`assemble.ts`·`creator-check.ts`·`request-cookie.ts`·`korean-sentences.ts`·`style-rules.ts`). `test/acceptance/**`와 `integration_test/acceptance/**`(TASK-0b 소유).

graphify skip 사유: worktree에 `graphify-out/graph.json`이 없어 `graphify explain`이 "graph file not found"로 끝났습니다. 5절 R2에서 `buildProfile` 호출자를 파일 단위로 직접 셌습니다.

## 3. Commit 로드맵

한 batch는 한 책임이고 파일은 5개 이하입니다. 게이트와 테스트는 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/result-expectation-gap`로만 돌립니다. 러너를 직접 부르거나 감싸지 않습니다. `GATE_REPEAT_STOP` 줄이 나오면 더 고치지 않고 그 줄을 보고서에 옮겨 끝냅니다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 운세 요약·반응 항목·항목 키 고르기 함수와 경계 시험 | `apps/web/server/result-view/fortune-summary.ts` · `apps/web/server/result-view/reaction-items.ts` · `apps/web/server/result-view/__tests__/fortune-summary.test.ts` · `apps/web/server/result-view/__tests__/reaction-items.test.ts` | 새 테스트 파일 둘(경계값·판정 순서). 래퍼 green |
| 2 | 출처 자리를 `buildProfile`에서 내고 결과 읽기 어댑터를 채움 | `packages/narrate/src/profile.ts` · `apps/web/server/result-view/result-reading.ts` · `apps/web/server/result-view/result-reading-source.ts` · `apps/web/server/result-view/__tests__/result-reading.test.ts` | 새 테스트 파일(출처 꼴·결정론). 기존 `narrate` 시험이 그대로 green(고르기 출력 불변). 래퍼 green |
| 3 | `dumpSelection`·픽스처 입력·골든 뽑기 스크립트 | `apps/web/server/results/selection-snapshot.ts` · `apps/web/scripts/ops/dump-selection.ts` | 뽑기 실행 출력의 서로 다른 `type32`가 32개. 래퍼 green. 인수 TC-024·026은 골든이 없어 아직 red가 정상 |
| 4 | 바꾸기 전 선택 골든 커밋과 비인수 골든 단위 시험 | `apps/web/server/results/__fixtures__/selection-base.json` · `apps/web/server/results/__tests__/selection-golden.test.ts` | 새 테스트 파일(판정 순서·경계값). 래퍼 green이고 인수 TC-024·026 green. 골든 JSON은 생성 파일이라 줄 수 상한 예외 |

**커밋 메시지 초안**(한국어·본문 끝에 `Refs:` 줄)은 다음과 같습니다.

```text
[batch 1]
feat: 운세 요약·반응 항목·항목 키 고르기 함수를 짓고 경계를 시험함

올해와 이달 문장을 번갈아 앞 3개로 모으고 합이 3 미만이면 있는 줄만 내며
short 를 켠다. 반응 항목은 특징 문장 앞 min(4 길이)개이고 3 미만이면 빈 배열이다.
항목 키는 system:verdict:slot 이다.

Refs: TASK-result-expectation-gap-1

[batch 2]
feat: 결과 읽기 어댑터를 채우고 buildProfile 이 고른 문장의 출처 자리를 내게 함

Profile.typeKey 와 DomainSection.pointSources 칸만 더한다. 글과 순서와 개수와
고르는 규칙은 그대로다. 한글 판정 값은 영문 고정 이름표로 옮겨 항목 키 꼴에 맞춘다.

Refs: TASK-result-expectation-gap-1

[batch 3]
feat: dumpSelection 과 픽스처 입력과 골든 뽑기 스크립트를 더함

Refs: TASK-result-expectation-gap-1

[batch 4]
test: 바꾸기 전 판정과 출처 자리와 영어 글 골든을 커밋하고 비인수 골든 시험을 둠

골든 baseCommit 은 epic root 가 갈라진 main 커밋(f5662a4)이다.

Refs: TASK-result-expectation-gap-1
```

### batch 별 구현 메모

**batch 1**
- `pickFortuneSummary(year, month)`는 `i`를 0부터 올리며 `year[i]` 다음 `month[i]` 순으로 모읍니다. 한쪽이 다하면 다른 쪽이 이어집니다. 앞 `FORTUNE_SUMMARY_LINES`개를 `lines`로 하고 `short`는 `lines.length < 3`입니다. 서버 로그 한 줄은 이 순수 함수에서 남기지 않습니다(결과 id를 모릅니다). 부르는 페이지 몫(TASK-5)입니다.
- `itemKeyOf(source)`는 `` `${system}:${verdict}:${slot}` ``입니다. `pickReactionItems(features)`는 길이가 `REACTION_ITEMS_MIN` 미만이면 `[]`이고 아니면 앞 `min(REACTION_ITEMS_MAX 길이)`개를 `{ itemKey, text, source }`로 냅니다.
- 시험 이름에는 TC-ID를 쓰지 않습니다(인수 TC와 앵커가 겹치지 않게). 사례는 올해 `y1 y2 y3`·이달 `m1 m2` → `y1 m1 y2`·false. 올해 `y1`·이달 `m1 m2 m3` → `y1 m1 m2`·false. 올해 `y1`·이달 없음 → `y1`·true. 둘 다 없음 → `[]`·true. 특징 길이 2는 `[]`·3은 3개·4는 4개·6은 앞 4개. 상수 값(3·4·3). 항목 키 `axis:A1_positive:0`이 패턴과 128자 이하를 만족합니다.

**batch 2**
- `profile.ts`: `DomainSection`에 `pointSources: PointSource[]`를 `Profile`에 `typeKey: string`을 더합니다. `PointSource`는 `{ system: string; verdict: string; slot: number }`로 이 파일에 자체 인터페이스를 둡니다(`packages/narrate`가 apps를 import할 수 없음). `fromAxes`를 `{ text, source }`로 모으고 `copy.points`도 `{ text, source: { system:'domain', verdict: `${d.id}_${side}`, slot: 2 + i } }`로 만듭니다. 글 기준 "첫 등장을 남김" 규칙으로 걸러 `slice(0,5)`합니다. `Set`이 첫 등장을 남기므로 같은 규칙입니다. 소축 쪽은 `{ system:'axis', verdict: `${v.axis.id}_${v.direction > 0 ? 'positive' : 'negative'}`, slot: 점 순번 }`입니다.
- `result-reading.ts`: 내부 함수 `buildReadingBundle(input, locale, referenceTime)`가 `{ reading, type32, scores, crossVerdicts }`를 만들고 `buildResultReading`은 `.reading`만 돌려줍니다. 순서와 규칙은 다음과 같습니다.
  - `readings = computeAll(input, referenceTime)`·`cross = crossRead(readings)`·`profile = buildProfile(cross, undefined, locale)`. 닉네임은 문장 고르기에 쓰이지 않아 `undefined`입니다.
  - `typeBlock`은 `name = profile.typeName`·`imageSrc`는 `FortunePanels.tsx`의 `ProfileHero`가 쓰는 `/types/<profile.typeArt>` 규칙·`imageAlt = profile.typeName`입니다. 그림 파일 유무(`hasTypeArt`)는 서버 전용 모듈이라 여기서 가르지 않습니다(TASK-5).
  - `yearFortune = [{ text: thisYearLine(readings, locale), source: stage·십신·slot 3 }]`·`monthFortune = []`.
  - 영역 A: `personality.features`는 A의 `points`와 `pointSources`. `personality.others`는 `[headline(domain slot 0)·copy(slot 1)·(nuance가 null이 아니면 nuance)]`.
  - 나머지 구획은 A6의 id와 순서입니다. 영역 구획 문장은 `[headline·copy·...points·(nuance)]`입니다. `life_flow`는 `lifeChapters` 각 구간의 `[headline·copy]`입니다. `luck_flow`는 `luckChapters` 각 구간의 `[headline·copy]`이며 어린 구간이면 `childHeadline`·`childCopy` slot 4·5입니다. 성별이 없으면 `sentences: []`로 구획만 둡니다.
  - 반복 문장 판정: `fortune.ts`가 `copy`가 반복 틀인지 밖으로 내지 않습니다. 어댑터는 `lastBefore` 로직을 다시 짜지 않고 `lifeChapters`/`luckChapters`가 낸 `copy` 글을 사전의 `meaning` 필드 글과 견줘 같으면 그 slot으로 다르면 `repeat` 이름표로 정합니다. 견줌이 불안정하면(사전에 같은 값이 두 필드에 있음) `fortune.ts`에 `copySource` 병렬 칸을 더하는 일을 이 batch에 포함하고 PR 본문에 적습니다. 이 경우 `fortune.ts`가 포함 파일에 더해지며 파일 5개를 넘으면 batch를 둘로 나눕니다.
  - `cautions`는 `cross.splits.slice(0,3)` 각각의 본문 `s.splitNote ?? s.about` 한 문장입니다. 자리는 `splitNote`면 `axis`·`<축 id>_split`·0이고 `about`이면 `axis`·`<축 id>_about`·0입니다.
  - `lucky_items`·`cross_compare`는 `kind:'custom'`입니다.
  - `scores`는 `{ [axis.id]: v.average }`(축 정의 순서)·`crossVerdicts`는 `cross.verdicts.map(v => `${v.axis.id}:${v.kind}:${v.direction}`)`·`type32`는 A5 이름표로 옮긴 `profile.typeKey`입니다.
  - 출처 값이 `ITEM_KEY_PATTERN`에 안 맞으면 개발 오류로 throw합니다.
- `result-reading-source.ts`: `import "server-only"`를 유지합니다. `reading = async (id, locale) => { const stored = await getReading(id); if (!stored) return null; const r = await buildResultReading(stored.input, locale, new Date()); return { ...r, resultId: id } }`.
- `result-reading.test.ts`(`@vitest-environment node`): `result-reading.ts`는 `server-only`를 import하지 않으므로 대체가 필요 없습니다. 입력 두세 개(예: `1990-05-15` `14:30` 남성·성별 없음)로 모든 출처가 패턴·128자·slot 범위를 만족하는지 봅니다. `features` 길이 5와 `pointSources` 순서 일치를 봅니다. `monthFortune`이 비었음을 봅니다. 같은 입력을 두 번 불러 `JSON.stringify`가 같음을 봅니다.

**batch 3**
- `SELECTION_LOCALES: readonly AppLocale[] = ["ko","en"]` 상수입니다(`ENABLED_LOCALES`는 쓰지 않음).
- `dumpSelection(input, locale, referenceTime)`은 `buildReadingBundle` 결과로 `SelectionSnapshot`을 냅니다. `sections` 순서와 id는 `year_fortune`·`month_fortune`·`personality_features`·`personality_others` 다음에 읽기 `sections` 중 `kind:'sentences'` 전부입니다. 구획의 `sources`와 `texts`는 같은 순서의 병렬 배열입니다. 객체 키 삽입 순서가 골든 일치의 일부이므로 구성 순서를 고정합니다.
- `SELECTION_FIXTURE_INPUTS`는 32개 유형 입력과 경계 입력입니다. 경계 id 예: 자시 경계 `edge-2300`·`edge-0000`(`time` `"23:00"`·`"00:00"`·`"23:59"`). 윤년 2월 29일 `2000-02-29`·`2004-02-29`. 양력 연말 `1999-12-31`·`2023-12-31`. 성별 있는 입력과 없는 입력을 섞어 대운 구획을 덮습니다. id는 안정 문자열(`t01`~`t32`·`edge-...`)이며 골든 키라 한 번 정하면 바꾸지 않습니다.
  - 유형 채우기: 워커가 탐색 스크립트를 스크래치패드에 임시로 써서(저장소에 넣지 않음) 1960~2005년 날짜 후보를 `computeAll`→`crossRead`→`buildProfile`로 돌려 `profile.typeKey`별 첫 후보를 모읍니다. 32개가 안 나오면 시각·성별·출생지(`lat`·`lon`·`tzOffsetMinutes`)를 바꿔 찾습니다. 결과 날짜 문자열만 하드코딩합니다. 못 찾은 유형이 있으면 PR 본문에 수와 목록을 적고 멈춥니다.
- `dump-selection.ts`: `ops-cli.ts`의 `runAsEntry`·`OpsResult` 틀을 따릅니다. `main()`이 `--out`(필수)을 `parseArgs`로 읽고 `SELECTION_FIXTURE_INPUTS × SELECTION_LOCALES`를 `SELECTION_REFERENCE_TIME`으로 뽑아 `{ baseCommit, referenceTime, snapshots }`로 씁니다. `referenceTime`은 `SELECTION_REFERENCE_TIME.toISOString()`이고 `baseCommit`은 `execFileSync('git' ['rev-parse' 'HEAD'])`입니다. 종료 코드는 0과 1입니다. 입력은 배열 순서·로캘은 `ko` 다음 `en`으로 키 순서를 고정합니다.
- 실행기(R3): 이 스크립트는 `@crossfate/*` 패키지를 불러옵니다. 패키지 내부가 확장자 없는 상대 import를 쓰므로 `node --experimental-strip-types` 단독 실행은 `ERR_MODULE_NOT_FOUND`가 날 가능성이 높습니다. 이 worktree는 `node_modules`가 없어 확인하지 못했습니다. 워커가 먼저 `corepack pnpm install --frozen-lockfile --prefer-offline`을 돌리고 `node --experimental-strip-types`를 시도합니다. 실패하면 `corepack pnpm exec vite-node`(vitest 의존성이 보일 때)를 씁니다. 둘 다 안 되면 의존성을 추가하지 말고 미결 사안으로 올려 멈춥니다. `node-entry.test.ts`의 `SCRIPT_NAMES`에는 이 스크립트를 넣지 않습니다.

**batch 4**
- 골든 생성: 실행기로 `--out apps/web/server/results/__fixtures__/selection-base.json`을 돌립니다. 그 뒤 `baseCommit` 한 줄을 `f5662a4058d7f2c23a48933848804d98dc6cd92d`로 `Edit`합니다(A4). 뽑기 전에 `git status`로 batch 1~3이 커밋돼 있는지 확인합니다.
- `selection-golden.test.ts`(경로에 `acceptance` 없음·테스트 이름에 TC-ID 없음·`// @vitest-environment node`): 골든을 `readFileSync`로 읽어 `SELECTION_FIXTURE_INPUTS × SELECTION_LOCALES`마다 `dumpSelection`을 견줍니다. 판정 세 값과 구획별 `[sectionId sources]`는 모든 로캘에서 `texts`는 `ko` 밖 로캘에서만 같아야 합니다. 서로 다른 `type32`가 32개인지·입력마다 로캘 둘이 있는지·`referenceTime` 일치·모든 `sources` 항목이 `ITEM_KEY_PATTERN`에 맞는지 봅니다. git을 부르지 않습니다. 대조로 골든 사본의 `sources[0].slot`에 1을 더하면 견줌이 달라지는 단언을 시험 안에 둡니다. `vi.setConfig({ testTimeout: 60_000 })` 이상을 둡니다.
- V4 표: 골든 JSON의 구획 `year_fortune`·`month_fortune`·`personality_features`의 `texts.length`를 `node -e`로 읽어 입력 수·올해/이달 문장 수·`short`가 true인 입력 수·특징 3 미만 유형 수를 셉니다(러너 호출이 아님).

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 4 | integration | `test/acceptance/result-expectation-gap/selection-golden.test.ts`의 TC-result-expectation-gap-024·026이 골든과 `dumpSelection`·`buildResultReading`을 견줘 통과한다. 서로 다른 `type32` 32개와 입력마다 `ko`·`en`을 확인한다. CIC-0002 명령으로 돈다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-result-expectation-gap-024·026 이 통과한다. 골든의 서로 다른 `type32` 가 32개이고 입력마다 `ko`·`en` 이 있다. |
| V2 | 1 | unit | `fortune-summary.test.ts`·`reaction-items.test.ts`: 번갈아 모으기(가~다)·길이 2·3·4·6·항목 키 꼴 | 비인수 골든 단위 시험과 고르기 함수 단위 시험이 `corepack pnpm test --exclude '**/acceptance/**'` 에서 돌아 통과한다. 골든 사본의 `sources[0].slot` 하나를 바꾸면 그 시험이 실패한다는 대조 결과를 PR 본문에 적는다. |
| V2 | 4 | integration | `apps/web/server/results/__tests__/selection-golden.test.ts`: 골든과 지금 판 `dumpSelection` 견줌(판정 세 값과 `sources`는 `ko`·`en` 모두·`texts`는 `en`). 골든 사본 `sources[0].slot` +1이 다름 | 비인수 골든 단위 시험과 고르기 함수 단위 시험이 `corepack pnpm test --exclude '**/acceptance/**'` 에서 돌아 통과한다. 골든 사본의 `sources[0].slot` 하나를 바꾸면 그 시험이 실패한다는 대조 결과를 PR 본문에 적는다. |
| V3 | 4 | static | `git diff --name-only origin/epic/result-expectation-gap...HEAD -- packages/narrate/src/locales`가 빈 출력이다. `git merge-base origin/main origin/epic/result-expectation-gap` 출력과 `selection-base.json`의 `baseCommit`이 같다(`node -e`로 JSON을 읽어 비교). 두 출력을 PR 본문에 붙인다 | `git diff --name-only origin/epic/result-expectation-gap...HEAD -- packages/narrate/src/locales` 가 비어 있다(사전 글을 바꾸지 않음). `selection-base.json` 의 `baseCommit` 이 `git merge-base origin/main origin/epic/result-expectation-gap` 과 같다. |
| V4 | 4 | static | batch 4에서 골든으로 센 표(입력 수·올해 문장 수·이달 문장 수·`short`가 true인 입력 수·특징 3 미만 유형 수)를 PR 본문에 붙인다. 0이 아니면 INDEX N절 상류 확인 요청 1로 넘긴다. 예상은 올해 1·이달 0·`short` true는 입력 전부·특징 3 미만은 0이다 | PR 본문에 `READINGS` 전부의 올해·이달 문장 수와 `pickFortuneSummary(...).short` 가 true 인 입력 수, 특징 문장 수가 3 미만인 유형 수를 표로 적는다. 0 이 아니면 INDEX N절 상류 확인 요청 1 에 그 수를 넘긴다. |
| V5 | 4 | static | 래퍼 `gate_verify.sh --base origin/epic/result-expectation-gap`가 CIC-0001 다섯 명령(`install --frozen-lockfile --prefer-offline`·`test --exclude '**/acceptance/**'`·`typecheck`·`--filter @crossfate/web lint`·`build`)을 같은 순서로 돌려 green | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). |

배정 근거: V1·V2는 vitest 안에서 실제 모듈을 부르는 시험이라 골든 견줌은 `integration`·순수 함수는 `unit`으로 배정했습니다. 골든은 게이트 다섯 값에 없어 인수 TC도 `integration`입니다. V3·V4·V5는 명령 출력과 PR 본문 표라 `static`입니다. 화면 동작 V는 없습니다.

## 5. 리스크·트레이드오프

- R1 (운세 요약 3줄 미보장): 이달 운세 문장이 없습니다. 대응은 새 문장을 만들지 않고 V4 표로 수를 넘겨 상류 답을 받는 것입니다. TASK-5가 `short: true` 경로로 그립니다. 이 상태에서 TASK-5의 TC-001·002가 red가 될 수 있다는 점을 PR 본문 맨 위에 적습니다.
- R2 (`profile.ts` fan-in): `buildProfile`·`Profile`·`DomainSection`을 부르거나 참조하는 파일이 13개입니다(`profile.ts`·`matchProfile.ts`·`narrate.test.ts`·`leak.test.ts`·`report-content-source.ts`·`match-paid-items-source.ts`·`match-paid-items-source.test.ts`·`FortunePanels.tsx`·`DomainSection.tsx`·결과와 궁합의 `page.tsx`와 `opengraph-image.tsx` 넷). 파일 단위 직접 확인이며 graphify는 skip입니다. caller가 5개를 넘으므로 호환성 전략을 둡니다. 더하는 칸 둘은 출력에 대한 추가이고 기존 칸·순서·글을 건드리지 않습니다. 어느 파일이 `Profile`·`DomainSection` 객체를 리터럴로 만들면 필수 칸 추가로 `typecheck`가 깨집니다. 그때는 해당 칸을 optional(`pointSources?`·`typeKey?`)로 바꾸고 결과 읽기 쪽은 값이 없으면 throw합니다. 이 처리는 batch 2 같은 파일 범위 안에서 합니다.
- R3 (골든 뽑기 실행기): batch 3 메모를 따릅니다. 실행기를 못 찾으면 멈추고 사람에게 올립니다. 의존성을 더해 풀지 않습니다.
- R4 (`ko` 글 의존): 골든 `ko` 구획은 길이만 견줍니다. TASK-8이 `ko` 글을 바꿔도 단위 시험과 인수 TC가 green입니다. 구획의 문장 수(`texts.length`)는 안 바뀌어야 합니다(목록 길이 불변이 ADR-0019의 전제).
- R5 (결정론): `dumpSelection`은 입력과 `referenceTime`만 씁니다. `JSON.stringify` 키 순서가 골든 일치의 일부이므로 객체 구성 순서를 바꾸는 리팩터를 금합니다. 같은 입력 두 번 호출의 일치를 `result-reading.test.ts`가 지킵니다.
- R6 (골든이 안 지키는 틈): 개별 항목 제목(조심할 것 카드 제목·구간 이름 같은 보조 라벨)과 유형 이름·한 줄 설명(`typeLine`은 읽기에 안 담음)은 `ReadingSentence`에 없어 골든이 글을 견주지 않습니다. 이 틈은 TASK-8이 이 글들을 다시 쓸 때만 문제입니다. PR 본문에 "골든이 덮지 않는 사전 영역"으로 적고 TASK-8 계획이 별도 가드를 정하게 합니다.
- R7 (조합 문장): `thisYearLine`(틀에 연도 삽입)과 반복 문장(`repeatAdjacent`·`repeatLater` 틀에 이전 구간 이름 삽입)은 사전 값 그대로가 아닙니다. TASK-8의 `listKoreanResultSentences`와 TC-025가 "고른 문장이 모두 목록에 든다"를 단언하면 조합 글이 걸릴 수 있습니다. PR 본문에 조합 문장 두 종류를 적어 TASK-8이 목록 구성을 정하게 합니다.
- R8 (`ENABLED_LOCALES` 불일치): 골든은 `en`을 포함하지만 이 main에서 `en`은 꺼져 있습니다. 시험이 `ENABLED_LOCALES`에 기대면 `en`이 빠져 TC-026이 빈 비교가 됩니다. 그래서 `SELECTION_LOCALES` 상수를 씁니다.
- R9 (생성 JSON 크기): 입력 약 40개 × 로캘 2 × 구획 최대 13개 분량이라 수백 KB가 될 수 있습니다. 1MB를 넘으면 사람에게 알립니다. 이하면 그대로 커밋합니다.
- R10 (병렬 변경): `epic/fortune-calendar`가 `yearFortuneLine`(ADR-0005)으로 올해 문장을 바꾸면 `yearFortune` 출처가 바뀝니다. ADR-0016에 따라 나중에 머지되는 쪽이 맞춥니다. 이 task는 현 main의 `thisYearLine` 기준입니다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 충족 · unit apps/web/server/result-view/__tests__/fortune-summary.test.ts·reaction-items.test.ts 래퍼 green(GATE_VERIFY_RESULT=green checks=5). 골든 단위 시험(batch 4)은 이 batch 밖 | skip: worktree 에 graphify-out/graph.json 없음(impl-plan 2절과 같음). 두 함수는 스텁 시그니처 그대로 몸체만 채웠고 export 이름·인자 변경 없음 | 안 돌림 — 래퍼 밖 러너 직접 호출 금지라 되돌려 빨개지는지 확인하지 못함 | 테스트: fortune-summary.test.ts, reaction-items.test.ts ← V2 — 케이스 12개 / 경계값 8·단위 변환 0·판정 순서 2·null 빈값 2·화면 동작 0 (상수 값 케이스 2개는 경계값에 셈)<br>테스트 이름: 제목 12개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 12개 = 케이스 12개, 상수 확인 2개는 구현 상수를 되읽는 성격이라 메인이 지워도 무방<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 충족(이 batch 몫) · unit apps/web/server/result-view/__tests__/result-reading.test.ts, 기존 narrate 시험(narrate.test.ts·leak.test.ts) 그대로 green. 래퍼 green(GATE_VERIFY_RESULT=green checks=5). V1·V3~V5 는 batch 4 몫 | `Profile`·`DomainSection` 은 export 타입이고 참조 파일 13개(impl-plan R2 직접 계수). 칸 추가만 했고 기존 칸·글·순서는 그대로, typecheck 통과로 리터럴 생성처 없음 확인. graphify skip: worktree 에 graphify-out/graph.json 없음 | 안 돌림 — 래퍼 밖 러너 직접 호출 금지라 되돌려 빨개지는지 확인하지 못함 | 테스트: result-reading.test.ts ← V2 — 케이스 6개 / 경계값 1·단위 변환 0·판정 순서 1·null 빈값 1·화면 동작 0 (나머지 3개는 결정론·꼴 확인으로 5절 R5 대응)<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V·결함 종류 대응은 아님 — 결정론·유형 코드 꼴 2개는 메인이 지워도 무방<br>주석 문체: 직역·의인화·자리 0건. 비고: 첫 래퍼 실행에서 leak.test 가 `typeKey` 의 한글 값을 다른 언어 누출로 잡아, 영문 코드 변환을 result-reading 이 아닌 profile.ts 로 옮김 |
| 3 | 이 batch 몫 V 없음(V1~V5 는 batch 4). 래퍼 green(GATE_VERIFY_RESULT=green checks=5). 32개 유형 입력은 임시 탐침 시험(커밋 안 함)으로 1960~1989년 983개 후보를 훑어 서로 다른 `typeKey` 32개를 모았다. 뽑기 스크립트 실행은 못 함 — node·vite-node·tsx 직접 호출이 allowlist 에서 거부됨(R3) | `dumpSelection`·`SELECTION_FIXTURE_INPUTS` 는 스텁 시그니처 그대로, `SELECTION_LOCALES` 는 신규 export. 스텁 시절 호출처는 인수 시험뿐이라 caller 변경 없음. graphify skip: worktree 에 graphify-out/graph.json 없음 | 안 돌림 — 래퍼 밖 러너 직접 호출 금지 | 테스트: 안 씀 — 이 batch 는 골든 뽑기 입력·스크립트이고 판정 로직은 batch 2 의 `buildReadingBundle` 에 있다. 견줌 시험은 batch 4 가 쓴다<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V2 충족 · integration apps/web/server/results/__tests__/selection-golden.test.ts, 래퍼 green(GATE_VERIFY_RESULT=green checks=5). 골든 사본 `sources[0].slot` +1 이면 출처 견줌이 달라지는 대조 단언을 시험 안에 둠. V5 충족 · static 래퍼 다섯 명령 모두 ok. V3 부분 · baseCommit 은 Edit 로 f5662a4058d7f2c23a48933848804d98dc6cd92d 로 고침, git 출력 비교는 PR 본문 몫(워커는 git 을 부르지 않음). V4 · static 골든 Grep 계수: 입력 39·올해 문장 1(39개 전부)·이달 0(39개 전부)·fortune short true 39(=전 입력)·특징 문장 5(전 입력, 3 미만 유형 0) → 이달 문장 없음, INDEX N절 상류 확인 요청 1 로 넘김. V1 · integration test/acceptance TC-024·026 은 래퍼 제외라 이 batch 에서 돌리지 못함(not-yet), 인수 시험 코드와 골든 꼴을 눈으로 대조함. 골든 크기 1,329,562바이트(R9: 1MB 초과, 알림) | skip: worktree 에 graphify-out/graph.json 없음. 이 batch 는 export 변경 없음(골든 JSON·시험 파일만 추가) | 안 돌림 — 래퍼 밖 러너 직접 호출 금지. 대신 시험 안 slot+1 대조 단언이 견줌이 빈 비교가 아님을 보임 | 테스트: selection-golden.test.ts ← V2 — 케이스 7개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (골든 견줌 회귀 방어 시험이라 다섯 결함 종류에 직접 대응하지 않음, V2 의 골든 견줌 요구로 존재)<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 결함 종류 대응은 없고 모두 V2 골든 견줌 요구에 대응<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 이 문서는 `node_modules`가 없는 worktree에서 읽기만으로 작성했습니다. 실행으로 확인하지 못한 것은 골든 뽑기 실행기(R3)·32개 유형 입력 채우기·기존 `narrate` 시험이 `Profile` 리터럴을 쓰는지(R2)입니다.
- TASK-0a의 PR 본문 대응표는 읽지 못했습니다. 대응표와 A5·A6·A7의 이름이 다르면 대응표를 따르고 차이를 PR 본문에 적습니다.
- 착수 지점: 8a2890c
