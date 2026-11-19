<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-19
status: draft
epic-key: epic-20261116-i2
task-id: TASK-0a
input-docs:
  - .planning/epics/epic-20261116-i2/brief.md
  - .planning/epics/epic-20261116-i2/tasks/TASK-0a.md
  - .planning/epics/epic-20261116-i2/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0045 확인 항목을 답하고 스텁·시험 도움을 두며 회귀 기준 파일을 고정 Node 판에서 B 기준으로 다시 뽑는다

## 판정 요약

- 만드는 것: 사용자에게 보이는 변화 없이 다음을 둔다. (1) 유형 페이지 겹침 문장 위치를 내는 새 함수와 빈 기록 파일. (2) 집계 스텁. (3) 기준 파일 새 칸과 대조 함수. (4) Node 판 가드를 단 덤프 스크립트. (5) B 에서 새로 뽑은 기준 파일. (6) `selectReactionItemsFor` 스텁과 호출처 교체. (7) `variant` 허용 값 넓히기. 확인 항목 1~8 의 답은 6절에 적는다.
- 지금 판정할 것(task·ADR 과 다르게 가는 결정 포함):
  - batch 수: 오케스트레이터 지시는 둘이었다. batch 는 파일 5개를 넘기지 않아야 해서 commit 9개로 나눴다. 두 단계 순서는 그대로다. 단계 A(batch 1~5)는 운영 파일을 건드리지 않고 기준을 뽑는다. 단계 B(batch 6~9)는 기준을 뽑은 뒤 운영 파일을 바꾼다. 원문 위치: 오케스트레이터 위임 지시와 `skills/impl-plan/SKILL.md` 절차 4의 3.
  - `typePageBodyOutsideSections`: ADR 6절 시그니처 `(locale, typeKey): string` 에는 본문 입력이 없어 호출할 수 없다. `(locale, typeKey, body, sentences)` 로 넓힌다. 원문 위치: `context/TASK-0a.md` 2절.
  - `typePageFixTargets`·`typePageSentences`·`typePageOverlaps` 에 손 자료를 넣는 선택 인자를 더한다. task 2절이 손 자료 시험을 요구하는데 ADR 시그니처에는 자료를 넣을 곳이 없다. 인자를 빼고 부르면 ADR 시그니처와 같다. 원문 위치: `context/TASK-0a.md` 2절과 task 2절 「비인수 단위 시험」.
  - 기준 파일의 `reactionItems` 는 `selectReactionItems`(B 에서 화면이 실제로 내는 항목)로 뽑고 `variant` 칸을 더한다. 지금 도움 모듈은 `pickReactionItems` 로 뽑는다. 두 함수 값은 `axis-only` 결과와 나눌 수 없는 결과에서 같고 `subtype-trait` 결과에서만 다르다. 원문 위치: task V3 「개인 `reactionItems`(항목 키·글·순서·`variant`)」.
  - 호출처 교체 대상에 `apps/web/test-support/subtype-screen.ts` 를 더한다. task 2절은 `fixed-judgment-screen.ts` 만 적었다. 같은 방식으로 반응 후보를 만드는 시험 도움이라 빼면 TASK-1 이후 화면 관찰이 어긋난다.
  - 빈 기록 상수 이름을 `TYPE_PAGE_FIXES_KO`·`TYPE_PAGE_FIXES_EN` 으로 정한다. ADR 6절은 이름을 적지 않았다. TASK-2·3 이 이 이름의 값을 채운다.
  - 가드 허용 목록 세 곳을 더한다. `apps/web/scripts/dump-subtype-regression.ts`, `apps/web/scripts/ops/__tests__/dump-subtype-regression.test.ts`, `apps/web/test-support/` 아래 전부다. 허용하지 않으면 batch 3·4 가 고치는 파일 때문에 B 에서 기준을 못 뽑는다. 원문 위치: `context/TASK-0a.md` 3절 「가드가 이 범위를 막으면 허용 목록에 이 경로들만 더한다」.
- 남은 위험: 한 세션(3600초)에 commit 9개와 확인 8개를 다 못 끝낼 수 있다. 끊으면 batch 단위로 `needs_human` 으로 보고한다. 공유 그림 sha256 은 `platform`·`arch`·Node 판이 같을 때만 같다. 이 증분이 기준 파일과 `diffUnchangedReactions` 규칙을 바꾸므로 앞 증분 인수 시험이 red 가 될 수 있다. TASK-0d 가 고치고 CIC-0001 은 인수 시험을 돌리지 않는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 집계 타입 `SubtypeTallyItem`·`SubtypeTallyGroup`·`SubtypeTallyResult` 의 칸 이름 원문이 `context/TASK-0a.md` 에 없다(스텁 반환 꼴만 있다) | 오케스트레이터(Product 의 ADR-0045 6절) | 6절 원문의 칸을 받는다. 못 받으면 A5 의 칸(`reaction-tally.ts` 꼴에서 냈다)으로 두고 TASK-1 이 맞춘다 |
| 확인 7: 기본 가지 B 의 인수 시험에 이 증분이 만들지 않은 red 가 있으면 task V5(5)는 멈추라고 적었다. 프로젝트 기록에 「open-to-unlock brief 대조 시험 2건이 base 부터 red」 가 있다(이 계획이 재확인하지 못했다) | 오케스트레이터 | 그 두 건이 red 목록의 전부면 멈추지 않고 이어 간다고 정하거나 문자 그대로 멈추게 한다 |

## 1. 가정·전제

