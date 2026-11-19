<!-- template: task-context/v1.0 -->
# TASK-0a 설계 사본 (ADR-0045 발췌)

S4b 워커는 Product 를 읽지 못한다. 정본은 Product 이고 아래 해시와 다르면 낡은 것이다.

- 원본: `decisions/adr/0045-reaction-slot-and-type-page-overlap.md` / git_blob `561766ebcc4eb18da8fb11788e362b213b6114d5` (2.4·2.5·2.6·6절·N절 발췌)
- 원본: `epics/epic-20261116-i2/test-plan.md` / git_blob `f66606a6d3f0827b27cb25890ffc883e6accd176` (N절 「ADR 이 적지 않은 것」)

## 1. 기준 커밋 B

B 는 이 증분 변경이 들어가기 직전 epic root 의 커밋이다. 이 계획을 쓸 때 epic root `epic/epic-20261116-i2` 의 HEAD 는 `680b8fb8` 이다(앞 증분이 main 에 머지된 뒤). task 브랜치의 분기점이 이것과 같은지 `git merge-base HEAD epic/epic-20261116-i2` 로 확인하고 40자 sha 를 기준 파일의 `baseCommit` 에 적는다. TASK-0a 가 첫 task 라 epic root 에는 이 에픽 코드가 아직 없다.

## 2. 이 task 가 두는 것 (ADR-0045 6절 가운데 시험 도움·스텁)

아래 시그니처는 ADR-0045 6절 원문이다. 이 task 는 「실제」 로 표시한 것을 끝까지 구현하고 「스텁」 은 동작을 바꾸지 않는 꼴로만 둔다.

```text
packages/narrate/src/subtypes/type-page-fixes.ts            // 실제(새 파일). 자료는 아래 둘을 모은다
packages/narrate/src/subtypes/type-page-fixes-ko.ts         // 새 파일. 지금은 빈 기록(TASK-2 가 채운다)
packages/narrate/src/subtypes/type-page-fixes-en.ts         // 새 파일. 지금은 빈 기록(TASK-3 이 채운다)
  export type TypePageFixes = Readonly<Record<NarrateLocale, Readonly<Partial<Record<TypeKey, Readonly<Partial<Record<SubtypeSection, Readonly<Record<number, string>>>>>>>>>>
  export const TYPE_PAGE_FIXES: TypePageFixes   // { ko: <ko 파일 값>, en: <en 파일 값> }. 칸은 typePageFixTargets 의 위치와 정확히 같다
  export interface TypePageFixTarget { typeKey: TypeKey; section: SubtypeSection; index: number }
  export function typePageFixTargets(locale: NarrateLocale): readonly TypePageFixTarget[]
    // 실제. 공용 목록(sharedTypeSentences)에서 normalizeSentenceForOverlap 이 같은 위치 묶음을 찾아
    // TYPE_KEYS 순 → 절 순(personality, wealth) → 목록 자리 순 첫 위치는 두고 나머지를 낸다. 순수 함수
  export function typePageSentences(typeKey, section, locale): readonly string[]
    // 실제. sharedTypeSentences 의 같은 자리를 TYPE_PAGE_FIXES 로 덮은 목록. 길이는 공용 목록과 같다. 빈 기록이면 공용 목록과 같다
  export interface TypePageOverlap { kind: 'page' | 'subtype'; locale; a: {typeKey, section, index}; b: {typeKey, section, index} | {subtype: SubtypeCode, section, index}; text: string }
  export function typePageOverlaps(): readonly TypePageOverlap[]
    // 실제. 'page': 로캘마다 모든 (유형, 절, 자리) 쌍 중 정규화 문장이 같은 것. 'subtype': 고친 위치의 문장과 나눌 수 없는 대유형의 typePageSentences 전부 대 SUBTYPE_SENTENCES 모든 문장

apps/web/server/metrics/subtype-tally.ts                    // 새 파일. 스텁(TASK-1 이 채운다)
  variantOfItemKey(itemKey): SubtypeCode | null             // 스텁: 항상 null
  tallyReactionsBySubtype(records, period): SubtypeTallyResult   // 스텁: { period, subtypes: [], unclassified: { yes: 0, no: 0, yesRatePercent: null, items: [] } }
  formatSubtypeTally(result): string[]                       // 스텁: []
  // SubtypeTallyItem·SubtypeTallyGroup·SubtypeTallyResult 타입은 ADR-0045 6절 그대로 둔다

apps/web/server/result-view/reaction-items.ts               // 기존 파일에 더한다
  export function selectReactionItemsFor(personality: Pick<ResultReading['personality'], 'features' | 'others'>): readonly ReactionItem[]
    // 스텁: selectReactionItems(personality.features) 를 그대로 돌려준다. TASK-1 이 실제 규칙으로 바꾼다
  // 운영 코드에서 selectReactionItems(features) 를 부르던 곳(assemble.ts·timing-item.ts 의 reactionItemKeysOf·창작자 문맥 본문)을
  // 모두 selectReactionItemsFor(reading.personality) 로 바꾼다. 스텁이라 출력은 같다. selectReactionItems 는 지우지 않는다

apps/web/lib/analytics/events.ts                            // 기존 파일. ANALYTICS_PARAM_VALUES.variant 를 SUBTYPE_SENTENCE_CODES 에서 SUBTYPE_CODES 로 넓힌다
  // reaction_view 이벤트 자체는 TASK-1 이 더한다. 이 task 는 허용 값 목록만 넓힌다. trait_feedback 에는 늘 세부형 문장 코드만 실려 동작이 같다

apps/web/test-support/subtype-regression.ts                 // 기존 파일에 더한다
  export const PINNED_NODE_VERSION: string   // 저장소 루트 .nvmrc 에서 읽은 값('22.23.4'). 줄바꿈·앞 v 를 정리한다
  export interface SubtypeRegressionBase { /* 기존 칸 */ nodeVersion: string; platform: string; arch: string;
    typePageSentences: Readonly<Record<NarrateLocale, Readonly<Record<TypeKey, { personality: readonly string[]; wealth: readonly string[] }>>>>;
    acceptanceTestSha256: Readonly<Record<string, string>> }   // 시험 경로 → 원본 바이트 sha256. 아래 3절
  // 개인 결과(픽스처마다) reactionItems 는 항목 키·글·순서·variant 를 모두 적는다
  export function diffTypePageFixes(before, after): readonly string[]
    // 유형 페이지 성격·재물운 절 글이 before 와 다른 위치가 모두 TYPE_PAGE_FIXES 위치이고 before 에서 겹치지 않던 문장이 그대로이면 빈 목록
  export function diffDividedSections(before, after, fixtures): readonly string[]
    // 나눌 수 있는 대유형 픽스처의 subtypeSections 전부(성격·재물 문장의 글과 출처)를 견준다
  export function typePageBodyOutsideSections(locale, typeKey): string
    // 유형 페이지를 렌더한 글에서 두 절 문장(before 와 지금)을 지운 값
  export function changedAcceptanceTests(base: Record<string,string>, current: Record<string,string>): readonly string[]
    // 경로 집합을 비교해 해시가 달라지거나 지워지거나 새로 생긴 경로를 낸다
  // diffUndivided: 나눌 수 없는 대유형 개인 결과 성격·재물 문장 글을 TYPE_PAGE_FIXES 위치만 새 글로 견준다
  // diffUnchangedReactions: 나눌 수 없는 대유형 픽스처만 견준다(항목 키·개수·순서는 전부, 글은 고친 위치 밖). axis-only 갈래는 견주지 않는다
  // diffOutsideSubtype: 유형 페이지 본문 대조 범위를 성격·재물운 두 절 문장을 뺀 나머지로 좁힌다(TYPE_PAGE_FIXES 가 들어와도 실패하지 않게)

apps/web/scripts/dump-subtype-regression.ts                 // 기존 파일. 바뀌는 것만
  // 실행 중 Node 판이 PINNED_NODE_VERSION 과 다르면 아무것도 쓰지 않고 종료 1. 파일에 nodeVersion·platform·arch·typePageSentences·acceptanceTestSha256 을 적는다
  // acceptanceTestSha256 의 범위: test/acceptance/** 와 integration_test/acceptance/** 의 *.test.ts·*.test.tsx. epic-20261116-i2 디렉터리 아래는 뺀다
```

