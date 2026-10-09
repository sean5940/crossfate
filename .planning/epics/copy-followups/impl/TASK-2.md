<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-09
last-reviewed: 2026-10-09
status: active
epic-key: copy-followups
task-id: TASK-2
input-docs:
  - .planning/epics/copy-followups/brief.md
  - .planning/epics/copy-followups/tasks/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 궁합 근거를 펼치면 축 코드 대신 항목 이름이 나온다

## 판정 요약

- 만드는 것: 궁합 카드 "어떻게 이런 판단이 나왔나요" 안의 근거 줄이 "C4 -2 대 -1 · C1 0 대 2" 대신 "필요한 거리 -2 대 -1 · 빠져드는 속도 0 대 2"로 나오게 한다. `packages/narrate/src/evidence.ts` 의 `match.pairs` 분기 한 곳을 고치면 9개 언어가 같은 길로 바뀐다. 새 단위 테스트 파일 1개(고정 문장 1건 + 9개 언어 × 표본 10쌍 전수)와 `scripts/smoke.mjs` 검사 1건을 더한다.
- 지금 판정할 것: task V·brief 와 다르게 가는 결정은 없다. 근거 없이 기본값으로 정한 것 셋만 알린다.
  - 사전에 없는 축 아이디의 폴백을 두지 않는다. 기존 `axisNames` 가 이미 그렇게 동작하고(함수 자체가 `[id]!` 로 돌려주며 `profile.ts`·`premium/matchReport.ts` 가 폴백 없이 그대로 `.label` 을 읽는다) 9개 언어 사전이 타입으로 키가 묶여 있어 빠질 수 없다. 빠지면 폴백이 아니라 V2 테스트가 잡는다.
  - `matchPair` 틀은 9개 언어 모두 그대로 둔다. 자리 표시 이름(`{axis}` `{a}` `{b}`)은 안 바꾸고 `{axis}` 에 들어가는 값만 바뀐다.
  - smoke 검사는 "접힘을 연 글에 `/[A-E][1-4] -?\d/` 없음"에 "근거가 실제로 펼쳐졌는지(항목 이름 + 점수 짝 `대`)"를 같은 check 조건으로 묶는다. 접힘이 안 열려 글에 아무것도 없어도 통과하는 헛통과를 막으려는 것이고 V3 문구와 충돌하지 않는다.
