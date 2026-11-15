<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-12
last-reviewed: 2026-11-12
status: active
epic-key: epic-20261104
task-id: TASK-0a
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/tasks/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0029 6절의 새 심볼을 타입 기본값 스텁으로 두고 공용 판정·분석 상수·지금 경로 픽스처는 실제로 채우며 copy-review-83.json 과 Source 대응표를 만든다

## 판정 요약

- 만드는 것: ADR-0029 6절 export 전부를 새 파일 스텁과 기존 모듈 시그니처로 세운다. 분석 상수·상자 판정·지금 경로 픽스처는 실제로 채운다. i18n 세 파일(빈 문자열)·시험 도움 모듈 다섯·`copy-review-83.json` 83행·Source 대응표(N절)를 더한다. 화면 출력은 바꾸지 않는다.
- 지금 판정할 것(task V·ADR 원문과 다르게 가거나 근거 없이 정한 것):
  1. `SITE_THEMES = ['dark']`. Source 는 다크 한 벌이다(`app/globals.css:7-26`). 라이트 분기가 없어 ADR 의 「다크가 없으면 ['light']」 는 해당 없다. 파스텔로 바꾸는 TASK-3 이 이 값을 같이 고친다.
  2. 인수 시험 `folded-sections.test.tsx` 가 `FoldedSectionList sections=` 를 부른다. task 는 `test/acceptance` 수정을 막고 V4 는 base 통과 시험이 안 깨지길 요구해 ADR 2.9(칸을 바꾸는 task 가 인수 시험도 고친다)와 부딪힌다. 스텁 타입은 `groups` 만 받고 런타임은 옛 `sections` 도 읽는 임시 호환을 둔다. ADR 이 경고한 「조용히 옛 순서」 위험이라 TASK-5 가 지운다.
  3. `birthPageElement`·`invitePageElement` 는 스텁이 아니라 실제 래퍼다(`submit*FormForTest.view` 가 지금 페이지를 다시 그려야 해서).
  4. `PRIMARY_BUTTON_CLASS = buttonPrimary`(`components/ui.ts:27`). ADR 이 값을 안 정해 지금 주 버튼 클래스를 쓴다.
  5. i18n getter 는 JSON(`epic-20261104-*.json`)을 읽는다(값은 빈 문자열). 구현 task 가 JSON 값만 채우게 하려는 선택이다.
  6. 초대 주소의 `id` 는 초대한 사람의 결과 아이디 그 자체다(초대 기록이 없다). ADR 3절 Risks 의 「초대 기록에 만든 결과 아이디가 없음」 은 일어나지 않아 INDEX N절 상류 확인 요청 2 를 열지 않는다(N절 1의 9행).
  7. `sanitizePageUrl` 은 이미 `invite` 를 지운다(`events.ts:71`). ADR 의 「조각 `invite` 를 더한다」 는 된 일이라 바꾸지 않는다.
- 남은 위험: 아래 미결 4건. Node 가 22.23 미만이면 `sqliteD1` 이 `?NNN` 자리표시를 못 묶어 fixtures 시험이 로컬에서만 깨진다(`.nvmrc` 22.23.4). N절 3의 「조건부」 행은 첫 실행에서 렌더 여부가 확정된다. `verify_gate_mapping.py` 가 skipped(「검증 기준」 에서 V 항목을 못 읽음)라 4절 배정은 손으로 확인했다(V1~V5 전부 있고 게이트는 unit·widget·integration·static 뿐). out-of-scope 로 뺀 V 는 없다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| luck-deep·match-deep 결제 화면 주소가 기존 기간 상품 결제 화면과 같다. `/result/{id}/checkout` 은 year-deep 전용이고 `/match/{id}/checkout` 은 week-deep 전용이다(`offer-href.ts:20-21` 주석). luck-deep·match-deep 은 지금 결과·궁합 페이지 안 `#paywall` 폼으로만 판다 | S3 ADR 담당(PO) | `premiumCheckoutPath`·`luckDeepCheckoutTarget`·`checkoutPageElement`·`observeGuideEntryForTest` 의 값 의미가 걸린다. 이름·인자·반환 꼴은 그대로이고 스텁은 `''` 라 TASK-0a 는 막지 않는다. TASK-1 착수 전에 같은 주소에서 상품을 가르는 규칙을 정하는 ADR 개정 |
| 카카오 공유 함수가 Source 에 없다. `ShareBar.tsx` 버튼은 「공유」와 「링크 복사」 둘뿐이고 Key 가 없다 | S3 ADR 담당 | `MatchShareMethod` 의 `kakao` 와 `share_kakao` 를 TASK-5 가 새로 만드는지 빼는지 정한다. 이름과 꼴은 그대로 둔다 |
| open-to-unlock 판 `liveAt` 실제 값(ADR-0003 체크리스트의 「새 코드가 선 시각」)이 Source 에 없다. 배포 시각은 `backfill-opened-at.ts` 의 `--deployed-at` 인자로만 들어간다 | PO | 임시값 `1970-01-01T00:00:00+09:00`. 맞는 판이 없으면 첫 판을 내므로 동작은 같다. 실제 값을 받으면 상수 한 줄만 바꾼다 |
| 판정 2 의 인수 시험 수정을 맡을 task 가 없다(`folded-sections.test.tsx`·`page-order.test.ts`) | 오케스트레이터/INDEX | TASK-5 또는 별도 task 지정. 그 전에는 임시 호환이 통과시킨다 |

## 1. 가정·전제

- A1: 스텁은 어느 화면에도 끼우지 않아 컨테이너 대안 판단은 TASK-1·2·5 몫이다. 스텁 반환형이 `JSX.Element` 면 빈 Fragment 이고 `JSX.Element | null` 이면 `null` 이다. 문자열은 `''` 배열은 `[]` 객체는 `{}` 꼴 기본값이다. task 2절이 따로 정한 `resultSectionKeyOf`→`'personality'` `checkoutLegalEditionAt`→첫 판 `consentEditionAt`→`'open-to-unlock'` `roleOf`→`'guest'` 만 다르다.
- A3: 기존 모듈 시그니처는 ADR 2.9 대로 새 칸을 필수로 둔다. 기존 운영 호출은 지금 동작과 같은 값을 넘긴다. 고칠 비인수 시험은 `assemble.test.ts`·`ResultBody.test.tsx`·`FoldedSectionList.test.tsx` 셋이며 기대값은 그대로다(통째 비교는 단언하던 칸만 `toMatchObject`).
- A4: `assembleResultBody` 새 입력에 `locale` 은 필요 없다(`reading.locale` 이 있다. `result-reading-source.ts:46`). 스텁은 새 칸을 읽지 않고 `paidSlotShown` 은 지금 입력 그대로 낸다. 모델 새 칸 기본값은 `title:''`·`typeBlock.href:''`·`paidSlotContent:null`·`stickyBuyBarShown:false`·`sectionGroups:[]` 다.
- A5: 운영 호출(`result/[id]/page.tsx`)이 넘길 새 입력값은 `purchased`(있는 지역 변수)·`saleOpen = !offerUnavailable && !omitPaidOffer`·`salesOffSlot = omitPaidOffer ? 'omit' : 'notice'`(판매 닫힘은 자리를 빼고 EU·영국 판매 불가는 자리와 안내를 둔다. 같은 파일 220-224줄)·`nickname = stored.nickname ?? null`·`titleFallback = t.title`·`typeSlug = toSlug(reading.typeBlock.name)`·`groupMessages = getResultSectionGroupMessages(locale)` 다. `ResultBody` 새 props 네 개는 `null`.
- A6: 저장소 대역은 `sqliteD1()` 하나를 `d1Store`(결과·궁합·legacy 구매)와 `createD1PurchaseStore`(PurchaseRecord)가 함께 써서 같은 `purchases` 표를 보게 한다. 시험 파일 머리가 `vi.mock` 으로 꽂는다.
- A7: 6절 i18n 자리 `apps/web/i18n/<locale>/` 대신 task 2절의 세 파일을 쓴다. `<locale>/*.json` 은 `UiMessages` 타입(로캘 9개 동시 수정)과 `messageKeys.test.ts` 의 빈 값 검사에 걸리고 `i18n/*.json` 은 따로 읽혀 그 검사 밖이다(`result-layout.json` 선례).

## 2. 영향 파일

경로는 따로 적지 않으면 `apps/web/` 아래다. 출처는 모두 `read`. 심볼 표시: **S**=스텁 **C**=ADR 상수 **R**=실제 구현. 심볼 전체 이름은 context/TASK-0a.md 2절 순서이며 `adr-0029-exports.test.ts` 가 코드로 든다. 신규 파일은 상위 디렉터리와 이웃 파일로 확인했다. 없는 디렉터리(`components/{checkout,forms,invite,match,common,receipt}` `server/invite` `lib/{design,copy}` `scripts/qa`)는 batch 가 만든다.

