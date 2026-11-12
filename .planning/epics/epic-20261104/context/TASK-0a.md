# context TASK-0a — ADR-0029 6절 공개 API 시그니처 원문, N절 확인 목록, S4a 가 본 Source 값

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 설계 원문의 사본이다. 원문과 다르면 원문이 이긴다. 다른 task 의 context 도 시그니처는 이 파일 2절을 본다.

## 1. 출처

| 원본 경로(Product) | git_blob | 이 파일의 절 |
|---|---|---|
| decisions/adr/0029-result-order-checkout-page-legal-edition-events.md | 487c1d343dd347867330c068c4050929a8a78813 | 2절(6절 원문), 3절(N절 「S4a TASK-0a 가 확인해 이 절에 적을 것」), 4절(2.9 「기존 타입에 더하는 필수 칸」) |
| decisions/adr/0030-deployment.md | b86b43e33b64b9013115ae9d4d6d4a44ae14bb65 | 5절(7절 전제 가운데 TASK-0a 몫) |
| epics/epic-20261104/test-plan.md | fcd8339cee9c2c12686aed6b3f89f6073308257b | 6절(N절 2 남은 확인 요청) |
| epics/epic-20261104/venture/inputs/copy.md | 493dfb30421438c01d6c9953b38588bbdf84b1ee | 원문은 `context/TASK-4.md` 3절. 83행 JSON 규칙은 이 파일 7절 |

## 2. ADR-0029 6절 공개 API 시그니처 (원문)

경로 머리와 디렉터리 가정은 ADR-0016 6절과 같다. `AppLocale` 은 ADR-0014, `publicPath` 는 ADR-0021, `PremiumProduct` 는 ADR-0001(`purchase-store`, `'luck-deep' | 'match-deep'`), `ResultReading`·`ResultBodyModel`·`FoldedSectionModel`·`CreatorCheck`·`resultPageElement` 는 ADR-0016, `OpenStepCheckoutMessages`·`checkoutScreenElement`·`payWithConsentChecked` 는 ADR-0004, `CheckoutFoldMessages`·`splitWithdrawalNotice` 는 ADR-0023, `AnalyticsEventParamMap`·`trackEvent`·`trackEventThen`·`TrackOnMount`·`installGtagProbe` 는 ADR-0024, `TrackOnFirstView`·`luckDeepCheckoutTarget` 은 ADR-0027, `TypeKey` 는 ADR-0026, `SelectionSnapshot` 은 ADR-0019 이다. UX Key 는 `data-ux-key` 에 `ux.epic_20261104.<NN>.<element>` 를 단다.

