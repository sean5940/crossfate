<!-- template: task-context/v1.0 -->
# TASK-1 설계 사본 (ADR-0049 2.2·2.3·2.4, UXDR-0041, TC)

S4b 워커는 Product 를 읽지 못한다. 정본은 Product 이고 아래 해시와 다르면 낡은 것이다.

- 원본: `decisions/adr/0049-close-i2-carryover.md` / git_blob `28b6cbe7a44032df357ac6e98f2977a81fb69b5e` (2.2·2.3·2.4·6절 발췌)
- 원본: `decisions/uxdr/0041-calc-start-on-input-open.md` / git_blob `204a77986221f227ed5461f93d09207b2e5fd8b9`
- 원본: `epics/epic-20261116-i3/ux/screens/UX-epic-20261116-i3-03.md` / git_blob `ab989937a1b6709526e8a62c0b4f2412641f874f`(이 사본에 옮기지 않았다. 입력란·배치·문구·오류 표시를 바꾸지 않고 보이지 않는 표지만 더한다는 UXDR-0041 이 이 task 에 필요한 전부다)
- 원본: `epics/epic-20261116-i3/test-plan.md` / git_blob `6fd46a6958b7fa4912c089d597563dd7ceceba56` (TC-004·007·008)
- 원본: `epics/epic-20261116-i3/analytics-spec.md` / git_blob `dc7b368605e1283b0fbab5e87b2f1070dddb4ab8` (EVT-epic-20261116-i3-02)

## 1. 계획 시점 Source 사실

- 출생 정보 입력 화면 시험 진입점 `birthPageElement(locale, searchParams?)`: `apps/web/components/start-intent/birth-flow.ts`. 페이지 본체 `apps/web/app/[locale]/birth/page.tsx`. 입력 폼 `apps/web/components/BirthForm.tsx`.
- `trackEvent`: `apps/web/lib/analytics/client.ts`. `getConsent()`(반환 `'granted'`·`'denied'`·null 꼴): `apps/web/lib/analytics/consent-client.ts`. `TrackOnMount`: `apps/web/components/analytics/TrackOnMount.tsx`(ref 로 개발 모드 두 번 실행을 막는다).
- 반응 API: `apps/web/app/api/result-reactions/route.ts` → `apps/web/server/reactions/handle-reaction.ts` 가 86행에서 `reactionItemKeysOf(reading)`(`apps/web/server/result-view/timing-item.ts` 17행)로 항목을 확인한다. `selectReactionItemsFor` 는 `apps/web/server/result-view/reaction-items.ts` 에 있고 `assemble.ts` 176행이 부른다.
- 유형 페이지 Key 도우미 `apps/web/server/type-pages/ux-key.ts`(`TYPE_INTRO_UX_KEYS`·`TYPE_CTA_UX_KEY`).

## 2. ADR-0049 원문

### 2.2 calc_start (REQ-epic-20261116-i3-006, AC-006)

