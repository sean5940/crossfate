<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-08
last-reviewed: 2026-10-08
status: active
epic-key: payment-launch
task-id: TASK-3
input-docs:
  - .planning/epics/payment-launch/brief.md
  - .planning/epics/payment-launch/tasks/TASK-3.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-3 결제하기를 누르면 포트원 결제창이 열리고 결제가 확인되면 리포트와 계약 내용 화면이 나온다

## 판정 요약

- 만드는 것: 결제 어댑터를 "준비 + 확인" 두 단계로 바꾸고 포트원 V2 를 `fetch` 와 Web Crypto 만으로 붙인다(서버 SDK 의존 없음). 결제 확인 판정(상태·금액·통화·대상·채널)과 중복 기록 방지는 Next 런타임 없이 도는 순수 모듈로 빼서 단위 테스트한다. 브라우저 결제창 호출, 모바일 복귀 라우트, 웹훅 라우트, 결제 직후 계약 내용 구획을 더한다. 포트원 비밀값이 하나도 없으면 지금의 개발용 어댑터가 그대로 쓰인다.
- 지금 판정할 것:
  1. 서버 SDK 대신 직접 구현: `@portone/server-sdk` 를 쓰지 않는다. 결제 조회는 `fetch`(`Authorization: PortOne <secret>`)로 하고 웹훅 서명은 Standard Webhooks HMAC-SHA256 을 Web Crypto 로 직접 검증한다. 근거는 1절 A1이다. 이 저장소의 `lib/ownership.ts` 가 같은 Web Crypto HMAC 를 이미 workerd 에서 쓴다. 새 의존성은 브라우저 SDK(`@portone/browser-sdk`) 하나뿐이다.
  2. 비밀값 부분 설정은 fail-closed: 네 값(`PORTONE_API_SECRET`, `PORTONE_WEBHOOK_SECRET`, `PORTONE_STORE_ID`, `PORTONE_CHANNEL_KEY`) 중 일부만 있으면 개발용 어댑터로 물러서지 않고 결제를 거절한다. 하나도 없을 때만 개발용 어댑터다. 비밀 하나를 빠뜨려 운영에서 리포트가 공짜로 열리는 사고를 막으려는 규칙이다. task 에는 없던 결정이다.
  3. 채널 종류 검사: 기본은 `LIVE` 채널 결제만 기록한다. 테스트 채널 결제(V4·V5)는 `PORTONE_CHANNEL_TYPE=TEST` 를 `.dev.vars` 에 둔 프리뷰에서만 받는다. 포트원 공식 예시도 이 검사를 둔다.
  4. storeId·channelKey 는 공개값이지만 빌드에 굽지 않는다. 서버가 런타임 환경에서 읽어 결제 준비 응답으로 브라우저에 준다(`NEXT_PUBLIC_` 을 쓰지 않고 `.env.production` 에도 넣지 않는다). 프리뷰 테스트값은 `.dev.vars`(gitignore)에 둔다. 운영 값은 실계약 뒤 `wrangler.jsonc` 의 `vars` 로 올릴지 그때 정한다.
  5. `/api/*` 는 기본 언어 rewrite(`i18n/config.ts` 의 `defaultLocaleRewrites`)에 걸려 `/ko/api/*` 로 돌려진다. 웹훅·복귀 라우트가 닿도록 `api` 를 예외 목록에 더한다. task 의 영향 모듈 추정에 없던 파일 수정이다.
  6. task 추정과 다른 점: `Paywall.tsx` 는 고치지 않는다. 결제 버튼과 폼은 자식 `premium/CheckoutForm.tsx` 에 있어 거기서 SDK 를 부른다.
  7. 이미 결제 기록이 있는 대상에 다른 결제 아이디가 또 들어오면(중복 결제) 첫 결제 기록을 덮지 않고 로그만 남긴다. 자동 취소는 TASK-4(환불) 몫이다.
  8. 배치 6(문구)은 파일이 9개(ui.json 9개 언어)라 5개 상한을 넘는다. 한 키 묶음을 9개에 같이 넣지 않으면 한국어 기준 타입 검사(`i18n/messages.ts`)가 바로 깨져 중간 커밋이 빨개진다. 예외로 한 batch 에 둔다.
- 남은 위험:
  - V4·V5 는 `device` 게이트뿐이다. 포트원 계정과 테스트 채널 키가 없으면 돌릴 수 없다. 사람이 결제창을 끝까지 눌러야 한다. 배치 1~8 의 코드와 단위 검증은 키 없이 끝난다.
  - 포트원 결제 조회 응답의 필드 이름(`amount.total`, `currency`, `channel.type`, `customData`, `transactionId`)은 공식 예시와 문서 기준이다. 실제 응답 모양은 V4 에서 처음 확인된다. 배치 1 의 테스트 값이 실응답과 어긋나면 V4 에서 드러난다.
  - 웹훅 시크릿은 `whsec_` 접두어가 붙은 base64 로 가정한다(서버 SDK 소스 근거). 콘솔이 주는 실물 모양은 V4 전에 확인한다.
  - 모바일 복귀 경로는 포트원이 `redirectUrl` 에 `paymentId` 쿼리를 붙인다는 문서 설명에 기댄다. V5 에서 실제로 확인한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| Q1 PG 선택: 테스트 채널을 어느 PG 로 만들지 | 사용자 | 권고는 토스페이먼츠 테스트 채널이다(포트원 공식 예시가 pg=toss 이고 이 코드는 PG 에 매이지 않는다). 가맹 PG 와 점술 콘텐츠 가맹 가능 여부(brief Q1)는 별개로 계속 열려 있다 |
| 포트원 계정·테스트 채널 키 | 사용자 | 포트원 콘솔에서 Store ID, 채널 키, V2 API Secret, 웹훅 시크릿(테스트 모드)을 받아 `apps/web/.dev.vars` 에 넣는다. 이게 있어야 V4·V5 를 돌린다. 배치 1~8 은 키 없이 진행할 수 있다 |
| 계약 내용 화면: 별도 페이지 vs 리포트 안 구획 | 사용자 | 권고는 리포트 맨 위 구획과 인쇄 버튼이다. 이 문서는 구획으로 설계했다(1절 A5). 별도 페이지를 원하면 배치 8b 를 라우트 신설로 바꿔야 한다 |
| 모바일 복귀 주소 모양 | 사용자 | 권고는 `/api/payment/return/{locale}/{productId}/{targetId}` 로 돌아와 서버가 확인한 뒤 결과·궁합 화면으로 303 이동하는 모양이다. 생년월일은 들어가지 않고 아이디만 쓴다. 결과 화면의 robots noindex 는 그대로다. 다른 모양을 원하면 배치 5·7 이 바뀐다 |
| 결제 시각 출처 | 사용자 | 구매 기록의 `paid_at`(기록한 시각)을 쓴다. PG 승인 시각을 따로 저장하려면 열 추가 이관이 필요해 이 task 밖이다. 웹훅이 늦게 처리되면 화면 시각이 승인보다 늦을 수 있다. 이대로 가도 되는지 확인이 필요하다 |
| 새 의존성 `@portone/browser-sdk` | 사용자 | 브라우저에서 결제창을 열려면 필요하다(CDN 스크립트 대안은 외부 스크립트 로딩이라 배제했다). 추가 승인이 필요하다 |
| 웹훅 URL 등록과 수신 시험 | 사용자 | 콘솔에 웹훅 URL(`https://<주소>/api/payment/webhook`)을 등록해야 실제 웹훅이 온다. localhost 프리뷰에서 받으려면 터널이 필요하다. V4 필수 조건은 아니고 선택 확인이다 |

## 1. 가정·전제

