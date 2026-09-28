<!-- template: impl-plan/v1.2 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.2
created: 2026-09-28
last-reviewed: 2026-09-28
status: superseded
epic-key: payment-launch
task-id: TASK-1
input-docs:
  - .planning/epics/payment-launch/brief.md
  - .planning/epics/payment-launch/tasks/TASK-1.md
related: []
supersedes: null
superseded-by: .planning/epics/payment-launch/impl/TASK-1.md
---

# Impl: TASK-1 사업자 정보를 넣으면 모든 화면 아래에 사업자 정보와 공정위 조회 링크가 나온다

## 판정 요약

- 만드는 것: `apps/web/lib/legal.ts` 의 `BUSINESS` 에 전화·통신판매업 신고번호·호스팅 제공자 칸을 더한다. 공정위 사업자정보 조회 URL을 만드는 순수 함수와 화면에 보여줄 사업자 정보 줄을 조립하는 순수 함수도 추가한다. 레이아웃 footer(모든 화면)와 약관 페이지의 사업자 정보 카드가 이 두 함수로 값을 그린다. 9개 언어 `ui.json` 에 새 라벨·링크 문구 키를 맞춘다. 확정된 상호·사업자등록번호·호스팅 제공자 값을 `BUSINESS` 에 채운다.
- 지금 판정할 것:
  1. `businessReady()` 의 판정 기준을 지금의 "상호·등록번호 둘"에서 "상호·대표자·주소·전화·이메일·사업자등록번호·호스팅 제공자 일곱 모두 참"으로 넓힌다. task 「4. 검증 기준」 V1·V2 원문은 판정식을 구체적으로 적지 않았다. 지금 코드(`businessReady` 47-49행)는 두 값만 본다. brief가 인용한 전자상거래법 제10조 제1항 표시 항목이 다 차야 화면을 켜는 쪽이 task 「1. 목적」 문구("상호·대표자·영업소 주소·전화·이메일·사업자등록번호·…·호스팅 제공자를 보고…")와 맞아 이 방향으로 넓힌다. 통신판매업 신고번호는 판정에서 뺀다. 사용자는 일반과세자라 신고가 의무지만(2026-09-28 답변) 신고번호는 신고를 마쳐야 나오고, task V2 가 "신고번호만 비면 그 줄만 빠진다"고 정했다.
  2. 이번 task에서 `BUSINESS` 에 채우는 값은 상호("제이콤비네이터(J-Combinator)")·사업자등록번호("815-35-01854")·호스팅 제공자("Cloudflare, Inc.") 셋뿐이다. 대표자·주소·전화·통신판매업 신고번호는 계속 빈 문자열로 둔다. 세 값이 차도 나머지가 비어 있어 `businessReady()` 는 여전히 거짓이다. 화면은 지금처럼 "아직 사업자 등록과 결제대행사 계약을 마치지 않았습니다" 를 보여준다(task 「2. 범위」 회귀 규칙과 일치하는 의도된 동작).
  3. task V3("`corepack pnpm dev` 로 띄운 로컬에서 값을 채운 상태로 … 확인한다")는 대표자·주소·전화가 비어 있는 한 실제로 채워질 수 없다. 운영 코드에 가짜 값을 넣지 않는다는 전제(AGENTS.md 「개인정보·저장소」)를 지킨다. `scripts/smoke.mjs` 에는 "footer 에 등록번호가 보이면 검사, 안 보이면 스킵 로그만 남긴다"는 조건부 검사를 심는다. 지금은 값이 비어 있어 스킵 경로만 탄다. 나중에 대표자·주소·전화가 채워지면 같은 코드가 자동으로 검사를 켠다. 이번 배포로 V3가 실제로 충족되는 것은 아니다.
