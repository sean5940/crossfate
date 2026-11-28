# TASK-23·24·25·26 설계 사본 — 폭 1024 이상 배치(UXDR-0043)

이 파일은 2026-11-21 S4a 재진입에서 새로 둔 TASK-23(엔지니어, 스텁)·TASK-24(QA, TC-036 작성)·TASK-25(엔지니어, 구현)·TASK-26(QA, 다른 에픽 단언 맞추기)이 따르는 상류 원문 사본이다. 워커는 Product 를 읽지 못하므로 여기 옮겼다. 아래 2절 이후와 `context/TASK-0a.md`·`context/TASK-0b.md`·`context/TASK-22.md` 가 다르면 이 파일의 해당 절이 이긴다(폭 배치에 한해서).

## 1. 입력 sha256 (입력 매니페스트 created 2026-11-21T22:14:44+0900)

| Product 경로 | git blob | sha256 |
|---|---|---|
| decisions/adr/0016-result-page-assembly.md | 4ad1000ec765255dff41e79a4b7a64abc7e891de | 244a56d03a889df5f265f100abe3ee59f055021269241a6a0e6e50a3f29e67c1 |
| decisions/adr/0020-deployment.md | 29f2d4fd21dfb875c94a8c95b624a2647d4f74dd | 3b617157a77418796bb340bb060383a6b9d179b07a574d0123bc6ff5cedfa764 |
| epics/result-expectation-gap/test-plan.md | ed3fc3b45a2acf7ac3122645b30ae392f174fa36 | 298cef95a21fec0e55b636bb3e01ae4c155fccc8ade2a82854ae900e5ca1da1b |
| decisions/uxdr/0043-wide-layout.md | 5895aa504440ac2e36eb4350ad76942576332d48 | 59c0659a72f9f36643699dda3e49d65350f8ca344b85235fea983185733fcb91 |
| epics/result-expectation-gap/ux/screens/UX-result-expectation-gap-01.md | 228e62e19548c911e4aa85063fa07ee812049118 | 8ccfbe3c8275b70e3bd07bedf3703c12b73866249ffd426a8ceacba0de422636 |

앞 판(`context/TASK-0a.md` 1절)의 blob 은 ADR-0016 `04b3111…`, ADR-0020 `03f69fa…`, 테스트 계획 `0964bf5…` 이다. PRD·ADR-0017~0019·UXDR-0020 은 같다. 바뀐 곳은 폭 1024 이상 두 단 배치(UXDR-0043)를 더한 것뿐이다: ADR-0016 1절·2절 「폭 1024 이상 배치」·3절 리스크 둘·6절(`layout.ts`·`ResultPageFrame.tsx`·`wide-layout-check.ts`·`ResultBodyProps.layout`·`page.tsx` 주석·`loading.tsx` 주석)·N절, ADR-0020 7절 「화면 폭은 두 job 이 정하지 않는다」, 테스트 계획 1절·4절·5절·TC-036 신설·TC-035 (3)·N절 21.

## 2. ADR-0016 원문(폭 배치 줄)

2절 결정 문장 끝:

> 폭 1024 이상의 두 단 배치(UXDR-0043)는 요소를 더하거나 순서를 바꾸지 않는 CSS 격자로만 하고, 두 단인지 한 단인지는 유료 안내 자리의 구매 상태 하나에서 서버가 정해 `data-result-layout` 속성(`split`·`single`)으로 내보낸다.

2절 「폭 1024 이상 배치」:

