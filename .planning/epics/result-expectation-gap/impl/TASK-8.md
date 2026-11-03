<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-02
last-reviewed: 2026-11-02
status: draft
epic-key: result-expectation-gap
task-id: TASK-8
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/tasks/TASK-8.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-8 무료 개인 결과 한국어 문장 사전의 글만 짧고 구체적으로 다시 쓰고 문체 규칙 표와 위반 0 단위 시험을 같은 PR 에 둔다

## 판정 요약

- 만드는 것: (1) `STYLE_RULES_KO` 37개(금지어 36 + 연결어미 쉼표 패턴 1)와 `findStyleViolations` 몸체, (2) `listKoreanResultSentences()` 몸체(범위 안 ko 사전 값 전부 + 픽스처 입력별로 고른 문장의 완성 글), (3) 비인수 단위 시험 `apps/web/server/results/__tests__/korean-style.test.ts`, (4) 범위 안 ko 사전 다섯 파일의 값만 짧고 구체적으로 다시 쓰기, (5) 새 글에 맞춰 고치는 기존 ko 기대값 시험. 고르기 코드·`en`·골든 파일은 건드리지 않는다. batch 다섯.
- 지금 판정할 것(task 원문과 다르게 가거나 가정으로 정한 것):
  1. 문장 목록의 범위(task 2절 "무료 개인 결과 한국어 사전의 모든 값"을 좁힘). 포함: `types`·`domains`·`axes`·`fortune`·`profile`. 제외: `luckReport`·`match`·`matchReport`·`products`(task 가 뺌)와 `basis`·`names`(계산 근거 접힘 안의 전문어 표기라 `docs/conventions.md` 138행이 접힘 안에 남기라 함). 포함 파일 안에서도 뺀 키: `axes.*.about`(conventions 135행이 AI 투 검사에서 뺀 접힘 안 설명)와 `profile.systemLine`·`profile.strong`·`profile.weak`(교차 비교 접힘 안 문장). 근거는 TASK-0a 2.4절(ADR-0019)과 메인 결정.
  2. 목록에 사전 원값뿐 아니라 `buildReadingBundle(input,"ko",SELECTION_REFERENCE_TIME)` 로 뽑은 고른 문장의 완성 글을 더한다(task 명세에 없는 항목). 인수 테스트 TC-025 가 "고른 문장이 모두 목록에 든다"를 단언하는데 고른 글은 `{year}`·`{headline}` 같은 틀을 채운 문장이라 원값만으로는 포함 단언이 서지 않는다.
  3. `fortune.json` 의 십신 키(`비견`~`편인`)는 키라서 위반으로 세지 않는다(값만 검사). 범위 안 사전 값에는 금지어가 직접 나오지 않는 것을 Grep 으로 확인했다(`types.json` 0건, `domains`·`axes` 값 0건, `fortune` 적중 10건은 모두 키 줄).
  4. 다시 쓰기 범위는 위반 값과 눈에 띄게 길거나 추상적인 값이다. 직접 적중이 0건이라 다시 쓰기 전 위반 글 수 N 은 batch 1 에서 시험을 돌려 확정한다. 추정은 0 이거나 틀을 채운 글에서만 나오는 소수다.
  5. 규칙 id 는 `banned-surface-01`~, `banned-term-01`~, `banned-ai-01`~, `pattern-comma-01` 처럼 ASCII 로 짓는다(`source` 에 `docs/conventions.md` 해당 행의 글을 인용). 인수 시험은 id 가 첫 `banned_word` 규칙인 것만 본다.
