<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: done
epic-key: epic-20261115
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: high
decided-by: [ADR-0033, UXDR-0026]
input-docs:
  - .planning/epics/epic-20261115/brief.md
  - .planning/epics/epic-20261115/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261115-TASK-0a-70251fb3d6df
---

# TASK-0a: ADR-0033 6절 새 심볼을 스텁으로 두고, 대조표 `JUDGMENT_AUDIT` 와 그 표에서 끌어내는 목록·판정 골든·회귀 기준·시험 도움 모듈을 실제로 채운다(대조 task)

## 1. 목적

lite 경로(ADR-0028) 진입 웨이브의 첫 task 이자 ADR-0033 이 말하는 「대조 task」 다. 이 저장소는 인수 시험 경로(`test/acceptance/`·`integration_test/acceptance/`)가 QA 소유라 인수 테스트는 이 task 가 아니라 TASK-0d(QA)가 쓴다. 이 task 는 스텁과, 여러 task 의 TC 가 함께 읽는 값(대조표·고친 판정 목록·골든·회귀 기준·시험 도움 모듈)을 둔다.

- 연결되는 brief 능력 (Capability): ADR-0033 2.2(자시 규칙 이름)·2.4(대조표)·2.7(회귀 기준)·2.8(고친 판정 축 목록)·6절 시그니처. REQ-epic-20261115-001~008 의 인터페이스.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다(판정·문장·화면 그대로). 개발자와 TASK-0d 는 6절 심볼을 import 해 컴파일할 수 있고, 대조표가 고칠 판정(`mismatch` 행)과 고친 문장(`opposite`→`after`)을 출처와 함께 말하며, 시험 머리 단언이 견줄 값(`FIXED_SYSTEMS`·`DEPENDENT_SYSTEMS`·`FIXED_TRAIT_AXES`·`fixedJudgmentUxKey`)이 실제 값으로 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 대조표(실제로 채운다, ADR-0033 2.4): `packages/narrate/src/audit/judgment-audit.ts` 의 타입·`JUDGMENT_AUDIT`·`fixedSystems`·`dependentSystems`·`oppositeSentences`. 행은 기둥 행 하나(`system: 'pillars'`), 성격 설명 특징 문장을 내는 판정 전부(E2·E3 뺌), 재물·사업 문장을 내는 판정 전부다. 칸 채우는 규칙은 `context/TASK-0a.md` 1절. 출처 글은 근거 보기가 가리키는 출처만 쓴다(`packages/narrate/src/locales/*/basis.json`·`packages/narrate/src/evidence.ts`·`packages/axes/src/basis.ts` 가 근거 보기 글의 자리다).
  - 대조표에서 끌어내는 값(실제): `apps/web/server/result-view/fixed-judgments.ts` 의 `FIXED_SYSTEMS`·`DEPENDENT_SYSTEMS`·`FIXED_TRAIT_AXES`·`FieldItemId`·`fieldItemOf`. 손으로 목록을 적지 않고 함수로 끌어낸다.
  - 자시 규칙(실제): `packages/engines/src/pillars.ts` 의 `ZiHourRule`·`ZI_HOUR_RULE`(지금 엔진 동작의 이름. `packages/engines/src/saju/ganzhi.ts` 의 `dayPillar` 는 시각을 받지 않는다). 같은 파일의 `SajuPillars`·`PillarBasis` 타입과 `computePillars`·`pillarBasisOf` 는 스텁(빈 문자열·`null`·`'computed'`)이다. 엔진의 지금 기둥 계산(`computeSajuBirth`)은 바꾸지 않는다.
  - 절기 표 자리(스텁): `packages/engines/src/solar-term-table.generated.ts`(`entries: []`, `missingYears: []`, `fromYear`·`toYear` 는 같은 값 하나), `packages/engines/src/solarTerms.ts` 에 `SolarTermBasis`·`jieEntry`·`solarTermDriftMinutes` 스텁(`jieEntry` 는 지금 계산 시각과 `'computed'`, drift 는 `null`). 기존 export 는 바꾸지 않는다.
  - 스크립트 둘(실제): `apps/web/scripts/fetch-kasi-solar-terms.ts`(6절 CLI·종료 코드. 이 task 에서는 돌리지 않는다. 키는 환경 변수로만 받고 출력하지 않는다), `apps/web/scripts/dump-judgment-regression.ts`.
  - 화면 자리(스텁·실제 섞임): `apps/web/server/result-view/assemble.ts` 의 `FixedJudgmentGroup`·`SentenceGroupRun` 타입과 `sentenceGroupRuns` 스텁(빈 배열). `FoldedSectionModel` 에는 아직 칸을 넣지 않는다. `apps/web/components/result-layout/ux-key.ts` 의 `fixedJudgmentUxKey` 는 실제 값(`'ux.epic_20261115.01.' + element`)이다.
  - 시험 도움 모듈(`apps/web/test-support/`, 엔지니어 소유. 운영 코드가 import 하지 않는다):
    - 실제: `judgment-golden.ts`(`JUDGMENT_GOLDEN_PATH`·`readJudgmentGolden`·`judgmentValueOf`·`sentencesForValue`·`unverifiableBaseline`), `opposite-sentence-scan.ts`(`findOppositeSentences`), `judgment-regression.ts`(전부), `fixed-judgment-screen.ts`(`observeFixedJudgmentScreen`. 묶음 Key 로 찾고 묶음이 없으면 빈 배열), `legacy-results.ts`(`seedLegacyResults` 의 선택 인자 `path`, `LEGACY_JUDGMENT_RESULTS_PATH` 상수 = `'test/acceptance/epic-20261115/__golden__/legacy-judgment-results.json'`. 파일은 TASK-0d 가 쓴다), `pillar-golden.ts` 의 `PILLAR_GOLDEN_PATH`·`readPillarGolden`.
    - 스텁: `pillar-golden.ts` 의 `pillarsSeenByJudgments`(빈 기둥 둘. TASK-1 이 채운다).
    - 데이터: `apps/web/test-support/__fixtures__/judgment-golden.json`(대조표 출처 규칙으로 손으로 계산), `__fixtures__/pillar-golden.json`(빈 배열 `[]`. TASK-1 이 채운다), `__fixtures__/judgment-regression-base.json`(이 task 의 판에서 `dump-judgment-regression` 으로 뽑는다. 판정 코드를 바꾸기 전이라 epic root 판과 같다).
  - 비인수 단위 시험(CIC-0001 에서 돈다): `packages/narrate/src/__tests__/judgment-audit.test.ts`(6절 `judgment audit rows are well formed`), `packages/engines/src/__tests__/zi-hour-rule.test.ts`(6절 `zi hour rule matches engine behavior`), `apps/web/test-support/__tests__/judgment-fixtures.test.ts`(회귀 픽스처 입력의 성격 설명 특징 문장 출처 `system` 이 모두 대조표 행에 있는지, `FIXED_TRAIT_AXES` 꼴, judgment-golden·회귀 기준의 꼴, `diffOutsideFixed` 가 바꾼 사본에서 빈 목록이 아님. 패키지가 앱을 import 하지 않게 앱 쪽에 둔다).
  - 확인 기록: `.planning/epics/epic-20261115/impl/TASK-0a.md` 와 PR 본문에 ADR-0033 N절 「대조 task 가 확인해 이 절에 적을 것」 목록의 답(이 task 몫인 것. 절기 쪽은 TASK-1).