- 이름은 `calc_start` 다. 앞 에픽들의 지표 이벤트 명세에 같은 일을 하는 이벤트가 없다.
- `AnalyticsEventParamMap` 에 `calc_start: Record<never, never>`(매개변수 없음)를 더하고 `ANALYTICS_EVENT_PARAMS.calc_start` 는 빈 목록이다. `sanitizeEventParams('calc_start', {})` 는 빈 객체를 내고 null 이 아니다. 어떤 매개변수가 와도 허용 목록에 없어 버린다. 그래서 생년월일·성별·출생 시각·출생지·닉네임이 실릴 칸이 없다.
- 새 클라이언트 컴포넌트 `CalcStartTracker` 를 출생 정보 입력 화면 본문 안에 둔다. 입력란·배치·문구·오류 표시는 바꾸지 않는다. 컴포넌트는 글자와 모양이 없는 요소 `<span hidden data-ux-key="ux.epic_20261116_i3.03.calc_start_mark" />` 를 그린다(UXDR-0041). 시험이 이 요소로 화면이 열렸음을 확인한다.
- 보내는 때: 마운트 때 `getConsent()` 가 `'granted'` 이면 `trackEvent('calc_start', {})` 를 한 번 부른다. 마운트마다 한 번이고 React 개발 모드 두 번 실행은 ref 로 막는다(`TrackOnMount` 와 같은 방식). 같은 화면을 새로고침하거나 이동했다 돌아오면 새 마운트라 그때마다 한 번이다. 입력을 고치거나 오류가 나도 더 보내지 않는다. 시작 표시가 붙은 주소 등 어느 길로 열려도 같다.
- 동의: `getConsent()` 가 `'denied'` 이거나 null 이면 보내지 않는다. 나중에 허용해도 그 화면에서 거꾸로 보내지 않는다. `TrackOnMount` 와 `trackEvent` 의 줄 세우기(동의 고르기 전에 난 이벤트를 메모리에 두었다가 허용하면 보냄)는 쓰지 않는다.
- 측정 ID 는 `GA4_MEASUREMENT_ID` 환경 값이고 코드에 값을 적지 않는다. 동의 장치·허용 매개변수 방식·주소 지우기는 바꾸지 않는다.
- 유형 페이지는 `calc_start` 를 직접 보내지 않는다. 세 결과 만들기 버튼의 이동은 지금 그대로이고 누르면 입력 화면이 열려 그 화면의 `CalcStartTracker` 가 보낸다.

### 2.3 반응 저장의 항목 키 확인 (REQ-epic-20261116-i3-005, AC-005)

- 새 모듈 `apps/web/server/result-view/reaction-keys.ts` 가 항목 키의 정본 자리다. 상수 `REACTION_KEY_LOCALE = 'ko'` 로 결과 읽기를 만들고 `reactionKeysOfResult(source, resultId)` 가 그 읽기에 `reactionItemKeysOf`(= `selectReactionItemsFor(personality)` 의 키들 + 시기 항목 키)를 적용해 낸다. 함수는 언어 인자·요청의 언어 문맥·`ENABLED_LOCALES` 같은 환경 값을 읽지 않는다. 읽기가 null 이면 null 이다.
- 반응 API(`/api/result-reactions`)는 처리 순서 3 의 항목 확인을 `reactionKeysOfResult` 로 한다. 키가 목록에 없으면 400 `unknown_item` 이고 저장소에 쓰지 않는다. 요청·응답 꼴과 저장소는 바꾸지 않는다.
- 결과 화면의 반응 항목은 `reactionItemsForLocale(canonical, localized)` 가 정한다. 항목 집합과 순서는 정본 읽기(`REACTION_KEY_LOCALE`)의 `selectReactionItemsFor(canonical.personality)` 이고 항목마다 글은 그 언어 읽기(`localized.personality` 의 `features`·`others`)에서 같은 항목 키를 가진 문장의 글이다. 그 언어 읽기에 같은 키의 문장이 없으면 정본 읽기의 글을 쓴다. 한국어·영어 읽기는 항목 키가 같아 이 함수가 `selectReactionItemsFor(localized.personality)` 와 같은 값을 낸다.
- 운영 코드에서 항목 키를 정하는 곳을 이 두 함수로 모은다. `reactionItemKeysOf`·`selectReactionItemsFor` 를 직접 부르는 곳이 남으면 TASK-0a 가 호출처를 `impl/TASK-0a.md` 에 적었으니 그 목록을 바꾼다.
- `selectReactionItemsFor` 의 규칙은 바꾸지 않는다. B 에서 이 함수가 스텁이면 이 task 가 규칙을 넣지 않는다.

### 2.4 유형 페이지 화면 Key (REQ-epic-20261116-i3-002, AC-002 의 Key 부분)

