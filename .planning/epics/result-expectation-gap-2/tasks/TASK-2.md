<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-28
last-reviewed: 2026-11-28
status: blocked
epic-key: result-expectation-gap-2
task-id: TASK-2
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-result-expectation-gap-2-001, REQ-result-expectation-gap-2-003, REQ-result-expectation-gap-2-004, REQ-result-expectation-gap-2-005, REQ-result-expectation-gap-2-006, UX-result-expectation-gap-2-01, UX-result-expectation-gap-2-02]
tested-by: [TC-result-expectation-gap-2-001, TC-result-expectation-gap-2-002, TC-result-expectation-gap-2-003, TC-result-expectation-gap-2-004, TC-result-expectation-gap-2-005, TC-result-expectation-gap-2-007, TC-result-expectation-gap-2-009]
decided-by: [ADR-0054, UXDR-0050, UXDR-0048, UXDR-0022]
input-docs:
  - .planning/epics/result-expectation-gap-2/brief.md
  - .planning/epics/result-expectation-gap-2/context/TASK-2.md
  - .planning/epics/result-expectation-gap-2/context/TASK-0a.md
  - .planning/epics/result-expectation-gap-2/context/TASK-0d.md
  - .planning/epics/result-expectation-gap-2/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 결과 본문을 운세 요약 → 유료 안내 자리 → 유형 덩어리 순서로 조립하고, 폭 1024 이상 두 단을 칸 자리만으로 두며, 결과 화면과 불러오는 중 표시 머리에 Key 단 서비스 이름 줄을 둔다

## 1. 목적

이 증분의 구현 task 하나다(ADR-0067: 증분 하나에 구현 task 하나). ADR-0054 N절 구현 순서 (가)(나)(다)를 한 PR 에서 한다. 같은 결과 화면 부품 묶음(`apps/web/components/result-layout/`)과 조립 상수를 함께 고쳐야 하고 나눠도 영향 경로가 겹친다.

