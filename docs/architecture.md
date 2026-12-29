<!-- template: project-architecture/v1.0 -->
---
doc-type: project-architecture
template-version: project-architecture/v1.0
created: 2026-09-25
last-reviewed: 2026-12-27
status: active
project: crossfate
stack: nextjs
input-docs:
  - README.md
  - docs/superpowers/specs/2026-09-06-crossfate-design.md
related:
  - docs/conventions.md
supersedes: null
superseded-by: null
---

# crossfate — Architecture

살아있는 문서. `/document-release`가 코드 변경에 맞춰 갱신.

## 1. 스택 선언

- 스택: nextjs — pnpm workspace 모노레포. 화면은 Next.js App Router, 도메인 계산은 순수 TypeScript 패키지 넷.
- 글로벌 기본 참조: `~/.ai-config/stacks/nextjs/`(`_meta.md` 의 기본 라이브러리 표, `architecture.md` 레이어 경계). 아래 2번 섹션은 그 기본값과 다르게 정한 곳이다.
- 정확한 버전(`pnpm-lock.yaml` 기준):
  - pnpm 10.15.0 (`package.json` 의 `packageManager`)
  - next 16.3.4, react·react-dom 19.2.8
  - tailwindcss 4.3.3 (`@tailwindcss/postcss`)
  - typescript 5.9.3
  - vitest 3.2.7, playwright 1.63.0(연기 테스트), sharp 0.35.4(그림 스크립트)
  - @opennextjs/cloudflare 1.20.6, wrangler 4.139.0
  - eslint 9.39.5, eslint-config-next 16.3.4
  - Node 22.23.4(루트 `.nvmrc` 의 `22.23.4`, `package.json` 의 `engines.node` `>=22 <23`). 로컬과 CI 가 같은 판을 쓰도록 `.nvmrc` 에 정확한 판을 적는다. Node 를 올릴 때는 이 둘과 AGENTS.md 「환경 설정」의 Node 줄을 함께 고친다. `@types/node` 는 20.19.43 이다.
- 설계 스펙 10.1 이 적은 shadcn/ui 는 의존성에 없다.

## 2. 글로벌 기본값 오버라이드

「글로벌 기본」 칸은 `~/.ai-config/stacks/nextjs/_meta.md` 의 기본 라이브러리 표다. 아래는 그 기본값이나 설계 스펙의 처음 선택에서 달라진 결정이다. ADR 이 있는 결정은 근거 칸에 ADR 을 적고 없는 결정은 커밋을 적는다.

| 영역 | 글로벌 기본 | 이 프로젝트 결정 | 근거 ADR |
|---|---|---|---|
| 배포 대상 | 프로젝트별 결정 | Cloudflare Workers(OpenNext). 스펙 10.1 은 Vercel | [ADR-0001](adr/0001-cloudflare-workers-d1.md). 커밋 `446a2b0` |
| 운영 DB | 프로젝트별 결정 | Cloudflare D1. 파일 → Supabase → D1 순으로 옮김 | [ADR-0001](adr/0001-cloudflare-workers-d1.md). 커밋 `c28a345`, `28c9258` |
| 서술 문장 | 해당 없음(도메인 결정) | 판정에 따라 고른 고정 문장. 스펙 10.3 의 LLM 생성·캐시는 아직 없음 | 없음. 커밋 `65de058`, README 「아직 없는 것」 |
| 워크스페이스 패키지 빌드 | 빌드 없이 소스를 내보내고 Turbopack 이 자동 트랜스파일(`transpilePackages` 불필요) | 같은 방식이지만 `transpilePackages` 를 적어 둔다. OpenNext 빌드 경로에서 빼도 되는지는 확인 전 | 없음. `apps/web/next.config.ts` |
| 스타일 | Tailwind 4 `@theme` | 같음. 컴포넌트 라이브러리 없음(`app/globals.css` 토큰) | 없음 |

## 3. 실제 폴더 구조

```
crossfate/
  package.json            루트 스크립트(dev·build·test·typecheck·smoke)
  pnpm-workspace.yaml     apps/*, packages/*
  tsconfig.base.json      패키지가 extends 하는 공통 설정(strict, noUncheckedIndexedAccess)
  apps/
    web/                  Next.js. 화면·라우팅·저장·구매
      app/                라우트와 서버 액션(actions.ts 한 파일)
        birth/  result/[id]/  invite/[id]/  match/[id]/
        system/[slug]/  compare/[slug]/  type/[slug]/  legal/[slug]/
        result/[id]/opengraph-image.tsx, match/[id]/opengraph-image.tsx
        result/[id]/loading.tsx, match/[id]/loading.tsx
      components/         결과 패널, 궁합 카드, 입력 폼, 결제 안내, 로딩 화면
      lib/                입력 파싱, 해설 자료(systemGuide·compareGuide·faq·legal), 구매, 유형 그림
        db/               저장소 인터페이스와 두 구현(file.ts, d1.ts)
        __tests__/        web 단위 테스트
      public/types/       유형 그림 32종(.webp 화면용, .jpg 공유 이미지용)
      public/type-faces/   궁합 화면과 친구 궁합판에 놓는 192px 정사각 그림 32장. 원본을 바꾸면 `type-faces` 스크립트로 다시 만들고 폴더 판(v1)을 올린다
      public/_headers     Cloudflare 정적 자산 캐시 헤더
      migrations/         D1 표 정의(이관 파일 NNNN_이름.sql, 번호순 적용)
      wrangler.jsonc      Worker·D1·자산 바인딩
      open-next.config.ts OpenNext 설정(기본값)
      .data/              로컬 파일 저장소(gitignore, 생년월일 들어 있음)
  packages/
    engines/src/          체계별 계산. saju/ thai/ western/ numerology/ lunar/, julian.ts, solarTerms.ts
    axes/src/             19소축 정의(definitions.ts), 체계별 규칙(rules/), 교차 판정(verdict.ts)
    match/src/            궁합 6축 결합 규칙(index·score·lead·board)
    narrate/src/          축별 서술(copy/), 유형 이름·문양, 프로필, 궁합 서술, 조사, 상품, 유료 리포트(premium/)
                          birth-cell/ 는 자기 칸(태어난 날 × 띠 4,392개)의 이름과 글. 다른 언어 자료는 birth-cell/locales/<언어>.json
  scripts/
    smoke.mjs             브라우저 연기 테스트(Playwright)
    import-type-art.mjs   유형 그림을 줄여 넣고 그림 해시를 새로 씀
    make-icons.mjs        탭 아이콘(icon.svg·favicon.ico)과 홈 화면 아이콘(apple-icon.png)을 그림
  docs/
    adr/                  결정 기록(ADR)
    superpowers/specs/    설계 스펙(2026-09-06)
    research/             경쟁 분석(2026-09-06)
    illustration-brief.md 유형 그림 제작 안내
```

## 4. 모듈 경계

| 모듈 | 책임 | 외부 인터페이스 | 내부 구현 |
|---|---|---|---|
| `@crossfate/engines` | 네 체계(사주·태국 점성술·서양 점성술·수비학) 계산, 음력·절기·율리우스일 | `computeAll(input, now)` → `AllReadings`, `computeSaju` 등 체계별 함수, `BirthInput`, `SystemId`, `SYSTEM_LABELS`, `lunarToSolar` | `saju/`(간지·십신·대운), `thai/`(요일·타크사), `western/`(태양·달·상승궁 근사식), `numerology/`, `lunar/`(삭 시각) |
| `@crossfate/axes` | 엔진 원시 값을 19소축 점수(-2~+2)로 옮기고 축마다 교차 판정 | `crossRead(readings)` → `CrossReading`, `AXES`, `DOMAINS`, `judge`, `headline` | `rules/{saju,thai,western,numerology}.ts`, `verdict.ts`(none → consensus → split → majority) |
| `@crossfate/match` | 두 사람의 교차 판정을 궁합 6축으로 결합(수렴형·상보형·맥락형) | `matchRead(crossA, crossB)` → `MatchReading` | `index.ts` 축 판정, `score.ts` 점수·등급·단계, `lead.ts` 총평이 말할 갈래, `board.ts` 초대 화면의 판 |
| `@crossfate/narrate` | 판정을 사람이 읽는 문장으로. 유형 이름 32개, 문양, 영역 문단, 궁합 점수·총평, 유료 리포트, 상품 정의, 조사 | `buildProfile`, `buildMatchProfile`, `buildLuckReport`, `buildMatchReport`, `luckyItems`, `lifeChapters`, `luckChapters`, `thisYearLine`, `withJosa`, `honor`, `FALLBACK_NAMES`, `PRODUCTS`, `findProduct`, `COPY_BOOK` | `copy/`(대축별 서술문), `premium/`, `typeNames.ts`, `emblem.ts`, `profile.ts`, `matchCopy.ts`, `matchProfile.ts` |
| `apps/web` app | 라우트, 서버 액션, 공유 이미지 | `createReading`, `createMatch`, `unlockReport`(app/actions.ts) | 페이지마다 저장소에서 입력을 읽어 패키지 함수로 계산 |
| `apps/web` lib | 입력 파싱, 저장소, 구매, 해설 자료, 유형 그림 | `parseBirthFields`, `saveReading`·`getReading`·`saveMatch`·`saveReadingAndMatch`·`getMatch`·`deleteReading`(store.ts), `isUnlocked`·`recordPurchase`·`paymentAdapter`(purchase.ts), `hasTypeArt`·`requestOrigin`(typeArt.ts), `typeArtSrc`(design/type-art.ts), `typeArtDataUri`(design/type-art-server.ts) | `db/index.ts` 가 D1 바인딩 유무로 `d1Store`·`fileStore` 를 고름 |
| `apps/web` components | 화면 조각 | `BirthForm`, `FortunePanels`, `DomainSection`, `MatchPanels`, `MatchCard`, `CheckoutScreen`, `PurchaseGuideCard`, `PremiumReports`, `ShareBar`, `LoadingScreen`, `TypeArt` 등 | 계산하지 않고 받은 값을 그린다 |
| `scripts` | 연기 테스트, 그림 넣기 | `node scripts/smoke.mjs [URL]`, `node scripts/import-type-art.mjs <원본 폴더>` | Playwright(시스템 Chrome 우선), sharp |

### 4.1 의존 방향

![패키지 의존 방향: narrate 가 match 를, match 가 axes 를, axes 가 engines 를 쓰고 apps/web 은 네 패키지를 모두 쓴다. 화살표는 import 방향이다](diagrams/package-dependencies.svg)

- 역방향 import 는 없다(파일마다 import 대상을 읽어 확인).
- `engines` 는 외부 의존성이 0 이고 브라우저·Node API를 쓰지 않는다. `axes`·`match`·`narrate` 도 Next 를 import 하지 않는다.
- `apps/web` 은 네 패키지를 모두 쓴다. `lib/db/*`·`lib/store.ts` 는 `engines`·`narrate` 의 타입(`BirthInput`, `ProductId`)만 가져온다.

### 4.2 데이터 흐름

개인 결과:

![개인 결과 흐름: /birth 폼이 서버 액션 createReading 으로 parseBirthFields 를 거쳐 saveReading 에 입력만 저장하고 /result/[id] 로 보낸다. 결과 화면은 그릴 때마다 getReading 뒤 computeAll·crossRead·buildProfile 등으로 계산하고 환불한 기록을 잠긴 것으로 보는 findUnlockedPurchase 로 유료 리포트 잠금을 본 뒤 컴포넌트로 그린다](diagrams/reading-flow.svg)

궁합:

![궁합 흐름: 결과 화면의 초대 버튼이 /invite/{inviterId} 로 가고 보낸 사람이 그 주소를 건네면 받은 사람이 같은 주소에서 생일을 내 createMatch 가 받은 사람 결과와 궁합을 저장한다. /match/{id} 는 두 결과를 계산해 matchRead·buildMatchProfile 로 점수를 만든다. findUnlockedPurchase 가 match-deep 의 열린 구매를 못 찾으면(환불한 기록 포함) 점수를 가린 잠긴 궁합 화면(LockedMatchBody)과 결제 화면으로 가는 링크를 보이고 찾으면 점수·여섯 축·조언을 보인다](diagrams/match-flow.svg)

유료 열기:

![유료 열기 흐름: CheckoutForm 이 부른 서버 액션 unlockReport 에서 unlockCore 가 상품·확인 칸·대상을 거르고 서버 시각 consentedAt 을 읽은 뒤 paymentAdapter().prepare() 를 부른다. 개발용은 그 자리에서 settled=false 로 기록하고 포트원은 결제창을 연다. 결제 뒤 PC 의 confirmPayment 와 모바일 복귀 라우트는 confirm 으로 결제를 조회하고 웹훅은 따로 조회한다. 둘 다 verifyPayment·readConsentedAt·settlePayment 를 거쳐 recordPurchase 에 남긴다. 취소 웹훅은 markPurchaseRefunded 로 환불 시각을 남겨 다시 잠근다](diagrams/unlock-flow.svg)