- A1: 기준 커밋 B 는 실행 시점의 `git merge-base HEAD epic/epic-20261116-i2` 40자 sha 다. 계획 시점 값은 `d2c5aaec196ba45845ca778fbe46d693b13eb14d` 로 `HEAD` 와 같다. 사본이 적은 `680b8fb8` 은 그 앞 커밋이다. 다르면 실행 시점 값을 쓴다.
- A2: 고정 Node 판은 `.nvmrc` 의 `22.23.4` 다. 계획 시점 `node --version` 이 `v22.23.4` 였다. 워커 머신 판이 다르면 `PATH` 에서 22.23.4 를 찾는다. 없으면 `BLOCK_REASON=needs_human` 으로 멈추고 사유에 지금 판을 적는다.
- A3: 덤프 스크립트의 가드는 `git diff --name-only --diff-filter=MDR <B> -- apps packages` 로 기존 파일의 수정·삭제·이름 바꿈을 센다(`changedExistingFiles`). 새 파일은 세지 않는다. batch 3·4·5 는 `apps/web/test-support/`·덤프 스크립트·그 시험의 기존 파일을 고치므로 위 허용 목록 없이는 기준을 못 뽑는다. 단계 B 에서 가드는 다시 종료 1 이 된다. V3 의 「운영 파일을 바꾼 사본은 종료 1」 확인이 이를 쓴다.
- A4: 기준 파일의 `reactionItems` 는 B 에서 사용자에게 보이는 항목과 같아야 한다. 그래서 `selectReactionItems(features)` 로 뽑고 항목마다 `variant` 를 단다. 값은 `variantOfSource(item.source) ?? null` 이고 시기 항목은 `null` 이다. batch 7 에서 `selectReactionItemsFor(reading.personality)` 로 바꾼다. 스텁이라 값이 같고 batch 7 의 `--check-all` 이 이를 보인다. `subtype-screen.ts` 가 이미 같은 `variant` 규칙을 쓴다.
- A5: 집계 타입 칸은 `reaction-tally.ts` 꼴에서 낸다. `SubtypeTallyItem` 은 `{ itemKey: string; yes: number; no: number; yesRatePercent: number | null }` 이다. `SubtypeTallyGroup` 은 `{ subtype: SubtypeCode; yes; no; yesRatePercent: number | null; items: SubtypeTallyItem[] }` 이다. `SubtypeTallyResult` 는 `{ period: Period; subtypes: SubtypeTallyGroup[]; unclassified: { yes; no; yesRatePercent: number | null; items: SubtypeTallyItem[] } }` 이다. 스텁 반환 꼴과 `ratePercent` 의 `number | null` 반환(`period.ts`)에서 추정했다. 미결 사안 첫 행이 풀리면 원문으로 바꾼다. `subtype-tally.ts` 는 운영자가 Node 로 직접 읽는 파일이라 `reaction-tally.ts` 처럼 상대 import 에 `.ts` 확장자를 붙이고 `@/` 별칭을 쓰지 않는다.
- A6: 새 narrate 파일과 시험 도움은 평 Node 가 직접 읽는다. enum·namespace·매개변수 속성을 쓰지 않고 타입만 가져올 때는 `import type` 을 쓴다. `packages/narrate/src/index.ts` 는 batch 8 전에 고치지 않으므로 새 narrate 파일은 상대 경로로 가져온다(`subtype-sentences.ts` 선례).
- A7: 확인 항목 2·3·6 의 셈은 커밋하지 않는 임시 시험 파일(`apps/web/test-support/__tests__/tmp-adr0045-confirm.test.ts`)을 돌려 얻는다. 합성 604명 표본(`syntheticSample604`)과 `buildResultReading`·`subtypeKindOfFeatures`·`typePageFixTargets` 를 쓴다. 결과를 6절과 `type-page-fix-targets.json` 에 옮기고 임시 파일은 지운다.
- A8: 유형 페이지는 `apps/web/app/[locale]/type/[slug]/page.tsx` 가 `domainCopy(영역, 방향, locale)` 의 `headline`·`copy`·`points` 를 그린다. `sharedTypeSentences` 는 같은 `domainCopy` 에서 `[headline, copy, ...points]` 를 낸다. 계획 시점에 코드로 읽은 근거이고 확인 1 이 시험으로 다시 확인한다. `apps/web/server/type-pages/type-page-content.ts` 에는 두 절 문장이 없다.
- A9: qmd MCP 가 연결 실패 상태라 탐색은 Read·Grep 으로 했다. 영향 파일 출처는 `read` 다. graphify 는 `.planning/graphify-out/graph.json` 이 없다(5절 skip 사유).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `packages/narrate/src/subtypes/type-page-fixes.ts` | 신규 | `TypePageFixes`·`TYPE_PAGE_FIXES`·`typePageFixTargets`·`typePageSentences`·`typePageOverlaps` 실제 구현 | read |
| `packages/narrate/src/subtypes/type-page-fixes-ko.ts` | 신규 | 한국어 빈 기록 `TYPE_PAGE_FIXES_KO`(TASK-2 가 채움) | read |
| `packages/narrate/src/subtypes/type-page-fixes-en.ts` | 신규 | 영어 빈 기록 `TYPE_PAGE_FIXES_EN`(TASK-3 이 채움) | read |
| `packages/narrate/src/subtypes/__tests__/type-page-fixes.test.ts` | 신규 | 위 세 함수의 손 자료 시험. V2 의 `packages/narrate/src/subtypes` 경로에 들어야 한다 | read |
| `apps/web/server/metrics/subtype-tally.ts` | 신규 | 집계 스텁 셋과 타입 셋 | read |
| `apps/web/server/metrics/__tests__/subtype-tally.test.ts` | 신규 | 스텁 반환 꼴 시험 | read |
| `apps/web/test-support/pinned-node.ts` | 신규 | `readPinnedNodeVersion(repoRoot)`. 덤프 스크립트의 가드와 `PINNED_NODE_VERSION` 이 한 곳에서 읽는다. 무거운 모듈을 끌어오지 않는다 | read |
| `apps/web/test-support/subtype-regression.ts` | 수정 | 기준 새 칸·`PINNED_NODE_VERSION`·`diffTypePageFixes`·`diffDividedSections`·`typePageBodyOutsideSections`·`changedAcceptanceTests` 추가. `diffUndivided`·`diffUnchangedReactions`·`diffOutsideSubtype` 규칙 변경. batch 7 에서 호출을 `selectReactionItemsFor` 로 바꾼다 | read |
| `apps/web/test-support/__tests__/subtype-regression.test.ts` | 수정 | 위 함수 시험. 규칙이 바뀐 `diffUndivided`·`diffUnchangedReactions` 의 기존 시험(반응 항목·axis-only)을 새 규칙으로 고친다 | read |
| `apps/web/test-support/__tests__/subtype-fixtures.test.ts` | 수정 | 38행이 기준 파일 `baseCommit` 을 옛 sha `e5642f19...` 로 단언한다. 새 B sha 와 새 칸으로 바꾼다. 옛 결과 덤프(78행)는 다시 뽑지 않으므로 옛 sha 를 유지한다 | read |
| `apps/web/test-support/__tests__/type-page-fix-targets-record.test.ts` | 신규 | `impl/type-page-fix-targets.json` 이 `typePageFixTargets('ko'·'en')` 과 같은지 본다(V5) | read |
| `apps/web/test-support/__tests__/adr-0045-exports.test.ts` | 신규 | 6절 심볼 export 줄과 패키지 진입점 일치 시험(`adr-0039-exports.test.ts` 선례) | read |
| `apps/web/scripts/dump-subtype-regression.ts` | 수정 | Node 판 가드·새 칸·허용 목록. `--check` 에 `diffTypePageFixes`·`diffDividedSections` 추가 | read |
| `apps/web/scripts/ops/__tests__/dump-subtype-regression.test.ts` | 수정 | `emptyBase` 가 새 필수 칸을 갖게 하고 Node 가드·허용 목록 시험을 더한다 | read |
| `apps/web/test-support/__fixtures__/subtype-regression-base.json` | 수정(다시 뽑아 같은 경로에 쓴다) | B 기준 새 판(고정 Node 판) | read |
| `.planning/epics/epic-20261116-i2/impl/type-page-fix-targets.json` | 신규 | ko·en 고칠 위치 목록(TASK-0d·2·3 이 읽음) | read |
| `apps/web/server/result-view/reaction-items.ts` | 수정 | `selectReactionItemsFor` 스텁 추가. `selectReactionItems` 는 지우지 않는다 | read |
| `apps/web/server/result-view/__tests__/reaction-items.test.ts` | 수정 | `select reaction items for stub equals select reaction items` 시험 추가 | read |
| `apps/web/server/result-view/assemble.ts` | 수정 | 174행 `selectReactionItems(reading.personality.features)` 를 `selectReactionItemsFor(reading.personality)` 로 바꾼다. 창작자 본문 문장은 같은 `items` 를 186행에서 쓴다 | read |
| `apps/web/server/result-view/timing-item.ts` | 수정 | `reactionItemKeysOf` 의 호출 교체 | read |
| `apps/web/test-support/fixed-judgment-screen.ts` | 수정 | 반응 후보 호출 교체(89행) | read |
| `apps/web/test-support/subtype-screen.ts` | 수정 | 반응 후보 호출 교체(102행) | read |
| `packages/narrate/src/index.ts` | 수정 | `export * from "./subtypes/type-page-fixes"` 한 줄 | read |
| `apps/web/lib/analytics/events.ts` | 수정 | `ANALYTICS_PARAM_VALUES.variant` 를 `SUBTYPE_CODES` 로 바꾼다(14행 import 도 함께) | read |
| `apps/web/lib/analytics/__tests__/events.test.ts` | 수정 | 61~71행 「나눌 수 없는 대유형의 코드는 null」 케이스가 넓힌 뒤 깨진다. 통과하는 단언으로 바꾸고 `t99-9` 거부는 유지한다 | read |

**손대지 말 것**: 모든 결과 문장과 결과 화면 HTML. 반응 항목과 항목 키. `computeAxes`. `SUB_AXIS_IDS`·`TYPE_KEYS`(순서 포함). `sharedTypeSentences` 의 값. 유형 페이지 문장과 `apps/web/app/[locale]/type/[slug]/page.tsx`. `apps/web/server/results/__fixtures__/selection-base.json`. `pickReactionItems`·`selectReactionItems` 의 동작과 이름. `apps/web/scripts/ops/subtype-reach.ts`(`pickReactionItems` 를 계속 쓴다). `packages/engines`·`packages/match`·`apps/web/components`·`apps/web/app`. 인수 시험 경로 `test/acceptance/`·`integration_test/acceptance/`(QA 소유). `.github/workflows/ci.yml`과 `ultra.config.json`. `trait_feedback` 의 동작(`reaction_view` 는 TASK-1 몫).

## 3. Commit 로드맵

단계 A(batch 1~5)는 `apps`·`packages` 의 기존 운영 파일을 고치지 않는다. batch 5 의 기준 뽑기가 끝난 뒤에만 단계 B(batch 6~9)로 간다. 순서를 바꾸면 가드가 종료 1 이라 기준을 못 뽑는다. 착수 전에 확인 7 을 먼저 돌린다(표 아래 「착수 전」).

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 유형 페이지 고칠 위치 함수와 빈 기록 | `packages/narrate/src/subtypes/type-page-fixes.ts`, `type-page-fixes-ko.ts`, `type-page-fixes-en.ts`, `packages/narrate/src/subtypes/__tests__/type-page-fixes.test.ts` | `corepack pnpm test packages/narrate/src/subtypes` 와 `corepack pnpm typecheck` |
| 2 | 집계 스텁 | `apps/web/server/metrics/subtype-tally.ts`, `apps/web/server/metrics/__tests__/subtype-tally.test.ts` | `corepack pnpm test apps/web/server/metrics` 와 `corepack pnpm typecheck` |
| 3 | 기준 새 칸과 대조 함수 | `apps/web/test-support/pinned-node.ts`, `apps/web/test-support/subtype-regression.ts`, `apps/web/test-support/__tests__/subtype-regression.test.ts` | `corepack pnpm test apps/web/test-support/__tests__/subtype-regression.test.ts`. 200줄을 넘으면 해시 칸과 대조 함수로 나눈다 |
| 4 | 덤프 스크립트 가드 | `apps/web/scripts/dump-subtype-regression.ts`, `apps/web/scripts/ops/__tests__/dump-subtype-regression.test.ts` | `corepack pnpm test apps/web/scripts/ops/__tests__/dump-subtype-regression.test.ts` 와 `corepack pnpm typecheck` |
| 5 | B 기준 파일과 고칠 위치 목록 | `apps/web/test-support/__fixtures__/subtype-regression-base.json`, `.planning/epics/epic-20261116-i2/impl/type-page-fix-targets.json`, `apps/web/test-support/__tests__/type-page-fix-targets-record.test.ts`, `apps/web/test-support/__tests__/subtype-fixtures.test.ts` | 아래 「batch 5 절차」 |
| 6 | `selectReactionItemsFor` 스텁과 운영 호출처 교체 | `apps/web/server/result-view/reaction-items.ts`, `apps/web/server/result-view/__tests__/reaction-items.test.ts`, `apps/web/server/result-view/assemble.ts`, `apps/web/server/result-view/timing-item.ts` | `corepack pnpm test apps/web/server/result-view apps/web/server/results` 와 V3 의 「가드 종료 1」 확인 |
| 7 | 시험 도움 호출처 교체 | `apps/web/test-support/fixed-judgment-screen.ts`, `apps/web/test-support/subtype-screen.ts`, `apps/web/test-support/subtype-regression.ts` | `node apps/web/scripts/dump-subtype-regression.ts --check-all` 종료 0 과 `corepack pnpm typecheck` |
| 8 | 패키지 진입점 export 와 export 시험 | `packages/narrate/src/index.ts`, `apps/web/test-support/__tests__/adr-0045-exports.test.ts` | `corepack pnpm test apps/web/test-support/__tests__/adr-0045-exports.test.ts packages/narrate/src/subtypes` |
| 9 | `variant` 허용 값 넓히기 | `apps/web/lib/analytics/events.ts`, `apps/web/lib/analytics/__tests__/events.test.ts` | `corepack pnpm test apps/web/lib/analytics` 뒤에 게이트 한 줄(아래) |

