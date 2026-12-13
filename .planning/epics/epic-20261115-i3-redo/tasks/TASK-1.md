<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-13
last-reviewed: 2026-12-13
status: todo
epic-key: epic-20261115-i3-redo
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-epic-20261115-i3-redo-001, REQ-epic-20261115-i3-redo-002, REQ-epic-20261115-i3-redo-003, REQ-epic-20261115-i3-redo-004, REQ-epic-20261115-i3-redo-005, REQ-epic-20261115-i3-redo-006, REQ-epic-20261115-i3-redo-007, REQ-epic-20261115-i3-redo-008, UX-epic-20261115-i3-redo-01, UX-epic-20261115-i3-redo-02]
tested-by: [TC-epic-20261115-i3-redo-001, TC-epic-20261115-i3-redo-002, TC-epic-20261115-i3-redo-003, TC-epic-20261115-i3-redo-004, TC-epic-20261115-i3-redo-005, TC-epic-20261115-i3-redo-006, TC-epic-20261115-i3-redo-007, TC-epic-20261115-i3-redo-008, TC-epic-20261115-i3-redo-009]
decided-by: [ADR-0063, UXDR-0058]
input-docs:
  - .planning/epics/epic-20261115-i3-redo/brief.md
  - .planning/epics/epic-20261115-i3-redo/context/TASK-1.md
  - .planning/epics/epic-20261115-i3-redo/context/TASK-0a.md
  - .planning/epics/epic-20261115-i3-redo/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 대조표가 `mismatch` 로 적은 사주 규칙을 출처 규칙으로 고치고 대상 판정의 반대 문장을 고친다

## 1. 목적

TASK-0a 대조표가 정한 고친 판정(`FIXED_SYSTEMS`)만 고친다. `mismatch` 행의 `rules/saju.ts` 규칙을 출처 규칙으로 바꾸고, 대상 판정 값에 매인 `opposite` 문장을 `after` 로 바꾼다. 결과 화면은 열 때마다 다시 계산하므로 옛 결과도 바뀐 문장과 문헌 이름 출처 줄을 보인다. 출처 줄 렌더 코드는 2증분에 있어 바꾸지 않는다.

- 연결되는 brief 능력 (Capability): REQ-epic-20261115-i3-redo-001~008, UX-epic-20261115-i3-redo-01·02, ADR-0063 2.3·2.6·2.7, UXDR-0058 2절.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 성격·재물·사업 풀이 가운데 문헌과 어긋나던 사주 몫이 문헌 규칙대로 계산되고, 근거 보기에서 그 판정이 따른 문헌 이름과 요지를 본다. 다른 결과(궁합·올해·이번 주·다른 분야)는 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 사주 규칙: `packages/axes/src/rules/saju.ts` 의 `FIXED_SYSTEMS` 가운데 `mismatch` 행 `codeRule.symbols` 가 가리키는 속성(예 `SAJU_RULES.A1`)만. 평균 식(`scoresFor`·`crossRead`)·점수→판정 값 함수·다른 세 체계 규칙·출처 없음 행의 사주 규칙은 고치지 않는다(ADR-0063 2.3).
  - 문장 데이터: 대상 판정 행의 `opposite` 문장이 사는 문장 원천(`packages/narrate/src/locales/` 류, 영역 문장은 `packages/narrate/src/domainCopy.ts` 류)의 한국어·영어 글을 대조표 `after` 로 바꾼다. 유형 페이지 문구가 같은 글을 쓰면 따라 바뀌고 주소·제목·설명 메타는 그대로다.
  - 대조표: 고친 규칙의 `codeRuleBefore` 를 맞춘다. 비인수 시험 `sentence data equals audit after`(지금 저장소에 없는 이름이다)를 `packages/narrate/src/__tests__/judgment-audit.test.ts` 에 새로 둔다. 대조표 `values` 의 모든 문장 `after` 가 문장 데이터(`sentencesForValue`)와 같은지 본다(ADR-0063 6절). `judgment-rule-source-base.json` 은 다시 뽑지 않는다(ADR-0063 2.5).
  - 판정이 바뀌어 기대가 달라지는 기존 엔지니어 시험·골든: ADR-0019 `apps/web/server/results/__fixtures__/selection-base.json`(`node apps/web/scripts/ops/dump-selection.ts`), 결과 문장 단언, `apps/web/` 아래 엔지니어 소유 렌더 골든. 고친 판정·고친 문장·평균을 거쳐 바뀐 화면 판정 값에서 나온 차이만 다시 뽑는다.
  - Source `.planning/epics/epic-20261115-i3-redo/deploy-checklist.md`: ADR-0063 2.8 배포 전 확인 네 항목(상태·확인 시각·근거). 1·2 는 이 task 가 대조표에서 채우고 3·4 는 「S6 확인」 으로 둔다.
  - `.planning/epics/epic-20261115-i3-redo/impl/TASK-1.md`: 구현 문서.
- 명시적 제외 (non-goals): 화면 요소·UX Key·출처 줄 렌더 코드(`sourceNotesFor`·`SourceNote`), 이벤트 코드(`trait_feedback`·`result_view`·`checkout_view`·`purchase_button_click`), 결제 화면, HTTP 응답·D1, `test/acceptance/`·`integration_test/acceptance/`(QA 소유), `.github/`, 평균 식 변경(PRD 6절), 색인 대상·메타.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 결정성과 32 유형(ADR-0026), 소축 ID 19·유형 키 32·항목 키 꼴, 궁합 6축과 올해·이번 주·다른 분야·시기 특징, 반응 항목 고르기(`pickReactionItems` 앞 3~4개), 2증분 자체 해석 출처 줄, 유료 열람본 스냅숏, 앞 에픽 GA4·동의 시험.

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 TASK-0a·TASK-0d 머지).
- 외부 자원·결정: ADR-0063(사본 `context/TASK-1.md`·`context/TASK-0a.md`), TASK-0a 확인 기록(`impl/TASK-0a.md`)의 대조표 요약, UXDR-0058.