- 폭 1024 이상 배치(UXDR-0043, UX-result-expectation-gap-01 1절 「폭 1280 구성」, 02·03 의 「폭 1280」 줄). 구현은 CSS 격자이고 DOM 은 바꾸지 않는다.
  - 두 단·한 단 판정(`resultBodyLayout`, 순수 함수). 입력은 유료 안내 자리의 상태 `PaidSlotState | null` 이다. 자리가 없으면(`paidSlotShown` 거짓, UXDR-0020) `null`, 있으면 `getReportView('luck-deep', …)` 의 상태로 `unchanged`·그 밖의 사기 전 표시(엑심베이 확인 대기 `unconfirmed` 포함)는 `offer`, `pre_open` 은 `pre_open`, `opened` 는 `opened` 다(`paidSlotStateOf`). `offer`·`pre_open` 이면 `split`, `opened`·`null` 이면 `single` 이다. 옆에 둘 자리가 없거나(null) 본문이 길면(opened, 섹션 본문을 접지 않는다) 한 단이고 이때 자리가 있으면(opened) 단 안 운세 요약 바로 아래, 곧 모바일 순서 그대로다. 구매 상태·언어 판·브라우저 문맥(창작자 여부)이 같으면 값이 같다. 판정에 화면 폭을 쓰지 않는다(폭은 CSS 가 건다).
  - 속성. 같은 값을 `ResultPageFrame` 뿌리와 `result_body` 요소에 `data-result-layout` 으로 낸다. UX Key 가 아니라 시험과 CSS 가 쓰는 속성이다(UXDR-0043: 새 Key 를 더하지 않는다). 이 값으로 CSS 가 갈리므로 요소 위치(몇 번째 자식)에 기대는 선택자를 쓰지 않는다. 유료 안내 자리와 나머지 자식은 각자의 `data-ux-key`(`paid_slot` 등)로 잡는다. 그래서 ADR-0029 가 나중에 직계 자식 순서를 유형 먼저로 바꿔도 오른쪽 단에 가는 것은 `paid_slot` 뿐이다. 그때 오른쪽 단 윗끝은 왼쪽 단 첫 자식의 윗끝에 맞춘다(이 에픽 순서에서는 운세 요약).
  - 틀. 새 서버 컴포넌트 `ResultPageFrame` 이 머리줄·결과 본문(`ResultBody`)·페이지 끝 요소를 한 틀로 감싸고 각각을 `data-result-part`(`header`·`body`·`page_end`, Key 아님)가 붙은 `div` 에 둔다. 틀 밖은 바꾸지 않는다. 틀 폭은 폭 1024 이상에서 `split` 이면 1000(본문 칸 폭 `min(1000, 화면 폭 − 64)`), `single` 이면 640 이고 둘 다 가운데이며 좌우 여백은 32 이상이다. 머리줄 글자와 본문 왼쪽 끝은 틀의 같은 왼쪽 선에서 시작하고, 페이지 끝 요소는 같은 왼쪽 선에서 시작해 왼쪽 단 폭을 넘지 않는다. 폭 1024 미만은 지금 틀(폭 672 틀, 한 열) 그대로다.
  - 격자(`split`, 폭 1024 이상만). 두 칸은 `minmax(0, 2fr)` 와 `minmax(0, 1fr)` 이고 단 사이는 40 이다. 틀 1000 에서 640·320 이 되고 틀이 960(화면 폭 1024)이면 약 613·307 이다. 고정 px 열을 쓰지 않는다(화면 폭 1024~1063 에서 가로로 넘친다). `paid_slot` 은 오른쪽 칸 첫 줄에 놓고 왼쪽 단 자식이 차지하는 줄 전부에 걸치며 남는 높이를 받는 마지막 줄 하나를 둔다. 그래서 오른쪽 자리가 왼쪽보다 키가 커도 왼쪽 덩어리 사이 세로 간격은 폭 390 과 같고(간격은 줄 사이 gap 대신 덩어리 위쪽 여백으로 준다. 걸친 빈 줄에 gap 이 붙지 않게 하려는 것이다) 자리가 윗끝에 붙는다. 오른쪽 자리는 따라다니지 않는다(UXDR-0043 대안 B). 오른쪽 단에는 `paid_slot` 밖의 것을 두지 않고 남는 면에는 바탕만 둔다.
  - 값. 틀 1000·640, 칸 640·320, 단 사이 40, 좌우 여백 32 와 분기점 1024 는 Tailwind 테마 토큰으로 둔다(`ui-quality.md` 규칙 13: 임의 값을 클래스에 흩어 쓰지 않는다). 새 색·서체·그림자를 더하지 않는다(`ui_lint` 의 `design_color_drift`·`raw_color` 를 늘리지 않는다). 분기점 상수 `RESULT_WIDE_BREAKPOINT_PX = 1024` 는 시험이 값을 그대로 읽는 자리다.
  - 읽는 순서. 문서 순서와 탭 순서는 DOM 순서 그대로이고 시각 순서는 `split` 에서 운세 요약(왼쪽) → 유료 안내 자리(오른쪽) → 유형(왼쪽 아래)으로 다르다. UXDR-0043 이 받아들인 비용이다.
  - 불러오는 중 표시(`loading.tsx`)는 응답 전이라 구매 상태를 모르므로 `single` 틀 안에 둔다(두 단 흉내 없음). 응답이 `split` 이면 틀 폭이 바뀐다. 이 전환은 UX-result-expectation-gap-01 loading 이 정하지 않은 자리이고 N절에 적었다.
  - 결제 막대(고정 구매 막대, DESIGN.md Components)·동의 띠의 안 내용 폭(`max-w-2xl` 가운데)은 바꾸지 않는다. 막대가 결제 구획이 보이면 숨는 규칙(UXDR-0043 대안 B 거절 근거)은 그대로다.
  - 개인정보 처리방침(UX-result-expectation-gap-04)은 약관 페이지의 기존 한 단(폭 640)을 그대로 쓰므로 이 결정이 닿지 않는다.
  - 코드 위치와 CI. 틀 폭을 정하는 기존 코드(루트·`[locale]` 레이아웃에 있는 `max-w-2xl`)가 결과 페이지 밖 라우트도 감싸면 그 틀을 고치지 않고 틀 컴포넌트에 선택 prop(기본값 = 지금 폭)을 더해 결과 페이지만 넓은 틀을 넘긴다. 다른 라우트의 렌더가 바뀌면 안 된다(TASK-0a 가 틀이 있는 파일과 쓰는 라우트를 N절에 적는다). CI(CIC-0002)는 jsdom 이라 칸 폭·위치를 재지 못한다. 필수 게이트 시험은 `resultBodyLayout`·`paidSlotStateOf` 의 값, `data-result-layout` 속성과 `result_body` 직계 자식 수·순서가 바뀌지 않음(AC-result-expectation-gap-001·026 의 같은 단언), 오른쪽 단으로 가는 요소가 `paid_slot` 하나뿐임을 마크업으로 본다. 폭 1024·1280·1440 의 칸 폭·왼쪽 선·윗끝·가로 넘침 0 은 개발용 스크립트 `apps/web/scripts/qa/wide-layout-check.ts`(Playwright, `first-view-check.ts` 와 같은 바탕, 저장소를 쓰지 않는다)가 `getBoundingClientRect` 로 재고 CI 에서 돌지 않는다. 스크립트 사용은 S5 화면 실측과 같은 때다.