- 남은 위험: V3 의 실제 통과(dev 서버를 띄운 smoke 실행)는 무인 워커가 못 닿는다. 워커는 `node --check scripts/smoke.mjs` 로 문법만 확인하고 실행은 사람이 PR 정독 때 한다(2026-10-09 사용자 결정, task V3 원문). 그때까지 "접힘을 연 궁합 화면에 축 아이디가 없다"는 브라우저 수준 확인이 비어 있다. PR 본문에 "smoke 실행은 사람 몫"을 적는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 근거 문자열에 들어가는 `p.axis` 는 궁합 축(M1~M6)이 아니라 개인 소축 아이디(A1~E3)다. `packages/match/src/index.ts` 의 `MATCH_AXES.sources`(103~111줄 `pairs.push({ axis: axisId, ... })`)가 만든다. 화면에 나갈 수 있는 소축은 14개다: A1 A2 A3 A4 B1 B2 B3 C1 C2 C4 D1 D2 D4 E1. 이 14개의 이름은 모두 `locales/<언어>/names.json` 의 `axes.<아이디>.label` 에 있다(9개 언어 파일 모두 `"label":` 19건, 한국어 C4 = "필요한 거리", C1 = "빠져드는 속도"). 궁합 축 이름("기질 결합" 등)은 `match.json` 의 `titles` 에 따로 있지만 근거 문자열이 담는 것은 소축이라 `axes` 가 맞다.
- A2: 변환은 기존 `axisNames(id, locale).label`(`packages/narrate/src/names.ts`)을 재사용한다. `Basis` 의 `match.pairs` 는 `axis: string` 이라 `p.axis as AxisId` 로 단언한다. `packages/axes/src/basis.ts` 의 타입을 `AxisId` 로 좁히는 길도 있지만 다른 패키지의 공개 타입을 건드리게 되고 같은 에픽의 병렬 task 와 부딪힐 수 있어 하지 않는다.
- A3: `matchPair` 틀(`locales/<언어>/basis.json` 24줄)은 고치지 않는다. 항목 이름이 들어가도 한국어는 "필요한 거리 -2 대 -1", 영어는 "Space you need: -2 vs -1"로 틀 모양이 그대로 읽힌다. 틀을 안 바꾸니 9개 언어 키 동기화 위험도 없다.
- A4: 새 검사는 새 파일 `packages/narrate/src/__tests__/matchEvidence.test.ts` 에 둔다(task 범위 3번, brief Notes: 병렬 충돌을 피하려 `narrate.test.ts` 에 몰지 않는다). 이 변경은 결함 종류 다섯 중 "단위 변환"(코드 값 -> 화면 이름)으로 분류한다. 프로젝트 규칙 "문구 버그를 고치면 모든 조합을 도는 테스트를 더한다"(`AGENTS.md`)에 맞춰 9개 언어 × 표본 짝 전수로 돈다.
- A5: 화면 레이아웃이 안 바뀌는 문자열 교체라 디자인/UI 명세 표와 컨테이너 대안 검토는 해당 없다. `apps/web/components/MatchCard.tsx` 는 `s.basis` 문자열을 그대로 그리므로 고치지 않는다(90줄).
- A6: 근거 문자열은 요청 때마다 `buildMatchProfile` 이 새로 짓는다(`apps/web/app/[locale]/match/[id]/page.tsx` 66~68줄). 저장된 문자열이 없으니 이미 연 옛 궁합도 고친 뒤에는 새 문자열로 나온다. D1 마이그레이션은 필요 없다.
- A7: smoke 검사는 `[8-3]` 과 같은 방식으로 접힘을 `details.open = true` 로 모두 연 뒤 `body` 의 `innerText` 에 건다. 궁합 카드의 접힘은 점수가 매겨진 축(M1~M5)에만 있고 맥락형 M6 에는 없다(`MatchCard.tsx` 51줄 `scored &&`).
- A8: V1 의 `/\b[A-E][1-4]\b/` 가 정상 문자열에 오탐할 여지는 없다. 9개 언어 `names.json` 의 `axes.*.label` 중 `[A-E][1-4]` 모양이 든 것이 없고(Grep 0건), `matchPair`·`matchSep` 틀에도 없다. smoke 쪽 `/[A-E][1-4] -?\d/` 도 `apps/web/i18n/ko/*.json`, `legal/*-ko.json`, `packages/narrate/src/locales/ko/` 어디에도 그 모양이 없다.

결함 수정 task 로 보고 근본 원인 표를 채운다.

| 근본 원인 | 내용 |
|---|---|
| 증상(재현 조건) | 궁합 결과를 연 뒤 점수가 매겨진 카드(M1~M5)의 "어떻게 이런 판단이 나왔나요"를 펼치면 체계 줄 아래에 "C4 -2 대 -1 · C1 0 대 2"가 보인다. 2026-09-26 운영 화면에서 확인(task Notes). |
| 원인 | `renderBasis` 의 `match.pairs` 분기가 `fmt(t.matchPair, { axis: p.axis, ... })` 로 축 아이디를 그대로 틀에 넣는다(`evidence.ts` 141~145줄). 다른 분기(십신·요일·별자리)는 이름 사전을 거치는데 이 분기만 빠졌다. |
| 원인 확신도 | 확정 |
| 수정이 증상 경로에 닿는 근거 | 화면 문자열의 경로: `MatchCard.tsx:90` `{s.basis}` <- `narrateMatch`(`matchCopy.ts:90`) `evidence: evidenceOf(...)` <- `evidenceOf`(`profile.ts:136`) `basis: renderBasis(s.basis, locale)` <- `evidence.ts:141-145`. 값의 출처는 `match/src/index.ts:111`. 고칠 곳이 이 경로 한가운데다. `renderBasis` 호출자는 `profile.ts` 한 곳뿐이다. |
| 검증 | 재현 조건 그대로 단위에서 `renderBasis({ key: "match.pairs", pairs: [C4 -2/-1, C1 0/2] }, "ko")` 가 "필요한 거리 -2 대 -1 · 빠져드는 속도 0 대 2"가 되는지 본다. 브라우저 확인은 사람이 smoke 로 한다(V3). |

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `packages/narrate/src/evidence.ts` | 수정 | `match.pairs` 분기에서 `p.axis` 를 `axisNames(p.axis as AxisId, locale).label` 로 바꿔 틀에 넣는다. `AxisId` 타입 import 와 `axisNames` import 를 더한다(약 +4/-1줄). | qmd, read |
| `packages/narrate/src/__tests__/matchEvidence.test.ts` | 신규 | 궁합 근거 문자열 전용 검사. 고정 문장 1건과 9개 언어 전수(V1, V2). 기존 `__tests__/` 에 같은 이름이 없음을 확인했다(`artTable`·`leak`·`narrate` 3개뿐). | read |
| `scripts/smoke.mjs` | 수정 | `[6] 상대 입력과 궁합 결과` 의 "궁합 화면에 체계 이름이 드러나지 않는다" 검사(237~238줄) 바로 뒤, `[6-2] 공유 이미지` 앞에 접힘을 모두 연 글 검사 1건을 더한다(약 +10줄). | read |