- 결제는 두 단계다. 결제 어댑터(`apps/web/lib/purchase.ts` 의 `PaymentAdapter`)의 `prepare` 는 결제창을 열지 바로 열지 알려 준다. `confirm` 은 결제가 이뤄졌는지 서버가 확인해 `recordPurchase` 로 구매를 남긴다.
- 어댑터는 포트원·개발용·막힘 셋이고 `paymentAdapter()` 가 `apps/web/lib/payment/env.ts` 의 `readPaymentConfig` 로 설정을 읽어 고른다. 막힘 어댑터는 `live` 가 참이라 화면이 결제창 방식으로 그려지고 `prepare` 가 모든 요청을 거절한다. 어떤 설정이 막힘이 되는지는 4.6 에 있다.
- 개발용 어댑터는 돈을 받지 않는다. `prepare` 가 `{ mode: "instant" }` 를 돌려주면 `unlockCore` 가 바로 `confirm` 을 불러 `settled` 를 거짓으로 남긴다. `live` 가 거짓이면 결제 화면(`apps/web/components/checkout/checkout-page.tsx`)이 `devNotice` 문구로 결제가 아님을 밝히고 구매자 정보 칸은 그리지 않는다.
- 서버 액션 `unlockReport` 는 `apps/web/app/actions.ts` 에 있고 폼에서 `locale`·`productId`·`targetId`·`consent` 만 읽는다. 판정은 `apps/web/lib/unlock.ts` 의 `unlockCore` 가 한다. 확인 칸이 없으면 거절하고 서버 시각 `consentedAt` 을 그 직후 한 번 읽는다. 폼이 보낸 시각은 쓰지 않는다. 대상이 없으면 거절하고 이미 열린 대상이면 어댑터를 부르지 않고 끝낸다.
- 결제 진입 폼과 `unlockReport` 사이의 사실 다섯. 유료 열기 흐름을 시험하거나 바꿀 때 걸린다.
  - 사지 않은 결과의 결제 진입 `<form>`(`apps/web/components/premium/SaleCheckoutForm.tsx`)에는 결과 아이디를 실은 칸이 없다. 아이디는 `CheckoutForm` 의 `targetId` prop 으로 받아 제출할 때 FormData 에 `set` 한다. 결과 아이디가 폼 칸으로 있는 곳은 궁합 링크와 결과 지우기 폼뿐이다.
  - 개인 결과·궁합의 상세 리포트(`luck-deep`·`match-deep`)에서 결제창을 여는 길의 `unlockReport` 는 `{ checkout }` 만 돌려준다. 이 단계에서 구매 기록은 생기지 않고 결제를 확인한 뒤(`confirm`·모바일 복귀·웹훅)에 `recordPurchase` 로 남는다. 개발용 어댑터만 이 자리에서 바로 기록한다. 기간 상품(`startPeriodCheckout`)은 결제 전에 확인 대기 행을 만드는 다른 길이다.
  - 결과 아이디는 결제창 값의 `customData` 와 모바일 복귀 주소 `redirectUrl` 에 실린다. `redirectUrl` 은 절대 주소일 수 있어 상품·대상은 `customData` 를 먼저 읽고 비면 경로에서 읽는다(`apps/web/test-support/checkout-target.ts` 의 `readCheckoutTarget`).
  - 성별이 없는 결과에는 상세 리포트가 없어 구매 안내 카드가 그려지지 않고 결제 화면은 결과 화면으로 되돌려 보낸다. 결과를 만든 브라우저에는 성별 고르기 구획이 대신 보이고 다른 브라우저에는 아무것도 그려지지 않는다(`apps/web/lib/genderPick.ts` 의 `genderPickView`).
  - 판매 제안이 `unavailable` 인 접속에서 결제 화면은 결제 불가 안내(`CheckoutUnavailable`)만 그리고 결제 폼은 그리지 않는다.
  - 시험은 진입 FormData 를 손으로 만들지 않고 도우미 `submitPaidCheckoutEntryForTest`(`apps/web/test-support/paid-entry-flow.ts`)를 쓴다. 이 도우미가 결제 화면의 렌더 트리에서 `CheckoutForm` 의 prop 으로 운영 폼과 같은 칸을 모은다.
- 개발용은 `consentedAt` 을 `confirm` 에 직접 넘기고 포트원은 서명해 결제창 값에 싣는다. 포트원 `prepare` 는 `crypto.randomUUID()` 로 만든 결제 아이디와 `checkout` 값(상점 id·채널 키·주문명·금액·`customData`)을 돌려준다. `customData` 에는 상품과 대상이 실리고 동의 시각이 있으면 시각과 서명도 실린다. 서명은 `apps/web/lib/payment/consent.ts` 가 만들며 설명은 4.6 에 있다.
- 환불한 행은 결제 아이디를 그대로 갖고 있어 새 결제가 기록되지 않는다. 그래서 `prepare` 는 환불한 대상이면 개발용·포트원 모두 결제창을 열지 않고 거절한다.
- 브라우저는 `apps/web/components/premium/CheckoutForm.tsx` 에서 `@portone/browser-sdk/v2` 의 `requestPayment` 로 결제창을 연다. 통화는 `KRW` 이고 모바일 결제창은 `redirectUrl` 로 모바일 복귀 주소를 받는다.
- 구매자 이름·휴대폰·이메일 입력 칸 세 개(`PayerField`)에는 `name` 속성이 없어 서버 액션 폼에 실리지 않는다. 값은 `requestPayment` 의 `customer` 인자로만 포트원에 간다. `recordPurchase` 에 넘기는 결제 정보도 금액·결제 아이디·동의 시각뿐이다. 서버는 구매자 정보를 저장하지도 로그에 남기지도 않는다.
- PC 에서는 결제창 응답을 받은 브라우저가 서버 액션 `confirmPayment`(`apps/web/app/actions.ts`)를 불러 어댑터의 `confirm` 으로 확인한다.
- 모바일 복귀 라우트(`apps/web/app/api/payment/return/[locale]/[productId]/[targetId]/route.ts`)는 켜지 않은 언어나 모르는 상품이면 404 를 낸다. `code` 쿼리가 있거나 `paymentId` 가 없거나 어댑터가 개발용(`live` 거짓)이면 확인하지 않는다. 이때는 결제 화면(`/result/{id}/checkout`·`/match/{id}/checkout`)에 `?pay=failed` 를 붙여 303 이동한다. 결제가 안 됐다는 안내와 다시 결제하는 폼이 그 화면에만 있어서다. 그 밖에는 `confirm` 을 부른다. 성공하면 `/result/{id}` 나 `/match/{id}` 로 이동하고 실패하면 앞의 결제 화면으로 이동한다. 포트원이 답하지 않아 결제가 됐는지 모르면 `?pay` 없이 `/result/{id}` 나 `/match/{id}` 로 보낸다. 다시 내라고 하면 두 번 낼 수 있어서다.
- `confirm`(`apps/web/lib/payment/confirm.ts`)은 포트원을 부르기 전에 결제 아이디 모양과 대상 존재와 그 대상에 이미 기록된 결제 아이디를 먼저 거른다(4.6). 그다음 `fetchPayment`(`apps/web/lib/payment/portoneClient.ts`)로 포트원 조회 API 에서 결제를 받고 `verifyPayment`(`apps/web/lib/payment/verify.ts`)가 대조한다. 대조 항목은 결제 아이디, 상태 `PAID`, `customData` 의 상품·대상이 요청과 같은지, 채널 종류와 키, 통화 `KRW`, 금액이다. 금액은 총액과 실제 낸 금액이 둘 다 상품 가격이고 취소 금액이 0 이어야 통과한다. 브라우저가 보낸 금액과 상태는 믿지 않는다.
- 통과한 결제는 `settlePayment`(`apps/web/lib/payment/settle.ts`)가 `recordPurchase` 로 한 번만 남긴다. 기록에 넣을 동의 시각은 앞서 `readConsentedAt` 이 결제에 실린 서명을 확인하고 읽는다. 저장소 계약은 4.3 에 있다.
- 웹훅 `/api/payment/webhook`(`apps/web/app/api/payment/webhook/route.ts`)은 브라우저가 돌아오지 못한 결제도 기록한다. `confirm` 은 거치지 않는다. 서명을 확인하고 결제를 조회한 뒤 같은 `verifyPayment` 와 `settlePayment` 로 `recordPurchase` 에 남긴다. 기대하는 상품·대상이 없어 `customData` 에서 읽는다. 취소·부분 취소 웹훅은 조회한 상태가 맞으면 구매 행에 환불 시각을 남긴다(`apps/web/lib/payment/webhookOutcome.ts`). 실패 웹훅은 까닭과 횟수만 남긴다. 응답 코드와 서명 규칙은 4.6 에 있다.
- 결제가 끝난 기록에는 계약 내용 구획(`apps/web/components/premium/PurchaseReceipt.tsx`)이 보인다. 줄은 `receiptFields`(`apps/web/lib/receipt.ts`)가 만든다. 상호·상품·금액·결제 시각(한국 시각)·거래번호(결제 아이디)·제공 방법·철회 조건·문의처이고 인쇄할 수 있다. `settled` 가 참이고 결제 아이디와 금액이 있고 환불 시각이 없는 기록에만 만든다. 보이는 사람은 결과를 만든 브라우저(소유자)뿐이다. 궁합은 두 결과 가운데 한쪽이라도 만든 브라우저에 보인다. 소유자 판정은 4.6 에 있다.

공유 이미지: `app/{result,match}/[id]/opengraph-image.tsx` 가 `next/og`(Satori)로 그린다. 유형 그림은 `typeArtDataUri` 가 자기 주소의 `/types/<이름>.jpg?v=<해시>` 를 fetch 해 jpg 바이트 그대로 data URL 로 넣는다. 요청 문맥이 없는 시험에서는 `public/types` 파일을 읽는다. 둘 다 못 하면 문양으로 물러선다. 그림은 `OgTypeArt` 가 라일락 띠 16px 를 두른 원으로 그린다. 무료로 여는 동안에는 궁합 그림에 점수·등급·카드 두 줄(`MatchProfile.card`)을 모두 싣는다. 유료일 때 열지 않은 궁합은 점수 자리를 "??" 로 둔다.

공유 이미지 글꼴: `next/og` 는 넘긴 글꼴에 없는 글자를 주소에 실어 구글 글꼴 서버에 묻는다. 별명이 나가지 않게 모든 글을 우리 글꼴로 그린다(`apps/web/server/newyear/og-fonts.ts`). 한국어·라틴 제목 글꼴은 번들에 싣고 나머지는 `public/og-fonts/` 에서 필요할 때 받는다. 별명은 `ogNames` 가 먼저 거른다. 우리 글꼴에 없는 이모지는 빼고 글자가 하나라도 없으면 기본 이름을 쓴다. 글꼴을 받지 못하면 서비스 이름만 있는 그림을 낸다. 경로 넷과 언어 여섯에서 바깥 요청이 0건인지는 `server/newyear/__tests__/og-own-fonts.test.ts` 가 본다.

공개 페이지의 공유 그림은 요청 때 그리지 않는다. `apps/web/scripts/share-preview/render.mts` 가 언어별 JPEG 을 미리 그려 `public/og/<언어>/` 에 두고 저장소에 올린다. 어떤 글과 물건을 넣을지는 `apps/web/server/seo/share-cards.ts` 의 `CARD_OF_KIND` 가 페이지 종류마다 정한다. 페이지는 `generateMetadata` 에서 `sharePreview(page, locale, { title, description })` 를 펼친다. 등록표에 종류를 더하거나 제목 문구를 바꾸면 `corepack pnpm --filter @crossfate/web share:previews` 로 달라진 그림만 다시 그린다. 빠뜨리면 `share-preview.test.ts` 가 실패한다. 두 갈래가 함께 그림을 더해 `manifest.json` 이나 `fonts/*.ttf` 가 충돌하면 main 쪽 파일을 고르고 `share:previews` 를 다시 돌린다. 빠진 글자와 그림은 스크립트가 채운다. 그림을 따로 정하지 않은 화면은 루트 레이아웃의 기본 그림을 물려받는다.