2절 「기존 인수 시험 맞추기」 가운데 폭 줄:

> 폭 1024 이상 배치(UXDR-0043)는 결과 페이지 마크업의 바깥을 바꾼다. 틀 컴포넌트와 `data-result-layout`·`data-result-part` 속성, `paid_slot`·`result_body` 요소 자신의 클래스가 더해진다. 유료 안내 자리 안 마크업은 바꾸지 않는다. 그래서 AC-result-expectation-gap-007 의 골든(자리 안 표시가 바뀌기 전과 같다)은 자리 안쪽 마크업으로 견주는 한 그대로 서고, 결과 페이지 전체나 `paid_slot` 요소 바깥 마크업을 통째로 견주는 기존 단언(이 에픽·fortune-calendar·seo-geo-aeo 인수 시험)만 이 task 가 새 속성·클래스를 담은 마크업으로 맞춘다. TASK-0a 가 그런 단언 목록을 N절에 적는다. 단언의 뜻(무엇이 페이지에 있는가·순서·개수)은 바꾸지 않는다.

3절: 폭 1024 이상 두 단은 CI 가 칸 폭·위치를 재지 못해 개발용 스크립트와 S5 화면 실측에 기댄다. 필수 게이트는 판정 값·속성·DOM 순서만 지킨다. 리스크 둘: (1) 폭 1024~1063 에서 틀(1000)+여백이 화면보다 넓음 → 칸을 `minmax(0, …fr)` 로 두고 틀 폭을 `min(1000, 화면 폭 − 64)` 로 한다. (2) 폭 1024 에서 오른쪽 단(약 307)이 폰의 자리 폭(312)보다 좁아 결제 구획 안이 넘침 → 스크립트가 폭 1024 에서 `paid_slot` 안 자식 `scrollWidth <= clientWidth` 를 본다. 넘치면 분기점을 올리는 선택지가 있지만 UXDR-0043 이 정한 1024 를 이 에픽이 바꾸지 않고 ADR-0016 N절 상류 확인 요청으로 올린다.

6절(폭 배치 시그니처, ADR-0016 원문):