**손대지 말 것**
- `packages/narrate/src/locales/<9개 언어>/basis.json` 의 `matchPair`·`matchSep`: 틀과 자리 표시 이름 그대로.
- `packages/narrate/src/locales/<9개 언어>/names.json`: 읽기만 한다. 이름 문구 교정은 이 task 밖이다.
- `packages/narrate/src/names.ts`: `axisNames` 를 있는 그대로 쓴다. 폴백을 넣으려고 고치지 않는다(`profile.ts`·`premium/matchReport.ts` 도 같은 함수를 쓴다).
- `packages/axes/src/basis.ts`, `packages/match/src/index.ts`: `Basis` 타입과 근거를 만드는 쪽. 궁합 점수 계산(non-goal)과 닿는다.
- `evidence.ts` 안의 다른 `case`(개인 결과 근거 "식상 1, 비겁 1" 같은 전문어)와 `profile.ts` 의 `systemLine`, `matchCopy.ts` 의 `systemLines`("사주는 잘 맞는 쪽으로 조금 기울어요"): 회귀 주의 대상이다.
- `apps/web/components/MatchCard.tsx`: 문자열을 그대로 그리는 쪽이라 바꿀 이유가 없다.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 궁합 근거에 축 아이디 대신 항목 이름을 넣고 9개 언어 전수 검사를 더한다 | `packages/narrate/src/evidence.ts`, `packages/narrate/src/__tests__/matchEvidence.test.ts` | 새 테스트 `packages/narrate/src/__tests__/matchEvidence.test.ts`. 빠른 확인 `corepack pnpm exec vitest run packages/narrate/src/__tests__/matchEvidence.test.ts`, 끝에 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/main`. 고친 줄을 되돌리면 새 테스트가 빨개지는지(revert-to-red)도 본다. |
| 2 | 연기 테스트에 궁합 근거의 축 아이디 검사를 더한다 | `scripts/smoke.mjs` | `node --check scripts/smoke.mjs`, 끝에 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/main`. dev 서버 smoke 실행은 하지 않는다(사람 몫). |