| 파일 | 변경 | 사유 (6절 심볼과 분류) | 출처 |
|---|---|---|---|
| `i18n/epic-20261104-result.json` `-checkout.json` `-forms.json` | 신규 3 | `{ko,en}` 값 `""`. result: `resultSectionGroups.{self,timing,more}` `resultHeader.titleWithName` `match.{typeCardsHeading,lockedScoreNote,shareTitle,shareKakao,shareCopy,shareNative,loading}`. checkout: `guideCard.buttonLabel` `checkout.loading`. forms: `formPrivacy.{summary,policyLink}` `invite.{formTitleGuest,formTitleOwner,loading}` | read |
| `server/result-view/section-groups.ts` | 신규 | C 키 목록(표 열하나+`group_area`·`kept_deep`)·묶음 순서·`RESULT_SECTION_GROUP_OF`. S 함수 넷. 타입 5 | read |
| `lib/analytics/events.ts` | 수정 | R 새 이벤트 다섯·`ANALYTICS_EVENT_PARAMS`·`ANALYTICS_PARAM_VALUES`(role·state·method 더함)·`ANALYTICS_EVENT_PARAM_VALUES`·`sanitizeEventParams`(이벤트별 표 우선). `sanitizePageUrl` 은 변경 없음 | read |
| `lib/analytics/__tests__/events-epic-20261104.test.ts` | 신규 | V3 분석 단언 | read |
| `components/checkout/boxed.ts` | 신규 | R `isBoxedElement` `boxedNesting` | read |
| `components/checkout/__tests__/boxed.test.ts` | 신규 | V3 상자 단언 | read |
| `components/checkout/CheckoutScreen.tsx` | 신규 | S. C `CHECKOUT_BLOCK_ORDER` | read |
| `components/open-step/legal-editions.ts` | 신규 | C 판 목록·`HAEYO_EDITION_LIVE_AT`·빈 문자열 `CHECKOUT_LEGAL_MESSAGES_HAEYO_KO`. S 나머지(`LEGAL_NOTICE_PAIRS_KO=[]` `endsWithHaeyo=false` `getCheckoutLegalMessages` 는 첫 판 또는 `getOpenStepCheckoutMessages` 위임) | read |
| `components/open-step/CheckoutOpenStepBlock.tsx` | 수정 | 선택 칸 `buyerFields` `statusSlot` 을 받기만 함. 지금 `children`·`afterPayButton` 이 같은 자리라 마크업 불변 | read |
| `lib/receipt.ts` | 수정 | `RECEIPT_WITHDRAWAL_KO`(HAEYO 청약철회라 지금 `''`)·`RECEIPT_DELIVERY_METHOD_KO=''` | read |
| `components/receipt/receipt-element.ts` | 신규 | S. 영수증은 결과 페이지 유료 안내 자리 안 `PurchaseReceipt`(`page.tsx:394`) | read |
| `components/premium/checkout-path.ts` `components/result-layout/luck-deep-checkout-target.ts` | 신규 2 | S `premiumCheckoutPath`→`''`·`luckDeepCheckoutTarget`→`{kind:'link',href:''}`. 기존 `luck-deep-checkout-href.ts` 는 그대로 | read |
| `components/premium/PurchaseGuideCard.tsx` `StickyBuyBar.tsx` | 신규 2 | S(`getGuideCardMessages` 는 JSON 읽기. `StickyBuyBar` 는 `null`). 옛 `components/StickyBuyBar.tsx` 는 그대로 | read |
| `components/result-layout/ResultHeader.tsx` `NextActions.tsx` | 신규 2 | S. C `PRIMARY_BUTTON_CLASS`(판정 4) | read |
| `server/invite/invite-role.ts` | 신규 | S `roleOf`→`'guest'`(`import 'server-only'`) | read |
| `components/invite/InvitePageBody.tsx` `SendLinkBox.tsx` `InviteFormClient.tsx` | 신규 3 | S. `getInviteFormMessages`(JSON). `InviteFormClient` 는 `'use client'` | read |
| `components/forms/PrivacySummary.tsx` `components/match/LockedMatchBody.tsx` `components/common/PageLoadingIndicator.tsx` | 신규 3 | S. `getFormPrivacyMessages`(JSON)·`privacyPolicyHref`→`''`. `PageLoadingIndicator` 는 `'use client'` | read |
| `components/ShareBar.tsx` | 수정 | 같은 파일에 S `MatchShareBox`·`matchShareUrl`→`''`·타입 3. `ShareBar` 는 그대로(호출 2곳) | read |
| `lib/design/pastel-tokens.ts` `type-emblems.ts` | 신규 2 | C `PASTEL_TOKENS`·`TYPE_EMBLEM_MANIFEST_PATH`=`apps/web/lib/design/type-emblems.sha256.json`(공개 폴더 밖. 파일은 TASK-3. 위치는 내 가정). S 나머지 함수(`[]` `{}` `''`) | read |
| `lib/copy/haeyo.ts` `investment-advice.ts` | 신규 2 | C `INVESTMENT_ASSET_TERMS`. S 함수들·`LEGAL_BODY_SOURCES=[]`·`HAEYO_ALLOWLIST=[]` | read |
| `scripts/qa/haeyo-check.ts` `contrast-audit.ts` `first-view-check.ts` | 신규 3 | 인자를 읽고 `process.exit(1)` 하는 껍데기(외부 import 없음). C `SITE_THEMES` `FIRST_VIEW_SIZES`. S `AUDIT_SCREENS=[]` `auditContrast` `checkFirstView` | read |
| `server/results/selection-snapshot.ts` | 수정 | S `diffSelectionSnapshots`→`[]`·타입 `SnapshotDiff` | read |
| `server/result-view/assemble.ts` | 수정 | C `RESULT_BODY_CHILD_ORDER`. S `PaidSlotContent` `resultTitle` `typePagePath`. 모델 새 칸 5·입력 새 칸 7(필수) | read |
| `components/result-layout/ResultBody.tsx` | 수정 | 새 props 4(필수)를 받기만 함. `model.sections` 로 `groups` 한 묶음을 만들어 넘김(`sectionKey:resultSectionKeyOf(id)` `initiallyOpen:false`) | read |
| `components/result-layout/FoldedSectionList.tsx` | 수정 | `groups` props. 묶음을 펴서 지금 렌더 그대로. 이벤트 없음. `sections` 임시 호환(판정 2) | read |
| `app/[locale]/result/[id]/page.tsx` | 수정 | 운영 호출에 A5 값만 채운다. 출력 불변 | read |
| `server/result-view/__tests__/assemble.test.ts` `components/result-layout/__tests__/ResultBody.test.tsx` `components/result-layout/__tests__/FoldedSectionList.test.tsx` | 수정 3 | 새 필수 칸 채움. 기대값 불변 | read |
| `test-support/epic-20261104.ts` | 신규 | 다섯 모듈 재수출만 | read |
| `test-support/epic-20261104/{fixtures,forms,checkout,match,screens}.ts` | 신규 5 | 2-1 | read |
| `test-support/copy-review-83.json` | 신규 | N절 3 의 83행 | read |
| `test-support/__tests__/epic-20261104-{fixtures,forms,checkout,copy-review}.test.ts` `adr-0029-exports.test.ts` | 신규 5 | V3·V2 | read |

**손대지 말 것**: 화면 마크업·순서·문구(TASK-1~6). `components/open-step/notice-style.ts`(왼쪽 줄 제거는 TASK-1. 사용처 9곳). `BirthForm.tsx`·`InviteLink.tsx`·`DeleteReading.tsx`·`luck-deep-checkout-href.ts`. 기존 i18n 키 값. `loading.tsx`·`opengraph-image.tsx`. `test/acceptance/**`·`integration_test/acceptance/**`·`package.json`·`.github/**`.

### 2-1. test-support 구조

`epic-20261104.ts` 는 `export * from "./epic-20261104/<모듈>"` 다섯 줄이다.

| 모듈 | 함수 | 분류와 운영 경로 |
|---|---|---|
| `fixtures.ts` | `seedInviteForTest` | R. 초대 만들기 경로가 따로 없다(초대 주소=결과 아이디). `getReading(inviterResultId)`(`@/lib/store`)가 null 이면 throw 하고 있으면 `{inviteId: inviterResultId}`. 결과는 시험이 `createFreeResultForTest`(`test-support/locale-flows.ts`)로 먼저 만든다 |
| | `seedPurchaseForTest` | R. `d1Store(db).recordPurchase(product, subjectId, null, confirmed, {amount:1000, paymentId, consentedAt})`(동의 시각은 legacy `Purchase.consentedAt`). `openedAt` 이 있으면 `createD1PurchaseStore(db)` 의 `findBySubject`→`markOpened` |
| | `readConsentCheckedAtForTest` | R. `d1Store(db).findPurchase(...).consentedAt`→`Date`. `columns` 는 `tableColumns(db).purchases`(`lib/__tests__/sqliteD1.ts`) |
| | `loadCopyReview83` `COPY_REVIEW_83_PATH` | R. JSON import 후 모양 검사 |
| | 대역 값 | `fixtureDb()`(`sqliteD1()` 하나. 시험마다 reset)·`fixtureDbModule`(`@/lib/db`)·`fixturePurchaseStoreModule`(`getPurchaseStore`)·`fixtureHeadersModule`(`next/headers`) |
| `forms.ts` | `birthPageElement` `invitePageElement` | R(판정 3). 두 페이지 기본 export 를 `withI18nProvider`(`open-step/refund-policy-page.tsx`)로 감싼다. `creatorResultIds` 는 `creatorCookieHeader()`(`server/result-view/creator-check.ts`)를 `fixtureHeadersModule` 에 보관 |
| | `formFieldNames` | R. `form.elements` 의 input·select·textarea `name` 을 문서 순서·중복 없이(비활성·미체크 포함. 제출 버튼 제외) |
| | `submitBirthFormForTest` `submitInviteFormForTest` | R. 렌더한 폼의 첫 `form` 에 값을 넣고 `new FormData` 를 `submitReading`·`submitMatch`(`lib/birth-submit.ts`)에 준다. `createReading`·`createMatch` 액션은 `redirect()` 를 던지므로 같은 로직인 두 함수의 `path` 를 `outcome.path` 로 읽는다. `created` 는 성공한 `saveReading`(생년월일)·`saveMatch`(초대) 수 |
| | `store:'fail'` | `vi.spyOn(@/lib/store, 'saveReading'/'saveMatch')` 가 throw 하고 `{ok:false, errors:[{slot:'form', kind:'store', messageKey:''}]}` 로 담는다(지금 처리기는 오류 표시가 없다). 검증 실패는 `ui.errors` 값→키 역조회 |
| | `view` | 지금 페이지를 다시 그린 요소(오류 표시는 안 담긴다. TASK-2 가 채운다) |
| `checkout.ts` | `submitCheckoutForTest` | R. `unlockReportFormForTest`(`locale-flows.ts`)로 폼을 만들고 `consentChecked:false` 면 `consent` 칸을 뺀다. `vi.spyOn(@/lib/purchase,'paymentAdapter')` 대역(`'ok'`→`window` 결제창 값 `'fail'`→`{ok:false}`)으로 운영 `unlockReport`(`app/actions.ts:133`)를 부른다. `gatewayRequests` 는 받은 `checkout` 1건 또는 0건. `shown` 은 동의 없음→`consent_required` 대행 실패→`failed` 결제창 값→`opened` |
| | `checkoutPageElement` `observeGuideEntryForTest` | S |
| | `CHECKOUT_REQUEST_BASELINE_PATH` | C `test/acceptance/epic-20261104/__golden__/checkout-request.json`(파일은 TASK-0d·0b 몫이라 지금 없다) |
| `match.ts` `screens.ts` | `lockedMatchPageElement` `ScreenId` `screenTextForTest` `streamRouteForTest` `fetchOgImageForTest` | S(빈 문자열·0·빈 Fragment) |