```text
apps/web/components/result-layout/ResultBody.tsx   // 서버 컴포넌트
  export interface ResultBodyProps { model: ResultBodyModel; resultId: string; locale: AppLocale; paidSlot: JSX.Element | null; customSectionBodies: Readonly<Record<string, JSX.Element>>; reactionMessages: ReactionMessages; layout?: ResultBodyLayout }   // layout 은 UXDR-0043(선택 칸, 없으면 'single'이라 이 칸을 모르는 기존 시험은 그대로 서고 data-result-layout 속성만 더 붙는다)

apps/web/components/result-layout/layout.ts   // UXDR-0043. 순수 모듈(서버·시험이 같이 import)
  export const RESULT_WIDE_BREAKPOINT_PX = 1024
  export const RESULT_LAYOUT_WIDTHS: { frameSplit: 1000; frameSingle: 640; columnLeft: 640; columnRight: 320; columnGap: 40; sideMargin: 32 }   // 시험·개발용 스크립트가 같은 값을 읽는다. 클래스는 Tailwind 테마 토큰으로 이 값을 쓴다
  export type PaidSlotState = 'offer' | 'pre_open' | 'opened'   // 유료 안내 자리 안의 구매 상태 표시. 자리가 없으면 null
  export type ResultBodyLayout = 'split' | 'single'
  export function paidSlotStateOf(input: { paidSlotShown: boolean; viewKind: ReportView['kind'] }): PaidSlotState | null
    // paidSlotShown 이 거짓이면 null. 'opened' → 'opened', 'pre_open' → 'pre_open', 그 밖(unchanged·unconfirmed·알 수 없는 종류) → 'offer'
  export function resultBodyLayout(state: PaidSlotState | null): ResultBodyLayout
    // 'offer'·'pre_open' → 'split', 'opened'·null → 'single'. 화면 폭을 읽지 않는다

apps/web/components/result-layout/ResultPageFrame.tsx   // 서버 컴포넌트
  export interface ResultPageFrameProps { layout: ResultBodyLayout; header: React.ReactNode; children: React.ReactNode; pageEnd: React.ReactNode }
  export function ResultPageFrame(props: ResultPageFrameProps): JSX.Element
    // 뿌리에 data-result-layout={layout}. header·children(ResultBody)·pageEnd 를 각각 data-result-part="header"|"body"|"page_end" 인 div 에 둔다(UX Key 아님).
    // 폭 1024 이상: split 이면 틀 1000(본문 칸 min(1000, 화면 폭 − 64)), single 이면 640, 둘 다 가운데·좌우 여백 32 이상. header 글자와 body 왼쪽 끝은 틀의 같은 왼쪽 선. 폭 1024 미만은 지금 틀 그대로
    // result_body 와 paid_slot 의 클래스: split 이면 폭 1024 이상에서 result_body 가 두 칸 격자(minmax(0,2fr) minmax(0,1fr), 단 사이 40), paid_slot 이 오른쪽 칸 첫 줄에서 왼쪽 자식 줄 전부에 걸침. 다른 자식은 왼쪽 칸. DOM 순서·직계 자식 수 불변
    // 지금 틀 코드가 다른 라우트도 감싸면 그 코드에 선택 prop(기본값 = 지금 폭)을 더하고 이 컴포넌트가 그것을 쓴다(2절 「코드 위치와 CI」)

apps/web/scripts/qa/wide-layout-check.ts   // 개발용(Playwright). 저장소를 쓰지 않는다. CI 에서 돌지 않는다. first-view-check.ts 와 같은 바탕
  // 폭 1024·1280·1440 에서 결과 페이지(split 인 결과와 single 인 결과 각 하나)를 열어 JSON 한 줄로 낸다:
  //   layout(data-result-layout), headerLeft·bodyLeft, 왼쪽 칸·오른쪽 칸 너비, paidSlotTop·fortuneSummaryTop, 왼쪽 직계 자식 사이 세로 간격, scrollWidth·innerWidth, paid_slot 안 자식 scrollWidth·clientWidth
  // 판정 기준(UX-result-expectation-gap-01 1절): bodyLeft 와 headerLeft 의 차 1px 이하, 폭 1280 에서 두 칸 640·320, paidSlotTop 과 fortuneSummaryTop 의 차 1px 이하(split), scrollWidth <= innerWidth

apps/web/app/[locale]/result/[id]/page.tsx
  // layout = resultBodyLayout(paidSlotStateOf({ paidSlotShown, viewKind: view.kind }))   (UXDR-0043. 구매 상태 하나에서 한 번 정한다)
  // <ResultPageFrame layout={layout} header={기존 머리줄} pageEnd={기존 페이지 끝 요소(결과 지우기 등)}>
  //   <ResultBody model={assembleResultBody(...)} paidSlot={기존 리포트 자리(ADR-0001)} layout={layout} … />
  // </ResultPageFrame>

apps/web/app/[locale]/result/[id]/loading.tsx
  // <ResultLoadingIndicator /> 만. 구매 상태를 모르므로 single 틀 안에서 한 단으로 그린다(UXDR-0043, 두 단 흉내 없음)
```