**batch 1 상세**
- `evidence.ts`: `import type { AxisId, Basis, BasisBody, BasisTerm } from "@crossfate/axes"` 로 `AxisId` 를 더하고 `./names` import 에 `axisNames` 를 알파벳 순서로 끼운다. `match.pairs` 분기는 `fmt(t.matchPair, { axis: axisNames(p.axis as AxisId, locale).label, a: p.a, b: p.b })` 로 바꾼다. 위 단언 이유를 한 줄 주석으로 적는다(근거의 `axis` 는 개인 소축 아이디).
- `matchEvidence.test.ts` 골격:
  - 표본: `narrate.test.ts` 의 `SAMPLES` 와 같은 다섯 명(1994-03-15 07:20, 1991-08-23 19:05, 1978-11-02 21:40, 1988-12-01, 2001-06-30 03:15)을 파일 안에 새로 적는다. `NOW` 는 `new Date("2026-09-06T00:00:00Z")` 로 고정한다. `computeAll` -> `crossRead` 는 사람당 한 번만, `matchRead` 는 다섯 명의 서로 다른 짝 열 쌍에 대해 돈다.
  - 근거 모으기: `matchRead(...).verdicts[].verdict.scores[].basis` 중 `basis.key === "match.pairs"` 인 것만 거른다. M6 맥락형도 근거를 갖고 있으니 빼지 않는다.
  - 테스트 A(고정 문장, V1): `renderBasis({ key: "match.pairs", pairs: [{ axis: "C4", a: -2, b: -1 }, { axis: "C1", a: 0, b: 2 }] }, "ko")` 가 `"필요한 거리 -2 대 -1 · 빠져드는 속도 0 대 2"` 와 정확히 같다. 기대값은 사전이 아니라 task 목적에 적힌 문장을 그대로 쓴다(구현과 같은 사전에서 기대값을 뽑으면 사전이 바뀔 때 같이 움직여 변경을 못 잡는다).
  - 테스트 C(전수, V1·V2): `it.each(LOCALES)` 로 9개 언어를 돈다. 언어마다 모아 둔 근거를 `renderBasis(basis, locale)` 로 짓고 (1) `/\b[A-E][1-4]\b/` 에 걸리지 않고 (2) 그 근거의 `pairs` 마다 `axisNames(axis, locale).label` 을 문자열에 포함한다. 짝마다 따로 확인해야 "첫 짝의 이름만 반복해 넣는" 변이가 잡힌다. 전제 단언으로 표본이 지난 소축 집합이 `MATCH_AXES` 의 `sources` 14개를 모두 덮는지 먼저 본다(표본이 일부 축만 지나면 전수가 헛돈다).
  - 한국어 단언 하나(V1 "한국어 축 이름이 하나 이상")는 C 의 `ko` 반복이 받는다. 별도 `ko` 테스트를 하나 더 만들지 않는다(같은 시나리오 중복).
  - 제목 예: A `"C4·C1 점수 짝은 '필요한 거리 -2 대 -1 · 빠져드는 속도 0 대 2'로 적힌다"`, C `"%s: 궁합 근거의 점수 짝마다 그 언어의 항목 이름이 붙고 축 아이디는 나오지 않는다"`. 소스를 안 읽은 사람이 아는 말만 쓴다.
  - `noUncheckedIndexedAccess` 가 켜져 있어 배열 인덱스 접근에 `!` 가 필요하다. `typecheck` 가 `__tests__` 도 검사한다.
- 비한국어 언어에서 한글이 새는지는 기존 `leak.test.ts` 가 `buildMatchProfile` 결과의 `evidence[].basis` 까지 이미 본다. 여기서 다시 만들지 않는다.

**batch 2 상세**
- 삽입 위치: `scripts/smoke.mjs` 의 `check("궁합 화면에 체계 이름이 드러나지 않는다", ...)` 바로 뒤.
- 내용: `page.evaluate(() => document.querySelectorAll("details").forEach((d) => { d.open = true; }))` 로 접힘을 모두 연 뒤 `body` 의 `innerText` 를 읽는다(`matchOpened`). `check("궁합 근거를 펼쳐도 축 아이디가 나오지 않는다", evidenceShown && !/[A-E][1-4] -?\d/.test(matchOpened), <걸린 문자열 앞 20자 또는 빈 문자열>)`. `evidenceShown` 은 `/[가-힣] -?\d 대 -?\d/.test(matchOpened)`(항목 이름 + 점수 짝이 하나라도 보임)이다. 옛 문자열 "C4 -2 대 -1" 은 앞 정규식에 걸리고 새 문자열 "필요한 거리 -2 대 -1" 은 안 걸린다.
- 이 위치는 `[6-2] 공유 이미지` 가 `page.request` 로만 받으므로 접힘을 열어 둬도 뒷단계에 영향이 없다. `[7]` 은 `page.goto` 로 새로 시작한다.
- 문법 확인은 `node --check scripts/smoke.mjs` 하나다. 워커는 dev 서버를 띄우지 않는다.

## 4. 검증 매핑