계산 시점: 저장하는 것은 입력뿐이고 판정·문장은 페이지를 그릴 때마다 계산한다. 규칙이나 문장을 바꾸면 이미 나간 결과 링크에도 바로 반영된다. 유형·축 판정·성격·영역 문장은 시각을 읽지 않는다(엔진 `computeBirthReadings` 가 시기 필드를 뺀 출생 읽기를 낸다). 지금 지나는 대운·luck-deep·match-deep 본문은 여는 날과 상관없이 `FIXED_READING_REFERENCE_TIME`(`apps/web/server/reading-reference-time.ts`, 2026-09-06 한국 시간 0시)으로 계산한다. `computeAll`·`computeSaju`·`computeNumerology` 는 기준 시각을 필수 인자로 받고 기본값이 없다. 올해 운세 요약만 `getNow()` 의 `kstYear` 를 따라 해마다 바뀐다. 페이지는 요청마다 `getNow()` 를 한 번 읽어 한국 시간 해(`kstYear`)를 정한다. 엔진에는 그해 7월 1일 12:00 UTC(`yearSummaryInstant`)를 따로 넘겨 그해 세운으로 요약 문장을 만든다. 그래서 요약은 한국 시간 1월 1일 0시에 바뀌고 런타임 시간대(Workers 는 UTC)를 타지 않는다. 운세 달력 올해 단계가 열린 한국어 페이지는 요약 자리에 올해 영역과 같은 `kstYear` 의 올해 문장을 넣는다(2026-11-04 사용자 결정).

### 4.3 저장소

- 고르기: `apps/web/lib/db/index.ts` 가 `getCloudflareContext().env.DB` 가 있으면 `d1Store`, 없으면(로컬 `next dev`) `fileStore` 를 쓴다. 한 번 고르면 모듈 안에 캐시한다.
- 인터페이스: `apps/web/lib/db/types.ts` 의 `Store` — `saveReading`·`getReading`·`deleteReading`·`saveMatch`·`saveReadingAndMatch`(초대받은 사람의 결과와 궁합을 한 묶음으로 저장)·`getMatch`·`listMatchesOf`·`findMatchBetween`·`deleteMatch`·`findPurchase`·`recordPurchase`·`markPurchaseRefunded`, `kind: "file" | "d1"`.
- D1(운영·개발 서버): 이관은 `apps/web/migrations/` 의 번호 순서 파일 여덟이다.
  - `apps/web/migrations/0001_init.sql` — 표 정의
  - `apps/web/migrations/0002_purchase_payment.sql` — 결제 열 `amount`·`payment_id`·`refunded_at` 추가
  - `apps/web/migrations/0003_purchase_payment_unique.sql` — 결제 아이디 부분 unique 인덱스 `purchases_payment_id_unique`
  - `apps/web/migrations/0004_purchase_consent.sql` — 동의 시각 열 `consented_at` 추가
  - `apps/web/migrations/0005_open_step_columns.sql` — 열어보기 열 `opened_at`(본문을 처음 연 시각)·`refund_claimed_at`(환불 처리를 시작해 잡아 둔 시각)·`refund_inquiry_at`(환불 문의 접수 시각) 추가
  - `apps/web/migrations/0006_fortune_calendar.sql` — `purchases` 를 다시 만들어 `period_key`·`viewer_result_id` 열을 더하고 표 제약 `unique(product_id, target_id)` 를 유일 색인 `purchases_period_uq` 로 바꿈. 상세 스냅숏 `period_deep_snapshots`, 그룹 `work_groups`·`work_group_members`, 남긴 판 `group_deep_kept_panels`·`group_deep_kept_peers`, 주간 열람 `weekly_views`, 재방문 보고 `revisit_reports` 표를 만듦
  - `apps/web/migrations/0007_purchase_currency_channel.sql` — 통화 `currency`(기본 `KRW`)·결제 채널 `pay_channel`(기본 `domestic`)·`settle_failure`·`settle_checked_at` 열 추가
  - `apps/web/migrations/0008_result_reactions.sql` — 결과 반응 표 `result_reactions(result_id, item_key, value 'yes'|'no', reacted_at)` 와 색인 `result_reactions_reacted_idx`
  - `readings(id, nickname, input JSON 문자열, created_at)`
  - `matches(id, reading_a, reading_b, created_at)` — 두 참조 모두 `on delete cascade`
  - `purchases(id, product_id, target_id, transaction_id, settled 0/1, paid_at, amount, payment_id, refunded_at, consented_at, opened_at, refund_claimed_at, refund_inquiry_at, period_key, viewer_result_id, currency, pay_channel, settle_failure, settle_checked_at)` — 표 제약 `unique(product_id, target_id)` 는 0006 이 뺐다. 대신 유일 색인 `purchases_period_uq`(`product_id`, `target_id`, 빈 값을 `''` 로 바꾼 `period_key`·`viewer_result_id`)가 `period_key` 가 없거나 환불하지 않은 행끼리만 유일하게 한다. 결제 아이디가 있는 행끼리만 유일한 부분 인덱스 `purchases_payment_id_unique` 는 0006 이 같은 정의로 다시 만들었다.
  - `apps/web/lib/db/types.ts` 의 `Purchase` 에서 `amount`·`paymentId`·`refundedAt`·`consentedAt` 은 값이 없으면 null 이다. `amount`·`paymentId` 는 결제 정보를 붙이기 전의 무료 기간 기록과 개발용 어댑터가 남긴 기록(`settled` 거짓)에서 비어 있다. `refundedAt` 은 환불하지 않은 행에서 비어 있다. `consentedAt` 은 동의 증거 없이 기록된 행(0004 이전 기록과 증거 없는 결제)에서 비어 있다.
  - 브라우저가 D1 에 닿을 길이 없어 공개 열쇠·행 수준 보안이 없다. 모든 읽기·쓰기는 서버가 중개한다.
  - 바인딩 `DB`, 운영 이름 `crossfate-db`, APAC 지역. 개발 서버는 `apps/web/wrangler.jsonc` 의 `env.dev` 가 같은 바인딩 `DB` 에 이름 `crossfate-dev-db` 를 건다. 이관 폴더는 운영과 같은 `migrations` 다.
- 파일(로컬 개발 전용): `apps/web/.data/store.json`(예전 `readings.json` 도 읽는다). 동시 쓰기에 맞지 않는다. 계정 없이 받아서 바로 돌려볼 수 있게 남겨 둔 길이다.
- 시험 대역 D1: `apps/web/lib/__tests__/sqliteD1.ts` 의 `sqliteD1` 은 Node 내장 SQLite 에 이관 파일을 적용한 것이다. 이 대역의 `batch` 는 문장을 차례로 돌릴 뿐 실제 D1 의 batch 원자성도 요청당 문장 수·바인딩 수 한도도 흉내 내지 않는다. 되돌리는 것까지 보려면 `countingD1(sqliteD1())`(`apps/web/test-support/smoke-marker.ts`)로 감싼다. batch 를 한 트랜잭션으로 묶고 호출 수도 센다. 그래서 대역 위 시험이 통과해도 운영 한도 안이라는 뜻은 아니다. 멤버 열 명 그룹 지우기 batch 가 문장 113개로 재지만(`apps/web/server/groups/__tests__/group-delete-batch.test.ts`) 운영 한도 안인지는 알 수 없다.
- 데이터베이스를 오가는 횟수: 운영 D1 은 싱가포르에 있고 한국 방문을 받는 Worker 는 미국 서부에서 돈다(2026-12-27 확인). 한 번 오가는 데 약 0.2초가 든다. 결과 화면이 열두 번을 차례로 오가 3초 넘게 걸린 적이 있다.
  - 서로 기다릴 까닭이 없는 읽기는 `Promise.all` 로 함께 시작한다. 요청 하나가 여는 연결은 여섯까지다.
  - 화면을 그리는 동안의 `getReading`·`getMatch`(`apps/web/lib/store.ts`)는 React 의 `cache` 가 한 번으로 묶는다. 서버 액션과 주소 처리기에서는 묶이지 않는다.
  - 이어서 쓰는 것은 `db.batch` 한 번으로 보낸다. 초대받은 사람의 결과와 궁합(`saveReadingAndMatch`)이 그렇다.
  - 화면에 영향이 없는 기록은 `finishAfterResponse`(`apps/web/lib/after-response.ts`)에 맡긴다. 던지지 않는 일만 넘긴다.
  - 화면마다의 횟수는 `apps/web/app/__tests__/page-round-trips.test.ts` 가 지킨다.
- 결과 삭제 연쇄: 서버 액션 `deleteMyReading`(`apps/web/app/actions.ts`)이 `deleteReading` 을 부른 뒤 `onResultDeleted`(`apps/web/server/groups/on-result-deleted.ts`)를 부른다.
  - `deleteReading` 은 그 결과의 반응(`result_reactions`)과 그 결과를 쓴 궁합(`matches`)과 결과 행을 한 쓰기 묶음으로 지운다. D1 은 `db.batch` 한 번이고 파일 저장소는 `save` 한 번이다.
  - `onResultDeleted` 는 `removeResultEverywhere` 로 그 결과의 그룹 멤버 행(`work_group_members`)과 남긴 판(`group_deep_kept_panels`·`group_deep_kept_peers`)을 지우고 비게 된 그룹(`work_groups`)도 지운다.
  - 그룹 정리가 던지면 서버 로그(`결과 지우기 뒤 그룹 정리에 실패했다`)에만 남기고 지우기는 성공으로 둔다. 남은 멤버 행은 볼 때 거른다고 코드 주석이 밝힌다.
  - 보관 기간이 지나 `purgeExpired` 가 지울 때는 `onResultDeleted` 를 거치지 않고 저장소 안에서 같은 정리를 한다. 구매 기록은 결과 삭제로 지우지 않고 보관 기간(`apps/web/lib/db/retention.ts`)에 따로 지운다.
  - 결과·궁합·그룹을 지우는 문장은 그 아이디의 주간 열람 줄(`weekly_views`)도 함께 지운다. D1 은 같은 `db.batch` 안에서 지우고(`apps/web/server/metrics/weekly-view-statements.ts`) 로컬은 메모리에 둔 줄을 지운다(`forgetLocalWeeklyViews`).
  - 결과를 지우는 새 경로는 이 목록을 모두 거쳐야 한다.
  - 궁합 하나만 지우는 `deleteMyMatch` 는 `deleteMatch` 로 그 궁합과 주간 열람 줄만 지운다. 같은 사람이 두 번 넣은 궁합은 함께 지운다(받은 사람이 지우면 그 브라우저가 만든 결과의 것만). 두 결과 가운데 하나를 만든 브라우저만 지울 수 있고 구매 기록이 있는 궁합은 지우지 않는다(`apps/web/server/invite/match-owner.ts`).
