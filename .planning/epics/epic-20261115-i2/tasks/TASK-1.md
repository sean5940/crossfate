<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: epic-20261115-i2
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-epic-20261115-i2-001, REQ-epic-20261115-i2-004, REQ-epic-20261115-i2-007, REQ-epic-20261115-i2-008, UX-epic-20261115-i2-01, UX-epic-20261115-i2-02]
tested-by: [TC-epic-20261115-i2-001, TC-epic-20261115-i2-007, TC-epic-20261115-i2-008, TC-epic-20261115-i2-009]
decided-by: [ADR-0040, UXDR-0032, UXDR-0026]
input-docs:
  - .planning/epics/epic-20261115-i2/brief.md
  - .planning/epics/epic-20261115-i2/context/TASK-1.md
  - .planning/epics/epic-20261115-i2/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 근거 보기 끝에 범위 안 판정마다 출처 줄을 붙이고, 구획 본문의 범위 안 판정 문장을 모양 없는 묶음 셋으로 감싼다

## 1. 목적

REQ-epic-20261115-i2-001(근거 보기 출처 표기)과 REQ-epic-20261115-i2-004 의 화면 쪽(바꾸기 전 결과도 출처 표기를 보인다)을 구현한다(ADR-0040 2.7, UXDR-0032, UXDR-0026, UX-epic-20261115-i2-01). 결과 화면 꼴·순서·이벤트는 바꾸지 않는다(REQ-epic-20261115-i2-007·008, UX-epic-20261115-i2-02).

- 연결되는 brief 능력 (Capability): 범위 안 판정마다 따른 문헌 이름과 규칙 요지, 또는 교차운세 자체 해석 문장이 근거 보기에 한국어·영어로 보인다. 시험이 범위 안 판정 문장을 묶음 Key 로 찾는다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 결과 화면에서 「어떤 계산으로 나온 결과인가요」 근거 보기를 펼치면 성격 → 직업 → 재물 순으로 판정마다 출처 줄이 보인다. 이 증분 전에 만든 결과 링크도 같다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 출처 줄 모델: `apps/web/server/result-view/source-notes.ts` 의 `sourceNotesFor` 를 채운다(ADR-0040 2.7·6절. 순수 함수, `IN_SCOPE_SYSTEMS` 인 판정마다 하나, 성격 설명 → 직업(`domain_d`) → 재물(`domain_b`) 구획 순, 구획 안 첫 문장 순, 범위 밖·기둥은 내지 않음). 결과 화면 조립(`apps/web/server/result-view/assemble.ts` 나 페이지)이 근거 보기 본문 모델에 선택 칸 `sourceNotes` 를 더한다.
  - 출처 줄 렌더: `apps/web/components/result-layout/SourceNote.tsx` 를 채운다(바깥 요소 `data-ux-key=source_note`·`data-audit-system`, 안의 `source_judgment`·라벨·`source_title`·`source_gist` 또는 `self_interpretation`). 근거 보기는 `apps/web/app/[locale]/result/[id]/page.tsx` 의 `customSectionBodies.cross_compare` 본문이고(S4a 확인, `context/TASK-0a.md` 5절) 그 본문 끝에 출처 줄을 붙인다. 화면에 근거 보기가 하나라 `showJudgmentName: true` 로 부른다. 라벨·자체 해석 문장은 TASK-0a 가 i18n 문구 파일에 둔 것을 읽는다. 모양은 UX-epic-20261115-i2-01 1-2절과 DESIGN.md 토큰이다(상자·배지·색 구분 없음).
  - 묶음: `apps/web/server/result-view/assemble.ts` 의 `sentenceGroupRuns` 를 채우고 `FoldedSectionModel` 문장 갈래에 선택 칸 `groupRuns` 를 더한다(묶음 없는 구획에는 넣지 않는다). 구획 본문(`apps/web/components/result-layout/ResultBody.tsx` 의 인라인 문장 목록. 6절 `SectionSentences` 로 뽑는다)이 구간을 `<div data-ux-key={fixedJudgmentUxKey(group)} className="contents">` 로 감싼다. 재물·사업 묶음은 `fieldItemOf` 로 고른다. 문장 요소·순서·글·접힘(`hidden`)은 그대로다.
  - 기존 비인수 시험(엔지니어 소유): 근거 보기 본문 모델·성격 설명 구획 모델을 통째로 견주는 시험(`apps/web/server/result-view/__tests__/assemble.test.ts`·`section-groups.test.ts`, `apps/web/components/result-layout/__tests__/ResultBody.test.tsx` 가운데 해당하는 것)은 같은 커밋에서 `toMatchObject` 로 바꾸고 기대값은 바꾸지 않는다(ADR-0040 2.7·2.8). `sourceNotesFor`·`sentenceGroupRuns` 단위 시험을 더한다.
  - 앞 에픽 렌더 스냅숏: 묶음 `div` 와 근거 보기 출처 줄 때문에 결과 화면 렌더 골든(`__golden__/*.html`·글 파일)이 깨지면 N절 「렌더 스냅숏」 대로 한다.