ADR-0016 N절: 폭 실측 판정의 자리. PRD 에 폭 1280 을 정한 AC 가 없다(PRD 문장은 바뀌지 않는다). 그래서 이 배치의 자동 시험은 마크업 계약뿐이고 칸 폭·위치는 CI 밖 실측(`wide-layout-check.ts`, S5 `measure.mjs`)이다. 마크업 계약 TC 는 AC-result-expectation-gap-001·006·026 을 같이 보는 단언이다. 폭 1024 에서 오른쪽 단 약 307 이 결제 구획에 좁다고 확인되면 UXDR-0043 의 분기점(1024)을 바꾸는 일이라 이 에픽이 정하지 않고 상류 확인 요청으로 올린다(제안: 분기점을 올림, 표지 `[S3]`).

## 3. ADR-0020 7절 폭 줄 원문

> 화면 폭은 두 job 이 정하지 않는다. 폭 1024 이상 배치(UXDR-0043)의 시험은 jsdom 에서 마크업 계약만 보고 viewport 나 `matchMedia` 값을 job 환경으로 넣지 않는다. 두 단인지 한 단인지는 서버가 `data-result-layout` 으로 정하고(ADR-0016) 화면 폭으로 정하지 않으므로 CI 가 어느 폭으로 돌아도 같은 마크업이 나온다. 폭 1280 실측은 배포 전 S5 몫이고(2절 배포 순서 2 의 「배포 빌드 확인」 은 이 실측을 대신하지 않는다) CI 필수 체크에 넣지 않는다.

## 4. 테스트 계획 원문

### TC-result-expectation-gap-036 폭 1024 이상 배치 판정은 구매 상태 하나에서 정해지고 결과 본문의 직계 자식 수·순서는 단 수와 상관없이 같다
verifies: AC-result-expectation-gap-001, AC-result-expectation-gap-006, AC-result-expectation-gap-026; oracle: integration

- 전제: 1절 「폭 1024 이상 배치」(UXDR-0043, ADR-0016 2절). `R_MAIN`. 상수 확인: `RESULT_WIDE_BREAKPOINT_PX` 가 1024, `RESULT_LAYOUT_WIDTHS` 가 `{ frameSplit: 1000, frameSingle: 640, columnLeft: 640, columnRight: 320, columnGap: 40, sideMargin: 32 }` 이다. 경우마다 메모리 구매 저장소를 새로 seed 한다. 이 TC 는 칸 폭·위치를 재지 않는다(1절).
- 동작: 셋으로 나눈다.
  - (가) 순수 함수. `paidSlotStateOf({ paidSlotShown, viewKind })` 를 `paidSlotShown` true·false × `viewKind` `unchanged`·`unconfirmed`·`pre_open`·`opened`·알 수 없는 종류(`'future_kind' as never`)로 부르고 `resultBodyLayout` 을 그 반환(`PaidSlotState | null`)마다 부른다.
  - (나) 결과 페이지. `resultPageElement` 를 서버 렌더한다. 경우는 로캘 `ko`·`en` × 구매 상태 다섯(사지 않음, 결제 확인 전 행만, 환불 시각이 있는 행만, 열기 전, 연 구매) × 창작자 문맥·다른 브라우저 문맥 (가) 스무 경우다. 각 경우는 `react-dom/server` 문자열을 `JSDOM` 으로 읽는다. 렌더마다 `vi.stubGlobal` 로 `innerWidth`·`matchMedia` 를 폭 390 값과 폭 1280 값으로 바꿔 두 번 더 렌더해 HTML 문자열을 견준다.
  - (다) 틀. `ResultPageFrame` 을 `layout` `split`·`single` 마다 `header`·`children`·`pageEnd` 에 서로 다른 글을 담은 `div` 를 넘겨 렌더한다.