- A1 (서버 SDK 없이 Workers 에서 도는가): 조회는 표준 `fetch` 한 번이다. 웹훅 서명은 Standard Webhooks 규격이다. 헤더는 `webhook-id`·`webhook-timestamp`·`webhook-signature` 이다. 서명 대상은 `{id}.{timestamp}.{본문 원문}` 이다. 키는 `whsec_` 뒤 base64 를 해독한 값이다. 알고리즘은 HMAC-SHA256 이다. 헤더 값은 `v1,<base64>` 가 공백으로 여럿 이어질 수 있다. 타임스탬프 허용 오차는 5분이다. 포트원 서버 SDK 소스(`javascript/src/webhook.ts`)도 `crypto.subtle` 과 `atob` 만 쓴다. 그래서 SDK 자체가 workerd 에서 돌 가능성은 높다. 그래도 SDK 는 결제·빌링 전체 생성 클라이언트를 끌어오므로 번들이 커진다. 필요한 것은 조회 한 번과 서명 검증 약 30줄뿐이라 직접 쓴다. 웹훅 본문은 신뢰하지 않는다. `paymentId` 만 뽑아 항상 결제 조회 API 로 다시 확인한다(포트원 문서가 안내하는 두 전략 중 하나다). 서명 검증은 위조 요청이 바깥 호출을 일으키기 전에 걸러내는 첫 관문이다.
- A2 (결제 확인 기준): 서버가 포트원 조회 응답으로만 판정한다. 브라우저가 보낸 금액·상태는 쓰지 않는다. 아래를 모두 만족해야 기록한다. 상태가 `PAID` 일 것. 금액 `amount.total` 이 상품 가격과 같을 것. 통화가 `KRW` 일 것. 채널 종류가 기대값(기본 `LIVE`)일 것. `customData`(JSON `{p: 상품 아이디, t: 대상 아이디}`)가 읽히고 상품 아이디가 실재할 것. 브라우저 확인 경로에서는 브라우저가 말한 상품·대상이 `customData` 와 같을 것. 조회한 `id` 가 요청한 `paymentId` 와 같을 것. 하나라도 어긋나면 기록하지 않고 사유 코드를 돌려준다.
- A3 (멱등): 브라우저 확인과 웹훅은 같은 확인 함수를 부른다. 같은 대상·상품에 이미 같은 `paymentId` 가 기록돼 있으면 쓰지 않고 `already` 를 돌려준다. 저장소는 `unique(product_id, target_id)` upsert(TASK-2)라 동시에 들어와도 행은 하나다. 같은 대상에 다른 `paymentId` 의 결제 기록이 있으면 중복 결제로 보고 덮지 않는다. 무료 기간 기록(`settled = 0`, 결제 아이디 없음)이 있는 대상에 정상 결제가 들어오면 결제 기록으로 승격한다.
- A4 (대상 묶기): 결제 준비 서버 액션이 `paymentId` 를 Web Crypto(`crypto.randomUUID()`)로 만든다. `customData` 에 상품·대상을 넣어 브라우저에 준다. 브라우저가 `customData` 를 바꿔 다른 대상에 결제해도 금액은 그 상품 가격으로 검증되고 결제된 그 대상이 열릴 뿐이라 얻는 이득이 없다. 이미 열린 대상(`isUnlocked`)은 준비 단계에서 거절해 이중 결제를 줄인다.
- A5 (컨테이너 대안): 계약 내용 화면은 (a) 리포트 안 구획 (b) 별도 라우트(`/receipt/...`) (c) 모달 중 하나다. (a) 로 간다. 결제 직후 같은 화면에서 리포트와 함께 보여야 "교부"가 자연스럽다. 결과·궁합 화면은 이미 아이디 링크만 알면 열리므로 (b) 가 접근 통제를 더하지 않는다. 라우트와 noindex 설정만 늘어난다. 모달은 인쇄·저장과 맞지 않아 배제한다. 구획은 접지 않고 리포트 맨 위에 펼쳐 둔다. 저장은 인쇄(PDF 로 저장 포함) 버튼과 인쇄 전용 CSS 로 한다. 이미지 저장은 하지 않는다.
- A6 (개발용 어댑터 유지): 네 값이 모두 없으면 `devAdapter` 를 쓴다. 개발용 `prepare` 는 즉시 열기를 지시한다. 개발용 `confirm` 은 현재 `charge` 와 같은 일(`recordPurchase(..., null, false)`)을 한다. `unlockReport` 의 동작은 개발용 어댑터에서 지금과 같다.
- A7 (비밀값 읽기): `lib/ownership.ts` 의 `OWNER_SECRET` 읽기와 같은 방식이다. `getCloudflareContext().env` 를 먼저 보고 없으면(Worker 밖) `process.env` 를 본다. 이 저장소 `wrangler.jsonc` 의 `compatibility_date` 가 2025-03-01 이라 `process.env` 에 바인딩이 자동으로 채워진다고 가정하지 않는다.
- A8 (이번에 안 하는 것): 환불·취소 웹훅 처리(`Transaction.Cancelled` 등)는 받아서 200 으로 넘긴다(TASK-4). 가상계좌(`VIRTUAL_ACCOUNT_ISSUED`)는 `PAID` 가 아니라 기록하지 않는다. 해외 결제와 약관 개정도 이번 범위가 아니다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/payment/verify.ts` | 신규 | 포트원 조회 응답을 기록할지 판정하는 순수 함수와 `customData` 만들기·읽기(V1) | read |
| `apps/web/lib/payment/settle.ts` | 신규 | 판정을 통과한 결제를 저장소에 멱등으로 기록하는 순수 모듈(저장소를 인자로 받는다, V2) | read |
| `apps/web/lib/__tests__/payment.test.ts` | 신규 | V1·V2 단위 테스트 | read |
| `apps/web/lib/payment/webhook.ts` | 신규 | Standard Webhooks 서명 검증(Web Crypto)과 웹훅 본문에서 `paymentId` 뽑기 | read |
| `apps/web/lib/payment/portoneClient.ts` | 신규 | `fetch` 로 결제 조회(`GET https://api.portone.io/payments/{id}`) | read |
| `apps/web/lib/__tests__/paymentWebhook.test.ts` | 신규 | 서명·타임스탬프·본문 변조·알 수 없는 type 무시 단언과 조회 클라이언트(가짜 fetch) | read |
| `apps/web/i18n/config.ts` | 수정 | `defaultLocaleRewrites` 의 예외 목록(`keep`)에 `api` 추가 | qmd, read |
| `apps/web/lib/__tests__/i18n.test.ts` | 수정 | `/api/payment/webhook` 이 언어 rewrite 에 안 걸린다는 단언 추가 | read |
| `apps/web/lib/payment/config.ts` | 신규 | 환경 값에서 `dev` / `portone` / `misconfigured` 를 고르는 순수 함수 | read |
| `apps/web/lib/__tests__/paymentConfig.test.ts` | 신규 | 값이 0개·4개·일부일 때의 선택과 채널 종류 기본값 | read |
| `apps/web/lib/purchase.ts` | 수정 | `PaymentAdapter` 를 `prepare`/`confirm` 으로 바꾸고 포트원 어댑터와 환경 읽기를 더한다. `live`·`notice` 는 유지한다 | qmd, read |
| `apps/web/app/actions.ts` | 수정 | `unlockReport` 가 어댑터 `prepare` 결과를 따른다. `confirmPayment` 서버 액션과 `FormState.checkout` 을 더한다 | qmd, read |
| `apps/web/.env.example` | 수정 | 포트원 값 이름과 "비밀은 wrangler secret, 프리뷰는 .dev.vars" 안내 | read |
| `apps/web/app/api/payment/webhook/route.ts` | 신규 | 웹훅 수신(POST). 서명 검증 뒤 확인 함수 호출 | read |
| `apps/web/app/api/payment/return/[locale]/[productId]/[targetId]/route.ts` | 신규 | 모바일 결제창 복귀(GET). 확인 뒤 결과·궁합 화면으로 303 | read |
| `apps/web/i18n/ko/ui.json` | 수정 | 결제 오류·계약 내용 문구 키(기준 타입) | read |
| `apps/web/i18n/en/ui.json` | 수정 | 같은 키 | read |
| `apps/web/i18n/ja/ui.json` | 수정 | 같은 키 | read |
| `apps/web/i18n/zh-hans/ui.json` | 수정 | 같은 키 | read |
| `apps/web/i18n/zh-hant/ui.json` | 수정 | 같은 키 | read |
| `apps/web/i18n/th/ui.json` | 수정 | 같은 키 | read |
| `apps/web/i18n/vi/ui.json` | 수정 | 같은 키 | read |
| `apps/web/i18n/id/ui.json` | 수정 | 같은 키 | read |
| `apps/web/i18n/ar/ui.json` | 수정 | 같은 키 | read |
| `apps/web/components/premium/CheckoutForm.tsx` | 수정 | 결제 준비 결과로 포트원 결제창을 열고 반환값으로 확인 액션을 호출한다. 복귀 쿼리의 실패 표시도 맡는다 | qmd, read |
| `apps/web/package.json` | 수정 | `@portone/browser-sdk` 의존성 추가 | read |
| `pnpm-lock.yaml` | 수정 | 위 의존성 반영(저장소 루트) | read |
| `apps/web/lib/receipt.ts` | 신규 | 구매 기록 + 상품 + `BUSINESS` 로 계약 내용 줄을 만드는 순수 함수(KST 변환·빈값 처리) | read |
| `apps/web/lib/__tests__/receipt.test.ts` | 신규 | 계약 내용 줄 단위 테스트(V4 의 화면 내용 부분) | read |
| `apps/web/components/premium/PurchaseReceipt.tsx` | 신규 | 계약 내용 구획과 인쇄 버튼 | read |
| `apps/web/components/PremiumReports.tsx` | 수정 | `LuckReportView`·`MatchReportView` 가 구매 기록을 받아 구획을 맨 위에 둔다 | qmd, read |
| `apps/web/app/[locale]/result/[id]/page.tsx` | 수정 | 구매 기록과 상품을 리포트 뷰에 넘긴다 | qmd, read |
| `apps/web/app/[locale]/match/[id]/page.tsx` | 수정 | 같은 일(궁합) | qmd, read |
| `apps/web/app/globals.css` | 수정 | 인쇄할 때 계약 내용 구획만 나오게 하는 `@media print` | read |