```text
apps/web/server/result-view/section-groups.ts   // 부수 효과 없음
  export const RESULT_SECTION_KEYS: readonly ['personality', 'love', 'work', 'money', 'this_year', 'life_flow', 'decade', 'luck_flow', 'caution', 'luck_items', 'method' /* TASK-0a 가 표에 없는 기존 구획 키를 이 뒤에 더한다 */]
  export type ResultSectionKey = (typeof RESULT_SECTION_KEYS)[number]
  export type ResultSectionGroupId = 'self' | 'timing' | 'more'
  export const RESULT_SECTION_GROUP_ORDER: readonly ['self', 'timing', 'more']
  export const RESULT_SECTION_GROUP_OF: Readonly<Record<ResultSectionKey, ResultSectionGroupId>>   // UX-epic-20261104-03 1-1절 표
  export function resultSectionKeyOf(sectionId: string): ResultSectionKey   // ADR-0016 ReadingSection.id·PERSONALITY_SECTION_ID → 키. 대응이 없으면 throw(빌드 전 시험에서 드러난다)
  export function initiallyOpenSectionKeys(totalSections: number): readonly ResultSectionKey[]   // 3 이상이면 ['personality'], 아니면 []
  export interface SectionGroupModel { id: ResultSectionGroupId; heading: string; sections: readonly (FoldedSectionModel & { sectionKey: ResultSectionKey; initiallyOpen: boolean })[] }
  export function buildSectionGroups(sections: readonly FoldedSectionModel[], headings: ResultSectionGroupMessages): readonly SectionGroupModel[]
    // 묶음 순서대로, 구획 0개 묶음은 뺀다. initiallyOpen 은 initiallyOpenSectionKeys(전체 구획 수) 에 든 키만 true
  export interface ResultSectionGroupMessages { self: string; timing: string; more: string }   // ko '나는 어떤 사람'·'시기'·'더 보기', en 'About you'·'Timing'·'More'
  export function getResultSectionGroupMessages(locale: AppLocale): ResultSectionGroupMessages   // apps/web/i18n/<locale>/ 의 resultSectionGroups.*

apps/web/server/result-view/assemble.ts   // ADR-0016·0027. 바뀌는 것만
  export type PaidSlotContent = 'guide_card' | 'report_area' | 'sales_off' | null
  export const RESULT_BODY_CHILD_ORDER: readonly ['ux.result_expectation_gap.01.type_block', 'ux.result_expectation_gap.01.fortune_summary', 'ux.result_expectation_gap.01.paid_slot', 'ux.result_expectation_gap.02.section_list', 'ux.result_expectation_gap.03.reaction_list' | 'ux.e2_e3_54_23.01.timing_block']
    // result_body 직계 자식의 순서. paid_slot 은 paidSlotContent 가 null 이면 없다
  export interface ResultBodyModel {
    /* 기존 칸 가운데 paidSlotShown 은 paidSlotContent !== null 과 같다 */
    title: string   // 머리 h1 글
    typeBlock: ResultReading['typeBlock'] & { href: string }   // href = typePagePath(locale, slug)
    paidSlotContent: PaidSlotContent
    stickyBuyBarShown: boolean   // paidSlotContent === 'guide_card'
    sectionGroups: readonly SectionGroupModel[]
  }
  export function assembleResultBody(input: { /* 기존 칸 */ purchased: boolean; saleOpen: boolean; salesOffSlot: 'notice' | 'omit'; nickname: string | null; titleFallback: string; typeSlug: string; groupMessages: ResultSectionGroupMessages }): ResultBodyModel
    // paidSlotContent: purchased → 'report_area', saleOpen → 'guide_card', 아니면 salesOffSlot 이 'notice' 면 'sales_off', 'omit' 이면 null
    // salesOffSlot 은 지금 결과 페이지가 그 판에서 판매 안내 문장을 보이는지(TASK-0a 가 지금 판정에 묶는다)
  export function resultTitle(nickname: string | null, locale: AppLocale, fallback: string): string   // ko '{nickname}님의 운세', en 'Your fortune, {nickname}', 닉네임이 없으면 fallback
  export function typePagePath(locale: AppLocale, typeSlug: string): string   // publicPath(locale, '/type/' + typeSlug)

apps/web/components/result-layout/ResultBody.tsx   // ADR-0016. 바뀌는 것만
  export interface ResultBodyProps { /* 기존 칸 */ guideCard: JSX.Element | null; reportArea: JSX.Element | null; salesOffNotice: JSX.Element | null; afterSections: JSX.Element | null }
    // afterSections 는 ReactionList(창작자) 또는 TimingBlock(다른 브라우저, ADR-0027)
    // 직계 자식: type_block(type_image, type_name, a type_link) → fortune_summary → (있으면) paid_slot(guideCard|reportArea|salesOffNotice 하나) → FoldedSectionList → afterSections
  export function ResultBody(props: ResultBodyProps): JSX.Element

apps/web/components/result-layout/ResultHeader.tsx   // 서버 컴포넌트
  export function ResultHeader(props: { title: string }): JSX.Element   // Key(03): result_title(h1). 영문 눈썹 없음

apps/web/components/result-layout/NextActions.tsx   // 서버 컴포넌트
  export interface NextActionsProps { matchHref: string; matchLabel: string; share: JSX.Element; group: JSX.Element | null }
  export function NextActions(props: NextActionsProps): JSX.Element
    // Key(03): next_actions(section) > match_button(a, 주 버튼 클래스) + share + group. share·group 은 기존 요소 그대로(주 버튼 클래스가 아니다)
  export const PRIMARY_BUTTON_CLASS: string   // 주 버튼 꼴 클래스(주 행동 색 바탕). AC-epic-20261104-008 시험이 이 클래스를 찾는다

apps/web/components/result-layout/FoldedSectionList.tsx   // ADR-0016. 바뀌는 것만('use client')
  export interface FoldedSectionProps { /* 기존 칸 */ sectionKey: ResultSectionKey; initiallyOpen: boolean }   // React 예약 prop key 와 겹치지 않게 sectionKey
  export interface FoldedSectionGroupProps { id: ResultSectionGroupId; heading: string; sections: readonly FoldedSectionProps[] }
  export interface FoldedSectionListProps { groups: readonly FoldedSectionGroupProps[] }
  export function FoldedSectionList(props: FoldedSectionListProps): JSX.Element
    // Key: section_list(02) > section_group(epic_20261104.03) > section_group_heading(h2) + 구획마다 section_toggle·section_body(02)
    // 펼침은 useState 만. 처음에 접혀 있던 구획을 이 인스턴스에서 처음 펼칠 때 상태를 바꾼 뒤 trackEvent('result_section_open', { section: sectionKey }) 한 번
    // initiallyOpen 인 구획은 접었다 펼쳐도 보내지 않는다. fetch·router·server action 을 부르지 않는다

apps/web/components/premium/checkout-path.ts   // 부수 효과 없음
  export function premiumCheckoutPath(product: PremiumProduct, locale: AppLocale, subjectId: string): string
    // 'luck-deep' → publicPath(locale, '/result/' + id + '/checkout'), 'match-deep' → publicPath(locale, '/match/' + id + '/checkout')
apps/web/components/result-layout/luck-deep-checkout-target.ts   // ADR-0027. 바뀌는 것만
  export function luckDeepCheckoutTarget(locale: AppLocale, resultId: string): { kind: 'link'; href: string }   // href = premiumCheckoutPath('luck-deep', locale, resultId)

apps/web/components/premium/PurchaseGuideCard.tsx   // 서버 컴포넌트
  export type GuideScreen = '03' | '07'
  export interface PurchaseGuideCardProps { screen: GuideScreen; product: PremiumProduct; href: string; name: string; intro: string; includes: readonly string[]; priceLabel: string; buttonLabel: string }
  export function PurchaseGuideCard(props: PurchaseGuideCardProps): JSX.Element
    // Key(<screen>): guide_card(section) > 상품 이름(h2·h3) → 소개(p) → 받는 것(ul) → guide_price(p) → guide_button(a href, 테두리 버튼)
    // form·button[type=submit]·서버 액션·TrackOnMount 를 두지 않는다
  export interface GuideCardMessages { buttonLabel: string }   // ko '미리보기 보고 열기', en 'Preview and unlock'
  export function getGuideCardMessages(locale: AppLocale): GuideCardMessages   // apps/web/i18n/<locale>/ 의 guideCard.*

apps/web/components/premium/StickyBuyBar.tsx   // 'use client'
  export interface StickyBuyBarProps { screen: GuideScreen; href: string; productLine: string; buttonLabel: string; showAfterId: string; hideWhenId: string }
    // showAfterId: 안내 카드 요소 id. hideWhenId: 다음 행동 덩어리(궁합 화면은 끝 요소) id
  export function StickyBuyBar(props: StickyBuyBarProps): JSX.Element | null
    // Key(<screen>): sticky_buy_bar(div) > sticky_buy_button(a href). IntersectionObserver 로 카드가 위로 지나가고 hideWhen 이 화면 밖일 때만 보인다
    // IntersectionObserver 가 없으면 null. 동작 줄이기면 나타남 움직임 없음. 결제 대행·서버 액션을 부르지 않는다

apps/web/components/checkout/CheckoutScreen.tsx   // 서버 컴포넌트. 결제 화면 route 두 곳이 그린다
  export interface CheckoutScreenProps {
    product: PremiumProduct; subjectId: string; locale: AppLocale; now: Date
    productName: string; priceLabel: string; minorNotice: string; intro: string | null
    preview: { title: string; desc: string; excerpt: JSX.Element }   // excerpt 는 지금 미리보기 내용 그대로
    buyerFields: JSX.Element | null; statusSlot: JSX.Element | null   // 지금 구매자 칸·결제 진행/실패 표시 그대로
    consentInputProps?: React.ComponentProps<'input'>; payButtonProps?: React.ComponentProps<'button'>   // ADR-0004 규칙 그대로 넘긴다
  }
  export function CheckoutScreen(props: CheckoutScreenProps): JSX.Element
    // Key(04): checkout_block(section) > product_info(product_name h1, price, 미성년자 안내) → preview_card(제목, preview_desc, excerpt) → CheckoutOpenStepBlock(Fragment)
    // 메시지는 getCheckoutLegalMessages(locale, product, now). 안에 <TrackOnMount event="checkout_view" params={{ product }} />
    // 뒤에 「이용약관」 링크 하나. 「취소·환불 정책」 링크는 없다
  export const CHECKOUT_BLOCK_ORDER: readonly ['ux.epic_20261104.04.product_info', 'ux.epic_20261104.04.preview_card', 'ux.epic_20261102.04.notice_fold', 'ux.epic_20261102.04.refund_link', 'ux.epic_20261102.04.restriction_sentence', 'ux.open_to_unlock.04.consent_label', 'ux.open_to_unlock.04.pay_button']   // Key 요소의 문서 순서

apps/web/components/open-step/CheckoutOpenStepBlock.tsx   // ADR-0023 판을 바꾼다
  export interface CheckoutOpenStepBlockProps { /* ADR-0023 칸 그대로 */ buyerFields?: React.ReactNode; statusSlot?: React.ReactNode }
  export function CheckoutOpenStepBlock(props: CheckoutOpenStepBlockProps): JSX.Element   // Fragment
    // notice_fold(안: 소제목 + delivery_method · 소제목 + withdrawal_notice(beforeOpen) · 소제목 + anyone_opens_notice, 띠 칸 클래스 없음, 본문 크기 16px) → refund_link → buyerFields → restriction_sentence(띠 칸) → consent_label(consent_checkbox) → pay_button → statusSlot
    // restriction_sentence·consent_label·pay_button 은 이웃한 형제. 폼이 있으면 buyerFields 부터 statusSlot 까지를 감싼다
// 공용 고지 띠 모양(notice-style.ts, 기존 모듈. 경로는 TASK-0a 가 N절에 적는다): export 이름·꼴 그대로, 왼쪽 4px 색 줄 클래스만 뺀다(2.4). 결제 화면 restriction_sentence 와 결과 화면 산 결과 리포트 자리 띠가 함께 쓴다

apps/web/components/checkout/boxed.ts   // 시험과 리뷰가 함께 쓰는 판정. 부수 효과 없음
  export function isBoxedElement(el: Element): boolean   // 0 이 아닌 border·border-<t|r|b|l|x|y>·ring 클래스, bg-transparent 밖 bg-* 클래스, 인라인 style 의 border·background 가 있으면 true
  export function boxedNesting(root: Element): readonly [Element, Element][]   // 상자 요소 안의 상자 요소 쌍. AC-epic-20261104-015 는 길이 0

apps/web/components/open-step/legal-editions.ts   // 부수 효과 없음
  export type CheckoutLegalEditionId = 'open-to-unlock' | 'haeyo-2026'
  export interface CheckoutLegalEdition { id: CheckoutLegalEditionId; liveAt: string; messages: Readonly<Record<PremiumProduct, OpenStepCheckoutMessages>> }   // liveAt 은 오프셋 붙은 ISO 8601
  export const CHECKOUT_LEGAL_EDITIONS: readonly CheckoutLegalEdition[]   // liveAt 오름차순. open-to-unlock 의 messages 는 두 상품 모두 OPEN_STEP_CHECKOUT_MESSAGES_KO
  export const HAEYO_EDITION_LIVE_AT: string   // haeyo-2026 의 liveAt. 배포 PR 이 정한다
  export function checkoutLegalEditionAt(at: Date): CheckoutLegalEdition   // liveAt <= at 인 가장 늦은 판. 없으면 첫 판
  export function consentEditionAt(checkedAt: Date): CheckoutLegalEditionId   // 동의 체크 시각으로 읽는 판. checkoutLegalEditionAt(checkedAt).id
  export function getCheckoutLegalMessages(locale: string, product: PremiumProduct, at: Date): OpenStepCheckoutMessages
    // ko 는 판 표, 다른 로캘은 ADR-0004 getOpenStepCheckoutMessages(locale) 그대로
  export const CHECKOUT_LEGAL_MESSAGES_HAEYO_KO: Readonly<Record<PremiumProduct, OpenStepCheckoutMessages>>   // UX-epic-20261104-04 3절 글자 그대로. deliveryMethod 는 luck-deep 「결과 화면에」·match-deep 「궁합 화면에」(Q-epic-20261104-03 답)
  export interface LegalNoticePair { slot: 'restriction' | 'consentLabel' | 'withdrawalNotice' | 'deliveryMethod' | 'anyoneOpensNotice'; product: PremiumProduct; before: string; after: string; keep: readonly string[] }
  export const LEGAL_NOTICE_PAIRS_KO: readonly LegalNoticePair[]   // 두 상품 × 다섯 자리. keep 은 제한 대상·조건·기한 구절(TASK-0a 가 채운다)
  export function endsWithHaeyo(sentence: string): boolean   // 끝 부호·닫는 부호를 뗀 끝 글자가 '요'

apps/web/lib/receipt.ts   // 기존 모듈에 더한다
  export const RECEIPT_WITHDRAWAL_KO: string   // = CHECKOUT_LEGAL_MESSAGES_HAEYO_KO['luck-deep'].withdrawalNotice
  export const RECEIPT_DELIVERY_METHOD_KO: string   // UX-epic-20261104-05 3절 제공 방법 칸 문장 글자 그대로. 칸 Key ux.open_to_unlock.05.delivery_method 그대로
  // PurchaseReceipt 의 청약철회 칸: 칸 이름 data-ux-key ux.epic_20261104.05.withdrawal_label, 문장 ux.epic_20261104.05.withdrawal_text
apps/web/components/receipt/receipt-element.ts   // 시험 진입점
  export function receiptElement(input: { product: PremiumProduct; subjectId: string; locale: string; opened: boolean }): Promise<JSX.Element>   // 운영 영수증이 렌더하는 컴포넌트 그대로

apps/web/components/forms/PrivacySummary.tsx   // 서버 컴포넌트
  export interface PrivacySummaryProps { screen: '02' | '06'; text: string; linkLabel: string; href: string }
  export function PrivacySummary(props: PrivacySummaryProps): JSX.Element   // Key(<screen>): privacy_summary(p) > privacy_policy_link(a). 테두리·바탕 없음
  export interface FormPrivacyMessages { summary: string; policyLink: string }   // ko '넣은 정보는 결과를 보여 주는 데 쓰고 해외 서버에 3년 보관해요.', '개인정보처리방침'
  export function getFormPrivacyMessages(locale: AppLocale): FormPrivacyMessages   // apps/web/i18n/<locale>/ 의 formPrivacy.*
  export function privacyPolicyHref(locale: AppLocale): string   // publicPath(locale, '/legal/' + PRIVACY_POLICY_SLUG)

// 기존 생년월일 폼·초대 폼 컴포넌트는 칸 요소를 옮기기만 하므로 export 를 바꾸지 않는다. 두 파일 경로는 TASK-0a 가 N절에 적는다
//   data-ux-key ux.epic_20261104.02.birth_form / 06.invite_form 은 form 요소 자체에 단다(시험이 그 요소를 HTMLFormElement 로 formFieldNames 에 넘긴다)
//   form 의 자식 순서는 2.7. 칸의 name·검증·오류 표시는 그대로. 시험은 아래 test-support 의 birthPageElement·invitePageElement·submitBirthFormForTest·submitInviteFormForTest 로만 들어간다

apps/web/server/invite/invite-role.ts   // import 'server-only'
  export type InviteRole = 'owner' | 'guest'
  export interface InviteRoleInput { inviteId: string; inviterResultId: string | null }   // 초대 기록에서 읽는다
  export interface InviteRoleCheck { roleOf(invite: InviteRoleInput, cookieHeader: string | null): Promise<InviteRole> }
    // inviterResultId 가 있고 getCreatorCheck().isCreator(inviterResultId, cookieHeader) 가 true 면 'owner'. 그 밖(예외 포함)은 'guest'. throw 하지 않는다
  export function getInviteRoleCheck(): InviteRoleCheck

apps/web/components/invite/InvitePageBody.tsx   // 서버 컴포넌트
  export interface InvitePageBodyProps { role: InviteRole; title: string; lead: string; form: JSX.Element; howTo: JSX.Element; sendLinkBox: JSX.Element | null }
  export function InvitePageBody(props: InvitePageBodyProps): JSX.Element
    // guest: title(h1)·lead → form → howTo. sendLinkBox 는 렌더하지 않는다
    // owner: title·lead → sendLinkBox → howTo → form
    // 안에 <TrackOnMount event="invite_view" params={{ role }} />
  export interface InviteFormMessages { titleGuest: string; titleOwner: string; submit: string; loading: string }   // '내 생년월일', '상대 생년월일', '궁합 보기', '초대를 불러오고 있어요'
  export function getInviteFormMessages(locale: AppLocale): InviteFormMessages

apps/web/components/invite/SendLinkBox.tsx   // 서버 컴포넌트, 안의 버튼은 지금 InviteLink 그대로
  export function SendLinkBox(props: { title: string; url: string; children: React.ReactNode }): JSX.Element   // Key(06): send_link_box > 이름·주소 + children(send_link_share, send_link_copy Key 를 단 지금 버튼)

apps/web/components/invite/InviteFormClient.tsx   // 'use client'
  export interface InviteFormClientProps { role: InviteRole; submit: (formData: FormData) => Promise<{ ok: true; matchPath: string } | { ok: false; state: unknown }>; children: React.ReactNode }
  export function InviteFormClient(props: InviteFormClientProps): JSX.Element
    // 지금 폼 칸·오류 표시를 children 으로 그대로. 제출 성공이면 trackEventThen('invite_submit', { role }, () => location.assign(matchPath)). 실패면 지금 오류 표시, 이벤트 없음

apps/web/components/match/LockedMatchBody.tsx   // 서버 컴포넌트
  export interface LockedMatchBodyProps { typeCards: JSX.Element; lockedScore: JSX.Element; yearLine: JSX.Element | null; paidSlot: JSX.Element; shareBox: JSX.Element; tail: JSX.Element }
    // paidSlot 은 PurchaseGuideCard(screen '07') 또는 지금 판매 안내 문장. yearLine 은 지금 「그해 궁합 문장」(있으면 lockedScore 와 paidSlot 사이)
  export function LockedMatchBody(props: LockedMatchBodyProps): JSX.Element
    // 순서: type_cards(07, type_cards_heading h2) → locked_score(07, locked_score_note) → yearLine → paidSlot → shareBox → tail

apps/web/components/share/ShareBar.tsx   // 기존 연 궁합 공유 상자. 바뀌는 것만('use client')
  export type MatchShareState = 'locked' | 'unlocked'
  export type MatchShareMethod = 'kakao' | 'copy' | 'native'
  export interface MatchShareBoxProps { /* 기존 ShareBar 칸 그대로 */ state: MatchShareState; url: string; title: string }
  export function MatchShareBox(props: MatchShareBoxProps): JSX.Element
    // Key(07): share_box > share_title, share_kakao, share_copy, (navigator.share 가 있을 때만) share_native
    // TrackOnFirstView(event 'match_share_box_view', params { state }, threshold 0.5) 로 감싼다
    // 버튼마다 공유 동작 전에 trackEvent('match_share_click', { state, method }). 공유 수단·실패 처리는 지금 ShareBar 그대로
  export function matchShareUrl(origin: string, locale: AppLocale, matchId: string): string   // origin + publicPath(locale, '/match/' + matchId). 쿼리·해시 없음

apps/web/components/common/PageLoadingIndicator.tsx   // 'use client'
  export function PageLoadingIndicator(props: { uxKey: string; label: string }): JSX.Element   // role="status", 네 점(동작 줄이기면 멈춤) + label. 데이터 prop 없음
// loading.tsx(시그니처 밖): result/[id]/checkout, match/[id]/checkout → 04.loading_indicator, invite/[id] → 06.loading_indicator, match/[id] → 07.loading_indicator

apps/web/lib/analytics/events.ts   // ADR-0024·0027. 바뀌는 것만
  export interface AnalyticsEventParamMap {
    /* 기존 일곱 그대로 */
    result_section_open: { section: ResultSectionKey }
    invite_view: { role: InviteRole }
    invite_submit: { role: InviteRole }
    match_share_box_view: { state: MatchShareState }
    match_share_click: { state: MatchShareState; method: MatchShareMethod }
  }
  export const ANALYTICS_EVENT_PARAMS: Readonly<Record<AnalyticsEventName, readonly string[]>>   // 새 다섯: ['section'], ['role'], ['role'], ['state'], ['state', 'method']
  export const ANALYTICS_PARAM_VALUES: Readonly<{ /* 기존 */ role: readonly ['owner', 'guest']; state: readonly ['locked', 'unlocked']; method: readonly ['kakao', 'copy', 'native'] }>
  export const ANALYTICS_EVENT_PARAM_VALUES: Readonly<Partial<Record<AnalyticsEventName, Readonly<Record<string, readonly string[]>>>>>
    // { result_section_open: { section: RESULT_SECTION_KEYS }, result_section_view: { section: ['timing'] } }. 이벤트별 값이 매개변수별 값보다 먼저다
  export function sanitizeEventParams<E extends AnalyticsEventName>(name: E, params: AnalyticsEventParamMap[E]): Record<string, string> | null   // 이벤트별 값 표를 먼저 본다
  // sanitizePageUrl 의 지울 경로 조각에 'invite' 를 더한다

apps/web/lib/design/pastel-tokens.ts   // 부수 효과 없음
  export const PASTEL_TOKENS: Readonly<{ ink: '#fbf7f2'; inkSoft: '#f5eee8'; card: '#ffffff'; line: '#ece2da'; gold: '#b4475f'; goldSoft: '#8f3550'; text: '#2e2530'; muted: '#6e6169'; lilac: '#ebe4f7'; peach: '#fce6dc' }>   // DESIGN.md 파스텔 역할 열
  export function pastelTokenValues(): readonly string[]   // 소문자 hex 목록
  export function cssThemeTokens(css: string): Readonly<Record<string, string>>   // 전역 CSS 의 테마 변수. 시험이 PASTEL_TOKENS 와 견준다

apps/web/lib/design/type-emblems.ts
  export function typeEmblemPath(typeKey: TypeKey): string   // 공개 경로. 디렉터리는 TASK-0a 가 지금 그림 자리에 맞춘다
  export function svgPaintColors(svg: string): readonly string[]   // fill·stroke·stop-color 속성과 style 안 같은 속성의 값(소문자 hex 로 정규화). none·currentColor 는 뺀다. 그 밖 꼴(rgb(), 이름 색)은 그대로 담아 시험이 실패하게 한다
  export const TYPE_EMBLEM_MANIFEST_PATH: string   // type-emblems.sha256.json. 유형 키 → SVG sha256

apps/web/app/[locale]/result/[id]/opengraph-image.tsx · apps/web/app/[locale]/match/[id]/opengraph-image.tsx   // 기존 파일. 색은 PASTEL_TOKENS 에서만, 그림은 typeEmblemPath 의 SVG data URI. size 1200×630 그대로

apps/web/lib/copy/haeyo.ts   // 부수 효과 없음
  export interface ScreenSentence { source: string; key: string; text: string }
  export function listKoreanScreenSentences(): Promise<readonly ScreenSentence[]>   // 2.9 범위. LEGAL_BODY_SOURCES 는 뺀다
  export const LEGAL_BODY_SOURCES: readonly string[]   // 약관·처리방침·환불 정책 본문 파일, privacyGa4.* 키 앞머리
  export interface FormalEnding { sentence: string; matched: string }
  export function findFormalEndings(text: string): readonly FormalEnding[]   // 문장 끝 '습니다'·'습니까'·'십시오', 받침 ㅂ 음절 + '니다'·'니까'
  export const HAEYO_ALLOWLIST: readonly { source: string; key: string; reason: string }[]
apps/web/scripts/qa/haeyo-check.ts   // 위반 한 줄씩 'source:key matched' 출력, 있으면 종료 1

apps/web/lib/copy/investment-advice.ts
  export const INVESTMENT_ASSET_TERMS: readonly ['주식', '코인', '부동산', '펀드', '채권']
  export function findInvestmentAdvice(sentence: string, assets: readonly string[], adviceTerms: readonly string[]): boolean   // 자산 이름 하나 이상과 권유 표현 하나 이상이 한 문장에 함께 들면 true
  export function listMoneySentences(): Promise<readonly ScreenSentence[]>   // 결과 재물 구획·유료 리포트 재물 문장 전부(ko)

apps/web/server/results/selection-snapshot.ts   // ADR-0019. 더한다
  export interface SnapshotDiff { path: string; field: 'text' | 'other'; before: unknown; after: unknown }
  export function diffSelectionSnapshots(before: unknown, after: unknown): readonly SnapshotDiff[]   // 문장 글 칸(text)과 그 밖 칸을 나눈다. AC-epic-20261104-031 은 field 'other' 0 건

apps/web/scripts/qa/contrast-audit.ts   // Playwright + @axe-core/playwright(개발 의존성)
  export const AUDIT_SCREENS: readonly { id: string; path: string }[]   // 홈·생년월일·결과·결제(luck-deep·match-deep)·초대(받은 사람)·궁합(잠김)·유형 해설·그룹·영수증. 픽스처 주소는 시드 스크립트가 만든다
  export const SITE_THEMES: readonly string[]   // TASK-0a 가 확인. 다크가 없으면 ['light']
  export function auditContrast(input: { baseUrl: string; screens?: typeof AUDIT_SCREENS; themes?: readonly string[] }): Promise<readonly { screen: string; theme: string; violations: number; nodes: readonly string[] }[]>
    // color-contrast 규칙만. 미달이 하나라도 있으면 CLI 종료 1
apps/web/scripts/qa/first-view-check.ts   // 같은 바탕
  export const FIRST_VIEW_SIZES: readonly [{ width: 375; height: 667 }, { width: 1280; height: 800 }]
  export function checkFirstView(input: { baseUrl: string; path: string; keys: readonly string[]; size: { width: number; height: number }; cookie?: string }): Promise<{ scrollY: number; inViewport: Readonly<Record<string, boolean>> }>

apps/web/test-support/epic-20261104.ts   // 시험 진입점(도움 모듈). 운영 코드가 import 하지 않는다
  export function lockedMatchPageElement(locale: AppLocale, matchId: string, opts?: { creatorResultIds?: readonly string[] }): Promise<JSX.Element>   // 운영 궁합 route 전체
  export function invitePageElement(locale: AppLocale, inviteId: string, opts?: { creatorResultIds?: readonly string[] }): Promise<JSX.Element>   // 운영 초대 route 전체. creatorResultIds 로 소유 쿠키 문맥
  export function birthPageElement(locale: AppLocale, opts?: { start?: string }): Promise<JSX.Element>
    // 운영 생년월일 route 전체(페이지 컴포넌트 그대로). start 는 지금 시작 표시 쿼리 값(예: 'match', ADR-0023 BirthIntentNotice). 없으면 시작 표시 없음
    // 렌더 결과 안 02.birth_form 이 form 요소다. 06.invite_form 도 같다
  export type FormStoreMode = 'ok' | 'fail'   // fail: 그 제출 동안 저장소 쓰기 메서드가 throw 하는 대역(ADR-0016 sqliteD1 시험 대역 위). 읽기는 그대로
  export interface FormSubmitError { slot: string; kind: 'validation' | 'store'; messageKey: string }   // 오류 표시의 자리(칸 name 이나 'form')·종류·문구 사전 키
  export interface FormSubmitObservation {
    serverFieldNames: readonly string[]   // 서버 처리기가 받은 FormData 의 칸 이름(문서 순서, 중복 없음)
    outcome: { ok: true; path: string } | { ok: false; errors: readonly FormSubmitError[] }   // 성공이면 이동할 결과·궁합 경로
    created: number   // 이 제출로 저장소에 새로 생긴 결과(생년월일 폼)·궁합(초대 폼) 수
    view: JSX.Element   // 제출 결과 상태로 다시 그린 운영 페이지 전체. 오류 표시 요소와 submit_button 의 disabled 를 이 렌더에서 본다
  }
  export function submitBirthFormForTest(input: { locale: AppLocale; values: Readonly<Record<string, string>>; start?: string; store: FormStoreMode }): Promise<FormSubmitObservation>
    // values 의 키는 지금 폼 칸 name(FORM_FIELD_BASELINE_PATH 의 생년월일 폼 목록). 렌더한 birth_form 에 값을 넣고 운영 제출 처리기를 그 form 의 FormData 로 부른다
  export function submitInviteFormForTest(input: { locale: AppLocale; inviteId: string; values: Readonly<Record<string, string>>; store: FormStoreMode; creatorResultIds?: readonly string[] }): Promise<FormSubmitObservation>
    // 같은 꼴로 초대 폼. 처리기는 2.7 의 { ok, matchPath } 를 돌려주는 운영 처리기 그대로. 이벤트(invite_submit)는 이 함수가 보내지 않는다(InviteFormClient 렌더 시험이 본다)
  export function seedInviteForTest(locale: AppLocale, inviterResultId: string): Promise<{ inviteId: string }>   // 지금 초대 만들기 경로 그대로
  export function seedPurchaseForTest(product: PremiumProduct, subjectId: string, opts: { confirmed: boolean; openedAt: Date | null; consentCheckedAt?: Date }): Promise<void>
    // 지금 구매 확인·열람 시각·동의 체크 시각 기록 경로 그대로. consentCheckedAt 으로 바꾸기 전 판 동의 픽스처를 만든다
  export function readConsentCheckedAtForTest(product: PremiumProduct, subjectId: string): Promise<{ checkedAt: Date | null; columns: readonly string[] }>   // 지금 동의 기록 경로로 읽은 체크 시각과 그 행의 칸 이름 목록
  export function checkoutPageElement(input: { product: PremiumProduct; subjectId: string; locale: AppLocale; now?: Date; phase?: 'idle' | 'pending' | 'failed' }): Promise<JSX.Element>   // 운영 결제 화면 route 전체. ADR-0004 checkoutScreenElement 도 이 컴포넌트를 그린다
  export interface GuideEntryObservation { href: string; opensScreen: { product: PremiumProduct; subjectId: string } | null; gatewayRequests: number }
  export function observeGuideEntryForTest(input: { screen: 'result' | 'match'; entry: 'guide' | 'sticky'; locale: AppLocale; subjectId: string }): Promise<GuideEntryObservation>
    // 그 화면을 렌더해 진입 a 의 href 를 읽고 그 주소의 결제 화면 route 를 렌더해 상품·대상을 낸다. 결제 대행 대역의 요청 수를 함께 낸다
  export interface CheckoutSubmitObservation { gatewayRequests: readonly Record<string, unknown>[]; shown: 'consent_required' | 'failed' | 'opened' }
  export function submitCheckoutForTest(input: { product: PremiumProduct; subjectId: string; locale: AppLocale; consentChecked: boolean; gateway: 'ok' | 'fail' }): Promise<CheckoutSubmitObservation>
    // 운영 결제 폼 제출 경로(unlockReport)를 결제 대행 대역으로 돈다(ADR-0021 runUnlockReportForTest 위)
  export const CHECKOUT_REQUEST_BASELINE_PATH: string   // 바꾸기 전 커밋에서 뽑은 상품별 결제 대행 요청 매개변수(JSON)
  export const FORM_FIELD_BASELINE_PATH: string   // 바꾸기 전 커밋에서 뽑은 생년월일·초대 폼 제출 필드 이름 목록(JSON)
  export function formFieldNames(form: HTMLFormElement): readonly string[]   // 제출되는 칸 name 목록(문서 순서)
  export type ScreenId = 'home' | 'birth' | 'result' | 'checkout' | 'invite' | 'match' | 'type' | 'group' | 'receipt'
  export function screenTextForTest(screen: ScreenId, fixture: { locale: AppLocale; subjectId?: string; route?: string }): Promise<string>   // 그 화면 렌더 글 전체(textContent 와 title·aria-label·placeholder)
  export function streamRouteForTest(input: { route: 'result' | 'checkout' | 'invite' | 'match'; locale: AppLocale; subjectId: string; storeDelayMs: number }): Promise<{ firstChunkHtml: string; firstChunkAtMs: number; fullHtml: string }>
    // 그 route 의 loading.tsx 를 Suspense 대체로 두고 저장소 읽기를 storeDelayMs 늦춘 채 renderToReadableStream 으로 흘린다
  export function fetchOgImageForTest(kind: 'result' | 'match', id: string): Promise<{ status: number; contentType: string; width: number; height: number }>
  export const COPY_REVIEW_83_PATH: string   // apps/web/test-support/copy-review-83.json
  export function loadCopyReview83(): readonly { id: string; screen: ScreenId; locale: AppLocale; route?: string; before: string }[]

apps/web/i18n/<locale>/   // 기존 문구 파일 자리(ADR-0014 N절)
  resultSectionGroups.self, resultSectionGroups.timing, resultSectionGroups.more, resultHeader.titleWithName, guideCard.buttonLabel, formPrivacy.summary, formPrivacy.policyLink,
  invite.formTitleGuest, invite.formTitleOwner, invite.loading, match.typeCardsHeading, match.lockedScoreNote, match.shareTitle, match.shareKakao, match.shareCopy, match.shareNative, match.loading, checkout.loading
  // ko·en 값은 UX-epic-20261104-03·04·06·07 3절 표. 그 밖 화면 문장은 지금 키 그대로 값만 해요체·83건 판
```

