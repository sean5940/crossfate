# epic-20261102 설계 사본 — ADR-0023 2·6절 원문과 Source 대응

S4a 생산 세션이 S4b 워커용으로 옮긴 사본이다. S4b 워커는 Product 를 읽지 못한다. 원문과 다르면 원문이 이긴다.

## 1. 출처

| Product 경로 | git blob | 입력 사본 sha256 |
|---|---|---|
| decisions/adr/0023-dashboard-home-start-intent-checkout-fold.md | 59aaae55e8c94aadc093ba5098d4710d74c19513 | 31ab3d7f08cb3c2af8f6421aed12187be0b4e5a309fb1e3881de4b3dac9a06ab |

ADR-0024(GA4 이벤트·분석 동의·처리방침 GA4 항목) 2·6절은 `context/TASK-2.md`, ADR-0025(배포) 2·6절은 `context/TASK-8.md`, 테스트 계획은 `context/TASK-0b.md`(1절, TC 001~021)와 `context/TASK-0d.md`(TC 022~040, 3·4·5·N절)에 있다. 화면 명세와 UXDR-0019 원문 발췌는 `brief.md` 5절이다.

## 2. ADR-0023 2절 원문

**결정**: 메인 서버 렌더가 `getHomeReadingCount()` 로 결과 수를 받아(500ms 상한, 10분 캐시, 실패 뒤 60초 쉼, 100 미만·실패·초과·끔이면 null) `HomeDashboard` 에 넘기고, 카드 링크는 `publicPath(locale, '/birth')` 에 그룹·궁합이면 `?start=group|match` 를 붙이며, 생년월일 입력은 그 값을 숨은 칸으로 실어 결과 주소에 다시 붙이고, 결과 화면은 시작 표시와 그 기능의 기존 자리가 함께 있을 때만 `StartSlot` 으로 감싸 제목에 포커스를 둔 뒤 주소에서 `start` 를 지우며, 결제 화면은 `CheckoutOpenStepBlock` 의 문서 순서를 접힌 결제 전 안내 → 환불 정책 링크 → 제한 사실 문장 → 동의 칸 → 결제 버튼으로 바꾼다.

부연:

### 2.1 결과 수(REQ-epic-20261102-006~009, NFR-epic-20261102-01)

- 읽기. `ReadingCountSource.countReadings()` 가 `{ personal, match }` 를 낸다. D1 구현은 개인 결과 표와 궁합 표 각각의 `select count(*)` 두 문장을 한 batch 로 친다. 파일 구현은 같은 두 집합의 항목 수를 센다. 지운 결과는 행이 없어 세지지 않는다. 그룹 들어오기로 만든 결과(ADR-0007 2절 들어오기 3)도 개인 결과 행이라 센다. 두 표 이름과, 개인 결과 표에 궁합 행이 섞이는지는 ADR-0018 N절과 같은 확인을 S4a TASK-0a 가 N절에 적는다. 섞여 있으면 개인 결과 쪽 SQL 이 개인 결과만 고른다.
- 합과 하한. 표시 값은 `personal + match` 다. `READING_COUNT_MIN`(100) 미만이면 null 이다. 100 은 PRD N절의 결정이다.
- 시간 상한. 조회를 `READING_COUNT_TIMEOUT_MS`(500)와 겨룬다. 넘기면 null 을 돌려주고 메인을 그린다. 늦게 끝난 조회의 값은 버리지 않고 캐시에 넣는다(다음 요청부터 쓴다). 조회가 throw 하면 null 이고 서버 로그에 한 줄 남긴다. 어느 경우에도 0 이나 이전 값을 지어 보이지 않는다. 캐시에 아직 유효한 값이 있으면 그 값은 지어낸 값이 아니라 60분 안의 저장소 값이므로 쓴다.
- 캐시. isolate 메모리에 값과 읽은 시각을 둔다. `READING_COUNT_TTL_MS`(10분) 안이면 조회하지 않고 그 값을 쓴다. 10분은 REQ-epic-20261102-009 의 60분보다 짧게 잡아 isolate 가 오래 살아도 늦어도 10분 뒤에는 새 값을 읽게 한 값이다. 조회가 실패·초과하면 `READING_COUNT_RETRY_AFTER_MS`(60초) 동안 다시 묻지 않고 null 로 그린다. 느린 저장소에서 모든 요청이 500ms 씩 기다리는 일을 막는다. 같은 isolate 에서 동시에 온 요청은 진행 중인 조회 하나를 함께 기다린다.
- 끄기. 환경 값 `HOME_READING_COUNT` 가 `off` 면 조회하지 않고 null 이다(`isReadingCountEnabled`). AC-epic-20261102-025 의 "결과 수 조회를 끈 판" 이 이 값이고, 운영에서 저장소 부하가 문제일 때 쓰는 끄개다. 기본은 켬이다.
- 시계. 캐시가 쓰는 시각은 `Date.now()` 다. AC-epic-20261102-010 은 `vi.useFakeTimers({ toFake: ['Date'] })` 와 `vi.setSystemTime` 으로 60분을 옮긴다. 타이머까지 바꾸면 500ms 겨루기가 멈추므로 `Date` 만 바꾼다. 시험은 `resetReadingCountCache()` 로 시작한다.
- 숫자와 문구. `formatReadingCountLine(count, locale)` 이 `Intl.NumberFormat`(`ko-KR`·`en-US`)으로 천 단위 쉼표를 넣어 화면 명세 3절의 틀(ko 「지금까지 <N>번 운세를 봤어요」, en 「Fortunes read so far: <N>」)에 넣는다.
- 렌더. 메인 페이지는 요청마다 서버가 그린다(`export const dynamic = 'force-dynamic'`). 결과 수 줄은 처음 HTML 에 있거나 없고 클라이언트가 나중에 끼우지 않는다(UX-epic-20261102-01 loading). 메인이 지금 정적으로 빌드되는 페이지라면 동적이 되는 것이 이 결정의 비용이다(3절 Negative). 페이지 메타데이터·JSON-LD·대표 주소(ADR-0009·0021)는 그대로다.