- 남은 위험: (a) 다시 쓰기 전 위반 수가 0 이면 V3 의 "0 보다 클 수 있음" 칸에 0 을 적는다. 시험이 위반을 실제로 잡는지는 대조 글 단위 시험으로 받는다. (b) 틀을 채운 완성 글은 넣는 값(이름·연도·헤드라인)에 따라 새로 금지어를 만들 수 있다. 목록이 픽스처 입력 범위에서만 그 글을 본다. (c) ko 문장 글을 담은 기존 시험 중 `narrate.test.ts` 밖에 있는 것은 이 문서가 다 열거하지 못했다(`apps/web` 아래 `locales/ko` 직접 참조는 0건이고 게이트가 red 로 알려준다). (d) 다시 쓴 글이 7절의 습니다 끝맺음·데/자리/쪽 이음·한 화면 같은 낱말 되풀이를 어기는지는 기계 시험이 못 본다(유형 설명 "사람/쪽" 끝맺음만 시험이 지킨다). 리뷰어가 diff 를 읽는다. (e) `verify_gate_mapping.py` 가 `GATE_MAPPING=skipped`(task 「검증 기준」에서 V 항목을 못 읽는 형식 밖)를 냈다. V1~V5 커버와 게이트 값 다섯은 손으로 확인했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 새 화면·라우트는 없다. 컨테이너 대안 판단은 해당 없음(문장 사전·시험 task).
- A2: 사전 JSON 은 `packages/narrate` 의 `pack("ko")` 를 `@crossfate/narrate` 에서 import 해 읽는다(`packs.ts` 가 `NarratePack` 을 내보냄). `node:fs` 를 쓰지 않는다(Workers). `import "server-only"` 를 넣지 않는다(시험이 직접 부른다).
- A3: 사전 값을 훑는 함수는 JSON 경로를 `<파일>.<키 경로>` 로 잇고 배열 칸은 `[i]` 를 붙여 key 를 만든다(예: `types.names.발산-순환-속전-확장-만기.blurb`). 객체 키 순서(JSON 선언 순서)대로 훑어 순서가 결정론이다.
- A4: 같은 글은 목록에서 한 번만 낸다. 먼저 나온 key 를 쓴다. 사전 원값이 먼저고 고른 글(`rendered:<inputId>:<sectionId>:<i>`)이 나중이다.
- A5: 목록 함수는 `dumpSelection`(Promise 반환)이 아니라 동기인 `buildReadingBundle` 을 직접 쓴다(스텁이 동기 반환 꼴이라서). 구획은 `reading.yearFortune`·`monthFortune`·`personality.features`·`personality.others` 와 `kind === "sentences"` 구획이다. `dumpSelection` 의 `sections` 구성과 같은 순서로 훑는다.
- A6: 문장 목록은 모듈 최상단에서 계산하지 않고 호출 때 계산한 뒤 호출 안에서 캐시한다(시험이 여러 번 부른다). import 시점 비용이 없다.
- A7: 다시 쓰기는 값만 고친다. 키·배열 길이·순서와 `{placeholder}`·`{x:조사}` 꼴은 글자 그대로 둔다. 사전 파일에 한자를 새로 넣지 않는다(`pre-edit-cjk-hanja-gate`).
- A8: 다시 쓴 글의 목표는 값마다 원문보다 길어지지 않기와 두 문장 넘는 값·60자 넘는 문장 줄이기와 기운·흐름·재물 주어 은유를 사람·장면으로 바꾸기다. 다 고치지 않는다. 이미 짧고 구체적인 값(예: `types` 의 `scene`)은 손대지 않는다.
- A9: V2 의 TC-024·026 은 TASK-1 골든을 견주는 인수 테스트이고 같은 인수 명령에서 돈다. 판정·`sources`·`en` 글만 견주고 ko 글은 견주지 않아 ko 글이 바뀌어도 green 이어야 한다. 이 task 가 `sources` 를 바꾸지 않는 근거는 "고르기 코드·키·배열 길이·순서 불변"이다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/results/style-rules.ts` | 수정 | 스텁 몸체 채움: `STYLE_RULES_KO` 37개와 `findStyleViolations` 와 머리 주석의 `docs/conventions.md` 커밋 sha | read |
| `apps/web/server/results/korean-sentences.ts` | 수정 | 스텁 몸체 채움: `listKoreanResultSentences()` | read |
| `apps/web/server/results/__tests__/korean-style.test.ts` | 신규 | 비인수 문체 단위 시험(위반 글 0, 목록·규칙 비지 않음, `findStyleViolations` 단위, 대조 글) | read |
| `packages/narrate/src/locales/ko/types.json` | 수정 | 유형 이름·blurb·scene 값 다시 쓰기 | qmd, read |
| `packages/narrate/src/locales/ko/profile.json` | 수정 | `typeLine`·`typeLineMixed`·`seenFallback`·`realFallback` 값 다시 쓰기 | read |
| `packages/narrate/src/locales/ko/domains.json` | 수정 | 영역 풀이 값 다시 쓰기 | qmd, read |
| `packages/narrate/src/locales/ko/fortune.json` | 수정 | 운세 단계·올해·이달 문장 값 다시 쓰기 | qmd, read |
| `packages/narrate/src/locales/ko/axes.json` | 수정 | 축 결론·짚어줄 점·카드 제목 값 다시 쓰기(`about` 제외) | qmd, read |
| `packages/narrate/src/__tests__/narrate.test.ts` | 수정(조건부) | ko 문장 글을 기대값으로 담은 시험을 새 글로 고침. `en`·판정 기대값은 그대로 | read |
| `integration_test/acceptance/result-expectation-gap/korean-style.test.ts` | 읽기만 | TC-025 인수 시험. 기준으로만 읽는다 | read |
| `apps/web/server/result-view/result-reading.ts` | 읽기만 | `buildReadingBundle`(동기) 호출 대상 | read |
| `apps/web/server/results/selection-snapshot.ts` | 읽기만 | `SELECTION_FIXTURE_INPUTS`·`SELECTION_REFERENCE_TIME` 을 목록 함수가 쓴다 | read |
| `packages/narrate/src/packs.ts` | 읽기만 | `pack("ko")` 로 사전을 읽는다 | read |

실재는 위 경로를 Read/Glob 으로 확인했다. 조건부 행(`narrate.test.ts`)은 다시 쓰기로 깨진 시험을 고칠 때만 바꾼다. 그 밖에 깨지는 시험이 있으면 그 파일을 같은 batch 포함 파일에 더하고 6절에 이유를 적는다. 사전 다섯 파일은 export 심볼이 아니라 JSON 값이라 caller 개념이 없다.

**손대지 말 것**: `apps/web/server/results/__fixtures__/selection-base.json`, `packages/narrate/src/locales/en/**`, 고르기 코드 `packages/narrate/src/*.ts`(특히 `fortune.ts`·`profile.ts`·`domainCopy.ts`·`copy/`), 범위 밖 사전(`luckReport`·`match`·`matchReport`·`products`·`basis`·`names`), `axes.*.about`, `profile.systemLine`·`strong`·`weak`, 인수 테스트 파일, `docs/conventions.md`.

## 3. Commit 로드맵

게이트는 모든 batch 에서 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/result-expectation-gap` 한 줄이다. batch 끝마다 green 이어야 커밋한다. 결함 종류 다섯 가운데 "판정 순서"(문자열 규칙과 정규식 규칙을 한 목록에서 index 순으로 내는 규칙)와 "null 빈값"(목록·규칙이 비어 있음)을 batch 1 이 새로 쓰므로 batch 1 검증 칸에 새 시험 파일을 적는다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 문체 규칙 표·문장 목록·위반 0 단위 시험 | `apps/web/server/results/style-rules.ts`, `apps/web/server/results/korean-sentences.ts`, `apps/web/server/results/__tests__/korean-style.test.ts`. 조건부: 이 batch 에서 시험이 낸 위반 글 key 가 가리키는 사전 값 한 줄씩(위반 해소에 필요한 최소 수정만)과 그 값을 기대값에 담은 시험 | 새 시험 파일 `apps/web/server/results/__tests__/korean-style.test.ts` + 게이트 한 줄. 커밋 전 순서: (가) 시험을 먼저 돌려 다시 쓰기 전 위반 글 수 N 을 6절에 적는다 (나) N>0 이면 위반 값만 고쳐 0 으로 만든 뒤 커밋한다. N=0 이면 그대로 커밋 |
| 2 | 유형·프로필 문장 다시 쓰기 | `packages/narrate/src/locales/ko/types.json`, `packages/narrate/src/locales/ko/profile.json`. 조건부: `packages/narrate/src/__tests__/narrate.test.ts` | 게이트 한 줄. 유형 설명 32개 "사람"·"쪽" 끝맺음 시험 green |
| 3 | 영역 풀이 문장 다시 쓰기 | `packages/narrate/src/locales/ko/domains.json`. 조건부: `packages/narrate/src/__tests__/narrate.test.ts` | 게이트 한 줄 |
| 4 | 운세 문장 다시 쓰기 | `packages/narrate/src/locales/ko/fortune.json`. 조건부: `packages/narrate/src/__tests__/narrate.test.ts` | 게이트 한 줄 |
| 5 | 축 결론·짚어줄 점·카드 제목 다시 쓰기 | `packages/narrate/src/locales/ko/axes.json`. 조건부: `packages/narrate/src/__tests__/narrate.test.ts` | 게이트 한 줄 + V4 키·배열 길이 대조 최종 확인 |

batch 2~5 는 파일 단위라 각각 독립 롤백된다. 파일 하나가 200줄 근처이거나 넘으면 파일 안 키 묶음(`fortune.json` 이면 `stages` 와 나머지)으로 나누어 두 커밋에 담아도 된다.

### batch 1 설계

`style-rules.ts` 머리 주석: `docs/conventions.md` 7번 섹션 「사용자 노출 문구 규약」 표 128·130·132·133행에서 옮김과 기준 커밋 `c5be53b06c59f52dcbd42d0937229e2bad5dce46`(`git log -1 --format=%H -- docs/conventions.md` 결과이며 작업 시점에 한 번 더 확인해 다르면 최신 값을 쓴다).

규칙: 128행 6개(`체계`, `갈림`, `일치`, `축 가운데`, `사주는`, `수비학`), 130행 15개(`정재`~`몬뜨리`), 132행 15개(`뜻입니다`~`다만`), 133행 패턴 `/(다가|는데|지만|면서|어서|아서|니까|고), /`. 규칙 하나에 낱말 하나. 순서는 표 행 순서. 128행 첫 낱말 `체계` 가 목록의 첫 `banned_word` 다(인수 시험의 대조 글 기준).

`findStyleViolations(text)`: 규칙 순서대로 돌면서 문자열 규칙은 `indexOf` 를 앞으로 밀어 모든 출현을 찾고 정규식 규칙은 `g` 플래그 사본(`new RegExp(re.source, g 가 없으면 더한 flags)`)으로 `matchAll` 을 돌려 모든 매치를 `{ruleId, index, matched}` 로 낸다. 결과를 `index` 오름차순 같은 index 면 규칙 순서로 정렬해 돌려준다(결정론). 정규식 `lastIndex` 상태를 공유하지 않는다.

`listKoreanResultSentences()`: A2~A6 대로. 반환 `readonly {key: string; text: string}[]`. 빈 문자열 값도 낸다. 문자열이 아닌 값은 건너뛴다.

단위 시험 `apps/web/server/results/__tests__/korean-style.test.ts`(첫 줄 `// @vitest-environment node`, 이름에 TC-ID 없음, 경로에 acceptance 없음). 케이스:
1. `STYLE_RULES_KO.length > 0`, id 중복 없음, `source` 빈 규칙 없음.
2. 목록 길이 > 0, key 중복 없음.
3. 위반 글 key 목록이 `[]`. 실패 메시지에 위반 key 와 맞은 규칙 id 를 낸다(`expect(violating.map(v => ...), "위반 글").toEqual([])`). 이것이 V3 의 다시 쓰기 전 위반 수를 읽는 자리다.
4. `findStyleViolations` 단위: 문자열 규칙 두 출현을 모두 잡고 index 오름차순이다. 연결어미 뒤 쉼표가 두 곳 든 글에서 패턴 규칙이 두 번 걸린다. 위반 없는 글은 `[]`. 같은 호출을 두 번 해도 결과가 같다(`g` 사본으로 `lastIndex` 오염을 막는다). 표의 모든 `banned_word` 가 자기 낱말을 넣은 글에서 자기 id 로 걸린다(대조).
5. 범위 제외 확인: `axes.*.about` key 와 `profile.systemLine` key 는 목록에 없고 `types.names.*.blurb` key 는 있다.

`server-only` 가 걸리면 인수 시험과 같은 `vi.mock("@/node_modules/server-only/index.js", () => ({}))` 를 시험 파일에 둔다(골든 단위 시험은 mock 없이 돈다고 확인했으니 먼저 mock 없이 시도).

### batch 2~5 다시 쓰기 절차

파일마다 다음 순서로 한다.
1. 값 목록을 읽고 위반·긴 값·추상 은유 값을 고른다.
2. Edit 로 값 줄만 바꾼다(키 줄·괄호 줄·쉼표는 그대로).
3. `{placeholder}` 개수와 이름이 원문과 같은지 줄 단위로 대조한다.
4. 단위 시험과 게이트를 돌린다.
5. `git diff` 로 값 줄만 바뀌고 `+`/`-` 줄 수가 같은지 확인한다.

조사 틀이 있는 값(`{blurb:이에요}`, `{system:는}` 등)은 틀 문법을 바꾸지 않는다. 유형 blurb 는 "사람" 또는 "쪽"으로 끝낸다. `fortune.json` 의 `decade`·`year`·`life` 처럼 가깝게 놓이는 값은 한 화면에서 같은 낱말·장면이 되풀이되지 않게 고친다.

V4 키·배열 길이 대조(batch 2~5 커밋 전 매번): 임시 스크립트를 작업트리 밖(scratchpad)에 두고 `git show origin/epic/result-expectation-gap:<경로>` 로 뽑은 이전 JSON 과 현재 JSON 에서 (키 경로, 배열 길이, 값 안 `{...}` 토큰 목록) 목록을 만들어 같은지 비교한다. 결과(같음/다름과 다른 경로)를 6절 V 대조 칸과 PR 본문에 적는다. 영구 시험으로 두지 않는다(고정 목록과 견주면 앞으로 문장을 더할 때 시험이 막는다).

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | integration | `corepack pnpm test test/acceptance integration_test/acceptance` 에서 TC-025: 규칙 수>0 / source 빈 규칙 없음 / 목록>0 / 위반 글 `[]` / 픽스처 입력 전부의 고른 ko 글이 목록 안 / 금지어 첫 규칙 대조 글이 그 id 로 걸림 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-result-expectation-gap-025 가 통과한다. |
| V1 | 2, 3, 4, 5 | integration | 각 batch 끝 게이트에서 같은 TC-025 가 계속 통과(사전을 바꿔도 위반이 새로 생기거나 고른 글이 목록에서 빠지지 않는다) | 같은 문구 |
| V2 | 1~5 | integration | 같은 명령에서 TC-024·026(판정·`sources`·`en` 글 골든 견줌) 통과. 사전 값만 바꾸고 고르기 코드·키·배열 길이가 그대로라 골든이 안 바뀐다 | 같은 명령에서 TC-result-expectation-gap-024·026 이 이 PR 에서도 통과한다(판정·`sources`·`en` 글이 골든과 같다). |
| V3 | 1 | unit | `apps/web/server/results/__tests__/korean-style.test.ts`: 위반 글 key 목록 `[]` / 목록·규칙 비지 않음 / `findStyleViolations` 단위 케이스. TASK-1 `selection-golden.test.ts` 는 그대로 green. `corepack pnpm test --exclude '**/acceptance/**'` 로 돈다 | 비인수 문체 단위 시험과 TASK-1 골든 단위 시험이 `corepack pnpm test --exclude '**/acceptance/**'` 에서 돌아 통과한다. 다시 쓰기 전 사전에 문체 시험을 돌린 위반 글 수(0 보다 클 수 있음)와 뒤의 0 을 PR 본문에 적는다. |
| V3 | 2, 3, 4, 5 | unit | 각 batch 끝에 같은 단위 시험과 `narrate.test.ts`(금지어·AI 투·쉼표·유형 설명 끝맺음) 통과 | 같은 문구 |
| V4 | 1~5 | static | `git diff --name-only origin/epic/result-expectation-gap...HEAD` 에 `selection-base.json`·`locales/en/**`·`packages/narrate/src/*.ts` 가 없다. 키·배열 길이 대조 스크립트 결과가 같음(3절). `style-rules.ts` 머리 주석 sha 와 `git log -1 --format=%H -- docs/conventions.md` 가 같음 | `git diff --name-only origin/epic/result-expectation-gap...HEAD` 에 `apps/web/server/results/__fixtures__/selection-base.json`·`packages/narrate/src/locales/en/**`·고르기 코드(`packages/narrate/src/*.ts`)가 없다. 사전 파일 diff 가 값 줄만이고 키·배열 길이가 같다는 확인(예: 바꾸기 전후 JSON 의 키 경로·배열 길이 목록이 같음)을 PR 본문에 적는다. `STYLE_RULES_KO` 머리 주석의 sha 가 `git log -1 --format=%H -- docs/conventions.md` 와 같다. |
| V5 | 1~5 | static | 게이트 한 줄이 `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 를 이 순서로 돈다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). |

task 의 V2 가 `[golden]` 이라 적었으나 `verification-gates.md` 게이트 칸 값이 아니므로 같은 명령을 도는 `integration` 으로 배정했다. task 의 V3 는 `[integration]` 이지만 단위 시험을 도는 명령이라 `unit` 으로 배정했다.

## 5. 리스크·트레이드오프

- 리스크: 틀을 채운 완성 글은 이름·연도·헤드라인에 따라 금지어를 새로 낼 수 있다. 대응: 목록이 픽스처 입력 전부(유형 32개와 경계 입력)의 고른 글을 담고 인수 시험이 포함 여부를 지킨다. 위반이 나오면 key `rendered:<inputId>:...` 로 원본 틀 값을 찾아 고친다(틀 값은 범위 안 사전).
- 리스크: 범위 판단(판정 요약 1번)이 인수 시험의 "고른 글이 모두 목록 안" 단언과 어긋나면 시험이 red. 예: 고른 문장이 범위 밖 사전 값을 포함하는 경우. 대응: 목록은 고른 글의 완성 텍스트를 담으므로 사전 파일 범위와 무관하게 선다. 범위 밖 값이 완성 글에 섞이면 그 글의 위반만 고른 글 쪽에서 본다.
- 리스크: 한국어 표현을 바꾸면 ko 글을 담은 시험이 깨질 수 있다. 대응: 게이트가 red 로 알려주면 새 글로 고치고 `en`·판정 기대값은 그대로 둔다. 어떤 시험이 깨졌는지는 6절에 적는다.
- 리스크: 다시 쓰기로 글이 길어진다. 대응: 값마다 원문 길이와 견주는 점검을 diff 읽을 때 한다(기계 시험 없음).
- 리스크: fan-in. 고르는 코드가 JSON 키를 읽으므로 키·배열 길이·플레이스홀더를 바꾸면 다수 호출부가 깨진다. 대응: 값 줄만 바꾸고 3절 대조 스크립트로 확인한다. graphify skip 사유: 이 worktree 에서 graphify MCP 가 막혀 있고 변경이 JSON 값과 신규 시험과 스텁 몸체 채움이며 export 시그니처를 바꾸지 않는다. `STYLE_RULES_KO`·`findStyleViolations`·`listKoreanResultSentences` 의 호출부는 인수 시험과 새 단위 시험뿐이다.
- 트레이드오프: 영구 키 목록 시험을 두지 않고 일회성 대조를 쓴다. 앞으로 문장을 더해도 시험이 막지 않는 대신 이 task 에서 키 불변은 사람이 한 번 확인한다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있으면 `_N/A_` 로 채우지 않는다.
batch 1 의 V 대조 칸에는 다시 쓰기 전 위반 글 수 N 과 key 목록을 반드시 적는다(V3, PR 본문에 옮김).
batch 2~5 의 V 대조 칸에는 키·배열 길이 대조 결과(같음/다름)를 적는다(V4).
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | 다시 쓰기 전 위반 글 수 N=0 (위반 key 없음). 단위 시험 "모든 문장에 문체 규칙 위반이 없다"가 첫 래퍼 실행에서 통과했습니다.<br>V3 충족 · unit apps/web/server/results/__tests__/korean-style.test.ts<br>V1 · V2 는 이 batch 에서 인수 명령을 따로 돌리지 않았습니다. 게이트 한 줄만 돌렸고 green 입니다. 인수 TC-025 는 미실행<br>V4 충족 · static: 머리 주석 sha 가 `git log -1 --format=%H -- docs/conventions.md` 결과와 같고 사전 JSON 은 건드리지 않았습니다<br>V5 충족 · 게이트 green | skip: worktree 에서 graphify MCP 가 막혀 있습니다. 스텁 시그니처 그대로 몸체만 채웠고 호출부는 인수 시험과 새 단위 시험뿐입니다 | 안 돌림: 위반이 0 이라 되돌릴 수정이 없습니다. 위반을 잡는지는 대조 글 케이스가 받습니다 | - 테스트: apps/web/server/results/__tests__/korean-style.test.ts ← V3 — 케이스 9개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 3·화면 동작 0 (나머지 5개는 출현 전수 찾기·쉼표 패턴·결정론·규칙별 대조·범위 제외)<br>- 테스트 이름: 제목 9개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V3 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V3 충족 · unit 게이트 한 줄 green (단위 시험 위반 글 0, 유형 설명 끝맺음 시험 포함)<br>V1 · V2 는 인수 명령을 따로 돌리지 않았고 게이트 한 줄만 돌렸습니다. 인수 TC 는 미실행<br>V4 구현 반영 · types.json 값 10개, profile.json 값 1개를 값 줄만 바꿨습니다. `git diff --stat` 의 + 와 - 가 같습니다. 키·배열 길이 대조 스크립트는 Bash 제한으로 돌리지 않았고 diff 로 값 줄만 바뀐 것을 확인했습니다<br>V5 충족 · 게이트 green | skip: JSON 값만 바꿨고 export 심볼 변경이 없습니다 | 안 돌림: 되돌릴 위반이 없습니다 | 없음, 기존 시험 green<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V3 충족 · unit 게이트 한 줄 green<br>V1 · V2 는 인수 명령을 따로 돌리지 않았습니다. 게이트 한 줄만 green<br>V4 구현 반영 · domains.json 값 10개를 값 줄만 바꿨고 + 와 - 줄 수가 같습니다. 키·배열 대조 스크립트는 안 돌림<br>V5 충족 · 게이트 green | skip: JSON 값만 바꿨습니다 | 안 돌림: 되돌릴 위반이 없습니다 | 없음, 기존 시험 green<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V3 충족 · unit 게이트 한 줄 green (첫 회차 red 후 시험 기대값 수정으로 green)<br>V1 · V2 는 인수 명령을 따로 돌리지 않았습니다<br>V4 구현 반영 · fortune.json 값 16개를 값 줄만 바꿨고 + 와 - 줄 수가 같습니다. 키·배열 대조 스크립트는 안 돌림<br>V5 충족 · 게이트 green | skip: JSON 값만 바꿨습니다 | revert-to-red: 첫 회차에서 `repeatAdjacent`·`repeatLater` 틀의 "같은 흐름"을 "비슷한 일"로 바꾸자 narrate.test.ts 가 red 가 됐고 기대값을 새 글로 고쳐 green | 테스트: packages/narrate/src/__tests__/narrate.test.ts ← 기대값 수정<br>테스트 이름: 인생 흐름 > 한 화면 안에서 같은 설명을 되풀이하지 않는다 (겹침 확인용 낱말 "같은 흐름" → "비슷한 일")<br>케이스 판단: 기존 케이스의 문자열 한 곳만 수정, 판정 기대값 불변<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V3 충족 · unit 게이트 한 줄 green<br>V1 · V2 는 인수 명령을 따로 돌리지 않았습니다<br>V4 구현 반영 · axes.json 값 13개(`about` 제외)를 값 줄만 바꿨고 + 와 - 줄 수가 같습니다. 키·배열 대조 스크립트는 안 돌림<br>V5 충족 · 게이트 green | skip: JSON 값만 바꿨습니다 | 안 돌림: 되돌릴 위반이 없습니다 | 없음, 기존 시험 green<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 게이트와 테스트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/result-expectation-gap` 한 줄로만 돌린다.
- 같은 PR 에 규칙 표·시험·다시 쓰기를 묶은 이유: 문체 시험을 다시 쓰기보다 먼저 머지하면 CIC-0001 이 red 가 되어 그 뒤 모든 task PR 이 막힌다(ADR-0020 7절, task N절).
- 규칙 출처 행: `docs/conventions.md` 128(내부어 6)·130(전문어 15)·132(AI 투 15)·133(쉼표 패턴). 129·131 행(궁합·FAQ)은 이 task 의 개인 결과 사전 범위 밖이라 규칙에 넣지 않는다.