- 관측 결과:
  - (가) `paidSlotShown` 이 false 면 모든 종류에서 `null`, true 면 `opened`→`opened`, `pre_open`→`pre_open`, `unchanged`·`unconfirmed`·알 수 없는 종류→`offer` 다. `resultBodyLayout` 은 `offer`·`pre_open`→`split`, `opened`·`null`→`single` 이다.
  - (나) `data-result-layout` 속성을 가진 요소가 페이지에 정확히 둘이고 그 둘이 틀 뿌리와 `01.result_body` 이며 값이 같다. 값은 로캘·구매 상태에서만 정해진다. `ko` 는 사지 않음·결제 확인 전·환불·열기 전이 `split`, 연 구매가 `single` 이다. `en` 은 사지 않음·결제 확인 전·환불(자리가 요소째 없다, UXDR-0020)이 `single`, 열기 전이 `split`, 연 구매가 `single` 이다. 같은 경우의 창작자 문맥과 다른 브라우저 문맥이 같은 값이다. 폭 390·1280 값을 건 렌더가 건 것 없는 렌더와 HTML 이 글자 그대로 같다(판정에 화면 폭을 쓰지 않는다). `data-result-part` 속성을 가진 요소가 정확히 셋이고 문서 순서로 `header`·`body`·`page_end` 이며 모두 `div` 이고 틀 뿌리 안에 있다. `01.result_body` 가 `body` 요소 안에 있다. 그 셋과 틀 뿌리에 `ux.` 로 시작하는 `data-ux-key` 가 없다(새 Key 를 더하지 않는다, UXDR-0043).
  - (나) 직계 자식 불변: `R_MAIN` `ko` 창작자 문맥에서 사지 않음(`split`)과 연 구매(`single`)의 `01.result_body` 직계 자식 `data-ux-key` 차례가 같다. `data-ux-key` 가 없는 직계 자식이 0개(두 단 래퍼를 두지 않는다, ADR-0016 4절 F)이고 같은 Key 가 둘 이상 없다. 모든 경우에서 `01.fortune_summary` 가 `01.result_body` 의 첫 요소 자식이고, `01.paid_slot` 이 있으면 `01.fortune_summary` 의 다음 요소 형제이며 그 조상에 `hidden` 이 없다(문서 순서는 단 수와 상관없이 TC-result-expectation-gap-001·006 대로다). 직계 자식 가운데 `RESULT_BODY_CHUNK_ELEMENTS` 에 드는 수가 같은 경우의 TC-result-expectation-gap-035 기대값(`ko` 창작자 4·다른 브라우저 4, `en` 사지 않음 3)과 같고 `split`·`single` 로 달라지지 않는다.
  - (나) 오른쪽 단으로 가는 요소는 `01.paid_slot` 하나다: `R_MAIN` `ko` 창작자 문맥에서 `split`(사지 않음)과 `single`(연 구매)의 `01.paid_slot` 요소 `class` 토큰을 모아 `RIGHT = split 토큰 − single 토큰` 이 비지 않고(자리를 오른쪽 칸에 놓는 클래스가 `split` 에서만 더해진다), `01.result_body` 도 같은 방식으로 `split` 에서만 더해지는 토큰이 비지 않다(격자 켜짐). `split` 렌더에서 `01.paid_slot` 밖의 모든 직계 자식 `class` 에 `RIGHT` 의 토큰이 0개이고, `single` 렌더의 `01.paid_slot` 과 `01.result_body` 에는 `split` 에서만 더해지는 토큰이 0개다. `RIGHT` 가 비면 ADR-0016 6절 `ResultPageFrame` 주석(자리의 클래스가 `split` 에서 더해진다)과 다른 구현이라 red 로 두고 ADR 을 먼저 고친다. 토큰 이름은 단언하지 않는다(Tailwind 테마 토큰 이름은 구현이 정한다).
  - (다) 틀 뿌리의 `data-result-layout` 이 넘긴 `layout` 과 같다. `data-result-part` 셋이 `header`·`body`·`page_end` 차례로 각 인자 글을 담고 `children` 글이 `body` 안에만 있다. 두 `layout` 의 렌더에서 틀이 더하는 요소가 `data-result-part` 셋과 뿌리 하나뿐이고 `children`·`header`·`pageEnd` 의 자손 수가 인자로 넘긴 수와 같다.