## 3. ADR-0029 N절 「S4a TASK-0a 가 확인해 이 절에 적을 것」 (원문)

결제 전용 화면 `result/[id]/checkout` 의 페이지·컴포넌트 경로와 그 화면이 지금 결과 페이지 안 결제 구획과 같은 폼을 쓰는지, match-deep 결제 화면이 지금 있는지와 그 주소, 구매자 칸·결제 진행/실패 표시 요소의 자리, 지금 결과 화면 구획 목록과 `ReadingSection.id` → 키 대응(표에 없는 구획과 더한 키), 지금 결과 화면 머리 제목과 닉네임을 읽는 칸, 유형 키 → 유형 해설 slug 대응, 판매가 꺼진 판에서 지금 `paid_slot` 이 판매 안내 문장을 보이는지 빼는지(`salesOffSlot`), 그룹 자리·궁합 초대 자리의 지금 위치, 초대 기록에 만든 결과 아이디 칸이 있는지, 초대 제출 처리기 꼴(서버 redirect 인지), `ShareBar` 의 지금 버튼 이름과 Key, 생년월일·초대 폼 파일 경로와 칸 목록, 영수증 컴포넌트가 결과 화면 안인지 따로인지, 유형 그림 파일 자리와 반입 스크립트, 사이트 테마 목록(`SITE_THEMES`), 지금 판 법 고지 문장에서 뽑은 `keep` 구절, open-to-unlock 판 `liveAt`(ADR-0003 체크리스트 값), 이 에픽 변경으로 깨지는 다른 에픽 인수 시험·smoke 문자열 파일과 단언 목록, 공용 고지 띠 모양 `notice-style.ts` 의 경로와 그것을 쓰는 화면, 2.9 의 새 필수 칸 때문에 고칠 통째 비교 시험 목록.

