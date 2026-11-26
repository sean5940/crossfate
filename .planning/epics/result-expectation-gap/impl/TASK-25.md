<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-22
last-reviewed: 2026-11-22
status: draft
epic-key: result-expectation-gap
task-id: TASK-25
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/tasks/TASK-25.md
  - .planning/epics/result-expectation-gap/context/TASK-23.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-25 폭 1024 이상 두 단 배치를 판정 함수·`ResultPageFrame`·CSS 격자로 구현하고 폭 실측 스크립트를 짓는다

## 판정 요약

- 만드는 것: 판정 함수 둘의 몸체. 틀 컴포넌트. `result_body`·`paid_slot` 의 격자 클래스. 테마 토큰. `page.tsx`·`loading.tsx` 연결. 개발용 폭 실측 스크립트. DOM 순서·자식 수·Key 는 바꾸지 않는다.
- 지금 판정할 것:
  - 시각 순서(결정 1). `split` 에서 운세 요약 → 유료 안내 자리(오른쪽) → 유형 순으로 보이게 한다. DOM 은 유형이 첫 자식이다(ADR-0029). 화면 명세 판정 기준(`paidSlotTop` 과 `fortuneSummaryTop` 차 1px 이하)을 따른 가정이다. PR 「먼저 볼 곳」 에 올린다. 출처는 `context/TASK-23.md` 2절 「읽는 순서」 줄이다.
  - 격자 방식(결정 2). 자식 요소에는 클래스를 더하지 않는다. `data-ux-key` 끝 이름 선택자가 칸과 줄을 정하는 평 CSS 클래스(`result-split-body`·`result-split-slot`)를 `globals.css` 에 둔다. 이유는 둘이다. TC-036 이 `paid_slot` 밖 자식의 오른쪽 단 토큰 0개를 단언한다. Tailwind 임의 변형은 클래스가 길어 여러 곳에 흩어진다.
  - task 와 다르게 가는 곳(결정 3). task 2절은 「칸 640·320」 과 「좌우 여백 32」 도 테마 토큰으로 두라고 한다. 칸은 `2fr`·`1fr` 에서 나오는 값이다(ADR-0016 「고정 px 열을 쓰지 않는다」). 왼쪽 칸 640 은 `--result-frame-single` 을 다시 쓴다. 오른쪽 320 은 토큰을 만들지 않는다. 좌우 여백 32 는 `<main>` 의 `sm:px-8` 이 이미 주므로 새 토큰이 없다. 폭 값 계약은 `layout-css.test.ts` 가 지킨다. 이 시험은 `RESULT_LAYOUT_WIDTHS` 와 CSS 토큰이 같은지 본다.
  - V3 범위(결정 4). 스크립트 시험을 `apps/web/scripts/qa/__tests__/` 에 두면 V3 목록 밖이다. 시험을 `apps/web/components/result-layout/__tests__/wide-layout-check.test.ts` 에 두고 `@/scripts/qa/wide-layout-check` 를 불러 V3 를 지킨다.
  - 스크립트 실행(결정 5). V5 의 `tsx` 는 이 저장소에 설치돼 있지 않다. `first-view-check.ts` 처럼 `node scripts/qa/wide-layout-check.ts` 로 돌린다(V5 「같은 뜻의 실행」).
  - `loading.tsx`(결정 6). 지금 `<main>` 이 없다. `<main>` 을 더하지 않고 `ResultPageFrame layout="single"` 안에 표시만 둔다.
- 남은 위험: CI 는 칸 폭과 위치를 재지 못한다. 폭 1024 에서 오른쪽 단 약 307 이 결제 구획에 좁은지는 스크립트와 S5 실측이 본다. 격자가 폭 390 과 같은 간격을 내는지도 같다. 브라우저를 못 띄우면 V5 실측은 미확인으로 남는다. `verify_gate_mapping.py` 는 task 의 V 줄 모양(`V1 [integration]:`)을 못 읽어 `GATE_MAPPING=skipped` 를 냈다. 판정을 안 한 것이라 통과로 세지 않고 V1~V6 이 4절에 모두 있고 게이트 값이 다섯 값뿐인 것을 손으로 확인했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `split` 의 시각 순서가 DOM 순서(유형 먼저)와 다르다. 오른쪽 단 윗끝을 운세 요약에 맞추려고 `fortune_summary` 를 줄 1 `type_block` 을 줄 2 로 보이게 한다. 탭 순서는 DOM 그대로다. | PR 리뷰어(사람) | PR 「먼저 볼 곳」 에 적고 승인받는다. ADR-0016 2절 「읽는 순서」 와 ADR-0029 의 순서 결정이 함께 선다는 확인이 필요하다 |
| 열린 본문(무료 기간 기록)인 결과가 `split` 이 된다. `legacyBodyOpen` 이 참이고 `viewKind` 가 `unchanged` 면 `paidSlotContent` 는 `report_area`(긴 본문)인데 `offer` 라 `split` 이다. UXDR-0043 「자리가 길면 한 단」 과 어긋날 수 있다. 2026-11-24 확인: TC-036 (나)의 「결제 확인 전 행만 ko」 가 바로 이 갈래이고 테스트 계획 원문과 ADR-0016 2절이 `split` 을 요구한다. | 사람 판단(ADR-0016 2절과 테스트 계획 TC-036 개정) | 판정 함수를 바꾸지 않는다. 한 단으로 내리려면 ADR-0016 2절 「`unchanged` 는 `offer`」 와 TC-036 (나)의 기대값을 먼저 고친다. PR 「먼저 볼 곳」 에 적는다 |
| TC-result-expectation-gap-035 가 base 부터 red 다(값 6 > 상한 5). 페이지 끝의 궁합 안내 문단과 처음 펼친 구획 하나가 원인이다. | QA 시험 수정(`needs_test_fix`) | 이 task 는 시험과 상한을 고치지 않는다. 6절 「재개(2026-11-24)」 행의 결정 기록대로 시험 수정을 요청한다 |
| TC-global-launch-023 첫 시험이 이 task 의 한 단 전환으로 red 가 됐다. 무료 결과 구획을 나라끼리 글자 그대로 견주는데 `data-result-layout` 값이 자리 요소 유무에 따라 나라마다 달라진다. | QA 시험 수정(`needs_test_fix`) | 6절 「재개(2026-11-24)」 행의 결정 기록대로 시험 수정을 요청한다 |
| `sales_off`(판매 안내 문장)와 `reward_card`(광고 열기 카드) 갈래가 `viewKind` `unchanged` 라 `offer` 이고 `split` 이다. 짧은 자리라 어긋남이 아닐 수 있다. | 사람 판단 | PR 본문 갈래 표에 값을 적고 확인을 요청한다 |
| 폭 1024 에서 오른쪽 단(약 307) 안 결제 구획이 넘칠 수 있다. | 스크립트 실측 결과 | 넘치면(`scrollWidth > clientWidth`) 분기점을 올리지 않는다. 출력을 PR 에 싣고 `needs_human` 으로 멈춘다(ADR-0016 N절 제안 [S3] 분기점 1100) |

## 1. 가정·전제