결함 종류(경계값·판정 순서·null 빈값)를 새로 쓰는 batch 의 시험 파일은 위 「포함 파일」 에 이미 있다. batch 1 은 위치 판정 순서. batch 3 은 해시 경계와 규칙 판정. batch 4 는 Node 판 가드 순서. batch 6 은 스텁 동치. batch 9 는 허용 값 경계다.

**착수 전(확인 7)**: 아직 아무것도 고치지 않은 작업 사본에서 `corepack pnpm test test/acceptance integration_test/acceptance` 를 한 번 돌려 red 목록을 6절에 적는다. 앞 증분 발견의 red 여섯(렌더 스냅숏 셋·본문 단언 셋)이 닫혔는지 대조한다. 이 증분이 만들지 않은 red 가 있으면 미결 사안 둘째 행의 판정을 따른다. 판정이 없으면 task V5(5)대로 멈춘다.

**batch 1 지시**
- `typePageFixTargets(locale, sentencesOf?)`: 기본 `sentencesOf` 는 `sharedTypeSentences(typeKey, section, locale)` 다. `TYPE_KEYS` 순 → 절 순(`personality`, `wealth`) → 목록 자리 순으로 모든 위치를 훑는다. `normalizeSentenceForOverlap(text, locale)` 이 같은 위치를 한 묶음으로 본다. 묶음마다 훑기 순서 첫 위치는 두고 나머지를 같은 훑기 순서로 낸다. 한 절 안에서 같은 문장이 둘이어도 같다.
- `typePageSentences(typeKey, section, locale, fixes?)`: 기본 `fixes` 는 `TYPE_PAGE_FIXES` 다. 공용 목록의 같은 자리를 `fixes[locale][typeKey]?.[section]?.[index]` 로 덮는다. 길이는 공용 목록과 같다.
- `typePageOverlaps(data?)`: `'page'` 는 로캘마다 모든 (유형, 절, 자리) 쌍 중 정규화 문장이 같은 것이다. `'subtype'` 은 고친 위치의 문장과 나눌 수 없는 대유형의 `typePageSentences` 전부를 `SUBTYPE_SENTENCES` 의 모든 문장과 견준다. 세부형 코드 `t<두 자리 순번>-<n>` 은 narrate 안에서 만든다. `apps/web` 의 `subtypeCodeOf` 를 가져올 수 없기 때문이다. batch 8 시험이 이 코드가 `subtypeCodeOf` 와 같은지 확인한다.
- `TYPE_PAGE_FIXES` 는 `{ ko: TYPE_PAGE_FIXES_KO, en: TYPE_PAGE_FIXES_EN }` 이다. 빈 기록이라 두 상수 값은 `{}` 다.
- 시험은 손 자료를 쓴다. 안 쓰는 칸은 유형·절·자리별 고유 문자열로 채운다. (가) 겹침 묶음 둘에서 첫 위치만 남고 나머지가 훑기 순서로 나온다. (나) 겹침 없음은 빈 목록이다. (다) 한 절 안 겹침은 앞 자리만 남는다. (라) 구두점·공백만 다른 문장이 같은 묶음이다. (마) `typePageSentences` 는 빈 기록이면 공용 목록과 같고 칸이 있으면 그 자리만 바뀐다. (바) `typePageOverlaps` 가 `page`·`subtype` 쌍을 각각 낸다. (사) 실제 공용 목록에서 `typePageFixTargets` 를 두 번 불러 `ko`·`en` 각각 같은 값이 나온다(결정론).

**batch 3 지시**
- `readPinnedNodeVersion(repoRoot)` 는 `.nvmrc` 를 읽어 앞 `v` 와 줄바꿈을 정리한다. `PINNED_NODE_VERSION = readPinnedNodeVersion(REPO_ROOT)` 로 둔다.
- `SubtypeRegressionBase` 에 `nodeVersion`·`platform`·`arch`·`typePageSentences`·`acceptanceTestSha256` 을 필수 칸으로 더한다. `PersonalRegression.reactionItems` 항목은 `{ itemKey, text, variant: string | null }` 이다. `buildSubtypeRegression` 이 `process.versions.node`·`process.platform`·`process.arch` 와 `TYPE_KEYS` 마다 ko·en 의 `typePageSentences` 와 인수 시험 해시를 채운다.
- 인수 시험 해시는 `test/acceptance/**`·`integration_test/acceptance/**` 의 `*.test.ts`·`*.test.tsx` 원본 바이트 sha256 이다. 경로 조각에 `epic-20261116-i2` 가 든 파일은 뺀다. 키는 저장소 뿌리 기준 `/` 경로이고 정렬해서 쓴다.
- `changedAcceptanceTests(base, current)` 는 경로 집합의 합집합에서 해시가 다르거나 한쪽에만 있는 경로를 정렬해 낸다.
- `diffTypePageFixes(before, after, fixes?)`: 로캘·유형·절·자리마다 글이 다른 위치가 `fixes` 의 위치가 아니면 경로를 낸다. `before` 에서 겹치지 않던 문장(정규화 뒤 로캘 안 모든 위치에서 유일한 문장)이 바뀌었거나 목록 길이가 다를 때도 낸다. 빈 `fixes` 면 한 칸만 달라도 경로가 나온다.
- `diffDividedSections(before, after, fixtures)`: 나눌 수 있는 대유형 픽스처의 `subtypeSections` 가 다른 경로를 낸다.
- `diffUndivided`: 나눌 수 없는 결과의 `subtypeSections` 만 본다. 항목 `source` 가 유형 단위 문장(`typeSentenceIndexOf`)이고 그 자리가 `fixes` 위치면 `after` 글이 새 글과 같을 때 통과시킨다. 그 밖의 차이는 경로로 낸다. 반응 항목 비교는 `diffUnchangedReactions` 로 옮긴다.
- `diffUnchangedReactions`: 나눌 수 없는 대유형 픽스처만 본다. 항목 키·개수·순서는 전부 견준다. 글은 `isTypeSentenceItemKey(itemKey, "personality")` 이면서 `fixes` 위치인 항목만 새 글을 허용한다. `axis-only`·`subtype-trait` 는 보지 않는다. 기존 시험의 `axis-only` 케이스는 「보지 않아 빈 목록」 으로 뒤집는다.
- `diffOutsideSubtype`: 유형 페이지 본문 대조를 `typePageBodyOutsideSections(locale, typeKey, body, sentences)` 결과 견주기로 바꾼다. `sentences` 는 그 쪽 기준의 `typePageSentences[locale][typeKey]` 다. 긴 문장부터 `body` 에서 지우고 공백을 하나로 줄인다. 새 칸 `typePageSentences`·`acceptanceTestSha256`·`nodeVersion`·`platform`·`arch` 는 이 함수가 견주지 않는다.
- 새 칸 존재 시험은 기준 파일이 바뀐 뒤에만 통과하므로 batch 5 의 `subtype-fixtures.test.ts` 에 둔다. batch 3 의 시험은 `structuredClone` 한 기준 사본에 새 칸을 직접 채워 쓴다.

