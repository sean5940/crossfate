<!-- template: impl-plan/v1.2 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.2
created: 2026-09-28
last-reviewed: 2026-09-28
status: active
epic-key: payment-launch
task-id: TASK-1
input-docs:
  - .planning/epics/payment-launch/brief.md
  - .planning/epics/payment-launch/tasks/TASK-1.md
related: []
supersedes: .planning/epics/payment-launch/impl/TASK-1.r1.md
superseded-by: null
---

# Impl: TASK-1 사업자 정보를 넣으면 모든 화면 아래에 사업자 정보와 공정위 조회 링크가 나온다

## 판정 요약

옛 계획(`TASK-1.r1.md`)과 달라진 점: `businessReady()` 판정에서 전화를 뺀다. 상호·대표자·주소·사업자등록번호·호스팅 제공자 다섯 필드가 모두 차면 참이다. 사용자가 070 번호를 새로 받기로 해서 그때까지 전화는 비워 두고 푸터는 먼저 켜기로 했다(2026-09-28). r1은 대표자·주소가 비어 있어 이번 배포에서도 판정이 계속 거짓으로 남았다. 이번엔 사용자가 다섯 필드 값을 모두 확정했다. 그래서 이번 배포부터 `businessReady()` 가 참이 되고 모든 화면 footer가 켜진다. V3도 r1의 조건부 스킵 검사에서 값이 없으면 실패하는 엄격한 검사로 바뀐다. i18n batch는 9개 언어를 한 커밋으로 합친다.

- 만드는 것: `apps/web/lib/legal.ts` 의 `BUSINESS` 에 `phone`·`hostingProvider`·`mailOrderRegistrationNumber` 필드를 추가한다. 상호·대표자·주소·사업자등록번호·호스팅 제공자 다섯 값을 채운다. 전화와 통신판매업 신고번호는 빈 문자열로 둔다. 공정위 조회 URL을 만드는 `ftcBusinessLookupUrl` 과 화면에 보여줄 사업자 정보 줄을 조립하는 `businessFooterFields` 를 신설한다. `businessReady()` 판정 기준을 위 다섯 필드로 넓힌다. 레이아웃 footer(모든 화면)와 약관 페이지 사업자 정보 카드가 이 두 함수로 값을 그리게 연결한다. 9개 언어 `ui.json` 에 새 라벨·링크 문구 키를 맞춘다. `scripts/smoke.mjs` 의 footer 검사를 엄격한 검사로 새로 넣는다. 이제 깨지게 되는 기존 검사(343-344행)도 같이 고친다.
- 지금 판정할 것:
  1. `businessReady()` 기준은 상호·대표자·주소·사업자등록번호·호스팅 제공자 다섯 필드다. 전화와 통신판매업 신고번호는 판정에서 뺀다(선택 칸 둘). 전화는 전자상거래법 제10조 제1항이 요구하는 표시 항목이지만 사용자가 070 번호를 받을 때까지 비워 두고 푸터를 먼저 켜기로 했다.
  2. 이번 배포로 `businessReady()` 가 처음으로 참이 된다. 상호("제이콤비네이터(J-Combinator)")·대표자("정성일")·주소("서울특별시 중랑구 겸재로15길 41-3, 302호 (면목동, 대성쉐르빌)")·사업자등록번호("815-35-01854")·호스팅 제공자("Cloudflare, Inc.")를 채운다. 주소는 사업장으로 등록한 집주소이고 호수까지 공개하기로 한 사용자 결정이다.
  3. 전화("")와 통신판매업 신고번호("")는 빈 문자열로 둔다. 전화는 070 번호를 받으면, 신고번호는 신고를 마치면 채운다. `businessFooterFields()` 는 선택 칸이 비어 있으면 그 줄만 빼고 나머지는 그린다.
  4. V3를 옛 계획의 조건부 스킵 검사에서 엄격한 검사로 바꾼다. `/`·`/birth`·`/legal/terms` 세 화면 footer에 사업자등록번호와 공정위 조회 링크가 없으면 실패한다. 값이 실제로 채워지므로 스킵을 허용하면 footer가 사라지는 회귀를 못 잡는다.
  5. `apps/web/app/[locale]/legal/[slug]/page.tsx` 의 사업자 정보 카드는 지금 `company`·`representative`·`registrationNumber`·`address` 네 필드만 하드코딩해 그린다(37-42행, 코드로 확인함). `hostingProvider`·조회 링크는 아직 없다. `paymentProvider`·`phone` 은 애초에 참조하지 않는다. 이 배열을 `businessFooterFields()` 호출로 바꾼다. 이번 배포에서 `phone` 은 비어 있으므로 `businessFooterFields()` 가 선택 칸(`phone`·`mailOrderRegistrationNumber`)의 빈 값을 걸러야 빈 줄이 찍히지 않는다. `paymentProvider` 는 A5에 따라 애초에 카드에 나오지 않는다.
  6. `scripts/smoke.mjs` 의 기존 검사(343-344행, "사업자 정보가 아직 없다는 것을 밝힌다")는 `/legal/refund` 본문에 "아직 사업자 등록과" 문자열이 있는지 본다(코드로 확인함). `businessReady()` 가 참이 되면 카드가 이 문구 대신 실제 사업자 정보를 그린다. 그대로 두면 이 검사가 깨진다. batch 4에서 "사업자등록번호가 보인다" 로 갱신한다.
  7. batch 재구성: 옛 계획의 batch 1(ko/ar/en/id/ja)과 batch 2(th/vi/zh-hans/zh-hant)를 9개 언어 한 batch로 합친다. `scripts/i18n/check-locale.test.mjs` 가 로케일 인자 없이 9개 언어 전수를 한 번에 검사한다. 5+4로 쪼개면 중간 커밋에서 `corepack pnpm test` 가 반드시 깨진다.
  8. `apps/web/i18n/legal/KR.ko.json`(약관 본문)과 `apps/web/i18n/ko/ui.json` 을 확인했다. "사업자 등록 전"·"아직 사업자 등록을 마치지 않았다" 류 문장은 `legalPage.businessPending` 한 곳뿐이다. 이 문구는 `businessReady()` 가 거짓일 때만 코드로 가려서 보여준다. `premium.unsettled`·`devNotice` 는 결제 수단(`paymentProvider`) 이야기라 사업자 등록과는 다른 사실이다. `paymentProvider` 는 이 task에서 계속 빈 문자열이라 그대로 맞는 문장이다. 약관 본문 개정은 TASK-5 몫이라 이 범위에 넣지 않는다.
