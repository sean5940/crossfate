# TASK-33 설계 사본 — 결과 페이지 서비스 이름 줄(UXDR-0048)

이 파일은 2026-11-27 S4a 재진입에서 둔 사본이다. TASK-33(엔지니어)이 따른다. 워커는 Product 를 읽지 못하므로 ADR-0016 2절·6절의 서비스 이름 줄 몫과 화면 명세 줄을 여기 옮겼다. 테스트 계획 1절 「서비스 이름 줄」 과 TC-035 전체는 `context/TASK-32.md` 2절에 있다. 이 줄에 관해서는 이 파일이 `context/TASK-0a.md`·`context/TASK-23.md` 의 ADR-0016 사본을 이긴다.

## 1. 입력 sha256 (입력 매니페스트 created 2026-11-27T01:08:00+0900)

| Product 경로 | git blob | sha256 |
|---|---|---|
| decisions/adr/0016-result-page-assembly.md | bd101e60ea1c87f17301045e57350a1cb0c3baf9 | 2b33448823d3ced71330cb2ed39301604a005dc26e10ce18cb4d29e551f330a7 |
| decisions/uxdr/0048-service-name-line.md | df904bc28f2259df4d3aa052188f8bbe30f44b0f | e65e619916cf30ee20e905a909c11dd1fe0ea0107310150936f3f693fa62ee78 |
| epics/result-expectation-gap/ux/screens/UX-result-expectation-gap-01.md | 727f5a4e520de099d19233d9f538efe77f797b71 | f534c234017f5bad5de3a96694ffb782b977368c8d5ba439f971857ae2216533 |
| epics/result-expectation-gap/test-plan.md | f149c9802df54b2002bd3bb45431e3a4e1d0911b | 279c3212c7d77018d99082e4a7d15772128aa396a5fcc469d5b61668c3d4f785 |
| decisions/adr/0020-deployment.md | 0dd7316172f14e15899cf86e27b863990b37df11 | 074702f056428766f80cb78a444e70b3e77e95ed61506851486699a8ae2dfd05 |

## 2. ADR-0016 원문

### 2.1 결정 문장 끝

> 서비스 이름 줄(UXDR-0048)은 `ResultPageFrame` 의 머리 칸(`data-result-part="header"`) 맨 앞에 표시 부품 `ResultServiceNameLine` 하나로 그리고 결과 페이지와 불러오는 중 표시가 같은 부품을 쓴다. 모양은 ADR-0052 의 `CALM_SERVICE_NAME_LINE` 한 상수를 같이 쓴다.

### 2.2 2절 「서비스 이름 줄」 전체