- 남은 위험:
  - V3 는 대표자·주소·전화가 채워질 때까지 스킵 상태로 남는다(위 3번).
  - 사용자에게 공개할 전화번호가 아직 없다(2026-09-28 답변). 전화는 법이 요구하는 칸이라 번호를 마련하기 전까지 `businessReady()` 가 거짓이고 푸터가 켜지지 않는다. PG 가맹 심사가 푸터를 보므로 심사 신청 전에 번호가 있어야 한다.
  - 영업소 주소는 지금 사업장으로 등록한 집주소다(2026-09-28 답변). 법이 주소 표시를 요구하므로 채우면 푸터에 그대로 나간다. 집주소를 드러내지 않으려면 비상주 사무실로 사업장을 옮긴 뒤 그 주소를 채운다(사용자 결정). 어느 쪽이든 코드는 `BUSINESS.address` 한 칸만 바뀐다. 주소 글자는 아직 받지 않았다.
  - 통신판매업 신고를 마치기 전에는 공정위 조회 페이지에 이 사업자가 나오지 않는다. 사용자는 일반과세자라 신고할 예정이다.
  - `businessReady()` 판정 기준을 넓히면 기존 유일한 caller(`legal/[slug]/page.tsx`)의 동작도 함께 바뀐다. 이 task 전에는 상호·등록번호만 차면 카드가 열렸다. 이 task 이후로는 일곱 칸이 다 차야 열린다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 대표자 성명, 영업소 주소(집주소 공개 또는 비상주 사무실) | 사용자가 주소 방향을 정하고 값을 알려 줌 | `BUSINESS` 의 `representative`·`address` 두 필드를 채운다 |
| 공개 전화번호 | 사용자가 번호를 마련(지금 없음) | 번호가 생기면 `BUSINESS.phone` 을 채운다. 세 칸이 다 차야 푸터가 켜진다 |
| 통신판매업 신고번호 | 사용자 신고(일반과세라 의무, 신고 예정) | 신고번호를 받으면 `BUSINESS.mailOrderRegistrationNumber` 를 채운다 |
| task V3 연기 테스트 실제 확인 | 대표자·주소·전화가 채워진 뒤 | 값을 채운 뒤 `corepack pnpm dev` + `node scripts/smoke.mjs http://localhost:3000` 을 다시 돌려 스킵 로그가 실제 통과로 바뀌는지 본다 |

## 1. 가정·전제

- A1: `businessReady(business = BUSINESS)` 는 `company`·`representative`·`address`·`phone`·`registrationNumber`·`hostingProvider` 여섯 필드가 모두 채워졌을 때만 참이다(이메일은 `BUSINESS` 밖의 `CONTACT_EMAIL` 상수이고 이미 항상 채워져 있어 판정에 넣지 않아도 결과가 같다). `mailOrderRegistrationNumber` 는 판정에서 뺀다.
- A2: 사업자등록번호는 하이픈 포함 형태(`815-35-01854`, 화면 표시용)로 `BUSINESS.registrationNumber` 에 저장한다. 공정위 조회 URL을 만드는 `ftcBusinessLookupUrl(registrationNumber)` 가 하이픈을 제거해 숫자만 붙인다.
- A3: 화면에서 사업자 정보 줄을 조립하는 `businessFooterFields(business = BUSINESS)` 는 `businessReady(business)` 가 거짓이면 빈 배열을 낸다. 참이면 `company → representative → address → phone → email → registrationNumber → hostingProvider` 순으로 `{ key, value }` 를 담는다. `business.mailOrderRegistrationNumber` 가 비어 있지 않으면 `registrationNumber` 뒤에 그 줄도 더한다. `email` 의 값은 `CONTACT_EMAIL` 이다.
- A4: 레이아웃 footer 는 이미 문의 이메일 줄(`{ui.footer.contact} {CONTACT_EMAIL}`, `layout.tsx` 91-96행)을 항상 보여준다. `businessFooterFields()` 결과를 footer 에 나열할 때는 `email` 키를 걸러내 중복 표시를 피한다. 약관 페이지의 사업자 정보 카드도 이미 별도로 문의 이메일 줄을 두고 있어(`legal/[slug]/page.tsx` 96-102행) 같은 이유로 `email` 을 거른다. 두 화면 모두 함수 산출물 자체(단위 테스트 대상)에는 `email` 이 그대로 남는다 — V1이 "이메일이 나온다"고 요구하는 것은 화면 전체 기준이다. 지금도 이미 다른 줄에서 나온다.
- A5: `BUSINESS.paymentProvider`(결제대행사, 아직 빈 문자열)와 `serviceName` 필드는 이 task 범위 밖이라 손대지 않는다.
- A6(공용 심볼 fan-in): `businessReady` 는 지금 `legal/[slug]/page.tsx` 1곳에서만 호출된다(그래프 조회로는 caller edge가 안 잡혔다 — 아래 「5. 리스크·트레이드오프」에 근거를 남긴다). 이 task로 `layout.tsx` 가 2번째 caller가 된다. 두 caller 모두 "준비 안 됐으면 숨긴다"는 같은 정책을 그대로 쓰므로 정책이 갈리는 위험은 없다.