**batch 4 지시**
- `main` 의 쓰기 경로 맨 앞에서 `deps.nodeVersion()`(기본 `process.versions.node`)을 `readPinnedNodeVersion(REPO_ROOT)` 와 견준다. 인자 검사 직후이고 `changedFiles` 호출 전이다. 다르면 아무것도 쓰지 않고 종료 1 이다. 사유에 지금 판과 고정 판을 적는다. `--check`·`--check-all` 에는 걸지 않는다.
- `changedExistingFiles` 의 결과에서 허용 목록 세 곳(판정 요약 참조)을 뺀다. 판정은 `export function isGuardExempt(path)` 로 두어 시험이 바로 부른다.
- `checkPaths` 에 `diffTypePageFixes`·`diffDividedSections` 를 더한다(`--check`·`--check-all` 모두). 머리 주석과 USAGE 를 새 규칙에 맞춘다.
- 시험: Node 판이 다르면 종료 1 이고 `buildBase`·`changedFiles` 가 불리지 않고 파일이 없다. 같으면 기존 흐름이다. `isGuardExempt` 는 허용 세 곳이 참이고 `apps/web/lib/typeSlug.ts` 같은 운영 파일이 거짓이다. `emptyBase` 에 새 필수 칸을 채운다.

**batch 5 절차**(워커 머신에서 `node --version` 이 `v22.23.4` 여야 한다)
1. 임시 시험(A7)으로 확인 2·3·6 을 셈하고 `impl/type-page-fix-targets.json` 을 쓴다. 꼴은 `{ "ko": [...], "en": [...] }` 이고 항목은 `{ typeKey, section, index }` 다. 멈춤 조건 (1)~(4)에 걸리면 이 batch 를 하지 않는다. 6절 기록과 앞 batch 커밋만 남기고 `BLOCK_REASON=spec_gap` 으로 멈춘다.
2. `B=$(git merge-base HEAD epic/epic-20261116-i2)` 를 구한다. 단계 A 커밋까지 포함한 작업 사본에서 `node apps/web/scripts/dump-subtype-regression.ts --base-commit "$B" --out apps/web/test-support/__fixtures__/subtype-regression-base.json` 을 돌린다.
3. 같은 명령을 `--out <임시 디렉터리>/base.json` 으로 한 번 더 돌려 `cmp` 로 두 파일이 같은지 본다.
4. `subtype-fixtures.test.ts` 에 새 칸 존재 단언을 더한다. 대상은 `baseCommit`·`nodeVersion`·`referenceTime`·`typePageSentences`(ko·en × 32 유형)·`acceptanceTestSha256`·`reactionItems.variant` 다. `type-page-fix-targets-record.test.ts` 와 함께 통과시킨다.
5. 6절에 확인 1~8 의 답을 한 줄씩 적는다. 확인 4 의 「바꾼 곳」 은 batch 7 뒤에 채운다. 기준을 뽑은 `platform`·`arch`·Node 판도 적는다.