`apps/web/lib/db/types.ts`·`d1.ts`·`file.ts`(TASK-2 의 `recordPurchase` 선택 인자)는 그대로 쓴다. `BUSINESS` 는 `lib/legal.ts`(TASK-1)에서 읽기만 한다.

**손대지 말 것**:
- 포트원 비밀값이 없는 환경의 개발용 어댑터 동작(`settled` 거짓, `devNotice` 표시, 기록 `settled = 0`). 이게 V3 이다.
- `needConsent`(확인 칸 서버 검사), `isUnlocked`(이미 연 리포트는 다시 결제 안 함), 무료 기간 기록 `settled = 0` 이 열린 채인 것.
- 상품 아이디 `match-deep` 이름. 구매 기록이 이 값으로 저장돼 있다.
- `lib/db/*` 저장소 구현과 `Store` 인터페이스(TASK-2 가 끝낸 것). 한쪽만 바꾸지 않는 규칙이 걸려 있다.
- `apps/web/migrations/` 이관 파일. 열 추가가 필요 없는 설계다.
- 환불·약관 개정(TASK-4·5), 해외 결제, 가상계좌.
- `lib/ownership.ts` 의 `OWNER_SECRET` 읽기 코드(읽기 방식은 따라 하되 고치지 않는다).
- `.env.production`. 이번에는 결제 값을 넣지 않는다.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 결제 확인 판정과 멱등 기록(순수 모듈) | `apps/web/lib/payment/verify.ts`, `apps/web/lib/payment/settle.ts`, `apps/web/lib/__tests__/payment.test.ts` | `corepack pnpm test`(payment.test.ts), `corepack pnpm typecheck`. 판정 순서·경계값·null 빈값을 새로 쓰므로 새 테스트 파일이 포함돼 있다 |
| 2 | 웹훅 서명 검증과 포트원 조회 클라이언트 | `apps/web/lib/payment/webhook.ts`, `apps/web/lib/payment/portoneClient.ts`, `apps/web/lib/__tests__/paymentWebhook.test.ts` | `corepack pnpm test`(paymentWebhook.test.ts), `corepack pnpm typecheck`. 타임스탬프 허용 오차 경계를 새로 쓰므로 테스트가 포함돼 있다 |
| 3 | `/api` 경로를 언어 rewrite 에서 제외 | `apps/web/i18n/config.ts`, `apps/web/lib/__tests__/i18n.test.ts` | `corepack pnpm test`(i18n.test.ts), `corepack pnpm typecheck` |
| 4 | 결제 어댑터 준비·확인 두 단계와 서버 액션 | `apps/web/lib/payment/config.ts`, `apps/web/lib/__tests__/paymentConfig.test.ts`, `apps/web/lib/purchase.ts`, `apps/web/app/actions.ts`, `apps/web/.env.example` | `corepack pnpm test`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`. 그리고 `corepack pnpm dev` 뒤 `node scripts/smoke.mjs http://localhost:3000` 의 「유료 리포트」 단계(V3 회귀) |
| 5 | 웹훅 라우트와 모바일 복귀 라우트 | `apps/web/app/api/payment/webhook/route.ts`, `apps/web/app/api/payment/return/[locale]/[productId]/[targetId]/route.ts` | `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`(라우트가 빌드에 잡히는지). 판정 로직은 1·2 에서 테스트했으므로 이 batch 는 얇은 연결이다 |
| 6 | 결제 오류·계약 내용 문구 키(9개 언어) | `apps/web/i18n/ko/ui.json`, `apps/web/i18n/en/ui.json`, `apps/web/i18n/ja/ui.json`, `apps/web/i18n/zh-hans/ui.json`, `apps/web/i18n/zh-hant/ui.json`, `apps/web/i18n/th/ui.json`, `apps/web/i18n/vi/ui.json`, `apps/web/i18n/id/ui.json`, `apps/web/i18n/ar/ui.json` | `corepack pnpm typecheck`(한국어 기준 타입이라 빠진 키가 있으면 걸린다), `corepack pnpm test`. 파일이 9개라 상한을 넘는다(판정 요약 8번 예외) |
| 7 | 결제창 열기(브라우저 SDK) | `apps/web/components/premium/CheckoutForm.tsx`, `apps/web/package.json`, `pnpm-lock.yaml` | `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`, 개발용 어댑터로 `node scripts/smoke.mjs http://localhost:3000` 회귀(V3). 결제창 동작은 V4·V5 |
| 8a | 계약 내용 줄 만들기(순수) | `apps/web/lib/receipt.ts`, `apps/web/lib/__tests__/receipt.test.ts` | `corepack pnpm test`(receipt.test.ts). 단위 변환(UTC→KST)과 null 빈값을 새로 쓰므로 테스트가 포함돼 있다 |
| 8b | 계약 내용 구획과 인쇄 | `apps/web/components/premium/PurchaseReceipt.tsx`, `apps/web/components/PremiumReports.tsx`, `apps/web/app/[locale]/result/[id]/page.tsx`, `apps/web/app/[locale]/match/[id]/page.tsx`, `apps/web/app/globals.css` | `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`, 개발용 어댑터 smoke 회귀(`settled` 아닌 기록에는 구획이 없다) |