- 초대 화면에 모인 궁합: `apps/web/server/invite/friend-board.ts` 의 `loadFriendBoard` 가 그 결과가 든 최근 궁합 200건을 읽어 장면마다 잘 맞는 사람을 고른다. 결과를 만든 브라우저의 응답에서만 읽는다. 상대의 닉네임과 궁합 아이디만 화면으로 넘기고 상대의 생년월일과 결과 아이디는 넘기지 않는다. 궁합 화면의 결과 링크도 그 결과를 만든 브라우저에만 둔다. 궁합으로 시작한 사람(`/birth?start=match`)은 생년월일을 내면 결과 화면을 거치지 않고 이 화면으로 온다(`apps/web/lib/start-intent.ts` 의 `pathAfterBirth`).
- 첫 화면에서 내 것으로 돌아가는 줄: `apps/web/server/home/my-corner.ts` 의 `loadMyCorner` 가 소유 쿠키(`own_`)로 최근 결과 여섯을 읽어 모인 궁합이나 전에 본 결과로 가는 한 줄을 고른다. 쿠키가 없으면 저장소를 부르지 않는다. 0.7초를 넘기거나 실패하면 줄 없이 화면을 낸다. 첫 화면의 응답은 이 쿠키에 따라 다르다. 첫 화면을 캐시에 담아 돌려쓰려면 `own_` 쿠키가 있는 요청은 빼야 한다.
- 전에 넣은 생년월일로 바로 보기: 초대받은 브라우저에 소유 쿠키가 있으면 `apps/web/server/invite/one-tap.ts` 가 그 결과를 여섯 개까지 읽어 세 사람까지 단추로 낸다. 서버 액션 `matchWithMine` 은 소유 쿠키를 다시 확인하고 두 결과의 궁합이 이미 있으면(`findMatchBetween`) 새로 만들지 않는다. 같은 사람이 이 브라우저에서 앞서 넣은 다른 결과의 궁합도 찾아 그리로 보낸다. 결과와 소유 쿠키는 만들지 않는다. 동의를 받는 언어에서는 폼으로만 넣는다.
- 생년월일 폼과 바로 보기 단추의 실패: 연결이 끊기거나 저장소가 실패하면 `apps/web/components/forms/send-form.ts` 의 `sendForm` 이 받아 그 자리에 알리고 넣은 값을 남긴다. 다른 화면으로 넘어가라는 Next 의 신호는 다시 던진다. 새 판을 배포해 제출 주소가 없어진 화면은 새로 연다.
- 매일 도는 정리: Worker 의 예약 작업이 `apps/web/lib/db/daily-cleanup.ts` 의 `runDailyCleanup` 을 부른다. 보관 기간이 지난 결과·구매 기록과 130일이 지난 뽑기 기록을 따로 지운다. 하나가 실패해도 다른 하나는 돌고 실패는 예약 작업의 실패로 남는다.
- 받은 사람에게 싣지 않는 것: 네 기둥·별자리·생명수 같은 계산값과 태어난 곳은 결과를 만든 브라우저의 응답에만 싣는다. 접힌 본문도 응답에 들어가므로 가리지 않고 아예 만들지 않는다. 날짜 별명이 태어난 월일과 띠를 말하므로 나이·태어난 해·요일 가운데 하나만 더 보여도 생년월일이 하나로 정해진다. 그래서 무료 열기의 열 해 흐름(나이 구간과 「지금」 표시)과 행운 구획(태국 달력의 해, 요일과 짝인 색·방향, 생명수와 짝인 숫자)도 받은 사람에게는 만들지 않는다. 공유 미리보기 그림에도 요일과 요일에서 나온 강점을 싣지 않는다. `apps/web/server/result-view/__tests__/recipient-response.test.tsx` 가 결과·궁합·초대·그룹·공유 그림을 여섯 언어로 본다.
- 구매 기록 계약: `recordPurchase` 와 `markPurchaseRefunded` 의 약속은 `apps/web/lib/db/types.ts` 주석이 정하고 `apps/web/lib/db/d1.ts` 와 `apps/web/lib/db/file.ts` 가 함께 지킨다.
  - `recordPurchase` 는 저장된 실제 행을 돌려준다. 새 행이면 그 행이다. 이미 결제 아이디가 붙은 행은 덮지 않고 원래 행을 돌려주므로 같은 결제를 다시 불러도 결과가 같다. 부르는 쪽이 돌려받은 `paymentId` 가 내 것인지 본다.
  - 결제 아이디가 비어 있던 무료 기간 행만 결제 기록으로 올라가며 이때 `paidAt` 도 새로 쓴다. 같은 결제 아이디가 다른 대상에 이미 붙어 있으면 null 이다. `consentedAt` 은 새로 쓰는 행에만 실리고 덮지 않는 행의 값은 바뀌지 않는다.
  - 저장소는 `duplicate_payment` 를 내지 않는다. 이 결과 코드는 `settlePayment`(`apps/web/lib/payment/settle.ts`)의 것이다. 같은 결제 아이디가 이미 기록돼 있으면 `already` 로 끝낸다. 무료 기간 행(`settled` 거짓에 결제 아이디 없음)이 아닌 기존 행이 있으면 `duplicate_payment` 로 거절한다. `recordPurchase` 가 null 을 돌려주거나 돌려준 행의 `paymentId` 가 내 것이 아니어도 같다. 이때 서버 로그에 `[payment] 중복 결제 기록 거절 paymentId=… productId=… targetId=…` 한 줄을 남긴다.
  - `markPurchaseRefunded(paymentId, at)` 는 그 결제 아이디의 구매에서 `refundedAt` 하나만 바꾸고 저장된 행을 돌려준다. 이미 환불 시각이 있으면 덮어쓰지 않고 처음 시각이 든 원래 행을 돌려준다. 부르는 쪽은 돌려받은 `refundedAt` 이 넘긴 `at` 과 같은지 보고 내가 처음 기록했는지 안다. 그 결제 아이디의 행이 없으면 null 이다.
  - 환불한 행: `apps/web/lib/purchase.ts` 의 `findUnlockedPurchase` 와 `isUnlocked` 는 환불 시각이 있는 행을 닫힌 것으로 본다. 무료 기간 기록(`settled` 거짓)은 환불하지 않았으면 열린 채다. 환불한 행은 결제 아이디를 그대로 갖고 있어 새 결제가 기록되지 않는다. 그래서 `prepare` 는 환불한 대상이면 결제창을 열지 않고 거절한다. 부분 취소 웹훅도 환불로 기록해 대상을 닫는다. 모두 지금 코드의 동작이다.
- 새해 소원지 「내 줄」(`/bell`, 2027년 2월 21일 밤까지): 표가 필요 없는 판이고 `BELL_WISH_LINE` 이 꺼진 동안 화면에 나온다. 걸린 종이는 브라우저 저장소 `bell:paper:2027` 에만 남고(내 것 33장, 친구 것 3장) 서버를 부르지 않는다. 규칙은 `apps/web/lib/bell/wish-paper.ts`, 화면은 `apps/web/components/bell/WishPaper.tsx` 다. 모두의 소원줄이 켜지면 이 종이들은 줄 아래 「내가 건 소원지」 로 보이고(`MyPapers.tsx`) 모두의 줄에 건 장도 같은 자리에 남는다. 그래서 스위치를 켜고 꺼도 건 종이가 사라지지 않는다.
- 직접 쓴 소원(두 줄 공통): 쓴 글은 브라우저 저장소(`bell:paper:2027`·`bell:wish:2027` 의 `own`)와 저장한 그림에만 남는다. 서버와 보내는 주소에는 말로는 못 할 소원의 번호(12)만 나가고 모두의 줄에는 접힌 종이로 걸린다. 모르는 사람이 쓴 글을 밤새 지켜볼 사람이 없어서다.
  - 글을 요청·주소·분석 이벤트·문서 제목·파일 이름에 싣지 않는다. 시험은 `apps/web/components/bell/__tests__/wish-night.test.tsx` 의 「직접 쓰기」 다. 적는 칸은 맞춤법 검사를 끄고 쓴 글에는 `translate="no"` 를 단다. 브라우저 기능이 글을 바깥으로 보내지 않게 하려는 것이다.
  - 길이는 눈에 보이는 글자로 한국어·일본어 30자, 영어 60자다(`apps/web/lib/bell/own-wish.ts`).
  - 죽고 싶다는 뜻의 말이 있으면 막지 않고 건 뒤 상담 창구를 한 줄로 알린다(`apps/web/lib/bell/care.ts`). 브라우저 안에서만 살피고 결과를 남기지 않는다. 창구 번호는 `apps/web/content/bell/wish/*.json` 의 `write.care` 에 있고 공식 사이트에서 확인한 것만 적는다.
- 종의 스위치 둘(`apps/web/server/bell/switches.ts`): `BELL_WISH_LINE`(모두의 소원줄)과 `BELL_TOGETHER`(여럿이 이어 치는 종)는 Worker 값이 `on` 일 때만 켜진다. 요청마다 읽으므로 다시 배포하지 않고 켜고 끈다. 꺼져 있으면 DB 를 건드리지 않는다. `/api/bell/*` 는 404 이고 `/bell/<아이디>` 는 혼자 치는 종(`/bell`)으로 보낸다. 이때 친구의 소원 번호 `w` 를 함께 넘긴다.
  - 켜는 차례
    1. 이관 `0015_bells.sql`·`0016_bell_wishes.sql` 이 든 판을 배포한다. 미리보기와 운영 D1 에 표 넷이 생긴 것을 본다. 표가 없는데 먼저 켜면 종은 혼자 치기로, 소원줄은 고르기·저장·보내기만으로 물러선다.
    2. 미리보기에서 먼저 켠다. `wrangler secret put BELL_TOGETHER --env preview` 와 `BELL_WISH_LINE` 을 `on` 으로 넣는다. 미리보기 주소에서 소원지를 걸고 종을 만들어 친다. 1분 안에 예순 번 넘게 걸어 429 가 나오는지 본다. 어림값이라 정확히 61번째가 아니어도 된다. 두 값을 `off` 로 바꾼 뒤의 화면도 본다.
    3. 운영에는 바인딩 `BELL_GUARD` 가 붙었는지 본다. 지금 나가 있는 판의 id 를 적는다.
    4. 운영에서 `wrangler secret put BELL_TOGETHER` 를 `on` 으로 넣고 판 id 를 적는다. 이어서 `BELL_WISH_LINE` 을 `on` 으로 넣고 판 id 를 적는다. 대시보드의 일반 변수로 넣지 않는다. 같은 이름의 변수가 있으면 끌 때 `secret put` 이 실패한다.
  - 끄는 법
    - 줄만 내리려면 `wrangler secret put BELL_WISH_LINE` 에 `off` 를 넣는다. 화면은 「내 줄」 로 돌아가고 종은 그대로 돈다.
    - 앞단을 켜 두었으면 아래 비밀값을 바꾸기 전에 앞단을 먼저 끈다(`AGENTS.md` 「배포」).
    - 여럿이 치는 종을 내리려면 `wrangler secret put BELL_TOGETHER` 에 `off` 를 넣는다. 이미 퍼진 `/bell/<아이디>` 주소는 혼자 치는 종으로 열리고 소원 번호는 남는다. 그 종을 켜 둔 화면에서는 치기가 실패했다고 알린다.
    - 로그에 「한 시간에 걸 수 있는 소원지를 다 걸었습니다」 가 이어지면 `BELL_WISH_LINE` 을 `off` 로 바꾼다.
    - 마지막에 올린 판이 운영에 나가 있지 않으면 `secret put` 이 10215 로 거절된다. 그때는 `wrangler rollback <적어 둔 id> --yes --message "<까닭>"` 으로 켜기 전이나 하나만 켠 판으로 돌아간다. 코드도 그 판으로 돌아가므로 뒤에 올린 화면이 함께 사라진다.
    - `wrangler versions deploy <id>@100%` 로는 돌아가지 못한다. 그 판이 나가 있던 뒤로 비밀값이 바뀌었으면 10220 으로 거절된다. 2026년 12월 25일에 미리보기에서 셋을 모두 해 보고 확인했다. 배포 도구의 스스로 되돌림은 10220 을 만나면 `wrangler rollback` 으로 한 번 더 한다. 승인받은 후보를 낼 때는 그대로 멈춘다.
    - `wrangler versions secret put` 은 쓰지 않는다. 마지막에 올린 판에 값을 붙이므로 승인받지 않은 코드가 나갈 수 있다.
    - 다시 배포하면 판 id 를 새로 적는다. 2026년 12월 29일 밤 뒤에는 `release:dev` 로 후보도 올리지 않는다.
- 모두의 소원줄(스위치 `BELL_WISH_LINE`): `apps/web/server/bell/wish-store.ts` 의 약속을 메모리·파일·D1 세 구현이 함께 지킨다.
  - 표는 `0016_bell_wishes.sql` 의 셋이다. 줄 전체의 장수와 최근 소원 번호(`bell_wish_lines`), 소원마다의 장수(`bell_wish_counts`), 시간대마다의 장수(`bell_wish_hours`)만 남는다. 누가 언제 걸었는지는 남기지 않는다.
  - 접속 주소마다 1분에 60번까지 받는다(`apps/web/server/bell/guard.ts`, 바인딩 `BELL_GUARD`). 새 종 만들기도 같다. 통신사 주소 하나를 여럿이 나눠 쓰는 것을 셈에 넣은 수다. 접속 주소는 세는 열쇠로만 쓰고 남기지 않는다. Cloudflare 가 지역마다 따로 세는 어림값이다. `namespace_id` 가 같으면 Worker 가 달라도 한 통에 세므로 운영·개발·미리보기의 번호를 나눴다.
  - 사이트 전체로는 한 시간에 소원지 20,000장과 새 종 10,000개가 안전띠다. 어느 쪽이든 넘으면 429 다.
  - 철이 끝났으면 503 `closed` 이고 표가 없으면 503 `no_table` 이다. 이때 화면은 고르기·그림 저장·보내기만 남긴다.
  - 다음 철(2028년)에 함께 바꿀 것: `apps/web/lib/bell/wish.ts` 의 `WISH_SEASON`·`WISH_END`·`WISH_LAST_DAY`, `apps/web/server/bell/wish-room.ts` 의 `EVE`·`EVE_OVER`, `apps/web/server/bell/season.ts` 의 `CEREMONY_END`, `apps/web/content/bell/wish/*.json`·`paper/*.json` 의 `line.until`·`about.body` 날짜와 `paper/*.json` 의 `picture`, `apps/web/content/bell/reading/*.json` 의 올해 타종 글.
  - 소원 글을 고치면 `corepack pnpm --filter @crossfate/web bell:bake-wishes` 로 공유 그림을 다시 굽는다.