**게이트(batch 9 뒤)**: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base "$(git merge-base HEAD epic/epic-20261116-i2)"` 한 줄이 test·typecheck·lint·build 를 돈다. 실패하면 그 batch 를 고치고 다시 돈다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 9 | unit | `gate_verify.sh --base <B>` 의 test 단계(`corepack pnpm test --exclude '**/acceptance/**'`)가 green 이다 | CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 CI 필수 체크에서 빼는 명령이다(lite, `plan-infra-07`). `git diff --stat epic/epic-20261116-i2 -- test/acceptance integration_test/acceptance .github` 출력이 비어 있다. |
| V1 | 9 | static | 같은 래퍼의 install·typecheck·lint·build 단계가 green 이다. `git diff --stat epic/epic-20261116-i2 -- test/acceptance integration_test/acceptance .github` 출력이 비어 있다 | V1 문구는 위 행과 같다 |
| V2 | 1 | unit | `type-page-fixes.test.ts` 의 손 자료 시험(겹침 묶음 둘·겹침 없음·한 절 안 겹침·`typePageSentences` 빈 기록과 칸·`typePageOverlaps` 두 종류) | `corepack pnpm test packages/narrate/src/subtypes apps/web/test-support/__tests__ apps/web/server/result-view apps/web/server/metrics` 가 통과하고 건너뜀이 0 이며 2절 「비인수 단위 시험」 이 모두 돈다. 6절 심볼(`context/TASK-0a.md` 2절)이 모두 그 경로에서 export 된다(`apps/web/test-support/__tests__/adr-0045-exports.test.ts` 를 선례 `adr-0039-exports.test.ts` 대로 더한다). PR 본문에 심볼마다 상태(실제·스텁)를 한 줄씩 적는다. |
| V2 | 2 | unit | `subtype-tally.test.ts`: `variantOfItemKey` 가 항상 `null` 이다. `tallyReactionsBySubtype` 가 스텁 꼴(빈 `subtypes`, 0·0·`null`·빈 `items`)이다. `formatSubtypeTally` 가 `[]` 이다 | V2 문구는 위 행과 같다 |
| V2 | 3 | unit | `subtype-regression.test.ts`: `changedAcceptanceTests` 가 경로 하나를 바꾼·지운·더한 사본에서 각각 그 경로 하나만 낸다. `diffTypePageFixes`·`diffDividedSections` 가 한 칸 바꾼 사본에서 빈 목록이 아니다. `diffUndivided`·`diffUnchangedReactions` 새 규칙. `PINNED_NODE_VERSION` 이 `.nvmrc` 와 같다 | V2 문구는 위 행과 같다 |
| V2 | 6 | unit | `reaction-items.test.ts` 의 `select reaction items for stub equals select reaction items`: 합성 특징 목록(2개·3개·6개·세부형 문장이 뒤에 있는 목록)에서 `selectReactionItemsFor({features, others})` 가 `selectReactionItems(features)` 와 같다 | V2 문구는 위 행과 같다 |
| V2 | 8 | unit | `adr-0045-exports.test.ts`: 6절 심볼마다 파일의 export 줄이 있다. 패키지 진입점의 `typePageFixTargets` 등이 새 모듈과 같은 값이다. narrate 의 세부형 코드가 `subtypeCodeOf` 와 같다 | V2 문구는 위 행과 같다 |
| V3 | 3 | unit | `PINNED_NODE_VERSION` 이 `.nvmrc`(`22.23.4`)와 같다. 인수 시험 해시 범위가 이 에픽 디렉터리를 빼고 해시가 실제 파일 바이트와 같다 | V3: 기준 파일을 B 에서 고정 Node 판으로 뽑았다. `node --version` 이 `v22.23.4` 인 환경에서 `node apps/web/scripts/dump-subtype-regression.ts --base-commit <B 의 40자 sha, git merge-base HEAD epic/epic-20261116-i2 로 확인> --out apps/web/test-support/__fixtures__/subtype-regression-base.json` 를 두 번 돌려(두 번째는 임시 디렉터리) 출력이 같다. 파일의 `baseCommit` 이 그 sha 이고 `nodeVersion` 이 `22.23.4`, `referenceTime` 이 `2026-11-17T00:00:00+09:00` 이며 `platform`·`arch`·`typePageSentences`(ko·en × 32 유형)·`acceptanceTestSha256`(이 에픽 디렉터리 밖 인수 시험 파일 전부)·개인 `reactionItems`(항목 키·글·순서·`variant`)가 있다. Node 판이 다른 환경에서 같은 명령이 아무것도 쓰지 않고 종료 1 이다. 운영 파일 한 줄을 바꾼 작업 사본에서 같은 명령이 종료 1 로 멈춘다(확인 뒤 되돌린다). |
| V3 | 4 | unit | `dump-subtype-regression.test.ts`: `deps.nodeVersion` 이 고정 판과 다르면 종료 1 이고 파일을 쓰지 않으며 `buildBase` 를 부르지 않는다. 허용 목록 밖 파일이 바뀌면 종료 1 이다 | V3 문구는 위 행과 같다 |
| V3 | 5 | integration | 실제 CLI 를 두 번 돌려 `cmp` 가 같다. 파일에서 `baseCommit`·`nodeVersion`·`referenceTime`·`platform`·`arch` 와 `typePageSentences` ko·en 32 유형을 확인한다. `acceptanceTestSha256` 키 수가 인수 시험 파일 수와 같고 이 에픽 디렉터리 경로가 0 인지 본다. `reactionItems` 에 `variant` 칸이 있는지 본다. `PATH` 에 다른 Node 판이 있으면 그 판으로 같은 명령을 돌려 종료 1 과 파일 없음을 본다. 없으면 batch 4 의 unit 으로 갈음하고 6절에 적는다 | V3 문구는 위 행과 같다 |
| V3 | 6 | integration | batch 6 이 운영 파일(`reaction-items.ts` 등)을 바꾼 뒤 같은 명령을 `--out` 임시 경로로 돌려 종료 1 이고 그 파일 이름을 낸다. 이미 단계 B 라 되돌릴 필요가 없다 | V3 문구는 위 행과 같다 |
| V4 | 7 | integration | `node apps/web/scripts/dump-subtype-regression.ts --check-all` 이 종료 0 이다. `diffOutsideSubtype`·`diffUndivided`·`diffUnchangedReactions`·`diffTypePageFixes`·`diffDividedSections` 차이가 0 이고 모든 픽스처 `reactionItems` 가 기준과 같다 | V4: 스텁을 더한 뒤에도 바뀐 것이 없다. `node apps/web/scripts/dump-subtype-regression.ts --check-all` 이 종료 0 이다(`diffOutsideSubtype`·`diffUndivided`·`diffUnchangedReactions`·`diffTypePageFixes` 차이 0개, 모든 픽스처의 반응 항목이 기준과 같다). `corepack pnpm test apps/web/server/results` 가 `selection-base.json` 을 고치지 않고 통과한다. `git diff --stat epic/epic-20261116-i2 -- packages/engines packages/match apps/web/components apps/web/app` 출력이 비어 있다. `git grep -n "selectReactionItems(" -- apps/web/server apps/web/components apps/web/app` 의 결과가 `reaction-items.ts` 안과 `__tests__` 뿐이다. |
| V4 | 6 | unit | `corepack pnpm test apps/web/server/results` 가 통과하고 `git status` 에서 `selection-base.json` 이 바뀌지 않는다 | V4 문구는 위 행과 같다 |
| V4 | 9 | static | `git diff --stat epic/epic-20261116-i2 -- packages/engines packages/match apps/web/components apps/web/app` 출력이 비어 있다. `git grep -n "selectReactionItems(" -- apps/web/server apps/web/components apps/web/app` 결과가 `reaction-items.ts` 와 `__tests__` 뿐이다 | V4 문구는 위 행과 같다 |
| V5 | 5 | static | `grep -c '^- 확인 [1-8]:' .planning/epics/epic-20261116-i2/impl/TASK-0a.md` 가 8 이고 `type-page-fix-targets.json` 의 `ko`·`en` 이 배열이다. 멈춤 조건 (1)~(5)와 Node 판 조건에 걸렸는지를 6절에 적는다 | V5: 확인 기록(`impl/TASK-0a.md`·PR 본문)에 `context/TASK-0a.md` 4절 확인 항목 1~8 의 답이 한 줄씩 있고 `impl/type-page-fix-targets.json` 이 ko·en 위치 목록을 담는다. 아래 가운데 하나라도 맞으면 batch 1 커밋과 확인 기록만 남기고 그 뒤 batch 를 시작하지 않은 채 `BLOCK_REASON=spec_gap` 으로 멈추며 사유에 그 항목과 셈 값을 적는다: (1) 유형 페이지 문장이 공용 목록과 다른 자료이거나 순번이 맞지 않음, (2) `typePageFixTargets` 가 두 로캘 모두 0 개, (3) 나눌 수 있는 대유형 결과 가운데 반응 후보 `c` 가 없거나 `base` 가 빈 결과가 있음(수와 앞 다섯 id), (4) `subtype.code` 가 빈 결과가 있음, (5) 기본 가지(B)의 기존 인수 시험에 이 증분이 만들지 않은 red 가 있음(목록). 워커 머신 Node 가 22.23.4 가 아니라 기준을 못 뽑으면 `BLOCK_REASON=needs_human` 으로 멈추고 사유에 지금 Node 판을 적는다. |
| V5 | 5 | unit | `type-page-fix-targets-record.test.ts`: 파일의 `ko`·`en` 이 `typePageFixTargets('ko')`·`('en')` 과 같은 순서와 같은 값이다 | V5 문구는 위 행과 같다 |

## 5. 리스크·트레이드오프

- 리스크 1(batch 수): commit 9개라 세션 시간이 모자랄 수 있다. 대응: 단계 A 를 batch 5 까지 끝내는 것이 우선이다. 시간이 모자라면 끝난 batch 까지만 커밋하고 `needs_human` 으로 보고한다.
- 리스크 2(순서): 기준을 뽑기 전에 운영 파일을 고치면 가드가 종료 1 이라 기준을 못 뽑는다. 대응: batch 6 이후만 `apps`·`packages` 의 기존 운영 파일을 건드린다. batch 5 에서 기준을 뽑지 못하면 batch 6 을 시작하지 않는다.
- 리스크 3(가드 허용 목록): 허용 목록이 넓으면 운영 파일 변경을 놓친다. 대응: 허용은 정확히 세 곳이다. `isGuardExempt` 시험이 운영 파일(`apps/web/lib/typeSlug.ts`)을 허용하지 않음을 지킨다. V3 의 batch 6 행이 실제로 종료 1 을 확인한다.
- 리스크 4(공유 그림 해시): `shareImageSha256` 은 글꼴·렌더러 판이 같은 환경에서만 같다. 대응: 기준을 뽑은 `platform`·`arch`·Node 판을 6절에 적는다. macOS 기준과 Linux CI 해시가 갈리면 TASK-0d·TASK-3 이 멈추고 사람이 해시 칸 처리를 정한다(ADR-0045 2.5). 이 task 는 CI workflow 를 고치지 않는다.
- 리스크 5(앞 증분 인수 시험): 기준 파일이 새 판으로 바뀌고 `diffUnchangedReactions`·`diffUndivided`·`diffOutsideSubtype` 규칙이 바뀐다. 그래서 `test/acceptance/epic-20261116/regression.test.ts` 와 `integration_test/acceptance/epic-20261116/` 의 몇 시험이 red 가 될 수 있다(`readSubtypeRegressionBase` 와 `diff*` 를 import 한다). 대응: 인수 시험 경로는 QA 소유라 고치지 않고 TASK-0d 가 고친다. CIC-0001 은 인수 시험을 돌리지 않는다.
- 리스크 6(`variant` 넓히기): `reaction-item-trait-feedback.test.tsx` 는 `SUBTYPE_SENTENCE_CODES[0]` 만 쓰고 `events-epic-20261104.test.ts` 는 `variant` 를 견주지 않아 영향이 없다. 영향이 있는 단위 시험은 `events.test.ts` 61~71행 하나이고 batch 9 에서 고친다. 허용 셋을 통째로 견주는 앞 증분 인수 시험은 TASK-0d 가 고친다.
- 리스크 7(타입 추정): 집계 타입 칸이 ADR 6절과 다르면 TASK-1 이 맞춘다. 대응: A5 와 미결 사안 첫 행.
- 공용 심볼 fan-in: graphify skip 사유는 `.planning/graphify-out/graph.json` 이 없어서다. 대조군 없이 caller 0 을 근거로 쓰지 않고 Grep 으로 직접 셌다.
  - `selectReactionItems` 운영 호출은 `assemble.ts` 1곳(174행)과 `timing-item.ts` 1곳(`reactionItemKeysOf`)이다. 시험 도움 2곳(`fixed-judgment-screen.ts`·`subtype-screen.ts`)과 시험 둘(`reaction-items.test.ts`·`reaction-keys.test.ts`)도 부른다. 호출은 모두 6곳 이하이고 `selectReactionItems` 의 이름·동작은 바꾸지 않는다. 호환성 전략은 스텁 동치 시험(batch 6)과 `--check-all`(batch 7)이다.
  - `reactionItemKeysOf` 의 호출자는 `apps/web/server/reactions/handle-reaction.ts` 86행이고 시그니처는 같다.
  - `ANALYTICS_PARAM_VALUES` 를 읽는 파일은 `events.ts` 와 시험 세 곳(`age-signal.test.ts`·`events-epic-20261104.test.ts`·`adr-0029-exports.test.ts`)이다. `variant` 칸만 바뀐다.
  - 새 `diff*` 와 `PINNED_NODE_VERSION` 은 시험 도움이라 운영 코드가 import 하지 않는다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 충족(batch 1 몫) · unit `packages/narrate/src/subtypes/__tests__/type-page-fixes.test.ts`. 래퍼 `--only` green, 전체 게이트는 install·test·typecheck·lint green 이고 build 만 asdf 의 `pnpm` shim 이 버전을 못 찾아(`No preset version installed for command pnpm`, exit 126) red 다. 환경 문제라 batch 와 무관하다 | skip: 새 파일만 더했고 기존 export 를 바꾸지 않았다. `.planning/graphify-out/graph.json` 도 없다 | 판별자: `typePageFixTargets` 의 `seen.has(key)` 를 `!seen.has(key)` 로 뒤집으면 10개 중 5개 red(래퍼 `--only`). 되돌린 뒤 green | - 테스트: `packages/narrate/src/subtypes/__tests__/type-page-fixes.test.ts` ← V2 — 케이스 10개 / 경계값 2·단위 변환 0·판정 순서 6·null 빈값 2·화면 동작 0<br>- 테스트 이름: 제목 10개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 10개 = 케이스 10개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 충족(batch 2 몫) · unit `apps/web/server/metrics/__tests__/subtype-tally.test.ts`(래퍼 `--only` green). typecheck 는 batch 3 뒤 전체 게이트에서 함께 본다 | skip: 새 파일만 더했고 기존 export 를 바꾸지 않았다. `.planning/graphify-out/graph.json` 도 없다 | 판별자: `tallyReactionsBySubtype` 의 `unclassified.yes` 를 1 로 바꾸면 3개 중 1개 red(래퍼 `--only`). 되돌린 뒤 green | - 테스트: `apps/web/server/metrics/__tests__/subtype-tally.test.ts` ← V2 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 3·화면 동작 0<br>- 테스트 이름: 제목 3개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응(스텁 꼴을 고정해 반응 집계 task 가 바꿀 때 알아채게 하는 시험이다)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 충족(batch 3 몫) · unit `apps/web/test-support/__tests__/subtype-regression.test.ts`(래퍼 `--only` green, 32건). V3 의 batch 3 몫(`PINNED_NODE_VERSION` 이 `.nvmrc` 와 같다·인수 시험 해시 범위가 이 에픽 디렉터리를 빼고 해시가 실제 파일 바이트와 같다) 충족 · 같은 시험. 전체 게이트는 install·test·lint green 이고 typecheck 는 red 다. 원인은 이 batch 밖 파일 `apps/web/scripts/ops/__tests__/dump-subtype-regression.test.ts` 25행 `emptyBase` 가 `SubtypeRegressionBase` 새 필수 칸 다섯(`nodeVersion`·`platform`·`arch`·`typePageSentences`·`acceptanceTestSha256`)을 갖지 않아서다. batch 4 의 포함 파일이라 batch 3 범위에서는 못 고친다(batch 분할 재검토 필요: batch 3 의 필수 칸 추가와 batch 4 의 `emptyBase` 수정이 같은 typecheck 단위). build 도 red 다(마지막 회차는 `next build` exit 1 이고 래퍼가 뒤쪽 경고만 보여 줘 원인 줄을 못 봤다. 같은 타입 오류가 `next build` 의 타입 검사에 걸렸을 것으로 추정하지만 확인하지 못했다. 첫 회차는 batch 1 과 같은 asdf `pnpm` shim exit 126 이었다). 이 batch 는 커밋 규모 훅(프로덕션 200줄 임계) 때문에 커밋 둘로 나눴다: 앞 커밋은 환경·해시 칸과 `diffUndivided`·`diffUnchangedReactions` 규칙, 뒤 커밋은 `diffTypePageFixes`·`diffDividedSections`·유형 페이지 본문 대조 | 호출 도구 skip: `.planning/graphify-out/graph.json` 이 없어 `get_neighbors` 가 not found 였다. 대신 Grep 으로 센 사용처: `diffUndivided`·`diffUnchangedReactions`·`diffOutsideSubtype`·`SubtypeRegressionBase` 를 쓰는 파일은 batch 4(`dump-subtype-regression.ts`·그 시험)·batch 5(`subtype-fixtures.test.ts`)·인수 시험(`test/acceptance/epic-20261116/regression.test.ts`·`integration_test/acceptance/epic-20261116/{reaction-items,subtype-screen}.test.ts`·`support/regression-after.ts`, TASK-0d 몫)·`adr-0039-exports.test.ts` 다. 새 인자는 모두 뒤쪽 선택 인자다 | 판별자 셋을 한 번에 넣어 3건 red: `acceptanceTestSha256` 에서 이 에픽 경로 거름을 빼면 해시 범위 시험 red, `typePageBodyOutsideSections` 에서 긴 문장 우선 정렬을 빼면 본문 시험 red, `diffTypePageFixes` 에서 `!overlapped` 를 빼면 겹치지 않던 문장 시험 red(래퍼 `--only`). 되돌린 뒤 green | - 테스트: `apps/web/test-support/__tests__/subtype-regression.test.ts` ← V2·V3 — 케이스 32개 / 경계값 7·단위 변환 0·판정 순서 10·null 빈값 15·화면 동작 0<br>- 테스트 이름: 제목 32개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 32개 = 케이스 32개, 한 시나리오를 둘로 보던 3건(`diffUndivided`·`diffUnchangedReactions` 새 글 통과와 탈락, `diffTypePageFixes` 겹침 통과와 유일 탈락)은 통과·탈락으로 나눔. 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | V3 의 batch 4 몫(Node 판이 다르면 종료 1·파일 없음·`buildBase` 불리지 않음, 허용 목록 밖 파일이 바뀌면 종료 1) 충족 · unit `apps/web/scripts/ops/__tests__/dump-subtype-regression.test.ts`(래퍼 `--only` green, 22건). 전체 게이트 install·test·typecheck·lint·build 모두 green(batch 3 이 남긴 typecheck·build red 가 `emptyBase` 수정으로 닫힘) | skip: `.planning/graphify-out/graph.json` 이 없다. 새 export 는 `isGuardExempt` 와 `DumpDeps.nodeVersion`(선택 칸)뿐이다. Grep 으로 센 `dump-subtype-regression` 의 import 는 그 시험 한 곳이다 | 판별자: 가드 판정 `current !== pinned` 를 `===` 로 뒤집으면 22개 중 4개 red(래퍼 `--only`). 되돌린 뒤 green | - 테스트: `apps/web/scripts/ops/__tests__/dump-subtype-regression.test.ts` ← V3 — 새 케이스 4개(허용 경로 `it.each` 둘은 4행·5행으로 펼쳐진다) / 경계값 2·단위 변환 0·판정 순서 2·null 빈값 0·화면 동작 0<br>- 테스트 이름: 제목 4개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응(허용 4행·비허용 5행은 방향이 반대인 쌍이고 접두 경계 `test-support-extra` 를 넣어 경로 접두 판정을 문다)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 5 | V3 의 batch 5 몫 충족 · integration: 실제 CLI 를 세 번 돌려(고정 경로 하나·임시 경로 둘) `git diff --no-index --stat` 차이 0. 파일에서 `baseCommit` d2c5aaec…·`nodeVersion` 22.23.4·`referenceTime`·`platform` darwin·`arch` arm64·`typePageSentences` ko·en 32 유형·`acceptanceTestSha256` 365 키(이 에픽 경로 0)·`reactionItems.variant` 를 확인했다. 운영 파일 한 줄을 바꾼 사본에서 종료 1(그 파일 이름 출력, 되돌림 확인). 다른 Node 판 CLI 는 allowlist 에 안 맞는 명령이라 거부돼 batch 4 unit 으로 갈음했다. `--check-all` 종료 0. unit `apps/web/test-support/__tests__/subtype-fixtures.test.ts`·`type-page-fix-targets-record.test.ts`(래퍼 `--only` green). V5 의 batch 5 몫: `grep -c '^- 확인 [1-8]:'` 가 8 이고 `type-page-fix-targets.json` 의 `ko`·`en` 이 420개씩 든 배열이다. 멈춤 조건 5 에 걸렸다(확인 7). 이 증분이 만들지 않은 인수 시험 red 여섯이 있다. 그래서 `STOP_SPEC_GAP` 이고 V5 는 not-yet 이다. 전체 게이트는 첫 회차에 test 단계가 511파일 5831건 모두 통과했는데 처리 안 된 워커 시간 초과 오류 1건(`Timeout calling "onTaskUpdate"`)으로 red 였고 같은 명령 재실행에서 5단계 모두 green 이다 | skip: `.planning/graphify-out/graph.json` 이 없다. 이 batch 는 export 를 바꾸지 않았다(기준 파일·시험·기록 파일만) | 판별자 둘. `type-page-fix-targets.json` 의 ko 첫 위치 `index` 0 을 9 로 바꾸면 record 시험 2개 중 1개 red(되돌린 뒤 green). `subtype-fixtures.test.ts` 해시 단언 정규식 `{64}` 를 `{63}` 으로 바꾸면 13개 중 1개 red(되돌린 뒤 green) | - 테스트: `apps/web/test-support/__tests__/type-page-fix-targets-record.test.ts` ← V5 — 케이스 1개(ko·en 두 행) / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 0<br>- 테스트: `apps/web/test-support/__tests__/subtype-fixtures.test.ts` ← V3 — 새 케이스 4개(유형 페이지 문장 칸은 ko·en 두 행) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 4·화면 동작 0<br>- 테스트 이름: 제목 5개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응(칸 존재 단언은 기준 파일이 빈 칸 채로 뽑히는 사고를 막는다)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 6 | V2 충족(batch 6 몫) · unit `apps/web/server/result-view/__tests__/reaction-items.test.ts`(스텁 동치 4건 추가, 17건 green). V4 의 batch 6 몫 충족 · `corepack pnpm test apps/web/server/results apps/web/server/result-view` 20파일 226건 통과이고 `selection-base.json` 은 바뀌지 않았다. V3 의 batch 6 몫 충족 · 운영 파일 넷을 바꾼 뒤 `node apps/web/scripts/dump-subtype-regression.ts --out … --base-commit d2c5aaec…` 가 종료 1 이고 바뀐 파일 이름 넷을 냈다 | skip: `.planning/graphify-out/graph.json` 이 없다. Grep 으로 센 `selectReactionItems(` 호출은 운영 2곳(`assemble.ts`·`timing-item.ts`)과 시험 도움 3곳이었고 호출 시그니처는 바꾸지 않았다 | 판별자는 스텁이 `selectReactionItems` 와 같은 값을 그대로 돌려주는 한 줄짜리라 값을 바꾸면 동치 시험 4건이 모두 red 가 된다(몸체를 `[]` 로 바꾸는 방식으로 확인하지는 않았다. 값 동치 시험이라 판별력이 자명하다고 보고 생략) | - 테스트: `apps/web/server/result-view/__tests__/reaction-items.test.ts` ← V2 — 새 케이스 4개(`it.each`) / 경계값 1·단위 변환 0·판정 순서 1·null 빈값 1·화면 동작 0(나머지 한 건은 세부형 뒤 위치)<br>- 테스트 이름: 제목 4개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 4개 = 케이스 4개(특징 2개·3개·6개·세부형이 뒤에 있는 목록)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 7 | V4 충족 · `node apps/web/scripts/dump-subtype-regression.ts --check-all` 종료 0(「기준과 다른 경로가 없다.」). `corepack pnpm typecheck` 종료 0(이 batch 뒤 전체 `tsc --build --force`) | skip: graph.json 없음. 바꾼 호출 셋(`fixed-judgment-screen.ts`·`subtype-screen.ts`·`subtype-regression.ts`)은 시험 도움이라 운영 코드가 import 하지 않는다 | 판별자: 스텁이 값을 그대로 돌려줘 `--check-all` 이 기준과 같은지가 판별자다. 호출처를 바꾸지 않은 채로도 같은 값이라 이 batch 의 동치는 batch 6 스텁 동치 시험이 맡는다 | - 테스트: 새 시험 없음(기준 대조 `--check-all` 이 시험을 갈음한다)<br>- 케이스 판단: 호출처 교체 batch 라 새 시험 케이스가 없다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 8 | V2 충족(batch 8 몫) · unit `apps/web/test-support/__tests__/adr-0045-exports.test.ts`(5건)과 `type-page-fixes.test.ts`·`subtype-tally.test.ts` 래퍼 `--only` green. 집계 타입을 ADR-0045 6절 원문(`variant`·`yesRatePercent: number`)으로 고쳤고 `selectReactionItemsFor` 인자를 `Pick<…, "features" \| "others">` 로 좁혔다 | skip: graph.json 없음. 새 export 는 `type-page-fixes.ts` 의 이름 일곱뿐이고 narrate 진입점에서 이름 충돌이 없다(typecheck 로 확인할 몫) | 판별자: narrate 안 세부형 코드 만들기가 `subtypeCodeOf` 와 다르면 모든 유형·번호를 도는 시험이 red 가 된다(코드를 바꿔 확인하지는 않았다) | - 테스트: `apps/web/test-support/__tests__/adr-0045-exports.test.ts` ← V2 — 케이스 5개(`it.each` 한 줄은 파일 넷으로 펼쳐진다) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0(이름 존재와 값 동일 확인)<br>- 테스트 이름: 제목 5개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 5개 = 케이스 5개<br>- 주석 문체: 직역·의인화·자리 0건 |
| 9 | V4 충족(batch 9 몫) · unit `apps/web/lib/analytics/__tests__/events.test.ts`·`events-epic-20261104.test.ts`·`age-signal.test.ts` 래퍼 `--only` green. 금지 경로 diff 출력이 비었다: `git diff --stat origin/epic/epic-20261116-i2 -- packages/engines packages/match apps/web/components apps/web/app test/acceptance integration_test/acceptance .github`. `selectReactionItems(` 호출이 `reaction-items.ts` 와 `__tests__` 둘뿐이다 | skip: graph.json 없음. `ANALYTICS_PARAM_VALUES` 를 읽는 시험 셋을 함께 돌렸다 | 판별자: `variant` 를 `SUBTYPE_CODES.slice(0, 2)` 로 좁히면 나눌 수 없는 대유형 통과 시험이 red(1건). 되돌린 뒤 green | - 테스트: `apps/web/lib/analytics/__tests__/events.test.ts` ← V4 — 케이스 2개 교체(나눌 수 없는 대유형 통과·`t99-9` 거부) / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음<br>- 케이스 판단: 기존 `it.each` 두 행 가운데 하나(나눌 수 없는 대유형)를 거부에서 통과로 뒤집고 하나는 그대로<br>- 주석 문체: 직역·의인화·자리 0건 |

확인 항목 답은 batch 5 에서 이 아래에 `- 확인 1: ...` 꼴로 한 줄씩 적는다(1~8). 착수 전 확인 7 의 red 목록과 기준을 뽑은 환경(`platform`·`arch`·Node 판)도 함께 적는다.

- 확인 1: 같다(멈춤 조건 1 에 안 걸림). 유형 페이지(`apps/web/app/[locale]/type/[slug]/page.tsx` 118~121행)는 영역 A·B 를 `domainCopy(영역, side, locale)` 로 그린다. side 는 `findByName` 이 `key.split("-")` 로 뽑은 첫째·둘째 칸이고 `sharedTypeSentences` 의 `parts[0]`·`parts[1]` 과 같다. 시험으로 본 것: 기준 파일의 한국어 유형 페이지 본문 32개에서 성격·재물 목록 64개가 `[headline, copy, ...points]` 순서로 모두 나온다(어긋남 0). 영어 유형 페이지는 기준 파일에 본문이 없어(칸 없음, 개발 서버 `/en` 404) 시험으로 못 보고 같은 코드 경로라는 근거만 있다. 나눌 수 없는 대유형 3명(604명 표본)의 성격 대유형 판정 문장 9개는 `sharedTypeSentences(typeKey, "personality", 로캘)[source.slot]` 과 같다(ko·en 모두 어긋남 0). 순번은 `typeSentenceIndexOf` = `source.slot` 이다. 유형 페이지 Key 도우미의 실제 위치는 `apps/web/server/type-pages/ux-key.ts`(`TYPE_INTRO_UX_KEYS`)이고 ADR 6절이 적은 `apps/web/components/type-pages/ux-key.ts` 는 없다.
- 확인 2: `typePageFixTargets('ko')` 420개, `('en')` 420개. 겹침 묶음은 로캘마다 28개다. 묶음마다 16개 유형이 같은 문장을 쓰고(위치 448 = 32 유형 × 14) 훑기 순서 첫 위치 하나만 두므로 28 × 15 = 420 이다. `typePageOverlaps()` 는 로캘마다 `page` 쌍 3360(28 묶음 × 쌍 120)·`subtype` 쌍 0 이다. 604명 표본의 갈래별 결과 수는 ko·en 이 같다: `subtype-trait` 290·`axis-only` 311·`undivided` 3. `axis-only` 311명 모두 후보 `c`(`others` 의 세부형 문장 중 `slot` 최소)가 있다(311). 나눌 수 있는 대유형 601명 가운데 후보 `c` 가 없는 결과 0, 반응 항목 `base` 가 빈 결과 0 이다. 나눌 수 없는 대유형 3명에서 반응 항목이 대유형 판정 문장(고친 문장이 될 수 있는 항목)인 수는 0 이다. 멈춤 조건 2·3 에 안 걸림. 위치 목록은 `impl/type-page-fix-targets.json` 의 `ko`·`en` 이다. 참고: `pickReactionItems` 와 `selectReactionItems` 의 값이 다른 결과가 ko·en 각각 149명이다(plan A4 가 말한 `subtype-trait` 쪽 차이).
- 확인 3: `others` 의 가장 작은 `slot` 은 604명 표본의 나눌 수 있는 대유형 601명 모두 0 이다. 공용 목록에서 slot 0 은 제목줄(headline)이다. 그 글은 56개 세부형 코드 모두 "~하는 사람이에요." 로 끝나는 서술문이다(끝이 마침표이고 물음표가 없는 기계 판정으로 ko·en 모두 서술문이 아닌 결과 0, 코드별 글 56개를 눈으로 읽음). 그래서 TASK-1 이 둘째로 작은 `slot` 으로 넘기는 규칙은 더하지 않아도 된다. 이 task 는 그 규칙을 구현하지 않았다.
- 확인 4: 운영 코드에서 `selectReactionItems`·`pickReactionItems` 를 부르는 곳(계획 시점과 같음): `apps/web/server/result-view/assemble.ts` 174행(`selectReactionItems`), `apps/web/server/result-view/timing-item.ts` 19행(`reactionItemKeysOf` 안 `selectReactionItems`. 그 호출자는 `apps/web/server/reactions/handle-reaction.ts` 86행), `apps/web/scripts/ops/subtype-reach.ts` 66행(`pickReactionItems` 만 씀). 시험 도움은 `apps/web/test-support/fixed-judgment-screen.ts` 89행·`subtype-screen.ts` 102행·`subtype-regression.ts` 409행이다(셋째는 계획 2절에 있다). 인수 시험(QA 소유, 이 task 가 안 고침)도 부른다(`integration_test/acceptance/epic-20261116/reaction-items.test.ts` 등). 창작자 문맥 성격 설명 본문 문장은 `assemble.ts` 186행 `personalityBodySentences(reading.personality, isCreator ? items : null)`(`assembleResultBody` 안)이 만든다. 결과 본문이 반응 묶음을 그리는 컴포넌트는 `apps/web/components/result-layout/ResultBody.tsx` 103행의 `ReactionList`(`apps/web/components/reactions/ReactionList.tsx`, 클라이언트 컴포넌트)이고 `ReactionViewTracker` 는 `ReactionList` 가 그리는 `<section data-ux-key=...reaction_list>` 안에 둔다(`resultId`·`items` 를 이미 props 로 받는다). 바꾼 곳(batch 6·7): `assemble.ts` 174행과 `timing-item.ts` 19행이 `selectReactionItemsFor(reading.personality)` 를 부른다. 시험 도움 `fixed-judgment-screen.ts`·`subtype-screen.ts`·`subtype-regression.ts` 도 같다. `subtype-reach.ts` 는 `pickReactionItems` 만 써서 바꾸지 않았다. `ReactionViewTracker` 는 이 task 가 더하지 않는다(반응 고르기 task 몫).
- 확인 5: 같다. 고정 Node 판 파일은 `.nvmrc`(`22.23.4`)이고 `.github/workflows/ci.yml` 41행과 76행(두 job)의 `actions/setup-node` 가 `node-version-file: .nvmrc` 를 가리킨다.
- 확인 6: 604명 표본의 결과(ko·en 모두)에서 `ResultReading.subtype.code` 가 빈 문자열인 결과 0 이다(멈춤 조건 4 에 안 걸림).
- 확인 7: 멈추지 않고 이어 감. 아래 red 여섯은 task N절 「알려진 기준 red 여섯」(2026-11-20 수리 세션이 epic root 에서 이 증분 변경 없이 red 임을 확인)과 같아 멈춤 조건 5 에서 뺀다. 이 증분이 만든 red 둘(아래 가·나)은 TASK-0d 가 고친다. 처음 멈췄던 기록은 아래에 그대로 둔다. 착수 전이 아니라 batch 4 커밋 뒤(batch 1~4 가 든 작업 사본)에 `corepack pnpm test test/acceptance integration_test/acceptance` 를 직접 돌렸다. 래퍼 `--only` 는 파일만 받는다(`partial_gate` 의 `{files:*.test.ts,*.test.tsx,*.test.mjs}` 에 디렉터리가 안 맞는다). `ultra.config.json` allowlist 에 `Bash(corepack pnpm test:*)` 가 있어 직접 부른 명령은 거부되지 않았다. 결과는 365 파일 중 8 파일 red(8건)이고 통과 1728건이며 598초 걸렸다. 처리 안 된 오류가 1건 있었다(`Timeout calling "onTaskUpdate"`). 병렬 부하로 추정한다.
  - 이 증분이 만든 red 둘. (가) `test/acceptance/epic-20261116/regression.test.ts` TC-epic-20261116-004 는 batch 3 의 `diffOutsideSubtype` 가 읽는 `typePageSentences` 칸이 옛 기준 파일에 없어 TypeError 였다. 새 기준 파일을 뽑은 뒤 단독으로 돌리면 통과한다. (나) `integration_test/acceptance/epic-20261116/reaction-items.test.ts` TC-epic-20261116-006 은 `diffUnchangedReactions` 가 `axis-only` 를 보지 않게 바뀌어(계획 리스크 5) 글을 바꾼 사본이 빈 목록이다. 새 기준 뒤에도 red 로 남는다. TASK-0d 가 고친다.
  - 이 증분이 만들지 않은 red 여섯(멈춤 근거). `integration_test/acceptance/result-expectation-gap/page-chunks.test.ts` TC-result-expectation-gap-035(사지 않음 ko 창작자 접힘 밖 덩어리 수 6 > 5). `integration_test/acceptance/epic-20261104/prior-acceptance.test.ts` TC-epic-20261104-034(자식 묶음 안의 위 page-chunks 한 건 때문에 실패). `integration_test/acceptance/epic-20261115-i2/legacy-result-screen.test.ts` TC-epic-20261115-i2-004. `test/acceptance/epic-20261115-i2/personality-judgments.test.ts` TC-epic-20261115-i2-002. `test/acceptance/epic-20261115-i2/wealth-business-judgments.test.ts` TC-epic-20261115-i2-003. `test/acceptance/epic-20261115-i2/trait-feedback.test.tsx` TC-epic-20261115-i2-007. 뒤의 넷은 모두 「대상 판정 0개(ADR-0040 N절) 이 AC 는 이 증분에서 서지 않는다」 로 실패했다.
  - 이 여섯이 이 증분 것이 아니라는 근거. B 이후 변경(`git diff --stat d2c5aaec HEAD`)은 새 파일과 `apps/web/test-support`·`apps/web/scripts` 의 시험 도움뿐이다. 운영 파일은 0개다. 인수 시험 가운데 수정한 `subtype-regression.ts` 와 새 `pinned-node.ts`·`type-page-fixes.ts` 를 가져오는 파일은 `epic-20261116` 디렉터리의 9개뿐이다. 이 여섯은 수정 파일을 가져오지 않는다.
  - 확인하지 못한 것. 순수 B 체크아웃에서는 직접 돌리지 못했다(worktree 를 따로 만들어 `pnpm install` 과 시험을 부르는 명령이 allowlist 형태에 없다). 프로젝트 기록의 「open-to-unlock brief 대조 시험 2건 base 부터 red」 는 이번 실행에서 모두 통과했다. 앞 증분 발견의 red 여섯(렌더 스냅숏 셋·본문 단언 셋)과 위 여섯이 같은 목록인지는 확인하지 못했다.
- 확인 8: 확인만 했다. `apps/web/server/reactions/__tests__/reaction-stores.test.ts` 의 `describe.each` 가 메모리·D1·파일 세 구현에 같은 시험을 돌린다(ADR 이 말한 둘이 아니라 셋이다). 같은 결과·항목에 두 번 저장한 뒤 `listReactionRows()` 가 셋 모두 `[second]` 한 행이다. 파일 저장소는 반응 칸이 없는 옛 저장 파일에서 빈 배열이다. 코드는 고치지 않았다.
- 기준을 뽑은 환경: `platform` darwin·`arch` arm64·Node `22.23.4`(`node --version` 이 `v22.23.4`). 기준 커밋 B 는 `d2c5aaec196ba45845ca778fbe46d693b13eb14d` 이다(`git merge-base HEAD epic/epic-20261116-i2` 가 `HEAD` 와 같은 값). 같은 명령을 세 번 뽑았다(고정 경로 한 번·임시 경로 둘). 차이는 0이다. 다른 Node 판 시험은 못 했다. 다른 판(`22.19.0`)을 `PATH` 앞에 두고 돌리는 명령이 allowlist 형태(`node apps/web/scripts/dump-subtype-regression.ts:*`)에 안 맞아 거부됐다. batch 4 unit(`nodeVersion` 대체)으로 갈음한다. 운영 파일 한 줄(`apps/web/lib/typeSlug.ts` 주석)을 바꾼 상태에서 같은 명령은 종료 1 이고 그 파일 이름을 냈다(확인 뒤 되돌림). 기준 파일 `acceptanceTestSha256` 키는 365개이고 인수 시험 파일도 365개다. 이 에픽 디렉터리 경로는 0개다. `--check-all` 은 종료 0 이다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`(이 task 는 화면을 바꾸지 않아 읽을 절이 없다)
- 새 화면·뷰가 없어 컨테이너 대안 검토는 해당 없다.
- 확인 1 에서 유형 페이지 Key 도우미의 실제 위치를 적는다. 계획 시점에 읽은 위치는 `apps/web/server/type-pages/ux-key.ts` 이고 ADR 6절의 `apps/web/components/type-pages/ux-key.ts` 와 다르다(TASK-2 가 쓴다). 이 task 는 그 파일을 고치지 않는다.
- 확인 4 의 계획 시점 호출처는 다음과 같다. `assemble.ts` 1곳. `timing-item.ts` 1곳. 시험 도움 `fixed-judgment-screen.ts`·`subtype-screen.ts`. 운영 도구 `apps/web/scripts/ops/subtype-reach.ts`(`pickReactionItems` 만 쓰므로 바꾸지 않는다). 반응 저장 검증 `handle-reaction.ts`(`reactionItemKeysOf` 만 부른다). 결과 본문이 반응 묶음을 그리는 컴포넌트는 `apps/web/components/reactions/ReactionList.tsx` 근처다. 정확한 이름과 `ReactionViewTracker` 를 둘 자리는 워커가 코드를 읽고 적는다.
- 확인 8 은 `ReactionStore.listReactionRows()` 가 파일·D1 두 구현에서 같은 행을 낸다는 ADR-0017·0018 시험이 이미 있음을 확인만 한다. 코드를 고치지 않는다.
- `selectReactionItemsFor` 를 스텁으로 두는 까닭: TASK-0d 가 기존 인수 시험을 이 함수로 미리 고쳐야 TASK-1 뒤에도 시험이 선다. 스텁이 `selectReactionItems` 와 같은 값을 내므로 TC-001·002·003 은 red 로 남는다(red-first).
- `variant` 를 이 task 가 넓히는 까닭: TASK-0d 가 허용 셋을 통째로 견주는 앞 증분 시험을 `SUBTYPE_CODES` 로 미리 고친다. `reaction_view` 이벤트 자체는 TASK-1 이 더한다.