이 task는 결함 수정이 아니라 신규 표시 기능 추가라서 근본 원인 표는 두지 않는다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 |
|---|---|---|
| `apps/web/lib/legal.ts` | 수정 | `BUSINESS` 필드 확장·값 채움, `businessReady` 판정 확대, `ftcBusinessLookupUrl`·`businessFooterFields` 신설 |
| `apps/web/lib/__tests__/legal.test.ts` | 수정 | V1·V2 단위 테스트 추가 |
| `apps/web/app/[locale]/layout.tsx` | 수정 | footer에 사업자 정보 줄과 공정위 조회 링크 추가 |
| `apps/web/app/[locale]/legal/[slug]/page.tsx` | 수정 | 사업자 정보 카드가 `businessFooterFields` 를 쓰게 정리, 조회 링크 추가 |
| `apps/web/i18n/ko/ui.json` | 수정 | `legalPage` 에 `phone`·`hostingProvider`·`mailOrderRegistrationNumber`·`ftcLookup` 키 추가(기준본) |
| `apps/web/i18n/ar/ui.json` | 수정 | 같은 키 추가 |
| `apps/web/i18n/en/ui.json` | 수정 | 같은 키 추가 |
| `apps/web/i18n/id/ui.json` | 수정 | 같은 키 추가 |
| `apps/web/i18n/ja/ui.json` | 수정 | 같은 키 추가 |
| `apps/web/i18n/th/ui.json` | 수정 | 같은 키 추가 |
| `apps/web/i18n/vi/ui.json` | 수정 | 같은 키 추가 |
| `apps/web/i18n/zh-hans/ui.json` | 수정 | 같은 키 추가 |
| `apps/web/i18n/zh-hant/ui.json` | 수정 | 같은 키 추가 |
| `scripts/smoke.mjs` | 수정 | `/`·`/birth`·`/legal/terms` footer에 조건부 사업자 정보 검사 추가 |

**손대지 말 것**: `apps/web/lib/legal.ts` 의 `BUSINESS.paymentProvider`·`serviceName` 필드, `CONTACT_EMAIL` 값, `legalPage.businessPending` 문구, `footer.disclaimerLine1`·`disclaimerLine2` — 이번 task 범위 밖이며 값이 비어 있는 동안의 회귀 방지 대상이다.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | ui.json 5개 언어(ko/ar/en/id/ja)에 사업자 정보 라벨·조회 링크 키 추가 | `apps/web/i18n/ko/ui.json`, `apps/web/i18n/ar/ui.json`, `apps/web/i18n/en/ui.json`, `apps/web/i18n/id/ui.json`, `apps/web/i18n/ja/ui.json` | `node scripts/i18n/check-locale.mjs ar en id ja` 통과(ko는 기준본) |
| 2 | ui.json 나머지 4개 언어(th/vi/zh-hans/zh-hant)에 같은 키 추가 | `apps/web/i18n/th/ui.json`, `apps/web/i18n/vi/ui.json`, `apps/web/i18n/zh-hans/ui.json`, `apps/web/i18n/zh-hant/ui.json` | `node scripts/i18n/check-locale.mjs` (전체 8개 언어) 통과 — 9개 언어 `ui.json` 키가 모두 맞춰진 시점 |
| 3 | `legal.ts` 필드 확장·판정 확대·순수 함수 신설 + 단위 테스트 | `apps/web/lib/legal.ts`, `apps/web/lib/__tests__/legal.test.ts` | `corepack pnpm vitest run apps/web/lib/__tests__/legal.test.ts`, `corepack pnpm typecheck` |
| 4 | 레이아웃 footer와 약관 카드가 새 함수로 값을 그리게 연결 | `apps/web/app/[locale]/layout.tsx`, `apps/web/app/[locale]/legal/[slug]/page.tsx` | `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint` |
| 5 | 연기 테스트에 footer 사업자 정보·조회 링크 조건부 검사 추가 | `scripts/smoke.mjs` | `corepack pnpm dev` 로 띄운 뒤 `node scripts/smoke.mjs http://localhost:3000` — 지금 값이 비어 있으므로 새 검사는 스킵 로그만 남기고 나머지가 통과해야 한다 |