세부 지침(워커용):
- 배치 1 `verify.ts`: `verifyPayment(payment, ctx)` 를 낸다. `payment` 는 포트원 조회 응답에서 쓰는 필드만 타입으로 둔다(`id`, `status`, `transactionId`, `amount.total`, `currency`, `channel.type`, `customData`, `paidAt`). `ctx` 는 `{ paymentId, priceOf(productId): number | undefined, channelType: "LIVE" | "TEST", expected?: { productId, targetId } }` 이다. 결과는 `{ ok: true, record: { productId, targetId, paymentId, transactionId, amount, paidAt } }` 또는 `{ ok: false, code }` 이다. `code` 는 `not_paid | amount | currency | channel | custom_data | target | payment_id` 중 하나다. 판정 순서는 `payment_id` → `not_paid` → `custom_data` → `target` → `channel` → `currency` → `amount` 로 고정하며 테스트가 순서를 지킨다. `customData` 만들기·읽기(`encodeCustomData`, `decodeCustomData`)도 여기에 둔다. `decodeCustomData` 는 JSON 이 아니거나 모양이 틀리거나 상품 아이디가 `PRODUCT_IDS` 에 없으면 `null` 을 낸다. 이 모듈은 `@crossfate/narrate` 에서 `ProductId` 타입만 가져온다. Next 와 저장소는 import 하지 않는다.
- 배치 1 `settle.ts`: `settlePayment(store, record)` 를 낸다. `store` 는 `{ findPurchase, recordPurchase }` 두 함수만 요구하는 좁은 모양이다(실제 `Store` 가 그대로 맞는다). 이미 같은 `paymentId` 가 기록돼 있으면 `recordPurchase` 를 부르지 않고 `{ ok: true, status: "already" }` 를 낸다. 기록이 없거나 무료 기간 기록(`settled` 거짓, `paymentId` 없음)이면 `recordPurchase(productId, targetId, record.transactionId, true, { amount, paymentId })` 를 한 번 부른 뒤 `{ ok: true, status: "recorded" }` 를 낸다. 다른 `paymentId` 로 이미 결제 기록이 있으면 쓰지 않고 `{ ok: false, code: "duplicate_payment" }` 를 낸다.
- 배치 1 테스트(`payment.test.ts`): V1 네 경우를 둔다. 완료·1,000원·KRW·같은 대상이면 기록 가능이다. 금액 다름·상태가 `PAID` 아님·대상 아이디 다름은 각각 기록 안 함과 코드를 낸다. 통화 다름·채널 종류 다름·`customData` 없음·깨진 `customData` 도 둔다. 판정 순서도 단언한다. V2 는 가짜 저장소(함수 두 개와 행 목록)에 같은 `paymentId` 를 브라우저 확인 경로·웹훅 경로(`expected` 없음) 순서로 넣어 행이 1개이고 `recordPurchase` 호출이 1번임을 단언한다. 무료 기간 기록 승격과 다른 `paymentId` 중복 결제(덮지 않음)도 둔다.
- 배치 2 `webhook.ts`: `verifyWebhookSignature(secret, rawBody, headers, nowSeconds)` 는 A1 규격대로 `Promise<boolean>` 을 낸다. 키 해독 실패·헤더 누락·타임스탬프가 숫자 아님은 모두 거짓이다. 서명 비교는 `crypto.subtle.verify` 로 HMAC 을 검증해 직접 비교를 쓰지 않는다. `parseWebhookPayload(rawBody)` 는 `type` 이 `Transaction.Paid` 이고 `data.paymentId` 가 문자열이면 `{ paymentId }` 를 낸다. 그 밖의 type·모양은 `null` 이며 호출한 쪽이 200 으로 넘긴다. `portoneClient.ts`: `fetchPayment(paymentId, apiSecret, fetchImpl = fetch)` 는 `GET https://api.portone.io/payments/${encodeURIComponent(paymentId)}` 를 헤더 `Authorization: PortOne ${apiSecret}` 로 부른다. 404 는 `{ ok: false, retryable: false }` 이다. 5xx·네트워크 오류는 `retryable: true` 이다. 그 밖의 4xx 는 `retryable: false` 이다. 200 은 `{ ok: true, payment }` 이다. 테스트는 서명을 테스트 안에서 같은 규격으로 만든다(비밀은 `whsec_` + base64). 정상, 본문 한 글자 변조, 다른 비밀, 타임스탬프 5분 이내 경계와 초과, 서명 여럿 중 하나만 맞는 경우, 헤더 누락을 확인한다. 가짜 `fetch` 로 조회 클라이언트의 요청 주소·헤더와 상태 코드별 결과를 확인한다.
- 배치 3: `keep` 배열에 `"api"` 를 더한다. `/apiary` 같은 다른 첫 칸이 예외에 걸리지 않도록 기존 `(?:/|$)` 뒤따름 조건이 `api` 에도 걸리는지 확인한다. 테스트는 `/api/payment/webhook` 이 rewrite 에 안 걸리는 것과 `/apiary` 가 계속 걸리는 것을 단언한다.
- 배치 4 `config.ts`: `resolvePaymentConfig(env)` 는 `{ mode: "dev" }`, `{ mode: "portone", apiSecret, webhookSecret, storeId, channelKey, channelType }`, `{ mode: "misconfigured", missing: string[] }` 중 하나를 낸다. 빈 문자열은 없는 값으로 본다. `channelType` 은 `PORTONE_CHANNEL_TYPE` 이 정확히 `TEST` 일 때만 `TEST` 이고 그 밖에는 `LIVE` 이다. `purchase.ts` 는 환경을 읽어(A7) 이 함수에 넘긴다. 어댑터 모양은 `live`, `notice`, `prepare(input)`, `confirm(input)` 이다. 개발용 `prepare` 는 `{ ok: true, mode: "instant" }` 를 낸다. 포트원 `prepare` 는 `{ ok: true, mode: "window", checkout: { storeId, channelKey, paymentId, orderName, totalAmount, customData } }` 를 낸다. 막힌 어댑터(`misconfigured`)는 `{ ok: false }` 를 내고 화면에는 `errors.payUnavailable` 문구를 보인다. `confirm` 은 포트원 어댑터에서 `fetchPayment` → `verifyPayment` → `settlePayment` 순서이고 개발용에서는 기존 `charge` 와 같은 기록이다. `unlockReport` 는 consent 검사 → `isUnlocked` 검사 → `adapter.prepare` 순서다. `instant` 면 곧바로 `adapter.confirm` 으로 기록한 뒤 `revalidatePath` 를 부른다. `window` 면 `{ checkout }` 만 돌려준다. `confirmPayment` 서버 액션은 `{ paymentId, productId, targetId, locale }` 를 받아 `adapter.confirm` 을 부른다. 성공이면 `revalidatePath("/")`, 실패면 `errors.payFailed` 를 돌려준다. 문구는 모두 `errors` 사전에서 고른다(배치 6 키). `.env.example` 에는 값 이름 다섯 개를 주석과 함께 적되 값은 비워 둔다.
- 배치 5 웹훅 라우트: `POST` 이다. 본문은 `await request.text()` 원문으로 서명을 본다(JSON 으로 먼저 파싱하지 않는다). 설정이 `portone` 이 아니면 404 를 낸다. 서명이 틀리면 400 이다. `parseWebhookPayload` 가 `null` 이면 200 이다. 확인이 재시도할 만한 실패(`retryable`)면 500 을 내서 포트원이 다시 보내게 한다. 그 밖의 실패(금액 불일치 등)는 로그를 남기고 200 을 낸다. 성공과 `already` 도 200 이다. 복귀 라우트는 `GET` 이고 `params` 는 Promise 라 `await` 한다. `locale` 은 `isEnabledLocale` 로, `productId` 는 `findProduct` 로 검증하며 틀리면 404 다. 쿼리에 `code` 가 있거나(결제 실패·취소) `paymentId` 가 없으면 확인하지 않고 같은 화면으로 `?pay=failed` 를 붙여 303 으로 보낸다. 그 밖에는 확인한 뒤 성공이면 쿼리 없이 실패면 `?pay=failed` 로 303 이다. 이동 주소는 `localePath(locale, "/result/<id>")` 또는 `"/match/<id>"` 로 만들고 `targetId` 는 `encodeURIComponent` 로 감싼다. 열린 리다이렉트가 되지 않도록 이동 대상은 이 두 모양뿐이다.
- 배치 6: 필요한 키(한국어 기준이며 8개 언어는 같은 구조로 옮긴다)는 다음과 같다. `errors.payFailed`, `errors.payUnavailable`, `paywall.payFailedNote`(복귀 뒤 `?pay=failed` 일 때 표시), `paywall.paying`(확인 중), `receipt.title`, `receipt.company`, `receipt.product`, `receipt.amount`, `receipt.paidAt`, `receipt.paymentNo`, `receipt.delivery`, `receipt.withdrawal`, `receipt.contact`, `receipt.print`. 최종 목록은 워커가 7·8a·8b 의 실제 사용에 맞춰 확정한다. 이 목록 밖 키가 필요하면 같은 batch 에서 더하고 쓰이지 않는 키는 남기지 않는다. 사용자 노출 문구 규약(`docs/conventions.md` 7번)을 따른다. 철회 조건 문장은 기존 `paywall.withdrawalNote` 를 재사용하고 새로 쓰지 않는다.
- 배치 7 `CheckoutForm.tsx`: `state.checkout` 이 생기면(효과 안에서 결제 아이디별로 한 번만) `await import("@portone/browser-sdk/v2")` 로 `PortOne.requestPayment({ storeId, channelKey, paymentId, orderName, totalAmount, currency, payMethod: "CARD", customData, redirectUrl })` 를 부른다. `redirectUrl` 은 `${location.origin}/api/payment/return/${locale}/${product.id}/${targetId}` 이다. SDK 는 클라이언트 전용이라 정적 import 하지 않는다. 개발용 경로가 SDK 를 싣지 않게 하기 위해서다. 반환에 `code` 가 있으면 `errors.payFailed` 를 보인다(반환 `message` 는 PG 문구라 그대로 쓰지 않는다). `code` 가 없으면 `confirmPayment` 서버 액션을 호출한다. 성공이면 서버의 `revalidatePath` 로 화면이 리포트로 바뀐다. 확인 중에는 기존 `LoadingScreen` 을 덮는다. `useSearchParams` 의 `pay=failed` 이면 `paywall.payFailedNote` 를 폼 위에 표시한다. 통화 값은 설치된 SDK 버전의 타입이 허용하는 값(`KRW` 또는 `CURRENCY_KRW`)을 따른다. 서버 액션을 `CheckoutForm` 에 prop 으로 넘기는 현재 구조는 유지한다. `confirmPayment` 는 `actions.ts` 에서 직접 import 한다.
- 배치 8a `receipt.ts`: `receiptFields(purchase, product, business, locale)` 는 구매 기록이 `settled` 이고 `paymentId` 가 있으며 `refundedAt` 이 비었을 때만 줄 배열을 낸다. 아니면 `null` 이다. 줄은 상호(`business.company`), 상품명, 금액("1,000원" 형식), 결제 시각, 거래번호(`paymentId`), 제공 방법, 철회 조건, 문의처(`CONTACT_EMAIL`)이다. 결제 시각은 `paidAt` ISO 를 한국 시각 `YYYY-MM-DD HH:mm` 으로 바꾼다(한국어판 기준이라 `Asia/Seoul` 로 고정한다). 줄은 `{ key, value }` 로 `businessFooterFields` 와 같은 모양이다. 테스트는 정상 기록과 `settled` 거짓(무료 기간)·`paymentId` 없음·환불된 기록의 `null` 을 본다. UTC→KST 날짜 넘김 경계(UTC 15:00 이후가 다음 날)도 본다.
- 배치 8b: 구획은 결제 직후에도 다시 열어도 같은 줄을 보인다. 인쇄 버튼은 `window.print()` 만 부르는 작은 클라이언트 컴포넌트다. `globals.css` 의 `@media print` 는 계약 내용 구획 이외를 숨긴다(구획에 `data-print-area` 같은 표지를 둔다). 두 페이지는 이미 `findPurchase` 결과를 가지고 있으니 `purchase` 와 상품을 뷰에 넘기기만 한다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | unit | `lib/__tests__/payment.test.ts`: `verifyPayment` 에 포트원 응답 모양의 값을 넣는다. 완료·1,000원·KRW·같은 대상이면 `ok` 와 기록 값이 나온다. 금액 999/1001·상태 `READY`/`CANCELLED`·대상 아이디 불일치는 각각 `ok: false` 와 코드(`amount`/`not_paid`/`target`)가 나온다. `ok: false` 일 때 저장소 쓰기가 일어나지 않는 것은 V2 행에서 본다 | 결제 확인 함수에 포트원 응답을 흉내 낸 값을 넣는 단위 테스트에서 네 경우를 확인한다. 결제 완료·1,000원·원·같은 대상이면 기록한다. 금액이 다르거나 상태가 결제 완료가 아니거나 대상 아이디가 다르면 기록하지 않고 오류를 돌려준다. |
| V2 | 1 | unit | `payment.test.ts`: 같은 `paymentId` 를 브라우저 확인(`expected` 있음)과 웹훅(`expected` 없음) 두 경로로 차례로 넣고 `Promise.all` 로 동시에도 넣는다. 가짜 저장소 행은 1개이고 `recordPurchase` 호출은 1회이며 두 번째 결과는 `already` 이다 | 같은 결제 아이디로 브라우저 확인과 웹훅이 둘 다 들어오는 단위 테스트에서 구매 기록이 한 줄만 생긴다. |
| V2 | 2 | unit | `paymentWebhook.test.ts`: 서명이 맞는 웹훅 본문에서만 `paymentId` 가 뽑히고 변조·다른 비밀·오래된 타임스탬프는 거부된다(웹훅 입구에서 위조가 기록으로 이어지지 않는지) | 같은 결제 아이디로 브라우저 확인과 웹훅이 둘 다 들어오는 단위 테스트에서 구매 기록이 한 줄만 생긴다. |
| V3 | 4 | unit | `paymentConfig.test.ts`: 값 네 개가 모두 없으면 `dev`. 네 개가 모두 있으면 `portone`(`channelType` 기본 `LIVE`). 일부만 있으면 `misconfigured`(공짜 열림 방지). 빈 문자열은 없는 값으로 본다 | 포트원 비밀값 없이 `corepack pnpm dev` 로 띄우면 연기 테스트 「유료 리포트」 단계가 지금처럼 통과한다(개발용 어댑터 유지). |
| V3 | 4 | integration | `corepack pnpm dev` 뒤 `node scripts/smoke.mjs http://localhost:3000` 의 「[8-4] 유료 리포트」(결제 수단이 없다는 안내 문구, 열기 버튼, 계산 중 화면, "돈을 받지 않았습니다") 전체가 통과한다. 배치 4·7·8b 에서 각각 다시 돌려 회귀를 본다 | 포트원 비밀값 없이 `corepack pnpm dev` 로 띄우면 연기 테스트 「유료 리포트」 단계가 지금처럼 통과한다(개발용 어댑터 유지). |
| V4 | 8a | unit | `receipt.test.ts`: 정상 기록에서 줄에 상호, 상품명, "1,000원", 한국 시각 결제 시각, 거래번호, 철회 조건, 문의 메일이 모두 있다. 무료 기간·결제 아이디 없음·환불은 `null` 이다 | 포트원 테스트 채널 비밀값을 넣은 workerd 프리뷰에서 테스트 카드로 결제하면 리포트가 열리고 계약 내용 화면에 상호·상품명·1,000원·결제 시각·거래번호·철회 조건·문의 메일이 보인다. 이때 로컬 D1 의 `purchases` 행이 `settled = 1`, 금액 1000, 결제 아이디를 담는다. 절차와 결과를 `.planning/epics/payment-launch/measurements/` 에 적는다. |
| V4 | 7, 8b | device | 절차: `apps/web/.dev.vars` 에 포트원 테스트 값 다섯 개(`PORTONE_CHANNEL_TYPE=TEST` 포함)를 넣는다. `cd apps/web && corepack pnpm cf:preview` 로 띄우고 `http://localhost:8787` 에서 결과 화면 → 확인 칸 체크 → 결제하기 → 테스트 카드 결제 → 리포트와 계약 내용 구획 확인 순으로 간다. 이어서 `cd apps/web && corepack pnpm exec wrangler d1 execute crossfate-db --local --command "select settled, amount, payment_id, transaction_id, paid_at from purchases"` 로 행을 본다. 기록: `.planning/epics/payment-launch/measurements/YYYY-MM-DD-payment-test-channel.md` | 포트원 테스트 채널 비밀값을 넣은 workerd 프리뷰에서 테스트 카드로 결제하면 리포트가 열리고 계약 내용 화면에 상호·상품명·1,000원·결제 시각·거래번호·철회 조건·문의 메일이 보인다. 이때 로컬 D1 의 `purchases` 행이 `settled = 1`, 금액 1000, 결제 아이디를 담는다. 절차와 결과를 `.planning/epics/payment-launch/measurements/` 에 적는다. |
| V5 | 5, 7 | device | 절차: V4 와 같은 프리뷰를 브라우저 모바일 에뮬레이션 390×844 로 연다. 결제창을 열어 PG 화면을 거쳐 복귀 라우트(`/api/payment/return/...`)로 돌아오는 데까지 간다. 복귀 뒤 주소가 결과 화면인지, 리포트와 계약 내용이 보이는지, `purchases` 행이 V4 와 같은지 본다. 결제창에서 취소해 돌아오면 `?pay=failed` 안내가 보이는지도 본다. 기록: `.planning/epics/payment-launch/measurements/YYYY-MM-DD-payment-mobile.md` | 모바일 크기(390×844)로 결제창을 열고 돌아오는 경로에서도 V4 와 같은 결과가 나온다. |

