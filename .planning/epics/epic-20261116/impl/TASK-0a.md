<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: active
epic-key: epic-20261116
task-id: TASK-0a
input-docs:
  - .planning/epics/epic-20261116/brief.md
  - .planning/epics/epic-20261116/tasks/TASK-0a.md
  - .planning/epics/epic-20261116/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a 세부형 자르기 표 SUBTYPE_SPEC 을 604명 표본으로 박고 6절 심볼과 시험 도움 모듈을 두며 바꾸기 전 기준·옛 결과 덤프를 뽑는다

## 판정 요약

- 만드는 것: 사용자에게 보이는 변화가 없는 scaffold. 새 파일 26개와 기존 파일 12곳의 export·칸·스텁. 18 batch 를 세 단계로 나눈다. 1단계는 새 파일만으로 자르기와 V5 판정을 한다. 2단계는 새 파일만 있는 상태에서 기준을 뽑는다. 3단계가 기존 파일을 고친다.
- 지금 판정할 것:
  - 기준 덤프 스크립트는 평 Node 로 결과·궁합·유형 페이지 렌더(TSX)와 공유 그림(`opengraph-image.tsx`)을 읽지 못한다. S4a 사본 7절 4는 스크립트가 직접 부르는 것으로 적었다. 이 계획은 스크립트를 Node 발사기로 두고 렌더는 vitest 수집 파일(batch 8)이 하게 한다(A1). 명령 모양은 V3 그대로다.
  - `subtypeSnapshot`·`countSubtypeChanges`·`observeSubtypeScreen` 은 `reading.subtype` 과 `subtypeUxKey` 가 있어야 컴파일된다. 3단계 batch 17 에 둔다(A6).
  - `typeCodeOf` 는 narrate 의 비공개 `TYPE_PART_CODE` 를 export 하지 않고 같은 표를 둔다. 32 유형에서 `type32` 와 같은지 단위 시험으로 본다(A4).
  - 새 파일끼리의 import 는 상대 경로로 쓰고 batch 11·12 에서 패키지 이름으로 바꾼다(A5).
- 남은 위험:
  - V5 (3)(`reactionWithoutTypeSentence.count > 0`)이 거의 확실히 걸린다(A3·R1). 그러면 batch 5 끝에서 `BLOCK_REASON=spec_gap` 으로 멈추고 batch 6 이후는 상류 답 뒤 재개한다.
  - 기준 덤프의 공유 그림 sha256 은 vitest 안 Satori 결과라 같은 환경에서 두 번 같아야 V3 가 선다(R2). 이 세션은 코드를 돌리지 못해 Node 실행은 미확인이다(이 기계 22.19.0. `.nvmrc` 22.23.4).
  - 인수 시험 3곳의 `ResultReading` 리터럴에 `subtype` 칸이 없다. 운영 코드는 그 칸을 읽지 않아 동작은 같다(R4).
  - `verify_gate_mapping.py` 는 Bash 거부로 돌리지 못했다. 배정은 손으로 확인했다. 오케스트레이터가 `GATE_MAPPING=green` 을 확인해야 한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1 (Node 와 렌더): `node apps/web/scripts/*.ts` 는 Node 22.23.4 에서 타입 제거만으로 돈다. 근거는 `apps/web/scripts/ops/__tests__/node-entry.test.ts` 와 선례 `calibrate-timing.ts`·`dump-judgment-base.ts` 머리 주석이다. 22.18 부터 기본이라 이 기계 22.19.0 도 같다. 선례 규칙을 따른다.
  - 진입 파일의 정적 import 는 `import type` 과 `.ts` 를 붙인 상대 경로(`./ops/ops-cli.ts`)만 쓴다. 패키지·`@/` 별칭·확장자 없는 상대 경로는 `register(new URL("./ops/alias-hook.mjs", import.meta.url))` 뒤에 동적 `import()` 로 가져온다. `enum` 과 매개변수 속성은 쓰지 않는다.
  - `.tsx` 는 Node 가 읽지 못한다. 결과·궁합·유형 페이지 요소와 `opengraph-image.tsx` 는 TSX 와 `server-only` 를 끌고 온다. 렌더 선례(`test-support/epic-20261104/screens.ts` 의 `screenTextForTest`·`fetchOgImageForTest`)도 vitest 의 `vi.mock` 위에서만 돈다.
  - 그래서 렌더가 드는 `currentSubtypeRegression()` 은 vitest 전용이다. 발사기 `dump-subtype-regression.ts` 는 `process.execPath` 로 vitest(`createRequire(import.meta.url).resolve("vitest/vitest.mjs")`)를 별도 설정으로 띄우고 결과를 임시 파일 JSON 으로 받는다. 설정은 수집 파일만 `include` 하고 그 이름이 `*.test.ts` 가 아니라 CIC-0001 에 잡히지 않는다. 이 길이 막히면 `BLOCK_REASON=spec_gap`(사유: 렌더 경로)으로 멈춘다.
- A2 (기준 커밋): epic root `e5642f19` 의 40자는 `e5642f19b8542d51782f4f6e2f53b55c8b6a25f1` 이다. cut base `a94fcb42` 는 그 바로 아래이고 `git diff --stat e5642f19 a94fcb42` 가 `.planning` 14개 파일뿐이라 `apps`·`packages` 는 같다. `--base-commit` 에는 epic root 40자를 준다. 가드는 `git diff --name-only --diff-filter=MDR <sha> -- apps packages` 가 비어야 통과다. 새 파일은 `A` 라 걸리지 않는다.
- A3 (유형 단위 판정): 정적 읽기로 `TYPE_SENTENCE_JUDGMENTS = { personality: ["domain:A"], wealth: ["domain:B"] }` 와 `WEALTH_SECTION_ID = "domain_b"` 가 나온다.
  - 근거: `profile.ts:257-294` 가 영역 문장 `domain:<영역>_<positive|negative>` 를 영역 평균 부호로 고르고 그 부호는 `typeKeyOf`(`keys.ts:62-77`)의 그 영역 칸과 같다.
  - 성격 `others` 의 slot 0·1 은 늘 `domain:A_*` 이고 재물 구획 `domain_b`(`result-reading.ts:35-40`)의 slot 0·1 도 늘 `domain:B_*` 다. 두 절의 `withTypeSentence` 는 0 이 아니다.
  - `FIXED_SYSTEMS` 는 빈 목록이라(`row-builders.ts` 의 `unverifiableRow`) 겹침은 「없음」이다.
  - 영역 쪽과 같은 방향 소축이 둘 이상이면 `pickReactionItems` 의 앞 4개가 모두 `axis:` 문장이다(V5 (3) 예상).
  - 워커는 같은 파일을 열어 확인한다. 시험(batch 3)이 값을 데이터로 다시 고정한다.