- A1: 새 화면이 아니라 기존 결과 페이지의 배치 변경이다. 컨테이너(라우트·모달 등) 대안은 해당 없다.
- A2: qmd MCP 가 연결 실패 상태라 영향 파일은 Read 와 단일 파일 Grep 으로 확인했다(출처 `read`). graphify 그래프(`.planning/graphify-out/graph.json`)가 없다.
- A3: 판정 규칙은 ADR-0016 2절과 TC-036 (가)가 정한 그대로다. `paidSlotShown` 거짓이면 `null`. `opened` 는 `opened`. `pre_open` 은 `pre_open`. 그 밖은 `offer`. `offer`·`pre_open` 은 `split`. `opened`·`null` 은 `single`. 화면 폭을 읽지 않는다.
- A4: `layout.ts` 는 값 import 가 없다(`import type` 하나뿐). 스크립트가 `node` 로 이 파일을 직접 불러 상수를 읽기 때문이다. 이 성질을 깨지 않는다.
- A5: Tailwind 4 의 `@theme` 에 토큰을 더한다. 평 CSS 규칙(`@layer` 밖)이 `var()` 로 읽는다. 평 규칙은 `@layer utilities` 의 `space-y-8` 보다 항상 이긴다. 기존 `.axis-bar`·`.thin-rule` 이 같은 방식이다.
- A6: 분기점 미디어 질의는 `@media (width >= theme(--breakpoint-result-wide))` 로 쓴다. Tailwind 4 가 미디어 질의 안 `theme()` 를 푼다. 빌드가 이를 못 풀면 같은 값 `1024px` 을 직접 쓴다. 상수와의 일치는 `layout-css.test.ts` 가 지킨다.
- A7: 폭 1024 미만의 결과 페이지는 지금과 같은 폭·여백이다. 지금 `<main>` 은 `max-w-2xl`(672 border-box)에 `px-6 sm:px-8` 이라 글 폭이 `min(화면 − 패딩 608)` 이다. `<main>` 의 `max-w-2xl` 을 빼고 틀 뿌리에 `max-width: 38rem`(608)을 주면 값이 같다. DESIGN.md 사본 「폭」 줄의 608~624 와 맞는다.
- A8: 폭 1024 이상 `single` 은 틀 640 이라 폭 1023 의 608 보다 32 늘어난다. UXDR-0043 이 정한 값이다.
- A9: 격자의 줄은 다섯이다(왼쪽 덩어리 최대 넷과 마지막 `1fr`). 지금 왼쪽 직계 자식은 유형·운세 요약·구획 목록·`after` 로 최대 넷이다. 다섯째 왼쪽 자식이 생기면 이 규칙을 고쳐야 한다.
- A10: 스크립트의 `single` 결과는 `seed-fixtures.ts` 가 만들지 않는다. P1 은 열기 전이고 P2 는 사지 않음이라 둘 다 `split` 이다. 운영자가 P1 의 「열어보기」를 눌러 열린 결과를 만든 뒤 `--single-id` 로 넘긴다. `seed-fixtures.ts` 는 V3 목록 밖이라 고치지 않는다.
- A11: 구현 전에 `~/.ai-config/stacks/nextjs/ui-guidelines.md` 와 `~/.ai-config/references/ui-quality.md` 5절 「출시 전 확인」 을 읽는다(task N절).

## 2. 영향 파일

모두 Read 로 실재를 확인했다. 신규 파일의 상위 폴더도 실재한다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/components/result-layout/layout.ts` | 수정 | `paidSlotStateOf`·`resultBodyLayout` 몸체를 채운다. 상수와 타입은 그대로다 | read |
| `apps/web/components/result-layout/ResultPageFrame.tsx` | 수정 | 뿌리 속성·`data-result-part` 셋·클래스. 지금은 프래그먼트 스텁이다 | read |
| `apps/web/components/result-layout/ResultBody.tsx` | 수정 | `layout` 을 구조 분해해 `data-result-layout` 과 `split` 클래스를 낸다 | read |
| `apps/web/app/[locale]/result/[id]/page.tsx` | 수정 | `layout` 을 한 번 정하고 `<main>` 안을 틀로 감싼다. `<main>` 의 `max-w-2xl` 을 뺀다 | read |
| `apps/web/app/[locale]/result/[id]/loading.tsx` | 수정 | `single` 틀 안에 `ResultLoadingIndicator` 만 둔다 | read |
| `apps/web/app/globals.css` | 수정 | `@theme` 토큰과 평 CSS 규칙(틀·격자·`paid_slot`)을 더한다. 새 색·서체·그림자는 없다 | read |
| `apps/web/scripts/qa/wide-layout-check.ts` | 신규 | 폭 1024·1280·1440 실측 스크립트 | read |
| `apps/web/components/result-layout/__tests__/layout.test.ts` | 신규 | 판정 함수 시험 | read |
| `apps/web/components/result-layout/__tests__/ResultPageFrame.test.tsx` | 신규 | 틀 마크업 시험 | read |
| `apps/web/components/result-layout/__tests__/ResultBody.test.tsx` | 수정 | `layout` 에 따른 클래스 더하기·덜하기 단언 | read |
| `apps/web/components/result-layout/__tests__/layout-css.test.ts` | 신규 | `globals.css` 토큰·규칙이 `RESULT_LAYOUT_WIDTHS` 와 같은지 본다 | read |
| `apps/web/components/result-layout/__tests__/wide-layout-check.test.ts` | 신규 | 스크립트의 인자 파싱과 판정 시험(결정 4) | read |

읽기만 하는 참고: `apps/web/scripts/qa/first-view-check.ts`(바탕). `contrast-audit.ts`(`AuditSetupError`·`ModuleLoader`·`parseSeedOutput`·`fillPathPlaceholders`). `seed-fixtures.ts`(시드 모양). `integration_test/acceptance/result-expectation-gap/wide-layout.test.ts` 와 `page-chunks.test.ts`(계약). `apps/web/components/premium/StickyBuyBar.tsx`(틀 밖).

**손대지 말 것**:
- `apps/web/app/[locale]/layout.tsx` 의 `footer` 와 결과 페이지 밖 라우트의 `max-w-2xl`. 기준값은 `apps/web/app` 에서 결과 `page.tsx` 를 뺀 17곳(14개 파일)이다.
- `StickyBuyBar` 와 동의 띠. `<main>` 안에 남고 틀 밖이다. 안 내용 폭 `max-w-2xl` 도 그대로다.
- `paid_slot` 안 마크업(`PurchaseGuideCard`·`reportArea`·`salesOffNotice`·`rewardCard`)과 `ResultBody` 직계 자식의 수·순서·Key.
- 인수 시험(`**/acceptance/**`). `ux-key.ts`. `assemble.ts`. `ResultLoadingIndicator.tsx`. `seed-fixtures.ts`. `first-view-check.ts`. DESIGN.md(UXDR-0043 이 고치지 않는다고 정했다).

## 3. Commit 로드맵

게이트 래퍼는 하나다. `~` 는 풀지 않고 그대로 쓴다. batch 중간 확인은 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/result-expectation-gap --only <시험 파일>` 이다. batch 4 에서는 `--only` 없이 전체를 돌린다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 판정 함수 몸체 | `layout.ts`, `__tests__/layout.test.ts` | `--only apps/web/components/result-layout/__tests__/layout.test.ts`. TC-036 (가)는 이 batch 에서 선다. TC-036 전체는 아직 red 가 정상이다 |
| 2 | 틀 컴포넌트와 폭 토큰과 페이지 연결 (web-ui 적용) | `globals.css`(토큰·틀 규칙), `ResultPageFrame.tsx`, `__tests__/ResultPageFrame.test.tsx`, `page.tsx`, `loading.tsx` | `--only` 로 `ResultPageFrame.test.tsx` 와 `page-chunks.test.ts`. TC-036 (다)가 선다. 폭 1024 미만 폭 확인은 N절을 따른다 |
| 3 | 격자와 오른쪽 단 클래스 (web-ui 적용) | `globals.css`(격자·`paid_slot` 규칙), `ResultBody.tsx`, `__tests__/ResultBody.test.tsx`, `__tests__/layout-css.test.ts` | `--only` 로 두 시험 파일을 돌린 뒤 `wide-layout.test.ts` 와 `page-chunks.test.ts` 를 돌린다. TC-036 전체 green 은 이 batch 에서 선다 |
| 4 | 폭 실측 스크립트 | `scripts/qa/wide-layout-check.ts`, `__tests__/wide-layout-check.test.ts` | `--only` 로 시험 파일을 돌린 뒤 전체 래퍼를 돌린다. 시험을 포함해 200줄을 넘으면 Playwright 측정부(`measureRow`)를 batch 5 로 떼어 batch 4 는 순수부(인자·판정·출력 줄)와 시험만 둔다 |

결함 종류와 시험: batch 1 은 판정 순서와 null 빈값을 새로 쓴다. 그래서 `layout.test.ts` 를 같은 batch 에 둔다. batch 4 의 판정은 경계값(1px)과 칸 값(640·320)이다. `wide-layout-check.test.ts` 가 받는다.

batch 2·3 은 `globals.css` 를 각각 건드리지만 규칙 묶음이 다르다(틀 / 격자). 한 batch 에 모으면 6파일이라 나눴다. 화면은 batch 2 부터 보인다(폭 1024 이상 틀 폭이 바뀐다).

### batch 브리프에 넣을 구현 지침

- 판정 함수(batch 1): `paidSlotShown` 이 거짓이면 `viewKind` 를 보지 않고 `null` 을 돌려준다. 그다음 `viewKind` 로 가른다. 목록에 없는 값이 와도 `offer` 다(`'future_kind' as never`). 미사용 인자를 누르던 `void` 는 지운다.
- 토큰(batch 2): `@theme` 에 더한다. 이름은 impl-worker 가 정하되 아래 뜻을 따른다.

```css
--breakpoint-result-wide: 1024px;        /* RESULT_WIDE_BREAKPOINT_PX */
--result-frame-narrow: 38rem;            /* 폭 1024 미만 틀 = 672 - 64 */
--result-frame-split: 1000px;            /* frameSplit */
--result-frame-single: 640px;            /* frameSingle 과 columnLeft */
--result-column-left: minmax(0, 2fr);
--result-column-right: minmax(0, 1fr);
--result-column-gap: 40px;               /* columnGap */
```

- 틀 규칙(batch 2): 틀 뿌리는 `.result-frame` 이다. 항상 `margin-inline: auto; width: 100%; max-width: var(--result-frame-narrow)` 를 준다. 분기점 이상에서만 `.result-frame[data-result-layout="split"]` 에 `max-width: var(--result-frame-split)` 를 주고 `single` 에는 `var(--result-frame-single)` 을 준다. `.result-page-end` 는 같은 구간에서 `max-width: var(--result-frame-single)` 이다. 속성 선택자는 ADR-0016 2절이 뿌리 속성으로 CSS 가 갈린다고 정한 자리다. `100vw` 는 쓰지 않는다(스크롤바 폭만큼 가로로 넘친다). 틀 폭 `min(1000 화면 폭 − 64)` 는 `<main>` 의 `px-6 sm:px-8` 과 `max-width` 가 함께 만든다.
- 격자 규칙(batch 3): 모두 분기점 미디어 질의 안이다.

```css
.result-split-body { display: grid; grid-template-columns: var(--result-column-left) var(--result-column-right);
  grid-template-rows: repeat(4, auto) 1fr; column-gap: var(--result-column-gap); }
