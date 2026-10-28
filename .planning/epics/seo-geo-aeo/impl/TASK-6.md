<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-28
last-reviewed: 2026-10-28
status: draft
epic-key: seo-geo-aeo
task-id: TASK-6
input-docs:
  - .planning/epics/seo-geo-aeo/brief.md
  - .planning/epics/seo-geo-aeo/tasks/TASK-6.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-6 영어 화면의 결제 화면 자리를 응답에서 빼고 영어 결제 시작을 맨 앞에서 거절하며 영어 무료 결과·궁합·초대 주소를 공개 경로로 낸다

## 판정 요약

- 만드는 것: 스텁이던 `isPaidSaleOpen`·`shouldOmitPaidOffer`·`paidCheckoutRejection`·`PAID_ENTRY_SITES`·`CHECKOUT_LINK_PATTERNS`·`isCheckoutHref`·`countPaidEntryPoints` 몸체와 `locale-flows.ts` 네 함수 몸체를 채웁니다. `unlockReport` 첫 문장에 거절을 넣습니다. 결과·궁합 페이지는 영어에서 구매가 없으면 `Paywall`(StickyBuyBar 포함)과 `GenderPick` 을 그리지 않습니다. 결과 생성 뒤 이동과 초대·궁합·공유 주소는 `publicPath` 로 냅니다. 옛 `CHECKOUT_PAGE_PATTERNS`·`checkoutPagePath` 는 지웁니다. batch 5개에 영향 파일 11개입니다(신규 테스트 2개 포함).
- 지금 판정할 것:
  - task 2절은 "선택자 없는 요소엔 `data-` 속성을 더한다"고 했지만 더하지 않습니다. `StickyBuyBar` 에 속성을 달면 한국어 결과·궁합 HTML 이 바뀌어 TC-seo-geo-aeo-010 골든이 깨집니다(골든은 FAQ 속성 넷만 지우고 견줍니다. `test/acceptance/seo-geo-aeo/support/golden.ts` 의 `stripFaqAttrs`). 이는 V2 위반입니다. 대신 기존 클래스 조합 선택자 `div.fixed.inset-x-0.bottom-0.z-30` 을 씁니다. 원문 위치는 task 2절 첫 항목과 V2 입니다.
  - `GenderPick`(`[data-gender-pick]`)도 영어 구매 없음에서 뺍니다. 성별 없이 만든 결과에 상품 이름과 가격을 보이는 구획입니다. task 에 명시가 없으나 brief 5.5 `en` 의 "유료 상품 이름·가격 안내가 응답 HTML 어디에도 없다"와 웨이브 1 확인 L8 이 이 구획을 진입점으로 꼽았습니다.
  - `UnlockReportObservation.purchasesCreated` 는 context 2.2 의 "부르기 전후 구매 기록 수 차이"가 아니라 대역 결제 대행사의 `confirm` 이 쌓은 기록 수로 셉니다. `MemoryPurchaseStore` 에 쓰기 API 가 없고(`memory-purchase-store.ts` 는 읽기와 `snapshot`·`failNext` 뿐) 운영 `unlockReport` 는 `lib/db` 의 `store().recordPurchase` 로 쓰기 때문입니다. seed 는 `createMemoryPurchaseStore(seed)` 로 "이미 열린 대상" 판정에만 씁니다.
  - 결제 폼의 `name="locale"` 칸은 이미 있습니다(`CheckoutForm.tsx:184`). V4 표를 채우는 일뿐이고 코드 변경이 없습니다.
  - `@/lib/purchase` 대체는 `vi.spyOn` 으로 합니다. 시험 파일(`paid-block.test.ts`)이 결제 대역용 `vi.mock("@/lib/purchase")` 를 걸지 않아 지원 모듈이 직접 갈아 끼워야 합니다.
- 남은 위험:
  - TC-059 가 시험 대역 저장소 때문에 구조적으로 통과하지 못합니다(아래 미결 사안).
  - `vi.spyOn` 이 ESM 네임스페이스에서 막히면 `runUnlockReportForTest` 를 만들 수 없습니다. 워커는 batch 5 첫 단계에서 먼저 확인합니다. 막히면 우회하지 않고 `spec_gap` 으로 멈춥니다.
  - `countPaidEntryPoints` 의 "unlockReport form" 판정은 숨은 칸 `productId`+`targetId` 로 합니다. 서버 액션 폼의 `$ACTION_*` 칸 이름이 안정적이지 않기 때문입니다. 한국어 결과·궁합 렌더 HTML 로 TC-060 대조군이 확인합니다.
  - 영어 결과 문장 원천의 한국어 자리 의심(`type/[slug]/page.tsx` `DOMAIN_ORDER`)은 코드 변경 없이 PR 본문에 옮겨 해외 출시 에픽 문구 검수로 넘깁니다.
  - `verify_gate_mapping.py` 가 `GATE_MAPPING=skipped`(task 「검증 기준」의 `- [ ] V1 [integration]:` 꼴에서 V 를 못 읽음)를 냈습니다. 판정을 안 한 것이라 통과로 세지 않고 4절 V1~V4 배정과 게이트 값(unit·integration·static)을 손으로 확인했습니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-seo-geo-aeo-059 의 시험 대역 저장소(`integration_test/acceptance/seo-geo-aeo/fixtures/private-pages.ts:63,66`)는 `saveReading`·`saveMatch` 가 아이디 `"saved"` 를 내지만 `getReading`·`getMatch` 는 시드 아이디(`r-seo`·`r-seo-b`·`i-seo`·`m-seo`)만 압니다. 그래서 `/en/result/saved`·`/en/invite/saved`·`/en/match/saved` 렌더가 모두 404(`renderOutcome` state `not_found`)가 되어 059 의 `expect(page.state).toBe("ok")` 가 어떤 `createFreeResultForTest` 몸체로도 통과하지 못합니다 | QA(`test/`·`integration_test/` 소유자) | 대역 저장소가 `saveReading`·`saveMatch` 가 낸 아이디를 되읽게 QA 가 고칩니다(예: 저장한 읽기·궁합을 맵에 담기). 이 task 는 `integration_test/` 를 고치지 않습니다(V4). 고쳐지기 전에는 059 만 red 로 남기고 나머지 V 를 닫은 뒤 PR 을 draft 로 보냅니다 |

## 1. 가정·전제