> - 서비스 이름 줄(UXDR-0048, UX-result-expectation-gap-01 1절·3절·loading). 수용 기준이 없는 화면 명세 요구다.
>   - 부품. `ResultServiceNameLine`(6절, 상태·효과 없는 표시 부품)이 `p` 요소 하나에 서비스 이름 글자를 그린다. 링크(`a`)·버튼·제목(`h1`~`h6`)이 아니고 `data-ux-key`·`tabIndex`·누름 처리가 없다. 오른쪽 끝에 둘 조작(`trailing`)을 받으면 뿌리가 `div` 한 줄이 되고 그 안에 이름 `p` 와 조작을 둔다. 조작은 받은 노드를 그대로 두고 마크업·Key 를 바꾸지 않는다.
>   - 모양. 클래스는 ADR-0052 6절의 `CALM_SERVICE_NAME_LINE` 하나다(DESIGN.md `service-name-line`: 제목 서체 17px 400, 행간 1.5, text 색, 위아래 여백 10, 아래 line 1px, 아래 바깥 여백 16). 이 에픽이 같은 값을 다른 상수로 다시 적지 않는다. epic root 에 그 상수가 아직 없으면(ADR-0052 코드가 main 에 들기 전) 이 에픽 task 가 `apps/web/components/omikuji/calm.ts` 에 ADR-0052 6절 글 그대로의 이름·낱말로 더한다. 나중에 머지하는 쪽이 정의 하나만 남긴다. 새 색·서체·그림자가 없다(`ui_lint` 의 `design_color_drift`·`raw_color` 를 늘리지 않는다).
>   - 글자. `getResultServiceName(locale)`(6절) 하나가 정한다. ko 는 화면 명세 3절 정본 「교차운세」 다. 코드에 같은 값의 사이트 이름 상수나 번역 키가 이미 있으면(ADR-0052 의 `OMIKUJI_SERVICE_NAME` 포함) 그것을 읽고 값을 다시 적지 않는다. en 은 지금 영어 판이 쓰는 서비스 이름(영어 페이지 메타 제목이나 사이트 이름 문구)을 읽는다. 그 값이 어디 있는지는 TASK-0a 가 확인해 N절에 적는다. 코드에 영어 판 서비스 이름이 없으면 값을 지어 넣지 않고 N절 상류 확인 요청 「영어 판 서비스 이름」 으로 올린다. 그 답 전에는 en 결과 페이지에 이 줄을 그리지 않는다(빈 줄을 두지 않는다).
>   - 자리. 결과 페이지는 `ResultPageFrame` 의 `header` 칸에 이 부품을 맨 앞으로 넣는다. 그래서 문서 순서로 `result_body` 보다 앞이고 `result_body` 의 직계 자식 수·순서(AC-result-expectation-gap-001·026)는 바뀌지 않는다. 한 페이지에 정확히 하나다. 구매 상태·언어 판·브라우저 문맥·`data-result-layout` 값과 상관없이 같다. 폭 1024 이상에서는 틀의 같은 왼쪽 선에서 시작해 틀 폭 전체를 가로지른다(`split` 이면 두 단 위, UXDR-0048 부연).
>   - 머리 칸의 다른 것. epic root 코드의 결과 본문 밖 머리(ADR-0029 2.1 의 `ResultHeader`, `h1` `ux.epic_20261104.03.result_title`)는 이 에픽이 바꾸지 않는다. 그 `h1` 은 이 줄 바로 아래 지금 모양 그대로 둔다. 화면 명세 1절의 「기존 제목 글이 화면에 문단으로 있으면 이 줄로 갈음하고, 문서 제목이 필요하면 보이지 않는 `h1` 로 둔다」 는 본문 문단으로 그린 제목 글에만 적용한다고 읽었다. ADR-0029 의 보이는 `h1`(닉네임 제목)을 보이지 않게 바꾸면 승인된 epic-20261104 의 화면 결정을 바꾸는 일이라 이 ADR 이 하지 않고 N절 상류 확인 요청 「결과 페이지 머리의 제목」 으로 올린다. 머리에 공유 조작이 있으면 그 조작을 `trailing` 으로 넘겨 같은 줄 오른쪽 끝에 둔다. ADR-0029 판의 공유 상자는 페이지 끝 다음 행동 덩어리(`next_actions`)에 있어 옮기지 않는다. 페이지가 이미 맨 위에 서비스 이름을 따로 보이고 있으면 그것을 이 부품으로 바꾸고 둘을 두지 않는다. 지금 머리 칸에 무엇이 있는지는 TASK-0a 가 N절에 적는다(N절 확인 항목).
>   - 세기. 이 줄은 결과 본문 밖의 이름 한 줄이라 접힘 밖 본문 덩어리가 아니다(UXDR-0048 부연, UX-result-expectation-gap-01 1절). 아래 「접힘 밖 덩어리 세기」 의 「`result_body` 밖 본문 덩어리」 에 들지 않는다. ADR-0029 의 머리 `h1` 도 제목이라 세지 않는다(지금 규칙 그대로).
>   - 불러오는 중. `loading.tsx` 도 같은 부품을 `ResultPageFrame`(`layout` 은 `single`)의 `header` 칸에 넣고 본문 칸에 `ResultLoadingIndicator` 를 둔다. 로캘은 `loading.tsx` 가 params 를 받지 못하므로 클라이언트 쪽에서 `useParams()` 로 읽는 작은 감쌈(`ResultLoadingFrameHeader`, 6절)이 고른다. 서비스 이름은 결과 데이터가 아니라 REQ-result-expectation-gap-016 에 걸리지 않는다. en 이름 답 전에는 en 불러오는 중 표시에도 줄을 그리지 않는다.
>   - 시험. 수용 기준이 없어 인수 TC 가 보지 않는다(ADR-0052 2.9 와 같은 처리). 필수 게이트에서 도는 이 에픽의 비인수 단위 시험 셋이 본다. (1) `renderToStaticMarkup(<ResultServiceNameLine name="교차운세" />)` 가 `p` 하나이고 글자가 「교차운세」 이며 `a`·`button`·`h1`~`h6`·`data-ux-key`·`tabindex` 가 0개다. (2) `resultPageElement('ko', …)` 렌더에서 그 글자를 담은 `p` 가 정확히 하나이고 `data-result-part="header"` 안에 있으며 문서 순서로 `result_body` 앞이다. `result_body` 첫 자식은 이 줄 때문에 바뀌지 않는다. (3) `loading.tsx` 렌더에서 같은 줄이 하나다. 화면 맨 위에 보이는지와 폭 1280 의 기준선은 S5 화면 검토가 본다. 결과 페이지 머리나 `result_body` 앞 첫 요소·첫 글자를 단언하는 기존 시험(이 에픽·epic-20261104·fortune-calendar·seo-geo-aeo)이 이 줄 때문에 red 가 되면 그 단언의 뜻(그 요소가 있는가·순서)을 바꾸지 않고 서비스 이름 줄을 건너뛰어 보게만 고친다. 그 목록은 TASK-0a 가 N절에 적는다.
> - 불러오는 중(REQ-result-expectation-gap-016, AC-result-expectation-gap-020). `apps/web/app/[locale]/result/[id]/loading.tsx` 는 위 서비스 이름 줄과 `ResultLoadingIndicator` 만 그린다. (이하 줄은 앞 판과 같다.)