- A4 (유형 코드): `typeCodeOf(typeKey)` 는 `profile.ts:65` `TYPE_PART_CODE`(발산 out·축적 acc·순환 cir·속전 fast·만전 slow·확장 exp·심화 dep·만기 late·조기 early)를 다섯 칸마다 옮겨 `-` 로 잇는다. 없는 낱말이면 던진다. `profile.ts` 는 고치지 않는다. 시험은 `syntheticSample604()` 에서 유형 키마다 첫 사람을 골라 `buildReadingBundle(...).type32` 와 견준다. 코드는 100자 이하이고 항목 키 `subtype32:<코드>:<slot>` 은 `ITEM_KEY_PATTERN`(`reaction-items.ts:5`)과 128자에 든다.
- A5 (import 경로): 1·2단계 새 파일이 axes·narrate 의 새 모듈을 쓸 때는 `../../../../packages/axes/src/subtypes` 처럼 상대 경로(확장자 없음)나 `import type` 으로 쓴다. tsconfig 가 composite 가 아니고 `noEmit` 이라 타입 검사를 통과한다. 평 Node 에서는 alias hook 이 푼다.
- A6 (stub 시점): `ResultReading.subtype` 은 batch 13 에서 필수 칸이 된다. 그 전에는 `reading.subtype.code` 를 읽는 `subtypeSnapshot` 과 `subtypeUxKey` 를 쓰는 `observeSubtypeScreen` 을 만들 수 없다.
- A7 (buildResultReading 스텁): 넷째 인자는 `yearOrOptions?: number | ResultReadingOptions`(`{ subtypeSentences?: boolean; summaryYear?: number }`)다. 숫자면 `summaryYear` 로 쓰고 객체면 `summaryYear` 만 꺼낸다. `subtypeSentences` 는 읽지 않는다. `applySubtypeSentences` 와 `computeAxes` 는 부르지 않는다(연결은 TASK-3 몫이다). `reading.subtype` 은 `buildReadingBundle` 의 읽기 리터럴에 `{ code: "", typeKey: typeKeyOf(cross.verdicts), n: 1, axis: SUB_AXIS_IDS[0]! }` 로 싣는다.
- A8 (호출처, 2.4): `buildResultReading` 의 운영 호출은 `result-reading-source.ts` 하나다(결과 페이지와 반응 API 가 `getResultReadingSource()` 로 쓴다. 기본값 유지). 그 밖은 `test-support/judgment-golden.ts:61`·`timing-sample.ts` 의 `typeSnapshot` 과 시험이다. 두 test-support 파일에 `{ subtypeSentences: false }` 를 넘긴다(batch 16). `buildReadingBundle` 직접 호출처 넷(`investment-advice.ts`·`korean-sentences.ts`·`selection-snapshot.ts`·`judgment-regression.ts`)은 `options` 를 받지 않아 안 고친다.
- A9 (짝): `SUBTYPE_REGRESSION_PAIRS` 는 8쌍(같은 대유형 4 + 다른 대유형 4. id `sp01`~`sp08`)이다. task 가 개수를 정하지 않아 관습적인 값으로 둔다.
- A10 (UI 아님): 화면을 바꾸지 않는다. brief 「UX 요지」와 맞출 것은 `subtypeUxKey(element)` 의 `ux.epic_20261116.01.<element>`(brief 4.1·4.3)와 「모양 없는 묶음」뿐이고 context 6절과 같다. 다만 UXDR-0031 사본 blob 이 context 표(`5b94a85f`)와 brief 3절(`761f70f7`)에서 다르다. Key 꼴과 묶음 정의는 같아 막지 않는다.
- A11 (시험 이름): ADR 6절의 영어 이름(`subtype spec covers sample` 등)을 `it` 이름으로 그대로 쓴다. 골든 TC 가 이름을 찾는다. 나머지 이름과 주석은 한국어 평서문이다.

## 2. 영향 파일

대괄호는 만들거나 고치는 batch 다. 새 파일 디렉터리 가운데 `__tests__` 들은 이미 있고 `packages/narrate/src/subtypes` 와 `apps/web/test-support/__collect__` 만 새로 만든다. 같은 이름의 파일은 아직 없다(디렉터리 목록으로 확인).

1·2단계 새 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `packages/axes/src/subtypes.ts` | 신규 | 6절 axes 심볼 [B1]. `SUBTYPE_SPEC` 값 [B5]. export [B11] | read |
| `packages/axes/src/__tests__/subtypes.test.ts` | 신규 | `chooseSubtypeRule` 시험 [B1]. `subtypeOf` 경계 [B5] | read |
| `packages/narrate/src/subtypes/subtype-sentences.ts` | 신규 | 6절 narrate 심볼. 자료만 빈 기록 [B2] | read |
| `packages/narrate/src/subtypes/data/types-01-16.ts` · `types-17-32.ts` | 신규 | 로캘마다 유형 앞 16·뒤 16 의 빈 기록 [B2] | read |
| `packages/narrate/src/__tests__/subtype-sentences.test.ts` | 신규 | `sharedTypeSentences`·`normalizeSentenceForOverlap` [B2] | read |
| `apps/web/server/result-view/subtypes.ts` | 신규 | 6절 web 심볼(`server-only` 없음) [B3] | read |
| `apps/web/server/result-view/__tests__/subtypes.test.ts` | 신규 | 단위 시험 셋과 값 고정 [B3] | read |
| `apps/web/scripts/calibrate-subtypes.ts` | 신규 | 2.2 절차·`reach`·`--check` [B4] | read |
| `apps/web/scripts/ops/__tests__/calibrate-subtypes.test.ts` | 신규 | 종료 코드(주입)와 Node 직접 실행. 선례 `calibrate-timing.test.ts` 자리 [B4] | read |
| `.planning/epics/epic-20261116/impl/calibrate-subtypes.json` | 신규 | 스크립트 출력 [B5] | read |
| `apps/web/test-support/subtype-sample.ts` | 신규 | `subtypeCoverage`·`subtypeFixtureInputs`·`SUBTYPE_REGRESSION_PAIRS` [B6]. 스냅숏 둘 [B17] | read |
| `apps/web/test-support/__tests__/subtype-sample.test.ts` | 신규 | `subtype spec covers sample`·픽스처 꼴 [B6]. 스냅숏 [B17] | read |
| `apps/web/test-support/subtype-regression.ts` | 신규 | 상수·타입·읽기·`currentSubtypeRegression`·`diffOutsideSubtype` [B7] | read |
| `apps/web/test-support/__tests__/subtype-regression.test.ts` | 신규 | `diffOutsideSubtype` [B7] | read |
| `apps/web/test-support/__collect__/subtype-regression.collect.ts` | 신규 | vitest 수집 파일 [B8] | read |
| `apps/web/test-support/__collect__/vitest.collect.config.ts` | 신규 | `@` 별칭·`include`·긴 시험 한도 [B8] | read |
| `apps/web/scripts/dump-subtype-regression.ts` | 신규 | 발사기. 인자·가드·vitest 호출·쓰기·`--check` [B9] | read |
| `apps/web/scripts/ops/__tests__/dump-subtype-regression.test.ts` | 신규 | 인자·가드 종료 1(주입)·Node 직접 실행 [B9] | read |
| `apps/web/test-support/__fixtures__/subtype-regression-base.json` · `legacy-subtype-results.json` | 신규 | 기준과 옛 결과 덤프(출력물) [B10] | read |
| `apps/web/test-support/__tests__/subtype-regression-base.test.ts` | 신규 | 덤프 꼴 [B10] | read |

3단계 기존 파일 수정과 마지막 새 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `packages/axes/src/index.ts` | 수정 | `export * from "./subtypes";` [B11] | read |
| `packages/narrate/src/index.ts` | 수정 | `export * from "./subtypes/subtype-sentences";` [B11] | read |
| `apps/web/server/result-view/result-reading-source.ts` | 수정 | `ResultReading.subtype` 필수 칸(타입만 import) [B13] | read |
| `apps/web/server/result-view/result-reading.ts` | 수정 | `ResultReadingOptions`·넷째 인자·`subtype` 스텁 [B13] | read |
| `apps/web/server/result-view/__tests__/result-reading.test.ts` | 수정 | 키 목록 시험을 기존 칸만 견주게 고치고 스텁·인자 시험을 더함 [B13] | read |
| `apps/web/server/result-view/__tests__/assemble.test.ts` | 수정 | 생성 함수 `readingWith`(49행)가 `subtype` 을 채움. 기대값 그대로 [B13] | read |
| `apps/web/server/result-view/subtype-reading.ts` | 신규 | `applySubtypeSentences` 스텁 [B14] | read |
| `apps/web/server/result-view/assemble.ts` | 수정 | `SubtypeGroup`·`SubtypeRun`·`subtypeRunsOf`(빈 배열)·`subtypeRuns?` [B14] | read |
| `apps/web/components/result-layout/ux-key.ts` | 수정 | `subtypeUxKey`(실제) [B14] | read |
| `apps/web/components/result-layout/SectionSentences.tsx` | 수정 | `subtypeRuns?` prop 을 타입에만 더함. 마크업 그대로 [B14] | read |
| `apps/web/server/results/korean-sentences.ts` | 수정 | 한국어 `SUBTYPE_SENTENCES` 문장을 목록에 포함(지금 0개) [B15] | read |
| `apps/web/test-support/judgment-golden.ts` · `timing-sample.ts` | 수정 | `{ subtypeSentences: false }` [B16] | read |
| `apps/web/test-support/subtype-screen.ts` | 신규 | `observeSubtypeScreen` [B17] | read |
| `apps/web/test-support/__tests__/subtype-screen.test.ts` | 신규 | 렌더 연결 스모크 한 건 [B17] | read |
| `apps/web/test-support/__tests__/adr-0039-exports.test.ts` | 신규 | 6절 export 표와 스텁 상태. 선례 `adr-0040-exports.test.ts` [B18] | read |

새 파일 가운데 상대 import 가 남은 것(`subtype-sentences.ts`·web `subtypes.ts`·`calibrate-subtypes.ts`·`subtype-sample.ts`·`subtype-regression.ts`)은 패키지 이름으로 바꾼다 [B11·B12].

비인수 단위 시험(CIC-0001)이 가는 시험 파일