task 의 V 문구는 마지막 열에 그대로 옮겼다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | unit | `matchEvidence.test.ts` 테스트 A: `renderBasis` 에 C4 -2/-1, C1 0/2 짝을 넣어 ko 문장이 "필요한 거리 -2 대 -1 · 빠져드는 속도 0 대 2"와 같다. 테스트 C 의 `ko` 반복: 표본 5명 10쌍으로 만든 모든 `match.pairs` 근거에 `/\b[A-E][1-4]\b/` 걸림 0건, 짝마다 `names.json` 한국어 축 이름 포함 | 표본 짝 여러 개로 궁합 근거 문자열을 만든 테스트에서 `/\b[A-E][1-4]\b/` 에 걸리는 것이 하나도 없고 각 문자열에 한국어 축 이름이 하나 이상 들어 있다. |
| V2 | 1 | unit | `matchEvidence.test.ts` 테스트 C: `it.each(LOCALES)` 로 ko·en·ja·zh-hant·zh-hans·th·vi·id·ar 9개 언어 모두 같은 검사(축 아이디 정규식 걸림 0건, 짝마다 그 언어 `axes.<아이디>.label` 포함) | 9개 언어 모두에서 같은 검사를 돌려 축 아이디가 나오지 않는다. |
| V3 | 2 | static | `node --check scripts/smoke.mjs` 로 새 검사 코드의 문법 확인. 무인 워커가 할 수 있는 전부(task V3 원문) | 연기 테스트(`scripts/smoke.mjs`)에 궁합 화면의 접힘을 모두 펼친 글에서 `/[A-E][1-4] -?\d/` 가 나오지 않는 검사를 더한다. 무인 워커는 검사 코드를 넣고 `node --check scripts/smoke.mjs` 로 문법만 확인한다. dev 서버를 띄운 실제 통과 확인은 사람이 PR 정독 때 한다(2026-10-09 사용자 결정). PR 본문에 "smoke 실행은 사람 몫"을 적는다. |
| V3 | 2 | integration | `corepack pnpm dev` 를 띄우고 `node scripts/smoke.mjs http://localhost:3000` 의 `[6]` 궁합 흐름이 새 검사 포함해 통과. 사람이 PR 정독 때 실행(2026-10-09 사용자 결정). 무인 워커는 돌리지 않으며 결과는 PR 본문에 적는다 | 연기 테스트(`scripts/smoke.mjs`)에 궁합 화면의 접힘을 모두 펼친 글에서 `/[A-E][1-4] -?\d/` 가 나오지 않는 검사를 더한다. 무인 워커는 검사 코드를 넣고 `node --check scripts/smoke.mjs` 로 문법만 확인한다. dev 서버를 띄운 실제 통과 확인은 사람이 PR 정독 때 한다(2026-10-09 사용자 결정). PR 본문에 "smoke 실행은 사람 몫"을 적는다. |

## 5. 리스크·트레이드오프