### 2.3 6절 서비스 이름 줄 블록

```text
apps/web/components/result-layout/messages.ts
  export function getResultServiceName(locale: AppLocale): string | null   // UXDR-0048. ko '교차운세'(같은 값의 기존 사이트 이름 상수·번역 키가 있으면 그것을 읽는다). en 은 지금 영어 판이 쓰는 서비스 이름(TASK-0a 가 자리를 N절에 적는다). 코드에 영어 판 이름이 없으면 null 이고 그때 줄을 그리지 않는다(N절 상류 확인 요청). ResultLayoutMessages 에 칸을 더하지 않는다

apps/web/components/result-layout/ResultServiceNameLine.tsx   // 새 파일. 서버·클라이언트 공용 표시 부품(상태·효과 없음). UXDR-0048
  export interface ResultServiceNameLineProps { name: string; trailing?: React.ReactNode }
  export function ResultServiceNameLine(props: ResultServiceNameLineProps): JSX.Element
    // trailing 이 없으면 p 하나(className = CALM_SERVICE_NAME_LINE, ADR-0052 6절 calm.ts), 글자 = name. 있으면 div 한 줄(같은 클래스, 가로 배치) 안에 이름 p 와 trailing 을 그대로
    // a·button·h1~h6·data-ux-key·tabIndex·onClick 없음. 새 색·서체 클래스 없음

apps/web/components/result-layout/ResultLoadingFrameHeader.tsx   // 'use client'. loading.tsx 가 params 를 받지 못해 둔다
  export function ResultLoadingFrameHeader(): JSX.Element | null   // useParams() 의 locale 로 getResultServiceName 을 불러 ResultServiceNameLine 을 그린다. null 이면 null

apps/web/components/omikuji/calm.ts   // ADR-0052 6절이 정본. epic root 에 아직 없으면 이 에픽 task 가 그 글 그대로 더한다(2절 「서비스 이름 줄」)
  export const CALM_SERVICE_NAME_LINE: string   // 낱말에 'font-display'·'text-[17px]'·'font-normal'·'leading-[1.5]'·'py-[10px]'·'border-b'·'mb-4'. 글자색 text·구분선 line 은 테마 토큰 클래스

apps/web/app/[locale]/result/[id]/page.tsx
  // serviceName = getResultServiceName(locale)   (UXDR-0048)
  // header = <>{serviceName && <ResultServiceNameLine name={serviceName} trailing={머리의 공유 조작(있을 때만)} />}{기존 머리(ADR-0029 ResultHeader h1, 지금 모양 그대로)}</>
  // <ResultPageFrame layout={layout} header={header} pageEnd={기존 페이지 끝 요소(결과 지우기 등)}>
  //   <ResultBody model={assembleResultBody(...)} paidSlot={기존 리포트 자리(ADR-0001)} layout={layout} … />
  // </ResultPageFrame>

apps/web/app/[locale]/result/[id]/loading.tsx
  export default function Loading(): JSX.Element   // <ResultPageFrame layout="single" header={<ResultLoadingFrameHeader />} pageEnd={null}><ResultLoadingIndicator /></ResultPageFrame>. 결과 데이터를 받지 않는다(REQ-result-expectation-gap-016)
```

### 2.4 3절 리스크 두 행