- 명시적 제외 (non-goals): 판정 규칙과 문장 데이터 고치기(TASK-2), 절기 표 채우기·`computePillars`·기둥 골든(TASK-1), 결과 화면 묶음 렌더(TASK-2), 인수 테스트·`axes-keys.json`·바꾸기 전 결과 덤프 파일(TASK-0d, QA 소유 경로), `6절 sentence data equals audit after`·`solar term table is well formed` 단위 시험(그 값을 바꾸는 TASK-2·TASK-1 이 둔다). `ultra.config.json`·CI workflow 는 고치지 않는다.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 모든 판정 값과 결과 화면 HTML, `computeSajuBirth` 의 기둥, 기존 `solarTerms.ts` export, `seedLegacyResults(db)` 를 인자 하나로 부르는 기존 시험, CIC-0001 다섯 명령, ADR-0019 `selection-base.json`.

## 3. 의존성

- 선행 task: 없다.
- 외부 자원·결정: ADR-0033 2.4·2.7·2.8·6절과 N절 「대조 task 가 확인해 이 절에 적을 것」·「상류 확인 요청」. 원문은 `context/TASK-0a.md`. 운영자가 허브를 거쳐 짚은 구체 문장이 오면 그 문장을 낸 판정 행을 먼저 채운다.

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 CI 필수 체크에서 빼는 명령이다(lite, `plan-infra-07`). `git diff --stat epic/epic-20261115 -- test/acceptance integration_test/acceptance` 출력이 비어 있다.
- [ ] V2: ADR-0033 6절 심볼이 모두 그 경로에서 export 되고 `corepack pnpm typecheck` 가 green 이다. PR 본문에 심볼마다 상태(실제·스텁)를 한 줄씩 적는다. 판정이 바뀌지 않았다: `corepack pnpm test apps/web/server/results` 의 ADR-0019 문장 고르기 골든 시험이 `apps/web/server/results/__fixtures__/selection-base.json` 을 고치지 않고 통과한다(`git diff --stat epic/epic-20261115 -- apps/web/server/results/__fixtures__` 가 비어 있다).
- [ ] V3: `corepack pnpm test packages/narrate/src/__tests__/judgment-audit.test.ts packages/engines/src/__tests__/zi-hour-rule.test.ts apps/web/test-support/__tests__/judgment-fixtures.test.ts` 가 통과하고 건너뜀이 0 이다. 그 시험은 (가) `system` 중복 없음, 기둥 행이 정확히 하나, `mismatch` 행의 `sourceRef`·`sourceRule` 이 비지 않음, `opposite` 문장은 `after !== before`, `FIXED_TRAIT_AXES` 가 `TRAIT_AXES` 의 부분집합이고 `E2`·`E3` 가 없음, (나) `REGRESSION_FIXTURE_INPUTS` 마다 `buildResultReading` 의 성격 설명 특징 문장 출처 `system` 이 모두 대조표 성격 행에 있음, (다) 23:30 출생의 일주가 `ZI_HOUR_RULE` 정의대로임, (라) judgment-golden 의 `match`·`mismatch` 행마다 값마다 케이스 하나 이상, `boundary` `below`·`above` 각각 하나 이상, `handComputation` 비지 않음, (마) 회귀 기준 파일의 `baseCommit`·`referenceTime` 이 있고 픽스처가 성별·출생 시각 있음·없음 네 조합을 담으며 judgment-golden 입력을 모두 담고 `REGRESSION_PAIRS` 가 셋 이상임, (바) 기준 스냅숏 하나의 `yearFortune` 만 바꾼 사본에 `diffOutsideFixed` 가 빈 목록이 아님을 단언한다.
- [ ] V4: judgment-golden 입력은 TASK-1 의 기둥 수리에 흔들리지 않는다. 입력마다 출생일이 지금 엔진의 12 절 절입일(`termJdn`) 앞뒤 하루 안에 들지 않는다(V3 의 (라) 시험에 함께 단언). 대조표 `mismatch` 행마다 judgment-golden 케이스 가운데 이 판(바꾸기 전)의 `judgmentValueOf` 가 `expectedValue` 와 다른 것이 하나 이상이다. PR 본문에 행마다 그 케이스 id 와 두 값을 한 줄씩 적는다.
- [ ] V5: `impl/TASK-0a.md` 와 PR 본문에 대조표 요약(행 수, `mismatch`·`match`·`unverifiable` 수, `FIXED_SYSTEMS`, `DEPENDENT_SYSTEMS`, `FIXED_TRAIT_AXES`, 고친 문장 수 ko·en, `ZI_HOUR_RULE` 값과 근거 줄, 근거 보기가 자시를 적는지)과 ADR-0033 N절 확인 항목 가운데 이 task 몫(성격 특징 문장 `system` 목록과 판정 단위, 재물·사업 `system` 과 구획 id, 근거 보기 출처 목록, 궁합·올해·이번 주·다른 분야·E2·E3 의 `inputsFrom` 에 고친 판정이 드는지, 구획 본문 컴포넌트 이름, 성격 설명 구획 모델을 통째로 견주는 기존 시험 파일, 유형 페이지 문구가 고친 문장을 쓰는지, 출생 입력 폼의 해 범위와 출생 시각 단위)의 답이 한 줄씩 있다. 아래 가운데 하나라도 맞으면 대조표를 커밋한 채 `BLOCK_REASON=spec_gap` 으로 멈추고 사유에 그 항목과 ADR-0033 N절 상류 확인 요청 번호를 적는다: 성격·재물·사업 행에 `mismatch` 가 0, `FIXED_TRAIT_AXES` 가 빔, 궁합·올해·이번 주·재물·사업 밖 분야·E2·E3 판정의 `inputsFrom` 에 고친 판정이 듦.

