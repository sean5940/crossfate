# TASK-0a 설계 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-0a 가 따르는 ADR 절과 테스트 계획 절의 사본이다. 인용 줄(`> `)은 원문 그대로다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0054-fortune-first-order-two-column.md | 8bb53b1fafcaea8aa0849dce6200638466105bd7 |
| epics/result-expectation-gap-2/test-plan.md | 022665cb17063ea8f8393480c5e6fe7b128140ce |
| epics/result-expectation-gap-2/ux/keys.md | 31d182fb1a4709061e9fd2c78080d70dc6906815 |

## 1. 출발 브랜치 전제(S4a 가 Source 에서 본 것)

- 2026-11-28 S4a 시점의 epic root `epic/result-expectation-gap-2` 는 main 머리(904d30c6, PR #895 머지)와 같다. 옛 epic 브랜치 `origin/epic/result-expectation-gap` 의 남은 커밋(TASK-25 두 단 배치 등)이 들어 있지 않다.
- 근거: main 판 `apps/web/components/result-layout/` 에 `ResultPageFrame`·`layout.ts`·`ResultServiceNameLine` 이 없고 `getResultServiceName` 도 없다. `apps/web/server/result-view/assemble.ts` 55행 `RESULT_BODY_CHILD_ORDER` 는 `type_block` 이 첫째다.
- ADR-0054 1절·2.5 는 출발 브랜치를 「`origin/epic/result-expectation-gap` 을 바탕으로 main 을 들인 이 에픽 epic 브랜치」 로 정했다. 옛 브랜치를 들이는 머지는 QA·인프라·엔지니어 경로를 한꺼번에 바꾸므로 역할 하나의 task PR 로 하지 않는다. 사람이 S4b 전에 들인다(INDEX N절 사람 대기 1).
- 그래서 TASK-0a 는 맨 먼저 `git merge-base --is-ancestor origin/epic/result-expectation-gap HEAD` 로 전제를 본다. 종료 0 이 아니면 아무것도 고치지 않고 `BLOCK_REASON=needs_human` 으로 멈춘다.

## 2. ADR-0054 2.3 서비스 이름 줄과 Key (원문)

> ADR-0016 「서비스 이름 줄」 의 부품 `ResultServiceNameLine`·모양(ADR-0052 `CALM_SERVICE_NAME_LINE`)·자리(`ResultPageFrame` `header` 칸 맨 앞)·세기(덩어리 아님)·불러오는 중(`ResultLoadingFrameHeader`)은 그대로 쓴다. 옛 TASK-33 이 남은 몫이라 이 에픽 task 가 짓는다. 바뀌는 것:
>
> - Key. `ResultServiceNameLine` 은 필수 인자 `uxKey` 를 받아 `p` 에 `data-ux-key` 로 단다. 결과 페이지는 `ux.result_expectation_gap_2.01.service_name_line`, 불러오는 중 표시는 `ux.result_expectation_gap_2.02.service_name_line` 이다. ADR-0016 의 「`data-ux-key` 없음」 은 이 판이 바꾼다. `a`·`button`·`h1`~`h6`·`tabIndex`·누름 처리가 없는 것은 그대로다.
> - 배치 틀 Key. `ResultPageFrame` 은 선택 인자 `uxKey` 를 받아 뿌리에 `data-ux-key` 로 단다. 결과 페이지가 `ux.result_expectation_gap_2.01.result_layout` 을 넘기고 불러오는 중 표시는 넘기지 않는다(레지스트리에서 화면 01 요소다). 선택 칸이라 옛 TASK-25 의 틀 시험이 깨지지 않는다.
> - 글자. `getResultServiceName(locale)` 은 지원하는 언어 판마다 문자열을 낸다(null 을 내지 않는다). ko 는 「교차운세」 이고 같은 값의 기존 상수·번역 키를 읽는다. en 은 지금 영어 판이 쓰는 서비스 이름(영어 페이지 메타 제목이나 사이트 이름 문구, ADR-0014)을 읽는다. 값을 새로 지어 넣지 않는다. 코드에 영어 판 이름이 없으면 TASK-0a 가 멈추고 N절 상류 확인 요청 「영어 판 서비스 이름」 을 연다(AC-005 가 en 에도 줄 하나를 요구해 ADR-0016 처럼 「en 은 그리지 않음」 으로 넘어갈 수 없다).
> - 하나뿐. 결과 페이지와 불러오는 중 표시에서 서비스 이름 글자를 담은 요소는 이 줄 하나다. 페이지 머리에 이미 서비스 이름을 보이는 다른 요소가 있으면 그것을 이 부품으로 바꾸고 둘을 두지 않는다(UX-result-expectation-gap-2-01 default). 레이아웃 공용 머리(사이트 머리줄)가 결과 페이지에도 서비스 이름을 그리면 같은 규칙으로 결과 페이지 머리에서는 그리지 않는다. 어느 쪽인지 TASK-0a 가 확인한다.
> - 불러오는 중에 유형이 없음. `loading.tsx` 는 결과 데이터를 받지 않는다(ADR-0016 그대로). 지금 표시가 유형 이름·그림을 담고 있으면 걷는다.

## 3. ADR-0054 2.4 접힘 밖 덩어리 셈 (원문)

> - 세는 범위는 `result_body` 안이다. (가) 직계 자식 가운데 `section_list` 를 뺀 것(`RESULT_BODY_CHUNK_ELEMENTS`, ADR-0016·0027 그대로) + (나) `section_list` 안에서 `hidden` 이 없는 `section_body`. 서비스 이름 줄·`h1`·접힌 구획 제목·묶음 소제목·다음 행동 덩어리·버튼 바로 아래 한 줄 안내·지우기는 결과 본문 밖이거나 제목이라 세지 않는다.
> - 이 셈은 시험 도우미 `countFoldedOutChunks(root)`(6절) 하나가 한다. 그 도우미가 낸 목록을 AC-006 TC 가 렌더마다 5 이하인지 본다. 운영 코드에는 셈 함수를 두지 않는다(ADR-0016 그대로).
> - 가장 많은 경우(유료 안내 자리 있음, 성격 설명 펼침)가 다섯이라 여유가 0 이다. 결과 본문 안에 새 덩어리를 더하는 변경은 이 ADR 과 PRD 를 먼저 고친다. 옛 TC-035 가 base 에서 여섯을 센 까닭은 페이지 전체(결과 본문 밖 궁합 버튼 아래 안내 포함)를 셌기 때문이다(옛 discoveries 2026-11-26 TASK-27). 범위를 결과 본문으로 좁혀 셈이 REQ-005 문장과 같아진다. TASK-0a 가 출발 브랜치에서 결과 본문 안만 세어 여섯 이상인 렌더가 있는지 본다. 있으면 화면을 줄이지 않고 멈춰 N절 상류 확인 요청 「결과 본문 안 덩어리가 여섯」 을 연다.

## 4. ADR-0054 2.5 유료 안내 자리 골든과 기준 커밋 (원문)

> - 기준 커밋 B. 이 에픽의 출발 브랜치는 `origin/epic/result-expectation-gap` 을 바탕으로 main 을 들인 이 에픽 epic 브랜치다. B 는 main 을 들인 직후 `git merge-base <이 에픽 epic 브랜치> origin/main` 이 낸 커밋이다. TASK-0a 가 B 를 계산해 N절과 골든 파일에 적는다. 뒤에 main 을 다시 들여 merge-base 가 움직여도 B 는 바꾸지 않는다(AC-003 의 「바뀌기 전 판」 은 이 에픽 변경이 들기 전의 main 이다).
> - 골든 셋. 사지 않은 결과(`guide_card`), 결제 확인·열람 전 결과(`pre_open`), 열람 결과(`opened`)마다 `paid_slot` 요소의 안쪽 마크업(innerHTML)을 B 의 worktree 에서 렌더해 `apps/web/test-support/__fixtures__/paid-slot-golden/<state>.<locale>.html` 에 둔다. 파일 첫 줄 주석에 `sourceCommit` 을 적는다. 덤프 스크립트는 `dump-paid-slot-golden`(6절)이다. 옛 TASK-22 가 같은 방식으로 merge-base 에서 뽑았다(옛 discoveries 2026-11-13 TASK-22).
> - 견줌. AC-003 TC 는 지금 렌더의 `paid_slot` 안쪽 마크업을 `normalizePaidSlotMarkup`(속성 순서·공백만 정규화)으로 골든과 견준다. `paid_slot` 요소 자신의 클래스(두 단 칸 지정)는 안쪽이 아니라 견줌에 들지 않는다. 열기 전 결과 응답 전체에 리포트 섹션 본문 문장이 없는지는 ADR-0001 의 기존 단언 그대로 본다.
> - 결제 진입. AC-002 의 결제 화면 진입은 `ux.epic_20261104.03.guide_button` 링크(`premiumCheckoutPath('luck-deep', locale, resultId)`, ADR-0029 2.3)다. 이 에픽은 진입을 바꾸지 않는다.

S4a 보충: 이 에픽 epic root 는 main 머리에서 갈라졌다(1절). 사람이 옛 브랜치를 들인 뒤의 `git merge-base HEAD origin/main` 이 B 다. B 판에는 덤프 스크립트와 새 시험 도움이 없다. 그래서 `git worktree add` 로 B 를 꺼낸 자리에 이 task 가 쓴 스크립트·도움 파일을 추적하지 않는 파일로 복사해 돌리고 결과 파일만 task 브랜치로 옮긴다. 스크립트의 `git rev-parse HEAD` 가드는 B worktree 에서 B 와 같다. 작업이 끝나면 B worktree 를 지운다(`git worktree remove`).

## 5. ADR-0054 6절 공개 API 시그니처 (원문, 이 task 몫에 표지)

TASK-0a 는 아래 가운데 「실제」 표지를 실제로, 「스텁」 표지를 시그니처만 맞춘 스텁으로 둔다. 표지는 S4a 가 붙였다.

```text
apps/web/server/result-view/assemble-result-body.ts   // ADR-0029 6절 자리. 바뀌는 것만      [TASK-2. TASK-0a 는 값을 바꾸지 않는다]
  export const RESULT_BODY_CHILD_ORDER: readonly ['fortune_summary', 'paid_slot', 'type_block', 'section_list', 'reaction_list' | 'timing_block']
    // 값 순서만 바뀐다(옛 판: type_block 이 첫째). assembleResultBody·ResultBody 가 이 순서로 자식을 낸다. 타입 꼴은 그대로

apps/web/components/result-layout/layout.ts   // ADR-0016 6절. 바뀌는 것만
  export function resultBodyLayout(state: PaidSlotState | null): ResultBodyLayout      [TASK-2. TASK-0a 는 바꾸지 않는다]
    // 'offer'·'pre_open'·'opened' → 'split', null → 'single'. 옛 판의 'opened' → 'single' 을 없앤다
  export function resultBodyGridRows(leftChildCount: number): string      [스텁: 빈 문자열]
    // split 격자의 grid-template-rows 값. 'repeat(<leftChildCount>, auto) 1fr'. paid_slot 은 1 / -1 줄에 걸친다. 순수 함수
  export const RESULT_SPLIT_BODY_CLASS: 'result-split-body'   // 지금 이름 그대로(옛 TASK-27 시험이 떼는 이름)      [실제: 이미 있으면 export 만]
  export const RESULT_SPLIT_SLOT_CLASS: 'result-split-slot'      [실제: 이미 있으면 export 만]

apps/web/components/result-layout/ux-key-2.ts   // 새 파일. 이 에픽 Key 문자열의 한 자리      [실제]
  export const RESULT_LAYOUT_UX_KEY: 'ux.result_expectation_gap_2.01.result_layout'
  export const RESULT_SERVICE_NAME_LINE_UX_KEY: 'ux.result_expectation_gap_2.01.service_name_line'
  export const LOADING_SERVICE_NAME_LINE_UX_KEY: 'ux.result_expectation_gap_2.02.service_name_line'

apps/web/components/result-layout/ResultPageFrame.tsx   // 바뀌는 것만      [스텁: 칸만 받고 그리지 않는다]
  export interface ResultPageFrameProps { layout: ResultBodyLayout; header: React.ReactNode; children: React.ReactNode; pageEnd: React.ReactNode; uxKey?: string }
    // uxKey 가 있으면 뿌리에 data-ux-key. 결과 페이지는 RESULT_LAYOUT_UX_KEY, loading.tsx 는 넘기지 않는다. 선택 칸이라 기존 틀 시험이 그대로 선다

apps/web/components/result-layout/ResultBody.tsx   // 바뀌는 것만      [TASK-2]
  // split 일 때 result_body 에 RESULT_SPLIT_BODY_CLASS 와 style={{ '--result-rows': resultBodyGridRows(왼쪽 자식 수) }}, paid_slot 에 RESULT_SPLIT_SLOT_CLASS.
  // 자식 나열은 RESULT_BODY_CHILD_ORDER 순서. CSS order·row-reverse·grid-auto-flow: dense 를 쓰지 않는다

apps/web/components/result-layout/ResultServiceNameLine.tsx   // ADR-0016 6절의 새 파일. 바뀌는 것만      [스텁: 시그니처만, 어디서도 그리지 않는다]
  export interface ResultServiceNameLineProps { name: string; uxKey: string; trailing?: React.ReactNode }
  export function ResultServiceNameLine(props: ResultServiceNameLineProps): JSX.Element
    // 이름 p 에 data-ux-key={uxKey}. a·button·h1~h6·tabIndex·onClick 없음. 클래스 CALM_SERVICE_NAME_LINE(ADR-0052)

apps/web/components/result-layout/messages.ts   // 바뀌는 것만      [실제]
  export function getResultServiceName(locale: AppLocale): string
    // 지원하는 언어 판마다 값이 있다(null 없음). ko '교차운세'. en 은 지금 영어 판이 쓰는 서비스 이름을 읽는다(TASK-0a 가 자리를 N절에 적는다)

apps/web/components/result-layout/ResultLoadingFrameHeader.tsx   // 바뀌는 것만      [TASK-2]
  export function ResultLoadingFrameHeader(): JSX.Element   // <ResultServiceNameLine name={getResultServiceName(locale)} uxKey={LOADING_SERVICE_NAME_LINE_UX_KEY} />

apps/web/test-support/folded-out-chunks.ts   // 새 파일. 시험 진입점(운영 코드가 import 하지 않는다)      [실제]
  export interface FoldedOutChunk { key: string; kind: 'direct_child' | 'open_section_body' }
  export function countFoldedOutChunks(root: ParentNode): readonly FoldedOutChunk[]
    // root 안 result_body 하나를 찾아 (가) section_list 밖 직계 자식, (나) section_list 안 hidden 없는 section_body 를 문서 순서로 낸다.
    // result_body 밖(서비스 이름 줄·h1·다음 행동·버튼 아래 안내·지우기)은 보지 않는다. result_body 가 없거나 둘이면 throw

apps/web/test-support/paid-slot-golden.ts   // 새 파일      [실제]
  export type PaidSlotGoldenState = 'guide_card' | 'pre_open' | 'opened'
  export interface PaidSlotGolden { sourceCommit: string; state: PaidSlotGoldenState; locale: AppLocale; markup: string }
  export function readPaidSlotGolden(state: PaidSlotGoldenState, locale: AppLocale): PaidSlotGolden   // __fixtures__/paid-slot-golden/<state>.<locale>.html, 첫 줄 주석이 sourceCommit
  export function paidSlotInnerMarkup(root: ParentNode): string   // root 안 paid_slot 요소의 innerHTML. 없으면 throw
  export function normalizePaidSlotMarkup(markup: string): string   // 속성 이름 순 정렬과 태그 사이 공백 접기만. 글자·요소·Key 는 그대로

apps/web/scripts/dump-paid-slot-golden.ts   // package.json scripts "paid-slot:golden". B 의 worktree 에서 돌린다      [실제]
  // 세 상태 × 지원 언어 판의 paid_slot 안쪽 마크업을 위 파일에 쓴다. 인자 --source-commit <B>. git rev-parse HEAD 가 그 값이 아니면 종료 1

apps/web/test-support/result-layout-browser.ts   // 새 파일. 실제 브라우저(Playwright Chromium)로 잰다      [실제]
  export interface ResultLayoutRect { top: number; left: number; right: number; bottom: number }
  export interface ResultLayoutMeasure { width: number; layout: 'split' | 'single' | null; rects: Readonly<Record<string, ResultLayoutRect | null>>; scrollWidth: number; innerWidth: number }
  export function measureResultLayoutForTest(input: { locale: AppLocale; resultId: string; width: number; creator: boolean; keys: readonly string[] }): Promise<ResultLayoutMeasure>
    // 시험용 앱 서버(첫 부름에 한 번 띄운다)에서 결과 페이지를 폭 width·높이 800 으로 열어 keys 의 getBoundingClientRect 를 낸다.
    // 픽스처 결과는 first-view-check.ts(ADR-0029 2.10)가 쓰는 길로 만든다. 브라우저를 띄우지 못하면 throw(건너뛰지 않는다)
  export function closeResultLayoutBrowser(): Promise<void>   // afterAll 에서 부른다

// 필수 게이트 시험(비인수, CIC-0001 의 pnpm test 안). 이름이 곧 시험 이름이다      [모두 TASK-2]
//   it: 'result body child order is fortune first'        // RESULT_BODY_CHILD_ORDER 의 앞 셋이 fortune_summary, paid_slot, type_block
//   it: 'result body layout splits whenever paid slot'    // resultBodyLayout 표(offer·pre_open·opened → split, null → single)
//   it: 'result body grid rows'                           // resultBodyGridRows(3) === 'repeat(3, auto) 1fr'
//   it: 'result body does not reorder with css'           // ResultBody·ResultPageFrame 소스와 결과 레이아웃 CSS 에 order·row-reverse·column-reverse·dense 가 없다
//   it: 'service name line is a keyed paragraph'          // renderToStaticMarkup(<ResultServiceNameLine name="교차운세" uxKey=…/>) 가 p 하나, data-ux-key 그 값, a·button·h1~h6·tabindex 0개
//   it: 'service name exists for every locale'            // enabled 로캘 전부에서 getResultServiceName 이 빈 문자열이 아니다
```

S4a 보충(파일 자리): 원문은 순서 상수 자리를 `assemble-result-body.ts` 로 적었다. main 판에서는 `apps/web/server/result-view/assemble.ts` 55행이다. 옛 브랜치를 들인 뒤의 실제 자리를 확인 5 에 적고 그 자리를 쓴다. 파일을 옮기지 않는다.

S4a 보충(`getResultServiceName` 을 실제로 두는 까닭): TC-005 머리 단언이 두 판 모두 이름이 빈 문자열이 아닌지 본다. 이 값이 스텁이면 TC-005 가 머리 단언에서 멈춰 다른 task 몫 값(서비스 이름 줄)을 보기도 전에 red 가 된다(`plan-qa-07`). 그래서 값은 TASK-0a 가 확인 2 로 찾은 자리에서 실제로 읽는다. 줄을 화면에 그리는 일은 TASK-2 다.

S4a 보충(`measureResultLayoutForTest` 를 실제로 두는 까닭): TC-004·009 의 red 는 assertion 이어야 한다(red_first_check). 도움이 throw 하면 TC 가 오류로 서서 검증이 받지 않는다.

## 6. ADR-0054 N절 TASK-0a 확인 항목 (원문)

> - TASK-0a 확인 항목(Source 를 읽어야 아는 것. 확인 뒤 이 절에 적는다):
>   1. keys.md N절의 기존 Key(`result_body`·`fortune_summary`·`paid_slot`·`guide_card`·`guide_button`·`report_area`·`type_block`·`type_name`·`type_image`·`section_list`·`section_toggle`·`section_body`·`reaction_list`·`timing_block`·`loading_indicator`·`result_title`)가 main 을 들인 출발 브랜치 코드에 그대로 있는지.
>   2. 영어 판 서비스 이름이 코드 어디에 있는지(메타 제목·사이트 이름 문구). 없으면 멈추고 상류 확인 요청. 사이트 공용 머리줄이 결과 페이지에 서비스 이름을 그리는지.
>   3. B(`git merge-base` 값)와 옛 골든의 기준 커밋. 다르면 다시 뽑는다(2.5).
>   4. 결과 본문 안만 센 덩어리 수의 최댓값(언어 판 × 구매 상태 × 브라우저 문맥).
>   5. `RESULT_BODY_CHILD_ORDER`·`resultBodyLayout`·`ResultPageFrame`·`ResultServiceNameLine` 의 지금 꼴과 파일 자리. 옛 TASK-25 가 `paid_slot` 칸을 어떻게 지정했는지.
>   6. CIC-0002 컨테이너(`node:22.23.4-bookworm`, arm64)에서 `playwright install --with-deps chromium` 이 되는지, `first-view-check.ts` 의 픽스처 길(시험용 앱 서버와 결과 픽스처)이 시험 안에서 돌 수 있는지. 안 되면 task 를 짜기 전에 7절과 6절 `measureResultLayoutForTest` 를 고친다.
>   7. 순서·마크업을 단언하는 기존 시험 목록(2.6)과 앞 에픽 AC 가 「유형 먼저」 를 글로 정했는지.
>   8. 하네스 로컬 CI 가 CIC-0002 의 브라우저 단계를 그대로 도는지(ADR-0053 확인 항목 8 과 같다).

S4a 가 덧붙인 확인(테스트 계획 N절 「ADR 이 적지 않은 것」 과 S4a 가 본 것):

9. `checkoutPageElement`(main 판 `apps/web/test-support/epic-20261104/checkout.ts` 30행)·`streamRouteForTest`(같은 폴더 `screens.ts` 230행)·`seedPurchaseForTest`(`fixtures.ts` 88행)의 인자 꼴과 옛 브랜치를 들인 뒤 자리.
10. open-to-unlock 01 리포트 자리 안 목차·열기 전 안내 문구·열어보기 버튼의 Key 값(TC-003 이 상수로 옮긴다).
11. `measureResultLayoutForTest` 의 시험용 앱 서버 저장소에 결과를 넣는 길(`apps/web/scripts/qa/first-view-check.ts` 와 같은 길)과 그 서버를 띄우는 명령.
12. 출발 브랜치 epic root 에서 인수 시험 전체(`corepack pnpm test test/acceptance integration_test/acceptance`)를 한 번 돌린 실패 이름 목록. `.planning/epics/result-expectation-gap-2/impl/baseline-red.json`(칸 `sourceCommit`·`failures`)에 쓴다. TASK-0d·TASK-2 가 「새 red 0」 을 이 목록으로 판정한다.
13. playwright 는 루트 `package.json` 의 개발 의존성이다(`"playwright": "^1.63.0"`). `apps/web/package.json` 에는 없다. ADR 7절 CIC-0002 명령 2 `corepack pnpm --filter @crossfate/web exec playwright install --with-deps chromium` 이 그대로 도는지 본다. 안 돌면 루트 꼴(`corepack pnpm exec playwright install --with-deps chromium`)이 도는지 보고 둘 가운데 도는 꼴을 적는다. TASK-1 이 그 꼴을 쓴다.
14. 2026-11-28 main 판 `.github/workflows/ci.yml` CIC-0002 에는 `container`·`fetch-depth` 줄이 없다(ADR-0053 이 정한 줄이 아직 들지 않았다. epic-20261116-i4 TASK-1 이 todo). 출발 브랜치에서 그 두 줄이 있는지 적는다. 확인 6 의 컨테이너 판정은 줄이 있을 때만 한다.

## 7. ADR-0054 N절 상류 확인 요청 가운데 TASK-0a 가 여는 것 (원문 요지)

> - (PO, 영어 판 서비스 이름) TASK-0a 확인 항목 2 가 코드에 영어 판 이름이 없다고 할 때만 묻는다. 질문: en 결과 화면 서비스 이름 줄에 무엇을 쓰나. 선택지: (a) 영어 서비스 이름을 새로 정한다 / (b) en 판도 「교차운세」 를 쓴다. 제안: (b)(새 이름을 짓지 않는다). 제안 표지: `[S0]`.
> - (PO, 결과 본문 안 덩어리가 여섯) TASK-0a 확인 항목 4 가 6 이상일 때만 묻는다. 선택지: (a) 결과 본문 안 덩어리 하나를 접힌 구획으로 옮긴다(화면 명세·UXDR 이 바뀌고 AC-006 은 그대로) / (b) 상한을 바꾼다(REQ-005·AC-006 이 바뀐다). 제안: (a). 제안 표지: `[S2]`.

워커는 이 질문을 Product 에 쓰지 않는다. 멈춤 사유에 질문·선택지·셈 값을 적는다.

## 8. UX Key 레지스트리 (keys.md 2절과 N절 표, 원문)

| UXKEY | 화면 UX ID | 설명 |
|---|---|---|
| uxkey:ux.result_expectation_gap_2.01.result_layout | UX-result-expectation-gap-2-01 | 결과 페이지 배치 틀. 머리 칸(서비스 이름 줄·주인공 제목)과 결과 본문을 담는다. 폭 1024 이상이고 유료 안내 자리가 있으면 결과 본문이 두 단(왼쪽 읽는 단, 오른쪽 유료 안내 단)이고 그 밖은 한 단이다 |
| uxkey:ux.result_expectation_gap_2.01.service_name_line | UX-result-expectation-gap-2-01 | 결과 페이지 머리 칸 맨 앞 서비스 이름 줄. 링크·버튼·제목이 아닌 글 한 줄이고 화면에 하나다 |
| uxkey:ux.result_expectation_gap_2.02.service_name_line | UX-result-expectation-gap-2-02 | 불러오는 중 표시 머리 칸 맨 앞 서비스 이름 줄. 결과 화면과 같은 꼴·같은 자리다 |

| 요소 | 기존 Key | 쓰는 AC |
|---|---|---|
| 결과 본문 | `ux.result_expectation_gap.01.result_body` | AC-001·006 |
| 운세 요약 | `ux.result_expectation_gap.01.fortune_summary` | AC-001·002·004·006 |
| 유료 안내 자리 | `ux.result_expectation_gap.01.paid_slot` | AC-001·002·003·004·006 |
| 결제 안내 카드와 그 버튼 | `ux.epic_20261104.03.guide_card`, `ux.epic_20261104.03.guide_button` | AC-002·007 |
| 산 결과의 리포트 자리 | `ux.open_to_unlock.01.report_area` | AC-003 |
| 유형 덩어리·이름·그림 | `ux.result_expectation_gap.01.type_block`, `.type_name`, `.type_image` | AC-001·004·005·006 |
| 구획 목록·제목 버튼·본문 | `ux.result_expectation_gap.02.section_list`, `.section_toggle`, `.section_body` | AC-006·007 |
| 반응 항목 묶음 / 시기 특징 덩어리 | `ux.result_expectation_gap.03.reaction_list` / `ux.e2_e3_54_23.01.timing_block` | AC-006 |
| 불러오는 중 표시 | `ux.result_expectation_gap.01.loading_indicator` | AC-005 |
| 주인공 제목 | `ux.epic_20261104.03.result_title` | AC-005(서비스 이름 줄이 그 앞) |

## 9. 테스트 계획 4절 순서 (원문 일부)

> 1. TASK-0a 가 ADR-0054 N절 확인 항목 1~8 을 하고 N절에 적는다(기존 Key, 영어 판 서비스 이름, B, 결과 본문 안 덩어리 최댓값, 브라우저 단계). 멈출 사유가 있으면 시험 작성에 들어가지 않는다.
> 2. 첫 작성 task 가 골든 셋을 B 에서 뽑아 커밋하고 시험 도움 `countFoldedOutChunks`·`readPaidSlotGolden`·`paidSlotInnerMarkup`·`normalizePaidSlotMarkup` 을 동작하는 꼴로 쓴 뒤 TC-002·003·006·007(`baseline: green`)을 쓴다. 이 도움은 시험 쪽 코드라 던지기만 하는 스텁으로 두지 않는다(그러면 green 이어야 할 TC 가 red 로 선다).

S4a 보충: 시험 도움(`apps/web/test-support/`)과 골든은 엔지니어 경로라 TASK-0a 가 쓴다. 인수 시험 파일은 QA 경로라 TASK-0d·TASK-3 이 쓴다. 「확인 뒤 N절에 적는다」 의 N절은 Product ADR 이라 워커가 쓰지 못한다. 확인 답은 `.planning/epics/result-expectation-gap-2/impl/TASK-0a.md` 「확인 기록」 에 쓴다.