- 연결되는 brief 능력 (Capability): REQ-result-expectation-gap-2-001(순서), 003(두 단), 004(서비스 이름 줄), 005(덩어리 상한 지킴), 006(이벤트 그대로). UX-result-expectation-gap-2-01·02. ADR-0054 2.1~2.3·2.7·6절(사본 `context/TASK-2.md`, 시그니처 원문 `context/TASK-0a.md` 5절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 결과를 연 사람이 맨 위 서비스 이름 「교차운세」 를 보고, 운세 요약을 먼저 읽고, 바로 아래(폭 1024 이상은 바로 옆)에서 상세 리포트 안내를 본 뒤 유형으로 내려간다. 탭 순서가 보이는 순서와 같다. 응답을 기다리는 동안에도 서비스 이름이 보인다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 자리는 TASK-0a 확인 5 의 답(`impl/TASK-0a.md`)을 따른다.
  - (가) `RESULT_BODY_CHILD_ORDER` 값(main 판 `apps/web/server/result-view/assemble.ts`)을 `fortune_summary` → `paid_slot` → `type_block` → `section_list` → `reaction_list`|`timing_block` 로 바꾼다. `assembleResultBody`·`ResultBody` 가 이 상수 순서로 자식을 낸다.
  - (나) `resultBodyLayout`(`offer`·`pre_open`·`opened` → `split`, `null` → `single`), `resultBodyGridRows` 실제(`repeat(<n>, auto) 1fr`), `ResultBody` 의 `--result-rows` 인라인 사용자 정의 속성과 `paid_slot` 칸 지정(오른쪽 칸 1 / -1 줄). 결과 레이아웃 CSS(`apps/web/app/globals.css` 의 결과 레이아웃 자리나 옛 TASK-25 가 둔 자리). CSS `order`·`*-reverse`·`grid-auto-flow: dense` 를 쓰지 않는다. 칸 안 요소는 `min-width: 0`.
  - (다) `ResultServiceNameLine` 실제(`p`, `data-ux-key={uxKey}`, 클래스 `CALM_SERVICE_NAME_LINE`), `ResultPageFrame` 뿌리 `data-ux-key`(결과 페이지만 `RESULT_LAYOUT_UX_KEY`), 결과 페이지 머리 칸 맨 앞 줄(`RESULT_SERVICE_NAME_LINE_UX_KEY`), `ResultLoadingFrameHeader` 와 `apps/web/app/[locale]/result/[id]/loading.tsx` 머리 칸 맨 앞 줄(`LOADING_SERVICE_NAME_LINE_UX_KEY`). 같은 화면의 다른 서비스 이름 요소는 이 줄로 바꾸고 둘을 두지 않는다(TASK-0a 확인 2 의 답). 불러오는 중 표시가 유형 이름·그림을 담고 있으면 걷는다.
  - 필수 게이트 시험 여섯(비인수, CIC-0001 둘째 명령에서 돈다, 이름은 `context/TASK-0a.md` 5절 끝): `result body child order is fortune first`, `result body layout splits whenever paid slot`, `result body grid rows`, `result body does not reorder with css`, `service name line is a keyed paragraph`, `service name exists for every locale`. 자리는 `apps/web/components/result-layout/__tests__/` 와 `apps/web/server/result-view/` 의 기존 시험 옆이다.
  - 비인수 단위 시험 가운데 바뀐 값을 박아 둔 것(예: `apps/web/test-support/__tests__/adr-0029-exports.test.ts` 238행 `RESULT_BODY_CHILD_ORDER` 기대값, `resultBodyLayout` 의 `opened` 기대값)은 이 PR 에서 새 값으로 고친다. 엔지니어 경로다.
- 명시적 제외 (non-goals): 유료 안내 자리 안쪽 마크업(안내 카드·리포트 자리·열어보기 단계, AC-003 골든). 결제 화면, 고정 구매 막대 규칙, 반응 항목, 시기 특징, 접힌 구획 묶음과 처음 펼침. 이벤트 코드(`TrackOnMount`·`FoldedSectionList` 펼침 처리·`openCheckoutWithTracking`). 메타·sitemap·robots·llms.txt. 새 색·서체·토큰과 `DESIGN.md`. 인수 시험 경로(QA 소유. 깨지면 아래 N절). `.github/workflows/ci.yml`(TASK-1). 골든 파일(TASK-0a).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `paid_slot` 안쪽 마크업(TC-003), 운세 요약 바로 다음 형제가 `paid_slot`(TC-002), 이벤트 넷과 동의(TC-007), 결과 본문 안 덩어리 수(상한 5, 여유 0), 클래스 이름 `result-split-body`·`result-split-slot`, `data-result-layout`·`data-result-part`, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0m(TASK-0a 의 6절 심볼·시험 도움·골든·확인 기록, TASK-0d 의 인수 시험과 고친 기존 시험이 epic root 에 있다).
- 외부 자원·결정: ADR-0054 2.1~2.3·2.7·6절, UXDR-0050·0048, 화면 명세 01·02(사본 `context/TASK-2.md`, `brief.md` 4절). TASK-0a 확인 2·5·7·11.

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 인수 테스트를 뺀다. `git diff --stat epic/result-expectation-gap-2 -- test/acceptance integration_test/acceptance .github apps/web/test-support/__fixtures__` 출력이 비어 있다.
- [ ] V2: 필수 게이트 시험 여섯이 통과한다(`corepack pnpm test apps/web/components/result-layout apps/web/server/result-view apps/web/test-support/__tests__`). 여섯 이름이 그 출력에 모두 있고 건너뜀이 0 이다. `result body does not reorder with css` 가 보는 파일 목록(ResultBody·ResultPageFrame 소스와 결과 레이아웃 CSS 파일)을 PR 본문에 적는다.
- [ ] V3: 서버 렌더 TC 가 선다. `corepack pnpm test test/acceptance/result-expectation-gap-2` 에서 TC-result-expectation-gap-2-001·005 가 통과하고 TC-002·003·007 이 계속 통과한다. 건너뜀이 0 이다.
- [ ] V4: 브라우저 TC 와 기존 인수 시험. `corepack pnpm test integration_test/acceptance/result-expectation-gap-2` 에서 TC-result-expectation-gap-2-004·009 가 통과한다. `corepack pnpm test test/acceptance integration_test/acceptance` 의 실패 이름이 모두 `.planning/epics/result-expectation-gap-2/impl/baseline-red.json` 의 `failures` 이거나 `test/acceptance/result-expectation-gap-2/legacy-rewrites.md` 의 「고치지 않음(상류 확인)」 행 시험이다. 뒤쪽에 든 실패는 PR 본문 첫머리에 이름과 근거 행을 적는다.
- [ ] V5: S5·S6 가 보는 정적 검사를 먼저 돈다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력에 이 task 가 바꾼 파일의 줄이 0개이고 전체 개수가 이 task 를 시작할 때 epic root 에서 같은 명령으로 얻은 개수보다 늘지 않는다. `corepack pnpm --filter @crossfate/web release:build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/.open-next --base-url https://crossfate.app` 의 찾은 것에 `legal_link_missing`·`page_title_duplicate`·`page_description_duplicate` 가 없고 개수가 시작할 때 epic root 에서 같은 두 명령으로 얻은 개수보다 늘지 않는다. 네 결과를 PR 본문에 적는다. `release:build` 가 필수 환경 값이 없어 빌드 전에 멈추면 그 출력 첫 줄을 적고 이 검사는 S6 가 본다. TC-result-expectation-gap-2-008(device_manual, `phase: post_deploy`)의 서명 준비물로 PR 본문에 운영 확인 순서(홈 `/` 의 「교차운세」, 새 결과 하나를 폭 375·1280 과 다른 브라우저에서 열기, 서비스 이름 줄 하나·순서·두 단 확인)를 적는다. 서명은 S6 운영 반영 뒤 사람이 한다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`, `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`
- 순서: (가) → (나) → (다) 를 batch 로 나누고 batch 마다 커밋한다. (가) 뒤 TC-001 이, (나) 뒤 TC-004·009 가, (다) 뒤 TC-005 가 green 이어야 한다.
- 결과 본문 안에 새 덩어리를 두지 않는다(여유 0, ADR-0054 2.4). 서비스 이름 줄은 결과 본문 밖 머리 칸이다. 두 단을 설명하는 글이나 표지를 더하지 않는다.
- 기존 인수 시험이 이 PR 의 화면 변경으로 새로 red 가 되고 `legacy-rewrites.md` 에 없는 시험이면 시험을 고치지 않는다(QA 경로). `BLOCK_REASON=needs_test_fix` 로 멈추고 사유에 시험 이름과 깨진 단언을 적는다. 시험 수정 QA task 를 앞에 둔 재계획이 이어받는다.
- 서비스 이름 글자: ko 「교차운세」, en 은 TASK-0a 가 `getResultServiceName` 에 둔 값 그대로다. 새 문구를 짓지 않는다.
- 색은 DESIGN.md 의 토큰만 쓴다. 화면 코드에 색 리터럴을 두지 않는다(`ui_lint` `raw_color`). `--result-rows` 는 색이 아니다.
- 이 task 의 tested-by 에 TC-006 이 없다. TC-006 은 이 task 뒤 TASK-3 이 쓴다(`context/TASK-3.md` 2절). 그래도 덩어리 수가 늘지 않게 V4 의 기존 시험(옛 TC-035 (3), TASK-0d 가 `countFoldedOutChunks` 로 고침)이 본다.
- 웹 venture 기본 task(SEO 파일·지표 동의 배너·바닥 법적 링크, `plan-infra-08`): 앞 에픽들이 이미 두었고 이 증분은 바꾸지 않는다(ADR-0054 2.7, PRD 5절). lite 묶음 상한 때문에 따로 task 를 두지 않고 V5(검색 정적 검사·법적 링크)와 TC-007(이벤트·동의)로 확인한다.
- 남은 위험: 옛 TASK-25 의 두 단 CSS 가 들인 뒤 판에서 어디 있는지 모른다(TASK-0a 확인 5). 폭 1024 이상 격자와 폭 1024 미만 한 단을 같은 파일에서 맞춘다.

### blocked 사유 (2026-11-29)

멈춘 이유: 구현은 끝났는데 QA 소유 시험이 낡았거나 테스트 계획과 다르거나 ADR 대로 바꾼 이름을 아직 써서 그 시험을 고쳐야 통과한다(워커가 밝혔거나 검증이 래칫 red 를 그렇게 다시 읽었다) (`needs_test_fix`)
재개 조건: QA 시험 수정 task 가 원 task PR 가지에서 시험을 고쳐 그 가지에 머지하면 하네스가 in_progress 로 돌리고 고아 복구가 다시 검증한다(pipeline.yaml test_fix: auto). 꺼져 있었으면 `sdlc model-config-set test_fix auto` 로 켠 뒤 `sdlc model-task-unblock <epic> <task>` 를 부르면 미룬 요청으로 시험 수정 task 를 연다
근거: 워커 마커 BLOCK_REASON=needs_test_fix · 워커가 적은 이유: 구현과 게이트는 green 이고 draft PR #909 를 열었다. 남은 새 red 1건이 QA 소유 인수 시험이라 시험 수정 요청으로 멈춘다 · 세션 edd8969e-ef3c-4f8d-bbd4-c8c315f282f2 · 기록: ultra_run_one (2026-11-29)

### 시험 수정 요청 (2026-11-29)

QA 시험 수정 task TASK-4 를 만들었다. 대상: `integration_test/acceptance/epic-20261104/task5-result.test.ts`. 그 PR 은 이 task PR 가지 `feat/result-expectation-gap-2-TASK-2` 로 올라간다. 머지되면 하네스가 이 task 를 in_progress 로 돌리고 고아 복구가 다시 검증한다.

### S4a 재계획 (2026-11-29)

- 이 task 의 범위와 V 는 그대로다. Q-result-expectation-gap-2-01 답(ADR-0054 2.6 새 판, 사본 `context/TASK-4.md`)으로 TASK-4 가 TC-epic-20261104-001 의 순서 몫을 고칠 수 있게 됐다.
- V4 가 받아들이는 「고치지 않음(상류 확인)」 행(page-order TC-result-expectation-gap-001, TC-036 순서 줄, TC-034)은 이 task 머지 뒤 TASK-3 이 고친다. 그때까지 그 셋은 이 task 판에서 red 여도 V4 를 어기지 않는다.

### S4a 재계획 반복 2 (2026-11-29)

- 위 소절의 「TASK-3 이 고친다」 를 바꾼다. TASK-3 은 `dropped` 이고 그 일(남은 순서 몫 시험 셋, `legacy-rewrites.md`, TC-006 작성)은 TASK-4 가 이 task PR 가지에서 한다. TASK-4 가 머지되면 그 셋도 이 가지에서 green 이라 V4 가 받아들이던 행이 남지 않는다. 범위와 V 는 그대로다.