- 남은 위험:
  - 070 번호를 받기 전까지 footer에 전화 줄이 없다. 전자상거래법 제10조 제1항이 요구하는 항목이 빠진 상태이고 사용자가 알고 고른 결정이다(2026-09-28). 번호를 받으면 `BUSINESS.phone` 만 채운다.
  - 통신판매업 신고를 마치기 전에는 공정위 조회 페이지(`https://www.ftc.go.kr/bizCommPop.do?wrkr_no=8153501854`)에 이 사업자가 나오지 않는다. 사용자는 일반과세자라 신고 의무가 있고 신고할 예정이다.
  - 운영 배포(`cf:deploy`)와 운영 D1 반영은 사용자 승인 뒤에만 한다(AGENTS.md).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 전화번호(070) | 사용자가 070 번호를 받기를 기다림 | 번호가 나오면 `BUSINESS.phone` 을 채운다. 필수 판정에는 들어가지 않으므로 채워지는 순간 그 줄만 추가로 나온다 |
| 통신판매업 신고번호 | 사용자가 신고를 마치기를 기다림(일반과세자라 의무, 신고 예정) | 번호가 나오면 `BUSINESS.mailOrderRegistrationNumber` 를 채운다. 필수 판정에는 들어가지 않으므로 채워지는 순간 그 줄만 추가로 나온다 |

## 1. 가정·전제