## 5. 리스크·트레이드오프

- 리스크 1 (운영에서 공짜로 열림): 출시 뒤 비밀값 하나를 빠뜨리면 개발용 어댑터로 물러서 리포트가 공짜로 열릴 수 있다. 대응: 네 값 중 일부만 있으면 `misconfigured` 로 거절한다(판정 요약 2번). 전혀 없을 때는 지금처럼 개발용으로 간다. 이 경우는 출시 체크리스트로 막는다(`wrangler secret list` 로 네 값 확인, Notes).
- 리스크 2 (테스트 결제가 운영에서 열림): 테스트 채널 결제도 `PAID` 로 조회된다. 대응: 기본 기대 채널을 `LIVE` 로 둔다. `PORTONE_CHANNEL_TYPE=TEST` 는 `.dev.vars` 에만 둔다(운영 비밀·변수에는 넣지 않는다). `payment.test.ts` 가 `TEST` 응답을 `LIVE` 기대로 넣으면 `channel` 로 거부되는 것을 단언한다.
- 리스크 3 (포트원 응답 모양 가정): `amount.total`, `currency`, `channel.type`, `customData`, `transactionId` 이름은 공식 예시·문서에 근거하지만 실응답과 대조한 것은 아니다. 대응: V4 에서 첫 실응답을 확인하고 어긋나면 `verify.ts` 타입과 테스트 값을 고친다. 응답 일부가 없으면 `ok: false` 로 닫히는 방향으로 쓴다(없는 값을 통과로 보지 않는다).
- 리스크 4 (웹훅 시크릿 형식·헤더 이름): 서버 SDK 소스는 `whsec_` 접두어 base64 와 헤더 `webhook-id`/`webhook-timestamp`/`webhook-signature` 를 쓴다. 콘솔이 주는 시크릿이 이 모양이 아니면 검증이 항상 거짓이 된다. 대응: 거부하는 쪽으로 실패하므로 돈 사고는 없다. 웹훅이 안 먹어도 브라우저 확인 경로가 결제를 기록한다. V4 전에 콘솔 시크릿 모양을 확인한다.
- 리스크 5 (`paid_at` 의미): D1 upsert 는 충돌 시 `paid_at` 을 덮지 않는다. 파일 저장소는 기록 전체를 새로 쓴다(두 구현이 다르다). 화면의 결제 시각은 "기록한 시각"이다. 정상 경로(새 기록)에서는 PG 승인과 수 초 차이다. 웹훅만 늦게 처리되면 더 벌어진다. 무료 기간 기록을 승격하는 경우 D1 에서는 옛 시각이 남는다. 이미 연 대상은 준비 단계에서 거절하므로 이 경로는 사실상 웹훅 경쟁에서만 생긴다. 미결 사안 표에 올렸다(승인 시각 열은 이 task 밖이다).
- 리스크 6 (중복 결제): 같은 대상에 다른 `paymentId` 로 두 번 결제가 성립하면 사용자는 돈을 두 번 낸다. 준비 단계의 `isUnlocked` 검사가 줄여 주지만 두 탭에서 동시에 결제하면 생길 수 있다. 이 task 는 첫 기록을 보존하고 `duplicate_payment` 를 로그로 남긴다. 취소는 TASK-4 의 운영 수단으로 한다. 사용자에게 알리는 화면은 없다.
- 리스크 7 (`api` rewrite 예외): `keep` 에 `api` 를 넣으면 `/api` 로 시작하는 장래 페이지 이름에도 언어 접두어가 안 붙는다. 현재 `app/api` 는 없고 이번이 첫 사용이다. 대응: 배치 3 테스트가 `/apiary` 처럼 `api` 로 시작하는 다른 이름은 계속 rewrite 되는 것을 단언한다.
- 리스크 8 (새 클라이언트 의존성): `@portone/browser-sdk` 는 동적 import 라 결제 버튼을 누를 때만 로드된다. 서버 번들(Worker)에는 들어가지 않는다. 대응: 배치 7 에서 `corepack pnpm build` 와 `cf:build` 가 통과하는지 확인한다.
- 리스크 9 (batch 상한 예외): 배치 6 은 파일이 9개라 5개 상한을 넘는다. 근거는 판정 요약 8번에 적었다. 승인자가 막으면 대안은 한국어 외 언어 키를 임시 선택 키(`?`)로 두는 것이다. 기준 타입의 의미가 약해져 권하지 않는다.
- 공용 심볼 fan-in: `PaymentAdapter`(인터페이스. `charge` 제거, `prepare`/`confirm` 추가), `paymentAdapter()`(함수), `FormState`(`actions.ts` 가 내보내는 타입)를 바꾼다. graphify(`.planning/graphify-out/graph.json`)의 `get_neighbors` 로 `paymentAdapter`·`unlockReport` 를 질의했다. 소속 파일을 가리키는 `contains` 간선만 나오고 호출 간선이 없어 caller 수를 그래프에서 얻지 못했다. 호출 0 이라는 대조군 없는 단정은 하지 않는다. 대신 파일을 직접 읽어 호출처를 확인했다. `paymentAdapter()` 호출처는 3곳(`app/actions.ts` 의 `unlockReport`, `app/[locale]/result/[id]/page.tsx`, `app/[locale]/match/[id]/page.tsx`)이다. 두 페이지는 `adapter.notice`·`adapter.live` 만 읽으며 두 속성은 유지한다. `PaymentAdapter.charge` 를 부르는 곳은 `unlockReport` 하나뿐이다. `FormState` 는 `Paywall.tsx`, `CheckoutForm.tsx`, `actions.ts` 가 쓰며 `checkout` 이 선택 필드라 호환된다. 모두 5곳 이하라 분할 없이 배치 4 에서 한 번에 바꾼다. qmd 코드 검색(`paymentAdapter isUnlocked unlockReport Paywall`)은 `docs/architecture.md` 4.2 의 흐름 설명만 더 잡았다. 문서는 `charge()` 를 말하므로 이 task 끝에 `/document-release` 가 고칠 대상이다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · unit apps/web/lib/__tests__/payment.test.ts<br>V2(batch 1 몫: 멱등 기록) 충족 · unit 같은 파일(순차·동시·무료 기간 승격·다른 결제 아이디 중복). 웹훅 입구 위조 거절은 batch 2 몫 | skip: 신규 파일만 추가했고 기존 export 심볼 변경 없음 | 변이 7개 모두 빨강: 금액 비교를 `<` 로(1 실패), 채널 검사 무력화(2), 상태 검사 무력화(2), `expected` 대상 검사 무력화(2), settle 의 `already` 분기 제거(1), 중복 결제 가드 제거(1), 무료 기간 외 기록 덮어쓰기 허용(1). 원복 뒤 15개 통과 | 테스트: apps/web/lib/__tests__/payment.test.ts ← V1, V2 — 케이스 15개 / 경계값 1·단위 변환 0·판정 순서 10·null 빈값 4·화면 동작 0<br>테스트 이름: 제목 15개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 15개 = 케이스 15개, 1개 삭제 — customData 만들기·읽기 왕복은 다섯 종류에 못 들어 지움. 동시 입력 케이스는 가짜 저장소 upsert 로 행 1개만 단언(호출 횟수는 순차 케이스가 단언)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2(batch 2 몫: 웹훅 입구 위조 거절) 충족 · unit apps/web/lib/__tests__/paymentWebhook.test.ts (본문 변조·다른 비밀·5분 초과 타임스탬프·헤더 누락은 거부, 서명이 맞는 본문에서만 paymentId 추출) | skip: 신규 파일만 추가했고 기존 export 심볼 변경 없음 | 변이 9개 중 9개 빨강: 허용 오차 `>` 를 `>=` 로(1 실패), 허용 오차 검사 무력화(1), 서명 대상에서 본문 제거(3), 서명 여럿 중 첫 것만 비교(1), 웹훅 type 검사 무력화(1), 타임스탬프 숫자 검사 제거(처음엔 통과해 테스트를 보강한 뒤 1 실패), 5xx 재시도 조건 무력화(1), 인증 스킴 변경(1), 결제 아이디 인코딩 제거(1). 원복 뒤 13개 통과 | 테스트: apps/web/lib/__tests__/paymentWebhook.test.ts ← V2 — 케이스 13개 / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 3·화면 동작 0 (나머지 8개는 서명 위조 거절·재시도 분기 판정)<br>테스트 이름: 제목 13개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 13개 = 케이스 13개, 모두 V2 대응. 숫자 아닌 타임스탬프 케이스는 서명을 그 값으로 만들어 넣도록 고침(처음 버전은 서명 불일치로만 거부돼 검사를 못 물었음)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | 배정된 V 없음(기반 변경). 웹훅·복귀 라우트가 닿을 조건으로 unit apps/web/lib/__tests__/i18n.test.ts 의 `/api` 예외·`/apiary` 계속 rewrite 단언을 더했다. 기존 `_next`·`favicon.ico`·`/ko` 예외 단언은 그대로 통과 | graphify: skip: 변경한 것은 export 시그니처가 아니라 함수 안 문자열 목록 한 항목이다 | `keep` 에서 `api` 를 빼면 새 테스트 1개 빨강(5개 중 4 통과). 원복 뒤 5개 통과 | 테스트: apps/web/lib/__tests__/i18n.test.ts ← 배정 V 없음(웹훅·복귀 라우트 도달 조건) — 케이스 1개 추가(파일 5개) / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, `/api` 계열 제외와 `/apiary` 유지는 한 규칙의 양옆 쌍이라 한 테스트<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V3 충족 · unit apps/web/lib/__tests__/paymentConfig.test.ts (값 0개 dev, 4개 portone·channelType 기본 LIVE, 일부 misconfigured, 빈 문자열은 없는 값)<br>V3 충족 · integration `corepack pnpm dev`(포트원 값 없음) 뒤 `node scripts/smoke.mjs http://localhost:3000` 81/81 통과, 「[8-4] 유료 리포트」 전부 통과(결제 수단 없다는 안내·열기 버튼·계산 중 화면·돈을 받지 않았음). 끝나고 dev 서버 종료 | graphify: `PaymentAdapter` 질의에 소속 파일 `contains` 간선만 나오고 호출 간선이 없어 caller 수는 판정 불가(대조군 없는 0 단정 안 함). 대신 `corepack pnpm typecheck` 전체 통과로 호출처가 새 모양에 맞는 것을 확인. 호출처는 1절 5번 기준 `paymentAdapter()` 3곳(actions.ts, result·match page 는 `live`·`notice` 만 읽음), 5곳 이하 | 변이 4개 모두 빨강: 일부만 있어도 misconfigured 안 냄(2 실패), 채널 종류를 항상 TEST 로(2), 빈 문자열을 있는 값으로(2), 값 0개 분기 제거(3). 원복 뒤 7개 통과 | 테스트: apps/web/lib/__tests__/paymentConfig.test.ts ← V3 — 케이스 7개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 5·화면 동작 0 (나머지 1개는 채널 종류 TEST 정확 일치 판정)<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V3 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | 배정된 V 없음(V5 의 복귀 경로 구현 몫, V5 는 device 라 대기 — 모바일 에뮬레이션 결제는 사람이 잰다). 기계 게이트 static: `corepack pnpm typecheck`·`lint`(오류 0, 기존 경고 2)·`build`(두 라우트가 동적 라우트로 잡힘) 통과. `corepack pnpm dev` 에서 curl 로 확인: 포트원 값 없음 → 복귀 라우트 `?code=`·`paymentId` 있음 모두 `/result/abc?pay=failed` 로 303, 켜지지 않은 언어·모르는 상품 404, 웹훅 POST 404 | graphify: skip: 신규 파일만 추가했고 기존 export 심볼 변경 없음 | 변이 5개 모두 빨강: retryable 500/200 뒤바꿈(2 실패), 판정 거절 200 을 500 으로(1), 서명 거부 400 을 200 으로(1), 설정 검사를 dev 만 404 로(1), 처리 대상 아닌 type 200 을 500 으로(1). 원복 뒤 9개 통과 | 테스트: apps/web/lib/__tests__/paymentWebhookOutcome.test.ts ← 배정 V 없음(V5·V2 의 웹훅 입구 응답 코드, 범위 확장 승인으로 `lib/payment/webhookOutcome.ts` 로 매핑을 뽑음) — 케이스 9개 / 경계값 0·단위 변환 0·판정 순서 9·null 빈값 0·화면 동작 0 (응답 코드를 고르는 분기 순서와 가짜 fetch·가짜 저장소로 끝까지 도는 흐름)<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개, 모두 응답 코드 분기에 대응. 가짜 fetch·가짜 저장소는 인자로 받는 입력이라 모듈 모킹 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | 배정된 V 없음(기반 변경, 문구 키). 기계 게이트 static: `corepack pnpm typecheck`(한국어 기준 타입이라 8개 언어에 키가 빠지면 걸린다)·`corepack pnpm test` 25파일 325개·`lint`(오류 0, 기존 경고 2) 통과. 기존 문구 테스트(다른 언어 풀이에 한국어가 새지 않는다 등)를 새 키가 지난다 | graphify: skip: 문구 JSON 키 추가이며 export 심볼 시그니처 변경 없음. `actions.ts` 는 `errors.badProduct` 세 곳을 새 키로 바꿨을 뿐 시그니처는 그대로 | 안 돌림: 판정 로직이 없는 문구 추가라 뒤집을 판별자가 없다. 새 키가 빠지면 타입 검사가 빨강이 되는 것이 기존 장치 | 테스트: 없음 — 새 판정이 없는 문구 키 추가(경계값·단위 변환·판정 순서·null 빈값·화면 동작 모두 0). 기존 문구 테스트가 새 키를 지난다<br>주석 문체: 직역·의인화·자리 0건 (actions.ts 는 임시 주석 두 줄 삭제뿐) |
| 7 | V3 충족(회귀) · integration 포트원 값 없이 `corepack pnpm dev` 뒤 `node scripts/smoke.mjs http://localhost:3000` 81/81 통과(「[8-4] 유료 리포트」 포함). 개발용 경로는 그대로다. 끝나고 dev 서버를 종료했다. static: `typecheck`·`test` 25파일 325개·`lint`(오류 0 기존 경고 2)·`build`(두 라우트 동적으로 잡힘) 통과<br>V4·V5 대기 — device (결제창 열기와 복귀는 포트원 테스트 채널 키와 사람의 결제가 필요하다. 이 batch 는 결제창 호출 코드까지다) | graphify: skip: 컴포넌트 내부 로직만 바꿨다. export 시그니처(`CheckoutForm` props)는 그대로다. `confirmPayment`·`FormState` 는 batch 4 가 낸 것을 읽기만 한다 | 안 돌림: 대상이 SDK 호출과 효과 안 상태 전이라 순수 함수로 뽑을 판정이 없다. SDK 를 가짜로 바꿔 끼워도 실제 결제창 동작은 보증되지 않는다(V4·V5 는 device) | 테스트: 없음 — 새 판정이 없다. 결제창 반환 `code` 유무 분기는 SDK 반환을 그대로 받는 두 갈래다. 단위로 세울 입력이 가짜 SDK 뿐이라 V4·V5 device 로 확인한다(경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1: 결제창이 열린 동안과 확인 중 버튼 잠금)<br>주석 문체: 직역·의인화·자리 0건 |
| 8a | V4(batch 8a 몫: 화면 내용) 충족 · unit apps/web/lib/__tests__/receipt.test.ts (정상 기록에서 상호·상품명·"1,000원"·한국 시각·거래번호·제공 방법·철회 조건·문의 메일 줄 전부 확인, 무료 기간·결제 아이디 없음·환불·금액 없음은 null). 결제창·`purchases` 행 확인은 device 라 대기 — V4·V5 (batch 7·8b)<br>static: `corepack pnpm test` 26파일 332개·`typecheck`·`lint`(오류 0, 기존 경고 2) 통과 | graphify: skip: 신규 파일만 추가했고 기존 export 심볼 변경 없음 | 변이 6개 모두 빨강: 시각 오프셋 9를 8로(3 실패), settled 검사 제거(처음엔 무료 기간 픽스처가 결제 아이디도 비워 통과해 테스트를 보강한 뒤 1 실패), 환불 검사 제거(1), 결제 아이디 검사 제거(1), 금액 null 검사 제거(1), 천 단위 쉼표 제거(1). 원복 뒤 7개 통과 | 테스트: apps/web/lib/__tests__/receipt.test.ts ← V4 — 케이스 7개 / 경계값 2·단위 변환 3·판정 순서 0·null 빈값 4·화면 동작 0 (정상 줄 케이스는 금액·시각 변환과 겹쳐 세었고 경계 두 케이스는 UTC 15시 양옆)<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V4 대응. 날짜 넘김은 양옆 쌍(14:59와 15:00)이라 둘 다 둠<br>주석 문체: 직역·의인화·자리 0건 |
| 8b | V3(회귀) 충족 · integration 포트원 값 없이 `corepack pnpm dev` 뒤 `node scripts/smoke.mjs` 81/81 통과. 개발용(settled 거짓) 기록의 결과 화면에는 `data-print-area` 가 0개. V4(batch 8b 몫: 구획 렌더) 눈으로 확인: 로컬 파일 저장소 기록을 임시로 settled·1000·paymentId 로 바꿔 구획이 맨 위에 렌더되는 것을 390px 에서 확인(가로 넘침 없음, 콘솔 오류 0), 인쇄 매체에서 구획만 한 쪽에 나옴. 확인 뒤 기록은 원복. 값 칸 줄바꿈은 `break-keep [overflow-wrap:anywhere]`(한국어는 어절 단위, 긴 거래번호만 넘칠 때 끊김)로 고쳐 긴 거래번호 기록으로 390px 에서 다시 확인. static: `typecheck`·`test` 26파일 332개·`lint`(오류 0, 기존 경고 2)·`build` 통과<br>V4·V5 의 결제창·`purchases` 행 확인은 대기 — device | graphify: skip: 신규 컴포넌트와 export 컴포넌트(`LuckReportView`·`MatchReportView`)에 `receipt` 필수 props 를 더했다. 호출처는 두 페이지뿐이고 이번 batch 에서 모두 고쳤다(typecheck 통과). 그래프에서 호출 간선이 안 나와(batch 4 와 같은 한계) 파일 직접 확인으로 대신함 | 안 돌림: 판정 로직이 없는 렌더 연결이다. 줄 판정은 batch 8a 테스트가 맡는다 | 테스트: 없음 — 새 판정이 없다. 줄을 만드는 판정은 batch 8a 의 receipt.test.ts 에 있고 이 batch 는 그 결과를 그리기만 한다(경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1: 인쇄 버튼과 인쇄 CSS, 인쇄 매체 렌더로 눈 확인)<br>주석 문체: 직역·의인화·자리 0건 (CSS 주석의 "자리까지 없애"는 공간을 뜻하는 일반 표현) |
| 범위 확장 (사용자 승인, 2026-10-09) | 계획 밖 커밋 9개를 같은 task 안에서 더했다: 5345cf5·ded8805(KG이니시스 구매자 이름·휴대폰·이메일), 67a0da7(틀린 칸만 비우기·한국어 출생 국가 대한민국), 0ce009a·29216af(입력값 모양·결제자 라벨), e28b285·59327de·bcce371·2f3954c(보안 점검 확인필요 항목), cca7276(결제 구획 강조·고정 바·닉네임 미리 채움). V4 충족 · device measurements/2026-10-09-payment-pc.md, V5 충족 · device measurements/2026-10-09-payment-mobile.md. static: `corepack pnpm test` 33파일 457개·`typecheck`·`lint`(오류 0, 기존 경고 2)·`build`·smoke 81/81 | skip: 그래프에 호출 간선이 나오지 않아 qmd 호출처 확인과 전체 typecheck 로 대신했다 | 워커 보고 기준: hostPolicy(호스트 검사 제거 8, endsWith 완화 2), paymentConfirm(정규식 완화 5, 대상 확인 제거 2, 이미 열림·다른 결제 분기 제거 각 1), paymentWebhookBody(Content-Length 검사 제거 1, 바이트 세기 끔 4, 413 제거 1), inputFormat(구분자 바꿈 7), checkoutCustomer(3-3-4 분할 깨뜨림 3, owner 검사 제거 1), stickyBuy(임계 >= → > 와 지나침 조건 제거 2), parse·geo(errorFieldOf 바꿈 2, ko 기본값 분기 제거 1) 모두 빨강 확인 뒤 원복 | 테스트: apps/web/lib/__tests__/hostPolicy.test.ts, apps/web/lib/__tests__/paymentConfirm.test.ts, apps/web/lib/__tests__/paymentWebhookBody.test.ts, apps/web/lib/__tests__/inputFormat.test.ts, apps/web/lib/__tests__/checkoutCustomer.test.ts, apps/web/lib/__tests__/stickyBuy.test.ts, apps/web/lib/__tests__/parse.test.ts, apps/web/lib/__tests__/geo.test.ts ← 범위 확장 항목(V 배정 없음, V4·V5 경로 보강)<br>webAnalytics.test.ts 는 다른 세션 커밋 4717ac3 이라 이 task 범위가 아니다<br>주석 문체: 직역·의인화·자리 0건(워커 보고) |