batch 1·2가 끝난 뒤에야 batch 4가 참조하는 `ui.legalPage.phone`·`hostingProvider`·`mailOrderRegistrationNumber`·`ftcLookup` 키가 9개 언어 모두에 있다. 이 순서를 지킨다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 3 | unit | `BUSINESS` 를 본떠 일곱 필드(company/representative/address/phone/registrationNumber/hostingProvider + CONTACT_EMAIL)를 모두 채운 픽스처로 `businessFooterFields` 를 부르면 `email` 포함 8개 필드가 모두 담긴 배열이 나온다 | `BUSINESS` 에 모든 값을 채운 픽스처로 푸터 조립 함수를 부르면 상호·대표자·주소·전화·이메일·사업자등록번호·호스팅 제공자가 모두 나온다. 조회 링크는 `https://www.ftc.go.kr/bizCommPop.do?wrkr_no=` 뒤에 하이픈 없는 등록번호 10자리를 붙인 주소다. 둘 다 단위 테스트로 확인한다. |
| V1 | 3 | unit | `ftcBusinessLookupUrl("815-35-01854")` 가 `https://www.ftc.go.kr/bizCommPop.do?wrkr_no=8153501854` 를 반환한다 | (위와 같음) |
| V2 | 3 | unit | 모든 필드가 빈 픽스처로 `businessFooterFields` 를 부르면 빈 배열이 나오고 `businessReady(빈 픽스처)` 가 거짓이다 | 값이 빈 픽스처로는 푸터에 사업자 정보 줄이 하나도 나오지 않고 `businessReady()` 가 거짓인 것을 단위 테스트로 확인한다. 통신판매업 신고번호만 비었을 때는 그 줄만 빠진다. |
| V2 | 3 | unit | 나머지 필드는 다 채우고 `mailOrderRegistrationNumber` 만 빈 픽스처로 `businessFooterFields` 를 부르면 그 키만 빠진 배열이 나온다 | (위와 같음) |
| V3 | 5 | integration | `corepack pnpm dev` 뒤 `node scripts/smoke.mjs http://localhost:3000` 이 `/`·`/birth`·`/legal/terms` 세 화면의 footer 텍스트를 읽는다. 등록번호가 보이면 조회 링크(`a[href*="ftc.go.kr"]`)까지 확인하고 안 보이면 스킵 로그만 남긴다. 지금은 대표자·주소·전화가 비어 있어 세 화면 모두 스킵 경로를 탄다 | `corepack pnpm dev` 로 띄운 로컬에서 값을 채운 상태로 `/`, `/birth`, `/legal/terms` 세 화면의 푸터 글에 사업자등록번호와 조회 링크가 들어 있는지 연기 테스트(`scripts/smoke.mjs`)에 검사를 더해 확인한다. |
| V4 | 2 | static | `node scripts/i18n/check-locale.mjs`(인자 없이 전체 8개 언어) 가 문제 0건으로 끝난다 | `scripts/i18n/check-locale.test.mjs` 를 포함한 `corepack pnpm test` 와 `corepack pnpm typecheck` 가 통과한다. |
| V4 | 3 | static | `corepack pnpm typecheck` 가 `BusinessInfo` 타입과 새 필드 참조를 포함해 오류 없이 끝난다 | (위와 같음) |
| V4 | 3 | unit | `corepack pnpm test`(vitest run 전체)가 새 `legal.test.ts` 케이스를 포함해 통과한다 | (위와 같음) |