- `typePageUxKey(element)` 한 함수가 유형 페이지 화면의 Key 문자열을 모두 낸다. 요소 이름은 앞 에픽 레지스트리의 값이다: type-intro-pages-32 의 `page_title`·`cta_top`·`systems_section`·`systems_heading`·`system_item`·`system_name`·`system_value`·`system_body`·`cta_systems`·`example_section`·`example_heading`·`example_item`·`faq_section`·`faq_heading`·`faq_item`·`faq_question`·`faq_answer`·`cta_bottom`·`hub_link`(접두 `ux.type_intro_pages_32.01.`), 앞 증분의 `personality_section`·`wealth_section`(접두 `ux.epic_20261116_i2.02.`). 레지스트리 행은 더하지 않는다.
- 유형 페이지 서버 컴포넌트가 `data-ux-key` 에 이 함수의 출력만 쓴다. 문자열 리터럴로 Key 를 적은 곳은 이 함수 안뿐이다. 시험이 32장(한국어·영어)의 렌더 결과에서 `data-ux-key` 값 집합을 모아 `TYPE_PAGE_UX_ELEMENTS` 마다 `typePageUxKey` 의 출력과 견줘 같음을 본다(영어 판은 한국어 판에만 있는 요소를 제외, 목록은 `impl/TASK-0a.md` 확인 4).

### 6절 시그니처

```text
apps/web/server/result-view/reaction-keys.ts   // import 'server-only'
  export const REACTION_KEY_LOCALE: 'ko'
  export function reactionKeysOfResult(source: ResultReadingSource, resultId: string): Promise<readonly string[] | null>
  export function reactionItemsForLocale(canonical: ResultReading, localized: ResultReading): readonly ReactionItem[]
apps/web/app/api/result-reactions/route.ts   // 항목 확인을 reactionKeysOfResult 로. null 이면 404 not_found, 목록에 itemKey 가 없으면 400 unknown_item
apps/web/lib/analytics/events.ts   // calc_start: Record<never, never>, ANALYTICS_EVENT_PARAMS.calc_start 빈 목록(TASK-0a 가 더했다)
apps/web/components/forms/CalcStartTracker.tsx   // 'use client'. 위치는 ADR 의 가정이고 확인 3 의 답을 따른다
  export function CalcStartTracker(): JSX.Element
apps/web/components/type-pages/ux-key.ts   // 실제 위치는 apps/web/server/type-pages/ux-key.ts
  export const TYPE_PAGE_UX_ELEMENTS / TypePageUxElement / typePageUxKey(element): string
    // personality_section·wealth_section 은 'ux.epic_20261116_i2.02.<element>', 나머지는 'ux.type_intro_pages_32.01.<element>'
```

필수 게이트 시험(비인수, CIC-0001): `reaction keys are language independent`(604명 표본에서 `reactionKeysOfResult` 의 키(시기 항목 키 제외)가 `reactionItemsForLocale` 의 키 집합과 같고 locale 이 ko·en·켜지지 않은 코드인 읽기에서 모두 같음. 함수 인자 수 1·2), `calc_start params are empty`, `type page ux keys match registry`(`TYPE_PAGE_UX_ELEMENTS` 마다 `typePageUxKey` 출력이 앞 에픽 두 레지스트리 파일의 UXKEY 값 가운데 있고 레지스트리 값이 목록에 모두 있음).

### UXDR-0041 결정

`calc_start` 는 분석 쿠키에 동의한 방문자에게 출생 정보 입력 화면이 그려질 때 화면을 연 한 번에 한 번 보낸다. 입력란에 처음 글을 쓸 때 보내지 않고 동의하지 않았으면 보내지 않는다. 시험이 이 시점을 화면에서 확인하도록 글자 없는 보이지 않는 표지 하나(`ux.epic_20261116_i3.03.calc_start_mark`)를 둔다. 같은 화면을 다시 열면 열 때마다 한 번이고 입력을 고치거나 오류를 만나도 더 보내지 않는다. 매개변수에 출생 입력 값을 담지 않는다.

## 3. 이 task 의 TC 관측 결과 (테스트 계획 TC-004·007·008. 전제·동작은 `context/TASK-0d.md` 2절)

### TC-epic-20261116-i3-004 유형 페이지 32장(ko·en)의 화면 Key 문자열이 typePageUxKey 한 함수의 출력과 같고 그 함수의 출력이 앞 에픽 레지스트리 값과 같다
verifies: AC-epic-20261116-i3-002; oracle: integration