## N. Notes

- 비밀·설정 값 이름: `PORTONE_API_SECRET`(V2 API Secret), `PORTONE_WEBHOOK_SECRET`(웹훅 시크릿), `PORTONE_STORE_ID`, `PORTONE_CHANNEL_KEY`, `PORTONE_CHANNEL_TYPE`(`TEST` 일 때만 테스트 채널 결제를 받는다. 비우면 `LIVE`). 앞의 네 값이 모두 있을 때만 결제가 켜진다. 운영 비밀은 `wrangler secret put` 으로만 넣는다. 로컬 `next dev` 에서 실제 값을 쓰려면 `.env.local`(gitignore)에 둔다. workerd 프리뷰는 `apps/web/.dev.vars`(gitignore, `.dev.vars*`)에 둔다. `.env.production`·`.env.example` 에는 값을 넣지 않는다(`.env*` 는 Worker 번들에 들어간다).
- 출시 체크(코드 밖, 운영자): ① 포트원 콘솔에서 실연동 채널과 웹훅 URL `https://crossfate.app/api/payment/webhook` 을 등록한다(실연동·테스트 모드가 따로다). ② `wrangler secret put` 으로 네 값을 넣는다. `PORTONE_CHANNEL_TYPE` 은 넣지 않는다. ③ `wrangler secret list` 로 네 값이 모두 있는지 확인한다. ④ 운영 배포는 사용자 승인 뒤에 한다(AGENTS.md).
- 포트원 근거 문서: 결제 연동(https://developers.portone.io/opi/ko/integration/start/v2/checkout), 웹훅(https://developers.portone.io/opi/ko/integration/webhook/readme-v2), 서버 SDK 웹훅 검증 소스(https://github.com/portone-io/server-sdk/blob/main/javascript/src/webhook.ts), 메인이 받아 둔 공식 예시(scratchpad `portone-v2-examples.md`). 조회 API 응답의 정확한 필드 정의는 배치 1 착수 때 `https://developers.portone.io/api/rest-v2/payment` 와 대조한다.
- 웹훅 처리 방침: 포트원 문서는 알 수 없는 `type` 과 필드를 무시하라고 안내한다. `Transaction.Paid` 만 처리하고 나머지는 200 으로 받는다.
- 복귀 주소 모양 근거: 포트원 `redirectUrl` 에 기존 쿼리가 있을 때 `paymentId` 를 어떻게 덧붙이는지 문서가 밝히지 않는다. 그래서 상품·대상은 쿼리가 아니라 경로 세그먼트에 둔다. `redirectUrl` 을 주고 `forceRedirect` 는 주지 않는다. PC 는 반환값으로 모바일은 리다이렉트로 결과를 받는다(문서가 안내하는 방식).
- 이 문서는 `docs/architecture.md` 4.2 의 "유료 열기" 흐름(`charge()`)과 `AGENTS.md` 검증 절 일부를 낡게 만든다. 구현 뒤 `/document-release` 로 고칠 대상이다.
- 착수 지점: 5ada810