| 시험 | 시험 파일 | batch |
|---|---|---|
| `subtype spec covers sample` | `apps/web/test-support/__tests__/subtype-sample.test.ts` | 6 |
| `subtype codes fit item key and ga4 value` | `apps/web/server/result-view/__tests__/subtypes.test.ts` | 3 |
| `subtype source maps to type axis` | 같은 파일 | 3 |
| `chooseSubtypeRule` 절차(동점·후보 없음 null) | `packages/axes/src/__tests__/subtypes.test.ts` | 1 |
| `isTypeSentenceSource` 가 `<영역>_nuance` 에 거짓 | `apps/web/server/result-view/__tests__/subtypes.test.ts` | 3 |
| 6절 export 표 | `apps/web/test-support/__tests__/adr-0039-exports.test.ts` | 18 |
| 픽스처 꼴(64개·코드 집합·짝 종류) | `apps/web/test-support/__tests__/subtype-sample.test.ts` | 6 |
| 덤프 꼴(32행·`inputId`·유형 키 집합) | `apps/web/test-support/__tests__/subtype-regression-base.test.ts` | 10 |

**손대지 말 것**: `computeAxes` 반환 꼴. `SUB_AXIS_IDS`·`TYPE_KEYS`. `packages/narrate/src/profile.ts`. `packages/narrate/src/locales`·`packages/engines`·`packages/match`. `apps/web/lib/analytics`(`events.ts` 포함)와 `apps/web/components/reactions`. `ResultBody.tsx`. `getResultReadingSource` 가 넘기는 `kstYear(now)`. `apps/web/server/results/__fixtures__/selection-base.json`. `seedLegacyResults(db)` 를 인자 하나로 부르는 기존 시험. `test/acceptance/**`·`integration_test/acceptance/**`·`ultra.config.json`·`.github/workflows/**`.

## 3. Commit 로드맵

한 batch 는 한 commit 이다. 순서는 task Notes 의 (1)(2)(3)이고 바꾸지 않는다. 6절 기록 갱신은 해당 batch 커밋에 같이 넣고 파일 수에 세지 않는다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | [1단계] axes 절차와 타입 | `packages/axes/src/subtypes.ts`(`SUBTYPE_SPEC` 은 `{}`. `subtypeOf` 는 표에 없으면 던진다)·`packages/axes/src/__tests__/subtypes.test.ts` | `corepack pnpm test packages/axes`. `chooseSubtypeRule`: 같은 소축 안 동점이면 작은 v. 소축 사이 점수 동점이면 `SUB_AXIS_IDS` 앞쪽. 값 하나뿐인 소축 제외. 1명·빈 목록·모두 같은 값이면 null. E2·E3 는 점수가 커도 제외. 정확히 반으로 갈리는 값 |
| 2 | [1단계] narrate 세부형 문장 틀 | `packages/narrate/src/subtypes/subtype-sentences.ts`·`data/types-01-16.ts`·`data/types-17-32.ts`·`packages/narrate/src/__tests__/subtype-sentences.test.ts` | `corepack pnpm test packages/narrate`. `sharedTypeSentences` 는 32 유형×두 절×ko·en 길이 7이고 앞 두 칸이 제목줄·설명이며 A칸·B칸 쪽이 맞다. `normalizeSentenceForOverlap` 은 공백·구두점·기호를 지우고 en 은 소문자로 바꾸며 한글은 보존한다. 자료가 비어 `subtypeSentences` 는 빈 목록이고 `subtypeSentenceOverlaps()` 는 `[]` 다 |
| 3 | [1단계] web `subtypes.ts` | `apps/web/server/result-view/subtypes.ts`·`apps/web/server/result-view/__tests__/subtypes.test.ts` | `corepack pnpm test apps/web/server/result-view`. 코드 64개 유일·`ITEM_KEY_PATTERN`·128자·100자. `traitAxisOfSource` 가 `type` 이고 `variantOfSource` 는 왕복한다. `isTypeSentenceSource` 는 `domain:A_positive` slot 0 에서 참이고 `domain:A_nuance`·`axis:A1_positive`·다른 절 열쇠에서 거짓이다. `typeCodeOf` 32개가 `type32` 와 같다. 604명 `ko` 읽기에서 참인 문장의 글이 `sharedTypeSentences(...)[slot]` 과 같다. `WEALTH_SECTION_ID` 구획이 읽기에 있다. 판정 열쇠가 `JUDGMENT_AUDIT` 의 성격·재물 영역 행(`subAxis` null)이다 |
| 4 | [1단계] 자르기 스크립트 | `apps/web/scripts/calibrate-subtypes.ts`·`apps/web/scripts/ops/__tests__/calibrate-subtypes.test.ts` | 시험: 인자 오류(둘 다 줌·둘 다 없음)면 종료 1. 나눌 수 없는 유형(주입)이면 종료 1과 표준 오류에 유형 키·표본 수. `--check` 가 표와 다르면 종료 1. 인자 없이 띄우면 사용법 줄. 출력 JSON 은 `{ spec, coverage, scores, reach }`(나눌 수 없는 유형이 있으면 `unsplittable` 추가). 표준 출력에 유형별 한 줄(키·소축·자르는 값·두 세부형 인원)과 `FIXED_SYSTEMS` 겹침 |
| 5 | [1단계] 표 박기와 V5 판정 | `packages/axes/src/subtypes.ts`(`SUBTYPE_SPEC` 32키)·`packages/axes/src/__tests__/subtypes.test.ts`(`subtypeOf`)·`.planning/epics/epic-20261116/impl/calibrate-subtypes.json` | `node apps/web/scripts/calibrate-subtypes.ts --out .planning/epics/epic-20261116/impl/calibrate-subtypes.json` 의 표를 `SUBTYPE_SPEC` 으로 옮긴다. `--check` 종료 0. `corepack pnpm test packages/axes`. `subtypeOf`: 값이 자르는 값보다 작으면 1 같거나 크면 2(정확히 같은 값과 바로 아래 값). 32키 전부 표에 있고 `axis` 가 E2·E3 가 아니며 `cut` 이 유한. 끝에 「V5 판정 단계」 |
| 6 | [2단계] 표본 도움 | `apps/web/test-support/subtype-sample.ts`·`apps/web/test-support/__tests__/subtype-sample.test.ts` | `corepack pnpm test apps/web/test-support/__tests__/subtype-sample.test.ts`. `subtype spec covers sample`(유형마다 코드 2개·`SUBTYPE_CODES` 마다 1명 이상·`missing` 빈 목록). `subtypeFixtureInputs()` 64개·코드 집합이 `SUBTYPE_CODES`·코드마다 표본 id 순 첫 사람. `SUBTYPE_REGRESSION_PAIRS` 8쌍·id 가 픽스처에 있고 두 종류 짝이 각각 하나 이상 |
| 7 | [2단계] 기준 도움 | `apps/web/test-support/subtype-regression.ts`·`apps/web/test-support/__tests__/subtype-regression.test.ts` | `corepack pnpm test apps/web/test-support/__tests__/subtype-regression.test.ts`. `diffOutsideSubtype`: 같으면 `[]`. 글·출처·길이가 다르면 경로. `baseCommit` 만 다르면 `[]`. `subtype32` 출처 문장은 성격·재물 안에서 견주지 않는다. `nonTypeSentencesInSubtypeSections` 에는 `isTypeSentenceSource` 가 거짓이고 `system` 도 `subtype32` 가 아닌 문장만 담는다. `currentSubtypeRegression()` 은 `fixtureDb()` 를 초기화하고 픽스처 결과·궁합을 저장한 뒤 읽는다. 부르는 쪽이 `vi.mock` 을 건다(머리 주석) |
| 8 | [2단계] 수집 파일 | `apps/web/test-support/__collect__/subtype-regression.collect.ts`·`apps/web/test-support/__collect__/vitest.collect.config.ts` | 수집 파일이 `fixed-judgment-screen.test.ts` 와 같은 대역(`server-only`·`next/headers`·`next/navigation`·`@/lib/db`)을 걸고 `currentSubtypeRegression()` 결과를 `SUBTYPE_REGRESSION_OUT` 경로에 쓴다. `process.execPath` 로 `vitest.mjs run --config .../vitest.collect.config.ts` 를 한 번 돌려 파일이 생기는지 보고 `vitest list` 에 이 파일이 없는지 본다 |
| 9 | [2단계] 덤프 발사기 | `apps/web/scripts/dump-subtype-regression.ts`·`apps/web/scripts/ops/__tests__/dump-subtype-regression.test.ts` | 시험: 인자 오류면 종료 1. 가드(`git diff` 결과 주입)가 비어 있지 않으면 종료 1 이고 아무것도 쓰지 않는다. `--check` 는 가드 없이 `diffOutsideSubtype` 로 견주고 차이 경로를 내며 종료 1. Node 직접 실행 사용법 줄. `--base-commit` 은 40자 16진수만 받는다 |
| 10 | [2단계] 기준 뽑기 | `apps/web/test-support/__fixtures__/subtype-regression-base.json`·`apps/web/test-support/__fixtures__/legacy-subtype-results.json`·`apps/web/test-support/__tests__/subtype-regression-base.test.ts` | 아래 「기준 뽑는 절차」. `corepack pnpm test apps/web/test-support/__tests__/subtype-regression-base.test.ts` |
| 11 | [3단계] 패키지 export | `packages/axes/src/index.ts`·`packages/narrate/src/index.ts`·`packages/narrate/src/subtypes/subtype-sentences.ts` | `corepack pnpm typecheck` |
| 12 | [3단계] 상대 경로를 패키지 이름으로 | `apps/web/server/result-view/subtypes.ts`·`apps/web/scripts/calibrate-subtypes.ts`·`apps/web/test-support/subtype-sample.ts`·`apps/web/test-support/subtype-regression.ts` | `corepack pnpm typecheck`. `corepack pnpm test packages/axes packages/narrate apps/web/server/result-view apps/web/test-support/__tests__`. 두 스크립트의 `--check` 종료 0 |
| 13 | [3단계] 읽기 칸과 옵션 | `apps/web/server/result-view/result-reading-source.ts`·`apps/web/server/result-view/result-reading.ts`·`apps/web/server/result-view/__tests__/result-reading.test.ts`·`apps/web/server/result-view/__tests__/assemble.test.ts` | `corepack pnpm test apps/web/server/result-view`. 키 목록 시험은 `timing`·`typeKey`·`subtype` 을 빼고 견준다(기대 배열 그대로). 새 시험: `subtype` 이 `{ code: "", typeKey: reading.typeKey, n: 1, axis: SUB_AXIS_IDS[0] }`. 넷째 인자 `2027` 과 `{ summaryYear: 2027 }` 이 같은 읽기. `{ subtypeSentences: false }` 와 기본의 문장이 같다 |
| 14 | [3단계] 화면 쪽 스텁 심볼 | `apps/web/server/result-view/subtype-reading.ts`·`apps/web/server/result-view/assemble.ts`·`apps/web/components/result-layout/ux-key.ts`·`apps/web/components/result-layout/SectionSentences.tsx` | `corepack pnpm typecheck`. `corepack pnpm test apps/web/server/result-view apps/web/components/result-layout`. 기존 마크업 시험이 그대로 통과한다. 값 고정은 batch 18 이 맡는다 |
| 15 | [3단계] 한국어 문장 목록 | `apps/web/server/results/korean-sentences.ts` | `corepack pnpm test apps/web/server/results`(`korean-style.test.ts` 키 유일 검사 포함. `selection-base.json` 그대로). 키는 `subtype:<유형 키>:<n>:<절>[<i>]` 꼴. 목록 길이 그대로 |
| 16 | [3단계] 호출처 인자 | `apps/web/test-support/judgment-golden.ts`·`apps/web/test-support/timing-sample.ts` | `corepack pnpm test apps/web/test-support apps/web/server/results` |
| 17 | [3단계] 읽기 칸을 쓰는 시험 도움 | `apps/web/test-support/subtype-sample.ts`·`apps/web/test-support/subtype-screen.ts`·`apps/web/test-support/__tests__/subtype-sample.test.ts`·`apps/web/test-support/__tests__/subtype-screen.test.ts` | `corepack pnpm test apps/web/test-support/__tests__`. `subtypeSnapshot` 의 `typeKey` 가 `computeAxes` 와 같고 `subtypeCode` 는 `""`. `countSubtypeChanges` 는 표본 8명×기준 시각 셋에서 `{ changed: [] }`. `observeSubtypeScreen` 은 한 픽스처를 렌더해 `subtypeCode` `""`·두 본문 목록 비어 있지 않음·두 묶음 `[]`. 구획 손잡이는 기존 Key 로 찾고 운영 컴포넌트에 더하지 않는다 |
| 18 | [3단계] export 표와 전체 게이트 | `apps/web/test-support/__tests__/adr-0039-exports.test.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base a94fcb421d48cbdca778730207bc74a9ec324924`. 두 스크립트 `--check`. V4 명령. 표 상태: `SUBTYPE_SENTENCES` 자료·`applySubtypeSentences`·`subtypeRunsOf`·`ResultReading.subtype` 값은 스텁이고 나머지는 실제 |