재사용: `locale-flows.ts`(`createFreeResultForTest` `unlockReportFormForTest` `runUnlockReportForTest`)·`paid-entry-flow.test.ts` 머리의 모듈 대체·`lib/__tests__/sqliteD1.ts`. 참고만: `integration_test/acceptance/open-to-unlock/support/{store-holder,sqlite}.ts`(apps 에서 import 하지 않는다).

## 3. Commit 로드맵

게이트는 batch 중간에 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261104 --only <시험 파일>` 이고 마지막에 `--only` 없이 한 번 돌린다. 화면 파일을 바꾸는 batch 는 11·12(`page.tsx` 호출 값뿐이라 출력은 같다)다. 스텁 파일은 각 30줄 안팎이라 파일 5개 상한만 지킨다. 파일 경로는 2절 표 기준이다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | i18n 문구 자리 | `i18n/epic-20261104-{result,checkout,forms}.json` (3) | batch 2 의 typecheck |
| 2 | 구획 상수·분석 상수 | `section-groups.ts` `events.ts` `events-epic-20261104.test.ts` (3) | `--only` 위 시험(판정 순서를 새로 써서 같은 batch) |
| 3 | 상자 판정 | `boxed.ts` `boxed.test.ts` (2) | `--only` 위 시험(jsdom) |
| 4 | 법 고지 판·영수증 스텁 | `legal-editions.ts` `lib/receipt.ts` `receipt-element.ts` (3) | typecheck·기존 receipt 시험 |
| 5 | 주소·초대 역할 스텁 | `checkout-path.ts` `luck-deep-checkout-target.ts` `invite-role.ts` (3) | typecheck |
| 6 | lib 스텁 | `pastel-tokens.ts` `type-emblems.ts` `haeyo.ts` `investment-advice.ts` `selection-snapshot.ts` (5) | typecheck·기존 골든 시험 |
| 7 | qa 스크립트 껍데기 | `scripts/qa/` 셋 (3) | typecheck. 실행하면 종료 코드 1 |
| 8 | 결과·구매 안내 컴포넌트 스텁 | `ResultHeader` `NextActions` `PurchaseGuideCard` `StickyBuyBar` `CheckoutScreen` (5) | typecheck·lint |
| 9 | 초대·폼·궁합 스텁 | `InvitePageBody` `SendLinkBox` `InviteFormClient` `PrivacySummary` `LockedMatchBody` (5) | typecheck·lint |
| 10 | 공유 상자·로딩 표시·고지 블록 | `ShareBar.tsx` `PageLoadingIndicator.tsx` `CheckoutOpenStepBlock.tsx` (3) | typecheck·기존 `checkout-block-slots`·`checkout-pay-flow*` 시험 |
| 11 | 결과 본문 모델 시그니처 | `assemble.ts` `assemble.test.ts` `result/[id]/page.tsx` (3) | `--only assemble.test.ts`·기존 `result-page-element.test.ts` |
| 12 | 결과 본문 컴포넌트 시그니처 | `ResultBody.tsx` `FoldedSectionList.tsx` 두 시험 `page.tsx` (5) | `--only` 두 시험. 인수 `folded-sections.test.tsx` 를 돌려 임시 호환 확인 |
| 13 | copy-review-83.json | `copy-review-83.json` `epic-20261104-copy-review.test.ts` (2) | `--only` 위 시험 |
| 14 | 픽스처·구매 시험 | `epic-20261104/fixtures.ts` `epic-20261104-fixtures.test.ts` (2) | `--only` 위 시험 |
| 15 | 폼 제출 픽스처 | `epic-20261104/forms.ts` `epic-20261104-forms.test.ts` (2) | `--only` 위 시험 |
| 16 | 결제 제출 픽스처·스텁 모듈·진입점 | `checkout.ts` `match.ts` `screens.ts` `epic-20261104.ts` `epic-20261104-checkout.test.ts` (5) | `--only` 위 시험 |
| 17 | 6절 export 존재 검사 | `adr-0029-exports.test.ts` (1) | `--only` 위 시험 후 전체 게이트 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 17 | static | 마지막에 `gate_verify.sh --base origin/epic/epic-20261104`(CIC-0001 순서). 전후 통과 수는 PR 본문 표 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). 머지 전후 vitest 요약 줄의 통과 수가 줄지 않았다(PR 본문에 적는다). |
| V2 | 17 | static | `adr-0029-exports.test.ts` 가 context 2절 export 이름 목록을 들고 파일을 읽어 `export` 줄이 하나 이상인지 센다. 상수 값은 batch 2·3·4·6 시험이 원문과 대조 | ADR-0029 6절의 export 이름마다 `rg -n "export (type\|interface\|const\|function\|async function)[^;]*\b<이름>\b" apps/web` 가 한 줄 이상을 낸 표가 PR 본문에 있고 빠진 이름이 0개다. 2절 「ADR 이 값을 정한 상수」 의 값이 `context/TASK-0a.md` 2절 원문과 같다. |
| V3 | 2·3·13 | unit | `events-epic-20261104.test.ts`(sanitize 셋·`sanitizePageUrl` 아이디 지움)·`boxed.test.ts`(참 3 거짓 3)·`copy-review.test.ts`(83행·id 유일·before 비지 않음) | 2절 「스텁이 아닌 것」 을 보는 단위 시험이 `apps/web/lib/analytics/__tests__/`·`apps/web/components/checkout/__tests__/`·`apps/web/test-support/__tests__/` 에 있고 통과한다. 확인하는 것: `sanitizeEventParams('result_section_open', { section: 'love' })` 가 `{ section: 'love' }`, `('result_section_view', { section: 'love' })` 가 null, `('match_share_click', { state: 'locked', method: 'fax' })` 가 null, `sanitizePageUrl` 이 `/invite/<id>` 의 아이디를 지운다, `isBoxedElement` 가 `class="border rounded"`·`class="bg-card"`·`style="border:1px solid"` 에 참이고 `class="border-0"`·`class="bg-transparent"`·class 없음에 거짓이다, `seedInviteForTest` 로 만든 초대에 `submitInviteFormForTest({ store: 'ok' })` 를 부르면 `outcome.ok` 가 true·`created` 가 1 이고 `store: 'fail'` 이면 `created` 가 0 이다, `submitCheckoutForTest` 가 동의 칸을 채우면 대역 요청 1건·비우면 0건이다, `loadCopyReview83()` 가 83행이고 `id` 가 서로 다르며 `before` 가 비지 않았다. |
| V3 | 14·15·16 | widget | `fixtures.test.ts` `forms.test.ts` `checkout.test.ts`: 파일 머리에서 server-only·next/*·`@/lib/db`·`getPurchaseStore` 대체. `seedInviteForTest`→`submitInviteFormForTest` 는 `'ok'` 면 `created===1` `'fail'` 이면 0. `submitCheckoutForTest` 는 동의 true 면 요청 1건·`'opened'` false 면 0건·`'consent_required'`. 구매 시드는 `readConsentCheckedAtForTest` 로 되읽는다 | (위 V3 문구의 뒷부분) `seedInviteForTest` 로 만든 초대에 `submitInviteFormForTest({ store: 'ok' })` 를 부르면 `outcome.ok` 가 true·`created` 가 1 이고 `store: 'fail'` 이면 `created` 가 0 이다, `submitCheckoutForTest` 가 동의 칸을 채우면 대역 요청 1건·비우면 0건이다. |
| V4 | 17 | integration | base 와 이 branch 에서 한 번씩 돌려 표를 PR 본문에 붙인다. base 에서 이미 red 인 시험(open-to-unlock brief 대조 두 건)은 회귀로 세지 않는다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 테스트 명령)를 이 PR 의 base(epic root)와 이 PR 에서 돌린 결과 표가 PR 본문에 있고 base 에서 통과하던 테스트가 이 PR 에서 하나도 실패하지 않는다. |
| V5 | 17 | static | PR 본문 대응표는 N절 1~3 을 옮긴다. batch 17 에서 `git diff --name-only` 경로를 확인한다 | PR 본문 대응표에 `context/TASK-0a.md` 3절·5절·6절 행마다 확인한 값과 검색 명령·출력, `keep` 후보 목록, copy-review-83.json 의 G 묶음 행마다 고른 `before` 와 까닭이 있다. `git diff --name-only origin/epic/epic-20261104...HEAD` 가 `apps/web/**`(2절 제외 목록 밖)와 이 task 의 구현 문서 `.planning/epics/epic-20261104/impl/TASK-0a.md` 밖의 경로를 내지 않는다. |

## 5. 리스크·트레이드오프

- 리스크: 시그니처 변경의 호출자 수. graphify skip 사유는 worktree 에 `.planning/graphify-out/graph.json` 이 없어서다. 대신 `Grep` 으로 센 호출자 파일 수(모두 0 보다 크다): `assembleResultBody` 운영 1·시험 1·인수 1. `ResultBody` 운영 1·시험 1. `FoldedSectionList` 운영 1·시험 1·인수 1. `CheckoutOpenStepBlock` 운영 3·단위 시험 3·인수 2. `ShareBar` 운영 2. `sanitizeEventParams` 운영 2·시험 1·인수 3.
- 대응: 호출자가 5 를 넘는 `CheckoutOpenStepBlock`(8파일)은 새 칸이 선택이라 호출을 안 건드린다. 나머지는 batch 11·12 가 호출과 시험을 같은 PR 에서 맞춘다. 기존 `ResultBodyModel` literal(`ResultBody.test.tsx:23` `:125` `:152`·`assemble.test.ts:180`)은 새 필수 칸 5개를 같은 batch 에서 채운다.
- 리스크: 인수 시험 두 건이 옛 모양을 부른다. 대응: 판정 2 의 임시 호환과 batch 12 의 실제 실행. `page-order.test.ts` 는 새 입력 칸을 스텁이 읽지 않아 통과하고 모델을 통째로 견주지도 않는다.
- 리스크: 법·결제 영역이라 스텁이 문구를 바꾸면 안 된다. 대응: `getCheckoutLegalMessages` 는 첫 판(지금 문구)을 낸다. 새 문구 상수는 빈 문자열이라 어느 화면도 안 쓴다.
- 리스크: `scripts/qa/*.ts` 는 `tsconfig` include 와 lint 범위라 타입과 린트를 받는다. 대응: 외부 import 를 두지 않는다. Playwright 브라우저는 내려받지 않는다(`pnpm-workspace.yaml` 의 `onlyBuiltDependencies` 는 esbuild·sharp 뿐). `@axe-core/playwright` 는 `package.json` 제외 항목이라 더하지 않는다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | 이 batch 에 매핑된 V 없음(문구 자리 JSON 세 개). 배정 게이트 없음. JSON 파싱 점검은 Bash 가 거부돼 못 돌림(눈으로만 확인). 타입 검사는 batch 2 이후 getter 가 import 할 때 받는다 | skip: 공용 심볼 변경 없음(JSON 신규) | 안 돌림: 판정 로직 없음 | 테스트: 미작성. 사유는 값이 빈 문자열인 문구 자리뿐이고 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정)을 새로 쓰거나 고치지 않는다<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V3(분석 부분) 충족 · unit apps/web/lib/analytics/__tests__/events-epic-20261104.test.ts 9건 green. `result_section_open`+love → `{section:'love'}`, `result_section_view`+love → null, `match_share_click` method fax → null, `/invite/<id>` 아이디 지움 모두 단언. 게이트 `GATE_PARTIAL_RESULT=green`(이 시험과 기존 events.test.ts) | skip: 공용 심볼 중 시그니처 변경 없음(`sanitizeEventParams` 인자 그대로, `ANALYTICS_PARAM_VALUES` 멤버 3개 추가). graph.json 이 worktree 에 없어 호출 실패(`graph.json not found`). Grep 으로 센 참조 파일: events.ts·client.ts·TrackOnMount·TrackOnFirstView 와 인수 시험 4건. 키를 읽는 쪽은 `events.ts` 안뿐이라 호환 | revert-to-red: `sanitizeEventParams` 의 `eventValues?.[key] ?? allowedValues[key]` 를 `allowedValues[key]` 로 Edit 해 돌림. 판별자는 `result_section_open`+love 단언. 결과 red(1건 실패, `expected null to deeply equal { section: 'love' }`). 되돌린 뒤 green | 테스트: apps/web/lib/analytics/__tests__/events-epic-20261104.test.ts ← V3 — 케이스 9개 / 경계값 3·단위 변환 0·판정 순서 2·null 빈값 0·화면 동작 0(나머지 4는 ADR 상수 대조 3과 주소 가리기 1이라 다섯 종류 밖. V2·V3 가 상수 값을 원문과 대조하라고 요구해 둠)<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V 대응. 이벤트 전송 판정 시험이라 `쓰지 않는 것`에 닿지만 V3 가 `sanitizeEventParams` 세 단언을 직접 지목해 둠<br>주석 문체: 직역·의인화·자리 0건. 비고: `events.ts` 의 `role`·`state`·`method` 타입은 InviteRole·MatchShareState·MatchShareMethod 를 import 하지 않고 같은 리터럴로 풀어 적음(`invite-role.ts` 가 server-only 이고 `ShareBar` 의 새 타입은 이 plan 의 batch 10 몫) |
| 3 | V3(상자 부분) 충족 · unit apps/web/components/checkout/__tests__/boxed.test.ts 8건 green(jsdom). 참 3(`border rounded`·`bg-card`·`style="border:1px solid"`)·거짓 3(`border-0`·`bg-transparent`·class 없음) 단언. 게이트 `GATE_PARTIAL_RESULT=green` | skip: 신규 파일이라 기존 심볼 변경 없음(caller 0) | revert-to-red: `hasBoxClass` 의 테두리 분기를 `return true` 로 Edit(0 두께 검사 제거). 판별자는 `border-0` 거짓 단언. 결과 red(1건 실패, `expected true to be false`). 되돌린 뒤 green | 테스트: apps/web/components/checkout/__tests__/boxed.test.ts ← V3 — 케이스 8개 / 경계값 6·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0(나머지 2는 중첩 쌍 판정 시나리오라 다섯 종류에 직접 들지 않음. 화면 구조 판정으로 셈)<br>테스트 이름: 제목 8개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | 이 batch 에 단독 매핑된 V 없음(V2 export 존재는 batch 17 의 static). 배정 게이트 없음. 기존 시험 `apps/web/lib/__tests__/receipt.test.ts`·`apps/web/components/premium/__tests__/purchase-receipt.test.tsx` 통과(`GATE_PARTIAL_RESULT=green`, 영수증 출력 불변 확인). 타입 검사는 batch 7 끝 전체 게이트에서 받는다 | skip: 기존 export 시그니처 변경 없음. `lib/receipt.ts` 는 상수 둘 추가뿐이고 나머지는 신규 파일(caller 0). graph.json 이 worktree 에 없음 | 안 돌림: 판정 로직 없는 스텁과 상수(`legal-editions.ts` 의 스텁 함수는 첫 판·`'open-to-unlock'`·`false` 를 고정값으로 낸다) | 테스트: 미작성. 사유는 스텁과 빈 문자열 상수뿐이라 결함 종류 다섯을 새로 쓰거나 고치지 않는다. 상수 값 대조는 batch 17 의 export 검사와 이후 task 시험 몫<br>테스트 이름: 해당 없음(새 테스트 없음)<br>케이스 판단: 해당 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | 이 batch 에 단독 매핑된 V 없음(V2 export 존재는 batch 17). 배정 게이트 없음(plan 검증 칸은 typecheck 이고 batch 7 끝 전체 게이트에서 받는다) | skip: 신규 파일 셋이라 기존 심볼 변경 없음(caller 0). 옛 `luck-deep-checkout-href.ts` 는 건드리지 않음. graph.json 이 worktree 에 없음 | 안 돌림: 판정 로직 없는 스텁(빈 문자열·`guest` 고정) | 테스트: 미작성. 사유는 고정값 스텁뿐이라 결함 종류 다섯을 새로 쓰거나 고치지 않는다<br>테스트 이름: 해당 없음(새 테스트 없음)<br>케이스 판단: 해당 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | 이 batch 에 단독 매핑된 V 없음(V2 export 존재는 batch 17, 상수 값 원문 대조 시험은 plan 이 batch 6 에 파일을 잡지 않음). 배정 게이트 없음. 기존 골든 `apps/web/server/results/__tests__/selection-golden.test.ts` 통과(`GATE_PARTIAL_RESULT=green`). `PASTEL_TOKENS` 열 값·`INVESTMENT_ASSET_TERMS` 다섯은 `context/TASK-0a.md` 2절 원문과 글자 단위로 맞춰 적음 | skip: `selection-snapshot.ts` 는 export 두 개를 더하기만 하고 기존 심볼 시그니처 변경 없음. 나머지는 신규 파일(caller 0). graph.json 이 worktree 에 없음 | 안 돌림: 판정 로직 없는 스텁과 상수 | 테스트: 미작성. 사유는 기본값 스텁과 ADR 상수뿐이라 결함 종류 다섯을 새로 쓰거나 고치지 않는다<br>테스트 이름: 해당 없음(새 테스트 없음)<br>케이스 판단: 해당 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | 이 batch 에 단독 매핑된 V 없음(plan 검증 칸은 typecheck 이고 실행하면 종료 코드 1). V1 의 일부 증거로 batch 1~7 변경 위에서 전체 게이트 `GATE_VERIFY_RESULT=green checks=5`(install·test·typecheck·lint·build 모두 ok, sha=d8dd8c90 tree=8c148e3e). 이 값은 batch 8 이후가 안 들어간 중간 결과라 V1 충족은 batch 17 에서 다시 잰다. 스크립트를 직접 실행해 종료 코드 1 을 재지는 못함(Node·시험 러너 직접 호출 금지) | skip: 신규 파일 셋이라 기존 심볼 변경 없음(caller 0). graph.json 이 worktree 에 없음 | 안 돌림: 판정 로직 없는 껍데기 | 테스트: 미작성. 사유는 고정값 스텁과 종료 코드 1 껍데기뿐이라 결함 종류 다섯을 새로 쓰거나 고치지 않는다<br>테스트 이름: 해당 없음(새 테스트 없음)<br>케이스 판단: 해당 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | 이 batch 에 단독 매핑된 V 없음(V2 export 존재는 batch 17). plan 검증 칸 typecheck·lint 는 batch 1~8 변경 위 전체 게이트 `GATE_VERIFY_RESULT=green checks=5`(install·test·typecheck·lint·build 모두 ok, sha=b5313c41 tree=1e94f51d)로 받음. `CHECKOUT_BLOCK_ORDER` 일곱 값은 `context/TASK-0a.md` 2절 원문 순서 그대로 적음 | skip: 신규 파일 다섯이라 기존 심볼 변경 없음(caller 0). `PRIMARY_BUTTON_CLASS` 는 `components/ui.ts` 의 `buttonPrimary` 를 읽기만 함. graph.json 이 worktree 에 없음 | 안 돌림: 판정 로직 없는 스텁(빈 Fragment·`null`·JSON 읽기) | 테스트: 미작성. 사유는 고정값 스텁과 ADR 상수뿐이라 결함 종류 다섯을 새로 쓰거나 고치지 않는다<br>테스트 이름: 해당 없음(새 테스트 없음)<br>케이스 판단: 해당 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | 이 batch 에 단독 매핑된 V 없음(V2 export 존재는 batch 17). plan 검증 칸 typecheck·lint 는 batch 1~9 변경 위 전체 게이트 `GATE_VERIFY_RESULT=green checks=5`(install·test·typecheck·lint·build 모두 ok, sha=b5313c41 tree=a3c873fb)로 받음. `getInviteFormMessages` 의 `submit` 은 batch 1 사전 `invite` 에 키가 없어 `''` 로 둠(사전은 `formTitleGuest`·`formTitleOwner`·`loading` 뿐) | skip: 신규 파일 다섯이라 기존 심볼 변경 없음(caller 0). `InviteRole` 은 타입으로만 import. graph.json 이 worktree 에 없음 | 안 돌림: 판정 로직 없는 스텁(빈 Fragment·`''`·JSON 읽기) | 테스트: 미작성. 사유는 고정값 스텁뿐이라 결함 종류 다섯을 새로 쓰거나 고치지 않는다<br>테스트 이름: 해당 없음(새 테스트 없음)<br>케이스 판단: 해당 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 10 | 이 batch 에 단독 매핑된 V 없음(V2 export 존재는 batch 17). 기존 시험 `checkout-block-slots.test.tsx`·`checkout-pay-flow.test.tsx`·`checkout-pay-flow-tracking.test.tsx` 통과(`GATE_PARTIAL_RESULT=green files=3`, 고지 블록 마크업 불변 확인). ShareBar 단위 시험은 없음. batch 1~10 변경 위 전체 게이트 `GATE_VERIFY_RESULT=green checks=5`(sha=b5313c41 tree=36702271) | graphify 호출함: `get_neighbors(CheckoutOpenStepBlock)` 가 `graph.json not found` 로 실패해 Grep 으로 셈. `CheckoutOpenStepBlock` 호출 파일 운영 2(`CheckoutForm.tsx`·`CheckoutPayFlow.tsx`)·단위 시험 1·인수 2. 새 칸 둘은 선택이라 호출 수정 없음. `ShareBar` 는 그대로이고 운영 호출 2(`result/[id]/page.tsx`·`match/[id]/page.tsx`). 같은 파일에 더한 `MatchShareBox`·`matchShareUrl`·타입 3은 신규(caller 0) | 안 돌림: 판정 로직 없는 스텁과 쓰지 않는 선택 칸 | 테스트: 미작성. 사유는 고정값 스텁과 렌더에 안 쓰는 선택 칸뿐이라 결함 종류 다섯을 새로 쓰거나 고치지 않는다. 마크업이 그대로인지는 기존 시험 셋이 본다<br>테스트 이름: 해당 없음(새 테스트 없음)<br>케이스 판단: 해당 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 11 | 이 batch 에 단독 매핑된 V 없음(V2 export 존재는 batch 17, V4 인수 시험은 batch 17). plan 검증 칸의 `assemble.test.ts`·기존 `result-page-element.test.ts` 통과(`GATE_PARTIAL_RESULT=green checks=1 files=2`, sha=3a1bad78). 기대값은 그대로이고 입력에 새 필수 칸 일곱(`EPIC_INPUT`)과 모델 literal 에 새 칸 다섯만 채움. 운영 `page.tsx` 는 `assembleResultBody` 입력 일곱 칸만 더해 렌더 출력 불변. `groupMessages` 는 A5 의 `locale` 대신 `reportLocale` 을 넘김(`getResultSectionGroupMessages` 가 `AppLocale` 만 받고 `locale` 은 9개 로캘 타입. 사전에 없는 로캘은 어차피 ko 로 읽혀 값이 같다). ResultBody.test.tsx 의 모델 literal 은 batch 12 가 채우므로 타입 검사는 batch 12 끝 전체 게이트에서 받는다 | graphify 호출함: `get_neighbors(assembleResultBody)` 가 worktree 와 `.planning` 모두 `graph.json not found`. Grep 으로 센 `assembleResultBody`·`ResultBodyModel` 참조 파일: 운영 2(`page.tsx`·`ResultBody.tsx`)·단위 시험 2(`assemble.test.ts`·`ResultBody.test.tsx`)·인수 1(`page-order.test.ts`, 새 칸을 안 넘기지만 스텁이 새 칸을 안 읽어 런타임 영향 없음). 호출자 5 이하. 새 export `PaidSlotContent`·`RESULT_BODY_CHILD_ORDER`·`resultTitle`·`typePagePath` 는 caller 0 | 안 돌림: 판정 로직 없는 스텁(새 모델 칸은 고정 기본값, 새 입력은 읽지 않음) | 테스트: 미작성. 사유는 고정값 스텁과 읽지 않는 입력 칸뿐이라 결함 종류 다섯을 새로 쓰거나 고치지 않는다. 기존 시험은 ADR 2.9 대로 새 칸만 채움(통째 비교 시험이 없어 `toMatchObject` 전환 없음)<br>테스트 이름: 해당 없음(새 테스트 없음, 기존 제목 그대로)<br>케이스 판단: 해당 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 12 | 이 batch 에 단독 매핑된 V 없음(V1·V4 는 batch 17). plan 검증 칸: `ResultBody.test.tsx`·`FoldedSectionList.test.tsx` 와 인수 `test/acceptance/result-expectation-gap/folded-sections.test.tsx`·`integration_test/acceptance/result-expectation-gap/page-order.test.ts` 통과(`GATE_PARTIAL_RESULT=green checks=1 files=4`, sha=3a1bad78). 인수 두 건은 고치지 않았고 판정 2 의 임시 호환(타입은 `groups` 만, 런타임은 옛 `sections` 도 읽음)으로 통과. batch 1~12 변경 위 전체 게이트 `GATE_VERIFY_RESULT=green checks=5`(install·test·typecheck·lint·build 모두 ok, sha=3a1bad78 tree=54bbd19b). 운영 `page.tsx` 는 `ResultBody` 에 새 props 네 개를 `null` 로만 넘겨 렌더 출력 불변. `FoldedSectionList` 는 이벤트를 보내지 않고 `initiallyOpen` 도 아직 읽지 않음(처음엔 모두 접힘 그대로). `ResultBody` 가 만드는 한 묶음의 `id` 는 `'self'`·`heading` 은 `''` 로 둠(목록이 묶음 제목을 안 그려 화면과 무관) | graphify 호출함: `get_neighbors(FoldedSectionList)` 가 `.planning` 아래 `graph.json not found`. Grep 으로 센 호출: `ResultBody` 운영 1(`page.tsx`)·단위 시험 1. `FoldedSectionList` 운영 1(`ResultBody.tsx`)·단위 시험 1·인수 1(`folded-sections.test.tsx`, 옛 `sections` 로 부르고 임시 호환이 받음). `FoldedSectionProps` 는 `ResultBody.tsx` 와 단위 시험만 씀. 호출자 5 이하 | revert-to-red: 임시 호환 분기를 `(legacySections && false) \|\| props.groups.flatMap(...)` 로 Edit 해 옛 칸을 못 읽게 함. 판별자는 인수 `folded-sections.test.tsx`. 결과 red(2건 실패, `Cannot read properties of undefined (reading 'flatMap')`). 되돌린 뒤 4파일 다시 green | 테스트: 미작성. 사유는 렌더에 안 쓰는 필수 props 와 묶음을 펴서 같은 목록을 그리는 시그니처 변경뿐이라 결함 종류 다섯을 새로 쓰거나 고치지 않는다. 임시 호환이 옛 호출을 살리는지는 위 revert-to-red 로 인수 시험이 본다<br>테스트 이름: 해당 없음(새 테스트 없음, 기존 제목 그대로)<br>케이스 판단: 해당 없음. 기존 단위 시험 두 파일은 새 필수 칸만 채움(`ResultBody.test.tsx` 모델 literal 새 칸 다섯과 새 props 네 개 `null`, `FoldedSectionList.test.tsx` 는 `sections=` 를 한 묶음의 `groups=` 로). 기대값 불변<br>주석 문체: 직역·의인화·자리 0건 |
| 13 | V3(문구 검토 부분) 충족 · unit apps/web/test-support/__tests__/epic-20261104-copy-review.test.ts 5건 green(`GATE_PARTIAL_RESULT=green checks=1 files=1`, sha=d1b40671). 83행·id 유일·before 비지 않음·screen 허용 목록·locale ko 단언. `loadCopyReview83()` 단언은 batch 14 몫이라 JSON 을 직접 import 함. 83행 `before` 를 Source 파일(`i18n/ko/ui.json`·`packages/narrate/src/locales/ko/*.json`·`fortune-calendar/{messages,group-messages}.ts`·`home/messages.ts`·`start-intent/messages.ts`·`i18n/{result-reaction,result-layout}.json`·`i18n/ko/{systems,faq}.json`·각 `page.tsx`)에서 Grep 으로 하나씩 열어 글자 그대로의 부분 문자열인지 확인. 글자가 다른 행 0건. 줄 번호만 다른 곳은 H3(`result/[id]/page.tsx` 456 → 466)이라 N절 3 표를 고침 | skip: 신규 JSON·신규 시험이라 기존 심볼 변경 없음(caller 0) | revert-to-red: A1 행의 `before` 를 `""` 로 Edit 해 돌림. 판별자는 `before` 비지 않음 단언. 결과 red(1건 실패, `expected [ { id: 'A1', ... } ] to deeply equal []`, `GATE_PARTIAL_RESULT=red`). 되돌린 뒤 green | 테스트: apps/web/test-support/__tests__/epic-20261104-copy-review.test.ts ← V3 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0(나머지 4는 83행·id 유일·screen 허용 목록·locale 같이 데이터 모양 검사라 다섯 종류 밖. V3 가 `loadCopyReview83()` 의 83행·id 서로 다름·before 비지 않음을 지목하고 screen·locale 은 함수 모양 검사 요구)<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V3 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 14 | V3(구매 시드·문구 검토 부분) 충족 · widget apps/web/test-support/__tests__/epic-20261104-fixtures.test.ts 5건, unit apps/web/test-support/__tests__/epic-20261104-copy-review.test.ts 5건 green(`GATE_PARTIAL_RESULT=green checks=1 files=2`, sha=999b045a). 구매 시드는 `readConsentCheckedAtForTest` 로 되읽어 체크 시각이 같고 `columns` 에 `consented_at` 이 있다. `loadCopyReview83()` 는 batch 13 시험의 행 출처를 JSON 직접 import 에서 이 함수로 바꿔 83행·id 유일·before 비지 않음을 함수 반환값에 단언. 대역 DB 는 A6 의 `sqliteD1()` 대신 그것을 감싼 기존 `numberedD1()`(`lib/__tests__/numberedD1.ts`)다. 로컬 Node 22.19 에서 구매 저장소의 `?1` 자리표시가 `column index out of range` 로 실패해서다(첫 실행 red 로 확인). `ScreenId` 는 2-1 표의 `screens.ts` 대신 `fixtures.ts` 에 둠(`loadCopyReview83` 반환형이 쓰고 `screens.ts` 는 batch 16 몫이라 batch 14 커밋의 타입 검사가 깨지지 않게). 타입 검사·린트는 batch 16 끝 전체 게이트에서 받는다 | skip: 신규 파일이라 기존 심볼 변경 없음(caller 0). copy-review 시험은 import 한 줄만 바꿈 | revert-to-red 2회. (1) `seedPurchaseForTest` 의 `consentedAt` 을 `undefined` 로 Edit. 판별자는 「동의 체크 시각을 넣어 구매를 시드하면 되읽은 체크 시각이 그 시각이다」. 결과 red(1건, `expected null to deeply equal 2026-11-01T03:04:05.000Z`). (2) `loadCopyReview83` 에 `.slice(1)` 을 Edit. 판별자는 83행 단언. 결과 red(1건, `to have a length of 83 but got 82`). 둘 다 되돌린 뒤 green | 테스트: apps/web/test-support/__tests__/epic-20261104-fixtures.test.ts ← V3 — 케이스 5개 / 경계값 0·단위 변환 1·판정 순서 0·null 빈값 3·화면 동작 0(나머지 1은 초대 시드 양성 대조. 단위 변환은 ISO 문자열↔Date 되읽기, null 빈값은 체크 시각 없음·열람 시각 전달·없는 결과)<br>테스트: apps/web/test-support/__tests__/epic-20261104-copy-review.test.ts ← V3 — 기존 5개 그대로, 행 출처만 `loadCopyReview83()`<br>테스트 이름: 새 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개. 「없는 결과로 초대 시드 실패」 는 부정 단언이라 「저장된 결과로 시드하면 아이디가 그 결과 아이디」 를 양성 짝으로 둠. 대체한 모듈은 server-only·next/headers·`@/lib/db` 셋이지만 앞 둘은 import 만 막는 환경 대역이고 판정 협력자는 `@/lib/db` 하나<br>주석 문체: fixtures.ts:3 「대역 값을 꽂는다」 → 「대역 값으로 모듈을 바꾼다」. 그 밖 0건 |
| 15 | V3(초대 폼 부분) 충족 · widget apps/web/test-support/__tests__/epic-20261104-forms.test.ts 2건 green(`GATE_PARTIAL_RESULT=green checks=1 files=2`, fixtures 시험과 함께, sha=999b045a). `seedInviteForTest` 로 만든 초대에 `submitInviteFormForTest({ store: 'ok' })` 는 `outcome.ok` true·`created` 1, `'fail'` 은 `created` 0·`{ slot:'form', kind:'store', messageKey:'' }` 단언. 운영 초대 페이지를 그려 첫 form 에 값을 넣고 그 FormData 로 운영 `submitMatch` 를 부른다. `created` 는 `saveMatch` 호출을 세지 않고 대역 DB 의 `matches` 행 수 차이로 잰다(같은 값이고 spy 가 필요 없다). 렌더는 jsdom 시험 환경이 아니라 `createRequire` 로 부른 jsdom 창에서 한다. jsdom 환경에서는 `sqliteD1.ts:25` 의 `fileURLToPath(new URL(...))` 가 `The URL must be of scheme file` 로 깨져서다(첫 실행 red 로 확인). `FORM_FIELD_BASELINE_PATH` 는 2-1 표에 없어 `CHECKOUT_REQUEST_BASELINE_PATH` 와 같은 폴더의 `form-fields.json` 으로 정함(파일은 기준값을 뽑는 task 몫). 생년월일 폼 제출은 V 가 지목하지 않아 시험을 두지 않음. 타입 검사·린트는 batch 16 끝 전체 게이트에서 받는다 | skip: 신규 파일이라 기존 심볼 변경 없음(caller 0). `birthPageElement` 와 같은 이름의 export 가 `components/start-intent/birth-flow.ts` 에도 있으나 다른 파일의 다른 시그니처이고 그 파일은 건드리지 않음 | revert-to-red: `submitForm` 의 fail 대역 조건을 `input.store === "fail" && false` 로 Edit. 판별자는 「저장소 쓰기가 실패하는 초대 폼을 제출하면 궁합이 생기지 않는다」. 결과 red(1건, `expected 1 to be +0`). 되돌린 뒤 green | 테스트: apps/web/test-support/__tests__/epic-20261104-forms.test.ts ← V3 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2(제출 뒤 생성 수와 성공·실패 결과)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V3 대응. 실패 쪽 생성 0 은 부정 단언이라 정상 쪽 생성 1 을 양성 짝으로 둠. 대체한 모듈은 server-only·next/headers·next/navigation·`@/lib/db` 넷이고 fail 대역은 도우미 안의 `@/lib/store` spy 다. 앞 셋은 페이지 import·렌더 환경 대역이고 판정 협력자는 저장소 대역과 fail spy 둘<br>주석 문체: 직역·의인화·자리 0건 |
| 16 | V3(결제 제출 부분) 충족 · widget apps/web/test-support/__tests__/epic-20261104-checkout.test.ts 2건 green(`GATE_PARTIAL_RESULT=green checks=1 files=1`). `submitCheckoutForTest` 가 동의 칸을 채우면 결제창 요청 1건·`'opened'`, 비우면 0건·`'consent_required'` 단언. 진입점 `epic-20261104.ts` 를 거쳐 import 해 다섯 모듈 재수출도 함께 탄다. `gatewayRequests` 는 2-1 대로 unlockReport 가 돌려준 결제창 요청 값(0 또는 1건)이다. 결제 확인 판정은 대역 DB 위 실제 `isUnlocked` 가 하고 `paymentAdapter` 만 spy 로 바꿈. `match.ts`·`screens.ts`·`checkoutPageElement`·`observeGuideEntryForTest` 는 스텁(빈 Fragment·`''`·0), `ScreenId` 는 batch 14 대로 `fixtures.ts` 에서 import. batch 1~16 변경 위 전체 게이트 1회차 `GATE_VERIFY_RESULT=red`(test 만 실패, 2파일 7건. 보인 실패는 `offer-area-pages.test.tsx` 의 `SyntaxError: Unexpected end of JSON input` 으로 AGENTS.md 가 적은 파일 저장소 간헐 실패 모양. 두 번째 파일 이름은 출력이 잘려 못 봄). 그 파일 단독 재실행 green, 같은 tree 로 전체 게이트 2회차 `GATE_VERIFY_RESULT=green checks=5`(install·test·typecheck·lint·build 모두 ok, sha=999b045a tree=af7799a8). 새 시험 셋은 결과·구매를 대역 DB 에만 써 `.data/store.json` 을 건드리지 않는다 | skip: 신규 파일이라 기존 심볼 변경 없음(caller 0) | revert-to-red: `submitCheckoutForTest` 의 동의 칸 빼기를 `if (!input.consentChecked && false)` 로 Edit. 판별자는 「동의 칸을 비워 결제를 제출하면 결제창 요청이 나가지 않고 동의 요청이 보인다」. 결과 red(1건, `expected [ { storeId: 'store-test', …(8) } ] to have a length of +0 but got 1`). 되돌린 뒤 green | 테스트: apps/web/test-support/__tests__/epic-20261104-checkout.test.ts ← V3 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 1(동의 없음이 결제 준비보다 먼저 거절되는 순서, 동의 있음의 결제창 열림)<br>테스트: 스텁 모듈 match.ts·screens.ts 와 두 스텁 함수는 미작성. 사유는 고정값 스텁이라 결함 종류 다섯을 새로 쓰거나 고치지 않는다<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V3 대응. 요청 0건 부정 단언은 요청 1건 양성 짝을 둠. 대체한 모듈은 server-only·next/headers·next/cache·`@/lib/db` 넷이고 결제 대행은 도우미 안의 `paymentAdapter` spy 다. 앞 셋은 import 환경 대역이고 판정 협력자는 저장소 대역과 결제 대행 spy 둘<br>주석 문체: 직역·의인화·자리 0건 |
| 17 | V1 충족 · static `gate_verify.sh --base origin/epic/epic-20261104` 전체 `GATE_VERIFY_RESULT=green checks=5`(install·test·typecheck·lint·build 모두 ok). V2 충족 · static apps/web/test-support/__tests__/adr-0029-exports.test.ts 49건 green(`GATE_PARTIAL_RESULT=green checks=1 files=1`). 파일 37개의 export 이름 133개가 `export (type\|interface\|const\|function\|async function) <이름>` 줄을 가졌고 빠진 이름 0개다. 원문 2절 끝 i18n 키 18개는 세 JSON 의 ko·en 모두에 있다. 상수 값은 `RESULT_SECTION_GROUP_ORDER`·`RESULT_BODY_CHILD_ORDER`·`CHECKOUT_BLOCK_ORDER`·`PASTEL_TOKENS`·`INVESTMENT_ASSET_TERMS`·`FIRST_VIEW_SIZES`·`SITE_THEMES`·`HAEYO_EDITION_LIVE_AT`·`CHECKOUT_LEGAL_EDITIONS`(id 순서·liveAt 오름차순·첫 판 messages 가 `OPEN_STEP_CHECKOUT_MESSAGES_KO`)·`COPY_REVIEW_83_PATH` 를 원문과 `toEqual`·`toBe` 로 견줌. `CHECKOUT_REQUEST_BASELINE_PATH`·`FORM_FIELD_BASELINE_PATH` 는 두 모듈이 파일 import 가 무거워 소스 글자 대조로 둠. V5 일부 충족 · `git diff --name-only origin/epic/epic-20261104...HEAD` 가 `apps/web/**` 와 이 구현 문서 밖의 경로를 내지 않음(PR 본문 대응표는 오케스트레이터 몫). V4 미실행 — 인수 시험 경로(`test/acceptance`·`integration_test/acceptance`)는 `gate_verify.sh` 가 돌리지 않고 시험 러너 직접 호출은 금지라 이 batch 에서 못 돌림. base 와 이 branch 의 통과 표는 오케스트레이터가 따로 잰다 | skip: 신규 시험 파일 하나뿐이라 기존 심볼 변경 없음(caller 0). graph.json 이 worktree 에 없음 | revert-to-red: ResultBody.tsx 줄 이름 목록에 없는 이름 `NOT_A_REAL_EXPORT` 를 Edit 로 더해 돌림. 판별자는 「표의 이름마다 export 줄이 있다」. 결과 red(1건 실패 `expected [ 'NOT_A_REAL_EXPORT' ] to deeply equal []`, 48건 통과, `GATE_PARTIAL_RESULT=red`). 지운 뒤 green | 테스트: apps/web/test-support/__tests__/adr-0029-exports.test.ts ← V2 — 케이스 49개(파일별 37·문구 키 파일별 3·이름 겹침 1·상수 값 8) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0(전부 이름 존재와 상수 값 대조라 다섯 종류 밖. V2 가 이름 표와 상수 값 대조를 직접 요구해 둠)<br>테스트 이름: 제목 11개 대조(`it.each` 제목은 파일 경로를 채우는 틀 2개), 걸린 것 없음<br>케이스 판단: 시나리오 49개 = 케이스 49개 모두 V2 대응. 이름 표가 비어 통과하는 구멍은 「이름이 서로 겹치지 않는다」 시험 안의 `length > 0` 단언이 막음. 대체한 협력자는 `server-only` import 대역 하나<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

### 1. 6절 확인 목록 대응 (context/TASK-0a.md 3절·5절·6절)

명령은 이 worktree 에서 `Read` 와 단일 파일·좁은 폴더 `Grep` 이다. [어긋남] 은 ADR·task 글과 어긋난 사실이다.

| # | 확인 항목 | 본 값 / 출력 요지 |
|---|---|---|
| 1 | [어긋남] 결제 전용 화면 `result/[id]/checkout` | `app/[locale]/result/[id]/checkout/page.tsx` 는 `PeriodCheckoutSection`(`components/fortune-calendar/`)과 `canShowPeriodCheckout({product:'year-deep'})` 로 year-deep 전용이다. luck-deep 폼은 결과 페이지 안 `Paywall`→`premium/CheckoutForm.tsx`·`SaleCheckoutForm.tsx` 라 같은 폼이 아니다 |
| 2 | [어긋남] match-deep 결제 화면 | 없다. `match/[id]/checkout/page.tsx` 는 week-deep 전용이다. `offer-href.ts` 20-21줄 주석 「luck-deep·match-deep 은 따로 된 결제 화면 없이 … #paywall … /checkout 은 올해·이번 주 상세 전용」 |
| 3 | 구매자 칸·진행/실패 표시 | 구매자 칸 `premium/{PayerField,useSaleBuyerFields}.tsx`(`CheckoutForm.tsx:240-274`). 진행/실패는 `CheckoutPayFlow.tsx:158-170`(`afterPayButton` 안 `role="alert"`). `CheckoutOpenStepBlock` 의 `children`=구매자 칸 `afterPayButton`=표시 |
| 4 | 구획 id→키 | 구획 id 는 `result-reading.ts:189-204` 열 개와 페이지가 끼우는 `year_fortune`·`group_area`·`kept_deep`(`page.tsx:333-337`). 대응: personality_features(=`PERSONALITY_SECTION_ID`)→personality / domain_c→love / domain_d→work / domain_b→money / year_fortune→this_year / life_flow→life_flow / luck_flow→decade / domain_e→luck_flow / cautions→caution / lucky_items→luck_items / cross_compare→method. 표에 없는 `group_area`·`kept_deep` 은 키 끝에 더하고 `more` 로 묶는다(brief 5.10). 묶음: self=personality·love·work·money / timing=this_year·life_flow·decade·luck_flow·caution / more=나머지 |
| 5 | 머리 제목·닉네임 | h1 은 `ui.result.title`=「생년월일로 본 나의 운세」(`ui.json:133` `page.tsx:457`). 닉네임은 `getReading(id).nickname` |
| 6 | [어긋남] 유형 키→slug | 대응표 없음. `toSlug(typeBlock.name)`(`lib/typeSlug.ts`). 해설 페이지가 `fromSlug` 로 이름을 되읽는다(`type/[slug]/page.tsx:60`) |
| 7 | `salesOffSlot` | 판매 닫힘(못 산 결과)은 자리 없음→`'omit'`. EU·영국 판매 불가는 자리와 안내→`'notice'`(`page.tsx:220-224`) |
| 8 | 그룹·궁합 초대 자리 | 그룹: 접힘 구획 `group_area`(그룹 카드로 들어오면 접힘 밖 `groupStartBlock`. `page.tsx:163-176`). 궁합 초대 `matchInviteBlock` 은 `ShareBar` 뒤(`page.tsx:476-484`) |
| 9 | [어긋남] 초대 기록의 결과 아이디 칸 | 초대 기록 자체가 없다. 초대 주소는 `/invite/{결과 아이디}`(`InviteLink.tsx:20` `invite/[id]/page.tsx:35` `getReading(id)` `createMatchForTest` 의 `inviteId: inviter.resultId`). 상류 확인 요청 2 는 열지 않는다 |
| 10 | 초대 제출 처리기 | `createMatch`(`actions.ts:261`)가 `redirect(submitted.path)`. 이동 없는 로직은 `lib/birth-submit.ts` 의 `submitMatch`(생년월일은 `submitReading`) |
| 11 | [어긋남] ShareBar 버튼·Key | 「공유」(`share.share`)·「링크 복사」(`share.copy`)·「복사했어요」. Key 없음. 카카오 호출 없음(`Grep "[Kk]akao" apps/web` → 무관한 `server/metrics/weekly-views.ts` 한 곳). 대역 자리는 `navigator.share`·`navigator.clipboard.writeText` |
| 12 | 생년월일·초대 폼 | 둘 다 `components/BirthForm.tsx` 하나. `data-ux-key` 는 `uxKeys` prop(`uxKeyGL("01","birth_form")`·`uxKeyGL("03","partner_form")`). 칸 name: `locale`·`inviterId`(초대만)·`nickname`·`gender`·`calendar`·`leapMonth`·`date`·`unknownTime`·`time`·`placeCountry/City/Name/Lat/Lon/Tz`. 생년월일 폼만 시작 표시 숨은 칸 |
| 13 | 영수증 컴포넌트 | `premium/PurchaseReceipt.tsx` 가 결과 페이지 유료 안내 자리 안(`page.tsx:394`)에 그려진다. 칸 값은 `lib/receipt.ts:86-87` |
| 14 | 유형 그림 | `public/types/<영문 이름>.{webp,jpg}` 32쌍(SVG 없음). `components/TypeArt.tsx`·`lib/typeArt.ts`·`scripts/import-type-art.mjs` |
| 15 | `SITE_THEMES`·`liveAt` | `['dark']`(판정 1). open-to-unlock `liveAt` 은 Source 에 없다(미결 3. `Grep "DEPLOY\|deployedAt\|LIVE_AT" apps/web` → 운영 스크립트 인자뿐) |
| 16 | 깨지는 다른 에픽 시험·smoke | 이 task 는 문구를 안 바꿔서 없다(TASK-4 목록은 context/TASK-4.md 3절) |
| 17 | `notice-style.ts` | `components/open-step/notice-style.ts`(`NOTICE_BOX_CLASS`). 쓰는 곳: `UnconfirmedPaymentNotice` `GroupConfirmDialog` `PreOpenBlock` `PaidNotice` `PeriodCheckoutBlock` `JoinForm` `NoGroupNotice` `OpenStepReport` `CheckoutOpenStepBlock`. `notice-contrast.test.ts`·`checkout-wiring.test.tsx` 가 클래스 토큰을 읽는다 |
| 18 | 통째 비교 시험 | 비인수: `assemble.test.ts:62`(`sections[0]` 만 toEqual)·`:180` literal, `ResultBody.test.tsx:23` `:125` `:152` literal. 인수: `folded-sections.test.tsx`(`sections=`)·`page-order.test.ts`(옛 입력). 모델 통째 `toEqual` 은 없다 |
| 19 | 타입 검사·Playwright·workflow | `apps/web/tsconfig.json` include `**/*.ts(x)`. 루트 `test/acceptance`·`integration_test/acceptance` 는 밖이라 인수 시험 호출은 런타임만 본다. 브라우저는 안 내려받는다(5절). `ci.yml` 에 CIC-0001·0002 가 이미 있어 바꾸지 않는다 |
| 20 | 목차·고지·열어보기·지우기 Key | `uxKey('01','toc')`·`('01','anyone_opens_notice')`·`('01','open_button')`=`ux.open_to_unlock.01.*`(`open-step/ux-key.ts`). 「이 결과 지우기」(`DeleteReading.tsx`)는 `data-ux-key` 가 없어 레지스트리 추가를 디자이너에게 청한다 |
| 21 | gtag 차단 판 | `gtag-probe.ts` 의 `installGtagProbe({consent,measurementId,callbackDelayMs,blockCookieWrites})`. `callbackDelayMs:null` 은 `event_callback` 을 안 부르고 `blockCookieWrites:true` 는 쿠키 쓰기를 버린다. 요청 실패·throw 판 옵션은 없다 |
| 22 | 홈 카드·전역 CSS·처리방침 진입점 | `components/home/{HomeCardLink,HomeDashboard}.tsx`·`app/globals.css`(`@theme` 7줄)·`components/reactions/privacy-page-element.ts` |

### 2. keep 후보 (`LEGAL_NOTICE_PAIRS_KO`. 두 판 글에 글자 그대로 있는 것만)

지금 판은 `i18n/open-step-checkout.json` ko `openStepCheckout` 이며 두 상품 공용이다(match-deep 만 따로 둔 문장이 Source 에 없다). 새 판은 brief 5.4 「보이는 문구」. match-deep 새 판의 「결과」 자리 낱말 값은 brief 에 없어 TASK-1 이 정한다.

- restriction: `열어보기를 누른 뒤에는` / `단순 변심으로는 환불할 수`
- consentLabel: `열어보기를 누르면 리포트 제공이 시작` / `그 뒤에는 단순 변심으로는 청약철회(환불)를 할 수 없다는 데 동의`
- withdrawalNotice: `결제가 확인된 날의 다음 날을 1일로 세어 7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지 문의하시면 결제 금액 전액을 환불해 드` / `열어보기를 누른 뒤에는 단순 변심으로는 환불할 수`
- deliveryMethod: `결제가 확인되면` / `리포트 목차와 열어보기 버튼이 보` / `열어보기를 눌러야 리포트 본문이 열리` / `그때 리포트 제공이 시작`(「이 화면에」→「결과 화면에」 는 일부러 바꾼 낱말이라 뺀다)
- anyoneOpensNotice: `결제가 확인되면 이 결과 링크를 가진 사람은 누구나 어느 브라우저에서나 열어보기를 누를 수` / `누가 열든 그때부터 단순 변심으로는 환불할 수`

### 3. copy-review-83.json 생성 계획

필드 `{id, screen, locale:'ko', route?, before}`. `before` 는 Source 문장의 글자 그대로의 부분 문자열이다(`<b>` 안은 태그 밖에서 뽑았다). 화면 코드: H=`/`(home) B=`/birth` T=유형·체계 해설(`type`). 나머지는 픽스처 화면이라 route 를 생략하고 H·B 와 표에 적힌 route 만 JSON 에 넣는다. **X**=렌더 안 됨(확정) **?**=조건부(그 상태 픽스처에서만 보이며 TASK-4 의 첫 `screenTextForTest` 실행에서 확정). 표시 없는 행은 기본 렌더에서 보인다. nr/* 문장은 픽스처 결과가 뽑을 때만 보여 모두 ? 다. [줄다름]는 copy.md 와 줄 번호가 다른 곳(domains.json 은 copy.md 가 46·31·42·111·89·125 로 적음. H3 은 423)이다.

| id | 화면 | before | Source |
|---|---|---|---|
| A1 | B | 네 가지 전통 체계로 한 번에 계산합니다 | ui:58 |
| A2 | B | 만 넣어도 결과가 나옵니다 | ui:60 |
| A3 | B | 해외 서버에 3년 동안 보관합니다 | ui:64 |
| A4 | B | 결과 화면에 표시됩니다 | ui:71 placeholder |
| A5 | B | 남녀가 반대 방향으로 셉니다 | ui:76 |
| A6 | B | 풀이가 그만큼 덜 자세해집니다 | ui:88 |
| A7 X | B | 숫자 여덟 자리로 정확히 입력해 주세요 | ui:372 오류 상태 |
| A8 | home H | 재미로 보는 콘텐츠입니다 | ui:15 |
| A9 | home `/__404__` | 3년이 지나면 지워집니다 | ui:406 |
| A10 | home H | 연인 궁합도 봅니다 | ui:46 |
| A11 | invite | 궁합을 봅니다 | ui:205 |
| A12 | invite | 결과에 적어 둡니다 | ui:212 |
| A13 | invite | 초대를 받으셨다면 | ui:214 |
| A14 | invite | 이 링크를 받은 사람이 생일을 넣으면 | ui:220 |
| A15 ? | result | 무료로 이미 보신 것 | ui:250 결제 구획이 있을 때 |
| A16 ? | checkout | 아직 결제 수단이 연결되지 않았습니다 | ui:390 개발용 결제 |
| A17 ? | result | 맞다 | result-reaction.json:4 만든 브라우저 |
| A18 X | result | 함께 봤습니다 | ui:363 공유 이미지 |
| A19 ? | home `/legal/terms` | 마치지 않았습니다 | ui:317 |
| A20 ? | checkout | 환불해 드립니다 | fc:172 기간 상품 결제 |
| A21 X | home H | 회원가입 없이 무료로 확인하세요 | ui:21 메타 |
| A22 X | result | 여기서는 지울 수 없습니다 | ui:381 오류 |
| B1 ? | result | 돈이 천천히 모이지만 한번 들어오면 잘 안 나가요. | nr/domains.json:44 [줄다름] |
| B2 ? | result | 돈은 묶어 두기보다 굴려야 커져요. | domains.json:32 [줄다름] |
| B3 ? | result | 대개 꼭대기에서 사요 | domains.json:49 [줄다름] |
| B4 ? | result | 일찍부터 기회가 찾아와요. | domains.json:122 [줄다름] |
| B5 ? | result | 하는 일을 넓힐수록 잘 풀리는 사람이에요. | domains.json:84 [줄다름] |
| B6 ? | result | 쌓아 둔 게 한꺼번에 결과로 나오는 때가 와요. | domains.json:115 [줄다름] |
| B7 ? | result | 성실한 사람이 인정받는 때예요. | fortune.json:37 |
| B8 ? | result | 버티면서 단단해지는 때예요. | fortune.json:61 |
| B9 ? | result | 눈에 띄는 일 없이 하던 대로 지나가요. | fortune.json:86 |
| B10 ? | match | 그다음부터는 둘 사이가 쉽게 흔들리지 않아요 | match.json:138 열린 궁합 |
| B11 ? | result | 있으면 티가 나고 없으면 더 티가 나는 사람이에요. | axes.json:5 |
| B12 X | result | 상황에 따라 정반대로 나오는 면이에요. | ui:137 쓰는 곳 없는 죽은 문구 |
| C1 | home H | 생년월일 하나로 네 가지 운세를 겹쳐 봐요 | home/messages.ts:16 |
| C2 | home H | 네 가지 풀이를 겹쳐 내 운세를 봐요 | messages.ts:20 |
| C3 | home H | 왜 네 가지로 보나요 | ui:38 |
| C4 | home H | 근거를 보여 줄 수 있는 것만 골랐어요 | ui:44 |
| C5 | home H | 어디서 부딪히는지까지 1,000원에 볼 수 있어요 | ui:48 |
| C6 | result | 한 가지로만 볼 때보다 한쪽으로 치우친 풀이가 줄어요 | ui:139 |
| C7 X | home H | 방식마다 풀이가 다르면 다르다고 알려 드립니다 | ui:6 메타 |
| C8 | T `/type/구름을-딛는-매` | 유형의 큰 틀이에요 | ui:354 |
| D1 | home H | 어떤 체계를 쓰나요 | ui:43 |
| D2 | B | 전통 체계로 | ui:58 |
| D3 | B | 사주의 시주와 서양 점성술의 상승궁까지 봅니다 | ui:61 |
| D4 ? | home H | 한 번에 계산해서 겹쳐 봐요 | ui:26 |
| D5 ? | group | 축별 점수 | fc:19 |
| D6 ? | checkout | 세운과 개인년 | fc:204 |
| D7 | invite | 교차 궁합 | ui:202 |
| D8 | T `/system/saju` | 열아홉 가지 판단 항목에 모두 참여해요 | systems.json:39 |
| D9 ? | result | 태국식으로 본 띠 · 불기 | ui:171 |
| E1 ? | result | 출생 시각을 넣지 않아 | result-layout.json:6 시각 없는 결과 |
| E2 | result | 생년월일로 본 나의 운세 | ui:133 |
| E3 ? | result | 출생지 | ui:140 |
| E4 ? | match | 이번 주 상세 | fc:86 단계 열림 |
| E5 ? | result | 지난해 올해 상세 | fc:123 |
| E6 ? | result | 년 올해 운세 | fc:45 템플릿의 정적 부분 |
| E7 ? | group | 내 기준 동료 궁합 | grp:142 |
| E8 X | result | 처리하는 중… | result-reaction.json:8 대기 상태 |
| E9 | match | 두 사람의 결 | ui:236 |
| E10 ? | match | 이렇게 해보세요 | ui:247 |
| F1 | B | 그 사람의 허락을 받고 넣어 주세요 | ui:64 |
| F2 | home H | 운세 사이트는 대개 한 가지 방식만 써요 | ui:40 |
| F3 | invite | 한 사람만 결제하면 둘 다 볼 수 있어요 | ui:206 |
| F4 | match | 새 궁합이 만들어져서 다시 결제해야 해요 | ui:197 |
| F5 | home H | 성별을 모르면 대운을 계산할 수 없어요 | faq.json:16 |
| F6 | group | 나와의 종합 점수와 올해 궁합 한 줄을 보고 | grp:96 |
| G1 | home H | 내 운세 무료로 보기 | ui:52 |
| G2 ? | home H | 타고난 성격 | ui:29 domains.json:5 |
| G3 | result | 10년 단위의 흐름 | ui:160 |
| G4 | result | 이건 조심하세요 | ui:136 |
| G5 ? | result | 10년 단위 흐름 상세 | ui:285 |
| G6 | B `/birth?start=match` | 궁합을 시작해요 | start-intent/messages.ts:24 |
| G7 ? | match | 이번 주 상세 구매하기 | fc:90 |
| G8 | result | 상대는 생일만 넣으면 돼요 | ui:145 |
| G9 ? | group | 우리 직장 그룹 | grp:140 |
| H1 | B | STEP 1 | birth/page.tsx:40 |
| H2 | home H | CROSSFATE | page.tsx:91 |
| H3 | result | CROSSFATE | result/[id]/page.tsx:466 [줄다름] |
| H4a | T `/system/saju` | CROSSFATE | system/[slug]/page.tsx:64 |
| H4b | T `/compare/saju-vs-thai` | CROSSFATE | compare/[slug]/page.tsx:65 |
| H4c | T `/type/구름을-딛는-매` | CROSSFATE | type/[slug]/page.tsx:112 |
| H4d | home `/legal/terms` | CROSSFATE | legal/[slug]/page.tsx:135 |

합계 83행(22+12+8+9+10+6+9+7). X 는 A7·A18·A21·A22·B12·C7·E8 일곱 행이다.

**G 묶음 `before` 와 까닭**(명세가 남기는 다섯 이름 「궁합 보러 가기」·「결제하기」·「인생 흐름 상세 리포트」·「내 운세 보기」·「궁합 보기」 와 그 부분 문자열, 다른 이름의 부분 문자열은 피했다):

- G1: `내 운세 무료로 보기`. 「내 운세 보기」 를 품지 않고 다른 변형의 부분도 아니다.
- G2: `타고난 성격`. brief 5.3 이 `성격 설명` 을 제목으로 남기므로 변형 쪽이다. 서로 부분이 아니다.
- G3: `10년 단위의 흐름`. 변형 `10년 단위 흐름 상세` 의 부분이 아니다.
- G4: `이건 조심하세요`. 문장형 접힘 이름이라 부분이 아니다.
- G5: `10년 단위 흐름 상세`(context 7절 예시). 「인생 흐름 상세 리포트」 와 겹치지 않는다.
- G6: `궁합을 시작해요`. 「궁합 보러 가기」·「궁합 보기」 의 부분이 아니다.
- G7: `이번 주 상세 구매하기`. 「결제하기」 의 부분이 아니다.
- G8: `상대는 생일만 넣으면 돼요`. 「생년월일」 의 부분이 아니다.
- G9: `우리 직장 그룹`. `직장 그룹 궁합 초대` 의 부분이 아니다.

### 4. V1·V4 전후 시험 수 (메인 세션이 batch 17 뒤에 잼)

base 는 `origin/epic/epic-20261104`(d8dd8c90)를 따로 받은 worktree 에서, head 는 batch 17 커밋(c897c5ab)에서 같은 명령을 JSON 리포트로 돌렸다.

| 명령 | base 통과/전체 | head 통과/전체 | 실패 |
|---|---|---|---|
| `corepack pnpm test --exclude '**/acceptance/**'` | 3762/3762 | 3843/3843 | 0 / 0 |
| `corepack pnpm test test/acceptance integration_test/acceptance` | 930/930 | 930/930 | 0 / 0 |

리뷰 반영 커밋(폼 픽스처 예외 처리·분석 타입 import) 뒤 전체 게이트도 `GATE_VERIFY_RESULT=green checks=5` 다.