이 목록 밖으로 ADR-0029 3절 Risks 의 「초대 기록에 만든 결과 아이디가 없음」 행: 없으면 N절 상류 확인 요청(PO, 조건부)이 열린다. 선택지 (a) 초대를 만들 때 초대 소유 HMAC 쿠키를 새로 준다 / (b) 늘 받은 사람 배치로 두고 REQ-epic-20261104-021 을 CR 로 고친다. 확인 전이라 S3 는 묻지 않았다.

## 4. ADR-0029 2.9 「기존 타입에 더하는 필수 칸과 인수 테스트」 (원문)

6절이 기존 타입에 더하는 칸은 모두 필수로 둔다: `ResultBodyModel` 의 `title`·`typeBlock.href`·`paidSlotContent`·`stickyBuyBarShown`·`sectionGroups`, `assembleResultBody` 입력의 `purchased`·`saleOpen`·`salesOffSlot`·`nickname`·`titleFallback`·`typeSlug`·`groupMessages`, `FoldedSectionListProps` 의 `sections` → `groups` 바꿈, `FoldedSectionProps` 의 `sectionKey`·`initiallyOpen`. 선택 칸으로 두면 빠뜨린 호출이 조용히 옛 순서·옛 펼침으로 그려져 이 에픽 AC 가 거짓 green 이 될 수 있어서다. 그래서 인수 테스트를 같이 고친다: 이 칸을 바꾸는 task 가 같은 PR 에서 그 타입을 만들거나 통째로 견주는 기존 시험(`assembleResultBody` 결과를 `toEqual`·`toStrictEqual`·스냅숏으로 견주는 것, `FoldedSectionList` 에 `sections` 를 넘기는 것)을 고친다. 고치는 꼴은 입력에 새 필수 칸을 채우고, 통째 비교는 그 시험이 단언하던 칸만 `toMatchObject` 로 견주게 바꾸는 것이다. 단언하던 값과 뜻은 바꾸지 않는다(위 「다른 에픽 시험 맞추기」 와 같은 규칙). 대상 시험 목록은 TASK-0a 가 N절에 적는다. `AnalyticsEventParamMap` 의 새 다섯 이벤트, `CheckoutOpenStepBlockProps` 의 `buyerFields`·`statusSlot`(선택 칸)은 기존 호출과 비교를 깨지 않는다. `luckDeepCheckoutTarget` 의 반환은 `{ kind: 'link'; href }` 하나로 좁아진다. ADR-0027 이 기존 진입이 폼이면 폼 동작·숨은 칸 꼴을 허용했으므로 그 꼴을 단언하던 시험이 있으면 열린 결제 화면의 상품·대상 단언(AC-e2-e3-54-23-016 과 같은 뜻)으로 옮긴다.