- 1,000원 소원지(`/bell/wish` 에서 쓰고 `/wish/<열쇠>` 에서 본다): 한국어에만 있고 2026년 12월 28일부터 2027년 2월 14일 밤 11시까지 판다. 상품 값과 날짜는 `apps/web/lib/wish/product.ts`, 화면은 `apps/web/components/wish/`, 서버는 `apps/web/server/wish/` 다.
  - 소원지 기준이 든 약관·환불 정책·개인정보처리방침의 새 판은 2027년 1월 8일에 모두에게 적용된다(`WISH_TERMS_START`). 그 전에 사는 사람에게는 새 판을 먼저 적용하는 데 결제 화면에서 따로 동의를 받는다. 화면은 새 판만 보이는 주소(`/legal/<문서>/editions/2027-01-08`)와 확인 칸을 보이고 서버는 요청의 `early` 가 `true` 가 아니면 400 `not_agreed` 로 거절한다. 파는 동안에는 세 문서의 한국어 화면도 본문 앞에 새 판을 먼저 적용한다고 알린다. 새 판에 동의했다는 칸은 표에 따로 없다. 그 전에 시작한 결제는 모두 서버가 동의를 본 것이므로 계약 내용은 결제 시각만 보고 「적용한 기준」 줄을 더한다. 1월 8일 0시부터는 링크와 칸이 사라지고 서버도 `early` 를 보지 않는다.
  - 스위치는 둘이다(`apps/web/server/wish/switch.ts`). `WISH_SALES` 가 `on` 이고 파는 때여야 판다. `WISH_OWN_OPEN` 은 고쳐 쓴 글을 펴서 거는 일만 켠다. 둘 다 비밀값으로 넣고 요청마다 읽는다. `WISH_SALES` 를 꺼도 이미 걸린 소원지의 보기·같이 빌기·신고·내리기·환불·새벽 청소는 그대로 돈다.
  - 표는 `0017_bell_paid_wishes.sql` 의 `bell_paid_wishes` 다. 저장소는 메모리·D1 두 구현이 같은 의미를 지킨다. 로컬 `next dev` 는 메모리를 써서 서버를 끄면 사라진다. 누가 빌었고 누가 신고했는지는 남기지 않는다.
  - 돈은 `apps/web/server/wish/settle.ts` 의 `settleWishPayment` 하나가 확인하고 건다. 웹훅은 바로 부르고 화면·모바일 복귀·새벽 청소는 포트원에 먼저 묻는 `confirmWish` 를 거친다. 구매 행은 상품 id `bell-wish` 로 남고 `ProductId`(리포트 상품)에는 넣지 않는다.
  - 열쇠가 든 주소를 아는 사람은 글을 읽는다. 그래서 열쇠와 글을 로그·분석·화면 HTML·문서 제목·공유 카드에 싣지 않는다. 줄에는 번호만 나간다. 시험은 `server/wish/__tests__/log-leak.test.ts`·`view.test.ts` 와 `components/wish/__tests__/wish-pages.test.tsx` 다.
  - 같이 빌기는 접속 주소와 종이 한 장마다 1분에 5번까지 받는다(바인딩 `PRAY_GUARD`).
  - 운영자는 `scripts/ops/wish.mjs` 로 신고된 글과 기다리는 글을 읽고 내린다. 쓰는 법은 그 파일 머리말에 있다. 아침 알림을 launchd 로 걸 때는 링크가 아닌 실제 경로를 쓰고 `StandardOutPath` 를 두지 않는다.
  - 소원지 이전 판으로 되돌리기 전에 `WISH_SALES` 를 끄고 되돌린 뒤 `wish.mjs list` 를 한 번 돌린다. 비밀값도 그 판의 값으로 돌아가므로 되돌린 뒤 `WISH_SALES` 와 `WISH_OWN_OPEN` 을 다시 넣고 `/bell/wish` 를 본다. 한 장이라도 팔린 뒤에는 소원지가 든 판 가운데서 골라 되돌린다.
- 이관 적용 상태(어느 D1 에 무엇이 들어갔는지)는 쓰는 순간 낡으므로 적지 않는다. 확인은 `wrangler d1 migrations list <DB 이름> --remote` 로 한다. 운영 D1 은 `crossfate-db` 이고 개발 서버 D1 은 `crossfate-dev-db` 에 `--env dev` 를 더 붙인다. 이관 순서와 승인 규칙은 `AGENTS.md` 배포 절에 있다.
- Supabase: `28c9258` 에서 어댑터·스키마·스크립트·의존성을 걷어냈다. `supabase/.temp/` 두 파일만 git 에 남아 있었고 이것도 repo-hygiene TASK-3 에서 지웠다.
- 캐시: OpenNext 증분 캐시(R2·KV)는 붙이지 않았다(`open-next.config.ts`).

### 4.4 화면(라우트)

| 경로 | 내용 | 색인 |
|---|---|---|
| `/` | 랜딩. 무엇을 받는지, 네 체계 소개, 자주 묻는 질문(JSON-LD 같은 출처) | 색인 |
| `/birth` | 생년월일 입력. 양력·음력(윤달), 시간·성별은 선택 | 색인 |
| `/result/{id}` | 개인 결과 + 인생 흐름 상세(유료) | noindex |
| `/invite/{id}` | 궁합 초대. 만든 사람은 링크를 보내고 모인 궁합을 보고 받은 사람은 자기 생일을 넣는다 | noindex |
| `/match/{id}` | 궁합(점수부터 유료) | noindex |
| `/match` | 두 생일로 바로 보는 무료 사주 궁합. 셈은 브라우저가 하고 생일을 저장하거나 보내지 않는다. 여는 언어는 `apps/web/i18n/match-page-locales.ts` 에 있다 | 색인 |
| `/system/{체계}` | 체계 해설 넷 | 색인 |
| `/compare/{a}-vs-{b}` | 체계 비교 여섯 쌍 | 색인 |
| `/type/{유형}` | 유형 서른두 개 | 색인 |
| `/legal/{문서}` | 이용약관, 개인정보처리방침, 취소·환불 정책 | 색인 |

앱 안에서 옮기는 링크는 `apps/web/components/ui/Link.tsx` 를 쓴다. 새 화면을 기다리는 동안 눌린 모양을 보이고 다시 눌러도 처음부터 다시 받지 않게 붙든다. `next/link` 를 바로 가져오면 린트가 막는다.

- 미리 받기: 화면을 모두 요청 때 그리므로 링크는 누른 뒤에야 본문을 받는다. `prefetch` 를 `true` 로 주면 본문까지 미리 받아 5분 동안 쓴다. 메뉴(`NavLink`)와 첫 화면 카드(`HomeCardLink`)만 이렇게 둔다. 링크가 많은 자리에 켜면 화면 하나를 열 때마다 서버 요청이 그만큼 는다.
- 받아 둔 것이 비워지는 때: 서버 액션이 쿠키를 바꾸거나 `revalidatePath` 를 부를 때, `router.refresh()` 를 부를 때다.
- 서버 액션 뒤에 옮길 때: 액션이 쿠키를 바꿨으면 한 박자(`setTimeout`) 뒤에 `router.push` 를 부른다. 바로 부르면 새 화면을 두 번 받는다. 부른 뒤에는 폼 동작을 바로 끝낸다. React 가 끝나지 않은 폼 동작과 이동을 함께 그려 이동이 그만큼 늦는다. 본보기는 `apps/web/components/invite/InviteFormClient.tsx` 의 `useInviteAction` 이다.
- 라우터의 요청에는 시간 한도가 없다. 연결이 멎으면 기다림 화면이 남으므로 초대 폼은 8초 뒤에 문서를 새로 연다.
- 미리 받기와 앱 안 이동은 개발 서버에서 다르게 돈다. `cf:preview` 로 본다.

자기 칸 이름은 화면마다 다르게 보인다. 앞말이 날짜마다 하나라 이름만으로 태어난 달과 날이 풀리기 때문이다.

- 개인 결과: 이름과 글 전부(`birthCellView`). 한국어·영어·일본어·중국어 번체·태국어·베트남어에 나오고 나머지 세 언어에는 나오지 않는다.
- 궁합: 두 사람의 태어난 계절과 띠로 지은 이름만(`birthCellSeasonView`). 이 화면은 남에게 보내는 화면이라 달과 날을 드러내지 않는다. 그래도 점수와 유형을 거꾸로 셈하면 날짜가 좁혀진다. 이 점은 초대받은 사람의 폼 안내(`apps/web/i18n/friend-board.json` 의 `guestNotice`)가 알린다.
- 그룹: 내 계절 이름만 보인다. 동료의 계절 이름은 `apps/web/lib/group-season-name-switch.ts` 로 꺼 두었다. 개인정보처리방침이 멤버에게 보이는 것을 동료 번호·점수·그해 한 줄로 적고 있어 방침을 고치고 알린 뒤에 켠다.

이번 주·올해·그룹 운세는 `apps/web/i18n/fortune-calendar-locales.ts` 목록에 든 언어에만 있다. 언어를 더하는 차례도 그 파일 머리에 있다.

- 목록 밖 언어로 그룹 주소를 열면 한국어 주소로 옮긴다. 결과·궁합 화면에는 구획이 나오지 않는다.
- 한 그룹에 언어가 다른 사람이 함께 있어도 된다. 저장소에는 결과 아이디만 있고 글은 볼 때마다 보는 사람 언어로 만든다.
- 문장을 고르는 번호는 언어와 상관없이 같다. 그래서 같은 사람은 어느 언어로 보아도 같은 뜻의 문장을 받는다.
- 한국어 문장이 저장된 곳은 남은 판(`fc_group_kept_peers.content`)과 열람 스냅숏 둘이다. 남은 판은 사전 순번을 되찾아 그 언어 문장으로 바꿔 낸다(`localizeStoredGroupDeep`). 스냅숏은 한국어 밖에서 읽지도 쓰지도 않는다.
- 한국어 사전 문장을 고치면 이미 저장된 옛 문장은 순번을 찾지 못해 다른 언어 화면에서 빈 글이 된다.
- 결제는 한국어에만 있다. 다른 언어에서는 구매·열기 자리를 그리지 않고 결제 시작 요청도 `not_korean` 으로 거절한다.

### 4.5 배포

- 빌드·배포(`apps/web` 안에서):
  - `corepack pnpm cf:preview` — 로컬 D1 에 표를 만든 뒤(`d1:local`) OpenNext 빌드 + workerd 프리뷰
  - `corepack pnpm cf:build` — OpenNext 빌드 뒤 `scripts/release/hoist-server-texts.ts` 로 글을 한 벌로 모은다. `cf:preview`·`cf:deploy`·`release:build` 가 모두 이 명령을 쓴다. Next 는 라우트 묶음마다 같은 글을 다시 싣고(많게는 15벌) 묶음 도구는 한글 한 자를 `\uXXXX` 여섯 바이트로 적는다. 이 단계가 그 글을 `server-texts.txt` 한 벌로 옮기고 wrangler 가 Text 모듈로 따로 올린다. 묶음에 ASCII 밖 글자가 하나라도 남으면 V8 이 묶음 전체를 글자마다 2바이트로 들어 메모리(한도 128MB)를 두 배 쓴다. wrangler 가 함께 묶는 `worker.ts` 쪽 모듈에서는 객체·배열 안 한국어 주석과 정규식 안 한글이 그런 글자로 남는다.
  - `corepack pnpm d1:remote` — 운영 D1 에 아직 안 돈 이관 파일(`apps/web/migrations/`)을 적용(순서와 승인 규칙은 `AGENTS.md` 배포 절)
  - `corepack pnpm cf:deploy` — OpenNext 빌드 + 운영 배포