- A1: `businessReady(business = BUSINESS)` 는 `company`·`representative`·`address`·`registrationNumber`·`hostingProvider` 다섯 필드가 모두 채워졌을 때만 참이다. `CONTACT_EMAIL` 은 `BUSINESS` 밖의 상수이고 이미 항상 채워져 있어 판정에 넣지 않아도 결과가 같다. `phone`·`mailOrderRegistrationNumber` 는 판정에서 뺀다(선택 칸 둘, 2026-09-28 결정).
- A2: 사업자등록번호는 하이픈 포함 형태(`815-35-01854`, 화면 표시용)로 `BUSINESS.registrationNumber` 에 저장한다. `ftcBusinessLookupUrl(registrationNumber)` 가 하이픈을 제거해 숫자만 붙인 `https://www.ftc.go.kr/bizCommPop.do?wrkr_no=8153501854` 를 낸다.
- A3: `businessFooterFields(business = BUSINESS)` 는 `businessReady(business)` 가 거짓이면 빈 배열을 낸다. 참이면 `company → representative → address → phone → email → registrationNumber → mailOrderRegistrationNumber → hostingProvider` 순서로 `{ key, value }` 를 담는다. 필수 다섯 필드와 `email` 은 항상 들어간다. 선택 칸 `phone`·`mailOrderRegistrationNumber` 는 비어 있지 않을 때만 그 자리에 들어간다. `email` 의 값은 `CONTACT_EMAIL` 이다.
- A4: 레이아웃 footer 는 이미 문의 이메일 줄(`{ui.footer.contact} {CONTACT_EMAIL}`, `layout.tsx` 91-96행)을 항상 보여준다. `businessFooterFields()` 결과를 footer 에 나열할 때는 `email` 키를 걸러내 중복 표시를 피한다. 약관 페이지의 사업자 정보 카드도 이미 별도로 문의 이메일 줄을 두고 있어(`legal/[slug]/page.tsx` 96-102행) 같은 이유로 `email` 을 거른다. 두 화면 모두 함수 산출물 자체(단위 테스트 대상)에는 `email` 이 그대로 남는다 — V1이 "이메일이 나온다"고 요구하는 것은 화면 전체 기준이다. 지금도 이미 다른 줄에서 나온다.
- A5: `BUSINESS.paymentProvider`(결제대행사, 아직 빈 문자열)와 `serviceName` 필드는 이 task 범위 밖이라 손대지 않는다. `businessFooterFields` 의 산출물에도 이 두 필드는 넣지 않는다.
- A6(공용 심볼 fan-in): `businessReady`·`BUSINESS` 는 지금 `apps/web/lib/legal.ts`(정의)와 `apps/web/app/[locale]/legal/[slug]/page.tsx`(호출) 두 파일에서만 참조된다(qmd 검색으로 확인, graphify는 이 코드베이스에서 TS/TSX "calls" 엣지를 추적하지 못해 "contains" 관계만 나온다 — 근거는 「5. 리스크·트레이드오프」). 이 task로 `layout.tsx` 가 세 번째 참조 파일(그중 `businessReady`의 새 caller)이 된다. 두 caller 모두 "준비 안 됐으면 숨긴다"는 같은 정책을 그대로 쓴다.
- A7: `legal/[slug]/page.tsx` 의 지금 사업자 정보 카드(37-42행)는 `company`·`representative`·`registrationNumber`·`address` 네 필드만 하드코딩한 배열로 그린다. `hostingProvider`·조회 링크는 아직 없다. 이 배열을 `businessFooterFields()` 호출로 바꾸면 A3 덕에 선택 칸(`phone`·`mailOrderRegistrationNumber`)의 빈 줄이 걸러진다. `paymentProvider` 는 A5에 따라 애초에 카드에 나오지 않는다.
- A8: `scripts/smoke.mjs` 의 기존 검사(343-344행) "사업자 정보가 아직 없다는 것을 밝힌다"는 `/legal/refund` 본문에 "아직 사업자 등록과" 문자열이 있는지 본다. `businessReady()` 가 참이 되어 카드가 `businessPending` 문구 대신 실제 값을 그리게 된다. 같은 batch(smoke.mjs)에서 이 검사를 "사업자등록번호가 보인다" 로 고친다.

이 task는 결함 수정이 아니라 신규 표시 기능 추가라서 근본 원인 표는 두지 않는다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 |
|---|---|---|
| `apps/web/lib/legal.ts` | 수정 | `BUSINESS` 필드 확장(phone/hostingProvider/mailOrderRegistrationNumber)·값 채움(전화·신고번호는 빈 문자열), `businessReady` 판정 확대, `ftcBusinessLookupUrl`·`businessFooterFields` 신설 |
| `apps/web/lib/__tests__/legal.test.ts` | 수정 | V1·V2 단위 테스트 추가 |
| `apps/web/app/[locale]/layout.tsx` | 수정 | footer에 사업자 정보 줄과 공정위 조회 링크 추가 |
| `apps/web/app/[locale]/legal/[slug]/page.tsx` | 수정 | 하드코딩 배열 대신 `businessFooterFields` 로 사업자 정보 카드를 그리게 정리, 조회 링크 추가 |
| `apps/web/i18n/ko/ui.json` | 수정 | `legalPage` 에 `phone`·`hostingProvider`·`mailOrderRegistrationNumber`·`ftcLookup` 키 추가(기준본, 이미 작업트리에 적용됨) |
| `apps/web/i18n/ar/ui.json` | 수정 | 같은 키 추가(이미 작업트리에 적용됨) |
| `apps/web/i18n/en/ui.json` | 수정 | 같은 키 추가(이미 작업트리에 적용됨) |
| `apps/web/i18n/id/ui.json` | 수정 | 같은 키 추가(이미 작업트리에 적용됨) |
| `apps/web/i18n/ja/ui.json` | 수정 | 같은 키 추가(이미 작업트리에 적용됨) |
| `apps/web/i18n/th/ui.json` | 수정 | 같은 키 추가(신규) |
| `apps/web/i18n/vi/ui.json` | 수정 | 같은 키 추가(신규) |
| `apps/web/i18n/zh-hans/ui.json` | 수정 | 같은 키 추가(신규) |
| `apps/web/i18n/zh-hant/ui.json` | 수정 | 같은 키 추가(신규) |
| `scripts/smoke.mjs` | 수정 | `/`·`/birth`·`/legal/terms` footer에 엄격한 사업자 정보 검사 추가, 343-344행의 기존 검사를 새 상태에 맞게 갱신 |