## 5. ADR-0030 7절 전제 가운데 TASK-0a 몫 (원문 요약 아닌 발췌)

- 「타입 검사가 `acceptance` 아래 시험 파일도 받으면(TASK-0a 가 확인) 인수 시험의 호출도 같은 PR 에서 고쳐야 비필수 CIC-0002 만이 아니라 필수 CIC-0001 이 green 이다.」
- 「1의 의존성 설치가 Playwright 브라우저를 내려받는지는 TASK-0a 가 확인하고, 내려받으면 job 명령은 바꾸지 않고 패키지 설정으로 막는다.」
- 「`epic/epic-20261104` 를 딴 main 에 두 단계가 이미 있으면 이 에픽은 workflow 를 바꾸지 않는다. 없으면 TASK-0a 가 같은 글자로 더하고…」

## 6. 테스트 계획 N절 2 의 남은 확인 요청 (원문)

- 산 결과 리포트 자리의 목차·누구나 열기 고지·열어보기 버튼과 「이 결과 지우기」 의 기존 Key(1절 `TOC_KEY`·`ANYONE_OPENS_KEY`·`OPEN_BUTTON_KEY`·`DELETE_KEY`). 「이 결과 지우기」 에 Key 가 없으면 레지스트리에 하나 더하기를 디자이너에게 청한다.
- `installGtagProbe` 의 차단 판(gtag.js 요청 실패·수집 호출 throw) 옵션 이름(TC-epic-20261104-045). epic-20261102 AC-024 시험이 쓰는 방식을 그대로 쓴다.
- 지금 `ShareBar` 가 부르는 카카오 공유 함수 자리(TC-epic-20261104-029·042의 대역 자리)와 실패 표시 요소.
- 홈 기능 카드 컴포넌트 파일 경로(TC-epic-20261104-039)와 전역 CSS 테마 변수 파일 경로(TC-epic-20261104-036).
- 처리방침 페이지를 렌더하는 기존 시험 진입점(TC-epic-20261104-024, ADR-0024 `privacy_link` 시험이 쓰는 것).