| 리스크 | 발현 시 영향 | 모니터링 방법 |
|---|---|---|
| 서비스 이름 줄이 결과 페이지에 둘(사이트 이름을 이미 보이는 곳이 있거나 머리 칸과 본문 칸이 각각 그림) | 같은 이름이 두 번 보이고 UXDR-0048 「둘을 두지 않는다」 를 어긴다 | 비인수 단위 시험 (2)·(3) 이 그 글자를 담은 `p` 가 하나인지 센다. TASK-0a 가 지금 머리 칸 요소 목록을 N절에 적는다 |
| 영어 판 서비스 이름이 코드에 없음 | en 결과 페이지 첫 화면에 서비스 이름이 없다(design-po-06) | TASK-0a 가 확인한다. 없으면 N절 상류 확인 요청 「영어 판 서비스 이름」 을 올리고 답 전에는 en 에 줄을 그리지 않는다. S5 가 en 결과 페이지 첫 화면을 본다 |

### 2.5 N절 상류 확인 요청 「결과 페이지 머리의 제목」 요지

ADR-0029 의 보이는 `h1`(Key `ux.epic_20261104.03.result_title`)을 어떻게 할지 묻는 `[S3]` 질문이다. 제안은 (a) 「보이는 제목을 그대로 두고 서비스 이름 줄을 그 위에 더한다」 이고 「답 전에는 2절 「서비스 이름 줄」 대로 (a) 모양으로 짓는다」.

## 3. 화면 명세 UX-result-expectation-gap-01 원문

1절:

> 진입 화면이라 스크롤 전 첫 화면에 세 가지가 함께 있다(UXDR-0048): 서비스 이름(맨 위 서비스 이름 줄 「교차운세」), 무엇을 얻는지(운세 요약 `올해의 운세` 와 요약 줄), 주 행동(유료 안내 자리의 결제 화면 진입, 산 결과는 열어보기 버튼이나 연 리포트).
>
> 서비스 이름 줄(UXDR-0048): 결과 본문 밖 바로 위에 「교차운세」 한 줄을 둔다. 모양은 DESIGN.md `service-name-line` 값 그대로다(제목 서체 17px 400, 행간 1.5, text 색, 위아래 여백 10, 아래 line 1px 구분선, 그 아래 16 띄우고 결과 본문). 링크도 제목(`h1`)도 아니고 Key 를 달지 않는다. 지금 결과 페이지에 공유 조작이 있으면 같은 줄 오른쪽 끝에 그대로 둔다. 기존 제목 글이 화면에 문단으로 있으면 이 줄로 갈음하고, 문서 제목이 필요하면 화면에 보이지 않는 `h1` 로 둔다. 페이지가 이미 맨 위에 서비스 이름을 보이면 그것을 이 꼴로 맞추고 둘을 두지 않는다. 결과 본문 밖이라 아래 접힘 밖 덩어리 수에 들지 않는다. 결과 페이지의 모든 상태·문맥(loading 포함)에 같은 자리로 있다.

loading 절:

> - 서비스 이름 줄(1절)은 결과 데이터가 아니라 응답 전에도 같은 자리에 있다. 그 아래 결과 본문 자리에는 불러오는 중 표시(`loading_indicator`)만 보인다.

3절 문구 표 두 행:

| 요소 | 문구 |
|---|---|
| 서비스 이름 줄 | 교차운세 |
| 서비스 이름 줄(en) | 지금 영어 판이 쓰는 서비스 이름 그대로(이 에픽이 정하지 않는다) |

## 4. 테스트 계획 TC-result-expectation-gap-023 관측 결과(새 판)

> - 관측 결과: `01.loading_indicator` 가 하나이고 그 안 `role="status"` 텍스트가 `결과를 불러오고 있어요`(`en` 은 `Loading your result`)다. 렌더 안에 `01.type_name`·`01.type_image`·`01.type_block`·`03.*` Key 요소와 `img` 가 0개이고 텍스트와 속성 값에 금지 목록 문자열이 0건이다. `Loading` 은 인자를 받지 않는다(`Loading.length` 가 0). 렌더에 서비스 이름 줄(1절 「서비스 이름 줄」)이 있어도 이 TC 는 그 줄을 단언하지도 금지 목록에 넣지도 않는다(결과 데이터가 아니다, UXDR-0048 부연).

전제는 앞 판과 같다: `next/navigation` 의 `useParams` 를 `{ locale: 'ko', id: R_MAIN }` 를 내게 모듈 대체하고 `en` 으로 한 번 더 렌더한다. 시험 파일 `test/acceptance/result-expectation-gap/loading-indicator.test.tsx` 는 `@/node_modules/next/navigation.js` 를 `vi.mock` 하고 `render(<Loading />)` 로 jsdom 에 그린다. 그래서 `loading.tsx` 가 그리는 `ResultPageFrame` 과 `ResultLoadingFrameHeader` 는 jsdom 에서 동기 렌더가 되어야 한다(`async` 서버 컴포넌트·`server-only` import 가 없어야 한다).

## 5. ADR-0020 7절 줄(2026-11-27)