- 다루지 않는 것: 폭 1024 이상에서의 칸 폭·왼쪽 기준선·윗끝·가로 넘침 0, 폭 1024 에서 오른쪽 단 약 307 이 결제 구획에 맞는지(ADR-0016 3절 리스크)는 S5 `measure.mjs` 와 `wide-layout-check.ts` 가 본다. 불러오는 중 표시가 한 단 틀 안에서 그려지는 것은 TC-result-expectation-gap-023 의 렌더 범위 밖이라 이 TC 가 보지 않고 S5 가 본다. 결제 확인 대기(`unconfirmed`)는 (가)가 값으로만 본다. 그 구매 상태를 메모리 구매 저장소로 만드는 길은 ADR 6절에 없어 (나)의 다섯 상태에 넣지 않았다.

### TC-result-expectation-gap-035 (바뀐 줄만)
verifies: NFR-result-expectation-gap-04, AC-result-expectation-gap-026; oracle: integration

(3) `01.result_body` 밖에 보이는 본문 덩어리 수. 페이지 본문(`main`) 안에서 `01.result_body` 의 조상도 자손도 아니고 숨은 조상이 없는 `p`·`li`·`blockquote`·`article` 가운데 글이 모두 `a`·`button`·`label` 안에 있지 않은 것을 모아, 그 요소가 든 덩어리 단위로 묶은 묶음 수다. 덩어리 단위는 폭 1024 이상 배치의 틀(ADR-0016 2절, UXDR-0043)이 `main` 안에 `data-result-part` 요소 셋(`header`·`body`·`page_end`)을 두므로 `data-result-part` 요소가 있는 영역에서는 `header`·`page_end` 요소 각각과 `body` 요소 안에서 `01.result_body` 의 형제인 직계 자식 각각이고, 그 요소 밖 영역은 `main` 직계 자식 각각이다(틀 요소 자체는 글이 없어 묶음으로 세지 않는다). 덩어리마다 1개로 센다는 NFR-result-expectation-gap-04 의 세는 법을 AC-result-expectation-gap-026 의 「그 밖에 접힘 밖에 보이는 본문 덩어리」 에 쓴다. 제목(`h1`·`h2`)과 조작만 있는 요소(머리줄의 공유 같은 조작, 페이지 끝 결과 지우기, ADR-0016 2절 「결과 본문 밖」)는 문단이 아니라 세지 않는다.

기준값 끝 문장 추가: (1)~(4) 와 n 은 `data-result-layout` 이 `split` 이든 `single` 이든 같은 값이다(두 단 배치가 덩어리를 더하거나 빼지 않는다는 것은 TC-result-expectation-gap-036 이 같은 경우로 따로 본다). 그 밖(경우 수·기준값 n ≤ 5·(1)~(4) 의 다른 줄)은 `context/TASK-22.md` 2절·`context/TASK-0b.md` 2절 사본 그대로다.

### 4절 실행 환경 줄

> 폭 1024 이상 배치(UXDR-0043): TC-result-expectation-gap-036 은 jsdom 이 아니라 Node 환경 integration 으로 서버 렌더 문자열만 본다. viewport·`matchMedia` 값을 job 환경으로 넣지 않고 시험 안에서 `vi.stubGlobal` 로만 바꿔 끝에서 되돌린다(ADR-0020 7절 「화면 폭은 두 job 이 정하지 않는다」). 폭 실측 스크립트 `wide-layout-check.ts`(Playwright)와 S5 `measure.mjs` 는 TC 가 아니고 CI 에서 돌지 않는다. 이 에픽 TC 가 그 스크립트의 통과를 전제하지 않는다.

테스트 계획 N절 21 요지: TC-036 신설(다음 새 TC 는 037), TC-035 (3) 을 `data-result-part` 기준으로 고침, 폭 실측은 TC 가 아니라 S5 몫(그래서 TC 가 모두 green 이어도 폭 1280 구성이 맞다는 뜻이 아니다), 결제 확인 대기(`unconfirmed`) 페이지 렌더는 만드는 길이 없어 (가)가 값으로만 본다(TASK-24 가 그 길을 알면 (나)에 더한다).

