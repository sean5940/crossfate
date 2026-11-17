<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: dropped
epic-key: epic-20261115
task-id: TASK-2
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-epic-20261115-002, REQ-epic-20261115-003, REQ-epic-20261115-004, REQ-epic-20261115-005, REQ-epic-20261115-006, REQ-epic-20261115-007, REQ-epic-20261115-008, UX-epic-20261115-01, UX-epic-20261115-02]
tested-by: [TC-epic-20261115-002, TC-epic-20261115-003, TC-epic-20261115-004, TC-epic-20261115-005, TC-epic-20261115-006, TC-epic-20261115-007, TC-epic-20261115-008, TC-epic-20261115-009]
decided-by: [ADR-0033, UXDR-0026]
input-docs:
  - .planning/epics/epic-20261115/brief.md
  - .planning/epics/epic-20261115/context/TASK-2.md
  - .planning/epics/epic-20261115/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 대조표의 `mismatch` 판정만 출처 규칙으로 고치고 뜻이 반대인 문장을 `after` 로 바꿔 쓰며, 결과 화면 구획 본문에 모양 없는 묶음 셋을 단다

## 1. 목적

REQ-epic-20261115-002·003(판정·문장 고치기), 004(결과 화면), 005·006(구조와 고치지 않은 판정 지키기), 007·008(이벤트 그대로)을 구현한다(ADR-0033 2.5~2.9, UXDR-0026, UX-epic-20261115-01). 무엇을 고칠지는 TASK-0a 가 커밋한 `JUDGMENT_AUDIT` 한 곳에서 읽는다.

- 연결되는 brief 능력 (Capability): 성격·재물·사업 판정이 근거 보기 출처 규칙과 같은 값을 내고 그 값과 뜻이 반대인 문장이 어느 언어 판에도 없다. 결과 화면은 꼴을 바꾸지 않고 고친 판정의 문장을 지금 자리에 보인다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 이 증분 전에 만든 결과 링크를 다시 열어도 고친 판정의 성격 특징 문장·재물·사업 문장을 본다. 결과를 만든 브라우저에서는 그 특징 문장 앞 3~4개에 맞다·아니다로 답한다(이벤트 정의는 그대로).

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 판정 함수: 대조표 `mismatch` 행(`FIXED_SYSTEMS` 에서 `'pillars'` 를 뺀 것)의 판정 함수만 그 행의 `sourceRule` 대로 고친다. 자리는 행의 `codeRuleBefore`(파일:줄)가 가리킨다(`packages/axes/src/*`·`packages/narrate/src/*`, 십신 집계면 `packages/engines/src/saju/tenGods.ts` 로 추정). 기둥 계산 파일(`solarTerms.ts`·`pillars.ts`·`saju/ganzhi.ts`·`saju/index.ts`)은 TASK-1 몫이라 고치지 않는다. 고칠 판정 규칙이 그 파일 안에 있으면 멈추고(`BLOCK_REASON=spec_gap`) 사유에 그 행을 적는다. `match`·`unverifiable` 행과 범위 밖 판정은 고치지 않는다.
  - 문장 데이터: `packages/narrate`(`domainCopy.ts`·`copy/`·`locales/*`)와 앱 `i18n` 의 문장 표에서 `oppositeSentences(JUDGMENT_AUDIT)` 의 `before` 를 `after` 로 바꾼다. 한국어·영어를 함께 고치고 빼지 않는다. 근거 보기 글은 행의 `evidence` 의 `after` 로 바꾼다. 유형 페이지 문구(`apps/web/content/type-pages/type-pages.ko.ts` 등)가 같은 `before` 글을 쓰면 그 글만 `after` 로 따라 바꾼다(주소·제목·설명 메타 그대로).
  - 결과 화면 묶음(ADR-0033 2.6·6절): `apps/web/server/result-view/assemble.ts` 의 `sentenceGroupRuns` 를 채우고 `FoldedSectionModel` 문장 갈래에 선택 칸 `groupRuns` 를 더한다(묶음 없는 구획에는 넣지 않는다). 구획 본문 컴포넌트(`impl/TASK-0a.md` 기록의 이름, 6절 `SectionSentences`)가 구간을 `<div data-ux-key={fixedJudgmentUxKey(group)} className="contents">` 로 감싼다. 문장 요소·순서·글·접힘(`hidden`)은 그대로다.
  - 기존 비인수 시험(엔지니어 소유, `apps/web/**/__tests__/`·`packages/*/src/__tests__/`): 성격 설명 구획 모델을 통째로 견주는 시험(`apps/web/server/result-view/__tests__/assemble.test.ts`·`section-groups.test.ts`, `apps/web/components/result-layout/__tests__/ResultBody.test.tsx` 가운데 해당하는 것)은 `toMatchObject` 로 바꾸고 기대값은 바꾸지 않는다(ADR-0033 2.9). 판정이 바뀌어 기대 문장·유형이 달라진 단언은 대조표 차이에서 나온 것만 다시 뽑는다.
  - 단위 시험 하나를 더한다: `packages/narrate/src/__tests__/judgment-audit-sentences.test.ts`(6절 `sentence data equals audit after`: 대조표 `values` 의 `after` 가 `sentencesForValue` 와 같다).
  - ADR-0019 문장 고르기 골든 `apps/web/server/results/__fixtures__/selection-base.json` 을 이 PR 에서 다시 뽑는다(`node apps/web/scripts/ops/dump-selection.ts --out apps/web/server/results/__fixtures__/selection-base.json`). 다시 뽑은 차이가 대조표의 고친 판정·`DEPENDENT_SYSTEMS`·고친 문장(`before`→`after`) 밖에 없는지 PR 본문에 적는다.