## N. Notes

- stack_references: `~/.ai-config/references/infra/kr-public-data-api.md`(KASI 특일 정보 API. 스크립트를 쓸 때 읽는다), `~/.ai-config/stacks/nextjs/ui-guidelines.md`
- ADR-0033 N절 「S4a 계획에 남기는 것」 은 대조 task 를 TASK-0a 와 함께나 바로 뒤에 두라고 했다. 진입 웨이브 번호(0a·0b·0c·0d·0p·0q) 밖 task 는 진입 웨이브로 세지 않으므로 TASK-0a 에 합쳤다.
- 이 task 가 하지 않는 ADR N절 확인: 절기 표 범위·KASI 응답 칸·`missingYears`·`solarTermDriftMinutes` 최대값·기둥 계산 자리 전부는 TASK-1 이 적는다.
- 회귀 기준을 이 task 가 뽑는 까닭: 테스트 계획은 시험 작성 task 가 뽑는다고 적었지만 ADR-0033 6절 경로(`apps/web/test-support/__fixtures__/`)가 엔지니어 소유라 QA task 가 쓰지 못한다. 이 task 는 판정 코드를 바꾸지 않으므로 이 판이 epic root 가 갈라진 main 커밋(`bf5ee444`)의 판정과 같다. `baseCommit` 에는 그 커밋을 적는다.
- `FIXED_SYSTEMS`·`DEPENDENT_SYSTEMS`·`FIXED_TRAIT_AXES` 와 끌어내는 함수를 스텁이 아니라 실제로 두는 까닭: 테스트 계획 N절이 `baseline: green` 인 TC-006·007 이 작성 시점에 이 값을 읽어야 선다고 적었다.
- 남은 위험: 대조표 행이 많고 출처 글을 옮겨 적는 일이라 한 워커 세션(3600초)에 끝나지 않을 수 있다. 끝나지 않으면 needs_human 으로 멈추고 사람이 대조표만 떼는 재계획을 정한다(lite 묶음 상한 다섯 안에서 한 자리가 남는다).