- 리스크 1(호출자 fan-in): `renderBasis` 는 export 함수라 호출자를 확인했다. graphify skip 사유: `graphify explain "renderBasis"` 는 호출 간선 없이 `contains` 하나(degree 1)만 돌려주고, 호출된다고 아는 `evidenceOf`(`matchCopy.ts:90`, `profile.ts:147` 이 부름)로 같은 질의를 돌려도 `contains` 하나(degree 1)뿐이었다. 그래프에 호출 간선이 없고 줄 번호도 낡았다(`renderBasis` L56, 실제 69). 그래서 caller 0 이라는 근거로 쓰지 않고 Grep 으로 대신 셌다. `renderBasis` 호출자 1곳(`profile.ts:136` `evidenceOf`), `evidenceOf` 호출자 2곳(`profile.ts:147` 개인 결과 `narrate`, `matchCopy.ts:90` 궁합 `narrateMatch`), `apps/web` 직접 호출 0건. 5곳 이하라 batch 를 더 나누거나 호환 전략을 둘 필요가 없다. 바뀌는 것은 `match.pairs` 분기 안의 문자열뿐이고 함수 시그니처·반환 타입은 그대로다. 개인 결과의 근거(`saju.*`·`thai.*`·`western.*`·`numerology.*`)는 이 분기를 타지 않는다.
- 대응 1: 테스트 C 가 개인 결과 쪽을 직접 검사하지는 않으므로, 기존 `narrate.test.ts` 와 `leak.test.ts` 가 `corepack pnpm test` 에서 그대로 통과하는지로 회귀를 본다.
- 리스크 2(사전 누락): `axisNames` 는 없는 아이디에 `undefined` 를 돌려줘 `.label` 에서 TypeError 가 난다. 지금은 `NarratePack` 타입이 9개 언어의 `names.json` 키를 한국어 모양에 묶고 라벨도 언어마다 19건이라 일어나지 않는다. 궁합 축의 `sources` 에 새 소축이 들어가면 테스트 C 의 소축 덮기 전제가 먼저 알린다.
- 리스크 3(문자열 길이): 항목 이름이 들어가 근거 줄이 길어진다. M5(돈 가치관)는 세 짝이라 "돈 버는 방식 1 대 2 · 돈 불리는 방식 0 대 1 · 위험 감수 -1 대 0" 정도다. 접힘 안의 10px 글자(`pl-[78px]`)가 줄바꿈될 수 있고 `MatchCard.tsx` 는 고치지 않는다. 사람이 PR 정독 때 smoke 와 같이 본다.
- 리스크 4(V3 헛통과·오탐): 접힘이 안 열렸는데 글에 아무것도 없어 통과하는 경우를 `evidenceShown` 조건으로 막는다. 반대로 본문 전체 글에 거는 정규식이 다른 곳에서 오탐할 여지는 한국어 문구 파일 Grep 으로 닫았다(A8). 둘 다 정적 점검이라 실행 확인은 사람 몫(남은 위험).
- 리스크 5(기대값 순환): 테스트 C 의 기대 이름을 `axisNames` 로 뽑으면 구현과 같은 사전을 읽는다. 이름이 통째로 바뀌어도 통과하므로 한국어는 테스트 A 의 고정 문장이 막고, 다른 언어는 "아이디가 안 나오고 사전의 이름이 들어간다"만 약속한다(이름 교정은 non-goal, 원어민 검수 몫).
- 대응: 두 batch 모두 래퍼 `gate_verify.sh --base origin/main`(install -> test -> typecheck -> lint -> build)를 마지막에 돌려 회귀를 본다.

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
| 1 | V1 충족 · unit packages/narrate/src/__tests__/matchEvidence.test.ts (고정 문장 1건 + ko 반복, 걸림 0건·짝마다 한국어 항목 이름 포함)<br>V2 충족 · unit packages/narrate/src/__tests__/matchEvidence.test.ts (9개 언어 반복 모두 통과)<br>래퍼 `gate_verify.sh --base origin/main` GATE_VERIFY_RESULT=green (install·test·typecheck·lint·build) | skip: `renderBasis` 시그니처·반환 타입·이름이 그대로고 `match.pairs` 분기 안의 문자열 값만 바뀌어 4a 대상이 아니다. 호출자는 계획 5절 Grep 집계 그대로(`renderBasis` 1곳, `evidenceOf` 2곳) | 판별자 `evidence.ts` 안 `axisNames(p.axis` 건수. 되돌림 0건 -> 래퍼 red(10건 실패: 고정 문장 1건 + 언어별 9건, 출력에서 ar·vi 확인 `A1: -1 so với 0 · A2: -2 so với 2`, `ar: ... A1: -1 مقابل 0 · A2: -2 مقابل 2: expected ... not to match /\b[A-E][1-4]\b/`), 복구 1건 -> 래퍼 green. 소축 덮기 전제 테스트는 red 때도 통과(표본 문제가 아니라 구현 때문에 빨개졌음을 보임) | 테스트: packages/narrate/src/__tests__/matchEvidence.test.ts ← V1·V2 — 케이스 3개 / 경계값 0·단위 변환 3·판정 순서 0·null 빈값 0·화면 동작 0 (셋째 케이스는 `it.each` 로 9개 언어 반복)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음 (중간에 "지난다" 은유가 든 둘째 제목을 "빠짐없이 들어 있다"로 고침)<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응. 둘째 케이스(표본이 소축 14개를 다 덮는지)는 V 를 직접 답하지 않고 셋째 케이스가 헛돌지 않게 하는 전제 점검이라 남김. 지워도 다른 케이스가 잡지 못함<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V3 static 충족 · `node --check scripts/smoke.mjs` 문법 통과 (검사 코드는 `[6]` 끝에 삽입)<br>V3 integration `node scripts/smoke.mjs http://localhost:3000` 은 not-yet · 대기 — 사람이 PR 정독 때 실행 (2026-10-09 사용자 결정으로 무인 워커는 dev 서버를 띄우지 않는다)<br>래퍼 `gate_verify.sh --base origin/main` GATE_VERIFY_RESULT=green (install·test·typecheck·lint·build 5건) | skip: `scripts/smoke.mjs` 는 export 가 없는 실행 스크립트라 4a 대상이 아니다 | 브라우저 revert-to-red 는 실행 게이트가 없는 static 검증이라 돌리지 못했다. 대신 새 check 의 정규식을 옛 문자열과 새 문자열에 걸어 가르는지 봤다. 지시받은 `node -e` 는 무인 워커 훅(pre-ultra-worker-danger-gate)이 막아 쓰지 못했다. 같은 정규식을 ripgrep(Grep 도구)으로 이 문서의 옛 문자열과 새 문자열에 걸어 대신 확인했다. 옛 문자열 `C4 -2 대 -1 · C1 0 대 2`(47줄)는 `[A-E][1-4] -?\d` 에 걸리고 `[가-힣] -?\d 대 -?\d` 에는 안 걸린다(앞 글자가 숫자라서). 새 문자열 `필요한 거리 -2 대 -1 · 빠져드는 속도 0 대 2`(84줄)와 M5 예 `돈 버는 방식 1 대 2 · 돈 불리는 방식 0 대 1 · 위험 감수 -1 대 0`(110줄)은 앞 정규식에 안 걸리고 뒤 정규식에 걸린다(`리 -2 대 -1`·`도 0 대 2`·`식 1 대 2`·`수 -1 대 0`). 그래서 옛 문자열이면 check 가 실패하고(축 아이디 걸림과 근거 줄 안 보임) 새 문자열이면 통과한다. 접힘이 안 열려 글에 근거가 없으면 `evidenceShown` 이 거짓이라 실패한다. `ko/names.json` 소축 라벨 14개(A1 A2 A3 A4 B1 B2 B3 C1 C2 C4 D1 D2 D4 E1)는 모두 끝 글자가 한글이라 `evidenceShown` 정규식에 걸리는 모양이다 | 테스트: 미작성 — 이 batch 산출물이 연기 테스트(smoke) 검사 1건이다. 브라우저 DOM 글이 대상이라 vitest 단위로 옮길 판정이 없다. 같은 결함의 단위 검사는 batch 1 `matchEvidence.test.ts` 가 V1·V2 로 받는다. 실행은 V3 integration 으로 사람 몫이다<br>테스트 이름: smoke check 이름 1개 대조(`궁합 근거를 펼쳐도 축 아이디가 나오지 않는다`) 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 검사 1건 V3 에 대응 (결함 종류는 단위 변환: 코드 값을 화면 이름으로)<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 착수 지점: 790c43e
- 확인한 사실(워커가 다시 파지 않아도 되게 적는다):
  - `match.pairs` 의 `axis` 는 소축 아이디 14종이다(A1 A2 A3 A4 B1 B2 B3 C1 C2 C4 D1 D2 D4 E1). 사전은 `locales/<언어>/names.json` 의 `axes.<아이디>.label` 이고 9개 언어(ko en ja zh-hant zh-hans th vi id ar)가 모두 19건을 갖는다.
  - 근거 문자열이 화면에 닿는 길: `buildMatchProfile` -> `narrateMatch` -> `evidenceOf` -> `renderBasis` -> `MatchCard.tsx` 의 `s.basis`. 개인 결과 카드(`NarrativeCard.tsx`)도 `evidenceOf` 를 쓰지만 `match.pairs` 분기는 궁합만 탄다.
  - smoke 의 궁합 흐름은 `[6] 상대 입력과 궁합 결과`(180~238줄)다. 접힘을 `details.open = true` 로 여는 기존 코드는 `[8]`·`[8-3]`·`[8-7]` 에 있고 `[6]` 에는 아직 없다.
- 검증 명령 요약: batch 1 빠른 확인 `corepack pnpm exec vitest run packages/narrate/src/__tests__/matchEvidence.test.ts`, batch 2 문법 `node --check scripts/smoke.mjs`, 두 batch 공통 마무리 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/main`.
- PR 본문에 적을 것: "smoke 실행은 사람 몫"(V3, 2026-10-09 사용자 결정). 사람이 돌릴 명령은 `corepack pnpm dev` 후 `node scripts/smoke.mjs http://localhost:3000`, 확인할 줄은 "궁합 근거를 펼쳐도 축 아이디가 나오지 않는다".
- 이 task 는 사용자가 읽는 한국어 문구(근거 문자열의 틀)를 새로 쓰지 않는다. 틀은 그대로이고 값만 사전 이름으로 바뀐다.