**손대지 말 것**: `apps/web/lib/legal.ts` 의 `BUSINESS.paymentProvider`·`serviceName` 필드, `CONTACT_EMAIL` 값, `legalPage.businessPending` 문구, `footer.disclaimerLine1`·`disclaimerLine2`, `apps/web/i18n/legal/KR.ko.json`(약관 본문 개정은 TASK-5 몫) — 이번 task 범위 밖이다.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | ui.json 9개 언어(ko/ar/en/id/ja/th/vi/zh-hans/zh-hant)에 사업자 정보 라벨·조회 링크 키 추가 | `apps/web/i18n/ko/ui.json`, `apps/web/i18n/ar/ui.json`, `apps/web/i18n/en/ui.json`, `apps/web/i18n/id/ui.json`, `apps/web/i18n/ja/ui.json`, `apps/web/i18n/th/ui.json`, `apps/web/i18n/vi/ui.json`, `apps/web/i18n/zh-hans/ui.json`, `apps/web/i18n/zh-hant/ui.json` | `node scripts/i18n/check-locale.mjs`(인자 없이 9개 언어 전체) 통과 |
| 2 | `legal.ts` 필드 확장·판정 확대·순수 함수 신설 + 단위 테스트 | `apps/web/lib/legal.ts`, `apps/web/lib/__tests__/legal.test.ts` | `corepack pnpm vitest run apps/web/lib/__tests__/legal.test.ts`, `corepack pnpm typecheck` |
| 3 | 레이아웃 footer와 약관 카드가 새 함수로 값을 그리게 연결 | `apps/web/app/[locale]/layout.tsx`, `apps/web/app/[locale]/legal/[slug]/page.tsx` | `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint` |
| 4 | 연기 테스트에 footer 사업자 정보·조회 링크 엄격 검사 추가 + 기존 회귀 검사 갱신 | `scripts/smoke.mjs` | `corepack pnpm dev` 로 띄운 뒤 `node scripts/smoke.mjs http://localhost:3000` 전부 통과(스킵 없음) |

batch 1은 파일 9개로 "파일 5개 초과 시 분할" 기본 기준을 넘지만 나누지 않는다. `scripts/i18n/check-locale.test.mjs` 는 로케일 인자를 받지 않고 9개 언어 전수를 한 번에 검사한다. 5+4로 쪼개면 중간 커밋에서 `corepack pnpm test` 가 반드시 깨진다(2026-09-28 오케스트레이터 판단, 사용자에게 알림). 파일당 변경은 4줄(JSON 키 추가)뿐이라 전체 변경량(9 × 4 ≈ 36줄)은 200줄 기준에도 한참 못 미친다.

batch 1이 끝난 뒤에야 batch 3이 참조하는 `ui.legalPage.phone`·`hostingProvider`·`mailOrderRegistrationNumber`·`ftcLookup` 키가 9개 언어 모두에 있다. batch 3은 batch 2가 신설하는 `businessFooterFields`·`ftcBusinessLookupUrl` 을 가져다 쓴다. batch 4는 batch 3이 만든 실제 footer 렌더링이 있어야 검사할 대상이 생긴다. 1 → 2 → 3 → 4 순서를 지킨다.

