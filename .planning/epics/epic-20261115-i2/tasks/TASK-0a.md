<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: epic-20261115-i2
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: high
decided-by: [ADR-0040, UXDR-0032, UXDR-0026]
input-docs:
  - .planning/epics/epic-20261115-i2/brief.md
  - .planning/epics/epic-20261115-i2/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: ADR-0040 6절 새 심볼을 두고, 대조표 `JUDGMENT_AUDIT` 의 출처 칸을 문헌으로 채워 대조하며(대조 task), 판정 골든과 바꾸기 전 기준 넷을 뽑는다(기준 task)

## 1. 목적

lite 경로(ADR-0028) 진입 웨이브의 첫 task 다. ADR-0040 N절 「S4a 계획에 남기는 것」 의 대조 task 와 기준 task 를 이 task 하나에 차례로 둔다. 진입 웨이브 번호(0a·0b·0c·0d·0p·0q) 밖 task 는 진입 웨이브로 세지 않고, 시험 작성 task(TASK-0d)가 둘의 결과를 모두 읽어야 하기 때문이다. 이 task 는 판정 코드를 바꾸지 않는다.

- 연결되는 brief 능력 (Capability): ADR-0040 2.1(문헌 고르기)·2.2(대조표 칸과 판정 규칙)·2.3(끌어내는 목록)·2.5(골든과 바꾸기 전 기준)·6절 시그니처. REQ-epic-20261115-i2-001~007 의 인터페이스와 데이터.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다(판정·문장·화면 그대로). 개발자와 TASK-0d 는 6절 심볼을 import 해 컴파일할 수 있다. 대조표가 범위 안 판정마다 따른 문헌(또는 자체 해석)과 일치·불일치를 말한다. 시험 머리 단언이 견줄 값(`IN_SCOPE_SYSTEMS`·`TARGET_SYSTEMS`·`FIXED_SYSTEMS`·`DEPENDENT_SYSTEMS`·`TARGET_TRAIT_AXES`·Key 함수 둘)과 바꾸기 전 기준 파일이 실제 값으로 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 경로와 지금 이름은 `context/TASK-0a.md` 5절(S4a 가 본 Source 값)을 먼저 본다.
  - 대조표(실제, ADR-0040 2.1·2.2): `packages/narrate/src/audit/judgment-audit.ts` 의 `LocalizedText`·`AuditSource`·`CodeRuleRef` 타입, `JudgmentAuditRow` 의 `nameEn`·`source`·`codeRule` 칸, `inScopeSystems`·`targetSystems`·`auditRowOf`. 행 파일 `rows-personality.ts`·`rows-wealth.ts`·`rows-business.ts`·`rows-pillars.ts` 의 범위 안 15행에 `nameEn`·`source`·`codeRule` 을 채우고, `source.kind` 가 `literature` 인 행은 그 출처 규칙과 코드 규칙을 견줘 `verdict` 를 `match`·`mismatch` 로, 그 판정 값의 문장마다 `opposite`·`after`·`sourceMeaning` 을 적는다. 기둥 행은 `source: null`·`codeRule: null` 이다. 문헌 고르는 규칙은 `context/TASK-0a.md` 1절(ADR-0040 2.1 사본) 그대로다.
  - 끌어내는 목록(실제, ADR-0040 2.3): `apps/web/server/result-view/fixed-judgments.ts` 의 `IN_SCOPE_SYSTEMS`·`TARGET_SYSTEMS`·`TARGET_TRAIT_AXES`. 손으로 목록을 적지 않고 함수로 끌어낸다. `FIXED_SYSTEMS`·`DEPENDENT_SYSTEMS`·`FIXED_TRAIT_AXES`·`fieldItemOf` 는 1증분 그대로다.
  - Key(실제): `apps/web/components/result-layout/ux-key.ts` 의 `fixedJudgmentUxKey` 를 `'ux.epic_20261115_i2.01.' + element` 로 바꾸고 `SourceNoteElement`·`sourceNoteUxKey`·`AUDIT_SYSTEM_ATTR` 를 더한다.
  - 출처 줄 자리(스텁): `apps/web/server/result-view/source-notes.ts`(`SourceNoteModel` 타입, `sourceNotesFor` 는 빈 배열), `apps/web/components/result-layout/SourceNote.tsx`(`SourceNoteProps`, `SourceNote` 는 `null`). 화면 파일은 바꾸지 않는다(TASK-1).
  - 출처 줄 고정 문구(실제): 라벨(「따른 문헌」·「Source」)과 자체 해석 문장(한국어·영어, UX-epic-20261115-i2-01 3절 글자 그대로)을 결과 화면 고정 문구가 있는 앱 i18n 문구 파일(`apps/web/i18n/epic-20261104-result.json` 으로 추정)에 둔다.
  - 판정 골든(실제, ADR-0040 2.5): `apps/web/test-support/__fixtures__/judgment-golden.json`. 대상 판정마다 판정 값 하나에 케이스 하나 이상과 규칙 경계 앞뒤(`boundary` `below`·`above`) 케이스를 `sourceRule` 로 손으로 셈한다. `handComputation` 에 쓴 문헌 위치를 적는다. 코드를 돌려 기대값을 만들지 않는다. `judgmentValueOf` 가 null 을 내는 입력(그 판정의 문장이 결과에 안 나오는 입력)은 고르지 않는다.
  - 바꾸기 전 기준(실제, ADR-0040 2.5·6절): 스크립트 `apps/web/scripts/dump-judgment-base.ts`(1증분 `dump-judgment-regression.ts` 를 잇는다. 판정 코드 경로 해시 가드를 이 스크립트 안에 둔다)와 그것이 쓰는 `apps/web/test-support/__fixtures__/` 의 `judgment-regression-base.json`(스냅숏마다 `judgments` 칸, `baseCommit` = `JUDGMENT_BASE_COMMIT`, `referenceTime` = R0 `2026-11-17T00:00:00+09:00`)·`sentence-table-base.json`·`judgment-rule-source-base.json`·`legacy-judgment-results.json`(픽스처 L. 행마다 `goldenCaseId`·`system`·`beforeValue`, 고르는 조건 (가)~(다)는 `context/TASK-0a.md` 3절). 시험 도움 `apps/web/test-support/judgment-base.ts`(6절 전부), `judgment-regression.ts`(`RegressionSnapshot.judgments`, `REGRESSION_FIXTURE_INPUTS` 가 `judgment-golden.json` 입력을 모두 담음, 기준 커밋 상수를 `JUDGMENT_BASE_COMMIT` 으로), `legacy-results.ts`(`LEGACY_JUDGMENT_RESULTS_PATH` 를 `apps/web/test-support/__fixtures__/legacy-judgment-results.json` 으로), `source-note-screen.ts`(`observeSourceNotes`·`fixtureShowingSystem`, 실제).
  - 비인수 단위 시험(CIC-0001 에서 돈다): `packages/narrate/src/__tests__/judgment-audit.test.ts` 에 6절 `judgment audit rows are well formed` 의 더한 단언, 새 `source note copy passes korean sentence guard`(한국어 `gist` 와 자체 해석 문장이 ADR-0019 해요체·금지 표현 검사를 지난다). 1증분 엔지니어 시험(`apps/web/test-support/__tests__/adr-0033-exports.test.ts`·`judgment-fixtures.test.ts`)이 바뀐 상수(`LEGACY_JUDGMENT_RESULTS_PATH`·기준 커밋·`fixedJudgmentUxKey` 값)를 단언하면 같은 커밋에서 새 값으로 고친다. 6절 새 심볼 export 표 시험(`adr-0040-exports.test.ts`, 선례 `adr-0033-exports.test.ts`)을 둔다.
  - 확인 기록: `.planning/epics/epic-20261115-i2/impl/TASK-0a.md` 와 PR 본문에 ADR-0040 N절 「대조 task 가 확인해 이 절에 적을 것」 의 답을 한 줄씩 적는다(`context/TASK-0a.md` 4절 목록).