- (가) 출력이 모두 `REG` 안에 있고 `REG` 의 값이 모두 출력 집합에 있다(두 집합이 같다). `personality_section`·`wealth_section` 의 출력은 접두 `ux.epic_20261116_i2.02.`, 나머지는 `ux.type_intro_pages_32.01.` 이다. 요소 이름이 다르면 출력이 다르다(21개 모두 서로 다른 문자열).
- (나) 모든 `S[locale][typeKey]` 값이 (가) 출력 집합의 부분집합이다. 한국어 판의 `S[ko][typeKey]` 가 모든 유형에서 `page_title`·`cta_top`·`systems_section`·`example_section`·`faq_section`·`cta_bottom`·`personality_section`·`wealth_section` 요소의 Key 를 모두 담는다. `personality_section`·`wealth_section` Key 는 페이지마다 정확히 1개다.
- (다) `ux-key.ts` 밖에 Key 문자열 리터럴이 0개다(요소 이름만 인자로 넘긴다).

### TC-epic-20261116-i3-007 604명 표본의 결과마다 화면이 고른 반응 항목 키로 맞다를 보내면 한국어·영어·켜지지 않은 언어 문맥에서 모두 저장되고 고르지 않은 키는 unknown_item 이며 두 키 집합이 같다
verifies: AC-epic-20261116-i3-005; oracle: integration

- (가)(나) 세 문맥의 `screenItems` 키 집합이 서로 같고 `reactionKeysOfResult` 의 시기 항목 키를 뺀 집합과 같다. 결과마다 같다. 목록 순서는 세 문맥이 같다. `zz` 읽기에 같은 키의 문장이 없을 때 글은 정본 읽기의 글이다(`en` 과 `zz` 의 항목 수가 `ko` 와 같다).
- (다) 응답이 문맥마다 모두 저장 성공(`saved`)이다. 저장된 행의 결과 아이디가 보낸 결과, 항목 키가 보낸 키와 같고 값이 `yes` 다. 같은 (결과, 키)를 세 문맥이 다시 보내도 행이 늘지 않고 결과마다 행 수가 `screenItems` 길이와 같다.
- (라) 고르지 않은 키(다른 결과의 키, `ITEM_KEY_PATTERN` 에 안 맞는 `''`·`'x'`·`'a b'`·300자 문자열)에 응답이 모두 400 `unknown_item` 이다(세 문맥 모두). 저장된 행이 늘지 않는다. 시험이 쓴 결과 아이디가 없는 결과이면 404 `not_found` 이고 행이 0건이다.

### TC-epic-20261116-i3-008 동의한 상태에서 입력 화면을 열면 calc_start 가 열 때마다 1건 나가고 동의하지 않았거나 고르기 전이면 0건이며 나중에 한 동의로 거꾸로 나가지 않고 출생 입력은 실리지 않는다
verifies: AC-epic-20261116-i3-006; oracle: widget; observes: EVT-epic-20261116-i3-02

- (가) 유형 페이지를 렌더만 한 상태에서 `calc_start` 가 0건이고 세 CTA(`typePageUxKey('cta_top')`·`('cta_systems')`·`('cta_bottom')`)의 `href` 경로가 입력 화면 경로(`/birth`)다. 입력 화면을 렌더하면 이벤트 목록에서 `type_page_view`(또는 probe 가 기록하는 `/type/` 경로 `page_view`) 뒤에 `calc_start` 가 정확히 1건이다. 그 사용자 정의 매개변수 키가 0개다.
- (나) 한 번 열 때마다 정확히 1건이고 열 번 3건이다. `StrictMode` 렌더 한 번에서도 1건이다.
- (다) 입력·오류 뒤 `calc_start` 가 늘지 않는다(그대로 1건).
- (라) `denied` 에서 `calc_start` 가 0건이다.
- (마)(바) `unset` 에서 렌더 직후 0건이고 허용을 고른 뒤에도 0건이다(나중에 한 동의로 거꾸로 보내지 않는다). 이미 열린 화면에서 `denied` 가 허용으로 바뀌어도 0건이다. 그 뒤 화면을 새로 열면 1건이다.
- 모든 경우에 모든 `calc_start` 호출의 매개변수 값 가운데 픽스처의 생년월일·성별·출생 시각·출생지·닉네임과 같은 것이 0개다.