### 2.2 기능 카드(REQ-epic-20261102-001~003)

- 카드 목록은 `HOME_CARDS[locale]` 하나다. `ko` 는 `personal`·`group`·`match`, `en` 은 `personal`·`match` 다. 영어 메인에는 그룹 카드와 `/group/` 이 든 링크가 없다(AC-epic-20261102-002).
- 주소는 `homeCardHref(card, locale)` 다. `personal` 은 `publicPath(locale, '/birth')`, `group` 은 그 뒤 `?start=group`, `match` 는 `?start=match` 다. 카드 셋은 같은 컴포넌트·같은 제목 수준(`h2`)·같은 클래스로 그려 꼴이 같다(AC-epic-20261102-001).
- 카드는 `HomeCardLink`('use client')의 `a` 하나이고 누르면 ADR-0024 의 `trackEventThen('home_card_click', …)` 뒤 이동한다. 수정 키(Ctrl·Meta·Shift·Alt)나 가운데 단추 누름은 가로채지 않고 브라우저 기본 동작에 맡긴다. 이벤트 실패는 이동을 막지 않는다(REQ-epic-20261102-021).
- `home_view` 는 메인 렌더에 든 `TrackOnMount`(ADR-0024)가 낸다.

### 2.3 시작 표시(REQ-epic-20261102-004·005, AC-epic-20261102-004·005)

- 값과 수단. 시작 표시는 `StartIntent = 'group' | 'match'` 이고 주소 인자 `start` 로 싣는다. 결과 저장 꼴과 쿠키는 바꾸지 않는다. `parseStartIntent(raw, locale)` 는 `match` 는 모든 로캘에서, `group` 은 `ko` 에서만 받고 나머지(빈 값, 알 수 없는 값, 배열, en 의 `group`)는 null 이다(UX-epic-20261102-02 1절 「알 수 없는 표시 값」).
- 생년월일 입력. `/[locale]/birth` 페이지가 `searchParams.start` 를 읽어 null 이 아니면 폼 위에 `BirthIntentNotice`(Key `intent_title`·`intent_lead`)를 그리고 기존 폼 안에 숨은 칸 `StartIntentField`(`input type="hidden" name="start"`)를 더한다. 기존 폼의 칸·검증·제출 버튼은 바꾸지 않는다. 시작 표시가 없으면 화면은 이 에픽 전과 같다(AC-epic-20261102-003).
- 제출. 기존 제출 처리기(서버 액션이든 route handler 든)가 결과를 저장한 뒤 결과 주소를 만드는 자리를 `resultPathAfterBirth(locale, resultId, intent)` 로 바꾼다. 폼의 `start` 를 `parseStartIntent` 로 다시 읽어(주소에서 온 값을 믿지 않는다) null 이 아니면 결과 주소에 `?start=<intent>` 를 붙인다. 저장 동작과 그 뒤는 지금 그대로다.
- 오류 뒤 이어짐. 시작 표시는 폼 안 숨은 칸에 있으므로 클라이언트 검증 오류는 화면이 그대로라 남는다. 제출 처리기가 같은 주소로 다시 그리거나 오류 주소로 되돌려 보내는 꼴이면 되돌리는 주소를 `withStartIntent(path, intent)` 로 만들어 `start` 를 잃지 않는다(UX-epic-20261102-02 error). 지금 꼴이 어느 쪽인지는 TASK-0a 가 N절에 적는다.
- 결과 화면. 결과 페이지가 `searchParams.start` 를 `parseStartIntent` 로 읽고 `resolveStartSlot` 으로 시작 자리를 정한다. `group` 은 그 페이지에 기존 그룹 만들기 자리가 그려질 때(소유 쿠키, `ko`, 그룹 기능이 운영 중)만, `match` 는 기존 궁합 초대 만들기 자리가 그려질 때만 참이다. 자리가 없으면 시작 표시를 무시하고 지금 화면 그대로다(공유 링크로 연 다른 브라우저 포함). 참이면 그 기존 자리를 `StartSlot`(Key `start_slot`)으로 감싸고 그 위에 제목 `h2`(Key `start_heading`, `id`, `tabindex="-1"`)를 둔다. 기존 자리의 마크업·Key·동작은 바꾸지 않는다. 그룹·궁합은 방문자가 버튼을 눌러야 만들어진다.
- 포커스와 주소 정리. `StartSlotFocus`('use client')가 마운트될 때 한 번 (1) 제목을 화면 안으로 옮기고(`scrollIntoView({ block: 'start' })`, 동작 줄이기면 `behavior: 'auto'`, 아니면 `'smooth'`), (2) `focus({ preventScroll: true })` 하고, (3) `history.replaceState` 로 현재 주소에서 `start` 인자만 지운다. 고정 머리에 가리지 않도록 제목에 `scroll-margin-top`(머리 높이 + 16px)을 둔다(UX-epic-20261102-03 1절). 주소에서 지우므로 주소창을 복사한 공유·새로고침에는 시작 표시가 없다(UX-epic-20261102-03 N절). 공유 단추·OG 이미지·대표 주소는 지금처럼 결과 id 로 만든 주소라 `start` 가 들 자리가 없다. 그렇지 않은 곳이 있으면 TASK-0a 가 찾아 N절에 적고 `stripStartIntent` 를 거친다.
- 결과 페이지 접힘과의 관계. result-expectation-gap 의 결과 페이지 조립(ADR-0016)이 먼저 머지돼 그룹 자리가 접힌 구획 안에 있으면(ADR-0016 2절 fortune-calendar 자리, 상류 확인 요청 (a)) 시작 표시가 있을 때 그 구획을 처음부터 펼친 채 그린다. 이를 위해 `FoldedSectionList` 에 `initiallyOpenId?: string` 하나를 더한다(나중에 머지되는 쪽이 더한다). 없으면 기존 자리 그대로 감싼다.
- 문구. 화면 명세 3절 값을 `apps/web/i18n/<locale>/` 의 `startIntent.*` 키에 두고 `getStartIntentMessages(locale)` 로 고른다. `en` 에는 그룹 문구가 없다.