`scripts/smoke.mjs` 안에서 footer는 `<main>` 밖의 형제 요소다(`layout.tsx` 67-97행). `page.locator("main")` 이 아니라 `page.locator("footer")` 로 읽어야 한다. 새 검사는 세 곳에 나눠 넣는다. `[1] 랜딩`(이미 `BASE` 로 이동한 직후), `[8-7] 출생지`(이미 `/birth` 로 이동한 직후), `[8-5] 약관과 정책`의 `for` 루프에서 `slug === "terms"` 인 반복(이미 `/legal/${slug}` 로 이동한 직후)이다. 343-344행의 기존 검사는 "815-35-01854" 문자열이 `/legal/refund` 본문(`<main>`, 사업자 정보 카드 포함)에 있는지로 바꾼다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2 | unit | `BUSINESS` 여섯 필드(company/representative/address/phone/registrationNumber/hostingProvider)와 `mailOrderRegistrationNumber`·`CONTACT_EMAIL` 을 모두 채운 픽스처로 `businessFooterFields` 를 부르면 `company→representative→address→phone→email→registrationNumber→mailOrderRegistrationNumber→hostingProvider` 순서로 8개 항목이 담긴 배열이 나온다 | `BUSINESS` 에 모든 값을 채운 픽스처로 푸터 조립 함수를 부르면 상호·대표자·주소·전화·이메일·사업자등록번호·호스팅 제공자가 모두 나온다. 조회 링크는 `https://www.ftc.go.kr/bizCommPop.do?wrkr_no=` 뒤에 하이픈 없는 등록번호 10자리를 붙인 주소다. 둘 다 단위 테스트로 확인한다. |
| V1 | 2 | unit | `ftcBusinessLookupUrl("815-35-01854")` 가 `https://www.ftc.go.kr/bizCommPop.do?wrkr_no=8153501854` 를 반환한다 | (위와 같음) |
| V1 | 2 | unit | 실제 `BUSINESS` 값으로 `businessReady()` 가 참이다. `businessFooterFields(BUSINESS)` 결과에는 `phone`·`mailOrderRegistrationNumber` 두 줄이 빠지고 필수 다섯 필드(company/representative/address/registrationNumber/hostingProvider)와 `email` 줄 여섯 개가 담긴다 | (위와 같음. 실제 배포값 기준 확인) |
| V2 | 2 | unit | 모든 필드가 빈 픽스처로 `businessFooterFields` 를 부르면 빈 배열이 나오고 `businessReady(빈 픽스처)` 가 거짓이다. 필수 다섯 필드 중 하나(예: `representative`)만 빈 픽스처도 `businessReady` 가 거짓이다 | 값이 빈 픽스처로는 푸터에 사업자 정보 줄이 하나도 나오지 않고 `businessReady()` 가 거짓인 것을 단위 테스트로 확인한다. 통신판매업 신고번호만 비었을 때는 그 줄만 빠진다. |
| V2 | 2 | unit | 나머지 필드는 다 채우고 `mailOrderRegistrationNumber` 만 빈 픽스처로 `businessFooterFields` 를 부르면 그 키만 빠진 배열이 나온다. `phone` 만 빈 픽스처도 같은 방식으로 그 키만 빠지고 `businessReady` 는 참이다 | (위와 같음) |
| V3 | 4 | integration | `corepack pnpm dev` 뒤 `node scripts/smoke.mjs http://localhost:3000` 이 `/`·`/birth`·`/legal/terms` 세 화면의 `footer` 텍스트에서 "815-35-01854"(사업자등록번호)와 `a[href*="ftc.go.kr"]`(조회 링크)를 확인한다. 셋 중 하나라도 없으면 검사가 실패한다(스킵 없음) | `corepack pnpm dev` 로 띄운 로컬에서 값을 채운 상태로 `/`, `/birth`, `/legal/terms` 세 화면의 푸터 글에 사업자등록번호와 조회 링크가 들어 있는지 연기 테스트(`scripts/smoke.mjs`)에 검사를 더해 확인한다. |
| V4 | 1 | static | `node scripts/i18n/check-locale.mjs`(인자 없이 9개 언어 전체) 가 문제 0건으로 끝난다 | `scripts/i18n/check-locale.test.mjs` 를 포함한 `corepack pnpm test` 와 `corepack pnpm typecheck` 가 통과한다. |
| V4 | 2 | static | `corepack pnpm typecheck` 가 새 `BUSINESS` 필드(phone/hostingProvider/mailOrderRegistrationNumber)와 `businessFooterFields`·`ftcBusinessLookupUrl` 참조를 포함해 오류 없이 끝난다 | (위와 같음) |
| V4 | 2 | unit | `corepack pnpm test`(vitest run 전체)가 `check-locale.test.mjs`(batch 1에서 이미 9개 언어 키가 맞춰짐)와 새 `legal.test.ts` 케이스를 포함해 통과한다 | (위와 같음) |

## 5. 리스크·트레이드오프