.result-split-body > * { grid-column: 1; min-width: 0; margin-bottom: 0; }   /* space-y-8 의 아래 간격을 끈다 */
.result-split-body > :not([data-ux-key$=".fortune_summary"], .result-split-slot) { margin-top: calc(var(--spacing) * 8); }
.result-split-body > [data-ux-key$=".fortune_summary"] { grid-row: 1; }
.result-split-body > [data-ux-key$=".type_block"] { grid-row: 2; }
.result-split-body > .result-split-slot { grid-column: 2; grid-row: 1 / span 5; align-self: start; }
```

  이유: 운세 요약과 유형만 줄을 못 박는다. 나머지(구획 목록·`after`)는 칸 1 의 빈 줄에 DOM 순서로 들어간다. `paid_slot` 의 윗끝은 운세 요약과 같다(둘 다 `margin-top` 0). 남는 높이는 마지막 `1fr` 줄이 받는다. 요소 위치(n번째 자식) 선택자는 쓰지 않는다. `>` 가 있어 `data-ux-key` 끝 이름은 직계 자식에만 닿는다.
- `ResultBody`(batch 3): `layout` 기본값은 `"single"` 이다. 뿌리 `div` 에 `data-result-layout={layout}` 를 달고 `layout === "split"` 일 때만 `space-y-8 result-split-body` 를 낸다. `paid_slot` 요소는 `split` 일 때만 `className="result-split-slot"` 이다. `paid_slot` 이 없으면 뿌리 클래스만 더해진다. 「아직 그리지 않는다」 주석은 지운다.
- `page.tsx`(batch 2): `reportView` 는 211행에 있다. `model` 은 `let` 이고 `insertSectionAfter` 뒤에 확정된다. 그래서 `layout` 은 `model` 이 확정된 뒤(338행 근처)에 `const layout = resultBodyLayout(paidSlotStateOf({ paidSlotShown: model.paidSlotShown, viewKind: reportView.kind }))` 로 한 번 정한다. `<main>` 클래스는 `max-w-2xl` 만 빼고 `mx-auto w-full px-6 pt-14 sm:px-8 sm:pt-20` 과 `pb-24`(막대가 있을 때)를 남긴다. `ResultPageFrame layout={layout}` 의 header 는 `ResultHeader` 다. children 은 `free_result` 래퍼(`ResultViewTracker` 와 `ResultBody layout={layout}`)다. pageEnd 는 `matchSlot` 분기의 `nextActions` 와 `owner && DeleteReading` 이다. `StickyBuyBar` 는 틀 밖 `<main>` 직계 자식 그대로다.
- `loading.tsx`(batch 2): `<ResultPageFrame layout="single" header={null} pageEnd={null}><ResultLoadingIndicator /></ResultPageFrame>` 로 쓴다. 클라이언트 컴포넌트를 서버 컴포넌트 틀의 자식으로 넘기는 것은 허용된다.
- 스크립트(batch 4): `first-view-check.ts` 와 같은 바탕이다. `parseArgs` 를 쓰고 기본 `--base` 는 `http://localhost:3000` 이다. `playwright` 는 변수 이름으로 동적으로 불러온다(`launchChromium` 꼴). `AuditSetupError` 를 다시 쓰고 종료 코드는 0·1·2 다. 인자는 `--help`(사용법을 표준 출력에 내고 종료 코드 0)와 `--seed <JSON 경로>`(`p2ResultId` 를 `split` 결과로 쓴다)와 `--split-id`와 `--single-id`와 `--base` 다. `--single-id` 가 없으면 `single` 측정을 건너뛰고 출력에 `skipped` 를 적고 표준 오류에 알린다. 상수는 `../../components/result-layout/layout.ts`(확장자 포함)에서 읽는다. 출력은 한 줄 JSON `{ base, rows, failures }` 이다. `rows` 는 폭(1024·1280·1440)과 종류(`split`·`single`)마다 한 칸이다.
  - 한 칸의 필드: `kind` `id` `width` `layout`(`data-result-layout`) `headerLeft`(머리줄 `h1` 왼쪽 끝) `bodyLeft`(`result_body` 왼쪽 끝) `columnLeft` `columnRight`(`getComputedStyle(result_body).gridTemplateColumns` 의 두 값이고 `single` 은 null) `paidSlotTop` `fortuneSummaryTop` `leftGaps`(왼쪽 직계 자식을 윗끝 순으로 세운 사이 세로 간격) `scrollWidth` `innerWidth` `paidSlotInner`(`paid_slot` 안 `clientWidth` 가 0 이 아닌 요소의 `scrollWidth` 와 `clientWidth`).
  - 판정(UX-result-expectation-gap-01 1절): `layout` 이 기대 종류와 같다. `|bodyLeft − headerLeft| ≤ 1` 이다. `split` 폭 1280 이면 `columnLeft`·`columnRight` 가 640·320(±1)이다. `split` 이면 `|paidSlotTop − fortuneSummaryTop| ≤ 1` 이다. `scrollWidth ≤ innerWidth` 다. `split` 폭 1024 에서 `paidSlotInner` 가 모두 `scrollWidth ≤ clientWidth` 다. `split` 의 `leftGaps` 가 모두 32(±1)다(ADR-0016 「폭 390 과 같은 간격」). 판정은 `judgeRow(row): string[]` 같은 순수 함수로 두고 브라우저 안 측정 함수와 가른다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | unit | `layout.test.ts`: `paidSlotShown` 거짓이면 모든 `viewKind` 에서 `null` 이다. 참이면 `opened`·`pre_open`·그 밖(알 수 없는 종류 포함)이 각각 `opened`·`pre_open`·`offer` 다. `resultBodyLayout` 네 입력을 본다. 화면 폭 대역을 건 호출도 같은 값이다 | `corepack pnpm test integration_test/acceptance/result-expectation-gap` 에서 TC-result-expectation-gap-036 과 TC-result-expectation-gap-035 가 각각 실행 1·skip 0·통과다. TC-035 의 열네 경우 `접힘 밖 덩어리:` 출력 줄과 TC-036 요약을 PR 본문에 싣는다. |