### 2.4 결제 화면(REQ-epic-20261102-010~015)

- 자리. ADR-0004 의 `CheckoutOpenStepBlock` 이 다섯 요소를 한 컴포넌트에서 그리므로 그 컴포넌트 안의 순서만 바꾼다. 위쪽 상품 이름·가격 영역은 그대로다. 새 문서 순서와 Key: `notice_fold`(접힌 결제 전 안내, 안에 `notice_toggle` 버튼과 본문) → `refund_link` → `restriction_sentence` → `consent_label`(안에 `consent_checkbox`) → `pay_button`. 접힌 본문 안에 소제목과 함께 기존 `delivery_method` → `withdrawal_notice` → `anyone_opens_notice` 를 이 순서로 둔다. 기존 Key 를 그대로 쓰므로 ADR-0004 의 다섯 요소 순서(문서 순서)는 지켜지고, 보이는지가 바뀐다.
- 제한 사실 문장과 두 문장 나누기. 문구를 새로 쓰지 않는다. `OpenStepCheckoutMessages.withdrawalNotice`(ADR-0004, 두 문장)를 `splitWithdrawalNotice` 가 마지막 문장 앞에서 나눠 앞 문장(열기 전 환불 기간)은 `withdrawal_notice` 요소에, 마지막 문장은 `restriction_sentence` 요소에 둔다. 나누기는 마침표 뒤 공백 하나에서 하며 `beforeOpen + ' ' + restriction === withdrawalNotice` 가 늘 참이다. 그래서 두 요소를 이으면 지금 글과 글자 그대로 같다(REQ-epic-20261102-013). 상수 `CHECKOUT_RESTRICTION_SENTENCE_KO` 는 UX-epic-20261102-04 3절의 제한 사실 문장이고 `splitWithdrawalNotice(OPEN_STEP_CHECKOUT_MESSAGES_KO.withdrawalNotice).restriction` 과 같다. AC-epic-20261102-015 의 "open-to-unlock 법정 문장 목록" 은 UXDR-0003 2절 표와 그것을 옮긴 `OPEN_STEP_CHECKOUT_MESSAGES_KO` 다. 시험은 이 상수와 그 표의 청약철회 안내 둘째 문장을 먼저 대조한다. 동의 칸 문구(`consentLabel`)와 결제 버튼 문구는 그대로다.
- 다른 결제 로케일. 지금은 `ko` 하나다(ADR-0021 `isPaidSaleOpen`). global-launch 가 결제를 여는 로케일도 같은 메시지 칸과 같은 나누기를 쓴다. 그 로케일의 청약철회 안내가 두 문장이 아니면 `splitWithdrawalNotice` 가 throw 해 시험과 빌드 전 렌더 시험에서 드러난다.
- 접힘(`CheckoutNoticeFold`, 'use client'). 제목 `button[aria-expanded][aria-controls]` 과 본문 `div[id][hidden]` 이다. 처음은 접힘이고 펼침은 `useState` 만 바꾼다. 본문은 처음 HTML 에 들어 있어 `fetch`·라우터·서버 액션을 부르지 않아 오프라인에서도 펼친다(AC-epic-20261102-013·014). 버튼 글은 상태에 따라 「결제 전 안내 더 보기」·「결제 전 안내 접기」다. 기억하지 않는다. 같은 모양을 ADR-0016 의 `FoldedSectionList` 와 공유할 수 있으나 그 에픽이 아직 머지되지 않았을 수 있어 이 컴포넌트를 따로 둔다.
- 접힌 영역의 판정. `restriction_sentence`·`consent_label`·`pay_button` 은 `notice_fold` 밖이며 `hidden`·`aria-hidden`·닫힌 `details` 안에 두지 않는다(AC-epic-20261102-011). 결제 진행·실패 표시 요소가 지금 처음 렌더에 동의 칸과 결제 버튼 사이에 빈 요소로 있으면 결제 버튼 뒤로 옮긴다. 표시의 글과 나타나는 때는 바꾸지 않는다(UXDR-0019 2절). TASK-0a 가 지금 그 자리를 N절에 적는다.
- 환불 정책 링크. `refund_link` 는 `publicPath(locale, '/legal/' + REFUND_POLICY_SLUG)` 로 가는 `a` 다(ADR-0003 의 환불 정책 slug). 새 탭을 열지 않는다. 결제 화면은 클라이언트 결제 폼 안에 있을 수 있으므로 링크를 누르면 폼 입력(동의 칸)이 사라질 수 있다. 그것은 지금 결제 화면에서 다른 링크를 누를 때와 같다.
- 결제 진행. `consentInputProps`·`payButtonProps` 를 그대로 넘기는 규칙(ADR-0004 2절)은 바뀌지 않는다. 동의 칸 확인, 결제 대행 요청, 실패 표시, 다시 시도는 지금 그대로다(REQ-epic-20261102-014). 이 컴포넌트는 결제 진행을 판정하지 않는다.
- open-to-unlock 인수 시험(REQ-epic-20261102-015). 청약철회 안내 요소의 글 전체를 대조하던 시험과 다섯 요소가 보이는지 보던 시험은 새 배치에 맞춰 고친다. 고친 시험은 제한 사실 문장이 접힘 밖에 보이는지 보는 검사를 담는다. open-to-unlock `prd.md` 는 고치지 않는다. 이 시험 고침과 접힘 구현은 한 PR 에 넣는다. 그래야 접힘을 되돌릴 때(ADR-0025 롤백) 시험도 함께 돌아간다.
- `checkout_view`·`purchase_button_click` 은 ADR-0024 가 이 화면에 단다.
- 쿠키 설정 링크와 동의 배너(ADR-0024). 쿠키 설정 링크(`ux.epic_20261102.05.cookie_settings`)는 이 컴포넌트에 두지 않는다. 루트 레이아웃의 바닥 자리에 하나 있어 문서 순서에서 결제 버튼 뒤에 온다(UX-epic-20261102-04 1절 순서 7). 동의 배너도 레이아웃이 본문 뒤에 그린다. 그래서 `restriction_sentence` → `consent_label` → `pay_button` 의 이웃 관계(AC-epic-20261102-011)는 배너와 링크가 있어도 바뀌지 않는다. 배너가 결제 영역을 가리지 않게 하는 여백 규칙은 ADR-0024 2.2 다(AC-epic-20261102-033).