- 명시적 제외 (non-goals): 대조표 `packages/narrate/src/audit/judgment-audit.ts` 고치기(틀렸다고 보이면 고치지 않고 멈춘다), 기둥·절기(TASK-1), 이벤트 코드(`apps/web/lib/analytics/`)와 반응 API·결제 화면, 말투·길이 다듬기, 판정이 바뀌었다는 안내. 인수 시험 파일(QA 소유).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 결과 화면 순서·구획 목록·반응 항목 3~4개 고르기(`pickReactionItems`), 궁합 6축·올해·이번 주 운세·재물·사업 밖 분야 항목·E2·E3, `SUB_AXIS_IDS`·`TYPE_KEYS`·`ITEM_KEY_PATTERN`, `trait_feedback`·`result_view`·`checkout_view`·`purchase_button_click`, 유료 열람 스냅숏.

## 3. 의존성

- 선행 task: TASK-0m(대조표·고친 판정 목록·judgment-golden·회귀 기준·`fixedJudgmentUxKey`·시험 도움 모듈·인수 테스트가 epic root 에 있어야 한다).
- 외부 자원·결정: ADR-0033 2.5~2.9, UXDR-0026, UX-epic-20261115-01(원문은 `context/TASK-2.md`, 화면 사본은 `brief.md` 4.1·4.3절).

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/epic-20261115/judgments.test.ts` 에서 TC-epic-20261115-002·003 이 통과한다(고친 판정이 judgment-golden 과 같고, 반대 문장이 문장 데이터와 저장소 문구 파일에 0개이며, `unverifiable` 행은 바꾸기 전 값이다).
- [ ] V2: `corepack pnpm test integration_test/acceptance/epic-20261115/result-screen.test.ts test/acceptance/epic-20261115/events.test.tsx` 에서 TC-epic-20261115-004·007·008·009 가 통과한다.
- [ ] V3: `corepack pnpm test test/acceptance/epic-20261115/regression.test.ts integration_test/acceptance/epic-20261115/structure.test.ts` 에서 TC-epic-20261115-005·006 이 통과한다. 하나라도 유형이 표본에서 빠지거나(TC-005) 궁합·올해·이번 주·다른 분야·E2·E3 가 바뀌면(TC-006) 기대값을 고치지 않고 `BLOCK_REASON=spec_gap` 으로 멈춘다(ADR-0033 2.7, CR).
- [ ] V4: `corepack pnpm test packages/narrate apps/web/server/result-view apps/web/components/result-layout apps/web/server/results` 가 통과하고 건너뜀이 0 이다. 그 안의 `sentence data equals audit after` 가 돈다. `git diff --stat epic/epic-20261115 -- packages/narrate/src/audit apps/web/lib/analytics packages/engines/src/solarTerms.ts packages/engines/src/pillars.ts packages/engines/src/solar-term-table.generated.ts packages/engines/src/saju/ganzhi.ts packages/engines/src/saju/index.ts` 출력이 비어 있다(대조표·이벤트·기둥 계산은 고치지 않는다).
- [ ] V5: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력에 이 PR 이 바꾼 `.tsx` 파일의 줄이 없다.
- [ ] V6: 앞 에픽 인수 시험(`corepack pnpm test test/acceptance integration_test/acceptance`)을 돌려 이 에픽 밖 실패를 PR 본문에 파일·시험 이름별로 적는다. 렌더 스냅숏(`__golden__/*.html`·`*.txt`)이면 아래 N절 「렌더 스냅숏」 대로 하고, 스냅숏이 아닌 시험 본문 실패면 고치지 않고 목록을 적어 `BLOCK_REASON=needs_test_fix` 로 끝낸다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`
- 이 task 하나에 판정 고치기와 화면 묶음을 함께 둔 까닭: TC-004 는 고친 판정의 문장이 묶음 안에 보여야 green 이라 두 일이 나뉘면 한 task 로 green 이 되지 않는다(`plan-qa-07`). lite 구현 task 는 1~2개다.
- 렌더 스냅숏: 묶음 `div` 와 바뀐 문장 때문에 앞 에픽 결과 화면 렌더 골든(`test/acceptance/fortune-calendar/__golden__/*.result.html`, `test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html`, 유형 페이지 본문 골든 `test/acceptance/seo-geo-aeo/__golden__/body-text/**` 등)이 깨질 수 있다. 그 파일이 Product `pipeline.yaml` 의 `owns.qa.snapshots` glob 에 들면 이 PR 에서 `-u` 로 다시 뽑는다(ADR-0054). 들지 않으면 고치지 않고 깨진 파일 목록을 적어 `BLOCK_REASON=needs_test_fix` 로 끝낸다.
- TASK-1 과 나란히 돈다. 둘 다 `selection-base.json` 을 다시 뽑을 수 있다. 늦게 머지되는 쪽이 epic root 를 받아 다시 뽑는다.
- 남은 위험: `mismatch` 행이 많으면 한 워커 세션(3600초)에 끝나지 않을 수 있다. 그때 needs_human 으로 멈추고 사람이 판정 고치기와 화면 묶음을 나누는 재계획을 정한다.

### blocked 사유 (2026-11-16)

멈춘 이유: 워커가 task 명세의 빈 곳 때문에 멈췄다 (`spec_gap`)
재개 조건: task 명세를 보강한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=spec_gap · 워커가 적은 이유: 대조표 16행이 모두 unverifiable(고칠 mismatch 판정 0건)이라 판정 고치기 범위가 비었다. 그래서 task V1·V2(TC-002·003·004·007)가 머리 단언에서 실패하고, 대조표를 고치는 일은 task 범위 밖이다. · 세션 2d035a7b-c140-48d4-a317-86a0de71f1c3 · 기록: ultra_run_one (2026-11-16)

### 시간 상자로 뺌 (2026-11-17)

사유: timebox. 증분 기한 2026-11-15T22:47:56+09:00 에 이 task 가 끝나지 않아 하네스가 계획에서 뺐다(dropped)
다음 증분으로 미룬 AC: AC-epic-20261115-002, AC-epic-20261115-003, AC-epic-20261115-004, AC-epic-20261115-005, AC-epic-20261115-006, AC-epic-20261115-007, AC-epic-20261115-008