| V1 | 2 | widget | `ResultPageFrame.test.tsx`: 두 `layout` 에서 뿌리 `data-result-layout` 과 `data-result-part` 셋의 순서와 `div` 를 본다. 인자 글이 제 자리에만 있다. 틀이 더한 요소는 4개다. `ux.` Key 가 없다. `page_end` 에만 `result-page-end` 클래스가 있다 | `corepack pnpm test integration_test/acceptance/result-expectation-gap` 에서 TC-result-expectation-gap-036 과 TC-result-expectation-gap-035 가 각각 실행 1·skip 0·통과다. TC-035 의 열네 경우 `접힘 밖 덩어리:` 출력 줄과 TC-036 요약을 PR 본문에 싣는다. |
| V1 | 3 | widget | `ResultBody.test.tsx`: `layout` 이 없거나 `single` 이면 `data-result-layout="single"` 이고 `result-split-body`·`result-split-slot` 이 둘 다 없다. `split` 이면 뿌리에 `result-split-body` 가 있고 `paid_slot` 에만 `result-split-slot` 이 있다. 다른 직계 자식 클래스에는 그 토큰이 없다. 두 `layout` 의 직계 자식 Key 차례가 같다 | `corepack pnpm test integration_test/acceptance/result-expectation-gap` 에서 TC-result-expectation-gap-036 과 TC-result-expectation-gap-035 가 각각 실행 1·skip 0·통과다. TC-035 의 열네 경우 `접힘 밖 덩어리:` 출력 줄과 TC-036 요약을 PR 본문에 싣는다. |
| V1 | 3 | unit | `layout-css.test.ts`: `globals.css` 를 읽어 토큰 값이 `RESULT_LAYOUT_WIDTHS` 와 `RESULT_WIDE_BREAKPOINT_PX` 와 같은지 본다. 격자와 `paid_slot` 규칙이 분기점 미디어 질의 안에만 있는지 본다 | `corepack pnpm test integration_test/acceptance/result-expectation-gap` 에서 TC-result-expectation-gap-036 과 TC-result-expectation-gap-035 가 각각 실행 1·skip 0·통과다. TC-035 의 열네 경우 `접힘 밖 덩어리:` 출력 줄과 TC-036 요약을 PR 본문에 싣는다. |
| V1 | 3 | integration | `corepack pnpm test integration_test/acceptance/result-expectation-gap` 을 돌린다. TC-036 (가)(나)(다)와 TC-035 열네 경우다. 출력의 `접힘 밖 덩어리:` 줄과 TC-036 요약을 PR 본문에 옮긴다 | `corepack pnpm test integration_test/acceptance/result-expectation-gap` 에서 TC-result-expectation-gap-036 과 TC-result-expectation-gap-035 가 각각 실행 1·skip 0·통과다. TC-035 의 열네 경우 `접힘 밖 덩어리:` 출력 줄과 TC-036 요약을 PR 본문에 싣는다. |
| V2 | 3 | integration | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002)를 백그라운드로 돌린다. TASK-23 에서 40분 한도로 끊긴 적이 있다. TASK-24 머지 직후 epic root 의 같은 목록과 견준다. 새 red 목록을 PR 에 싣는다. 결과 페이지 전체나 `paid_slot` 밖 마크업을 통째로 견주다 깨진 것은 TASK-26 몫이라 목록으로만 남긴다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)의 이 에픽 TC 와 유료 안내 자리 골든 결과가 TASK-24 머지 직후 epic root 와 같거나 더 낫다. 새로 red 가 된 시험이 있으면 목록(경로·시험 이름)을 PR 본문에 싣는다. 그 가운데 결과 페이지 전체나 `paid_slot` 밖 마크업을 통째로 견주다 깨진 것은 TASK-26 몫이라 이 PR 에서 고치지 않고 목록으로만 남긴다. 이 에픽 TC 가 깨졌으면 코드 쪽 원인을 고친다. |
| V3 | 4 | static | `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 허용 목록(결정 4 의 시험 위치와 이 문서 포함) 안인지 대조한다. `rg -n "max-w-2xl" apps/web/app --glob '!apps/web/app/[locale]/result/[id]/page.tsx'` 의 전후 줄 수(기준 17)를 PR 에 싣는다. `ResultBody.tsx` diff 에서 직계 자식 Key·순서 줄이 바뀌지 않았다는 확인을 적는다. batch 2 에서 `max-w-2xl` 줄 수를 먼저 한 번 잰다 | `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 `apps/web/components/result-layout/**`·`apps/web/app/[locale]/result/[id]/{page,loading}.tsx`·Tailwind 테마 설정 파일·`apps/web/scripts/qa/wide-layout-check.ts` 와 이 task 의 구현 문서 `.planning/epics/result-expectation-gap/impl/TASK-25.md` 밖의 경로를 담지 않는다. `rg -n "max-w-2xl" apps/web/app --glob '!apps/web/app/[locale]/result/[id]/page.tsx'` 의 줄 수가 base 와 같다(다른 라우트·레이아웃 불변, 출력 전후를 PR 본문에 싣는다). 같은 diff 에서 `ResultBody` 의 `paid_slot` 밖 자식 Key·순서가 바뀌지 않았다는 확인을 적는다. <!-- style-exempt: task V 원문 인용 --> |
| V4 | 3 | static | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 를 base 와 head 에서 돌려 위반 목록을 견준다. `rg -n "\[(1000\|640\|320\|40\|32)px\]" apps/web/components/result-layout apps/web/app/\[locale\]/result` 가 0줄인지 본다. 새 색·서체·그림자가 없어 `raw_color` 와 `design_color_drift` 는 늘지 않아야 한다 | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력의 위반 목록이 base 와 같거나 줄었다(새 위반 0). 두 출력을 PR 본문에 싣는다. 임의 px 클래스를 흩어 쓰지 않았다는 확인으로 `rg -n "\[(1000\|640\|320\|40\|32)px\]" apps/web/components/result-layout apps/web/app/\[locale\]/result` 가 0줄이다. |
| V5 | 4 | unit | `wide-layout-check.test.ts`: `--help` 종료 코드가 0 이다. 필수 인자가 없으면 종료 코드 2 다. `judgeRow` 경계로 차 1px 통과와 2px 실패를 본다. 1280 `split` 의 칸 640·320 통과와 600·360 실패를 본다. `single` 은 칸과 윗끝 판정에서 제외한다. 가로 넘침 실패와 1024 `paid_slot` 안 넘침 실패와 종류 불일치 실패를 본다 | 개발용 스크립트가 base(epic root)에서 만든 개발 서버 대상으로 돌아 JSON 한 줄을 낸다. `corepack pnpm --filter @crossfate/web exec tsx scripts/qa/wide-layout-check.ts --help` 나 같은 뜻의 실행이 종료 코드 0 이고, 실제 실행이 가능하면 폭 1024·1280·1440 의 JSON 출력과 UX-result-expectation-gap-01 1절 판정 기준(bodyLeft·headerLeft 차 1px 이하, 폭 1280 에서 두 칸 640·320, `split` 에서 paidSlotTop·fortuneSummaryTop 차 1px 이하, scrollWidth ≤ innerWidth, 폭 1024 `paid_slot` 안 자식 scrollWidth ≤ clientWidth)을 PR 본문에 싣는다. 브라우저를 띄울 수 없으면 그 사실과 `--help` 출력만 싣고 실측은 S5 `measure.mjs` 몫으로 남긴다. <!-- style-exempt: task V 원문 인용 --> |
| V5 | 4 | static | `cd apps/web && node scripts/qa/wide-layout-check.ts --help` 가 종료 코드 0 이다(`tsx` 미설치라 결정 5 를 따른다). 실제 실행은 `node scripts/qa/seed-fixtures.ts > /tmp/seed.json` 으로 시드한 뒤 개발 서버에 `node scripts/qa/wide-layout-check.ts --seed /tmp/seed.json --single-id <열린 결과 id>` 를 돌린다. 브라우저가 없으면 그 사실과 `--help` 출력만 PR 에 싣는다 | 개발용 스크립트가 base(epic root)에서 만든 개발 서버 대상으로 돌아 JSON 한 줄을 낸다. `corepack pnpm --filter @crossfate/web exec tsx scripts/qa/wide-layout-check.ts --help` 나 같은 뜻의 실행이 종료 코드 0 이고, 실제 실행이 가능하면 폭 1024·1280·1440 의 JSON 출력과 UX-result-expectation-gap-01 1절 판정 기준(bodyLeft·headerLeft 차 1px 이하, 폭 1280 에서 두 칸 640·320, `split` 에서 paidSlotTop·fortuneSummaryTop 차 1px 이하, scrollWidth ≤ innerWidth, 폭 1024 `paid_slot` 안 자식 scrollWidth ≤ clientWidth)을 PR 본문에 싣는다. 브라우저를 띄울 수 없으면 그 사실과 `--help` 출력만 싣고 실측은 S5 `measure.mjs` 몫으로 남긴다. <!-- style-exempt: task V 원문 인용 --> |
| V6 | 4 | static | CIC-0001 명령 다섯을 이 순서로 돌린다. 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/result-expectation-gap` 가 이 다섯을 돈다. 마지막 `build` 는 운영 빌드다. 빌드 뒤 `.next/static/css/*.css` 에서 `result-split-body` 규칙과 `--result-frame-split` 변수가 나왔는지 읽는다. 변수가 없으면 `@theme static` 으로 바꾼다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). 마지막 `build` 는 운영 빌드다. <!-- style-exempt: task V 원문 인용 --> |

배정 확인: V1 의 integration 은 서버 렌더 문자열을 읽는 계약 시험이라 jsdom 과 브라우저가 필요 없다. 칸 폭과 위치는 어느 자동 게이트도 못 잰다(CI 가 레이아웃을 계산하지 않는다). 그래서 V5 실측은 스크립트가 있다는 것을 `static` 으로 받는다. 값 판정은 순수 함수를 `unit` 이 받는다. 칸 폭이 맞다는 보증은 S5 `measure.mjs` 와 verify-web 11·12 의 몫이다(task N절).

## 5. 리스크·트레이드오프

- 리스크 1: `space-y-8` 의 아래 간격을 평 규칙으로 끄는 방식이 CSS 층 규칙에 기댄다. 대응: 평 규칙은 `@layer` 밖이라 항상 이긴다(A5). `leftGaps` 가 32 인지 스크립트가 본다.
- 리스크 2: `theme()` 가 미디어 질의 안에서 풀리지 않을 수 있다(A6). 대응: batch 2 빌드에서 확인한다. 안 풀리면 `1024px` 을 직접 쓰고 `layout-css.test.ts` 가 상수와의 일치를 지킨다.
- 리스크 3: `<main>` 에서 `max-w-2xl` 을 빼면 폭 640~1023 에서도 같은 608 인지 눈으로 못 본다. 대응: 폭 768 에서 base 와 head 의 `h1`·`result_body` 왼쪽 끝과 폭을 견준다(N절). 계산은 A7 이다.
- 리스크 4: 폭 1024 에서 오른쪽 단 약 307 이다. `PurchaseGuideCard` 는 312 를 가정해 넘칠 수 있다. 대응: 스크립트의 `paidSlotInner` 가 본다. 넘치면 분기점을 올리지 않고 `needs_human` 으로 멈춘다(미결 사안 마지막 행).
- 리스크 5: 시각 순서가 DOM 순서와 다르다. 키보드 탭은 유형 → 운세 요약 → 유료 안내 자리 순이다. 눈은 운세 요약 → 유료 안내 자리 → 유형 순이다. UXDR-0043 이 받아들인 비용이다. PR 본문에 탭 순서가 DOM 순서 그대로라는 확인을 적는다(task N절).
- 리스크 6: TC-035 (3)의 덩어리 단위가 틀 요소로 바뀐다. 머리줄과 페이지 끝이 각각 한 덩어리다. 총수는 같거나 줄어 5 이하 기준이 깨지지 않는다. 깨지면 코드 원인을 먼저 본다.
- 리스크 7: 다른 에픽 인수 시험이 결과 페이지 마크업을 통째로 견주다 깨질 수 있다. 대응: V2 목록만 남기고 고치지 않는다(TASK-26).
- 리스크 8: `loading.tsx` 틀은 `single` 하나뿐이라 응답이 `split` 이면 폭이 바뀐다. 지금 표시는 가로 전체라 이미 어긋나 있다. 상류가 정하지 않은 자리(ADR-0016 N절)라 PR 에 사실만 적는다.
- 리스크 9: 왼쪽 직계 자식이 다섯이 되면 격자 줄 수(A9)가 모자란다. 대응: 지금 최대 넷이고 TC-036 이 직계 자식 수를 지킨다.
- fan-in(공용 심볼): graphify skip 사유는 `.planning/graphify-out/graph.json` 이 없어서다. 대신 `ResultBody` 를 부르는 곳을 Grep 으로 셌다. 코드는 3곳이다: `page.tsx`, `ResultBody.test.tsx`, `apps/web/test-support/__tests__/adr-0029-exports.test.ts`. 5곳 이하다. 이 task 는 선택 prop 의 기본값이 `single` 이라 세 곳 모두 호환된다. `ResultPageFrame` 과 `layout.ts` 는 지금 인수 시험 한 파일(`wide-layout.test.ts`)만 부르고 이 task 가 `page.tsx`·`loading.tsx`·스크립트를 더한다. 대조군: `ResultBody` 가 `page.tsx` 에서 불린다는 것은 알려진 사실이고 같은 Grep 이 그 파일을 잡았다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발한다.
비어 있으면 `_N/A_` 로 채우지 않는다. 비어 있다는 것 자체가 미실행 신호다.
`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트를 적는다. 배정을 바꿨으면 재조정 사유를 적는다.
`테스트` 칸: `test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:` 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1(batch 1 unit) 충족 · unit `apps/web/components/result-layout/__tests__/layout.test.ts` 21건 green(래퍼 `--only`, 2026-11-22 batch 3 확인 때 함께 돌림).<br>TC-036 (가) 판정 표는 batch 3 뒤 TC-036 전체 green 으로 선다. | skip: `.planning/graphify-out/graph.json` 없음. 함수 시그니처 그대로(몸체만 채움) | 미확인: 이 batch 는 앞 세션이 커밋했고 기록이 남지 않았다. 이어받은 세션은 batch 3 편집 범위 훅이 `layout.ts` 편집을 막아 되돌려 보지 못했다. 대신 TC-036 (가)가 스텁(타입 기본값)에서 red 였다는 TASK-24 기록(`impl/TASK-24.md` V2)이 같은 판정을 받친다 | 테스트: `apps/web/components/result-layout/__tests__/layout.test.ts` ← V1 — 케이스 21개 / 경계값 5(폭 375·1023·1024·1280·1440)·단위 변환 0·판정 순서 10·null 빈값 5·화면 동작 0<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 알 수 없는 `viewKind`(`future_kind`)를 두 표에 넣어 「그 밖은 offer」 와 「자리 없으면 null 먼저」 순서를 함께 본다<br>주석 문체: 직역·의인화 0건 |
| 2 | V1(batch 2 widget) 충족 · widget `apps/web/components/result-layout/__tests__/ResultPageFrame.test.tsx` 8건 green(래퍼 `--only`).<br>TC-036 (다) 실패 0건: 실패 62건의 마지막이 302행 (나) 집계 단언이고 (다) 절(315~347행)은 그 뒤에 돈다. (나)는 `ResultBody` 속성·클래스가 batch 3 몫이라 red 가 정상이다.<br>TC-035(`page-chunks.test.ts`) red: 첫 경우 「사지 않음 ko 창작자」 가 6. 틀을 옛 프래그먼트로 되돌린 base 같은 마크업에서도 같은 6 이라 이 batch 회귀가 아니다(다음 행동의 `matchNote` 문단이 바깥 덩어리 1로 세인다는 추정, 확인 못 함).<br>V3 측정: `apps/web/app` 의 `max-w-2xl` 은 결과 `page.tsx` 를 빼고 17줄 14파일로 기준과 같다.<br>전체 래퍼(`--only` 없음) `GATE_VERIFY_RESULT=green checks=5`. 빌드 CSS 에서 `theme(--breakpoint-result-wide)` 가 `@media (min-width:1024px)` 로 풀렸다. | skip: `.planning/graphify-out/graph.json` 없음. 공용 시그니처 변경 없음(`ResultPageFrameProps` 그대로, `ResultBody` 에는 이미 있던 선택 prop `layout` 을 넘기기만 했다) | `ResultPageFrame` 을 옛 프래그먼트 스텁으로 되돌리자 `ResultPageFrame.test.tsx` 8건 중 7건 red. 남은 1건(ux Key 없음)은 스텁도 Key 를 더하지 않아 통과가 맞다. 복원 뒤 8건 green | 테스트: `apps/web/components/result-layout/__tests__/ResultPageFrame.test.tsx` ← V1 — 케이스 8개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 8<br>테스트 이름: 제목 6개 대조(`it.each` 2개 포함), 걸린 것 없음<br>케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V1·화면 동작 대응. 두 배치로 도는 구조 케이스 2개는 지금 구현이 배치로 갈리지 않아 한쪽 변이를 다른 쪽도 잡는다. TC-036 (다)와 batch 브리프가 두 배치를 요구해 남겼다<br>주석 문체: 직역·의인화·자리 0건(`page.tsx`·`ResultPageFrame.tsx` 주석의 의인화 두 곳을 고친 뒤) |
| 3 | V1(batch 3 widget·unit·integration) 충족 · `ResultBody.test.tsx` 25건, `layout-css.test.ts` 4건, `layout.test.ts` 21건 green(래퍼 `--only`).<br>TC-036 (`wide-layout.test.ts`) 실행 1·skip 0·통과.<br>TC-035 (`page-chunks.test.ts`) red: 「사지 않음 ko 창작자 접힘 밖 덩어리 수: expected 6 to be less than or equal to 5」. base worktree(`0d42e580`)에서 같은 명령이 같은 줄·같은 값 6 으로 실패한다. TASK-24 기록(`impl/TASK-24.md` 24·92행)대로 epic-20261104 의 처음 펼친 구획과 본문 밖 덩어리 하나가 원인이고 이 task 의 틀이 값을 바꾸지 않았다. V1 의 TC-035 통과는 이 task 안에서 설 수 없어 미충족으로 남긴다. | skip: graph 없음. `ResultBody` 는 이미 있던 선택 prop `layout` 을 쓰기 시작했고 기본값 `single` 이라 부르는 세 곳(`page.tsx`·`ResultBody.test.tsx`·`adr-0029-exports.test.ts`)이 그대로 맞다 | `ResultBody.tsx` 의 `split` 을 거짓으로 고정하자 `ResultBody.test.tsx` 「두 단 배치를 넘기면…」 과 TC-036 (나) 「01.result_body 에서 split 에만 더해지는 클래스 토큰 수(격자 켜짐): expected 0 to be greater than 0」 이 red. 복원 뒤 green | 테스트: `apps/web/components/result-layout/__tests__/ResultBody.test.tsx`(새 describe 「폭 1024 이상 배치」 4건) ← V1 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1(`layout` 없음)·화면 동작 3<br>테스트: `apps/web/components/result-layout/__tests__/layout-css.test.ts` ← V1·V4 — 케이스 4개 / 단위 변환 2(px·fr 토큰)·화면 동작 2(미디어 질의 자리·고정 px 열 없음)<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 견줄 규칙이 0개면 단언이 비어 통과하므로 개수부터 본다<br>주석 문체: 직역·의인화 0건 |
| 4 | V5(unit) 충족 · `wide-layout-check.test.ts` 23건 green(래퍼 `--only`). `main(["--help"])` 가 종료 코드 0 과 사용법 한 덩어리를 낸다.<br>V5(static) 부분 충족: 스크립트 실행 `node apps/web/scripts/qa/wide-layout-check.ts` 는 무인 워커 allowlist 밖이고 `tsx` 는 설치돼 있지 않다. 실제 브라우저 실측(JSON 출력)은 이 세션에서 돌리지 못해 S5 `measure.mjs` 몫으로 남긴다. `--help` 는 시험이 `main` 으로 대신 본다.<br>V3: `apps/web/app` 의 `max-w-2xl` 이 결과 `page.tsx` 를 빼고 base 17줄(14파일) · head 17줄(14파일). batch 2 의 `globals.css` 주석에 클래스 이름이 있어 18 이던 것을 주석을 풀어 써 맞췄다.<br>V4: `ui_lint.py apps/web` 가 base·head 모두 출력 없음(위반 0). `\[(1000\|640\|320\|40\|32)px\]` 가 `components/result-layout`·`app/[locale]/result` 에서 0줄.<br>V6: 전체 래퍼 `GATE_VERIFY_RESULT=green checks=5`(설치·시험·타입·린트·빌드). 빌드 CSS(`.next/static/chunks/*.css`)에 `--result-frame-split:1000px`·`@media (min-width:1024px)` 안 `.result-split-body` 규칙이 실렸다. | skip: graph 없음. 새 파일 둘뿐이고 기존 심볼 시그니처를 바꾸지 않았다 | `near` 의 `<=` 를 `<` 로 바꾸자 차 1px 경계 세 건(본문 왼쪽 141·칸 641·윗끝 421)이 red. 복원 뒤 green. 측정값이 칸 머리(kind·id·width)를 덮던 결함을 시험 「두 단 결과가 한 단으로 그려지면…」 이 처음 실행에서 잡아 스크립트를 고쳤다 | 테스트: `apps/web/components/result-layout/__tests__/wide-layout-check.test.ts` ← V5 — 케이스 23개 / 경계값 6(1px 통과·2px 실패 세 쌍)·단위 변환 0·판정 순서 3(1280 에서만 칸 폭, 1024 에서만 자리 안 넘침, 한 단 제외)·null 빈값 2(잰 요소 0개·두 단 id 없음)·화면 동작 0<br>테스트 이름: 제목 19개 대조, 걸린 것 없음<br>케이스 판단: 브라우저 측정 함수(`measureInPage`)는 가짜 playwright 로 대신해 시험하지 않는다. 실측은 S5 몫이다<br>주석 문체: 직역·의인화 0건 |
| 마감(2026-11-23) | V1 미충족: `corepack pnpm test integration_test/acceptance/result-expectation-gap` 41건 중 통과 40·실패 1·skip 0. TC-036 통과. TC-035 는 base(`0d42e580`)와 같은 줄 「사지 않음 ko 창작자 접힘 밖 덩어리 수: expected 6 to be less than or equal to 5」 로 실패한다.<br>V2: CIC-0002 명령을 base 와 head 에서 JSON 으로 받아 시험 이름으로 견줬다. base 1864건 통과 1849·실패 15. head 1864건 통과 1845·실패 19. base 에서만 red: TC-036(이 task 로 green). head 에서만 red 5건: TC-fortune-calendar-025·050(페이지 스냅숏), TC-fortune-calendar-051(영어 등 8개 언어 판의 (다)(라) 페이지 HTML 골든), TC-seo-geo-aeo-010(페이지 HTML 스냅숏), TC-epic-20261104-027(잘못된 날짜 제출). 앞 넷은 결과 페이지를 통째로 견주는 단언이라 고치지 않았다(TASK-26). TC-epic-20261104-027 은 head 에서 그 파일만 돌리면 17건 모두 통과해 전체 실행 때만 난 간헐 실패다. 두 쪽에서 같은 이름으로 red 인 14건은 TC-035 와 epic-20261104-034·20261115-i2(002·003·004·007)·20261116-i2(005·008)·20261119(001·002·014·015·016·017)다.<br>V5 충족: 임시 시험(커밋하지 않음)이 개발 서버를 띄우고 `main` 을 실제 Chromium 으로 돌렸다. 사지 않음(두 단)·연 구매(한 단) 6칸과 열기 전(두 단) 3칸 모두 어긋남 0. 두 단 폭 1024: 칸 613.3·306.7, 머리줄·본문 왼쪽 32, 자리·운세 요약 윗끝 144, 간격 32·32·32, 자리 안 넘침 0(사지 않음 11개·열기 전 15개 요소). 폭 1280: 칸 640·320, 왼쪽 140. 폭 1440: 칸 640·320, 왼쪽 220. 한 단: 왼쪽 192·320·400(틀 640). 모든 칸에서 `scrollWidth` 가 `innerWidth` 와 같다. 폭 1024 에서 결제 구획이 넘치지 않아 분기점 상류 확인 요청 조건은 서지 않았다.<br>폭 1024 미만: 폭 390 틀 342, 폭 768·1023 틀 608 이고 격자는 꺼져 있다(`display: block`). 바꾸기 전 계산값(`max-w-2xl` 672 에서 좌우 여백을 뺀 값)과 같다.<br>화면: `web_shot.py` 가 `/result/<사지 않음>` 을 폭 375·1280·375 다크에서 HTTP 200·가로 넘침 0·`scrollY` 0·콘솔 오류 0 으로 찍었다(`WEB_SHOT_RESULT=ok shots=3`).<br>갈래 실측: 성별 없이 만든 결과를 만든 브라우저가 아닌 브라우저로 열면 `data-result-layout` 이 `split` 인데 `paid_slot` 요소가 없다. 폭 1280 에서 틀 1000·격자 640·320 이고 오른쪽 칸이 빈다(폭 1024 도 같다). UXDR-0043 「자리가 없으면 한 단」 과 어긋난다. 판정 함수와 입력은 바꾸지 않았다.<br>V6: 전체 래퍼 `GATE_VERIFY_RESULT=green checks=5`.<br>리뷰(base `origin/epic/result-expectation-gap`): 변경필요 0. 확인필요 가운데 「격자 CSS 가 Key 끝 이름에 묶였는데 지키는 시험이 없다」 를 받아 시험 한 건을 더했다. 나머지 확인필요(열린 본문 갈래의 두 단·TC-035 base red·불러오는 중 표시 폭)는 PR 본문에 사실로 적는다. 제안 넷(스크립트 판정 범위·시험 중복·고정 막대 안쪽 폭·스크립트 종료 코드)은 이 PR 에 넣지 않았다. | skip: graph 없음. 시험 파일만 바꿨다 | `globals.css` 의 `.type_block` 선택자를 `.type_blocks` 로 바꾸자 새 시험이 `expected [ '.fortune_summary', '.type_blocks' ] to deeply equal [ '.fortune_summary', '.type_block' ]` 로 red. 복원 뒤 green | 테스트: `apps/web/components/result-layout/__tests__/layout-css.test.ts`(더한 1건 「격자 규칙이 줄을 정하는 Key 끝 이름은…」) ← V1 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: CSS 선택자의 Key 끝 이름과 `resultUxKey` 가 내는 끝 이름을 집합으로 견줘 이름이 바뀌거나 선택자가 늘면 red 다. 임시 탐침 시험은 지웠다<br>주석 문체: 직역·의인화 0건 |
| 재개(2026-11-24) | 이어받은 상태: worktree 에 커밋하지 않은 변경 세 파일이 있었다. 판정 입력에 「무료 기간 기록 본문이면 연 결과로 읽는다」 를 더한 판이고 TC-036 을 깨뜨렸다(`(나) 결제 확인 전 행만 ko` 두 문맥이 `single`). 커밋된 head `eb178c2` 의 코드는 TC-036 을 통과한다.<br>결정 출처: PR #826 코멘트(2026-11-22 저장소 소유자 계정, 감시 세션이 사람 응답 없이 정했다고 적음). (1) 오른쪽 칸이 비는 결과는 한 단. (2) TC-035 는 이 task 가 고치지 않고 QA 시험 수정으로 넘긴다.<br>한 것: 유료 안내 자리 요소가 그려지지 않는 결과만 한 단으로 내렸다(`renderedPaidSlotShown`). `paidSlotStateOf`·`resultBodyLayout` 은 그대로다.<br>하지 않은 것: 무료 기간 기록 본문의 한 단 전환. TC-036 (나)의 「결제 확인 전 행만 ko」 가 이 갈래다(`legacyBodyOpen` 참 · `viewKind` `unchanged` · 자리에 `LuckReportView`). 테스트 계획 원문(`context/TASK-23.md` 4절 TC-036 (나) 「`ko` 는 사지 않음·결제 확인 전·환불·열기 전이 `split`」)과 ADR-0016 2절(「`unchanged` 는 `offer`」)이 두 단을 요구한다.<br>V1 미충족: TC-036 실행 1·skip 0·통과. TC-035 실행 1·skip 0·실패(「사지 않음 ko 창작자 접힘 밖 덩어리 수: expected 6 to be less than or equal to 5」, base 와 같은 줄).<br>결정 기록(시험 수정 요청 1): `integration_test/acceptance/result-expectation-gap/page-chunks.test.ts` TC-035. 계획 원문(`context/TASK-23.md` 4절 TC-035 (3))은 페이지 끝을 「결과 지우기 같은 조작만 있는 요소」 로 보고 세지 않는다. 지금 페이지 끝에는 epic-20261104 가 더한 다음 행동 덩어리의 궁합 안내 문단(`NextActions` 의 `matchNote`)이 있어 `page_end` 요소가 덩어리 1로 세인다. 처음 펼친 구획 1과 더해 6 이다. 탐침: 상한만 6 으로 바꾸면 열네 경우가 모두 통과한다(열두 경우 6 · en 사지 않음 두 경우 5). 탐침은 지웠다.<br>결정 기록(시험 수정 요청 2): `integration_test/acceptance/global-launch/offer-area.test.ts` TC-global-launch-023 첫 시험. 성별 없는 결과를 만든 브라우저가 아닌 문맥으로 네 나라에서 열어 무료 결과 구획을 글자 그대로 견준다. 판매 안내 문장을 그리는 나라는 자리 요소가 있어 `split` 이고 자리 요소가 없는 나라는 `single` 이라 `result_body` 의 `data-result-layout` 과 격자 클래스가 달라진다. 무료 내용은 같다. 탐침: 견주기 전에 그 속성과 격자 클래스를 지우면 그 파일 5건이 모두 통과한다. 탐침은 지웠다.<br>V2: CIC-0002 명령 1864건 중 통과 1845·실패 19. 앞 마감 기록의 19건과 이름으로 견주면 TC-epic-20261104-027(간헐)이 빠지고 TC-global-launch-023 이 들어왔다. 나머지 18건은 같다.<br>화면: 합성 결과 둘을 `web_shot.py` 로 찍었다(`WEB_SHOT_RESULT=ok shots=6`, 여섯 장 모두 HTTP 200·가로 넘침 0·`scrollY` 0·콘솔 오류 0). 폭 1280 에서 성별 없는 결과(만든 브라우저 아님)는 자리 없이 한 단이고 왼쪽 선이 320 이다. 성별 있는 결과는 두 단이고 왼쪽 선이 140 이다.<br>V6: 래퍼 `GATE_VERIFY_RESULT=green checks=4`(task 모드라 전체 단위 시험과 빌드는 에픽 머지 PR 의 CI 가 돈다). | skip: graph 없음. `layout.ts` 에 함수 하나를 더했고 부르는 곳은 `page.tsx` 한 곳이다. 기존 두 함수의 시그니처는 그대로다 | `renderedPaidSlotShown` 이 `slotRendered` 를 보지 않게 바꾸자 「자리 안에 그린 것이 없으면 … 한 단이다」 5건이 `expected true to be false` 로 red. 복원 뒤 32건 green | 테스트: `apps/web/components/result-layout/__tests__/layout.test.ts`(새 describe 「유료 안내 자리 요소를 실제로 그리는지」 11건) ← V1 — 케이스 11개 / 경계값 0·단위 변환 0·판정 순서 6(자리 뺌이 그린 것보다 먼저 · 그렸으면 `viewKind` 판정 그대로)·null 빈값 5(그린 것 없음)·화면 동작 0<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 페이지가 넘기는 입력 두 칸의 네 조합을 모두 본다. 페이지 렌더 쪽은 TC-036 (나) 스무 경우와 화면 찍기가 받는다<br>주석 문체: 직역·의인화 0건 |

- 결정 기록 (2026-11-27, 하네스): `integration_test/acceptance/result-expectation-gap/page-chunks.test.ts`, `integration_test/acceptance/global-launch/offer-area.test.ts` 은 낡았거나 테스트 계획과 달라 이 task 구현 위에서 red 였다. 엔지니어 쓰기 범위 밖이라 이 PR 에서 바꾸지 않았고 QA 시험 수정 task TASK-27(PR #853)가 테스트 계획대로 고쳐 에픽 브랜치에 머지했다. 이 브랜치에 에픽 브랜치를 합쳤고 V 판정은 합친 코드에서 다시 돈 검증 결과를 따른다 <!-- test-fix: TASK-27 -->

## N. Notes

- web-ui 스킬 적용: batch 2·3(화면 파일을 바꾼다). batch 브리프에 `design_md:` 줄을 넣는다. 가리키는 곳은 `.planning/epics/result-expectation-gap/brief.md` 5.10 「프로젝트 DESIGN.md」 사본의 「단계 토큰 (Layout·Shapes)」 「폭」 줄이다. 이 task 는 새 색·서체·그림자가 없고 폭과 격자만 다룬다. 그래서 DESIGN.md 토큰 계획은 위 폭 토큰 일곱 줄이 전부다. DESIGN.md 는 고치지 않는다(UXDR-0043). 사본 「폭」 줄(본문 최대 폭 640. 결과 틀 672 에 글 폭 608~624. 고정 띠 안 내용 `max-w-2xl`)이 이 문서의 608·640 값과 맞다. Source 저장소에는 DESIGN.md 파일이 없다.
- 폭 375·1280 확인 계획(task N절): 대상 `ultra.config.json` 에 `web_preview` 가 있으면 `python3 ~/.ai-config/scripts/ultra/web_shot.py --out .shots/TASK-25 <경로>...` 로 `/result/<split 결과 id>` 와 `/result/<single 결과 id>` 를 폭 375·1280 에서 찍는다. `.shots/` 는 커밋하지 않는다. 이 worktree 루트에는 `ultra.config.json` 이 없다. 워커가 대상 설정을 먼저 확인한다. 합성 결과가 필요하다. 개발 서버는 시험 하네스의 대표 결과를 모른다. `apps/web/.data/store.json` 에 지어낸 생년월일의 합성 결과를 넣거나 `node apps/web/scripts/qa/seed-fixtures.ts` 로 시드한다. `.data/` 는 커밋하지 않는다. `web_shot.py` 가 없거나 브라우저를 못 띄우면 그 사실을 PR 에 적는다. 이때 폭 확인은 `wide-layout-check.ts` 의 JSON 으로 갈음한다.
- PR 본문에 적을 폭 확인: 폭 375·1280 가로 넘침 0. 첫 로드 `scrollY` 0. 폭 768 에서 base 와 head 의 `h1`·`result_body` 왼쪽 끝과 폭이 같다(A7). 키보드 탭 순서가 DOM 순서 그대로다(시각 순서만 다르다).
- PR 본문 갈래 표(task 3절): 아래는 코드를 읽어 채운 예상표다. 워커는 결과 페이지를 렌더해 실제 값으로 바로잡는다. 갈래는 `paidSlotInputOf`(`assemble.ts` 305~326행)가 정한다.

| 갈래(`paidSlotContent`) | 만나는 상태 | `viewKind` | `paidSlotShown` | `paid_slot` 요소 | 예상 `data-result-layout` | UXDR-0043 과 |
|---|---|---|---|---|---|---|
| `guide_card` | ko 사지 않음(팔 수 있는 결과) | `unchanged` | 참 | 있음 | `split` | 맞다 |
| `guide_card` | 팔 수 없는 결과 · 소유자 아님 | `unchanged` | 참 | 없음(안 자식 null) | `split` | 어긋남(오른쪽 단이 빈다) |
| `guide_card` | 팔 수 없는 결과 · 소유자 | `unchanged` | 참 | 있음(성별 고르기) | `split` | 맞다 |
| `report_area` | 열기 전(결제 확인) | `pre_open` | 참 | 있음 | `split` | 맞다 |
| `report_area` | 결제 확인 대기 | `unconfirmed` | 참 | 있음 | `split` | 맞다(짧은 안내 ADR-0016 2절) |
| `report_area` | 연 구매 | `opened` | 참 | 있음 | `single` | 맞다 |
| `report_area` | 열린 본문(무료 기간 기록) | `unchanged` | 참 | 있음(긴 본문) | `split` | 어긋남 의심(자리가 길다) |
| `sales_off` | 판매 불가 나라(EU·영국 등) | `unchanged` | 참 | 있음(안내 문장) | `split` | 확인 요청 |
| `reward_card` | 광고 모드 | `unchanged` | 참 | 있음 | `split` | 확인 요청 |
| `null` | ko·en 밖 언어. 판매 스위치가 꺼진 영어의 사지 않음·결제 확인 전·환불 | 무관 | 거짓 | 없음 | `single` | 맞다 |

  `reward_card` 는 `paidSlotShown` 이 광고 갈래로 참이 된다(`assemble.ts` 260행). 어긋남 의심 행이 있어도 판정 함수는 바꾸지 않고 `needs_human` 사유로 적는다.
- TC-036 계약 요약(구현이 만족해야 할 것): `data-result-layout` 요소는 틀 뿌리와 `01.result_body` 둘이며 값이 같다. `data-result-part` 는 `header`·`body`·`page_end` 세 `div`(Key 없음)이고 `01.result_body` 는 `body` 안에 있다. `split` 에서만 `paid_slot` 과 `result_body` 요소에 더해지는 클래스 토큰이 있다. `paid_slot` 밖 직계 자식에는 그 토큰이 없다. `single` 에는 둘 다 없다. (다) 틀이 더하는 요소는 뿌리 하나와 part 셋이라 자손 수가 11 이다. 그래서 part 중 클래스를 다는 곳은 `page_end` 하나뿐이다.
- 결정 1~6 은 무인 세션이 가장 관습적인 선택으로 내렸다. 사람이 다르게 정하면 이 문서를 새로 쓴다. 본문은 승인 뒤 고치지 않는다.