## 3. ADR-0023 6절 원문(공개 API 시그니처)

경로 머리 `apps/web/` 와 그 아래 디렉터리 가정은 ADR-0016 6절과 같다. `AppLocale` 은 ADR-0014, `publicPath` 는 ADR-0021, `PremiumProduct` 는 ADR-0001(`purchase-store`), `OpenStepCheckoutMessages`·`CheckoutOpenStepBlock`·`checkoutScreenElement` 는 ADR-0004, `trackEventThen`·`TrackOnMount` 는 ADR-0024 6절이다. UX Key 는 `data-ux-key` 에 `ux.epic_20261102.<NN>.<element>` 를 단다.

```text
apps/web/server/home/reading-count-source.ts   // import 'server-only'. 테스트의 모듈 대체 지점
  export interface ReadingCounts { personal: number; match: number }   // 지금 있는 개인 결과 행 수, 궁합 행 수
  export interface ReadingCountSource { countReadings(): Promise<ReadingCounts> }
  export function getReadingCountSource(): ReadingCountSource   // apps/web/lib/db/index.ts 의 store() 위
  export function createD1ReadingCountSource(db: D1Database): ReadingCountSource   // 시험은 sqliteD1()
  export function createFileReadingCountSource(dir: string): ReadingCountSource

apps/web/server/home/reading-count.ts   // import 'server-only'
  export const READING_COUNT_MIN = 100
  export const READING_COUNT_TIMEOUT_MS = 500
  export const READING_COUNT_TTL_MS = 600_000   // 10분
  export const READING_COUNT_RETRY_AFTER_MS = 60_000
  export const HOME_READING_COUNT_ENV = 'HOME_READING_COUNT'
  export function isReadingCountEnabled(env?: Readonly<Record<string, string | undefined>>): boolean   // 기본 process.env. 값이 'off' 면 false
  export interface ReadingCountDeps { source?: ReadingCountSource; timeoutMs?: number; enabled?: boolean }   // 기본: getReadingCountSource(), READING_COUNT_TIMEOUT_MS, isReadingCountEnabled()
  export function getHomeReadingCount(deps?: ReadingCountDeps): Promise<number | null>
    // personal + match. 끔·throw·시간 초과·READING_COUNT_MIN 미만이면 null. 절대 throw 하지 않는다. 캐시·쉼 규칙은 2.1. 시각은 Date.now()
  export function resetReadingCountCache(): void   // 시험용. 캐시·쉼·진행 중 조회를 비운다

apps/web/components/home/messages.ts
  export type HomeCardId = 'personal' | 'group' | 'match'
  export interface HomeMessages { introTitle: string; introLead: string; readingCountTemplate: string; cards: Readonly<Partial<Record<HomeCardId, { name: string; desc: string }>>> }
    // readingCountTemplate 는 '{count}' 자리를 하나 담는다. en 에는 cards.group 이 없다
  export const HOME_MESSAGES_KO: HomeMessages   // UX-epic-20261102-01 3절 ko 값
  export const HOME_MESSAGES_EN: HomeMessages   // UX-epic-20261102-01 3절 en 값
  export function getHomeMessages(locale: AppLocale): HomeMessages   // apps/web/i18n/<locale>/ 의 home.* 를 읽는다
  export function formatReadingCountLine(count: number, locale: AppLocale, messages?: HomeMessages): string   // Intl.NumberFormat('ko-KR'|'en-US') 로 넣은 한 줄

apps/web/components/home/home-cards.ts
  export const HOME_CARDS: Readonly<Record<AppLocale, readonly HomeCardId[]>>   // ko ['personal','group','match'], en ['personal','match']
  export function homeCardHref(card: HomeCardId, locale: AppLocale): string
    // personal: publicPath(locale, '/birth'), group: … + '?start=group'(locale 'ko' 만, 아니면 throw), match: … + '?start=match'

apps/web/components/home/HomeDashboard.tsx   // 훅이 없는 표시 컴포넌트
  export interface HomeDashboardProps { locale: AppLocale; messages: HomeMessages; readingCount: number | null }
  export function HomeDashboard(props: HomeDashboardProps): JSX.Element
    // 문서 순서와 Key(01): intro_title(h1) → intro_lead(p) → (readingCount 가 null 이 아닐 때만) reading_count(p, 숫자 span 에 tabular-nums)
    //   → card_list(ul) > li 마다 HomeCardLink(card_<id>) > card_<id>_name(h2) + card_<id>_desc(p) + 장식 꺾쇠(aria-hidden)
    // readingCount 가 null 이면 reading_count 요소 자체가 없고 그 자리 문구·자리표시도 없다
    // 안에 <TrackOnMount event="home_view" params={{ layout: 'dashboard' }} /> 를 둔다(ADR-0024)

apps/web/components/home/HomeCardLink.tsx   // 'use client'
  export interface HomeCardLinkProps { card: HomeCardId; href: string; className?: string; children: React.ReactNode }
  export function HomeCardLink(props: HomeCardLinkProps): JSX.Element
    // <a href data-ux-key="ux.epic_20261102.01.card_<card>">. 수정 키·가운데 단추가 아닌 누름이면 preventDefault 하고
    // trackEventThen('home_card_click', { card }, () => window.location.assign(href)) (ADR-0024). 그 밖은 기본 동작

apps/web/app/[locale]/page.tsx   // 기존 메인. 인자 꼴은 ADR-0001 6절과 같은 Next.js 판
  export const dynamic = 'force-dynamic'
  export default async function Page(props: { params: Promise<{ locale: string }> }): Promise<JSX.Element>
    // readingCount = await getHomeReadingCount(); <HomeDashboard locale messages={getHomeMessages(locale)} readingCount /> 를 기존 머리와 아래쪽 요소 사이, 기존 「무료로 내 운세 보기」 자리에 둔다

apps/web/components/home/home-page-element.ts   // page.tsx 는 Next.js 가 정한 export 만 둘 수 있어 시험 진입점을 이 파일에 둔다
  export function homePageElement(locale: AppLocale): Promise<JSX.Element>
    // Page({ params: Promise.resolve({ locale }) }) 를 await 한 페이지 전체를 그 페이지가 기대는 i18n 제공자와 함께 감싼 요소(ADR-0003 refundPolicyPageElement 와 같은 규칙)
    // 결과 수는 reading-count-source 모듈 대체(vi.mock)나 실제 store() 로 준다

apps/web/lib/start-intent.ts   // 서버·클라이언트 공용, 부수 효과 없음
  export type StartIntent = 'group' | 'match'
  export const START_INTENT_PARAM = 'start'
  export function parseStartIntent(raw: unknown, locale: AppLocale): StartIntent | null   // 'match' 는 모든 로캘, 'group' 은 'ko' 만. 문자열이 아니거나 그 밖이면 null
  export function withStartIntent(path: string, intent: StartIntent | null): string   // intent 가 null 이면 path 그대로. 기존 쿼리가 있으면 '&' 로 잇는다
  export function stripStartIntent(url: string): string   // start 인자만 뺀 같은 주소. 다른 인자·해시는 그대로
  export function resultPathAfterBirth(locale: AppLocale, resultId: string, intent: StartIntent | null): string   // withStartIntent(publicPath(locale, '/result/' + resultId), intent)
  export function resolveStartSlot(input: { intent: StartIntent | null; hasGroupSlot: boolean; hasMatchInviteSlot: boolean }): StartIntent | null
    // 'group' 이고 hasGroupSlot 이면 'group', 'match' 이고 hasMatchInviteSlot 이면 'match', 아니면 null

apps/web/components/start-intent/messages.ts
  export interface StartIntentMessages { birthTitle: string; birthLead: string; slotHeading: string }
  export const START_INTENT_MESSAGES: Readonly<Record<AppLocale, Readonly<Partial<Record<StartIntent, StartIntentMessages>>>>>
    // ko.group·ko.match·en.match. 값은 UX-epic-20261102-02·03 3절 표
  export function getStartIntentMessages(locale: AppLocale, intent: StartIntent): StartIntentMessages   // apps/web/i18n/<locale>/ 의 startIntent.* 를 읽는다. 없는 조합은 throw

apps/web/components/start-intent/BirthIntentNotice.tsx   // 훅이 없는 표시 컴포넌트
  export interface BirthIntentNoticeProps { messages: StartIntentMessages }
  export function BirthIntentNotice(props: BirthIntentNoticeProps): JSX.Element
    // Key(02): intent_title(h2), intent_lead(p). 기존 폼 위

apps/web/components/start-intent/StartIntentField.tsx   // 훅이 없는 표시 컴포넌트
  export function StartIntentField(props: { intent: StartIntent | null }): JSX.Element | null   // intent 가 있으면 <input type="hidden" name="start" value={intent} />

// 기존 생년월일 입력 페이지(apps/web/app/[locale]/birth/page.tsx)에 붙이는 자리(시그니처 밖)
//   intent = parseStartIntent(searchParams.start, locale). 기존 폼을 data-ux-key="ux.epic_20261102.02.intent_form" 컨테이너로 감싸고,
//   intent 가 있으면 그 안 폼 위에 <BirthIntentNotice/>, 기존 폼 안에 <StartIntentField intent/> 를 둔다
//   기존 제출 처리기는 결과 주소를 resultPathAfterBirth(locale, id, parseStartIntent(formData.get('start'), locale)) 로 만들고,
//   입력 화면으로 되돌리는 주소가 있으면 withStartIntent 로 start 를 유지한다. TASK-0a 가 두 파일 경로를 N절에 적는다

apps/web/components/start-intent/birth-flow.ts   // 시험 도움 모듈(테스트 파일 꼴이 아니다)
  export function birthPageElement(locale: AppLocale, searchParams?: Record<string, string>): Promise<JSX.Element>
    // 운영 생년월일 입력 route 가 렌더하는 페이지 전체를 i18n 제공자와 함께 감싼 요소
  export function submitBirthForm(input: { locale: AppLocale; start?: string; birth: BirthFixtureInput }): Promise<{ resultId: string; location: string }>
    // 운영 제출 처리기를 그대로 부른다. 저장은 시험 저장소(sqliteD1() 또는 임시 디렉터리)이고, location 은 처리기가 보낸 결과 주소(start 포함). BirthFixtureInput 은 ADR-0019 6절

apps/web/components/start-intent/StartSlot.tsx   // 서버 컴포넌트
  export interface StartSlotProps { intent: StartIntent; heading: string; children: React.ReactNode }   // children 은 기존 그룹 만들기 자리나 궁합 초대 자리 그대로
  export function StartSlot(props: StartSlotProps): JSX.Element
    // Key(03): start_slot(section) > start_heading(h2, id="start-slot-heading", tabIndex=-1, scroll-margin-top) + children. 끝에 <StartSlotFocus headingId="start-slot-heading" />

apps/web/components/start-intent/StartSlotFocus.tsx   // 'use client'
  export function StartSlotFocus(props: { headingId: string }): null
    // 마운트 때 한 번: scrollIntoView({ block: 'start', behavior: 동작 줄이기면 'auto' 아니면 'smooth' }) → focus({ preventScroll: true }) → history.replaceState(history.state, '', stripStartIntent(location.href))

// 기존 결과 페이지(apps/web/app/[locale]/result/[id]/page.tsx)에 붙이는 자리(시그니처 밖)
//   page 인자에 searchParams: Promise<Record<string, string | string[] | undefined>> 를 더한다
//   slot = resolveStartSlot({ intent: parseStartIntent(searchParams.start, locale), hasGroupSlot: 그룹 만들기 자리를 그리는가, hasMatchInviteSlot: 궁합 초대 만들기 자리를 그리는가 })
//   slot 이 있으면 그 기존 자리를 <StartSlot intent={slot} heading={getStartIntentMessages(locale, slot).slotHeading}>…</StartSlot> 로 감싼다
//   그 자리가 ADR-0016 접힌 구획 안이면 <FoldedSectionList initiallyOpenId={그 구획 id} … /> 로 연다(ADR-0016 6절 FoldedSectionListProps 에 initiallyOpenId?: string 를 더한다)

apps/web/components/start-intent/result-start-element.ts   // 시험 진입점
  export function resultPageWithStartElement(locale: AppLocale, resultId: string, start?: string): Promise<JSX.Element>
    // 결과 페이지 기본 export 를 { params, searchParams: { start } } 로 await 한 페이지 전체를 i18n 제공자와 함께 감싼 요소. 소유 쿠키 문맥은 ADR-0016 request-cookie 모듈 대체나 기존 결과 페이지 시험 방식을 따른다

apps/web/components/open-step/checkout-messages.ts   // ADR-0004 모듈에 더한다. 기존 export 는 그대로
  export interface CheckoutFoldMessages { foldOpen: string; foldClose: string; deliveryMethodHeading: string; withdrawalHeading: string; anyoneOpensHeading: string; refundLink: string }
  export const CHECKOUT_FOLD_MESSAGES_KO: CheckoutFoldMessages   // UX-epic-20261102-04 3절: '결제 전 안내 더 보기', '결제 전 안내 접기', '상품 제공 방법', '청약철회 안내', '누가 열 수 있나요', '환불 정책 보기'
  export function getCheckoutFoldMessages(locale: string): CheckoutFoldMessages   // 메시지 사전 checkoutFold.* 를 읽는다. 없는 로캘은 ko
  export function splitWithdrawalNotice(withdrawalNotice: string): { beforeOpen: string; restriction: string }
    // 마지막 '. ' 에서 나눈다. beforeOpen + ' ' + restriction === withdrawalNotice. 나눌 곳이 없으면 throw
  export const CHECKOUT_RESTRICTION_SENTENCE_KO: string   // '열어보기를 누른 뒤에는 단순 변심으로는 환불할 수 없습니다.' = splitWithdrawalNotice(OPEN_STEP_CHECKOUT_MESSAGES_KO.withdrawalNotice).restriction
  export const CHECKOUT_FOLDED_SENTENCES_KO: readonly string[]
    // AC-epic-20261102-012 대조 목록: OPEN_STEP_CHECKOUT_MESSAGES_KO.deliveryMethod 의 문장들, splitWithdrawalNotice(…).beforeOpen, anyoneOpensNotice. 마침표 뒤 공백에서 나눈 문장, 이 순서

apps/web/components/open-step/CheckoutOpenStepBlock.tsx   // ADR-0004 컴포넌트를 바꾼다. 훅이 없는 표시 컴포넌트 그대로
  export interface CheckoutOpenStepBlockProps {
    messages: OpenStepCheckoutMessages
    foldMessages: CheckoutFoldMessages
    refundPolicyHref: string   // publicPath(locale, '/legal/' + REFUND_POLICY_SLUG)
    consentInputProps?: Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'>
    payButtonProps?: Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'>
  }
  export function CheckoutOpenStepBlock(props: CheckoutOpenStepBlockProps): JSX.Element
    // 문서 순서와 Key: notice_fold(epic_20261102.04, CheckoutNoticeFold) → refund_link(a) → restriction_sentence(p, 안내 띠) → consent_label(open_to_unlock.04, label 안에 consent_checkbox) → pay_button(open_to_unlock.04)
    // notice_fold 본문 안: 소제목 + delivery_method → 소제목 + withdrawal_notice(beforeOpen 만) → 소제목 + anyone_opens_notice (Key 는 open_to_unlock.04 그대로)
    // restriction_sentence·consent_label·pay_button 은 hidden·aria-hidden·details 안에 두지 않는다. 셋 사이에 다른 요소가 없다
    // ADR-0004 의 input type="hidden" 금지와 data-* 금지(data-ux-key 밖), consentInputProps 무변경 규칙은 그대로

apps/web/components/open-step/CheckoutNoticeFold.tsx   // 'use client'
  export interface CheckoutNoticeFoldProps { messages: CheckoutFoldMessages; children: React.ReactNode }   // children 은 서버가 만든 본문
  export function CheckoutNoticeFold(props: CheckoutNoticeFoldProps): JSX.Element
    // Key(04): notice_fold(div) > notice_toggle(button type="button", aria-expanded, aria-controls, 글 foldOpen|foldClose) + 본문(div id, 접힘 동안 hidden)
    // 펼침은 useState 만. fetch·router·server action 을 부르지 않는다. 처음은 접힘

apps/web/messages/<locale>.json   // ADR-0004 의 메시지 사전 자리
  checkoutFold.foldOpen, checkoutFold.foldClose, checkoutFold.deliveryMethodHeading, checkoutFold.withdrawalHeading, checkoutFold.anyoneOpensHeading, checkoutFold.refundLink   // ko 값은 CHECKOUT_FOLD_MESSAGES_KO
  openStepCheckout.* 는 바꾸지 않는다

apps/web/i18n/<locale>/   // 기존 문구 파일 자리(ADR-0014 N절)
  home.introTitle, home.introLead, home.readingCountTemplate, home.cards.<id>.name, home.cards.<id>.desc   // ko·en 값은 HOME_MESSAGES_KO·_EN
  startIntent.<intent>.birthTitle, startIntent.<intent>.birthLead, startIntent.<intent>.slotHeading   // ko: group·match, en: match
```