## 7. copy-review-83.json 을 만드는 규칙 (S4a 결정)

ADR-0029 2.9 는 「운영자 검토 `venture/inputs/copy.md` 2절 목록을 S4a 가 `apps/web/test-support/copy-review-83.json`(`{ id, screen, locale, route, before }` 83행)으로 옮긴다」 고 적었다. S4a 세션은 Source 코드 경로에 쓰지 못하므로 TASK-0a 가 아래 규칙으로 옮긴다. 원문 표는 `context/TASK-4.md` 3절이다.

- 행 수 83 = A 22행 + B 12행 + C 8행 + D 9행 + E 10행 + F 6행 + G 9행(묶음마다 한 행) + H 7행(H1·H2·H3 한 행씩, H4 는 파일 넷이라 넷). `id` 는 표의 번호(`A1`…), H4 는 `H4a`~`H4d`(system·compare·type·legal 순)다.
- `before` 는 표 「지금」 칸이 가리키는 Source 위치(파일:줄·키)의 지금 글에서 그대로 뽑는다. 표 칸이 `...` 로 줄인 경우에도 Source 의 실제 글 가운데 그 행의 문제 문장 하나(합니다체 끝맺음이 든 문장, 지적한 낱말이 든 문장)를 글자 그대로 쓴다. 여러 문장이 「/」 로 나열된 행은 첫 문장을 쓴다.
- G 묶음 행은 승인된 화면 명세가 그대로 두는 이름(UX-epic-20261104-03 「궁합 보러 가기」, UX-epic-20261104-04 「결제하기」·「인생 흐름 상세 리포트」, UX-epic-20261104-02 「내 운세 보기」, UX-epic-20261104-06 「궁합 보기」)과 그 이름의 부분 문자열은 `before` 로 쓰지 않는다. 그 묶음에서 화면 명세가 남기지 않는 변형 가운데 다른 이름의 부분 문자열이 아닌 것 하나를 쓴다(예: G5 「10년 단위 흐름 상세」). 고른 값과 까닭을 PR 본문 표에 적는다.
- `screen` 은 그 글이 보이는 화면(`ScreenId`), `locale` 은 `ko`, `route` 는 픽스처가 없는 화면(홈·생년월일·유형·그룹 등)의 경로다.
- 행이 가리키는 Source 위치가 지금 없거나(죽은 문구) 화면에 렌더되지 않으면 그 행을 빼지 말고 `before` 를 그대로 두고 PR 본문에 「렌더 안 됨」 으로 적는다(TC-epic-20261104-031 은 화면 글에 없는지만 본다).