## 5. S4a 가 Source 에서 본 것 (작업 트리 HEAD `6f6ba1d6`, 2026-11-21)

- epic root 가 main 을 따라잡아(`merge: main 을 result-expectation-gap 에픽 root 에 따라잡는다`) ADR-0029 코드가 지금 들어 있다. `apps/web/server/result-view/assemble.ts` 에 `RESULT_BODY_CHILD_ORDER`·`paidSlotContent`(`guide_card`·`report_area`·`sales_off`·`reward_card`)·`paidSlotShown`·`stickyBuyBarShown`, `apps/web/components/result-layout/ResultBody.tsx` 에 `luckDeepEntry`·`guideCard`·`reportArea`·`salesOffNotice`·`rewardCard`·`afterSections` prop 과 접힌 구획 묶음, `page.tsx` 에 `StickyBuyBar`·`nextActions`·`StartSlot` 이 있다. ADR-0016 6절 `ResultBodyProps`(`paidSlot` 한 칸)와 다르다. ADR-0016 2절 「ADR-0029 와의 관계」 셋째 불릿대로 이 에픽의 남은 task 는 지금 Source 의 칸으로 짓고 ADR-0029 판 순서·처음 펼침·자리 안 모양을 되돌리지 않는다. 폭 배치는 순서에 기대지 않는다(오른쪽 단은 `data-ux-key` 가 `01.paid_slot` 인 요소 하나). `layout?` 은 지금 `ResultBodyProps` 에 선택 칸으로 더한다.
- `ResultBody.tsx` 의 `result_body` 컨테이너는 `div.space-y-8` 이고 직계 자식은 `type_block`·`fortune_summary`·(있으면)`paid_slot`·접힌 구획 목록·`after`(반응 묶음 또는 시기 블록)다. `paid_slot` 요소는 `<div data-ux-key=…paid_slot>` 이다.
- 결과 페이지 `main` 은 `page.tsx` 454행 `<main className="mx-auto w-full max-w-2xl px-6 pt-14 sm:px-8 sm:pt-20 …">` 이고 안에 `ResultHeader`, `data-ux-key=…02.free_result` 래퍼(`ResultViewTracker` + `ResultBody`), `nextActions`(`StartSlot` 로 감쌀 수 있음), `DeleteReading`, `StickyBuyBar` 가 있다. `max-w-2xl` 클래스는 결과 페이지 밖 라우트(`compare`·`group`·`guides`·`legal`·`match`·`type`·`system`·홈)도 각자 `<main>` 에 따로 쓰고, `app/[locale]/layout.tsx` 94행 `footer` 도 쓴다. 그래서 틀 폭 변경은 결과 페이지 `main` 하나에서만 한다. 레이아웃·다른 라우트는 건드리지 않는다.
- 지금 `page.tsx` 의 `paidSlotShown`(318행 근처 `slotInput`)과 `paidSlotContent` 는 ADR-0016 이 가정한 `shouldOmitPaidOffer` 한 칸이 아니라 판매 갈래(`sales_off`·`reward_card` 포함)로 정해진다. `paidSlotStateOf` 의 입력은 ADR 대로 `paidSlotShown`(= `model.paidSlotShown`)과 `getReportView('luck-deep', …)` 의 `kind` 다. `sales_off`·`reward_card` 자리는 `viewKind` 가 `unchanged` 라 `offer`(두 단)가 된다. 이 둘은 UXDR-0043·ADR-0016 이 다루지 않은 갈래다. 워커가 두 단 판정이 이 갈래에서 UXDR-0043 의 뜻(옆에 둘 자리가 있을 때만 두 단)과 어긋난다고 보면 ADR 판정 함수를 바꾸지 않고 PR 본문에 갈래·`data-result-layout` 값을 적어 `needs_human` 으로 멈춘다.

## N. Notes

- 2026-11-25 S4a 재진입: 테스트 계획이 Q-result-expectation-gap-39 답으로 바뀌었다(blob `3b8c5df…`). 위 4절의 TC-result-expectation-gap-035 줄은 옛 판이고 `context/TASK-27.md` 3절이 이긴다. TC-result-expectation-gap-036 과 4절 실행 환경 줄, 2·3절 ADR 원문은 새 판에서도 글이 같다. TC-result-expectation-gap-003 의 새 판 글은 `context/TASK-28.md` 다.