- A1: 결제 시작 판정 `isPaidSaleOpen` 하나를 화면 생략과 결제 시작 거절이 함께 읽습니다(ADR-0021 3절과 task N절). 한국어만 참입니다(`locale === DEFAULT_LOCALE`). 표는 `isPaidSaleOpen` ko·en·ja·빈 값이 true·false·false·false 입니다. `shouldOmitPaidOffer(locale, purchased)` 는 `!purchased && !isPaidSaleOpen(locale)` 이라 ko/true·ko/false·en/true·en/false 가 false·false·false·true 입니다. `paidCheckoutRejection(v)` 는 문자열이면서 `isPaidSaleOpen` 이 참일 때만 `null` 을 냅니다. en·빈 값·null·undefined·`File` 은 `{ error: PAID_LOCALE_CLOSED }` 입니다. TC-061 표와 같습니다.
- A2: 컨테이너 대안 비교는 해당 없습니다. 새 화면과 라우트가 없고 결제 화면 전용 주소를 두지 않습니다(Q-seo-geo-aeo-21, ADR-0021 2절). 결제 화면은 계속 결과·궁합 페이지 안의 폼입니다.
- A3: `purchased` 는 두 페이지에서 `findUnlockedPurchase(...)` 결과가 `null` 이 아닌지입니다. 한국어로 결제한 결과를 `/en` 으로 열면 `purchased` 가 참이라 생략하지 않으며 열어보기와 연 뒤 표시는 지금 코드 그대로입니다(brief 5.5 `en` 마지막 항목과 ADR 부연 "이미 산 리포트").
- A4: 생략은 렌더 분기로 합니다. CSS 숨김·비활성 버튼·"곧 열림" 같은 대체 문구를 쓰지 않습니다. 영어 `LockedMatchHero`(궁합 locked 모드 점수 자리)는 기존 문구 그대로 두고 `Paywall` 만 뺍니다. `t.lockedNote` 영어 값이 구매를 권하는 문장이면 새 문구를 짓지 않고 PR 본문 "남은 위험"에 위치를 적습니다.
- A5: 한국어 HTML 은 한 글자도 바뀌지 않습니다. 그래서 `data-` 속성이나 래퍼 요소를 한국어 렌더 경로에 더하지 않습니다. `localePath` 에서 `publicPath` 로 바꿔도 한국어에서 같은 문자열이 나옵니다(`config.ts:41-45` 와 `public-path.ts:4-7` 모두 비어 있지 않은 rest 에 접두어를 붙이지 않음).
- A6: `PAID_ENTRY_SITES.module` 은 저장소 루트 상대 경로(`guarded-routes.ts` 와 같은 꼴)이고 결과·궁합 페이지 두 파일만 적습니다. 선택자가 가리키는 컴포넌트 파일(`Paywall.tsx` 등)은 넣지 않습니다. V4 의 `hidden` 검색에 `GenderPick.tsx` 의 `type="hidden"` 입력이 걸리지 않게 하려는 것입니다. 두 페이지 파일은 지금 `display:none|hidden` 이 0건입니다(Grep 확인).
- A7: `CHECKOUT_LINK_PATTERNS` 표본은 TC-061 의 `CHECKOUT_HREF_SAMPLES`(상대 셋과 운영 주소가 붙은 절대 셋)입니다: `/ko/result/x#paywall`·`/result/x?pay=failed`·`/api/payment/return/ko/luck-deep/x`. 결제 화면이 아닌 주소는 `/type/x`·`/en/result/x`·`/en/guides/x`·`/` 입니다.
- A8: 결제 복귀 route(`/api/payment/return/[locale]/[productId]/[targetId]/route.ts`)와 `confirmPayment` 는 고치지 않습니다(task 2절 제외). 영어 locale 이 닿는 길은 N절에 사실로만 적습니다.

## 2. 영향 파일

존재를 Read 와 Grep 으로 확인했습니다. 신규 2개는 부모 디렉토리 `apps/web/server/paid-sale/` 가 있고 같은 이름 파일이 없습니다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/paid-sale/paid-sale-gate.ts` | 수정 | 스텁 몸체 3개(`isPaidSaleOpen`·`shouldOmitPaidOffer`·`paidCheckoutRejection`). `PAID_LOCALE_CLOSED` 는 유지 | read |
| `apps/web/server/paid-sale/paid-entry.ts` | 수정 | `PAID_ENTRY_SITES` 채움. `CHECKOUT_LINK_PATTERNS`·`isCheckoutHref`·`countPaidEntryPoints` 몸체. `CHECKOUT_PAGE_PATTERNS`·`checkoutPagePath` 삭제(`apps` 전체에서 쓰는 곳이 이 파일 하나뿐임을 Grep 으로 확인). `SupportedLocale`·`PremiumProduct` import 정리 | read |
| `apps/web/server/paid-sale/__tests__/paid-sale-gate.test.ts` | 신규 | 판정 표(null 빈값·판정 순서) 단위 테스트 | read |
| `apps/web/server/paid-sale/__tests__/paid-entry.test.ts` | 신규 | `isCheckoutHref` 표·`countPaidEntryPoints` 겹침 규칙·선택자 유효성·module 실재·`hidden` 0건·`CheckoutForm` 의 `name="locale"` 칸 | read |
| `apps/web/app/actions.ts` | 수정 | `unlockReport` 첫 문장 거절(B2). 네 곳의 `redirect(localePath(...))` 를 `publicPath` 로(B4) | qmd, read |
| `apps/web/app/[locale]/result/[id]/page.tsx` | 수정 | 영어 구매 없음에서 `Paywall`·`GenderPick` 미렌더(B3). 초대 링크 `publicPath`(B4) | read |
| `apps/web/app/[locale]/match/[id]/page.tsx` | 수정 | 영어 구매 없음에서 `Paywall` 미렌더(B3). 결과 링크 `publicPath`(B4) | read |
| `apps/web/components/ShareBar.tsx` | 수정 | 공유 주소를 `publicPath` 로(B4) | read |
| `apps/web/components/InviteLink.tsx` | 수정 | 초대 링크 주소를 `publicPath` 로(B4) | read |
| `apps/web/test-support/locale-flows.ts` | 수정 | 네 함수 몸체(B5) | read |
| `.planning/epics/seo-geo-aeo/impl/TASK-6.md` | 신규 | 이 문서 | read |

읽고 바꾸지 않는 것: `apps/web/components/premium/CheckoutForm.tsx`(`name="locale"` 칸이 184줄에 있음). `Paywall.tsx`(`section#paywall` 55줄)·`StickyBuyBar.tsx`·`GenderPick.tsx`(`data-gender-pick` 37줄과 `name="locale"` 64줄)는 한국어 골든을 지키려고 고치지 않습니다. `lib/purchase.ts`(`paymentAdapter` 186줄)와 `lib/unlock.ts`(`unlockCore`)도 고치지 않습니다.