## 3. 기준 파일 다시 뽑기 (ADR-0045 2.5)

- 기준 파일은 이 증분 안에서 B 에서 다시 뽑아 같은 경로(`apps/web/test-support/__fixtures__/subtype-regression-base.json`)의 새 파일로 바꿔 쓴다. B 가 앞 증분의 변경(세부형 문장)을 이미 담고 있다.
- 뽑는 값은 ADR-0039 2.7 과 같다(개인 결과·궁합·유형 페이지의 본문, 공유 그림 응답 바이트의 sha256, `SUB_AXIS_IDS`·`TYPE_KEYS`)에 위 칸을 더한다.
- 덤프 스크립트의 `--base-commit` 가드(앞 증분이 둔 것)는 기존 운영 파일이 하나라도 바뀌었으면 종료 1 로 멈춘다. 이 task 는 스크립트·시험 도움·새 파일만 고친 상태에서 기준을 뽑아야 하므로 가드가 허용하는 경로(스크립트 자신·`apps/web/test-support/`·`__fixtures__`·새 파일)를 스크립트를 읽고 확인한다. 가드가 이 범위를 막으면 허용 목록에 이 경로들만 더한다. 운영 파일을 건드린 뒤에는 뽑지 못한다.
- 두 번 뽑아 같은지(`plan-qa-09`)와 `--check` 를 본다. 고정 Node 판은 `.nvmrc`(22.23.4)다. 워커 머신 기본 Node 가 다르면 `PATH` 에서 22.23.4 를 찾아 쓰거나(예: `.tool-versions`·`asdf`) 없으면 멈춘다(`BLOCK_REASON=needs_human`, 사유에 지금 Node 판).
- CI workflow 는 이미 두 job 모두 `actions/setup-node` 의 `node-version-file: .nvmrc` 를 쓴다(이 계획이 `.github/workflows/ci.yml` 을 읽어 확인했다). 이 task 는 workflow 를 고치지 않는다.