## 4. ADR-0023 N절이 TASK-0a 에 맡긴 확인(원문 옮김)

- S4a TASK-0a 가 확인해 이 절에 적을 것: 개인 결과 표와 궁합 표 이름과 섞임, 메인 페이지가 지금 정적인지와 그 파일, 생년월일 입력 페이지와 제출 처리기 경로·꼴(서버 액션인지, 오류 때 되돌리는 주소가 있는지), 결과 페이지에서 그룹 만들기 자리와 궁합 초대 만들기 자리를 그리는 조건과 컴포넌트·Key(궁합 초대 만들기 버튼 Key 는 keys.md N절이 확인하지 못했다), 그룹 기능의 운영 단계 표지 상태, 공유 단추·OG·대표 주소가 결과 주소를 만드는 방법, 결제 진행·실패 표시 요소의 자리, 환불 정책 slug 상수 이름. 가정과 다르면 시그니처는 그대로 두고 붙이는 자리만 바꾼다. 시그니처를 바꿔야 하면 이 ADR 을 먼저 고친다.

## 5. S4a 세션이 Source 에서 본 것(로컬 `epic/epic-20261102`, 2026-11-03)

TASK-0a 는 원격 epic root 에서 다시 확인하고 PR 본문 대응표에 적는다.

| 항목 | 본 값 | 이 에픽에 주는 뜻 |
|---|---|---|
| 메인 페이지 | `apps/web/app/[locale]/page.tsx`. `await connection()` 으로 이미 요청마다 그린다. 「무료로 내 운세 보기」 자리는 `Link href={localePath(locale, '/birth')}` 둘(위 `t.cta`, 아래 `t.ctaBottom`) | 정적→동적 비용은 이미 없다. `dynamic = 'force-dynamic'` 을 더해도 동작은 같다. 위쪽 CTA 자리를 `HomeDashboard` 로 바꾼다. 아래쪽 CTA 를 둘지 뺄지는 ADR 이 정하지 않았다(INDEX N절 상류 확인 요청 4) |
| 주소 함수 | `apps/web/i18n/public-path.ts` 의 `publicPath(locale: SupportedLocale, rest)` 와 `apps/web/i18n/config.ts` 의 `localePath` 가 함께 있다 | ADR 의 `publicPath` 를 그대로 쓴다 |
| 결제 판매 판정 | `apps/web/server/paid-sale/paid-sale-gate.ts` 의 `isPaidSaleOpen(locale, globalLaunch = false)` | TC-013 의 「결제 화면이 있는 로케일」 판정 |
| 루트 레이아웃 | `apps/web/app/[locale]/layout.tsx`. 레이아웃에 `<footer>` 가 있고 `<main>` 은 각 페이지 안에 있다 | ADR-0024 의 「레이아웃의 `main` 에 `tabIndex={-1}`」 가정과 다르다. 포커스 돌려주기 대상 `main` 을 어디에 둘지는 TASK-0a 대응표와 INDEX N절 상류 확인 요청 3 |
| 전역 CSS | `apps/web/app/globals.css` | TC-036 이 읽는 파일 |
| next.config | `apps/web/next.config.ts` | ADR-0024 의 `env.GA4_MEASUREMENT_ID` 자리 |
| 결제 화면 | `apps/web/app/[locale]/result/[id]/checkout/page.tsx`, `match/[id]/checkout/page.tsx`, `group/[id]/checkout/page.tsx` 가 별도 주소다. 결제 흐름은 `apps/web/components/global-launch/CheckoutPayFlow.tsx` | ADR-0024 리스크 「결제 화면이 결과 페이지 안 블록」 은 해당 없을 가능성이 크다. TASK-0a 가 확인 |
| 시험 진입점 | `checkoutScreenElement`(`apps/web/components/open-step/__tests__/premium-screens.tsx`), `checkoutFlowScreenElement`(`apps/web/components/global-launch/__tests__/sale-screens.tsx`), `refundPolicyPageElement`·`termsPageElement`(`apps/web/components/open-step/refund-policy-page.tsx`) | 테스트 계획이 쓰는 기존 진입점이 있다 |
| `FoldedSectionList` | `apps/web` 에 없다(result-expectation-gap 미머지) | ADR-0023 2.3 「없으면 기존 자리 그대로 감싼다」. `initiallyOpenId` 를 더할 곳이 없다 |
| CI | `.github/workflows/ci.yml` 에 `cic-0001-local-gates`(필수, 다섯 명령)와 `cic-0002-acceptance`(비필수, JSON 리포터와 `ultra-acceptance-report` 업로드 포함). `pull_request` 에 브랜치 필터가 없다 | TASK-0c 를 만들지 않는다. CIC-0002 리포트 단계가 이미 있어 ADR-0025 7절의 「없으면 TASK-0a 가 더한다」 는 할 일이 없다 |