- Worker 설정(`apps/web/wrangler.jsonc`): 이름 `crossfate`, main `worker.ts`, 정적 자산 바인딩 `ASSETS`, D1 바인딩 `DB`, 호환 플래그 `nodejs_compat`·`global_fetch_strictly_public`, `keep_vars: true`.
- Worker 진입점(`apps/web/worker.ts`): 접속 나라(`request.cf.country`)가 막는 나라(`lib/geo/blocked.ts` 의 사우디·카타르·중국 본토)면 Next 를 거치지 않고 451 안내 화면을 돌려주고, 아니면 `.open-next/worker.js` 로 넘긴다. 정적 자산은 Worker 앞에서 나가므로 막지 않는다. `.open-next/worker.js` 는 빌드 때 생겨서 `worker.ts` 는 tsconfig 에서 뺀다.
- 배포 주소: `https://crossfate.app`(`apps/web/.env.production` 의 `NEXT_PUBLIC_SITE_URL`, 빌드 때 박힘). 도메인은 Cloudflare Registrar 에서 샀고 `wrangler.jsonc` 의 `routes` 에 커스텀 도메인으로 건다. `www.crossfate.app` 과 예전 주소 `https://crossfate.green5940.workers.dev` 는 `next.config.ts` 의 `redirects` 가 본 주소로 넘긴다. 운영 주소를 `http` 로 열면 Worker 진입점이 308 로 `https` 본 주소에 보낸다(`apps/web/lib/hostPolicy.ts` 의 `moveToHttps`). 정적 자산은 Worker 앞에서 나가므로 이 이동을 거치지 않는다. `routes` 를 두면 wrangler 가 workers.dev 주소를 기본으로 꺼 버려서 `workers_dev: true` 를 명시한다(끄면 이미 퍼진 링크가 끊긴다).
- 환경 변수: `.env*` 는 전부 Worker 번들에 들어간다. 비밀은 `wrangler secret put`. 로컬 전용 값은 `.env.development.local`.
- 방문 통계: Cloudflare Web Analytics 수동 비컨. 루트 레이아웃(`app/[locale]/layout.tsx`)이 `lib/webAnalytics.ts` 가 만든 인라인 스크립트를 싣는다. `.env.production` 의 `NEXT_PUBLIC_CF_BEACON_TOKEN` 이 비어 있으면 싣지 않는다. 토큰이 사이트 주소에 묶여 있어 브라우저 주소가 `NEXT_PUBLIC_SITE_URL` 과 같을 때만 비컨을 붙인다(로컬 프리뷰·개발 Worker 에서 CORS 오류로 연기 테스트가 깨지지 않게). 클라이언트 컴포넌트로 붙이면 서버 액션 뒤 결과 화면에서 빌드에 없는 조각 파일을 불러 404 가 났다. 대시보드의 자동 삽입은 켜지 않는다(두 번 센다). 2026-10-09 에 토큰을 채웠고 같은 날 한국 처리방침 「쿠키와 방문 통계」 절이 이 도구를 밝혔다. 그 전의 방문자 수는 대시보드의 도메인 Analytics(엣지 집계)로 본다.
- 서버가 적는 방문 기록: Worker 가 응답을 만든 뒤 Analytics Engine 에 적는다. 코드는 `apps/web/server/landing/` 이고 운영 도메인의 요청만 적는다. 앞단(`front/`)이 스스로 답한 화면은 앞단이 같은 함수로 적는다.
  - 데이터셋은 셋이다. `crossfate_landing` 은 밖에서 들어온 문서 요청의 출처, `crossfate_crawl` 은 이름을 밝힌 로봇, `crossfate_visit` 은 착지 한 건마다 사람인지 이름을 숨긴 봇인지를 적는다. IP·쿠키·User-Agent·망 이름·아이디는 적지 않는다.
  - `crossfate_visit` 에는 사람이 한 일도 `deed` 로 적는다(`deed-point.ts`). 저장하지 않아 D1 로 셀 수 없는 것만 적고 지금은 셋이다. `newyear_result` 는 신년 운세 결과가 나온 횟수로 서버 액션이 적는다(`deed.ts`). `ddi_read` 는 우리 화면에서 띠 하나의 운세를 골라 연 횟수로 Worker 가 적는다. 둘은 누른 화면의 주소에서 광고 표지를 읽어 함께 적는다. `pay_refused` 는 포트원이 실패 웹훅으로 알려 온 막힌 결제다(4.6). 손님의 요청이 아니라서 나라·기기·광고 표지 칸이 빈다. 입력한 값과 결과와 고른 띠는 적지 않는다. 새 판이 나간 뒤 옛 탭에서 누르거나 통째로 연 띠 화면을 새로 고치면 `ddi_read` 가 한 번 더 적힐 수 있다.
  - 운영자 기기는 `/api/visit/mine` 을 한 번 열어 `crossfate_visit` 에서 뺀다. 착지에는 그대로 남는다. 머리글로 숨은 봇을 가르는 규칙과 까닭 이름은 `hidden-bot.ts` 에 있다. 아이디가 든 주소를 브라우저 표시 없이 연 것은 `link_preview` 로 가른다. 보내거나 복사한 사람이 있어야 열리는 주소라 링크가 퍼진 흔적으로 본다.
  - 머리글이 브라우저 같아도 바로 사람으로 적지 않는다. 화면을 내준 뒤 25초까지 지켜보다가 그 화면에서 `rsc` 요청이 오면 `person` 으로 적는다. 메뉴가 다음 화면을 미리 받는 요청이 이것이다(`components/ui/NavLink.tsx`). 스크립트가 붙기 전에 링크를 눌러 우리 화면을 통째로 연 요청(`sec-fetch-site: same-origin`)이나 폼을 낸 요청(`next-action`)이 와도 사람이다. 끝까지 없으면 `hidden_bot` 에 까닭 `page_only` 로 적는다. 데이터를 아끼는 브라우저(`save-data: on`)는 미리 받지 않으므로 머리글만 보고 바로 사람으로 적는다.
  - 뒤따른 요청은 `caches.default` 의 `/__visit/<해시>` 에 60초 동안 표시로 남긴다(`follow.ts`). 해시는 화면 경로, 나라, 망 번호, User-Agent 를 뭉갠 SHA-256 이다. 원래 값과 IP 는 표시에도 로그에도 남기지 않는다. 켜진 앞단은 뒤따른 요청을 뒤로 넘길 때 자기 쪽에도 표시를 둔다. 두 Worker 가 이 캐시를 함께 쓰는지는 확인하지 못했다.
  - 새로 고치거나 뒤로 가서 다시 연 화면(`sec-fetch-site: same-origin`)은 `crossfate_visit` 에 적지 않는다. 브라우저가 처음 들어올 때의 앞 주소를 다시 보내서 네이버에서 또 온 것처럼 보인다(2026-12-29 새벽에 광고로 온 손님 한 명에게서 봤다). `crossfate_landing` 은 S7 판정이 앞뒤를 견주는 기록이라 그대로 두었다. 그래서 두 기록의 방문 수가 조금 다르다.
  - 표시는 그것을 둔 접속 지점 안에서만 보인다. 한 휴대폰의 화면 요청과 뒤따른 요청이 다른 지점으로 가기도 한다(2026-12-29 새벽에 같은 손님이 1분 사이에 오사카와 도쿄를 오가는 것을 봤다). 그래서 화면을 내줄 때도 `/__visit/opened/<해시>` 를 지켜보는 25초 동안 둔다. 뒤따른 요청이 이 표시를 못 보면 `crossfate_visit` 에 `followed`·`elsewhere` 한 줄을 적는다. 다른 지점으로 왔거나 지켜보기가 끝난 뒤에 처음 이어 온 요청이다. 들어온 길과 앞 호스트는 모르므로 비운다. 방문자 대시보드(ai-config 의 `aic-visits`)가 화면·언어·광고 표지·나라·기기가 같고 때가 맞는 `page_only` 를 이 줄과 짝지어 사람으로 옮긴다. 짝이 없는 `followed` 는 우리 화면 안에서 옮겨 다닌 흔적이라 버린다.
  - 앞단의 표시는 앞단에 걸린 길로 온 요청에만 생긴다. `front/routes.json` 에서 끝에 `*` 가 없는 길(`/en`, `/ja`, `/type` 따위)은 `?_rsc=` 가 붙은 요청에 걸리지 않는다. 그래서 두 Worker 가 캐시를 함께 쓰지 않으면 앞단이 낸 영어·일본어 첫 화면의 방문은 사람도 모두 `page_only` 가 된다. `rest` 단계를 붙이기 전에 캐시를 함께 쓰는지 운영에서 확인한다.
  - 기다리는 일은 응답을 보낸 뒤 `waitUntil` 에서 한다. 손님은 기다리지 않지만 Worker 의 걸린 시간 통계에는 25초짜리 요청이 보인다.
  - 덜 세는 경우가 있다. 화면을 그리기 전에 떠난 사람(대개 3초 안), 25초 안에 한 번도 보지 않은 뒤 탭, 자바스크립트를 끈 사람은 `page_only` 에 든다. 구글 검색이 미리 받아 둔 화면(안드로이드 크롬)도 망 번호가 달라 `page_only` 가 된다. 화면을 받은 직후 망이나 접속 지점이 바뀐 사람은 기록에는 `page_only` 로 남고 대시보드에서만 사람으로 옮겨진다. 거꾸로 집 인터넷에서 진짜 크롬을 띄워 스크립트까지 돌리는 봇은 사람으로 센다.
- 정적 자산 캐시(`apps/web/public/_headers`): `/_next/static/*`, `/types/*` 를 1년 immutable 로. 그림 주소에 `?v=<ART_VERSION>` 를 붙여 그림이 바뀌면 주소가 바뀐다.
- CI: GitHub Actions(`.github/workflows/ci.yml`)가 PR 과 `main` 푸시마다 job 두 개를 돌린다. `CIC-0001 local gates` 는 설치·단위 테스트(`acceptance` 경로 제외)·타입 검사·린트·`next build` 를 차례로 돌리고 머지 기준이다. 명령은 로컬 무인 게이트 설정(`ultra.config.json`, 저장소에 올리지 않음)과 글자까지 같다. `CIC-0002 acceptance` 는 인수 테스트 경로만 돌리고 머지 기준이 아니다. 저장소는 공개이고(까닭은 `AGENTS.md` 「검증」) 브랜치 보호로 필수 체크를 걸지 않았다. 연기 테스트는 로컬에서 손으로 돌린다. 운영 배포(`cf:deploy`)도 CI 가 하지 않는다. 사용자 승인 뒤에 로컬에서 부른다.
- Workers 요금제와 CPU 한도: Workers Paid. `wrangler.jsonc` 에 `limits.cpu_ms: 30000` 을 둔다(`a3364b0`). 무료 요금제의 요청당 10ms 로는 페이지(약 300ms)와 공유 이미지(0.8~3초)가 한도를 넘어 503 이 났다. 무료 계정이면 이 설정 때문에 배포가 거절되므로 유료 적용 여부를 확인하는 구실도 한다.
- 개발 서버(`apps/web/wrangler.jsonc` 의 `env.dev`): 포트원 테스트 결제와 웹훅을 운영과 떨어진 곳에서 시험하려고 둔다.
  - 주소는 `crossfate-dev.green5940.workers.dev` 이다. `routes` 를 비워 운영 도메인을 가져가지 않고 `workers_dev` 를 켠다. D1 은 `crossfate-dev-db`(바인딩 `DB`, 이관 폴더는 운영과 같은 `migrations`)다.
  - 배포: `cd apps/web && corepack pnpm cf:build && corepack pnpm exec opennextjs-cloudflare deploy --env dev`
  - 이관: `corepack pnpm exec wrangler d1 migrations apply crossfate-dev-db --env dev --remote`. 대기 목록은 같은 인자로 `corepack pnpm exec wrangler d1 migrations list crossfate-dev-db --env dev --remote` 를 부른다.
  - `apps/web/package.json` 의 scripts 가운데 `cf:deploy`·`d1:remote` 는 운영(`crossfate-db`)만 가리킨다. 개발 서버용 script 는 없고 개발 서버 명령은 위 CLI 두 줄이다. `cf:preview`·`d1:local` 은 로컬 프리뷰용이다.
  - 위 두 줄은 실제 개발 서버 배포로 검증하지 않았다. `opennextjs-cloudflare deploy` 가 `--env` 인자를 받는 것과 `migrations list` 가 동작하는 것만 확인했다. 첫 개발 서버 배포 때 사람이 두 줄을 그대로 돌려 보고 다르면 이 절과 `AGENTS.md` 배포 절의 개발 서버 줄을 고친다.
  - `--env dev` 를 빼먹으면 배포는 운영 Worker 로 나간다. 이관 이름을 `crossfate-db` 로 쓰면 운영 D1 이다.
  - 비밀값은 `wrangler secret put <이름> --env dev` 로 개발 서버에만 넣는다. 이름은 `PORTONE_API_SECRET`·`PORTONE_WEBHOOK_SECRET`·`PORTONE_STORE_ID`·`PORTONE_CHANNEL_KEY`·`PORTONE_CHANNEL_TYPE` 과 `OWNER_SECRET` 이다. 테스트 채널 결제를 받으려면 `PORTONE_CHANNEL_TYPE` 을 `TEST` 로 둔다. 채널 종류가 다르면 결제 확인에서 거절한다. `OWNER_SECRET` 이 없으면 결과 지우기 버튼과 계약 내용 줄이 보이지 않는다.
  - noindex: 요청 호스트가 `crossfate.app`·`www.crossfate.app` 이 아니면 Worker(`apps/web/worker.ts`)가 응답에 `X-Robots-Tag: noindex, nofollow` 를 붙인다(`apps/web/lib/hostPolicy.ts` 의 `noindexOffProduction`). 정적 자산 응답은 Worker 를 거치지 않아 이 헤더가 붙지 않는다.

#### 환불 운영

환불과 결제 대조는 `scripts/ops/` 의 스크립트 둘이 맡는다. 여기에는 요약만 적는다. 사용법과 운영 절차와 종료 코드는 각 스크립트 머리말에 있다.