**V5 판정 단계(batch 5 끝. 다음 batch 를 시작하기 전)**: 셈 값을 이 순서로 읽는다.
1. `calibrate-subtypes` 종료 코드가 1 이면 (1) 「나눌 수 없는 대유형」(`[S2]`)이다. 유형 키와 표본 수를 사유에 적는다. `SUBTYPE_SPEC` 은 나뉜 유형까지만 박는다.
2. `TYPE_SENTENCE_JUDGMENTS.personality` 나 `.wealth` 가 비었거나 `reach` 의 `withTypeSentence` 가 0 이면 (2) 「유형 단위 출처가 없을 때」(`[S0]`)다. 같은 대유형 안 성격·재물 문장 묶음 가짓수(604명을 유형 키별로 묶어 절마다 문장 출처 열쇠 집합의 크기)를 `/tmp` 임시 스크립트로 세어 함께 적는다.
3. `reach.reactionWithoutTypeSentence.count > 0` 이면 (3) 「반응 항목에 세부형 문장이 없는 결과」(`[S2]`)다. 수와 `firstIds` 앞 다섯 id 를 적는다.

하나라도 맞으면 batch 1~5 커밋과 아래 6절 확인 기록만 남기고 batch 6 은 시작하지 않은 채 `BLOCK_REASON=spec_gap` 으로 멈춘다. `pickReactionItems` 를 고치지 않고 소축 문장을 세부형 문장으로 바꾸지도 않는다(PRD N절·ADR-0039 2.4). 셋 다 아니면 batch 6 으로 간다.

**기준 뽑는 절차(batch 10)**: batch 9 커밋이 HEAD 이고 `apps`·`packages` 의 기존 파일을 아직 고치지 않은 상태에서 한다.
1. `git log --format=%H -n 1 HEAD` 를 기록한다. 이것이 「기준을 뽑은 커밋」이고 PR 본문에 적는다.
2. `node apps/web/scripts/dump-subtype-regression.ts --base-commit e5642f19b8542d51782f4f6e2f53b55c8b6a25f1 --out apps/web/test-support/__fixtures__/subtype-regression-base.json --legacy-out apps/web/test-support/__fixtures__/legacy-subtype-results.json` 을 돌린다.
3. 같은 명령을 `--out`·`--legacy-out` 만 `/tmp/subtype-regression-rerun/` 로 바꿔 한 번 더 돌리고 `cmp` 로 두 쌍이 같은지 본다.
4. 가드 확인: `apps/web/server/result-view/result-reading.ts` 끝에 공백 한 줄을 더한 사본에서 2번 명령(출력은 `/tmp`)이 종료 1 로 멈추고 아무것도 쓰지 않는지 본 뒤 `git restore` 로 되돌린다.
5. 두 파일 머리 `baseCommit`=epic root 40자·`referenceTime`=`2026-11-17T00:00:00+09:00`. `personal` 은 픽스처 64개×ko·en. `compat` 은 8쌍×ko·en. `typePages` 는 32 유형 키의 ko. 덤프는 32행(대유형마다 번호 1 픽스처. 행은 `id`·`input`·`createdAt`·`inputId`)이다.
6. 기준을 뽑은 환경(OS·`process.version`·vitest 판)을 확인 기록에 적는다. 공유 그림 sha256 은 글꼴·렌더러가 같은 환경에서만 같다(ADR-0039 2.7).

## 4. 검증 매핑