- 명시적 제외 (non-goals): 판정 규칙과 문장 데이터 고치기(TASK-2), 출처 줄 렌더·묶음 렌더·`sentenceGroupRuns` 채우기(TASK-1), 인수 테스트·`axes-keys.json`·1증분 인수 시험 정리(TASK-0d, QA 소유 경로 `test/acceptance/`·`integration_test/acceptance/`), `sentence data equals audit after` 단위 시험(TASK-2). `ultra.config.json`·CI workflow 는 고치지 않는다. 운영 D1 반응 집계로 문헌이나 대상을 고르지 않는다.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 모든 판정 값과 결과 화면 HTML, 1증분 기둥 수정(`computePillars`), `seedLegacyResults(db)` 를 인자 하나로 부르는 기존 시험, ADR-0019 `apps/web/server/results/__fixtures__/selection-base.json`, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: 없다.
- 외부 자원·결정: ADR-0040 2.1~2.3·2.5·6절·N절(사본 `context/TASK-0a.md`). 문헌 공개 원문(ctext.org·위키문헌 등)과 KoreaScience·RISS 원문 공개 논문을 웹에서 직접 읽어야 한다. 워커가 웹 판본을 읽을 수 없으면 대조를 지어내지 않고 `BLOCK_REASON=needs_human` 으로 멈춘다(INDEX N절 열린 점). 책을 새로 사야만 읽을 수 있는 문헌은 고르지 않는다(A-epic-20261115-i2-08).

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 CI 필수 체크에서 빼는 명령이다(lite, `plan-infra-07`). `git diff --stat epic/epic-20261115-i2 -- test/acceptance integration_test/acceptance` 출력이 비어 있다.
- [ ] V2: 판정이 바뀌지 않았다. `git diff --stat epic/epic-20261115-i2 -- packages/engines packages/axes packages/match packages/narrate/src/locales packages/narrate/src/profile.ts apps/web/server/results` 출력이 비어 있고 `corepack pnpm test apps/web/server/results` 가 `selection-base.json` 을 고치지 않고 통과한다. ADR-0040 6절 심볼이 모두 그 경로에서 export 되고(`adr-0040-exports.test.ts`) PR 본문에 심볼마다 상태(실제·스텁)를 한 줄씩 적는다.
- [ ] V3: `corepack pnpm test packages/narrate/src/__tests__/judgment-audit.test.ts apps/web/test-support/__tests__` 가 통과하고 건너뜀이 0 이다. 그 시험은 (가) 범위 안 15행(1증분 16행에서 기둥을 뺀 것. 다르면 그 수와 까닭을 확인 기록에 적는다)은 `source`·`codeRule` 이 null 이 아니고 기둥 행은 null, (나) `source.kind` 가 `none` 이면 `verdict` 가 `unverifiable` 이고 그 역도 맞음, (다) `literature` 면 `title`·`locator`·`gist` 의 ko·en 과 `edition` 이 비지 않고 `title.ko` 가 『』 를 담음, `nameEn` 이 비지 않음, (라) `TARGET_TRAIT_AXES` 가 `TRAIT_AXES` 의 부분집합이고 `E2`·`E3` 가 없으며 `TARGET_SYSTEMS` 성격 행의 축을 `TRAIT_AXES` 순서로 늘어놓은 것과 같음, (마) `match` 행에 `opposite` 문장이 0개, (바) 대상 판정마다 `judgment-golden.json` 이 값마다 케이스 하나 이상·`boundary` `below`·`above` 각 하나 이상·`handComputation` 비지 않음, (사) 한국어 `gist`·자체 해석 문장이 해요체·금지 표현 검사를 지남을 단언한다.
- [ ] V4: 바꾸기 전 기준이 epic root 판정 코드에서 나왔다. `JUDGMENT_BASE_COMMIT` 은 epic root 커밋 `80fa6060`(이 에픽 브랜치가 main 에서 갈라진 커밋)의 40자 sha 다(`git log --oneline -1 80fa6060` 으로 확인하고 확인 기록에 적는다). `node apps/web/scripts/dump-judgment-base.ts --out-dir apps/web/test-support/__fixtures__ --base-commit <그 sha>` 를 두 번 돌려(두 번째는 임시 디렉터리) 출력이 같다. 판정 코드 경로를 한 줄 바꾼 작업 사본에서 같은 명령이 종료 코드 1 로 멈춘다(확인 뒤 되돌린다). 네 파일의 `baseCommit`·`referenceTime`(`2026-11-17T00:00:00+09:00`)이 맞고, L 이 비어 있지 않으며 `context/TASK-0a.md` 3절 고르는 조건 (가)~(다)를 채운다. PR 본문에 행마다 L 케이스 id·`system`·`beforeValue`·`expectedValue` 를 한 줄씩 적는다.
- [ ] V5: 확인 기록(`impl/TASK-0a.md`·PR 본문)에 대조표 요약(범위 안 행 수, 문헌을 정한 행 수와 쓴 문헌 목록(서명·판본), `none` 행 수와 이유, `match`·`mismatch` 수, `TARGET_SYSTEMS`·`FIXED_SYSTEMS`·`DEPENDENT_SYSTEMS`·`TARGET_TRAIT_AXES` 값, 고칠 문장 수 ko·en)과 `context/TASK-0a.md` 4절 확인 항목의 답이 한 줄씩 있다. 아래 가운데 하나라도 맞으면 대조표와 기준을 커밋한 채 멈추고 사유에 그 항목을 적는다: (1) `match` 행에 뜻이 반대인 문장이 있음 → `BLOCK_REASON=spec_gap`(ADR-0040 N절 상류 확인 요청, `[S2]`), (2) 궁합·올해·이번 주·재물·사업 밖 분야·E2·E3 판정의 `inputsFrom` 에 고친 판정이 듦 → `BLOCK_REASON=spec_gap`(PRD N절 CR), (3) `TARGET_TRAIT_AXES` 가 비거나 L 후보 가운데 결과를 만든 브라우저의 반응 항목에 `TARGET_TRAIT_AXES` 축 항목이 든 케이스가 없음 → `BLOCK_REASON=needs_human`(ADR-0040 N절 「대상 판정 0개」, 허브에 알림).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`
- 대조 task 와 기준 task 를 한 task 로 둔 까닭: 진입 웨이브로 세는 번호는 0a·0b·0c·0d·0p·0q 이고 0c 는 CI 골격 자리, 0d 는 시험 작성 자리다. 테스트 계획 N절은 `baseline: green` 인 TC-005~009 가 작성 시점에 대조표 값과 바꾸기 전 기준을 읽어야 선다고 적었다. 그래서 둘 다 TASK-0d 앞에 있어야 한다. 대조표 커밋 → 골든 커밋 → 기준 덤프 커밋 순서로 batch 를 나눈다. 대조표(`packages/narrate/src/audit/`)는 판정 코드 경로 해시에서 빠져 같은 PR 안에서 기준을 뽑아도 가드가 선다(ADR-0040 2.5).
- 픽스처 L 을 엔지니어 경로에 두는 까닭: ADR-0040 6절 `dump-judgment-base` 가 `--out-dir apps/web/test-support/__fixtures__` 에 L 을 쓴다. 1증분 L(`test/acceptance/epic-20261115/__golden__/legacy-judgment-results.json`)은 QA 경로라 이 task 가 쓰지 못한다. 상수를 새 경로로 옮기면 1증분 인수 시험(QA 소유, 비필수 CIC-0002)이 옛 경로를 단언하는 곳에서 깨질 수 있다. 그 정리는 TASK-0d 몫이고 CIC-0001 은 영향이 없다.
- 1증분 시험 도움 `judgmentValueOf` 는 판정이 아니라 문장의 출처를 읽는다(1증분 `impl/TASK-0a.md` 남은 위험). 소축 문장은 영역 평균과 반대 방향이거나 상한에 밀리면 안 나와 null 이다. 골든 입력은 그 판정의 문장이 나오는 입력에서 고른다.
- 근거 보기 단위(S4a 가 Source 에서 본 것, `context/TASK-0a.md` 5절): 결과 화면의 근거 보기는 접힌 구획 `cross_compare`(「어떤 계산으로 나온 결과인가요」) 하나다(화면에 하나). 확인 기록에 그대로인지 적는다.
- 남은 위험: 문헌 15행 대조·골든 손셈·기준 덤프·시험 도움 모듈을 한 워커 세션(3600초)에 다 못 끝낼 수 있다. 못 끝내면 batch 단위로 끊어 `needs_human` 으로 보고한다. 대조표의 해석 정확성은 시험이 보지 못한다. PR 의 S4b 검토가 행마다 `edition` 주소의 `locator` 쪽을 열어 본다(ADR-0040 2.2).