- `scripts/ops/refund.mjs` 는 결제 아이디와 문의 접수 시각(`--inquiry-at`, 오프셋을 붙인 ISO 8601 시각이며 `--orphan` 만 받지 않는다)을 받아 환불할 수 있는지 판정한 뒤, 환불이면 포트원 결제를 전액 취소하고 D1 구매 행의 `refunded_at` 과 `refund_inquiry_at` 에 시각을 남긴다. 그러면 `apps/web/lib/purchase.ts` 의 `isUnlocked` 가 거짓이 되어 리포트가 다시 잠긴다. 판정은 열람 여부를 먼저 보고(구매자가 이미 열었으면 거절) 그다음 문의 접수 시각이 환불 기간(결제 확인 날짜의 다음 날을 1일로 센 7일째 날 23:59:59 KST 까지) 안인지 본다. 기간은 스크립트를 돌린 시각이 아니라 문의 접수 시각으로 잰다. 실행 흐름은 `scripts/ops/refund-run.mjs` 에 있고 포트원 호출과 wrangler 로 부르는 D1 은 `scripts/ops/refund-adapters.mjs` 에 있다.
- 기본은 dry-run 이다. 포트원 결제와 D1 행을 읽기만 하고 계획(결제 아이디·금액·대상·채널 종류·바뀔 D1 행)을 출력한다. 열람함·기간 지남 거절도 dry-run 에서 같게 나온다. `--execute` 를 붙여야 바뀐다. `--local` 또는 `--remote` 는 꼭 주고 개발 서버 D1 은 `--env dev` 를 더한다. 포트원 API 비밀은 환경 변수 `PORTONE_API_SECRET` 으로 받고 인자로 받지 않는다.
- 개발 서버 리허설처럼 테스트 채널 비밀이 파일에 있으면 `node --env-file=<그 파일> scripts/ops/refund.mjs …` 로 넘긴다. 비밀이 셸 기록과 명령줄에 남지 않는다. 넘기기 전에 그 파일의 `PORTONE_CHANNEL_TYPE` 이 `TEST` 인지 본다(2026-10-11 개발 서버 리허설에서 dry-run·`--execute`·대조 스크립트를 이 방식으로 돌렸다).
- 환불 보호 순서: 그룹 상세(`group-deep`) 열어보기는 본문을 먼저 만든 뒤에 열람 시각을 남긴다(`apps/web/server/fortune-calendar/open-period-deep.ts` 의 `openGroupDeep`). 반대로 하면 본문 만들기가 실패해도 열람 시각이 남아 구매자가 환불을 받지 못한다. 본문 만들기가 던지면 500 이고 열람 시각을 저장하지 않는다는 것을 지금 멤버의 열기 경로에서 `apps/web/server/fortune-calendar/open-period-deep.test.ts`(「지금 동료의 본문을 만들다 던지면 500 이고 열람 시각을 저장하지 않는다」)가 지킨다. 개인 결과·궁합 리포트(`apps/web/server/open-step/open-report.ts`)는 목차만 읽는 존재 확인, 열람 시각 저장, 본문 읽기 순서다.
- `--orphan` 은 D1 에 행이 없는 이중 결제를 포트원 쪽만 취소한다. D1 에 그 결제 아이디의 행이 있으면 거절한다.
- 종료 코드와 부분 완료(취소 접수만 됐거나 취소 뒤 D1 기록이 안 된 경우) 처리는 `scripts/ops/refund.mjs` 머리말을 본다.
- 포트원 콘솔처럼 스크립트 밖에서 취소해도 취소 웹훅이 같은 기록을 남긴다(4.6).
- `scripts/ops/reconcile-payments.mjs` 는 포트원에는 결제 완료인데 D1 에 없는 결제를 찾아 보여 준다. 읽기 전용이라 취소하지 않고 D1 도 바꾸지 않는다. `--from` 이 필수이고 `--until` 을 생략하면 현재보다 10분 앞이다. 결제 직후 아직 확인하지 않은 결제를 이중 결제로 오인하지 않으려는 것이다.
- 대조 출력에서 같은 대상에 기록된 다른 결제가 있으면 이중 결제로 보이고 없으면 결제만 되고 리포트가 안 열린 건일 수 있다. 출력에는 `scripts/ops/refund.mjs` 에 `--orphan` 을 붙인 취소 명령 예시가 들어간다.
- 환불 스크립트(`scripts/ops/refund*.mjs`)는 TS 구현(`apps/web/server/refund/run-refund.ts`)과 별도 사본이다. `.mjs` 는 TS 를 import 하지 못한다. 달러 환불 출력 표기(`US$1.99`)와 시각 표기는 한쪽을 고치면 다른 쪽도 맞추고 `scripts/ops/refund-output.test.mjs` 가 두 구현의 출력을 줄 단위로 견준다. 달러 취소를 보내기 전에 포트원의 결제 통화가 구매 기록의 통화와 같은지 대조하는 단계는 TS 쪽(`apps/web/server/refund/payment-canceller.ts`)에만 있다.
- 에이전트는 사용자 승인 없이 환불 스크립트를 `--remote --execute` 로 돌리지 않고 대조 스크립트를 `--remote` 로 돌리지 않는다. 두 스크립트 머리말에 같은 규칙이 있다.

#### 열어보기 운영 스크립트

열어보기 단계를 배포할 때 한 번 돌리는 채우기와 그 뒤 매달 재는 대조 둘은 `apps/web/scripts/ops/` 의 `.ts` 스크립트 셋이 맡는다. 여기에는 요약만 적는다. 사용법과 종료 코드는 각 스크립트 머리말에 있다.

- `backfill-opened-at.ts` 는 배포 시각 앞에 결제가 확인된 구매의 열람 시각을 배포 시각으로 채운다. 같은 배포 시각으로 다시 돌려도 더 바뀌지 않는다. 채운 값은 지우지 않으므로 배포 시각이 지금보다 뒤면 아무것도 쓰기 전에 종료 코드 1 로 거절한다.
- `unopened-rate.ts` 는 배포 시각 뒤에 결제된 구매 가운데 결제 확인 뒤 168시간 안에 열지 않은 비율을 잰다. `refunded-after-open.ts` 는 열람 뒤 환불된 건수를 센다. 둘 다 배포 시각 뒤 결제만 센다.
- 실행은 저장소 뿌리에서 `node apps/web/scripts/ops/<이름>.ts --deployed-at <D> … (--local | --remote) [--env <이름>]` 이다. Node 22 가 타입을 지우고 바로 읽는다. 22.18 부터는 플래그 없이 돌고 22.6 이상 22.18 미만은 `--experimental-strip-types` 를 `node` 뒤에 붙인다. 별도 실행 도구는 더하지 않았다. 표준 오류에 `MODULE_TYPELESS_PACKAGE_JSON` 경고가 한 줄 나오는데 `apps/web/package.json` 에 `type` 이 없어서이고 동작에는 영향이 없다.
- `--local` 과 `--remote` 는 정확히 하나를 꼭 준다. 기본 대상이 없다. `--remote` 는 운영 D1 이고 개발 서버 D1 은 `--remote --env dev` 다. `unopened-rate.ts` 는 `--measured-at`(재는 달 1일 00:00+09:00)도 꼭 준다. wrangler 로 D1 을 부르므로 운영자 터미널이 wrangler 로그인 상태여야 하고 자격 값은 스크립트와 문서에 적지 않는다.
- 배포 시각 D 는 `.planning/epics/open-to-unlock/deploy-checklist.md` 2절 (4) 에서 운영자가 정해 3.4 의 `근거 1` 칸에 적은 값이다. 매달 대조는 3.4 에 마지막으로 적은 D 를 넣고 출력 첫 줄의 D 가 같은지 본다.
- 에이전트는 사용자 승인 없이 이 스크립트 셋을 `--remote` 로 돌리지 않는다. 채우기는 되돌릴 수 없다. 세 스크립트 머리말에 같은 규칙이 있다.
- 이 스크립트가 읽는 파일 그래프만 상대 import 에 `.ts` 확장자를 붙이고 `@/` 를 쓰지 않는다(`docs/conventions.md` 4절). `apps/web/scripts/ops/__tests__/node-entry.test.ts` 가 세 파일을 Node 프로세스로 인자 없이 돌려 그래프를 끝까지 읽고 사용법 줄과 종료 코드 1 을 내는지 본다.

### 4.6 결제 보안 정책

결제 방식을 고르는 규칙과 확인 요청·웹훅이 지키는 규칙이다. 지금 코드의 동작을 적었고 문장이 코드와 다르면 코드가 맞다.

- 포트원 값 네 개(`PORTONE_API_SECRET`·`PORTONE_WEBHOOK_SECRET`·`PORTONE_STORE_ID`·`PORTONE_CHANNEL_KEY`)가 모두 있어야 포트원 결제다(`resolvePaymentConfig`). 빈 문자열은 없는 값으로 본다. `PORTONE_CHANNEL_TYPE` 이 정확히 `TEST` 일 때만 테스트 채널이고 그 밖의 값(소문자 `test` 포함)은 `LIVE` 다. 결제 확인은 이 채널 종류와 채널 키가 같은 결제만 받는다.
- 기본은 fail-closed 다. 값이 없거나 모자라면 열지 않고 막는다. 일부만 있으면 `PAYMENT_MODE=dev` 가 있어도 막는다. 네 값이 모두 있으면 `PAYMENT_MODE=dev` 가 있어도 포트원 결제다.
- 값이 하나도 없을 때 개발용(돈을 받지 않고 열어 줌)으로 가는 경우는 둘뿐이다. 하나는 Worker 밖(로컬 `next dev`)이다. 다른 하나는 Worker 바인딩에 정확히 `PAYMENT_MODE=dev` 를 둔 때다. `DEV` 나 빈 값은 개발용으로 가지 않는다. 그 밖에는 비밀을 빠뜨린 배포로 보고 막는다. 운영이나 개발 서버에서 리포트가 공짜로 열리지 않게 하려는 규칙이다.
- 막은 동안 `prepare` 는 모든 요청을 거절하고 `confirm` 은 다시 시도할 수 없는 거절을 낸다. 웹훅은 본문을 읽지 않고 404 를 돌려준다.
- `PAYMENT_MODE` 는 Worker 안에서 바인딩 값만 읽는다(`pickPaymentEnv`). `.env.production` 은 빌드 때 번들에 구워져 `process.env` 로 들어오므로 거기에 잘못 섞인 값이 운영을 개발용으로 열면 안 되기 때문이다. 포트원 값 다섯 개(필수 네 개와 `PORTONE_CHANNEL_TYPE`)는 다르다. 바인딩이 먼저이고 비어 있으면 `process.env` 에서 읽는다. `.env*` 의 값을 모두 무시하는 것은 아니다.
- 확인 요청 남발 방지: 결제 확인 길은 로그인 없이 누구나 부를 수 있다. 그래서 `confirm` 은 포트원 조회 API 를 부르기 전에 요청을 거른다. 결제 아이디가 `^[A-Za-z0-9_-]{1,64}$` 모양인지와 대상(결과 또는 궁합)이 저장소에 있는지를 먼저 본다. 그 대상의 구매 기록에 같은 결제 아이디가 이미 있으면 포트원에 다시 묻지 않고 성공으로 끝낸다. 이 검사는 환불 시각을 보지 않는다. 환불한 행도 결제 아이디를 그대로 갖고 있어 성공으로 끝나고 리포트는 닫힌 채다. 다른 결제 아이디가 붙어 있으면 거절한다. 거르지 않으면 임의 문자열이나 없는 대상으로 우리 API 호출 한도를 쓰게 만들 수 있다.
- 웹훅(`POST /api/payment/webhook`)이 직접 돌려주는 코드는 다섯 값이다(`processWebhookRequest`·`processWebhook`).
  - 404: 포트원 결제 설정이 아니면(개발용·막힘) 본문을 읽지 않고 돌려준다.
  - 413: 본문이 64KB 를 넘으면 서명 검증보다 먼저 돌려준다.
  - 400: 서명을 확인하지 못했을 때다(헤더 누락·숫자가 아닌 시각·시각 오차·웹훅 비밀 해독 실패·서명 불일치). 웹훅 비밀을 잘못 넣은 배포는 모든 웹훅이 400 이다.
  - 500: 포트원 조회가 다시 보내면 나을 실패일 때다. 포트원이 같은 웹훅을 다시 보낸다.
  - 200: 그 밖의 모든 경우다. 모르는 type·모양, 다시 보내도 소용없는 조회 실패, 확인 거절, 기록 거절, 이미 기록된 결제, 취소 처리 끝, 막힌 결제가 여기에 든다.