> - 서비스 이름 줄 시험(2026-11-27, ADR-0016 2절 「서비스 이름 줄」 「시험」): 이 줄은 수용 기준이 없어 이 job 에 새 TC 가 없다. 결과 페이지 머리나 `result_body` 앞 첫 요소·첫 글자를 단언하는 인수 시험(이 에픽·epic-20261104·fortune-calendar·seo-geo-aeo)이 이 줄 때문에 red 가 되면 위 「다른 에픽 인수 시험」 과 같은 규칙대로 이 에픽 task PR 이 그 단언의 뜻을 바꾸지 않고 서비스 이름 줄을 건너뛰어 보게만 고친다. 고친 시험의 TC-ID 앞머리와 job id·job name·필수 여부·명령·대상 경로·리포트 단계는 그대로다. (이하 생략)

## 6. S4a 가 Source 에서 본 것 (ADR-0016 N절 「TASK-0a 가 이 판 몫으로 확인해 이 절에 적을 것」 (1)~(4), epic root 작업 트리 HEAD `6482d2b1`)

| 확인 항목 | 본 것 |
|---|---|
| (1) 머리 칸 요소 | `page.tsx` 의 `main` 맨 앞은 `ResultHeader` 하나다. `ResultHeader.tsx` 는 `header.mb-7 > h1[data-ux-key=ux.epic_20261104.03.result_title]` 뿐이고 `p` 가 없다. 공유(`ShareBar`)는 페이지 끝 `NextActions` 안이라 머리에 조작이 없다. 그래서 `trailing` 은 넘기지 않는다. 결과 페이지에서 서비스 이름을 이미 보이는 요소는 없다(`ui.meta.brand` 를 그리는 곳은 홈·유형·체계·약관·궁합 opengraph 등이고 결과 페이지 본문은 아니다. 결과 opengraph 이미지는 이미지라 페이지 머리가 아니다) |
| (2) `calm.ts`·오미쿠지 서비스 이름 | `apps/web/components/omikuji/calm.ts` 는 있고 `CALM_PRIMARY`·`CALM_OUTLINE`·`CALM_TOGGLE` 셋뿐이다. `CALM_SERVICE_NAME_LINE`·`OmikujiServiceNameLine`·`OMIKUJI_SERVICE_NAME` 은 epic root 에 없다. 그래서 이 task 가 `CALM_SERVICE_NAME_LINE` 을 2.3 의 낱말로 더한다. 글자색·구분선 색은 이 파일의 다른 상수처럼 `text-[var(--color-text)]`·`border-[var(--color-line)]` 꼴의 테마 변수 클래스다(새 색 없음) |
| (3) 사이트 이름 자리 | `apps/web/i18n/ko/ui.json` `meta.brand` 가 「교차운세」, `apps/web/i18n/en/ui.json` `meta.brand` 가 「Crossfate」 다(`meta.titleSuffix` 도 ` - Crossfate`). 다른 페이지는 `ui.meta.brand` 로 그린다(`app/[locale]/page.tsx:92` 등). 그래서 영어 판 서비스 이름이 코드에 있고 상류 확인 요청 「영어 판 서비스 이름」 은 묻지 않는다. `getResultServiceName` 은 `ko`·`en` 의 `meta.brand` 를 읽고 값을 다시 적지 않는다 |
| (4) 이 줄 때문에 red 가 될 시험 | 인수 시험 폴더에서 `result_title`·`h1`·`firstElementChild`·`<header` 를 찾았다. epic-20261104 `task5-result.test.ts` 는 `h1` 이 하나이고 Key·글이 맞는지 본다(줄은 `p` 라 그대로 선다). 이 에픽 `page-order.test.ts:137`·`wide-layout.test.ts:252` 는 `result_body` 의 첫 자식을 본다(줄은 `result_body` 밖이라 그대로). seo-geo-aeo·type-intro-pages-32 의 `querySelector("h1")` 은 결과 페이지가 아니다. 그래서 이 줄 때문에 red 가 될 시험은 찾지 못했다. TC-035 (3) 만 조건 (ㄷ) 이 필요하고 그것은 TASK-32 가 먼저 고친다 |
| 틀 | epic root `page.tsx` 는 아직 `ResultPageFrame` 을 쓰지 않는다(`main.max-w-2xl`). `loading.tsx` 는 `<ResultLoadingIndicator />` 하나다. 틀은 TASK-25(PR #826)가 짓는다. 이 task 는 TASK-25 가 epic root 에 머지된 뒤 그 틀의 `header` 칸에 줄을 넣는다 |