## 5. 리스크·트레이드오프

- 리스크: graphify로 `businessReady`·`legalDocs`·`CONTACT_EMAIL` caller를 조회했을 때 셋 다 들어오는 호출 엣지가 0으로 나왔다(`mcp__graphify__get_neighbors` 결과: `businessReady`·`legalDocs` 모두 "legal [contains]" 관계만 있고 "calls"로 들어오는 caller가 없다. `CONTACT_EMAIL`은 노드 자체가 없다). 이미 호출된다고 아는 `legalDocs`(legal/[slug]/page.tsx 116행에서 실제로 호출됨)를 대조군으로 같은 질의를 돌려도 caller가 0으로 나왔다. 그래서 이 그래프가 TS/TSX 함수 호출 관계를 만들지 않는 것으로 판단했다(대조군도 0). fan-in 판단은 그래프가 아니라 직접 Read로 했다 — `businessReady` 는 지금 `legal/[slug]/page.tsx` 82행 1곳에서만 호출된다. 이 task로 `layout.tsx`가 2번째 caller가 된다. 두 곳 모두 "준비 안 됐으면 숨긴다"는 같은 정책이라 정책 분기 위험은 없다.
- 대응: 위 이유로 caller 수·정책 일치는 코드 읽기로 확인했다. batch 4에서 두 caller를 같은 커밋에 함께 옮긴다(위젯 신설과 배치를 가르지 않는 규칙과 별개로 여기서는 순수 함수 신설(batch 3)과 그 소비처 연결(batch 4)을 가른다 — 신설한 것이 화면 위젯이 아니라 순수 함수라 이 분할은 허용된다).
- 리스크: `businessReady()` 판정 기준을 넓히는 순간 기존 caller(`legal/[slug]/page.tsx`)의 동작이 함께 바뀐다(상호·등록번호만 차도 열리던 카드가 이제 일곱 칸이 다 차야 열림). 지금은 어차피 대표자·주소·전화가 비어 있어 관찰 가능한 화면 변화는 없다. 나중에 대표자·주소·전화가 개별로 하나씩 채워지는 시점에는 "일부만 차도 카드가 열리는" 옛 동작을 기대하면 안 된다.
- 대응: 이 사실을 판정 요약 「지금 판정할 것」에 이미 명시했다. batch 3의 단위 테스트가 "일부만 채운 픽스처는 여전히 businessReady 거짓"인 경계를 함께 확인한다.
- 리스크: 통신판매업 신고를 마치기 전에는 공정위 조회 페이지에 이 사업자가 나오지 않는다. 사용자는 일반과세자라 신고가 의무이고 신고할 예정이다(2026-09-28 답변).
- 대응: 코드로 막을 수 있는 문제가 아니라 판정 요약 「남은 위험」에만 남긴다. 푸터는 전화번호가 없는 동안 켜지지 않으므로 신고 전 빈 조회 페이지가 이용자에게 먼저 노출될 일은 적다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V 없음(검증 매핑에 batch=1 행 없음, V1·V2→batch3, V3→batch5, V4→batch2·3)<br>batch 자체 게이트: `node scripts/i18n/check-locale.mjs ar en id ja` 통과 · static<br>`corepack pnpm vitest run scripts/i18n` 실패 — th/vi/zh-hans/zh-hant(batch 2 담당 파일) 키 누락, batch 1 파일(ko/ar/en/id/ja)과 무관 | skip: JSON 번역 키 추가만, 공용 심볼(함수/타입/컴포넌트) 변경 없음 | 해당 없음 — 판정 로직 변경 없음 | 테스트: 미작성 — 번역 라벨 문자열 추가만이고 결함 종류 다섯 중 어느 것도 해당 없음. 키 존재·형식은 static 게이트(check-locale.mjs)가 검사<br>테스트 이름: 해당 없음<br>케이스 판단: 해당 없음<br>주석 문체: 해당 없음 — 추가된 주석 없음 |
| 2 | | | | |
| 3 | | | | |
| 4 | | | | |
| 5 | | | | |

## N. Notes

- 착수 지점: 74c8357