- 401·403·408·429 는 웹훅이 돌려주는 코드가 아니다. 웹훅이 포트원 조회 API 를 부를 때 받는 응답이다(`RETRYABLE_STATUS`). 이 응답과 5xx·네트워크 오류가 오면 나중에 나을 수 있다고 보고 웹훅이 500 을 돌려 포트원이 다시 보내게 한다. 200 으로 넘기면 진짜 결제가 영영 열리지 않는다. 404 나 응답 모양 오류는 다시 보내도 소용없어 200 이다. 저장소 예외는 잡지 않아 Next 가 500 을 낸다.
- 웹훅 서명은 Standard Webhooks 규격(`webhook-id`·`webhook-timestamp`·`webhook-signature` 헤더)이다. `{id}.{timestamp}.{본문 원문}` 을 HMAC-SHA256 으로 검증하고 시각 오차가 300초를 넘으면 거부한다. 키는 `whsec_` 뒤 base64 를 해독한 값이다. 서명 헤더에 `v1,<base64>` 가 공백으로 여럿 이어져 있으면 하나만 맞아도 통과한다.
- 웹훅 본문 상한은 `WEBHOOK_BODY_LIMIT = 64 * 1024`, 곧 64KB(65,536바이트)다. `Content-Length` 를 먼저 보고 읽는 동안에도 센다. 헤더를 속이거나 조각으로 보내도 한도를 넘는 순간 읽기를 멈춘다. 서명 검증은 본문 전체를 HMAC 에 넣으므로 크기를 먼저 막지 않으면 서명 없는 요청이 메모리와 CPU 를 쓰게 된다. 본문은 믿지 않고 결제 아이디만 쓴다. 정본은 서버가 조회한 결제다.
- 실패 웹훅(`Transaction.Failed`)은 조회한 상태가 `FAILED` 일 때 까닭을 로그에 한 줄 남기고 `crossfate_visit` 에 `pay_refused` 한 줄을 적는다. 길 칸에 `/pay/<상품>/<오류 코드>` 를 적어 무엇을 사다 왜 막혔는지 안다. 결제 번호와 손님을 알 수 있는 값은 적지 않는다. 구매·소원지 저장소는 만지지 않는다. 리포트를 PC 에서 사다 막힌 것은 이 웹훅으로만 알 수 있다. 소원지는 화면이 확인을 물을 때 `[wish] 결제 안 됨` 줄도 따로 남는다. 그래서 횟수는 로그 줄이 아니라 `pay_refused` 로 센다. 손님이 결제창을 스스로 닫은 때도 이 웹훅이 오는지는 확인하지 못했다. 그래서 횟수를 볼 때 오류 코드를 함께 본다.
- 취소 웹훅(`Transaction.Cancelled`·`Transaction.PartialCancelled`)은 조회한 상태가 `CANCELLED`·`PARTIAL_CANCELLED` 일 때만 `markPurchaseRefunded` 를 부른다. 웹훅 본문의 상태는 믿지 않는다. 환불 시각은 포트원이 취소한 때가 아니라 웹훅을 처리한 때다. 구매 행이 없으면 재시도하지 않고 200 에 경고 로그만 남긴다. 이중 결제를 `--orphan` 으로 취소한 때와 결제 확인 직후 취소가 끼어들어 취소 웹훅이 구매 행보다 먼저 온 때가 이 경우다. 뒤의 경우는 환불 시각이 빠진다. 부분 취소도 환불로 기록하고 경고 로그를 남긴다. 이것은 지금 코드의 동작이다.
- `duplicate_payment` 는 `settlePayment` 의 결과 코드다(4.3). 이 코드로 거절할 때 서버 로그에 남기는 한 줄은 결제·상품·대상 아이디 세 개만 싣고 구매자 정보는 싣지 않는다. 포트원에는 결제 완료인데 D1 에 없는 결제는 `scripts/ops/reconcile-payments.mjs`(읽기 전용)로 찾는다. 사용법은 4.5 의 환불 운영 소절에 있다.
- 동의 시각은 서버가 잡아 HMAC-SHA256 으로 서명하고 결제창 `customData` 에 싣는다. 키는 포트원 API 비밀이다. 메시지에는 용도 접두사와 결제 아이디·상품·대상·동의 시각이 들어 있어 한 결제의 증거를 다른 결제나 대상에 옮겨 붙일 수 없다. 기록하는 쪽(브라우저 확인·모바일 복귀·웹훅)이 포트원에서 조회한 결제에서 서명을 확인한 뒤 읽는다. 읽지 못해도 결제 확인은 막지 않고 증거만 비운다. 서명값과 비밀은 로그에 싣지 않는다.
- 계약 내용 줄은 결과를 만든 브라우저에만 보인다. 소유자 판정은 결과 아이디에 대한 HMAC-SHA256 서명 쿠키다. 배포한 Worker 에서 `OWNER_SECRET` 이 없으면 쿠키를 주지 않아 판정이 늘 거짓이고 계약 내용 줄이 보이지 않는다.

근거: `apps/web/lib/payment/config.ts`, `apps/web/lib/payment/env.ts`, `apps/web/lib/purchase.ts`, `apps/web/lib/payment/confirm.ts`, `apps/web/lib/payment/verify.ts`, `apps/web/lib/payment/portoneClient.ts`, `apps/web/lib/payment/webhook.ts`, `apps/web/lib/payment/webhookOutcome.ts`, `apps/web/lib/payment/settle.ts`, `apps/web/lib/payment/consent.ts`, `apps/web/lib/receipt.ts`, `apps/web/lib/ownership.ts`, `apps/web/lib/__tests__/paymentConfig.test.ts`, `apps/web/lib/__tests__/paymentWebhookBody.test.ts`, `apps/web/.env.example`, `scripts/ops/reconcile-payments.mjs`.

## 5. 핵심 ADR 인덱스

- ADR 다섯 편이 `docs/adr/` 에 있다. 뒤집으면 큰 비용이 드는 결정만 옮겼다(범위는 repo-hygiene 에픽 brief 의 Q2 권고).
  - [ADR-0001: 배포는 Cloudflare Workers(OpenNext)로 하고 저장은 D1 로 한다](adr/0001-cloudflare-workers-d1.md) — 근거 커밋 `446a2b0` `28c9258` `c28a345` `a3364b0`
  - [ADR-0002: 결과와 궁합 주소에 생년월일을 넣지 않는다](adr/0002-result-url-without-birthdate.md) — 근거 커밋 `0650c87` `473086a`
  - [ADR-0003: 교차 비교는 화면의 접힘 안에만 둔다](adr/0003-cross-comparison-in-fold.md) — 근거 커밋 `8c3b7fe` `f2d789f`
  - [ADR-0004: 약관은 나라 × 언어 판으로 따로 쓴다](adr/0004-legal-by-country-and-language.md) — 근거 커밋 `39344f6` `33b2e83` `ba495b0` `473086a`
  - [ADR-0005: 영역은 성격 → 애정 → 직업 → 재물 → 시기 순서로 늘어놓는다](adr/0005-domain-order.md) — 근거 커밋 `d51bdaf` `5a55c3d` `8c3b7fe`
- 아래는 ADR 로 옮기지 않은 결정이다. 커밋 본문과 설계 스펙에 기록돼 있다.
  - 교차 판정 5단계, 갈림을 다수보다 먼저 평가 — `ec03e1d`, 스펙 5.5
  - 엔진은 축을 모르고 축은 화면을 모른다 — `c03e4dc`
  - `kstYear`(한국 시간 해를 읽는 함수) 구현은 `packages/engines/src/kst.ts` 한 곳에 두고 `packages/axes/src/time/kst.ts` 와 앱 `kst-period.ts` 가 다시 내보낸다. 의존 방향이 `engines` → `axes` 라 엔진은 축 파일을 import 할 수 없다. 엔진 안에 한 벌 더 두면 구현이 둘이 된다. ADR-0026 2.4 는 구현을 axes 파일에 두라고 적었으나 이 사유로 어긋난다 — 에픽 e2-e3-54-23 TASK-4
  - 성별을 선택 입력으로 받아 대운 계산 — `5964849`, 스펙 4.0
  - 음력은 변환표 대신 계산 — `fbc7420`, 스펙 15
  - 결제 어댑터는 결제한 척하지 않는다 — `b0f023d`, 스펙 18
  - 궁합을 점수부터 1,000원 유료로(운영자 결정, 2026-09-25) — `3ac6a72`, `packages/narrate/src/products.ts`
  - `.env` 에 비밀을 두지 않는다 — `e1f2bad`
  - 정적 자산 1년 캐시와 그림 해시 — `e9df034`
  - Workers Paid 요금제와 요청당 CPU 30초 — `a3364b0`
  - 결과 화면 문구를 AI 투에서 사람과 장면으로(첫 문장 주어·금지 표현·연결어미 쉼표) — `badbfcd`. 궁합·인생 흐름·유료 리포트·안내 문구는 아직 다시 쓰지 않았다고 본문에 적혀 있다
  - 결제대행사(PG)는 KG이니시스다(포트원 V2 `INICIS_V2` 채널, 운영자 결정 2026-10-09, payment-launch brief Q1). 토스페이먼츠 테스트 채널로 먼저 구현했지만 코드는 포트원 채널 키로만 PG 를 고른다. 이니시스는 결제창에 구매자 정보(`customer`)를 요구하므로 결제 전에 받는 단계와 처리방침 수정이 따른다. 필수값은 `~/.ai-config/references/domains/payments-kr.md`

전체 ADR 목록: `docs/adr/`

## N. Notes

### 문서 어긋남

2026-09-25 에 코드와 대조해 찾은 것이다. 고치는 일은 이 문서 범위 밖이다.

- `README.md` 「유료 상품」·「설계 요약」은 "개인 결과와 궁합은 통째로 무료", "연인 궁합 상세 1,000원"이라고 적었다. `3ac6a72` 뒤로 궁합은 점수부터 유료다.
- `README.md` 의 "단위 테스트 171개", "브라우저 흐름 54개"는 옛 숫자다. 테스트 파일의 `it(` 줄을 세면 180 줄(`badbfcd` 기준), `scripts/smoke.mjs` 에서 `check(` 를 부르는 줄은 60 곳이다(함수 정의 한 줄 제외). `3ac6a72` 본문은 61개 통과라고 적었다. 테스트를 실제로 돌려 센 개수는 아니다.
- `README.md` 는 `node scripts/smoke.mjs http://localhost:3000` 을 적었는데 스크립트 기본값은 `http://localhost:4310` 이다. 루트 `pnpm smoke` 는 주소 없이 부르므로 4310 을 본다.
- 4.2 데이터 흐름의 개인 결과·궁합 두 그림은 2026-09-25 코드 기준이다. 유료 열기 그림과 두 그림의 잠금 판정(`findUnlockedPurchase`)은 2026-10-11 에 이 문서 본문에 맞췄다. 그 밖의 곳은 `apps/web/app/actions.ts`·`apps/web/lib/parse.ts` 와 대조해 아래가 다르다는 것을 확인했다. `/document-release` 로 다시 맞춘다.
  - 라우트가 `app/[locale]/` 아래로 옮겨졌다(`birth`·`result`·`invite`·`match` 등).
  - `createReading`·`createMatch` 는 저장 뒤 `grantOwnership` 으로 소유 쿠키를 준다. 서버 액션 `pickGender`(성별을 더한 새 결과)와 `deleteMyReading`(소유자만 지움)이 더해졌다.
  - `parseBirthFields` 는 출생지(`place`)를 받으면 그 좌표와 시간대를 쓴다. 서울 값(`SEOUL`)은 출생지가 없을 때만 쓴다. 개인 결과 그림의 "서울 좌표·시간대 고정"은 옛 동작이다.
- 설계 스펙(`docs/superpowers/specs/2026-09-06-crossfate-design.md`)의 10.1 스택(Supabase·Vercel·Claude 서술·shadcn/ui), 10.4 데이터 모델(`narratives`·`invites` 표), 18 가격(1,900원·4,900원), 19 미해결(Supabase 연결)이 지금 코드와 다르다. 스펙은 시점 박제다(frontmatter `status: superseded` / `superseded-by: docs/architecture.md`). 본문을 고치지 않고 지금 동작은 이 문서가 맞다.

### 근거

- `README.md`, `package.json`, `apps/web/package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`(importers 절), `tsconfig.base.json`
- `packages/{engines,axes,match,narrate}/package.json`, `packages/engines/src/{index,types}.ts`, `packages/axes/src/{index,types}.ts`, `packages/match/src/index.ts`, `packages/narrate/src/{index,types,products,matchProfile}.ts`
- `packages/*/src/**/*.ts`, `apps/web/{app,components,lib}/**` 파일마다 import 대상을 읽은 결과(의존 방향)
- `apps/web/app/actions.ts`, `apps/web/app/result/[id]/page.tsx`, `apps/web/app/match/[id]/page.tsx`, `apps/web/app/layout.tsx`
- `apps/web/lib/{store,purchase,parse,typeArt,artVersion}.ts`, `apps/web/lib/db/{index,types,d1,file}.ts`
- `apps/web/migrations/*.sql`, `apps/web/wrangler.jsonc`(`a3364b0` 반영본), `apps/web/open-next.config.ts`, `apps/web/next.config.ts`, `apps/web/.env.example`, `apps/web/.env.production`, `apps/web/public/_headers`, `apps/web/app/globals.css`
- `scripts/smoke.mjs`, `scripts/import-type-art.mjs`
- `docs/superpowers/specs/2026-09-06-crossfate-design.md`(1·8~19절)
- `git ls-files supabase`, `git log`(33개 커밋 전체 본문, 마지막 `badbfcd`), `git status`
- `~/.ai-config/stacks/` 목록