한 V 에 행이 여럿이면 문구는 첫 행에만 옮기고 나머지 행은 「위 행과 같은 V」로 줄였다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 18 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base a94fcb421d48cbdca778730207bc74a9ec324924` 의 install·typecheck·lint·build 단계. `git diff --stat epic/epic-20261116 -- test/acceptance integration_test/acceptance` 가 비어 있다(로컬 ref 가 없으면 `origin/epic/epic-20261116`) | CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 CI 필수 체크에서 빼는 명령이다(lite, `plan-infra-07`). `git diff --stat epic/epic-20261116 -- test/acceptance integration_test/acceptance` 출력이 비어 있다. |
| V1 | 18 | unit | `corepack pnpm test --exclude '**/acceptance/**'` 전체. 기존 시험이 기대값 그대로 통과한다 | 위 행과 같은 V |
| V2 | 5 | static | `node apps/web/scripts/calibrate-subtypes.ts --check` 종료 0(batch 12·18 에서 다시). 표준 출력 표의 유형별 한 줄을 PR 본문에 옮긴다 | `node apps/web/scripts/calibrate-subtypes.ts --check` 가 종료 0 이다. `corepack pnpm test packages/axes apps/web/server/result-view apps/web/test-support/__tests__` 가 통과하고 건너뜀이 0 이며 그 안에 2절 「비인수 단위 시험」 이 모두 돈다(`subtype spec covers sample` 은 604명 표본에서 유형마다 코드 둘, `missing` 빈 목록). PR 본문에 유형마다 가르는 소축·자르는 값·두 세부형 인원을 한 줄씩 적는다. |
| V2 | 6 | unit | 위 세 경로 시험 전부(건너뜀 0). 2절 시험 표의 파일이다. `subtype spec covers sample` 은 batch 6. 절차·경계는 batch 1·5. 코드·출처·판정은 batch 3 | 위 행과 같은 V |
| V3 | 10 | integration | 「기준 뽑는 절차」 2·3·4. 같은 명령 두 번의 출력이 `cmp` 로 같고 기존 파일을 고친 사본에서 종료 1 이다(실제 git·파일 입출력·vitest 자식 프로세스·Satori) | 바꾸기 전 기준이 기존 파일을 고치기 전 코드에서 나왔다. 기준을 뽑은 커밋에서 `node apps/web/scripts/dump-subtype-regression.ts --base-commit <epic root 40자 sha> --out apps/web/test-support/__fixtures__/subtype-regression-base.json --legacy-out apps/web/test-support/__fixtures__/legacy-subtype-results.json` 를 두 번 돌려(두 번째는 임시 디렉터리) 출력이 같다. 기존 파일 한 줄을 바꾼 작업 사본에서 같은 명령이 종료 1 로 멈춘다(확인 뒤 되돌린다). 두 파일의 `baseCommit` 이 그 sha(`git log --oneline -1 e5642f19` 로 확인)이고 `referenceTime` 이 `2026-11-17T00:00:00+09:00` 이다. 기준은 `personal` 에 픽스처 64개 × ko·en, `compat` 에 `SUBTYPE_REGRESSION_PAIRS` 전부 × ko·en, `typePages` 에 32 유형 키의 ko 를 담는다. 덤프는 32행이고 행마다 `inputId` 가 있다. PR 본문에 기준을 뽑은 커밋 sha 를 적는다. |
| V3 | 10 | unit | `subtype-regression-base.test.ts`(꼴·머리)와 `dump-subtype-regression.test.ts`(가드 종료 1·인자) | 위 행과 같은 V |
| V4 | 18 | integration | `node apps/web/scripts/dump-subtype-regression.ts --check` 종료 0(차이 경로 0개). 스텁을 더한 판에서 기준과 같은 값이 나온다 | 스텁을 더한 뒤에도 바뀐 것이 없다. `node apps/web/scripts/dump-subtype-regression.ts --check` 가 종료 0 이다(차이 경로 0개). `corepack pnpm test apps/web/server/results` 가 `selection-base.json` 을 고치지 않고 통과한다. `git diff --stat epic/epic-20261116 -- packages/narrate/src/locales packages/engines packages/match apps/web/lib/analytics apps/web/components/reactions` 출력이 비어 있다. 6절 심볼이 모두 그 경로에서 export 되고(`adr-0039-exports.test.ts`) PR 본문에 심볼마다 상태(실제·스텁)를 한 줄씩 적는다. `buildResultReading(input, 'ko', R0)` 의 `subtype.code` 는 빈 문자열이다(실제 세부형으로 채우지 않았다). |
| V4 | 18 | static | 위 `git diff --stat` 출력이 비어 있고 `selection-base.json` 이 `git diff` 에 없다 | 위 행과 같은 V |
| V4 | 18 | unit | `corepack pnpm test apps/web/server/results`. `adr-0039-exports.test.ts`(6절 심볼 export 표). `result-reading.test.ts`(스텁 `subtype.code` 가 `""`, batch 13) | 위 행과 같은 V |
| V5 | 5 | static | `calibrate-subtypes.json` 의 `reach` 세 값과 종료 코드를 「V5 판정 단계」 조건식으로 읽는다. 4절 항목·`reach`·`FIXED_SYSTEMS` 겹침을 6절 확인 기록에 한 줄씩 적는다. 기록이 있는지는 PR 본문 확인 표에서 사람이 본다 | 확인 기록(`impl/TASK-0a.md`·PR 본문)에 `context/TASK-0a.md` 4절 확인 항목의 답과 `calibrate-subtypes.json` 의 `reach` 값, `FIXED_SYSTEMS` 와 `TYPE_SENTENCE_JUDGMENTS` 의 겹침(열쇠 목록이나 「없음」)이 한 줄씩 있다. batch 1 에서 아래 가운데 하나라도 맞으면 batch 1 커밋과 확인 기록만 남기고 그 뒤 batch 를 시작하지 않은 채 `BLOCK_REASON=spec_gap` 으로 멈추며 사유에 그 항목과 셈 값을 적는다: (1) `calibrate-subtypes` 가 종료 1(나눌 수 없는 대유형. 그 유형 키와 표본 수) → 상류 확인 요청 「나눌 수 없는 대유형」(`[S2]`), (2) `TYPE_SENTENCE_JUDGMENTS.personality` 나 `.wealth` 가 비거나 `reach` 의 `withTypeSentence` 가 0 인 절이 있음 → 「유형 단위 출처가 없을 때」(`[S0]`. 판정 열쇠 목록과 같은 대유형 안 성격·재물 문장 묶음 가짓수를 함께 적는다), (3) `reach.reactionWithoutTypeSentence.count` 가 0 보다 큼 → 「반응 항목에 세부형 문장이 없는 결과」(`[S2]`. 그 수와 앞 다섯 id). |

## 5. 리스크·트레이드오프

- R1 (V5 (3) 예상 적중): 같은 방향 소축이 둘 이상인 결과는 반응 항목 앞 4개가 모두 `axis:` 문장이라 세부형으로 바꿀 `domain:A` 문장이 없다. 대응은 계획된 정지다. batch 1~5 와 확인 기록만 남기고 상류 답((a) 성격 특징 목록 뒤쪽 세부형 문장을 앞 3~4 자리로 옮김 또는 (b) AC-006 을 좁힘)을 기다린다. 답을 받으면 batch 6 부터 재개한다.
- R2 (렌더 기준의 환경 의존): 공유 그림 sha256 은 vitest 안 Satori 결과다. 유형 그림 자기 주소 fetch 가 실패하면 문양으로 물러서 다른 기계와 값이 다를 수 있다. 대응은 환경 기록과 두 번 돌려 `cmp` 하는 것이다. 렌더가 192개라 시간이 든다(공유 그림 144개·궁합 화면 16개·유형 페이지 32개). 수집 파일은 시험 한도를 크게 올린다. 세션 3600초 안에 못 끝내면 batch 단위로 끊어 `needs_human` 으로 보고한다.
- R3 (공용 심볼 fan-in): graphify MCP 는 worktree 에서 hook 이 막아 못 불렀다(graphify skip 사유). Grep 으로 셌다. `ResultReading` 참조 파일은 13개이고 리터럴로 만드는 곳은 비인수 1곳(`assemble.test.ts:49`)이다. 나머지는 `as unknown as` 캐스트나 읽기다. `buildResultReading` 운영 호출과 `SectionSentences` 호출(`ResultBody.tsx:67`)은 각 1곳이다. 새 칸은 선택이거나 필수 칸 하나(`ResultReading.subtype`)라 caller 5곳 이하로 닫힌다. 필수 칸은 ADR 2.9 가 정했고 리터럴 1곳을 batch 13 에서 같이 고친다. caller 0 근거는 쓰지 않았다.
- R4 (인수 시험 리터럴): `integration_test/acceptance/epic-20261104/task5-result.test.ts`·`integration_test/acceptance/result-expectation-gap/env.test.ts`·`test/acceptance/ad-open-global/task2-panel.test.tsx` 의 `ResultReading` 리터럴에는 `subtype` 이 없다. 인수 경로는 영향 밖이고 타입 검사 범위에도 없다. 대응은 base 와 같은 방식으로 돌려 달라지는 것이 있으면 확인 기록에 적고 TASK-0d 에 넘기는 것이다.
- R5 (부동소수점 자르는 값): 소축 값은 정수 점수 합을 체계 수로 나눈 평균(−2~2)이라 JSON 왕복이 정확하다. 비교는 `< cut` 만 쓰고 `subtypeOf` 경계 시험이 `cut` 자신과 바로 아래 값을 본다.
- R6 (시험 실행): `.worktrees/` 사본이 있으면 파일 저장소 시험이 거짓 실패한다(AGENTS.md). 첫 회차에만 실패하면 그 파일만 단독으로 다시 돌린다. 렌더가 드는 시험은 파일 머리에서 `vi.setConfig({ testTimeout: 60_000 })` 를 건다.
- R7 (`typeCodeOf` 표 복제): 표가 둘이 된다. 32 유형에서 `type32` 와 같음을 보는 시험이 어긋남을 잡는다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 증발한다.
비어 있으면 `_N/A_` 로 채우지 않는다. 비어 있다는 것 자체가 미실행 신호다.
`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면 `V2 충족 · unit <파일> (재조정: <게이트> → unit. <사유>)`.
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | batch 1 에 배정된 V 행 없음(V2 의 `chooseSubtypeRule` 절차 시험은 이 batch 가 먼저 둔다. V2 충족 판정은 batch 5·6). 돌린 게이트: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base a94fcb42 --only packages/axes/src/__tests__/subtypes.test.ts` 두 번 `GATE_PARTIAL_RESULT=green`(변이 뒤 되돌린 판 포함). 타입 검사는 batch 18 전체 게이트 몫이라 이 batch 에서 직접 돌리지 못했다 | skip: 새 export 만 더함(`SUBTYPES_PER_TYPE`·`SubtypeNumber`·`SUBTYPE_AXIS_EXCLUDED`·`SubtypeRule`·`SUBTYPE_SPEC`·`Subtype`·`subtypeOf`·`chooseSubtypeRule`). 기존 심볼의 시그니처·이름 변경이 없고 `packages/axes/src/index.ts` 도 batch 11 까지 고치지 않아 기존 caller 영향 0. 새 심볼이라 caller 0 의 근거로 쓰지 않는다. 또 graphify MCP 가 worktree 에서 막혀 있다 | `chooseSubtypeRule` 의 `gap < pick.gap` 을 `<=` 로, `pick.score > best.score` 를 `>=` 로 바꿔 돌리니 시험 2건이 빨개졌다(같은 소축 동점 → cut 2 가 나옴, 소축 동점 → B1 이 나옴). 둘 다 Edit 로 되돌리고 다시 green | 테스트: packages/axes/src/__tests__/subtypes.test.ts ← V2 — 케이스 11개 / 경계값 3·단위 변환 0·판정 순서 3·null 빈값 5·화면 동작 0 (경계값: 인원 차이 동점이면 작은 값, 최소 차이 값 선택, 정확히 반. 판정 순서: 소축 점수 동점이면 앞쪽, 점수 큰 소축 선택, E2·E3 제외. null 빈값: 값 하나뿐인 소축 건너뜀, 모두 같은 값 null, E2·E3 만 갈림 null, 한 명·빈 목록 null, 표에 없는 유형 키 던짐)<br>테스트 이름: 제목 11개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 11개 = 케이스 11개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | 이 batch 에 배정된 V 행 없음(4절 매핑에 batch 2 가 없다). 로드맵 batch 2 검증을 `gate_verify.sh --only packages/narrate/src/__tests__/subtype-sentences.test.ts` 로 돌려 11건 통과, `GATE_PARTIAL_RESULT=green`. 건너뜀 0. 6절 `subtype sentences do not overlap`·`subtype sentence lists match shared lengths` 이름의 시험은 문장 자료를 채우는 task 몫이라 이 batch 가 만들지 않았다 | skip: 새 파일만 더하고 기존 export 의 시그니처·이름을 바꾸지 않았다. graphify MCP 도 worktree 에서 막혀 있다 | 판별자: `normalizeSentenceForOverlap` 의 영어 소문자 변환을 지우고 `sharedTypeSentences` 의 재물 쪽 부호(`순환` → 양수)를 뒤집었다. 결과 red(11건 중 6건 실패: 영어 정규화·재물 쪽 두 케이스·겹침 목록 등). Edit 로 되돌린 뒤 green 재확인 | 테스트: `packages/narrate/src/__tests__/subtype-sentences.test.ts` ← V 매핑 없음(로드맵 batch 2 검증 항목) — 케이스 11개 / 경계값 5(영역 방향 부호 4·세부형 번호 1→첫째 묶음 2→둘째 묶음 1)·단위 변환 0·판정 순서 0·null 빈값 2(자료가 빈 경우 `subtypeSentences` 빈 목록·`subtypeSentenceOverlaps` 빈 목록)·화면 동작 0. 종류를 못 댄 4개: 공용 목록 길이 7(32 유형×ko·en), 정규화 ko·en 2, 겹침 목록 1 — 로드맵 batch 2 검증 항목을 그대로 고정한 것이다<br>테스트 이름: 제목 11개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 11개 = 케이스 11개. 모두 로드맵 batch 2 검증 항목에 대응하나 종류 4개는 다섯 종류 밖이다(위). 겹침 시험은 `vi.doMock` 으로 자료 파일 둘(`types-01-16`·`types-17-32`)을 대체한다. 둘은 같은 V 하나의 입력이고 3개 미만이라 상한 안이다<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | 이 batch 에 직접 배정된 V 행은 없다(4절 매핑에 batch 3 이 없다). V2 batch 6 행이 「코드·출처·판정은 batch 3」 으로 이 파일의 시험을 가리키고 V5 확인 기록(아래 표)의 판정 열쇠·재물 구획 id·유형 코드·`FIXED_SYSTEMS` 겹침 항목을 이 batch 가 채운다. 돌린 게이트: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base a94fcb42 --only apps/web/server/result-view/__tests__/subtypes.test.ts` 세 번(구현 뒤 green 1회, 변이 판 red 1회, 되돌린 판 green 1회). 마지막 끝 줄 `GATE_PARTIAL_RESULT=green`. 시험 19건이 모두 돌았고 건너뜀 0. `SUBTYPE_SPEC` 이 비어 있어도 이 파일의 시험은 표 값을 읽지 않아 지금 전부 통과한다. 표가 찬 뒤에야 볼 수 있는 항목은 이 batch 에 없다. 타입 검사는 batch 18 전체 게이트 몫이라 직접 돌리지 못했다 | skip: 새 파일 하나에 새 export 만 더한다(`SUBTYPE_SYSTEM`·`SubtypeCode`·`typeCodeOf`·`subtypeCodeOf`·`SUBTYPE_CODES`·`variantOfSource`·`sentenceJudgmentKeyOf`·`TYPE_SENTENCE_JUDGMENTS`·`isTypeSentenceSource`·`isTypeSentenceItemKey`·`WEALTH_SECTION_ID`). 기존 심볼의 시그니처·이름 변경이 없어 기존 caller 영향 0. 새 심볼이라 caller 0 을 근거로 쓰지 않는다. graphify MCP 도 worktree 에서 막혀 있다 | 판별자 둘을 한 번에 바꿨다. `isTypeSentenceSource` 의 판정 값 검사를 `startsWith("<영역>_")` 로 풀고 `TYPE_PART_CODE` 의 `순환` 을 `circ` 로 바꿨다. 결과 red(19건 중 7건 실패. 재물 구획 글·slot 대조는 `B_nuance` 문장이 걸려 실패. 쪽 대조도 `B_nuance` 로 실패. 유형 코드 시험들도 실패). Edit 로 두 곳을 되돌린 뒤 green 재확인 | 테스트: `apps/web/server/result-view/__tests__/subtypes.test.ts` ← V2(batch 6 행의 코드·출처·판정)·V5 확인 기록 — 케이스 19개 / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 4·화면 동작 0 (경계값: 코드 길이 100자·항목 키 128자 한계. 영역 평균 0 을 양수 쪽으로 치는 유형 키 칸과 문장 쪽 일치. null 빈값: 방향 이름이 표에 없으면 던짐. 세부형이 아닌 출처의 variant 없음. 꼴이 깨진 항목 키는 거짓. 재물 구획이 604명 모두에 있음). 종류를 못 댄 13개는 ADR 6절이 정한 이름·값 고정과 V5 확인 항목(코드 64개 유일·순서, `subtypeCodeOf` 꼴, 유형 코드 604명 대조, `traitAxisOfSource` 가 `type`, 판정 열쇠 꼴, 성격·재물 참 판정 각 1, `<영역>_nuance` 거짓, 소축·세부형·시기 문장 거짓, 다른 절 거짓, 대조표 영역 행 대조, 성격·재물 글과 slot 대조 각 1)이다<br>테스트 이름: 제목 19개 대조, 걸린 것 없음. 영어 이름 둘(`subtype codes fit item key and ga4 value`·`subtype source maps to type axis`)은 ADR 6절이 정한 그대로다<br>케이스 판단: 시나리오 19개 = 케이스 19개. 영역 문장 참(성격·재물)은 절이 달라 결과가 다르므로 둘로 둔다. 소축·세부형·시기 문장 거짓 한 케이스는 같은 결과(거짓)를 네 출처로 보는 한 시나리오다<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | 이 batch 에 직접 배정된 V 행은 없다(4절 매핑에 batch 4 가 없다. V2·V5 의 값은 batch 5 가 이 스크립트를 돌려 낸다). 로드맵 batch 4 검증 항목을 시험으로 뒀다: 둘 다 줌·둘 다 없음 종료 1(사용법 줄), 나눌 수 없는 유형(주입)은 종료 1 과 표준 오류 줄에 유형 키·표본 수, `--check` 가 표와 다르면 종료 1(같으면 0), 인자 없이 Node 로 띄우면 사용법 줄, 출력 JSON `{ spec, coverage, scores, reach }`(나눌 수 없는 유형이 있으면 `unsplittable` 추가), 표준 출력의 유형별 한 줄과 `FIXED_SYSTEMS` 겹침 줄. 돌린 게이트: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base a94fcb42 --only apps/web/scripts/ops/__tests__/calibrate-subtypes.test.ts` 세 번(구현 뒤 green, 변이 판 red, 되돌린 판 green). 시험 22건. 604명 Node 직접 실행 시험도 이 안에서 돈다 | skip: 새 파일만 더하고 기존 export 의 시그니처·이름을 바꾸지 않았다(`calibrate-subtypes.ts` 의 `calibrateFromAxes`·`countReach`·`runCalibration`·`diffSpec`·`main` 은 모두 새 심볼). graphify MCP 도 worktree 에서 막혀 있다 | `calibrateFromAxes` 의 인원 셈 `< cut` 을 `<= cut` 으로, `countReach` 의 `items.some` 을 `items.every` 로 바꿨다. 결과 red(22건 중 3건 실패: 두 유형 인원 셈, 반응 항목 없는 표본 수 두 건). Edit 로 둘 다 되돌린 뒤 green 재확인 | 테스트: `apps/web/scripts/ops/__tests__/calibrate-subtypes.test.ts` ← V2·V5(값은 batch 5 에서 이 스크립트가 낸다) — 케이스 22개 / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 5·화면 동작 0 (경계값: 자르는 값과 같은 사람은 세부형 2 쪽으로 세는 인원 셈, `firstIds` 앞 다섯 개 상한. null 빈값: 표본 한 명·0명인 대유형은 나눌 수 없는 유형, 모두 나뉘면 `unsplittable` 칸 없음, 특징 세 개 미만이면 반응 항목 없음, 인자 없이 띄움 2). 종류를 못 댄 15개는 로드맵 batch 4 검증 항목과 `reach` 셈(성격·재물 절 셈, 반응 항목 앞 네 문장 셈)·표 비교(`diffSpec`)·종료 코드·출력 꼴을 그대로 고정한 것이다<br>테스트 이름: 제목 22개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 22개 = 케이스 22개. 나눌 수 없는 유형의 종료 코드는 `--out` 일 때와 `--check` 일 때 전제(파일을 쓰는지)와 결과가 달라 둘로 뒀다. 영역 B 문장 시험은 참인 문장과 거짓인 `B_nuance` 문장을 한 시나리오(결과 하나: 센 표본 수)로 묶었다<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V2 미충족·V5 판정 끝(멈춤 조건 (1)·(3) 성립. 아래 「V5 판정 결과」). `node apps/web/scripts/calibrate-subtypes.ts --out …` 과 `--check` 는 무인 허용 목록에 `node <스크립트>` 가 없어 워커와 메인 모두 거부됐다(`corepack pnpm exec tsx` 는 tsx 가 설치돼 있지 않아 실패). 그래서 셈 값은 `runCalibration()` 을 부르는 임시 탐침 시험의 실패 출력으로 읽어 `SUBTYPE_SPEC` 과 `calibrate-subtypes.json` 에 손으로 옮겼다(`unsplittable` 칸 포함). 옮긴 뒤 둘째 임시 탐침이 「JSON 파일 = `runCalibration()` 결과」와 「`SUBTYPE_SPEC` = 셈한 `spec`」을 `toEqual` 로 확인했고(통과) 탐침은 둘 다 지웠다. 같은 스크립트를 Node 로 직접 띄우는 길은 `calibrate-subtypes.test.ts` 의 「Node 로 직접 실행」 두 시험이 돈다(종료 코드 1 과 표준 오류의 나눌 수 없는 유형 줄 포함). 나눌 수 없는 대유형이 셋이라 `SUBTYPE_SPEC` 은 29키만 박았고 `--check` 는 종료 1 이 되는 상태다. 돌린 것: `corepack pnpm test` 로 시험 파일 넷(`calibrate-subtypes.test.ts` 22건·axes `subtypes.test.ts` 16건·web `subtypes.test.ts` 19건·`subtype-sentences.test.ts` 11건) 통과, `corepack pnpm typecheck` 통과. 전체 게이트 래퍼는 돌리지 않았다(멈춤) | skip: 새 export 만 더하는 batch 4 와 같다. 이 batch 가 기존 심볼의 시그니처를 바꾸지 않는다(`SUBTYPE_SPEC` 값 채우기뿐) | 안 돌렸다(멈춤 조건이 성립해 표가 확정되지 않았다) | 테스트: `packages/axes/src/__tests__/subtypes.test.ts`(이번 batch 가 더한 것) ← V2 — 케이스 5개 / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (경계값: 값이 자르는 값과 같음→2, 조금 작음→1). 종류를 못 댄 3개는 표 불변식이다. 표가 29키라 「32키 모두 표에 있다」는 「표에 든 키가 모두 유형 키 32개 안에 있다」로 낮춰 두었고 상류 답 뒤 32키 검사로 되돌린다<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | | | | |
| 7 | | | | |
| 8 | | | | |
| 9 | | | | |
| 10 | | | | |
| 11 | | | | |
| 12 | | | | |
| 13 | | | | |
| 14 | | | | |
| 15 | | | | |
| 16 | | | | |
| 17 | | | | |
| 18 | | | | |

확인 기록(V5. 워커가 채운다. 값은 N절 「Source 대조」의 정적 값과 같은지 다른지를 함께 적는다)

| 항목 | 답 |
|---|---|
| 성격·재물 판정 열쇠(`TYPE_SENTENCE_JUDGMENTS`) | `{ personality: ["domain:A"], wealth: ["domain:B"] }`. Source 와 같다(정적 값과 같음). 근거: `packages/narrate/src/audit/rows-personality.ts:128-131`·`rows-wealth.ts:128-131` 의 `domainRow` 가 `subAxis` null 인 영역 행이고 같은 영역의 나머지 행은 `axisRow`(소축 있음)다. 문장 쪽은 `profile.ts:257-294` 가 영역 평균 부호로 고르고 그 부호가 `typeKeyOf`(`keys.ts:62-77`)의 그 영역 칸과 같다. 시험이 대조표 행과 열쇠가 같음·604명 읽기에서 참인 문장의 쪽이 유형 키 칸과 같음·글이 `sharedTypeSentences(...)[slot]` 과 같음을 고정한다. `isTypeSentenceSource` 는 `<영역>_nuance` 에 거짓이다. `domain_b` 구획 slot 0 에 `B_nuance` 문장이 실제로 있다(변이 판에서 확인) |
| 재물 문장 구획 id(`WEALTH_SECTION_ID`) | `"domain_b"`. Source 와 같다(정적 값과 같음). `result-reading.ts:35-40` 의 `DOMAIN_SECTION_IDS.B`. 604명 `ko` 읽기 모두에 문장 구획으로 있다(시험) |
| 유형 키 → 유형 코드 대응표(32개) | 방향 낱말 아홉 개의 옮김 `발산 out·축적 acc·순환 cir·속전 fast·만전 slow·확장 exp·심화 dep·만기 late·조기 early` 를 다섯 칸마다 옮겨 `-` 로 잇는다(`profile.ts:65-75`). 정적 값과 같음. 예 `발산-순환-속전-확장-만기` → `out-cir-fast-exp-late`. 604명 읽기에서 `typeCodeOf(reading.typeKey)` 가 `type32` 와 모두 같고 유형 키 32개가 모두 나온다(시험). 첫·끝 코드는 `out-cir-fast-exp-late-1`·`acc-acc-slow-dep-early-2`. 코드 길이는 100자 이하이고 항목 키는 128자 이하이며 `ITEM_KEY_PATTERN` 에 맞다(시험) |
| 대유형별 공용 성격·재물 목록 길이(ko·en) | 7 (headline 1·copy 1·points 5)이다. 정적 값과 같음. batch 2 시험이 32 유형×두 절×ko·en 전부에서 7 을 고정했다. 이 batch 는 `sharedTypeSentences` 의 slot 으로 글을 대조해 읽기가 낸 `domain:A`·`domain:B` 문장 slot 이 그 범위에 든다는 것만 더 확인했다 |
| 소축 값 범위와 자료형 | `number`. 정수 점수 합을 체계 수로 나눈 평균이다(R5 정적 읽기). 604명 표본에서 고른 자르는 값은 −0.75~1.25 이고 모두 0.25 의 배수다 |
| `calibrate-subtypes` 출력(유형마다 소축·자르는 값·두 세부형 인원) | 29 유형이 나뉘고 3 유형은 나눌 수 없다. 유형별 값(소축·자르는 값·세부형 1 인원·세부형 2 인원)은 `impl/calibrate-subtypes.json` 의 `spec`·`coverage` 에 있다. 예: `발산-순환-속전-확장-만기` A2 0.75 89·89, `발산-순환-속전-확장-조기` A4 0.75 46·46, `축적-순환-만전-확장-만기` E1 1 14·14, `축적-축적-속전-심화-만기` A2 0 1·1. 가르는 소축은 A1 15개·A2 4개·A3 3개·A4 2개·B1 B2 B3 C4 E1 각 1개다. 나눌 수 없는 유형: `발산-축적-속전-심화-만기`(표본 1명)·`축적-순환-만전-심화-조기`(1명)·`축적-축적-속전-심화-조기`(1명). 나뉜 유형 가운데 한쪽 세부형이 1명인 유형이 5개 있다 |
| `reach` 세 값 | 성격 `withTypeSentence` 604. 재물 `withTypeSentence` 604. `reactionWithoutTypeSentence.count` 463(604명 가운데), `firstIds` `s000`·`s001`·`s002`·`s003`·`s004` |
| `FIXED_SYSTEMS` 와 `TYPE_SENTENCE_JUDGMENTS` 의 겹침 | 없음(정적 값과 같음). `FIXED_SYSTEMS = fixedSystems(JUDGMENT_AUDIT)`(`fixed-judgments.ts:25`)는 `verdict === "mismatch"` 인 행만 담는다. `packages/narrate/src/audit` 에는 `mismatch` 값을 쓰는 행이 없고(`unverifiableRow` 가 `unverifiable` 로 고정) 영역 행 `domain:A`·`domain:B` 도 그렇다. 그래서 빈 목록이고 `domain:A`·`domain:B` 와 겹치지 않는다. 시험으로 고정하지 않았다(epic-20261115-i2 가 뒤에 들면 main 맞춤 task 가 다시 본다) |
| 읽기 생성 함수 호출처와 `{ subtypeSentences: false }` 를 넘긴 곳 | |
| 구획 본문 컴포넌트 이름 | |
| 결과 읽기·`ANALYTICS_EVENT_PARAMS`·`trait_feedback` 을 통째로 견주는 기존 시험 파일 | |
| `groupRuns` 가 main 에 있는지 | |
| 배포 체크리스트 경로 | |
| 기준을 뽑은 커밋 sha 와 환경 | 뽑지 않았다(V5 로 멈춰 batch 6 이후를 시작하지 않았다) |

읽기 생성 함수 호출처·구획 본문 컴포넌트·통째로 견주는 기존 시험·`groupRuns`·배포 체크리스트 다섯 항목은 1절 A8 과 N절 「Source 대조」에 정적 읽기 값이 있다. 3단계 batch 가 돌지 않아 실행으로 다시 확인하지는 않았다.

V5 판정 결과 (2026-11-18, batch 5 끝)

| 조건 | 성립 | 셈 값 |
|---|---|---|
| (1) 나눌 수 없는 대유형 | 성립 | `runCalibration()` 결과에 `unsplittable` 셋이 있어 스크립트 종료 코드가 1 이다. `발산-축적-속전-심화-만기`·`축적-순환-만전-심화-조기`·`축적-축적-속전-심화-조기` 각 표본 1명 |
| (2) 유형 단위 출처가 없을 때 | 성립하지 않음 | `TYPE_SENTENCE_JUDGMENTS.personality` 는 `["domain:A"]`, `.wealth` 는 `["domain:B"]` 이고 두 절의 `withTypeSentence` 가 604 다 |
| (3) 반응 항목에 세부형 문장이 없는 결과 | 성립 | `reach.reactionWithoutTypeSentence.count` 463. 앞 다섯 id `s000`·`s001`·`s002`·`s003`·`s004` |

(1)·(3) 이 성립해 batch 6 이후를 시작하지 않고 `spec_gap` 으로 멈췄다. `pickReactionItems` 와 문장 고르기는 고치지 않았다. 사람이 정할 것은 둘이다. 표본이 한 명뿐인 대유형 셋을 어떻게 가를지(표본을 늘릴지, 그 유형만 다른 규칙을 둘지)와 반응 항목 앞자리에 유형 단위 문장이 없는 결과 463명에서 세부형 문장을 어디에 둘지다. 무인 워커가 `node apps/web/scripts/*.ts` 를 직접 못 돌린다는 것도 재개 전에 풀어야 한다. 2단계의 기준 덤프(`dump-subtype-regression.ts`)는 출력이 커서 시험 실패 출력으로 옮길 수 없다.

## N. Notes

- 착수 지점: a94fcb42
- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`. UI 변경이 없어 대조 항목은 없다.
- Source 대조(2026-11-18. context 5절 값과 이 worktree 의 Source). 같은 것: `computeAxes` 반환 꼴(`packages/axes/src/index.ts:134`). `SUB_AXIS_IDS` 19개와 `TYPE_KEYS` 32개(`TypeKey` 는 `string` 이라 부분 표를 받는다). `buildResultReading` 넷째 인자 `summaryYear?: number`(`result-reading.ts:223`). 재물 구획 id `domain_b`와 성격 구획 id `personality_features`(`assemble.ts:26`). `groupRuns`(main 에 있다)와 구획 본문 컴포넌트 `SectionSentences`(`ResultBody.tsx:67`). `FIXED_SYSTEMS` 빈 목록. `trait_feedback: ["axis","value"]`(`events.ts:72`)와 `ReactionItem.tsx:169` 의 `trackEvent`. 다른 것은 둘이다.
  - `trait_feedback` 을 보내는 곳은 `ReactionItem.tsx:169` 이고 `ReactionList.tsx` 도 같은 이벤트를 언급한다(TASK-3 몫).
  - 604명 표본의 출처는 `apps/web/test-support/timing-sample.ts` 의 `syntheticSample604()`(ADR-0026 2.6)다. id 는 `s000`~`s603` 이다.
- 결과 읽기를 통째로 견주는 기존 시험(비인수): `result-reading.test.ts:57` 의 키 목록은 고치고 `assemble.test.ts:49` 의 `readingWith` 는 `subtype` 을 채운다. `result-reading-source.test.ts` 는 같은 코드가 만든 두 읽기끼리 견줘 그대로다. `timing-item.test.ts:19`·`handle-reaction.test.ts:22` 는 캐스트라 그대로다. 인수 3곳은 R4 다. `ANALYTICS_EVENT_PARAMS`·`trait_feedback` 을 통째로 견주는 시험(`apps/web/lib/analytics/__tests__/events.test.ts`·인수 `test/acceptance/epic-20261102/ga4-privacy.test.tsx:224` 등)은 TASK-3 이 고친다.
- 배포 체크리스트: 이 에픽 폴더에는 아직 없다. 앞 에픽 선례는 `.planning/epics/epic-20261104/deploy-checklist.md` 이고 `apps/web/scripts/qa/__tests__/deploy-checklist.test.ts:9` 가 읽는다.
- epic-20261115-i2 와의 순서: i2 는 이미 epic root 에 들어 있다. `FIXED_SYSTEMS` 가 비어 `TYPE_SENTENCE_JUDGMENTS` 와 겹치지 않는다. 겹치면 확인 기록에 열쇠를 적고 context 1절 마지막 항목대로 한다.
- 정지 뒤 재개: V5 로 멈췄다면 상류 답 뒤 batch 6 부터 같은 브랜치에서 잇는다. 답이 `reach` 정의나 `isTypeSentenceSource` 를 바꾸면 batch 3·4·5 를 고치는 일이라 새 계획이 필요하다.