- 리스크: graphify로 `businessReady`·`legalDocs` caller를 조회하면 "contains" 관계만 나오고 들어오는 "calls" 엣지가 없다(`mcp__graphify__get_neighbors` 결과: 둘 다 `legal [contains] apps/web/lib/legal.ts` 한 줄뿐). 이미 호출된다고 아는 `legalDocs`(legal/[slug]/page.tsx 106행에서 실제 호출)를 대조군으로 같은 질의를 돌려도 caller가 0으로 나왔다. 이 그래프가 TS/TSX 함수 호출 관계를 추적하지 않는 것으로 판단했다.
- 대응: fan-in 판단은 qmd 검색(`BUSINESS`·`businessReady` 참조 파일)과 직접 Read로 했다. 지금 `legal.ts`(정의)·`legal/[slug]/page.tsx`(호출) 두 파일뿐이고 이 task로 `layout.tsx` 가 세 번째가 된다. batch 3에서 두 caller를 같은 커밋에 함께 옮긴다(순수 함수 신설(batch 2)과 그 소비처 연결(batch 3)은 화면 위젯이 아니라 순수 함수라 나눠도 되는 분할이다).
- 리스크: `businessReady()` 가 이 task로 처음 참이 된다. `legal/[slug]/page.tsx` 의 카드가 하드코딩 배열에서 `businessFooterFields()` 로 바뀌며 `hostingProvider`·조회 링크가 새로 나타난다. 선택 칸(`phone`·`mailOrderRegistrationNumber`) 필터링을 빠뜨리면 빈 줄이 찍히는 회귀가 생긴다. 이번 배포에서는 두 칸이 모두 비어 있다.
- 대응: batch 2 단위 테스트(V1 세 번째 행, V2 세 번째 행)가 두 선택 칸의 빈 값 처리를 확인한다. batch 3 리뷰에서 카드·footer가 하드코딩 배열 없이 `businessFooterFields()` 산출물만 쓰는지 본다.
- 리스크: `scripts/smoke.mjs` 343-344행의 기존 검사가 "아직 사업자 등록과" 문자열을 찾는다. `businessReady()` 가 참이 되면 이 문자열이 더는 나오지 않아 고치지 않으면 깨진다.
- 대응: batch 4에서 같은 파일 안에서 함께 고친다(A8).
- 리스크: 070 번호를 받기 전까지 footer에 전화 줄이 없다. 전자상거래법 제10조 제1항이 요구하는 항목이 빠진 상태다. 코드로 막을 문제가 아니라 사용자가 알고 고른 결정이다(2026-09-28).
- 대응: 판정 요약 「남은 위험」과 미결 사안 표에 올린다. 번호를 받으면 `BUSINESS.phone` 한 칸만 채우면 되도록 판정에서 뺀 선택 칸으로 둔다.
- 리스크: batch 1이 9개 파일을 한 커밋에 묶어 기본 "5개 파일 초과 시 분할" 기준을 넘는다.
- 대응: `check-locale.test.mjs` 가 로케일 인자 없이 9개 언어 전수를 한 번에 검사한다. 5+4로 쪼개면 중간 커밋에서 `corepack pnpm test` 가 반드시 깨진다(2026-09-28 오케스트레이터 판단, 사용자에게 알림). 파일당 변경은 4줄뿐이라 전체 변경량(9 × 4 ≈ 36줄)은 200줄 기준에도 한참 못 미친다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V4(1행) 충족 · static `node scripts/i18n/check-locale.mjs`(인자 없이 9개 언어) 통과. V1·V2·V3와 V4 나머지 두 행(typecheck·unit)은 batch 2/4 배정이라 이 batch 범위 밖 | skip: 공용 심볼(함수/hook/컴포넌트/타입) 변경 없음 — i18n JSON 문자열 값만 추가 | 미실시 — 신설 판정 로직·테스트 없음(정적 번역 키·값 추가만이라 되돌릴 로직이 없음) | 테스트: 미작성 — 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작) 중 어느 것도 새로 쓰거나 고치지 않음. 검증은 기존 static 스크립트 `check-locale.mjs`(구조·자리표시·한글잔존 전수 대조)가 이 batch의 배정 게이트<br>테스트 이름: 해당 없음 — 신설 테스트 없음<br>케이스 판단: 해당 없음 — 신설 테스트 없음<br>주석 문체: 해당 없음 — 이 batch가 추가·수정한 주석·테스트 제목 없음(JSON 문자열 값만 추가) |
| 2 | V1 충족 · unit `apps/web/lib/__tests__/legal.test.ts`(3케이스: 8줄 정해진 순서 조립, `ftcBusinessLookupUrl` 하이픈 제거, 실제 `BUSINESS` 값 6줄)<br>V2 충족 · unit 같은 파일(4케이스: 전체 빈값, 필수 다섯 중 대표자만 빈값, 선택 칸 phone·mailOrderRegistrationNumber 각각 빈값)<br>V4(static) 충족 · `corepack pnpm typecheck` 오류 0건<br>V4(unit) 충족 · `corepack pnpm test` 275개 전부 통과(`legal.test.ts` 21개 포함)<br>V3 은 batch 4 배정이라 이 batch 범위 밖 | `businessReady` 시그니처가 무인자 → 선택 인자(기본값 `BUSINESS`)로 바뀌어 4a 대상. `get_neighbors(businessReady)` 는 `contains` 엣지 1건뿐(caller 0). 대조군으로 실제 호출이 있다고 아는 `legalDocs`(legal/[slug]/page.tsx:106 호출)에 같은 질의를 돌려도 caller 0 — 그래프가 TS/TSX `calls` 엣지를 못 잡는 것으로 판단(impl-plan A6·5절과 일치, caller 수는 판정 불가). 실제 fan-in은 qmd 검색과 Read로 확인: `apps/web/app/[locale]/legal/[slug]/page.tsx` 82행의 무인자 `businessReady()` 호출 1곳뿐이고 새 선택 인자에 기본값을 둬 그 호출부가 고치지 않아도 `typecheck` 를 통과한다 | (1) `businessReady` 판정 확대 되돌리기: 필수 조건을 `Boolean(business.company && business.registrationNumber)` 로 축소. 판별자 `grep -c "representative &&" apps/web/lib/legal.ts` 가 되돌린 상태 0 → 복구 후 1. 되돌린 상태에서 `vitest run legal.test.ts` 21개 중 1개 실패("필수 다섯 칸 중 대표자만 비어도 준비 판정은 거짓이다": expected false, received true). 복구 후 21개 전부 통과<br>(2) `businessFooterFields` 선택 칸 필터링 되돌리기: `phone`·`mailOrderRegistrationNumber` 조건부 스프레드를 무조건 포함으로 바꿈. 판별자 `grep -c "business.phone ?" apps/web/lib/legal.ts` 가 되돌린 상태 0 → 복구 후 1. 되돌린 상태에서 `vitest run legal.test.ts` 21개 중 3개 실패(실제 `BUSINESS` 6줄 테스트, `phone` 만 빈값 테스트, `mailOrderRegistrationNumber` 만 빈값 테스트). 복구 후 21개 전부 통과, `typecheck` 도 재확인 통과 | 테스트: `apps/web/lib/__tests__/legal.test.ts` ← V1 — 케이스 3개 / 판정 순서 1·단위 변환 1·null 빈값 1<br>테스트: `apps/web/lib/__tests__/legal.test.ts` ← V2 — 케이스 4개 / null 빈값 4<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건(별도로 `apps/web/lib/legal.ts:80` `footer와` → `footer 와` 로 영문 낱말 뒤 조사 띄어쓰기를 프로젝트 관례에 맞게 고침) |
| 3 | 이 batch에 배정된 V 행 없음(연결 batch, 판정 요약·검증 매핑에 명시). V3(batch 4 배정, integration)이 이 batch가 만든 렌더링을 검사 대상으로 쓴다. 참고용으로 `corepack pnpm dev` 를 띄워 `/`·`/birth`·`/legal/terms` 세 화면을 curl 로 직접 받아 footer(그리고 `/legal/terms` 카드)에 사업자등록번호("815-35-01854")와 공정위 조회 링크("ftc.go.kr/bizCommPop.do?wrkr_no=8153501854")가 나오는 것을 확인함. V3 충족 주장은 하지 않음(batch 4가 연기 테스트로 확정) | skip: 공용 심볼(함수/hook/컴포넌트/타입) 변경 없음 — 이 batch는 화면 파일(`layout.tsx`·`legal/[slug]/page.tsx`)만 고쳤고, `businessFooterFields`·`ftcBusinessLookupUrl`·`businessReady`·`BUSINESS` 는 batch 2가 이미 만든 심볼을 그대로 가져다 쓸 뿐 시그니처·이름·타입을 바꾸지 않음 | `layout.tsx` 의 `businessReady() &&` 게이트를 `!businessReady() &&` 로 잠시 뒤집고 dev 서버를 다시 띄워 `/` 를 curl 로 받음 → footer 에서 "815-35-01854" 0건(사업자 정보 줄이 사라짐, red 확인). 원복 후 다시 띄워 재확인 → 1건(정상 렌더, green 확인). 두 상태 모두 curl 원문을 대조함 | 테스트: 미작성 — 이 batch는 batch 2가 이미 unit 테스트로 확인한 순수 함수(`businessReady`·`businessFooterFields`·`ftcBusinessLookupUrl`)를 화면에 연결만 하는 batch다. 결함 종류 다섯 중 화면 동작 판정(조건부 렌더 게이트)에 해당할 수 있는 부분(`layout.tsx` 의 `businessReady() &&` 신설)이 있으나, 그 판정 자체(`businessReady`)는 이미 순수 함수로 뽑혀 모킹 0개로 단위 테스트가 끝났고 화면은 그 결과를 그대로 쓰는 것 말고 새 분기를 두지 않는다. 이 코드베이스에는 async Server Component(page/layout)를 렌더링하는 vitest 인프라가 없어(`headers()`·`pageContext` 등 협력자를 새로 대체해야 함) 여기서 widget 테스트를 뽑으려면 이 두 파일 밖의 새 인프라가 필요하다. impl-plan 이 이 게이트의 실제 화면 검증을 batch 4 의 integration 스모크 테스트(V3)로 이미 배정해 뒀다(판정 요약 4항, 검증 매핑 표). 대신 위 revert-to-red로 수동 회귀 확인을 남김<br>테스트 이름: 해당 없음 — 신설 테스트 없음<br>케이스 판단: 해당 없음 — 신설 테스트 없음<br>주석 문체: 해당 없음 — 이 batch가 추가·수정한 주석 없음(코드만 변경, 기존 주석은 그대로 둠) |
| 4 | V3 충족 · integration `scripts/smoke.mjs`(`corepack pnpm dev` 뒤 `node scripts/smoke.mjs http://localhost:3000` 81/81 통과, 랜딩·출생지·약관 세 화면 footer에서 "815-35-01854"와 `a[href*="ftc.go.kr/bizCommPop.do?wrkr_no=8153501854"]` 확인). V1·V2·V4는 batch 1/2 배정이라 이 batch 범위 밖 | skip: 공용 심볼(함수/hook/컴포넌트/타입) 변경 없음 — `scripts/smoke.mjs`는 export 없는 독립 스크립트이고 `layout.tsx`·`legal/[slug]/page.tsx`가 그리는 결과를 읽기만 할 뿐 batch 2·3이 만든 심볼의 시그니처·이름·타입을 바꾸지 않음 | `apps/web/app/[locale]/layout.tsx`의 `businessReady() &&`를 `!businessReady() &&`로 잠시 뒤집음(검증 전용으로 `.edit-scope.txt`에 이 파일을 일시로 추가하고 확인 뒤 바로 제거함). 판별자 `grep -c '!businessReady()' apps/web/app/[locale]/layout.tsx`가 뒤집기 전 0 → 뒤집은 뒤 1. 뒤집은 상태에서 smoke.mjs를 다시 돌리면 새 검사 3개(랜딩·출생지·약관)만 실패(78/81), `/legal/refund` 카드 검사는 그 조건을 건드리지 않아 그대로 통과함. 즉시 원복 후 판별자 다시 0, `git diff --stat HEAD -- 'apps/web/app/[locale]/layout.tsx'` 출력 없음(원상 복구 확인), 재실행 81/81 통과 | 테스트: `scripts/smoke.mjs` ← V3 — 케이스 3개 / 화면 동작 3(랜딩·출생지·약관 footer의 사업자 정보 조건부 렌더 게이트)<br>테스트: `scripts/smoke.mjs` 기존 검사 1건 갱신 — A8이 요구한 회귀 수정(V 매핑 없음, `businessReady()`가 참이 되며 refund 카드의 "아직 사업자 등록과" 문구 검사가 깨지므로 "815-35-01854" 노출 검사로 바꿈) / 화면 동작 1<br>테스트 이름: 제목 4개(신설 3 + 갱신 1) 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, V3 대응 3 + A8 회귀 수정 1<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 착수 지점: 74c8357
- batch 1의 th·vi·zh-hans·zh-hant 4개 키는 각 파일 기존 `legalPage` 어투에 맞춰 채운다. 삽입 위치는 각 파일 `legalPage.email` 다음, `legalPage.businessPending` 앞이다(ko/ar/en/id/ja 5개 언어에 이미 적용된 위치와 같다). en의 `mailOrderRegistrationNumber` 값처럼 더 자연스러운 현지 표현이 있으면 바꿔도 된다.
- th·vi 제안값(참고용, 다듬어도 됨): phone은 "โทรศัพท์"·"Điện thoại", hostingProvider는 "ผู้ให้บริการโฮสติ้ง"·"Nhà cung cấp lưu trữ (hosting)", mailOrderRegistrationNumber는 "เลขทะเบียนธุรกิจขายทางไกล (เกาหลี)"·"Số đăng ký kinh doanh bán hàng từ xa (Hàn Quốc)", ftcLookup은 "ตรวจสอบข้อมูลผู้ประกอบการ"·"Kiểm tra thông tin doanh nghiệp" 순서다.
- zh-hans·zh-hant는 같은 파일 안의 다른 `legalPage` 키(`company`·`representative`·`registrationNumber` 등)가 이미 쓴 어투를 그대로 따라 네 키를 채운다.