## 4. 검증 기준

- [ ] V1: `~/.ai-config/rust-bin/aic-gate-verify run` 이 green 이다(ADR-0063 7절 CIC-0001 여섯 명령, 여섯째가 운영 빌드 `corepack pnpm --filter @crossfate/web release:build`). 비인수 시험 `judgment audit rows are well formed`·`judgment golden cases are saju based`·`rule source of unverifiable rows equals base`·`sentence data equals audit after`·`source note copy passes korean sentence guard` 가 그 안에서 통과한다.
- [ ] V2: `corepack pnpm test test/acceptance/epic-20261115-i3-redo integration_test/acceptance/epic-20261115-i3-redo` 에서 TC-epic-20261115-i3-redo-001~009 가 모두 통과하고 건너뜀이 0 이다(AC-001~008).
- [ ] V3: 고치지 않은 판정과 앞 에픽 보존. `corepack pnpm test test/acceptance/epic-20261115-i2 integration_test/acceptance/epic-20261115-i2 test/acceptance/epic-20261115 integration_test/acceptance/epic-20261115 test/acceptance/e2-e3-54-23 integration_test/acceptance/e2-e3-54-23` 가 통과한다. `git diff --name-only epic/epic-20261115-i3-redo...HEAD -- packages/match packages/engines packages/axes/src/rules/western.ts packages/axes/src/rules/numerology.ts packages/axes/src/rules/thai.ts packages/axes/src/index.ts` 가 비어 있다(평균 식·다른 체계·궁합 그대로).
- [ ] V4: 변경 범위. `git diff --name-only epic/epic-20261115-i3-redo...HEAD -- test integration_test .github apps/web/test-support/__fixtures__/judgment-rule-source-base.json apps/web/test-support/__fixtures__/judgment-regression-base.json apps/web/test-support/__fixtures__/judgment-golden.json` 가 비어 있다. `packages/axes/src/rules/saju.ts` 의 diff 가 `FIXED_SYSTEMS` 행 `codeRule.symbols` 속성 안에만 있다는 것을 구현 문서에 줄 단위로 적는다.
- [ ] V5: S6 가 배포 전에 도는 검사를 먼저 돈다. `corepack pnpm --filter @crossfate/web release:build` 뒤 `~/.ai-config/rust-bin/aic-seo-static apps/web/.open-next --base-url https://crossfate.app` 와 `~/.ai-config/rust-bin/aic-ui-lint apps/web` 를 돌린다. 둘 다 찾은 것이 이 task 를 시작할 때 epic root 에서 같은 명령으로 얻은 개수보다 늘지 않고 `legal_link_missing`·`page_title_duplicate`·`page_description_duplicate` 가 없다. 두 결과를 `impl/TASK-1.md` 에 적는다. `release:build` 가 필수 환경 값(`GA4_MEASUREMENT_ID`)이 없어 빌드 전에 멈추면 그 첫 줄을 적고 이 검사는 S6 가 본다.
- [ ] V6: `.planning/epics/epic-20261115-i3-redo/deploy-checklist.md` 가 있고 ADR-0063 2.8 배포 전 확인 1~4 항목이 상태·확인 시각·근거 칸과 함께 있다. 1 항목에 대조표 요약 값(`TARGET_TRAIT_AXES` 포함)과 「골든 픽스처 가운데 화면 판정 값이 바뀐 픽스처 수」 가 있다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`, `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/infra/cloudflare-workers.md`
- 기본 갈래(고친 판정 0개): TASK-0a 대조 결과 `FIXED_SYSTEMS` 가 비면 규칙·문장을 고치지 않고 배포 확인 문서와 V2·V3·V5 만 채운다. 구현 문서에 그 사실을 적는다. 근거 ADR-0063 N절 「대상 판정 0개일 때」, 3절 Risks 첫 줄.
- 기본 갈래(화면에 드러나지 않음): 사주 몫을 고쳐도 화면 판정 값이 바뀐 골든 픽스처가 0이면 그대로 진행하고 배포 확인 1 에 0 을 적는다. 평균 식 변경은 다음 증분이다. 근거 ADR-0063 3절 Risks 첫 줄, PRD 6절.
- 기본 갈래(골든 재추출): 다시 뽑은 골든·기대 문장의 차이가 TC-005 `EXCLUDED` 밖에 있으면 다시 뽑지 않는다. 고친 규칙을 되짚어 그 차이가 사라지게 하고 구현 문서에 적는다. 근거 ADR-0063 2.7 다섯째 줄.
- 멈춤(CR 신호만): (1) 사주 규칙을 고쳐 어떤 유형이 표본에서 빠짐(TC-004 의 `typeKeyCoverage`) → `BLOCK_REASON=spec_gap`(PRD N절 CR). (2) 궁합·올해·이번 주·다른 분야 판정이 고친 사주 점수를 읽음(TC-005 `diffCompat`·`diffOutsideFixed`) → `BLOCK_REASON=spec_gap`(PRD N절 CR).
- QA 소유 시험이 낡아 통과하지 못하면 고치지 않고 `BLOCK_REASON=needs_test_fix` 로 끝낸다(하네스가 시험 수정 task 를 연다).
- 남은 위험: 인수 시험 파일은 typecheck 밖이라 V2 가 런타임으로 본다. 대조표 해석의 정확성은 TASK-0a PR 검토가 맡았다.