## 4. 확인 항목 (ADR-0045 N절 TASK-0a 확인 항목 원문과 이 계획이 더한 멈춤 조건)

답은 `.planning/epics/epic-20261116-i2/impl/TASK-0a.md` 와 PR 본문에 한 줄씩 적는다.

1. 유형 페이지의 성격 절·재물운 절 문장이 `sharedTypeSentences(typeKey, section, locale)` 와 같은 목록·같은 순서인지, 나눌 수 없는 대유형 개인 결과의 대유형 판정 자리 문장이 그 목록의 같은 순번인지(`typeSentenceIndexOf`). 하나라도 아니면 멈춘다(`BLOCK_REASON=spec_gap`, 사유에 「유형 페이지 문장이 공용 목록과 다를 때」). 계획 시점에 본 Source 위치: 유형 페이지는 `apps/web/app/[locale]/type/[slug]/page.tsx` 와 `apps/web/server/type-pages/type-page-content.ts`, Key 상수는 `apps/web/server/type-pages/ux-key.ts` 다(ADR 6절은 `apps/web/components/type-pages/ux-key.ts` 라 적었다. 실제 위치를 impl 에 적는다).
2. `typePageFixTargets('ko')`·`('en')` 가 내는 위치 수와 겹침 묶음 수. 604명 표본의 갈래별 결과 수(`subtype-trait`·`axis-only`·`undivided`)와 `axis-only` 결과 가운데 후보 `c`(`others` 의 세부형 문장 중 `source.slot` 최소)가 있는 수, 반응 항목 `base` 가 빈 결과 수. 나눌 수 없는 대유형 결과에서 반응 항목이 고친 문장인 수. 두 로캘 모두 위치가 0 이면 멈춘다(`spec_gap`, 「겹침 0 — REQ-epic-20261116-i2-004 deprecated CR 대상」). 후보 `c` 가 없거나 `base` 가 빈 나눌 수 있는 대유형 결과가 하나라도 있으면 멈춘다(`spec_gap`, 「반응 후보가 없을 때」, 수와 앞 다섯 id). 이 위치 목록(ko·en 각각)을 `.planning/epics/epic-20261116-i2/impl/type-page-fix-targets.json` 에 적는다(TASK-0d 와 TASK-2·3 이 읽는다).
3. `others` 의 가장 작은 `slot` 세부형 문장이 제목줄인지 설명인지와 그 글이 서술문인지(맞다·아니다를 고를 수 있는 글인지). 서술문이 아닌 결과가 있으면 그 수와 앞 다섯 id 를 적고 TASK-1 이 둘째로 작은 `slot` 으로 넘기는 규칙을 더한다고 적는다(이 task 는 규칙을 구현하지 않는다).
4. `selectReactionItems`·`pickReactionItems` 를 운영 코드에서 부르는 곳 전부와 바꾼 곳, 창작자 문맥 성격 설명 본문을 만드는 코드 자리, 결과 본문이 `ReactionList` 를 그리는 컴포넌트 이름(`ReactionViewTracker` 를 둘 자리). 계획 시점에 본 호출처: `apps/web/server/result-view/assemble.ts`(2곳)·`timing-item.ts`(2곳)·`apps/web/test-support/fixed-judgment-screen.ts`·`apps/web/scripts/ops/subtype-reach.ts`.
5. 저장소 고정 Node 판 파일은 `.nvmrc`(22.23.4)이고 CIC-0001·CIC-0002 의 `actions/setup-node` 가 `node-version-file: .nvmrc` 를 가리킨다(계획 시점 확인). 달라졌으면 적는다.
6. `ResultReading.subtype.code` 가 604명 표본의 모든 결과에서 채워져 있는지(빈 문자열이 있으면 TASK-1 이 아니라 상류 결함이다. 멈추고 사유를 적는다).
7. 기본 가지(B)에서 기존 인수 시험 전체가 green 인지(`corepack pnpm test test/acceptance integration_test/acceptance`). 앞 증분 발견의 인수 시험 red 여섯(렌더 스냅숏 셋·본문 단언 셋)이 닫혔는지. red 가 남아 있으면 그 목록을 적고 멈춘다(`spec_gap`, 이 증분이 만든 red 가 아니다).
8. `ReactionStore.listReactionRows()` 가 파일·D1 두 구현에서 같은 행을 내는지는 ADR-0017·0018 이 이미 시험한다. 이 증분은 읽기만 더한다(확인만 한다).

## 5. 바뀌지 않아야 하는 것

모든 결과 문장·결과 화면 HTML·반응 항목·항목 키, `computeAxes` 반환 꼴, `SUB_AXIS_IDS`·`TYPE_KEYS`(순서 포함), 유형 페이지 문장, `apps/web/server/results/__fixtures__/selection-base.json`, CIC-0001 다섯 명령. 인수 테스트 경로(`test/acceptance/`·`integration_test/acceptance/`)는 QA 소유라 이 task 가 고치지 않는다.