**손대지 말 것**: 결제 복귀 GET route·`confirmPayment`·`lib/purchase.ts`·`lib/unlock.ts`. `CheckoutForm`·`Paywall`·`StickyBuyBar`·`GenderPick` 의 마크업(한국어 골든). 비공개 페이지 `robots: { index: false, follow: false }` 메타. 이미 산 리포트의 `ReportArea`·`PurchaseReceipt` 분기. `test/`·`integration_test/` 아래 모든 파일(QA 소유, V4). 영어 문구 JSON 채우기. 한국어 결제·열어보기·기간 상품 기존 시험(open-to-unlock·fortune-calendar·result-expectation-gap).

## 3. Commit 로드맵

순서는 B1 → B2 → B3 → B4 → B5 입니다. 매 batch 끝에서 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/seo-geo-aeo-TASK-0b-r2` 한 줄만 돌립니다. 워커는 vitest·tsc·lint 를 직접 부르지 않습니다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 유료 판매 판정과 결제 화면 패턴 몸체 | `apps/web/server/paid-sale/paid-sale-gate.ts` `apps/web/server/paid-sale/paid-entry.ts` `apps/web/server/paid-sale/__tests__/paid-sale-gate.test.ts` `apps/web/server/paid-sale/__tests__/paid-entry.test.ts` | 위 래퍼. 새 테스트 두 파일이 TC-061 표와 같은 값을 단언(아래 상세). `Grep "checkoutPagePath\|CHECKOUT_PAGE_PATTERNS" apps/web` 0건 |
| 2 | 결제 시작 요청을 맨 앞에서 거절 | `apps/web/app/actions.ts` | 위 래퍼. `unlockReport` 첫 문장이 `const rejected = paidCheckoutRejection(formData.get("locale")); if (rejected) return rejected;` 이고 `readLocale` 보다 앞(코드 위치 확인). 결과 확인은 batch 5 뒤 TC-060 이 합니다 |
| 3 | 영어에서 결과·궁합의 유료 안내와 결제 화면 자리를 그리지 않음 | `apps/web/app/[locale]/result/[id]/page.tsx` `apps/web/app/[locale]/match/[id]/page.tsx` | 위 래퍼(TC-010 골든이 한국어 HTML 동일을 지킴). 두 페이지에서 `Paywall`·`GenderPick` 이 `!omitPaidOffer` 조건 뒤에만 있음(코드 확인) |
| 4 | 결과 생성 뒤 이동·초대·궁합·공유 주소를 공개 경로로 | `apps/web/app/actions.ts` `apps/web/app/[locale]/result/[id]/page.tsx` `apps/web/app/[locale]/match/[id]/page.tsx` `apps/web/components/ShareBar.tsx` `apps/web/components/InviteLink.tsx` | 위 래퍼. 한국어 렌더 주소가 이전과 같음(TC-010 골든). diff 가 `localePath(` 에서 `publicPath(` 로의 호출 교체뿐 |
| 5 | 시험 진입점 몸체 | `apps/web/test-support/locale-flows.ts` | 위 래퍼. 래퍼가 돌리는 인수 시험 중 TC-060·061 통과. TC-059 는 미결 사안만 남음. `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 에 `test/`·`integration_test/` 0개 |

batch 크기: B1 4파일(소스 2와 테스트 2)이고 B4 는 5파일입니다. 각 batch diff 는 200줄 안입니다. B1 이 넘으면 테스트 두 파일을 B1b 로 뗍니다.

### B1 상세

- `paid-sale-gate.ts`: `isPaidSaleOpen(locale) = locale === DEFAULT_LOCALE`(`@/i18n/config`). 인자 타입은 스텁대로 `string`. 나머지는 A1 표.
- `paid-entry.ts`:
  - `PAID_ENTRY_SITES` 순서가 중요합니다. TC-061 이 `sites[0]` 선택자로 조각을 만듭니다.
    1. `{ page: "result", module: "apps/web/app/[locale]/result/[id]/page.tsx", selector: "section#paywall" }`
    2. `{ page: "result", module: 같은 파일, selector: "[data-gender-pick]" }`
    3. `{ page: "result", module: 같은 파일, selector: "div.fixed.inset-x-0.bottom-0.z-30" }` (`StickyBuyBar.tsx:64` 최상위 div. 속성 없이 클래스로 고름)
    4. `{ page: "match", module: "apps/web/app/[locale]/match/[id]/page.tsx", selector: "section#paywall" }`
    5. `{ page: "match", module: 같은 파일, selector: "div.fixed.inset-x-0.bottom-0.z-30" }`
  - `CHECKOUT_LINK_PATTERNS`: `/#paywall$/` · `/[?&]pay=failed(?:[&#]|$)/` · `/^\/api\/payment\/return\//`.
  - `isCheckoutHref(href)`: `^[a-z][a-z0-9+.-]*:\/\/[^/]+` 로 절대 주소의 origin 을 떼고 남은 경로·쿼리·해시에 패턴을 겁니다. 앵커만 있는 `#paywall` 도 참입니다.
  - `countPaidEntryPoints(root)`: 후보는 세 가지입니다. (a) 모든 `PAID_ENTRY_SITES` 선택자에 맞는 요소. (b) `form` 중 `input[name="productId"]` 와 `input[name="targetId"]` 를 모두 가진 것. (c) `a[href]` 중 `isCheckoutHref` 가 참인 것. 다른 후보의 자손인 후보는 버립니다(TC-061 이 "선택자 요소 안의 결제 주소 a 는 겹쳐 한 번만"을 요구). 남은 수를 셉니다.
  - 삭제: `CHECKOUT_PAGE_PATTERNS`·`checkoutPagePath`·쓰지 않게 된 `SupportedLocale`/`PremiumProduct` import. 인자를 쓰게 되면 `eslint-disable` 주석도 지웁니다.
- `paid-sale-gate.test.ts`(`unit`): `isPaidSaleOpen`·`shouldOmitPaidOffer` 표 전체. `paidCheckoutRejection` 은 ko 가 null 이고 en·빈 값·null·undefined·`new File([], "x")` 가 `{error:"paid_locale_closed"}`. `PAID_LOCALE_CLOSED` 값.
- `paid-entry.test.ts`(`unit`): `isCheckoutHref` 참 6건(상대 셋과 `https://crossfate.example` 절대 셋)과 거짓 4건(A7). 겹침 규칙(선택자 요소와 안의 결제 링크와 따로 둔 결제 링크가 2). 빈 문서 0. 숨은 칸 `productId`+`targetId` 폼 1건과 `productId` 만 가진 폼 0건. `PAID_ENTRY_SITES` 에 result·match 행이 있고 선택자가 `querySelectorAll` 에서 던지지 않음. 각 `module` 경로가 `existsSync`. 그 파일들에 `/display:\s*none|hidden/` 0건(V4 둘째). `components/premium/CheckoutForm.tsx` 에 `name="locale"` 있음(V4 첫째). `jsdom` 은 루트 devDependency 인지 먼저 확인합니다. 없으면 `spec_gap` 입니다.

### B3 상세

- 결과 페이지: `purchase` 계산 직후에 `const omitPaidOffer = shouldOmitPaidOffer(locale, purchase !== null);` 를 둡니다. 결제 구획 조건의 `legacyBodyOpen(...)` 삼항에서 거짓 쪽을 `!omitPaidOffer && <Paywall .../>` 로 바꿉니다. `view === "pick" && !omitPaidOffer && <GenderPick .../>` 도 같습니다. 나머지 구획(초대 링크·공유·지우기)은 그대로입니다.
- 궁합 페이지: 같은 변수를 `purchase` 계산 직후에 두고 `mode === "locked"` 분기의 `<Paywall .../>` 를 `{!omitPaidOffer && <Paywall .../>}` 로 감쌉니다. `LockedMatchHero`·`PeopleStrip`·`resultLinks` 는 그대로(A4).
- import 는 `@/server/paid-sale/paid-sale-gate`.
- 초대 페이지(`invite/[id]/page.tsx`)는 결제 요소가 없어 바꾸지 않습니다. `Paywall`·상품 사용처가 결과·궁합 두 곳뿐임을 Grep 으로 확인했습니다.

### B4 상세

- `actions.ts`: `createReading`·`pickGender`(`#paywall` 해시는 그대로 붙임)·`deleteMyReading`·`createMatch` 의 `redirect(localePath(locale, p))` 를 `redirect(publicPath(locale, p))` 로 바꿉니다. `localePath` import 가 안 쓰이게 되면 지우고 `publicPath` 를 `@/i18n/public-path` 에서 가져옵니다.
- 결과 페이지 238~239줄의 초대 `Link` 와 궁합 페이지 113~121줄의 결과 `Link` 둘 그리고 `ShareBar.tsx:23` 의 `localePath(locale, path)` 와 `InviteLink.tsx:18` 을 같은 방식으로 바꿉니다. `ShareBar`·`InviteLink` 는 클라이언트 컴포넌트지만 `public-path.ts` 는 `./config` 만 import 해서 문제가 없습니다.
- `localePath` 자체와 나머지 호출처(30곳 이상)는 바꾸지 않습니다.

### B5 상세

- `createFreeResultForTest({ birthDate, birthTime?, locale })`: `parseBirthFields({ date: birthDate, time: birthTime ?? "", unknownTime: birthTime === undefined, calendar: "solar", locale })`(`lib/parse.ts:159`. 칸은 `actions.ts:39-58` 의 `parseForm` 과 같은 꼴이고 `place` 는 생략). 실패(`!ok`)하면 `Error` 를 던집니다. 통과하면 `saveReading(parsed.input)`(`lib/store.ts:14`)의 `id` 를 `resultId` 로 하고 `path` 는 `publicPath(locale, "/result/" + id)` 입니다. 쿠키와 소유권(`grantOwnership`)은 부르지 않습니다(Next 런타임 밖).
- `createMatchForTest({ inviterBirthDate, partnerBirthDate, locale })`: 위 함수로 결과 둘을 만들고 `saveMatch(inviter.resultId, partner.resultId)`(`lib/store.ts:22`)를 부릅니다. `inviteId` 는 초대하는 쪽 결과 아이디이고 `invitePath` 는 `publicPath(locale, "/invite/" + inviteId)` 입니다. `matchId` 와 `matchPath` 는 `publicPath(locale, "/match/" + matchId)` 입니다.
- `unlockReportFormForTest({ product, subjectId, locale })`: `FormData` 에 `productId`=product·`targetId`=subjectId·`consent`="on"·`locale` 을 넣습니다. `locale` 이 null 이면 칸 자체를 넣지 않습니다. 칸 이름은 `actions.ts:138-151` 과 같습니다.
- `runUnlockReportForTest({ formData, seed })`:
  1. `import { vi } from "vitest"` 와 `import * as purchase from "@/lib/purchase"`. `@/app/actions` 의 `unlockReport` 는 함수 안에서 동적 import 합니다(모듈 로드 때 `next/cache` 를 끌어오지 않게).
  2. `const memory = createMemoryPurchaseStore(seed ?? [])`. `let providerCalls = 0`. `const created: PurchaseRecord[] = []`.
  3. `vi.spyOn(purchase, "paymentAdapter")` 가 대역을 냅니다. `live: false`·`notice: "devNotice"`. `prepare()` 는 `providerCalls += 1` 뒤 `{ ok: true, mode: "instant" }`. `confirm({productId, targetId})` 는 `providerCalls += 1` 하고 `created` 에 `PurchaseRecord` 하나를 쌓은 뒤 `{ ok: true }`.
  4. `vi.spyOn(purchase, "isUnlocked")` 는 `memory.findBySubject(productId, targetId)` 가 환불 안 된 기록이거나 `created` 에 같은 대상이 있으면 참을 냅니다.
  5. `await unlockReport({}, formData)` 를 한 번 부르고 `finally` 에서 두 spy 를 `mockRestore()` 합니다. 반환은 `{ result, purchasesCreated: created.length, providerCalls }` 입니다.
  - 영어·빈 값·null 은 `unlockReport` 가 첫 문장에서 거절하므로 대역이 한 번도 불리지 않습니다(둘 다 0). 한국어는 대역이 불려 `providerCalls >= 1` 입니다(`paid-block.test.ts:77` 의 `koMoved`).
  - `unlockCore` 의 `targetExists` 는 실제 `getReading`/`getMatch` 를 씁니다(시험 대역 저장소). 스텁 때문에 있던 `eslint-disable` 주석은 쓰는 인자가 생기면 지웁니다.
  - `vi.spyOn` 이 네임스페이스에서 던지면 멈추고 `spec_gap` 으로 보고합니다. `vi.resetModules()` 로 우회하지 않습니다. 시험 파일이 먼저 불러온 `@/lib/db`·`store-holder` 상태가 다른 인스턴스로 갈려 시드 저장소가 어긋납니다.

## 4. 검증 매핑

실행 수단은 모두 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/seo-geo-aeo-TASK-0b-r2` 한 줄입니다. CIC-0001 은 `corepack pnpm install --frozen-lockfile --prefer-offline`·`corepack pnpm test --exclude '**/acceptance/**'`·`corepack pnpm typecheck`·`corepack pnpm --filter @crossfate/web lint`·`corepack pnpm build` 다섯 개입니다. CIC-0002 는 `corepack pnpm test test/acceptance integration_test/acceptance`(TASK-0b 의 `--reporter=default --reporter=json --outputFile.json=acceptance-report.json` 꼴. `impl/TASK-0b.md` V2 행)입니다. 워커는 이 명령을 직접 부르지 않습니다. 래퍼가 TC 별 base 대조표를 못 내면 PR 본문 표는 오케스트레이터가 만듭니다(TASK-0a 선례. `impl/TASK-0a.md` 6.1).

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | unit | `paid-sale-gate.test.ts`·`paid-entry.test.ts` 가 TC-061 표와 같은 값을 단언(판정 표·`isCheckoutHref` 10건·겹침 규칙) | TC-seo-geo-aeo-059·060·061 이 CIC-0002 명령에서 통과한다. |
| V1 | 5 | integration | `integration_test/acceptance/seo-geo-aeo/paid-block.test.ts` 의 TC-060(영어 `en`·`null`·`""` 결제 시작이 `{error:"paid_locale_closed"}` 이고 `purchasesCreated` 0 `providerCalls` 0. 영어 화면 7곳의 `countPaidEntryPoints`·선택자·결제 링크 0. 한국어 결과·궁합 1 이상)와 TC-061. `english-public.test.ts` 의 TC-059(`/en/result/<id>`·`/en/invite/<id>`·`/en/match/<id>` 렌더와 `splitPublicPath` locale `en`). 059 는 미결 사안이 풀려야 통과 | TC-seo-geo-aeo-059·060·061 이 CIC-0002 명령에서 통과한다. |
| V2 | 3 | integration | `test/acceptance/seo-geo-aeo/golden-private.test.ts` 의 TC-010 `toMatchFileSnapshot`(한국어 결과·궁합·초대 HTML. FAQ 속성 넷만 지우고 견줌). B3·B4 마다 래퍼가 돌립니다. 별도 골든 게이트가 없어 vitest 파일 스냅샷인 이 시험을 `integration` 으로 적습니다 | TC-seo-geo-aeo-010 이 이 PR 에서도 통과한다(한국어 비공개 페이지 HTML 이 이 에픽 전과 같다). |
| V3 | 1~5 | static | CIC-0001 다섯 명령 종료 코드 0(래퍼). `Grep -n "checkoutPagePath\|CHECKOUT_PAGE_PATTERNS" apps/web` 0건(B1 이후) | CIC-0001 다섯 명령이 종료 코드 0 이고, 인수 경로의 이전 에픽 결제 TC 가 base 와 이 PR 에서 같은 결과다(CIC-0002 TC 별 결과 표를 PR 본문에 둔다). `rg -n "checkoutPagePath\|CHECKOUT_PAGE_PATTERNS" apps/web` 이 0건이다. <!-- style-exempt: task V 원문 인용 --> |
| V3 | 5 | integration | CIC-0002 에서 이전 에픽 결제 TC(open-to-unlock 의 checkout-block·checkout-screen·open-flow·support-web 등)가 base 와 같은 결과. base 에서 통과한 TC 가 이 PR 에서 실패하지 않음. base 에서 이미 실패하던 2건(`support-ux-copy`·`support-ux-registry`)은 같은 실패(`impl/TASK-0a.md` 6.1) | CIC-0001 다섯 명령이 종료 코드 0 이고, 인수 경로의 이전 에픽 결제 TC 가 base 와 이 PR 에서 같은 결과다(CIC-0002 TC 별 결과 표를 PR 본문에 둔다). `rg -n "checkoutPagePath\|CHECKOUT_PAGE_PATTERNS" apps/web` 이 0건이다. <!-- style-exempt: task V 원문 인용 --> |
| V4 | 1 | unit | `paid-entry.test.ts` 가 `components/premium/CheckoutForm.tsx` 의 `name="locale"` 과 두 `module` 파일의 `/display:\s*none\|hidden/` 0건을 단언 | `rg -n "unlockReport" apps/web --glob '*.tsx' --glob '!**/__tests__/**'` 로 찾은 폼마다 `name="locale"` 칸이 있다는 표가 PR 본문에 있다. `rg -n "display:\s*none\|hidden" <PAID_ENTRY_SITES 의 module 파일들>` 로 결제 화면 자리를 숨김으로 처리한 줄이 0건이다. `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 에 `test/`·`integration_test/` 아래 경로가 0개다. |
| V4 | 5 | static | PR 본문 표: `app/[locale]/result/[id]/page.tsx:194`(`action={unlockReport}`)에서 `Paywall` 을 거쳐 `CheckoutForm.tsx:177` 폼의 `name="locale"` 184줄. `app/[locale]/match/[id]/page.tsx:158` 도 같은 폼. `rg -n "unlockReport" apps/web --glob '*.tsx' --glob '!**/__tests__/**'` 출력과 `rg -n 'name="locale"' apps/web/components` 출력을 붙입니다. 두 module 파일에 `rg -n "display:\s*none\|hidden"` 을 돌려 0건 출력. `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 출력에 `test/`·`integration_test/` 0개 | `rg -n "unlockReport" apps/web --glob '*.tsx' --glob '!**/__tests__/**'` 로 찾은 폼마다 `name="locale"` 칸이 있다는 표가 PR 본문에 있다. `rg -n "display:\s*none\|hidden" <PAID_ENTRY_SITES 의 module 파일들>` 로 결제 화면 자리를 숨김으로 처리한 줄이 0건이다. `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 에 `test/`·`integration_test/` 아래 경로가 0개다. |

## 5. 리스크·트레이드오프

- 리스크 1(059 구조적 실패): 미결 사안 표 참조. 대응은 QA 가 대역 저장소를 고치는 것뿐이고 이 task 는 `integration_test/` 를 고치지 않습니다. 워커는 059 가 `not_found` 로 실패하는 이유가 위 설명과 같은지 래퍼 출력에서 확인해 PR 본문에 옮깁니다.
- 리스크 2(한국어 HTML 회귀): 렌더 분기 조건이 `!omitPaidOffer` 라 한국어(`isPaidSaleOpen` 참)에서 항상 참입니다. TC-010 골든이 B3·B4 마다 지킵니다. `data-` 속성 대신 기존 클래스 선택자를 쓴 이유입니다. `StickyBuyBar.tsx:64` 의 Tailwind 클래스가 바뀌면 sticky 선택자만 빗나가고 `section#paywall` 선택자가 한국어 판정(1 이상)을 받쳐 줍니다. sticky 는 `Paywall` 안에서만 그려지므로 영어 0 판정은 Paywall 생략이 보장합니다.
- 리스크 3(숨은 칸 판정): 서버 액션 폼은 렌더 HTML 에서 `$ACTION_*` 칸을 갖는데 이름이 안정적이지 않아 `productId`+`targetId` 숨은 칸으로 판정합니다. `GenderPick` 폼에는 `readingId` 뿐이라 걸리지 않습니다(`GenderPick.tsx:63`). 결제 폼 칸 이름이 바뀌면 판정이 놓치는데 `CheckoutForm.tsx:185-186` 의 이름과 B1 테스트가 묶어 둡니다.
- 리스크 4(spy): 남은 위험 둘째 항목 참조. 유일한 대안인 `vi.doMock`+`vi.resetModules` 는 시험 파일의 대역 인스턴스를 갈라 놓아 쓰지 않습니다.
- 리스크 5(`purchasesCreated` 의미): context 2.2 문구와 다릅니다(판정 요약). 영어 거절 단언은 0 과 0 이라 의미가 갈려도 결과가 같습니다.
- fan-in: 이 task 가 수정하는 export 는 `paid-sale-gate.ts`·`paid-entry.ts`·`locale-flows.ts` 의 스텁 심볼입니다. 호출처는 `actions.ts`(batch 2)와 두 페이지(batch 3)와 시험 파일뿐이라 5 이하이고 `checkoutPagePath` 호출처는 0건(Grep)입니다. `localePath` 는 export 를 바꾸지 않고 호출 5곳만 교체합니다. graphify skip 사유: worktree 라 graphify MCP 를 hook 이 막습니다. 대신 단일 파일 Grep 으로 호출처를 셌습니다(`unlockReport` 사용처 2곳과 `Paywall` 사용처 2곳). 대조군으로 `localePath` 를 같은 방식으로 잡으면 30곳 넘게 나와 Grep 이 호출처를 놓치지 않음을 `impl/TASK-0a.md` S2 가 확인했습니다.
- 결제 task 라 분량 상한은 예외로 씁니다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · unit paid-sale-gate.test.ts·paid-entry.test.ts (TC-059·060·061 자체는 batch 5 이후 CIC-0002 몫)<br>V3 충족(B1 몫) · static 래퍼 5개 명령 green, apps/web 에 checkoutPagePath·CHECKOUT_PAGE_PATTERNS 0건<br>V4 충족(B1 몫) · unit paid-entry.test.ts 의 hidden 0건·name="locale" 단언 | skip: 스텁 심볼 교체이고 호출처가 시험 파일뿐이라 Grep 으로 셈(옛 두 심볼 호출처 0건). worktree 에서 graphify hook 이 막음 | isPaidSaleOpen 을 false 로 고정하면 paid-sale-gate.test.ts 3건 실패(ko 가 거절되고 ko 의 안내 생략 판정이 어긋남). 되돌린 뒤 래퍼 green | 테스트: apps/web/server/paid-sale/__tests__/paid-sale-gate.test.ts ← V1 — 케이스 7개 / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 3·화면 동작 2<br>테스트: apps/web/server/paid-sale/__tests__/paid-entry.test.ts ← V1·V4 — 케이스 14개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 13<br>테스트 이름: 제목 21개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 21개 = 케이스 21개, 모두 V·결함 종류 대응(it.each 는 표 행마다 하나로 셈)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 일부 · `unlockReport` 첫 문장이 `paidCheckoutRejection(formData.get("locale"))` 이고 `readLocale` 보다 앞(코드 확인). 동작 확인은 batch 5 뒤 TC-060 몫<br>V3 · static 래퍼 5개 명령 green(sha b417359 위 작업트리) | skip: `unlockReport` 한 함수의 첫 문장만 더함. 호출처는 결제 폼 하나라 관계 조회가 필요 없음 | 해당 없음: 이 batch 는 새 테스트를 쓰지 않음. 거절 동작의 빨간불은 TC-060 이 잡음 | 테스트: 새로 쓴 테스트 없음 |
| 3 | V2 미확인 · integration test/acceptance/seo-geo-aeo/golden-private.test.ts (TC-010). 래퍼가 `--exclude '**/acceptance/**'` 로 CIC-0001 만 돌려 이 골든은 이 batch 에서 안 돌았음(gate: 미실행 — 래퍼 밖, CIC-0002 몫). 코드로는 한국어에서 `omitPaidOffer` 가 항상 false 라 렌더 출력이 같음<br>V3 · static 래퍼 5개 명령 green(sha e238fe0 위 작업트리)<br>코드 확인: 결과 페이지 `Paywall` 은 `!omitPaidOffer &&` 뒤, `GenderPick` 은 `view === "pick" && !omitPaidOffer &&` 뒤. 궁합 페이지 `Paywall` 은 `!omitPaidOffer &&` 로 감쌈. 영어는 `LockedMatchHero` 그대로 | skip: 두 page.tsx 는 export 시그니처를 바꾸지 않음(기본 export 페이지 본문만 수정). 호출처 관계 조회 불필요 | 해당 없음: 새 테스트를 쓰지 않음. 영어 생략의 빨간불은 batch 5 이후 TC-060 이 잡고, 한국어 회귀는 TC-010 이 잡음 | 테스트: 새로 쓴 테스트 없음<br>주석 문체: 직역·의인화·자리 0건 (주석 추가 없음) |
| 4 | V2 미확인 · integration test/acceptance/seo-geo-aeo/golden-private.test.ts (TC-010). 래퍼가 CIC-0001 만 돌려 이 골든은 이 batch 에서 안 돌았음(gate: 미실행 — 래퍼 밖, CIC-0002 몫). 코드로는 `publicPath` 가 한국어에서 `localePath` 와 같은 문자열을 냄(`public-path.ts:5` 는 비어 있지 않은 rest 를 그대로, `config.ts:43` 도 같음. 호출 인자는 모두 `/` 로 시작)<br>V3 · static 래퍼 5개 명령 green(sha b1248ff 위 작업트리)<br>코드 확인: `localePath(` 호출 10곳을 `publicPath(` 로 교체(actions.ts 4, result page 1, match page 2, ShareBar 1, InviteLink 1·import 교체) | skip: 바꾼 것은 호출 교체와 import 뿐이고 export 시그니처는 그대로. `localePath` 자체는 건드리지 않음(호출처 30곳 이상 중 이 batch 의 10곳만) | 해당 없음: 새 테스트를 쓰지 않음. 한국어 주소 회귀는 TC-010 이, 영어 주소는 batch 5 이후 TC-059 가 잡음 | 테스트: 새로 쓴 테스트 없음<br>주석 문체: 직역·의인화·자리 0건 (주석 추가 없음) |
| 5 | V1 미확인 · integration integration_test/acceptance/seo-geo-aeo/paid-block.test.ts (TC-060·061)·english-public.test.ts (TC-059). 래퍼가 CIC-0001 만 돌려 이 인수 시험은 이 batch 에서 안 돌았음(gate: 미실행 — 래퍼 밖, 메인이 CIC-0002 로 돌림). 059 는 미결 사안(대역 저장소 아이디 "saved")이 남음<br>V3 · static 래퍼 5개 명령 green(sha 129832c 위 작업트리)<br>V4 · static 두 module 파일과 test/·integration_test/ 는 이 batch 가 건드리지 않음<br>코드 확인: 네 함수 몸체 채움. 시그니처·반환 모양은 스텁과 같고 인수 시험의 호출(`createFreeResultForTest({birthDate, locale})`, `unlockReportFormForTest({product, subjectId, locale})`, `runUnlockReportForTest({formData})`)과 맞음. `vi.spyOn(purchase, "paymentAdapter"/"isUnlocked")` 로 대체하고 finally 에서 mockRestore | skip: 스텁 몸체 채움이라 export 시그니처 변경 없음. 호출처는 인수 시험 둘뿐 | 해당 없음: 새 테스트를 쓰지 않음(시험 진입점 몸체). 동작의 빨간불은 인수 TC-059·060 이 잡음 | 테스트: 새로 쓴 테스트 없음<br>주석 문체: 직역·의인화·자리 0건 |

### 6.1 메인이 batch 5 뒤에 돌린 인수 시험 (sha e351a66)

- TC-seo-geo-aeo-010 통과(`test/acceptance/seo-geo-aeo/golden-private.test.ts`). V2 충족.
- TC-seo-geo-aeo-061 통과(`integration_test/acceptance/seo-geo-aeo/paid-block.test.ts`).
- TC-seo-geo-aeo-060 실패. 첫 실패 단언은 "한국어 결과의 구매 진입점 수: expected 0 to be >= 1" 이다. 원인은 대역 저장소다. 시드 결과 `r-seo` 는 입력에 성별이 없고 시험 요청에 소유자 쿠키가 없어 지금 한국어 결과 화면이 원래 결제 구획을 그리지 않는다(`genderPickView` 가 `paywall`·`pick` 둘 다 아님). 한국어는 `omitPaidOffer` 가 항상 거짓이라 이 task 의 분기와 무관하다. TC-010 골든이 한국어 HTML 이 그대로임을 함께 보인다.
  - 같은 TC 의 나머지 단언은 임시 탐침(커밋 안 함, 지움)으로 따로 돌려 맞음을 봤다. 한국어 결제 시작은 구매 기록 1·대행사 호출 2로 진행됐다. `en`·`null`·`""` 는 `{error:"paid_locale_closed"}` 에 구매 기록 0·대행사 호출 0이다. 영어 일곱 화면(홈·생년월일 입력·결과·궁합·초대·유형·첫 해설 글)의 `countPaidEntryPoints` 는 모두 0이다. 한국어 궁합 `m-seo` 는 `#paywall`·결제 폼·하단 구매 바가 하나씩이다.
- TC-seo-geo-aeo-059 실패: "결과 렌더 expected 'not_found' to be 'ok'". 미결 사안대로 대역 저장소 `saveReading`·`saveMatch` 가 아이디 `"saved"` 를 내지만 `getReading`·`getMatch` 는 그 아이디를 모른다.
- 이전 에픽 인수 시험(`test/acceptance`·`integration_test/acceptance` 에서 seo-geo-aeo 를 뺀 44파일): 199 통과·2 실패. 실패 둘은 `support-ux-copy`·`support-ux-registry` 로 base 에서 이미 실패하던 것과 같다(`impl/TASK-0a.md` 6.1). cut base 를 따로 체크아웃해 돌리는 것은 권한에 막혀 하지 못했다.
- seo-geo-aeo 의 다른 실패(사이트맵·robots·llms·기록 검사기·공개 페이지 수 등)는 TASK-7·8·9 몫이라 이 task 가 다루지 않는다.

### 6.2 오케스트레이터 후속 (2026-10-29)

- 병합: `origin/epic/seo-geo-aeo` 를 병합했다(adca1a3). 에픽 브랜치의 인수 테스트가 테스트 계획 원문대로 고쳐져 들어왔다.
- 원인: 6.1 에 적은 것과 같고 구현이 아니라 대역 저장소 쪽이다. 병합 뒤 TC-060 의 첫 실패는 `한국어 결과의 구매 진입점 수: expected 0 to be greater than or equal to 1` 이다. `r-seo` 의 입력이 `{ date: "1990-05-15" }` 뿐이라 성별이 없다. 결과 페이지는 `genderPickView` 가 `paywall` 이 되어야 결제 구획을 그리는데 성별이 없고 소유자 쿠키도 없으면 `none` 이라 구획이 없다. 한국어 결과 HTML 에서 `paywall`·`data-gender-pick`·`productId`·`pay=failed` 가 모두 0건임을 임시 탐침으로 확인했다(탐침 파일은 지움). 궁합 페이지는 성별과 무관해 결제 구획을 그린다.
- 반증: 시험 쪽 대역을 임시로 `{ date: "1990-05-15", gender: "male" }` 로 바꿔 돌리면 TC-060 과 TC-061 이 모두 통과한다(바꾼 것은 되돌렸고 커밋하지 않았다). 선택자(`PAID_ENTRY_SITES`)와 구현은 맞다.
- TC-059 도 6.1 과 같은 원인으로 실패한다(`결과 렌더 : expected 'not_found' to be 'ok'`). 대역 저장소 `saveReading` 이 아이디 `"saved"` 를 내지만 `getReading` 은 그 아이디를 모른다.
- 고친 파일: 없음. 인수 테스트와 대역은 QA 소유라 손대지 않았다. 구현 쪽에서 맞출 길은 없다(성별 없는 결과에 결제 구획을 그리면 기존 한국어 화면이 바뀐다). 대역 `readingOf` 에 성별을 더하고 `saveReading`·`saveMatch` 가 낸 아이디를 `getReading`·`getMatch` 가 알도록 QA 가 고쳐야 한다.
- 명령별 결과: TC-061 통과, TC-010(골든) 통과(전체 실행에서 실패 목록에 없음), TC-060·059 실패(위 원인). `vitest run --exclude '.worktrees/**' --exclude '**/node_modules/**'` 는 184파일 중 17파일 실패, 1745건 중 35건 실패 1710건 통과다. 실패 35건은 TC-059·060과 TASK-7·8·9 몫(사이트맵·robots·llms·기록 검사기 등) 및 base 에서 이미 실패하던 `support-ux-*` 둘이다. `corepack pnpm typecheck` 통과. `corepack pnpm --filter @crossfate/web lint` 오류 0 경고 2(기존 두 건).

## N. Notes

- 커밋 메시지 초안(한국어. 끝의 Co-Authored-By 줄은 오케스트레이터 지침을 따릅니다):
  1. `feat: 유료 판매 판정과 결제 화면 링크 패턴을 채우고 옛 결제 주소 상수를 걷어냄` (B1)
  2. `feat: unlockReport 가 영어와 언어 없는 요청을 첫 문장에서 거절하게 함` (B2)
  3. `feat: 영어 결과·궁합에서 구매하지 않았으면 유료 안내와 결제 자리를 그리지 않음` (B3)
  4. `fix: 결과를 만든 뒤 이동과 초대·궁합·공유 주소를 언어별 공개 경로로 냄` (B4)
  5. `test: 영어 무료 흐름과 결제 시작 시험 진입점 몸체를 채움` (B5)
- 영어 locale 이 결제 복귀 쪽에 닿는 길(고치지 않고 사실만. 웨이브 1 S5): `confirmPayment`(`actions.ts:167`)는 `isEnabledLocale(input.locale)` 이 참이면 그 locale 로 `paymentAdapter().confirm` 을 부릅니다. `/api/payment/return/[locale]/[productId]/[targetId]/route.ts:24` 의 GET 도 `isEnabledLocale` 만 검사해 영어가 통과합니다. 둘 다 이번 거절(`unlockReport` 첫 문장) 밖입니다. 영어 화면에는 결제 폼이 없어 정상 경로로는 닿지 않습니다. PR 본문에 같은 사실을 적어 해외 출시 에픽이 결제를 열 때 가드 위치를 정하게 합니다.
- 영어 문구 빈 키는 채우지 않습니다(웨이브 1 L10. 빈 값 0건). `type/[slug]/page.tsx` `DOMAIN_ORDER` 의 한국어 자리 의심은 PR 본문에 옮깁니다.
- UI 명세 표: 없음. 화면 문구와 배치를 새로 정하는 task 가 아니라 영어 응답에서 기존 구획을 빼는 task 입니다. brief 5.5 `en` 상태와 대조하면 결제 화면 자리 하나를 빼고 아래 구획이 당겨지며 대체 문구가 없고 체계 비교 접힘은 유지되고 한국어 default 는 지금 코드 그대로여서 일치합니다. 다르게 간 곳은 판정 요약의 `data-` 속성 미사용과 `GenderPick` 포함입니다.

## 6.3 오케스트레이터 후속 2 (2026-10-29, TC-059·060 닫힘)

- 대역 저장소 결함은 QA 몫으로 에픽 브랜치에서 고쳤다(PR #179 머지). 결과 `r-seo` 에 성별을 넣었고 저장한 결과·궁합을 같은 시험 안에서 다시 읽게 했다. 결과 골든(TC-010)은 에픽 전 코드 c19c19d 에서 새 대역으로 다시 만들었다. 스텁 대상에서는 TC-059·060·061 이 여전히 실패해 red-first 가 유지된다.
- 6.1·6.2 의 "TC-059·060 실패" 는 이 고침 전 기록이다. 에픽 브랜치(TASK-9 머지 뒤 0a16f22)를 이 브랜치에 병합했다(병합 커밋 f7bd528). 앞선 regression 기록(head 15e203c)의 `ratchet_red` 는 TC-011·012 였고 TASK-9 구현이 이 브랜치에 없어서였다. 병합 뒤 둘 다 통과한다.
- V1·V3 CIC-0002 TC 별 결과(base `origin/epic/seo-geo-aeo` 0a16f22 와 이 PR f7bd528 에서 같은 명령 `corepack pnpm exec vitest run test/acceptance integration_test/acceptance --exclude '**/node_modules/**' --reporter=json` 을 돌려 TC 단위로 비교. 오케스트레이터가 별도 worktree 에서 base 를 돌렸다):

| TC | base | 이 PR |
|---|---|---|
| TC-seo-geo-aeo-059 | failed | passed |
| TC-seo-geo-aeo-060 | failed | passed |
| TC-seo-geo-aeo-061 | failed | passed |
| 그 밖의 TC 53개 | 같음 | 같음 |

  seo-geo-aeo TC 56개 가운데 base 통과 24 · 이 PR 통과 27 이다. base 에서 통과하던 TC 가 이 PR 에서 실패로 바뀐 것은 0개다. 이전 에픽(open-to-unlock·fortune-calendar·result-expectation-gap) 결제 TC 도 같은 실행에 들어 있고 base 와 결과가 같다. TC-010(골든)은 양쪽 모두 통과다.
- V4 `unlockReport` 폼 표:

| 부르는 곳 | 폼 컴포넌트 | `name="locale"` 칸 |
|---|---|---|
| `app/[locale]/result/[id]/page.tsx` 의 `Paywall action={unlockReport}` | `components/premium/CheckoutForm.tsx` | 있음(184행 hidden input) |
| `app/[locale]/match/[id]/page.tsx` 의 `Paywall action={unlockReport}` | `components/premium/CheckoutForm.tsx` | 있음(같은 컴포넌트) |

  두 곳 모두 `Paywall` 을 거쳐 같은 `CheckoutForm` 으로 제출한다. 결제 화면 자리는 `omitPaidOffer` 가 참이면 렌더하지 않고 CSS 숨김을 쓰지 않는다.
- Refs: PR 본문 67행 `Refs: TASK-seo-geo-aeo-6`. 구현 커밋 b417359~e351a66 은 트레일러가 없고 PR 본문 Refs 로 덮는다(판정 입력은 트레일러와 PR 본문의 합집합이다).
- 같은 런타임 검토: 이 task 는 `risk: high` 이고 워커와 독립 검토가 모두 claude 런타임이다(교차 런타임 아님). 판정 이력에 그대로 남긴다.