### blocked 사유 (2026-11-15)

멈춘 이유: 워커가 task 명세의 빈 곳 때문에 멈췄다 (`spec_gap`)
재개 조건: task 명세를 보강한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=spec_gap · 워커가 적은 이유: 근거 보기가 규칙 출처를 적지 않아 모든 행이 unverifiable(mismatch 0, FIXED_TRAIT_AXES 빈 목록)이고 SentenceSource.system 이 판정을 가리키지 않아 6절 행 열쇠를 정할 수 없음 — ADR-0033 N절 상류 확인 요청 넷째·첫째 · 세션 2169f4ee-0d7c-4457-bf03-75d4883246ef · 기록: ultra_run_one (2026-11-15)

### blocked 사유 (2026-11-15)

멈춘 이유: PR 이 이 task 역할의 소유 범위 밖이나 다른 역할 소유 경로를 바꿨다(또는 세션이 메인 체크아웃·상태를 바꿨다) (`scope_violation`)
재개 조건: 범위 밖 변경을 PR 에서 빼거나 소유 역할의 task 로 옮긴 뒤 todo 로 되돌린다
근거: PR #616 · head 3a8f1e2 · scope: {"foreign": [{"evidence": "harness_write:hw-20261115221924-29225-62ba1962", "kind": "cross_epic", "path": "decisions/adr/0036-age-gate-switch.md", "repo": "product"}, {"evidence": "harness_write:hw-20261115221924-29225-62ba1962", "kind": "cross_epic", "path": "epics/age-limit-off/analytics-spec.md", "repo": "product"}, {"evidence": "harness_write:hw-20261115221924-29225-62ba1962", "kind": "cross_e… · 검증: sdlc_task_verify (2026-11-15)

### 검토 지적 재작업 (2026-11-15)

무슨 일: 독립 검토의 차단 finding 이 반증에서 살아남았다. 막지 않고 task 를 todo 로 되돌렸다(재작업 1/2회째)
다음: 이 task 를 집은 워커가 열린 PR #616 가지를 이어 받아 아래 지적을 고친 커밋을 push 한다. 지적이 구현 문서·PR 본문의 기록과 실제가 어긋난다는 것이면 기록을 사실대로 고친다. 지적이 틀렸다고 판단하면 코드를 바꾸지 말고 구현 문서 6절에 반박 근거(파일·줄·명령 출력)를 적은 커밋을 push 한다
근거: PR #616 · head 3a8f1e2 · 검증: sdlc_task_verify (2026-11-15)