## 8. S4a 세션이 로컬 epic root 에서 본 Source 값 (2026-11-12)

원격 epic root 에서 다시 확인한다. 다르면 epic root 가 이긴다.

| 항목 | 본 값 |
|---|---|
| 앱 문구 파일 | `apps/web/messages/ko.json` 은 없다. 문구는 `apps/web/i18n/<locale>/{ui,faq,systems,compares}.json` 과 `apps/web/i18n/*.json`(`open-step-checkout.json`·`open-step.json`·`result-layout.json`·`result-reaction.json`·`result-timing.json`·`sale.json`·`privacy-ga4.json` 등), `apps/web/components/home/messages.ts`·`apps/web/components/fortune-calendar/{messages,group-messages}.ts`, `packages/narrate/src/locales/ko/` 에 있다 |
| 결제 화면 route | `apps/web/app/[locale]/result/[id]/checkout/page.tsx`, `apps/web/app/[locale]/match/[id]/checkout/page.tsx` 둘 다 있다. 결제 화면 `loading.tsx` 는 둘 다 없다 |
| 불러오는 중 route | `result/[id]/loading.tsx`·`invite/[id]/loading.tsx`·`match/[id]/loading.tsx` 가 있다 |
| 고지 띠 모양 | `apps/web/components/open-step/notice-style.ts` |
| 결제 고지 블록 | `apps/web/components/open-step/CheckoutOpenStepBlock.tsx`, 메시지 `apps/web/components/open-step/checkout-messages.ts`(`OPEN_STEP_CHECKOUT_MESSAGES_KO`·`getOpenStepCheckoutMessages`·`OPEN_STEP_RETIRED_PHRASES_KO`·`splitWithdrawalNotice`) |
| 영수증 | `apps/web/components/premium/PurchaseReceipt.tsx`, `apps/web/lib/receipt.ts` |
| 공유 상자 | `apps/web/components/ShareBar.tsx`(ADR 은 `components/share/ShareBar.tsx` 로 가정). 초대 링크 버튼 `apps/web/components/InviteLink.tsx` |
| `luckDeepCheckoutTarget` | 지금 Source 에 없다. `LuckDeepEntry`(`components/result-layout/LuckDeepEntry.tsx`)는 결과 페이지 모델의 `luckDeepEntryHref`(판매 자리 앵커)를 받는다. 이 에픽에서 `components/result-layout/luck-deep-checkout-target.ts` 를 새로 만든다 |
| 분석 | `apps/web/lib/analytics/events.ts`(`sanitizeEventParams`·`sanitizePageUrl`), `client.ts`(`trackEventThen`·`resetAnalyticsForTest`), `__tests__/gtag-probe.ts`(`installGtagProbe`), `components/analytics/{TrackOnMount,TrackOnFirstView}.tsx` |
| 결과 소유 쿠키 | `apps/web/server/result-view/creator-check.ts`(`getCreatorCheck`·`creatorCookieHeader`) |
| 결과 화면 | `apps/web/app/[locale]/result/[id]/page.tsx`, `server/result-view/{assemble,result-reading}.ts`(유형 그림 `imageSrc` 는 `result-reading.ts` 가 `/types/${profile.typeArt}` 로 만든다), `components/result-layout/{ResultBody,FoldedSectionList,result-page-element}.tsx·ts` |
| 유형 그림 | `apps/web/public/types/<이름>.{webp,jpg}` 32쌍, `apps/web/components/TypeArt.tsx`, `apps/web/lib/typeArt.ts`(공유 이미지가 jpg 를 fetch), 반입 스크립트 `scripts/import-type-art.mjs` |
| 홈 카드 | `apps/web/components/home/{HomeCardLink,HomeDashboard}.tsx` |
| 전역 CSS | `apps/web/app/globals.css` |
| 골든·문체 | `apps/web/server/results/__fixtures__/selection-base.json`, `apps/web/scripts/ops/dump-selection.ts`, `apps/web/server/results/style-rules.ts`(`STYLE_RULES_KO`), `docs/conventions.md` |
| smoke | `scripts/smoke.mjs` |
| 타입 검사 범위 | 루트 `tsconfig.json` 은 `references` 만 있고 `apps/web/tsconfig.json` 의 include 는 `apps/web` 아래 `**/*.ts(x)` 다. 저장소 루트 `test/acceptance`·`integration_test/acceptance` 는 `corepack pnpm typecheck` 가 보지 않는다(epic root 에서 다시 확인) |
| 개발 의존성 | 루트 `package.json` 에 `playwright`·`jsdom`·`@testing-library/react`·`@testing-library/dom` 이 있다. `@testing-library/user-event` 와 `@axe-core/playwright` 는 없다 |
| CI | `.github/workflows/ci.yml` 에 CIC-0001·CIC-0002 두 job 이 있고 CIC-0002 에 JSON 리포터와 `ultra-acceptance-report` 업로드가 이미 있다. 이 에픽은 workflow 를 바꾸지 않는다 |
| 앞 에픽 | main 의 최근 머지에 `epic/e2-e3-54-23`(#448)이 있다. ADR-0024 심볼(`trackEventThen`·`installGtagProbe`)과 ADR-0027 심볼(`TrackOnFirstView`·`LuckDeepEntry`)이 epic root 에 있다 |