- 명시적 제외 (non-goals): 판정 규칙·문장 데이터·대조표 고치기(TASK-2·TASK-0a), 이벤트 코드(`apps/web/lib/analytics/`)·반응 API·결제 화면, 근거 보기 위치·제목·접힘 꼴, 판정이 바뀌었다는 안내, 범위 밖 판정·기둥·유형 페이지·공유 그림·반응 항목에 출처 표기. 인수 시험 파일(QA 소유).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 결과 화면 순서(`RESULT_BODY_CHILD_ORDER`)·구획 목록·접힘 밖 덩어리 수, 반응 항목 3~4개 고르기(`pickReactionItems`), `trait_feedback`·`result_view`·`checkout_view`·`purchase_button_click`, 유료 열람 스냅숏, `cross_compare` 의 지금 근거 글(`howBody`·출생지 줄·계산 체계 요약).

## 3. 의존성

- 선행 task: TASK-0m(대조표 출처 칸, `IN_SCOPE_SYSTEMS`, Key 함수, 고정 문구, `source-notes.ts`·`SourceNote.tsx` 스텁, 시험 도움 `observeSourceNotes`, 인수 테스트가 epic root 에 있어야 한다).
- 외부 자원·결정: ADR-0040 2.7·2.8·6절, UXDR-0032, UXDR-0026, UX-epic-20261115-i2-01·02(원문은 `context/TASK-1.md`).

## 4. 검증 기준

- [ ] V1: `corepack pnpm test integration_test/acceptance/epic-20261115-i2/source-notes.test.ts` 에서 TC-epic-20261115-i2-001 이 통과한다(범위 안 판정마다 ko·en 출처 줄이 있고, 범위 밖·기둥 출처 줄이 0개이며, 두 브라우저 문맥이 같다).
- [ ] V2: `corepack pnpm test test/acceptance/epic-20261115-i2/trait-feedback.test.tsx test/acceptance/epic-20261115-i2/checkout-view.test.tsx test/acceptance/epic-20261115-i2/purchase-click.test.tsx` 에서 TC-epic-20261115-i2-007·008·009 가 통과한다(`baseline: green` 보존).
- [ ] V3: `corepack pnpm test apps/web/server/result-view apps/web/components/result-layout` 가 통과하고 건너뜀이 0 이다. 그 안에 `sourceNotesFor`(순서·중복 없음·범위 밖 제외)와 `sentenceGroupRuns`(성격 특징 구간·`fieldItemOf` 재물·사업 구간) 단위 시험이 돈다. `git diff --stat epic/epic-20261115-i2 -- packages apps/web/lib/analytics apps/web/test-support/__fixtures__` 출력이 비어 있다(판정·대조표·이벤트·기준을 고치지 않는다).
- [ ] V4: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력에 이 PR 이 바꾼 `.tsx` 파일의 줄이 없다.
- [ ] V5: 앞 에픽 인수 시험(`corepack pnpm test test/acceptance integration_test/acceptance`)을 돌려 이 에픽 밖 실패를 PR 본문에 파일·시험 이름별로 적는다. 렌더 스냅숏(`__golden__/*.html`·`*.txt`)이면 N절 「렌더 스냅숏」 대로 하고, 스냅숏이 아닌 시험 본문 실패면 고치지 않고 목록을 적어 `BLOCK_REASON=needs_test_fix` 로 끝낸다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
- 근거 보기 단위: S4a 가 Source 에서 본 근거 보기는 `cross_compare` 하나다(`page.tsx` `customSectionBodies.cross_compare`, `result-reading.ts` `custom("cross_compare", ui.result.howSummary)`). TASK-0a 확인 기록이 다른 단위를 적었으면 그 기록을 따르고 `sourceNotesFor` 를 그 단위마다 부른다(ADR-0040 2.7).
- 렌더 스냅숏: 묶음 `div`(`contents`)와 접힌 근거 보기 안 출처 줄 때문에 앞 에픽 결과 화면 렌더 골든(`test/acceptance/fortune-calendar/__golden__/*.result.html`, `test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html` 등)이 깨질 수 있다. 그 파일이 Product `pipeline.yaml` 의 `owns.qa.snapshots` glob 에 들면 이 PR 에서 다시 뽑는다(ADR-0054). 들지 않으면 고치지 않고 깨진 파일 목록을 적어 `BLOCK_REASON=needs_test_fix` 로 끝낸다.
- TASK-2 가 이 task 에 기대는 까닭: TC-epic-20261115-i2-004 는 고친 판정의 문장과 출처 줄을 함께 단언해 판정 고치기(TASK-2)와 출처 줄(이 task)이 모두 있어야 green 이다(`plan-qa-07`). 그 TC 는 뒤 task 인 TASK-2 의 `tested-by` 에 두었다.
- 남은 위험: 출처 줄 다섯 Key 를 단 요소가 근거 보기의 `hidden` 본문 안에서도 처음 렌더 HTML 에 담겨야 TC-001 이 찾는다(UXDR-0015). 클라이언트에서만 그리는 꼴로 만들면 TC-001 이 red 다.
