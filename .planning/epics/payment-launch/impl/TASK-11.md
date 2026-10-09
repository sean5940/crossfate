<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-10
last-reviewed: 2026-10-10
status: active
epic-key: payment-launch
task-id: TASK-11
input-docs:
  - .planning/epics/payment-launch/brief.md
  - .planning/epics/payment-launch/tasks/TASK-11.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-11 결제 확인 칸을 체크한 시각을 구매 행에 남겨 청약철회 동의 증빙으로 쓴다

## 판정 요약

- 만드는 것: `purchases` 에 `consented_at` 열을 이관 0004 로 더하고 파일·D1 저장소가 `consentedAt` 으로 돌려준다. 서버가 확인 칸을 받아 `needConsent` 를 통과시킨 순간의 서버 시각(주입 가능한 시계)을 구매 행에 남긴다. 결제창 방식은 확인 칸을 받는 요청(`unlockReport`)과 구매를 기록하는 요청(`confirmPayment`·모바일 복귀 라우트·웹훅)이 서로 다르다. 그래서 서버 시각에 HMAC 서명을 붙여 결제창 `customData` 에 싣는다. 기록하는 쪽은 포트원에서 조회한 결제에서 서명을 확인하며 읽는다. `unlockReport` 의 판정 본문은 단위 테스트가 닿도록 `lib/unlock.ts` 로 뽑는다. 처리방침 문장은 쓰지 않는다. 파일 19개(수정 14개와 신규 5개)이고 7 batch 다.
- 지금 판정할 것:
  1. 동의 시각을 기록하는 요청까지 나르는 방법. task 「2. 범위」 원문 「웹훅만으로 기록되는 결제(브라우저가 확인 전에 닫힘)는 동의 시각이 없으므로 null 로 남는다」와 V3 첫 문장 「웹훅만으로 기록된 구매(브라우저 확인 없음)는 `consentedAt` 이 null」과 다르게 간다.
     - 코드로 확인한 사실: 체크 칸은 `CheckoutForm.tsx` 197행의 `name="consent"` 폼 필드로 `unlockReport` 에 간다. `needConsent` 판정은 `actions.ts` 122행이며 결제 준비(`adapter.prepare`) 직전이다. 포트원 모드에서 `unlockReport` 는 결제창 값(`checkout`)만 돌려주고 끝난다. 구매 기록은 나중에 따로 오는 요청이 쓴다. `confirmPayment`(`CheckoutForm.tsx` 145행)는 확인 칸 값을 보내지 않는다. 모바일 복귀 라우트(`return/.../route.ts` 40행)와 웹훅도 마찬가지다. `unlockReport` 가 시각을 기록 함수까지 직접 넘기는 길은 개발용 어댑터(`instant`)에만 있다.
     - 고른 방식: 결제 준비 때 서버가 시각을 잡고 결제 아이디·상품·대상·시각에 HMAC 서명을 붙여 `customData` 의 `c`·`s` 에 싣는다. 포트원이 그 값을 결제에 보관한다. 브라우저 확인과 웹훅은 조회한 결제의 `customData` 에서 서명을 확인한 뒤 시각을 읽는다. 클라이언트는 값을 나를 뿐 만들지 못한다. 그래서 non-goal 「클라이언트가 보낸 시각을 믿는 구현」을 지킨다.
     - task 문구와 달라지는 결과: 웹훅만으로 기록돼도 결제에 서명된 증거가 실려 있으면 `consentedAt` 이 채워진다. null 은 증거가 없거나 서명이 틀릴 때다. 증거를 못 읽어도 결제 확인은 막지 않는다.
     - 버린 대안: 브라우저 확인 경로로만 나르는 방식이다. `CheckoutForm.tsx` 와 모바일 복귀 주소를 고쳐야 한다. 웹훅이 먼저 와서 행이 만들어지면 나중에 시각을 채울 길도 없다.
     - 웹훅만 task 문구대로 null 로 두려면 batch 4 에서 `webhookOutcome.ts` 의 `readConsentedAt` 호출 한 줄만 빼면 된다. 나머지 batch 는 그대로다.
  2. `unlockReport` 의 판정 본문을 `lib/unlock.ts` 로 뽑는다. task 「2. 범위」는 `actions.ts` 만 지목한다. V2 는 「`unlockReport` 경로 단위 테스트」를 요구한다. 그런데 `actions.ts` 는 `next/cache`·`next/navigation`·소유 쿠키(`lib/ownership.ts`)·저장소 모듈을 import 한다. 그대로 부르면 대체할 협력자가 넷 이상이라 모킹 상한(셋 미만)을 넘는다. 오류 문구 연결과 `revalidatePath` 는 `actions.ts` 에 남긴다.
  3. V1 원문 「`pragma table_info(purchases)` 에 `consented_at` 이 있고」. `sqliteD1` 시험 도구(`apps/web/lib/__tests__/sqliteD1.ts`)는 `first()` 로 첫 행만 돌려준다. 여러 행을 내는 `pragma table_info` 를 읽을 수 없다. 같은 정보를 `select name from pragma_table_info('purchases') where name = 'consented_at'` 로 읽는다. 도구는 저장소에 있다. `migrations` 폴더의 `.sql` 을 이름순으로 모두 적용하므로 「0001~0004 를 처음부터 순서대로 적용해도 오류가 없다」는 도구가 DB 를 만드는 것 자체로 확인된다.
  4. `Purchase.consentedAt` 은 `refundedAt` 처럼 필수 필드(값은 null 허용)로 둔다. 필수 필드를 더하면 `Purchase` 를 직접 만드는 시험 헬퍼 세 곳에서 타입 검사가 깨진다. 그래서 같은 batch 에서 한 줄씩 고친다. batch 1 은 파일이 8개다(규칙 5개 초과이고 3개는 한 줄 수정).
  5. 서명 키는 새 비밀 대신 `PORTONE_API_SECRET` 을 쓴다. 메시지에 고정 접두사를 붙여 용도를 나눈다. 별도 비밀을 두면 `PaymentEnv`·필수 환경 값 목록·배포 설정이 늘어난다. 운영에서 빠뜨리면 모든 결제가 막힌다.
  6. 무료 기간 행(결제 아이디 없음)이 결제 행으로 올라갈 때 `consented_at` 은 결제 쪽 값으로 바뀐다. 증거가 없으면 null 이다. 무료 기간에 남긴 동의는 그 결제에 대한 동의가 아니라서 이어받지 않는다(`coalesce` 를 쓰지 않는다).
- 남은 위험: 운영 D1 에 0004 를 먼저 적용하지 않고 이 코드를 배포하면 구매 기록 `insert` 가 「no such column」으로 실패한다. 결제가 기록되지 않는다(이관 다음에 배포. TASK-6). 포트원이 `customData` 에 더한 `c`·`s` 를 그대로 돌려주는지와 길이 상한은 문서로 대조하지 못했다(미결 사안 2행). 틀려도 증거가 null 로 남을 뿐 결제 확인에는 영향이 없다. 사용자가 브라우저에서 `customData` 의 `c`·`s` 를 지우면 null 이 된다. 위조는 막지만 누락은 막지 못한다(서버 쪽 원장이 없는 방식의 한계). API 비밀을 바꾸면 바꾸기 전에 열린 결제창의 증거는 null 이 된다. 저장소를 건드렸으므로 workerd 프리뷰 연기 테스트가 필요하다(`AGENTS.md` 검증 절). 무인 게이트는 돌리지 못한다. 사람 몫이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 처리방침에 「청약철회 제한을 확인한 시각을 구매 기록에 보존한다」는 문장이 없다 | 사용자(TASK-5 처리방침 문구) | task 지시대로 이 task 는 문장을 쓰지 않는다. PR 본문에 「처리방침 보완 필요」로 남긴다. 사용자가 TASK-5 문구에 더할지 정한다. 이 시각은 구매 행에 붙어 구매 기록과 같은 기간 보존된다(`purgeExpired` 가 `paid_at` 기준으로 행째 지운다) |
| 포트원 `customData` 에 `c`·`s` 두 키를 더해도 그대로 돌려주는지와 길이 상한이 있는지 문서 원문을 대조하지 못했다. 이 무인 환경에서는 포트원 문서 도구를 쓸 수 없다. 근거는 기존 코드(`verify.ts` 가 `customData` 의 `p`·`t` 를 읽는 방식)와 학습 지식뿐이다 | 사람(머지 전) | 포트원 개발자센터의 `customData` 항목으로 대조한다. 다르면 `consent.ts` 의 키 이름이나 인코딩만 고친다. 실제 왕복은 TASK-6 테스트 키 결제 뒤 D1 `consented_at` 이 채워지는지로 확인한다 |
| 운영 D1 에 0004 를 반영하는 순서. 코드보다 이관이 먼저여야 한다 | 사람(승인) / TASK-6 | TASK-6 이관 목록에 `0004_purchase_consent.sql` 을 더한다. 이 task 의 코드를 배포하기 전에 `d1:remote` 로 적용한다(`AGENTS.md` 배포 절의 순서와 승인 규칙) |
| 서명 키로 `PORTONE_API_SECRET` 을 재사용해도 되는지(판정 요약 5) | 사용자 | 기본은 재사용이다. 별도 비밀을 원하면 `PaymentEnv`·필수 목록·`wrangler secret put` 안내까지 늘어난다. 후속 task 로 뺀다 |

## 1. 가정·전제

- A1: 동의 시각은 서버가 `needConsent` 를 통과시킨 시각이다. `unlockCore` 가 확인 칸 판정 직후 `deps.now()` 를 한 번 읽어 `toISOString()` 으로 만든다. 폼에 클라이언트 시각 필드를 받지 않는다(non-goal).
- A2: 서명은 Web Crypto HMAC-SHA256 이다. 키는 `apiSecret` 문자열의 UTF-8 바이트다. 서명 대상은 `JSON.stringify(["crossfate-consent-v1", paymentId, productId, targetId, consentedAt])` 이다. 줄바꿈 같은 구분자 대신 JSON 배열을 써서 필드 경계가 모호해지지 않게 한다. 서명은 소문자 16진수 64자다. `customData` 에는 기존 `p`(상품)와 `t`(대상)에 `c`(시각)와 `s`(서명)를 더한다.
- A3: 서명 대상에 결제 아이디를 넣었으므로 한 결제에서 얻은 증거를 다른 결제로 옮겨 붙일 수 없다. 상품과 대상도 넣었으므로 다른 대상으로 옮길 수 없다. 결제 아이디는 `prepare` 가 만드는 UUID 다. 같은 결제 아이디의 중복 결제는 포트원이 막는 것으로 알고 있으나 문서로 대조하지 못했다(미결 사안 2행과 같은 사유).
- A4: 증거를 못 읽거나(`c`·`s` 없음 · 서명 틀림 · 형식 이상) 서명 검증이 실패해도 결제 확인은 막지 않는다. 구매는 기록하고 `consentedAt` 만 null 이다. 돈을 낸 사용자의 리포트를 부가 증거 때문에 막으면 안 된다. 이 판정 순서(결제 확인 다음에 증거 읽기)는 테스트로 고정한다.
- A5: 개발용 어댑터는 같은 요청 안에서 기록하므로 서명 없이 `consentedAt` 을 `recordPurchase` 로 바로 넘긴다. 포트원 어댑터의 `confirm` 은 `consentedAt` 입력을 쓰지 않는다. 결제에 실린 서명값만 쓴다.
- A6: 이미 결제가 붙은 행은 `consented_at` 까지 덮지 않는다. 기존 계약이 그대로 막는다(`types.ts` 주석·`d1.ts` 의 `where purchases.payment_id is null`·`file.ts` 의 `if (existing?.paymentId) return existing`). 게다가 `settlePayment` 는 같은 결제 아이디의 행이 있으면 `already` 로 돌려보내 기록 함수를 부르지 않는다. 그래서 「웹훅이 `consentedAt` 을 지우지 않는다」는 두 겹으로 지켜진다.
- A7: 0004 이전 행은 null 로 남기고 소급해 채우지 않는다. 파일 저장소는 키가 없는 옛 `store.json` 을 읽을 때 null 로 채운다.
- A8: `verify.ts` 의 `encodeCustomData`·`decodeCustomData`·`verifyPayment` 는 고치지 않는다. `decodeCustomData` 는 `p`·`t` 만 읽고 모르는 키(`c`·`s`)를 무시한다. 그래서 `verifyPayment` 가 계속 통과한다. 이 호환은 batch 2 테스트가 고정한다. 서명값은 로그에 싣지 않는다.
- A9: 화면과 사용자 노출 문구가 없다. 새 화면을 띄우는 task 가 아니라서 컨테이너(라우트·모달·시트) 대안 검토는 해당 없다. `CheckoutForm.tsx` 는 `JSON.parse(c.customData)` 를 그대로 포트원에 넘기므로 고치지 않는다.
- A10: 결함을 고치는 task 가 아니라 증빙을 더하는 task 다. 그래서 근본 원인 표는 두지 않는다.
- A11: `docs/architecture.md` 173행과 176행(이관 목록과 `purchases` 열 목록)은 이미 0003 이 빠진 채 낡았다. 살아있는 문서는 이번 task 에서 고치지 않는다. `/document-release` 몫이다(Notes).

## 2. 영향 파일

동의 칸을 읽는 곳은 `actions.ts` 122행 하나다. 비테스트 `.ts`·`.tsx` 소스에서 `consent` 라는 이름은 `CheckoutForm.tsx`(체크 칸)와 `actions.ts`(판정) 둘뿐이다(`apps/web` 아래 Grep. 문구 사전 JSON 은 제외). 기록 경로는 `settle.ts`·`confirm.ts`·`webhookOutcome.ts` 와 개발용 어댑터(`purchase.ts`)다. 신규 파일 5개는 아직 없다. 부모 디렉토리(`apps/web/migrations`·`apps/web/lib`·`apps/web/lib/payment`·`apps/web/lib/__tests__`)와 이웃 파일이 실재함을 확인했다. 나머지 경로는 모두 읽어서 실재를 확인했다. qmd 가 보여 준 테스트 경로(`...-test.ts`)는 점이 대시로 바뀐 슬러그이며 실제 파일은 `*.test.ts` 다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/migrations/0004_purchase_consent.sql` | 신규 | `purchases` 에 `consented_at text` 열(null 허용) | read |
| `apps/web/lib/db/types.ts` | 수정 | `Purchase.consentedAt` 추가와 `recordPurchase` 5번째 인자의 `consentedAt?` | qmd, read |
| `apps/web/lib/db/d1.ts` | 수정 | 행 타입·`toPurchase`·upsert 문에 `consented_at` | qmd, read |
| `apps/web/lib/db/file.ts` | 수정 | 읽을 때 옛 기록을 null 로 채우고 쓸 때 `consentedAt` 을 저장 | qmd, read |
| `apps/web/lib/__tests__/db.test.ts` | 수정 | V1·V3 저장소 계약(파일·D1 `describe.each`)과 옛 파일 기록의 기대 | qmd, read |
| `apps/web/lib/__tests__/purchase.test.ts` | 수정 | 헬퍼에 `consentedAt: null`(batch 1)과 개발용·포트원 어댑터 테스트(batch 5) | qmd, read |
| `apps/web/lib/__tests__/receipt.test.ts` | 수정 | 헬퍼에 `consentedAt: null` | read |
| `apps/web/lib/__tests__/paymentConfirm.test.ts` | 수정 | 헬퍼에 `consentedAt: null`(batch 1)과 증거 읽기 테스트·가짜 저장소가 값을 행에 담음(batch 4) | read |
| `apps/web/lib/payment/consent.ts` | 신규 | 서명된 동의 증거를 `customData` 로 만들고 조회한 결제에서 읽는다(순수 Web Crypto) | read |
| `apps/web/lib/__tests__/paymentConsent.test.ts` | 신규 | 서명 왕복·변조·키 불일치·증거 없음 | read |
| `apps/web/lib/payment/settle.ts` | 수정 | `settlePayment` 3번째 인자 `consentedAt`과 `SettleStore.recordPurchase` 인자 타입 | qmd, read |
| `apps/web/lib/__tests__/payment.test.ts` | 수정 | 동의 시각이 기록 호출 인자에 담기는지 | read |
| `apps/web/lib/payment/confirm.ts` | 수정 | 브라우저 확인이 증거를 읽어 `settlePayment` 에 넘김 | qmd, read |
| `apps/web/lib/payment/webhookOutcome.ts` | 수정 | 웹훅(Paid 분기)이 같은 방식으로 읽어 넘김 | read |
| `apps/web/lib/__tests__/paymentWebhookOutcome.test.ts` | 수정 | V3 웹훅 시나리오(실제 SQL 저장소) | read |
| `apps/web/lib/purchase.ts` | 수정 | `prepare` 가 증거를 `customData` 에 싣고 개발용 `confirm` 이 `consentedAt` 을 기록에 넘김. 래퍼 인자 타입도 넓힘 | qmd, read |
| `apps/web/lib/unlock.ts` | 신규 | `unlockReport` 판정 본문(주입 가능한 시계·저장소·어댑터) | read |
| `apps/web/lib/__tests__/unlock.test.ts` | 신규 | V2 | read |
| `apps/web/app/actions.ts` | 수정 | `unlockReport` 가 `unlockCore` 를 부르고 결과를 문구와 `revalidatePath` 로 옮김 | qmd, read |

**손대지 말 것**

- 적용된 이관 `0001`~`0003`: 고치지 않는다(`AGENTS.md` 배포 절). 열은 0004 로만 더한다.
- `apps/web/lib/payment/verify.ts`: `encodeCustomData`·`decodeCustomData`·`verifyPayment`·`PaymentRecord` 를 고치지 않는다(A8). `PaymentRecord` 에 `consentedAt` 을 더하면 기존 `toEqual` 테스트가 깨진다.
- `apps/web/components/premium/CheckoutForm.tsx`: 체크 칸과 결제창 호출을 그대로 둔다. 클라이언트 시각 필드를 더하지 않는다.
- `apps/web/app/api/payment/return/[locale]/[productId]/[targetId]/route.ts`와 `webhook/route.ts`: 어댑터 `confirm` 과 `processWebhookRequest` 를 부르기만 한다. 복귀 주소에 값을 싣지 않는다.
- `apps/web/lib/__tests__/sqliteD1.ts`: 시험 도구를 고치지 않는다(판정 요약 3).
- `apps/web/lib/__tests__/unlockGate.test.ts`: 대조군이 `actions.ts` 에서 `isUnlocked` 식별자를 찾는다. `actions.ts` 를 고친 뒤에도 `isUnlocked` 를 `unlockCore` 의 `deps` 로 넘기는 줄이 남아야 한다.
- 같은 결제 아이디의 중복 기록 방지(`settle.ts` 의 `already`·`duplicate_payment` 분기와 부분 unique 인덱스)와 기존 행의 열람(`isUnlocked`·`findUnlockedPurchase`): 동작을 바꾸지 않는다.
- `docs/`·`AGENTS.md`·처리방침(`apps/web/lib/legal.ts` 등): 문장을 쓰지 않는다.

## 3. Commit 로드맵

첫 커밋은 이 문서다: `chore: TASK-11 청약철회 동의 시각 기록의 구현 문서를 더함`. 아래는 그 뒤 batch 다. batch 1 -> 2 -> 3 -> 4 -> 5 는 이 순서로 한다. batch 6 은 독립이다. batch 7 은 5 와 6 이 끝난 뒤에 한다. 어댑터가 `consentedAt` 입력을 받아야 7 이 컴파일된다. 모든 batch 의 검증은 래퍼 한 줄로 돈다(테스트 러너·tsc·lint 를 따로 부르지 않는다). 래퍼가 `test`·`typecheck`·`lint`·`build` 를 모두 돌리므로 각 batch 는 그 자체로 green 이어야 한다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 구매 기록에 동의 시각 열을 더하고 파일·D1 저장소가 함께 지킴. 커밋: `feat: 구매 기록에 청약철회 동의 시각 열을 더하고 파일·D1 저장소가 함께 지킴` | `apps/web/migrations/0004_purchase_consent.sql`, `apps/web/lib/db/types.ts`, `apps/web/lib/db/d1.ts`, `apps/web/lib/db/file.ts`, `apps/web/lib/__tests__/db.test.ts`, `apps/web/lib/__tests__/purchase.test.ts`, `apps/web/lib/__tests__/receipt.test.ts`, `apps/web/lib/__tests__/paymentConfirm.test.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/payment-launch-task-7`. null 빈값(옛 행과 동의 시각 없는 기록)과 판정 순서(이미 결제가 붙은 행은 안 덮음)를 새로 쓰므로 새 테스트가 `db.test.ts` 에 있다. 파일 8개지만 뒤 셋은 헬퍼 한 줄씩이다(판정 요약 4). 예상 약 110줄 |
| 2 | 서명된 동의 증거를 `customData` 로 만들고 결제에서 읽는 모듈. 커밋: `feat: 서버 시각 동의 증거에 서명을 붙여 결제창 customData 로 싣고 다시 읽는 모듈을 더함` | `apps/web/lib/payment/consent.ts`, `apps/web/lib/__tests__/paymentConsent.test.ts` | 같은 래퍼. 경계값(시각 한 글자 변조)과 null 빈값(증거 없음과 형식 이상)을 새로 쓰므로 새 테스트 파일이 있다. 예상 약 170줄 |
| 3 | 결제 기록 판정이 동의 시각을 저장소 기록에 넘김. 커밋: `feat: 결제 기록 판정이 동의 시각을 저장소 기록 호출에 넘김` | `apps/web/lib/payment/settle.ts`, `apps/web/lib/__tests__/payment.test.ts` | 같은 래퍼. null 빈값(없으면 인자에서 키째 뺌)을 새로 쓰므로 `payment.test.ts` 가 있다. 예상 약 40줄 |
| 4 | 브라우저 확인과 웹훅이 결제에 실린 동의 시각을 읽어 구매 행에 남김. 커밋: `feat: 결제 확인과 웹훅이 결제에 실린 서명된 동의 시각을 읽어 구매 행에 남김` | `apps/web/lib/payment/confirm.ts`, `apps/web/lib/payment/webhookOutcome.ts`, `apps/web/lib/__tests__/paymentConfirm.test.ts`, `apps/web/lib/__tests__/paymentWebhookOutcome.test.ts` | 같은 래퍼. 판정 순서(결제 확인 다음에 증거 읽기. 증거 실패가 결제를 막지 않음)와 null 빈값을 새로 쓰므로 두 테스트 파일이 있다. 예상 약 110줄 |
| 5 | 결제 준비가 증거를 결제창 값에 싣고 개발용 어댑터가 동의 시각을 기록함. 커밋: `feat: 결제 준비가 동의 증거를 결제창 값에 싣고 개발용 어댑터가 동의 시각을 기록함` | `apps/web/lib/purchase.ts`, `apps/web/lib/__tests__/purchase.test.ts` | 같은 래퍼. 판정 순서(시각이 있을 때만 서명)와 null 빈값(시각 없음)을 새로 쓰므로 `purchase.test.ts` 가 있다. 예상 약 70줄 |
| 6 | `unlockReport` 판정 본문을 `lib/unlock.ts` 로 뽑음(동작은 그대로). 커밋: `refactor: unlockReport 의 판정 본문을 Next 런타임 없이 테스트하도록 lib 로 뽑음` | `apps/web/lib/unlock.ts`, `apps/web/lib/__tests__/unlock.test.ts`, `apps/web/app/actions.ts` | 같은 래퍼(`unlockGate.test.ts` 도 통과해야 한다). 판정 순서(상품 -> 확인 칸 -> 대상 -> 이미 열림 -> 준비 -> 기록)를 옮기므로 새 테스트가 있다. 예상 약 170줄 |
| 7 | 확인 칸을 통과한 서버 시각을 잡아 결제 준비와 기록에 넘김. 커밋: `feat: 확인 칸을 통과한 서버 시각을 잡아 결제 준비와 기록에 넘김` | `apps/web/lib/unlock.ts`, `apps/web/lib/__tests__/unlock.test.ts` | 같은 래퍼. null 빈값과 판정 순서를 새로 쓰므로 `unlock.test.ts` 가 있다. 예상 약 90줄 |

결함 종류 다섯 가운데 이 task 가 새로 쓰거나 고치는 것은 세 가지다. null·빈값 처리(동의 시각 없음 · 증거 없음 · 옛 행)와 판정 순서(확인 칸 다음에 대상 확인 · 결제 확인 다음에 증거 읽기 · 이미 결제가 붙은 행 우선)와 경계값(서명 대상 한 글자 변조)이다. 각 batch 의 새 테스트 파일은 위 「포함 파일」에 들어 있다. 커밋 규모 훅이 테스트 파일을 프로덕션 줄로 세는 경우가 있다(TASK-7 batch 4·5 에서 겪음). 예상이 200줄에 가까운 batch 는 넘으면 테스트 일부를 `test:` 커밋으로 뗀다.

### batch 상세

**batch 1: 열과 저장소 두 구현**

- `0004_purchase_consent.sql`: `alter table purchases add column consented_at text;` 한 문장과 주석(서버가 확인 칸을 받은 시각이며 증거 없이 기록된 행은 비어 있다). `if not exists` 는 쓰지 않는다(0002 와 같다).
- `types.ts`
  - `Purchase` 에 `consentedAt: string | null` 을 더한다. 주석은 「청약철회 제한을 확인하고 동의한 시각(ISO 서버 시각). 동의 증거 없이 기록된 행(0004 이전 기록·무료 기간 기록·증거 없는 결제)은 비어 있다」.
  - `recordPurchase` 5번째 인자를 `payment?: { amount?: number; paymentId?: string; consentedAt?: string }` 로 넓힌다. 인자 이름은 바꾸지 않는다. 계약 주석에 「`consentedAt` 은 새로 쓰는 행에만 실린다. 덮지 않는 행의 값은 바뀌지 않는다」를 더한다.
- `d1.ts`: `PurchaseRow.consented_at: string | null` 을 더하고 `toPurchase` 에 `consentedAt: row.consented_at` 을 넣는다. upsert 는 `insert into purchases (... payment_id consented_at) values (? 9개)` 와 `do update set ... consented_at = excluded.consented_at` 로 넓힌다. `bind` 끝에 `payment?.consentedAt ?? null` 을 더한다. `where purchases.payment_id is null` 은 그대로다.
- `file.ts`: `load()` 의 옛 기록 채우기에 `consentedAt: p.consentedAt ?? null` 을 더하고 위 주석의 「세 값」을 「네 값」으로 고친다. `recordPurchase` 의 `Purchase` 리터럴에 `consentedAt: payment?.consentedAt ?? null` 을 더한다.
- `db.test.ts`
  - 바뀌는 기존 테스트 「금액·결제 아이디·환불 시각이 없는 옛 구매 기록은 세 값이 비어 있고 나머지는 그대로 읽힌다」: 제목을 「...·동의 시각이 없는 옛 구매 기록은 네 값이...」 로 고치고 `consentedAt` null 단언을 더한다.
  - 새 describe 「D1 이관」: `sqliteD1()` 로 DB 를 만든 뒤 `select name from pragma_table_info('purchases') where name = ?` 를 `bind("consented_at")` 해 `first()` 가 `{ name: "consented_at" }` 를 내는지 본다.
  - 새 `describe.each`(파일 저장소와 D1 저장소 · 「구매 기록의 동의 시각: %s」). 각 저장소에서 아래 셋이다.
    - 동의 시각을 넣어 기록하면 `findPurchase` 가 같은 값을 주는 테스트와 넣지 않으면 null 인 테스트(두 테스트로 나눈다).
    - 동의 시각이 있는 결제 행에 같은 결제 아이디를 동의 시각 없이 다시 기록해도 처음 시각이 남는다(V3 저장소 계약).
    - 무료 기간 기록 위에 동의 시각이 있는 결제를 기록하면 결제 쪽 값으로 바뀐다(판정 요약 6).
- `purchase.test.ts`·`receipt.test.ts`·`paymentConfirm.test.ts`: 각 `purchase()` 헬퍼의 리터럴에 `consentedAt: null,` 한 줄을 더한다.
- 되돌려 볼 줄(revert-to-red): `file.ts` 의 `consentedAt: payment?.consentedAt ?? null` 을 `null` 로 바꾼다. `d1.ts` 의 `consented_at = excluded.consented_at` 를 지운다.

**batch 2: `consent.ts`**

- `encodeConsentCustomData(secret, { paymentId, productId, targetId, consentedAt }): Promise<string>`: A2 의 서명으로 `p`·`t`·`c`·`s` 네 키의 JSON 문자열을 만든다.
- `readConsentedAt(secret, payment: PortonePayment): Promise<string | null>`: `decodeCustomData` 로 `p`·`t` 를 검증한다. `customData` 를 한 번 더 파싱해 `c`·`s` 가 문자열인지 보고 `payment.id` 가 문자열인지 본다. 서명을 다시 계산해 `crypto.subtle.verify` 로 비교한다(16진수 해독에 실패하면 null). 어떤 경우에도 던지지 않는다.
- `paymentConsent.test.ts` 케이스
  - 만든 값을 같은 키로 읽으면 같은 시각이 나온다.
  - 시각 한 글자를 바꾼 `customData` 는 null 이다(경계값: 서명 대상 변조).
  - 다른 결제 아이디의 결제에서는 null 이다. 상품이나 대상을 바꾸면 null 이다(다른 곳으로 옮겨 붙이기 방지).
  - 다른 키로 읽으면 null 이다.
  - `it.each`: 증거 없는 `encodeCustomData` 값 / `customData` 가 null / JSON 아님 / `s` 없음 / `s` 가 16진수가 아님 / `payment.id` 없음. 모두 null 이다.
  - `decodeCustomData(encodeConsentCustomData(...))` 가 `p`·`t` 를 그대로 낸다(A8 호환). 결과가 달라서 첫 케이스와 합치지 않고 따로 둔다.
- 되돌려 볼 줄: `readConsentedAt` 의 검증 결과를 항상 참으로 바꾼다. 서명 대상에서 `paymentId` 를 뺀다.

**batch 3: `settlePayment`**

- `SettleStore.recordPurchase` 의 인자 타입에 `consentedAt?: string` 을 더하고 `settlePayment(store, record, consentedAt: string | null = null)` 로 넓힌다. 기록 호출 인자는 `{ amount, paymentId, ...(consentedAt ? { consentedAt } : {}) }` 이다. null 이면 키를 빼서 기존 단언(`payment.test.ts` 252행의 `{ amount: 1000, paymentId: "pay-1" }`)이 그대로 통과한다.
- 새 테스트 하나: 동의 시각을 주고 기록하면 저장소 기록 호출의 5번째 인자에 `consentedAt` 이 들어 있다. 시각을 안 주는 쪽은 위 기존 단언이 받는다. 같은 결제가 이미 있을 때 기록 호출이 없다는 쪽은 기존 「브라우저 확인 뒤 같은 결제 아이디로 웹훅이 들어오면...」 이 받는다.
- 되돌려 볼 줄: 조건 스프레드를 `{ consentedAt }` 로 고정한다.

**batch 4: 읽는 쪽 두 곳**

- `confirm.ts`: `verifyPayment` 통과 뒤에 `const consentedAt = await readConsentedAt(config.apiSecret, fetched.payment)` 를 읽고 `settlePayment(store, verified.record, consentedAt)` 로 넘긴다. 확인 거절 분기보다 뒤에 둔다(A4).
- `webhookOutcome.ts`: Paid 분기에서 같은 두 줄을 쓴다. 취소 분기는 건드리지 않는다. 머리 주석의 흐름 설명에 증거 읽기를 한 줄 더한다.
- `paymentConfirm.test.ts`: `fakeStore().recordPurchase` 가 `consentedAt: payment?.consentedAt ?? null` 을 행에 담도록 고친다. 새 테스트 셋은 아래와 같다.
  - 서명된 증거가 실린 결제를 확인하면 행에 그 시각이 남는다.
  - 증거 없는 결제는 기록되고 `consentedAt` 이 null 이다.
  - 서명이 변조된 증거가 실린 결제도 거절되지 않고 기록되며 null 이다.
- `paymentWebhookOutcome.test.ts`(실제 `d1Store(sqliteD1())` 사용. 기존 취소 테스트가 같은 방식이다). 새 테스트 셋은 아래와 같다. 각 테스트 위에 왜 있는지 주석을 단다.
  - 증거 없는 결제의 웹훅만으로 기록하면 행이 생기고 `consentedAt` 도 `refundedAt` 도 null 이라 열람 조건 그대로다(V3 앞 문장).
  - 브라우저 확인으로 시각이 든 행이 먼저 있고(`recordPurchase` 에 `{ amount paymentId consentedAt }` 를 넣어 심음) 증거 없는 같은 결제의 웹훅이 오면 시각이 그대로다(V3 뒷 문장).
  - 서명된 증거가 실린 결제의 웹훅이 행을 만들면 그 시각이 남는다(판정 요약 1의 새 동작).
- 되돌려 볼 줄: `confirm.ts` 의 `readConsentedAt` 호출을 `null` 로 바꾼다. `webhookOutcome.ts` 도 같게 바꾼다.

**batch 5: 어댑터**

- `purchase.ts`: `recordPurchase` 래퍼의 인자 타입을 넓힌다. `PaymentAdapter.prepare` 입력에 `consentedAt?: string`(없으면 증거 없는 결제창 값)을 더한다. `confirm` 입력에도 `consentedAt?: string`(개발용만 쓴다고 주석)을 더한다. `devAdapter.confirm` 은 `recordPurchase(productId, targetId, null, false, consentedAt ? { consentedAt } : undefined)` 로 부른다. `portoneAdapter.prepare` 는 `paymentId` 를 상수로 빼고 `customData` 를 `consentedAt ? await encodeConsentCustomData(config.apiSecret, {...}) : encodeCustomData(productId, targetId)` 로 만든다. `blockedAdapter` 는 그대로다.
- `purchase.test.ts`: 파일 위쪽 `../db` 대체에 `recordPurchase` 스파이를 더한다(`db` hoisted 객체에 호출 기록을 둔다). 기존 `prepare` 테스트(`consentedAt` 없는 입력)는 그대로 통과해야 한다. 새 테스트 셋은 아래와 같다.
  - 포트원 `prepare` 에 `consentedAt` 을 주면 결제창 값의 `customData` 를 `readConsentedAt` 이 같은 시각으로 읽는다(결제창 값의 `paymentId` 를 결제 아이디로 쓴다).
  - 개발용 `confirm` 에 `consentedAt` 을 주면 `recordPurchase` 5번째 인자가 `{ consentedAt }` 다.
  - 안 주면 5번째 인자가 없다(기존 호출 모양 유지).
- 되돌려 볼 줄: `portoneAdapter.prepare` 의 서명 분기를 항상 `encodeCustomData` 로 바꾼다. `devAdapter.confirm` 의 `consentedAt` 전달 줄을 지운다.

**batch 6: `unlockCore` 추출(동작 그대로)**

- `unlock.ts`: `UnlockDeps` 는 `now(): Date` · `targetExists(productId targetId): Promise<boolean>` · `isUnlocked(productId targetId): Promise<boolean>` · `adapter(): PaymentAdapter` 로 둔다. `unlockCore(deps { product targetId consent })` 를 낸다. 결과는 `{ ok: true; checkout?: PaymentCheckout }` 또는 `{ ok: false; error: "badProduct" | "needConsent" | "payUnavailable" | "payFailed" }` 다. 순서는 지금 `unlockReport` 와 같다. `!product || !targetId` 면 badProduct. `!consent` 면 needConsent. 대상이 없으면 badProduct. 이미 열렸으면 `{ ok: true }`. `prepare` 가 실패하면 payUnavailable. window 면 `{ ok: true, checkout }`. `confirm` 이 실패하면 payFailed. 그 밖에는 `{ ok: true }`. 이 batch 에서는 시각을 아직 잡지 않는다. `PaymentAdapter` 와 `PaymentCheckout` 은 `import type` 으로만 가져와 테스트가 `lib/db` 를 끌어오지 않게 한다.
- `actions.ts`: `unlockReport` 는 `readLocale` 과 `findProduct` 로 상품을 찾고 `unlockCore` 를 부른다. `deps` 는 `now: () => new Date()` · `targetExists: (p, t) => targetExists({ getReading, getMatch }, p, t)` · `isUnlocked` · `adapter: paymentAdapter` 이고 입력은 `{ product, targetId, consent: formData.get("consent") === "on" }` 다. 결과가 `ok: false` 면 `getMessages(locale).ui.errors[result.error]` 를 `error` 로 낸다. `checkout` 이 있으면 `{ checkout }` 을 내고 아니면 `revalidatePath("/")` 뒤에 `{}` 를 낸다. 머리 주석은 한 줄로 `unlockCore` 를 가리키게 고친다. 쓰지 않게 된 import 는 지운다.
- `unlock.test.ts`: 실제 `d1Store(sqliteD1())` 와 `confirm.ts` 의 `targetExists` 를 쓰고 어댑터만 대체한다. 새 테스트 셋은 아래와 같다.
  - 확인 칸을 체크하지 않으면 없는 대상이어도 `needConsent` 이고 `targetExists` 가 불리지 않는다(순서).
  - 체크했는데 없는 대상이면 `badProduct` 다.
  - 이미 열려 있으면 `prepare` 를 부르지 않고 `{ ok: true }` 다.
- 되돌려 볼 줄: `unlockCore` 의 확인 칸 검사와 대상 확인의 순서를 바꾼다.

**batch 7: 서버 시각**

- `unlock.ts`: 확인 칸 검사를 통과한 직후 `const consentedAt = deps.now().toISOString()` 을 한 번 읽는다. `adapter.prepare` 와 `adapter.confirm` 에 그 값을 넘긴다. `Date` 는 이 한 줄에서만 읽는다.
- `unlock.test.ts`: 고정 시계(`() => new Date("2026-10-10T03:04:05.000Z")`)를 주입한다. 대체 협력자는 시계와 어댑터 둘이다. 새 테스트 셋은 아래와 같다.
  - 즉시 열림 어댑터로 확인 칸을 체크하고 열면 `findPurchase().consentedAt` 이 `"2026-10-10T03:04:05.000Z"` 다(V2 앞 문장). 이 어댑터는 실제 SQL 저장소에 `recordPurchase` 로 쓰는 시험용이며 `devAdapter.confirm` 을 흉내 낸다.
  - 확인 칸을 체크하지 않으면 `needConsent` 이고 어댑터의 `prepare` 와 `confirm` 이 불리지 않으며 `findPurchase` 가 null 이다(V2 뒷 문장). 바로 위 테스트가 양성 대조다.
  - 결제창 방식이면 `confirm` 은 불리지 않고 `checkout` 을 돌려준다. `prepare` 가 받은 `consentedAt` 이 시계 값이다.
- 되돌려 볼 줄: `consentedAt` 을 `prepare` 에만 넘기고 `confirm` 에서는 뺀다. 시계 읽기를 확인 칸 검사보다 앞으로 옮긴다.

## 4. 검증 매핑

모든 V 는 `corepack pnpm test`(vitest 단위 테스트)가 받는다. 이 프로젝트의 저장소 계약 테스트는 실제 SQL(`sqliteD1`)과 실제 파일(`fileStore`)로 돌지만 TASK-7 문서처럼 `unit` 으로 적는다. 화면이 없어 `widget` 은 없고 사람이 눈으로 볼 V 도 없다. 마지막 열의 style-exempt 표시는 task V 원문을 그대로 옮겼다는 뜻이다(원문에 쉼표가 있다).

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | unit | `db.test.ts`: `sqliteD1()` 가 0001~0004 를 이름순으로 모두 적용한 DB 에서 `select name from pragma_table_info('purchases') where name = ?`(`consented_at`)가 한 행을 낸다. `describe.each`(파일·D1)에서 동의 시각을 넣어 기록하면 `findPurchase().consentedAt` 이 같은 값이고 넣지 않으면 null 이다. 키가 없는 옛 `store.json` 은 null 이다 | 이관 0004 를 적용한 `sqliteD1` 시험 도구 DB 에서 `pragma table_info(purchases)` 에 `consented_at` 이 있고, 0001~0004 를 처음부터 순서대로 적용해도 오류가 없다. 파일 저장소는 같은 열을 `consentedAt` 으로 돌려준다. <!-- style-exempt: task V1 원문 인용 --> |
| V2 | 7 | unit | `unlock.test.ts`: 고정 시계를 주입하고 즉시 열림 어댑터(실제 SQL 저장소에 기록)로 확인 칸을 체크해 열면 행의 `consentedAt` 이 시계 값이다. 체크하지 않으면 `needConsent` 이고 어댑터 `prepare`·`confirm` 호출이 0이며 `findPurchase` 가 null 이다. 결제창 방식이면 `prepare` 가 시계 값을 `consentedAt` 으로 받는다 | `unlockReport` 경로 단위 테스트에서 확인 칸을 체크하고 결제를 기록하면 `consentedAt` 이 서버 시각(주입한 시계)으로 채워지고, 체크하지 않으면 `needConsent` 로 거절되며 구매 행이 생기지 않는다. <!-- style-exempt: task V2 원문 인용 --> |
| V2 | 6 | unit | `unlock.test.ts`: 확인 칸 검사가 대상 확인보다 먼저다(없는 대상 + 체크 안 함이면 `needConsent` 이고 `targetExists` 호출이 0). 지금 `unlockReport` 의 판정 순서를 옮긴 결과가 같음을 고정한다 | `unlockReport` 경로 단위 테스트에서 확인 칸을 체크하고 결제를 기록하면 `consentedAt` 이 서버 시각(주입한 시계)으로 채워지고, 체크하지 않으면 `needConsent` 로 거절되며 구매 행이 생기지 않는다. <!-- style-exempt: task V2 원문 인용 --> |
| V2 | 5 | unit | `purchase.test.ts`: 개발용 `confirm` 이 받은 `consentedAt` 을 `recordPurchase` 5번째 인자로 넘긴다. 포트원 `prepare` 가 낸 `customData` 를 `readConsentedAt` 이 입력한 시각으로 읽는다(결제창 값의 시각이 결제로 가는 길) | `unlockReport` 경로 단위 테스트에서 확인 칸을 체크하고 결제를 기록하면 `consentedAt` 이 서버 시각(주입한 시계)으로 채워지고, 체크하지 않으면 `needConsent` 로 거절되며 구매 행이 생기지 않는다. <!-- style-exempt: task V2 원문 인용 --> |
| V3 | 4 | unit | `paymentWebhookOutcome.test.ts`(실제 `d1Store(sqliteD1())`): 증거 없는 결제의 웹훅만으로 기록하면 행이 있고 `consentedAt` 과 `refundedAt` 이 null 이다. 열람 조건은 `purchase.test.ts` 의 기존 `isUnlocked` 케이스가 `consentedAt: null` 행으로 계속 받는다. 시각이 든 행이 먼저 있고 증거 없는 같은 결제의 웹훅이 오면 시각이 그대로다 | 웹훅만으로 기록된 구매(브라우저 확인 없음)는 `consentedAt` 이 null 이고 열람은 그대로 된다. 같은 결제가 브라우저 확인으로 먼저 기록돼 있으면 웹훅이 `consentedAt` 을 지우지 않는다. |
| V3 | 1 | unit | `db.test.ts` 저장소 계약(파일·D1): 동의 시각이 든 결제 행에 같은 결제를 시각 없이 다시 기록해도 처음 시각이 남는다 | 웹훅만으로 기록된 구매(브라우저 확인 없음)는 `consentedAt` 이 null 이고 열람은 그대로 된다. 같은 결제가 브라우저 확인으로 먼저 기록돼 있으면 웹훅이 `consentedAt` 을 지우지 않는다. |

회귀로 지킬 것(이 task 가 의도적으로 바꾸지 않는 기존 테스트)

- 파일·D1 저장소 계약: `db.test.ts` 의 기존 describe 전부(결제 기록 upsert 계약과 환불 시각 계약).
- 같은 결제 아이디의 중복 기록 방지: `payment.test.ts` 의 「결제 기록 멱등」 전체와 `paymentWebhookOutcome.test.ts` 의 「같은 웹훅이 다시 와도...」 류.
- 기존 행의 열람: `purchase.test.ts` 의 `isUnlocked`·`findUnlockedPurchase` 케이스(헬퍼가 `consentedAt: null` 을 가진다).
- 결제 확인 요청 걸러내기: `paymentConfirm.test.ts` 의 기존 케이스 전부.
- 소스 스캔: `unlockGate.test.ts`(`apps/web/app` 에 `findPurchase` 0건. `actions.ts` 에서 `isUnlocked` 를 찾음).

이번 task 로 의도적으로 바뀌는 기존 테스트 기대

| 파일 | 테스트 | 지금 기대 | 바뀐 기대 | batch |
|---|---|---|---|---|
| `db.test.ts` | 금액·결제 아이디·환불 시각이 없는 옛 구매 기록은 세 값이 비어 있고... | 세 값이 null | 동의 시각까지 네 값이 null(제목과 단언 한 줄) | 1 |
| `purchase.test.ts`·`receipt.test.ts`·`paymentConfirm.test.ts` | 헬퍼 `purchase()` | `Purchase` 리터럴에 `consentedAt` 없음 | `consentedAt: null` 한 줄(필수 필드를 더해 타입 검사가 요구) | 1 |
| `paymentConfirm.test.ts` | 가짜 저장소의 `recordPurchase` | 행에 `consentedAt` 을 담지 않음 | `payment?.consentedAt ?? null` 을 행에 담음 | 4 |
| `purchase.test.ts` | `../db` 대체 | `store()` 가 `findPurchase` 만 가짐 | `recordPurchase` 스파이를 더함 | 5 |

## 5. 리스크·트레이드오프

- 리스크: 운영 D1 에 0004 를 먼저 적용하지 않고 코드를 배포하면 구매 기록 `insert` 가 모두 실패한다. 결제는 됐는데 리포트가 안 열리는 가장 나쁜 모양이다.
  - 대응: 이관의 `alter table ... add column` 은 열을 더하기만 한다. 그래서 옛 코드도 새 스키마에서 돈다(`select *` 에 열이 하나 더 나올 뿐이다). 이관 다음에 배포하는 순서를 지키면 안전하다. 순서는 미결 사안 3행으로 TASK-6 에 넘기고 PR 본문에도 적는다. 이 task 는 운영 이관을 실행하지 않는다(non-goal).
- 리스크: 포트원이 `customData` 의 새 키를 보관하지 않거나 길이를 자르면 증거가 null 로 남는다.
  - 대응: 증거를 못 읽는 것은 결제를 막지 않는다(A4와 batch 4 테스트). 값은 기존 `p`·`t` 에 키 두 개와 시각·서명 64자를 더한 약 200자다. 실제 왕복은 TASK-6 테스트 키 결제로 확인한다(미결 사안 2행).
- 리스크: 사용자가 `customData` 의 증거를 지우고 결제하면 그 구매의 `consented_at` 이 null 이다. 서버가 확인 칸을 받았다는 사실을 서버 쪽에 따로 남기지 않기 때문이다.
  - 대응: 서명은 위조(없는 시각 만들기와 다른 결제에서 옮기기)를 막는다. 누락을 막으려면 서버 쪽 원장(새 표나 로그 보관)이 있어야 한다. task 가 열 하나만 허용하므로 이번 범위가 아니다. 필요하면 후속으로 정한다.
- 리스크: `PORTONE_API_SECRET` 을 교체하면 교체 전에 열린 결제창의 증거가 검증에 실패한다.
  - 대응: 결제는 정상 기록되고 그 건의 `consented_at` 만 null 이다. 교체는 드물고 결제창이 열려 있는 짧은 구간에만 영향이 있다.
- 리스크: `unlockReport` 를 뽑는 과정에서 판정 순서가 바뀌면 `needConsent` 우회나 없는 대상의 결제창이 생긴다.
  - 대응: batch 6 이 순서를 고정하는 테스트와 함께 동작 그대로 옮긴다. 시각을 더하는 batch 7 은 따로 낸다. `unlockGate.test.ts` 소스 스캔도 통과해야 한다.
- 리스크: `Purchase` 에 필수 필드를 더해 타입 검사가 시험 헬퍼에서 깨진다.
  - 대응: batch 1 에 헬퍼 세 곳을 함께 둔다(판정 요약 4). `Purchase` 를 직접 만드는 비테스트 코드는 `d1.ts` 와 `file.ts` 둘뿐이다.
- 트레이드오프: 웹훅도 증거를 읽게 해서 task 문구(웹훅만이면 null)보다 채워지는 범위가 넓다(판정 요약 1). 대신 웹훅이 브라우저 확인보다 먼저 와도 시각이 사라지지 않는다. 클라이언트 코드와 모바일 복귀 주소도 건드리지 않는다.
- fan-in (graphify): 이 worktree 에는 `graphify-out/graph.json` 이 없다. 메인 체크아웃의 `.planning/graphify-out/graph.json` 을 `--graph` 로 지정해 `graphify explain "recordPurchase"` 를 돌렸더니 contains 엣지 하나(Degree 1)뿐이었다. 대조군으로 `actions.ts` 와 결과 페이지가 부른다고 읽어서 아는 `isUnlocked` 도 contains 하나뿐이었다. 이 그래프는 호출 엣지가 없고(`recordPurchase` 줄 번호 L21 도 현재 L46 과 달라 낡았다) `Purchase` 는 같은 이름이 4개 노드에 걸려 모호하다는 오류가 났다. caller 0 은 근거가 못 되므로 단일 파일과 디렉토리 Grep 으로 호출자를 직접 셌다.
  - `Purchase`(공용 type): 직접 만드는 곳이 비테스트 2곳(`d1.ts`·`file.ts`)과 시험 헬퍼 3곳이다. 읽기만 하는 곳은 `receipt.ts`·`purchase.ts`(재export)·결과 페이지·궁합 페이지라 영향이 없다.
  - `Store.recordPurchase`(인자 넓힘): 비테스트 호출자가 `purchase.ts` 래퍼 1곳(개발용 어댑터가 이 래퍼를 부른다)과 `settle.ts` 1곳이다. 구현은 `d1.ts` 와 `file.ts` 둘이다. 가짜 저장소로 같은 시그니처를 따르는 시험 파일이 넷(`payment.test.ts`·`paymentConfirm.test.ts`·`paymentWebhookOutcome.test.ts`·`paymentWebhookBody.test.ts`)이다. 선택 필드 추가라 가짜 저장소는 고치지 않아도 컴파일된다. 행에 담아야 하는 `paymentConfirm.test.ts` 하나만 고친다.
  - `settlePayment`(3번째 인자 추가): 호출자가 `confirm.ts` 와 `webhookOutcome.ts` 2곳, 테스트는 `payment.test.ts` 다. 기본값이 있어 호환된다.
  - `PaymentAdapter.prepare/confirm`(선택 입력 추가): `prepare` 호출자는 `actions.ts` 1곳이다(batch 6 이후 `unlock.ts`). `confirm` 호출자는 `actions.ts` 2곳과 복귀 라우트 1곳이다. 구현은 개발용·차단·포트원 3개다. 선택 입력이라 복귀 라우트와 `confirmPayment` 서버 액션은 고치지 않는다.
  - 모두 5 이하라 batch 분할이나 호환 전략은 따로 필요 없다. 호환은 선택 필드와 기본값으로 둔다.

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
| 1 | V1 충족 · unit apps/web/lib/__tests__/db.test.ts (D1 이관 pragma 열 확인 1건, 파일·D1 describe.each 4건씩, 옛 store.json null 단언 1줄)<br>V3 저장소 계약 쪽(batch 1 몫) 충족 · unit apps/web/lib/__tests__/db.test.ts (시각이 든 결제를 시각 없이 다시 기록해도 처음 시각 유지). 웹훅 시나리오는 batch 4 몫이라 이번 주장 없음<br>래퍼 `gate_verify.sh --base origin/feat/payment-launch-task-7` 마지막 줄 `GATE_VERIFY_RESULT=green checks=5 sha=8734daf` | caller 수 판정 불가: `graphify explain "recordPurchase"` 와 대조군 `isUnlocked` 가 모두 contains 엣지 하나(Degree 1)뿐이라 호출 엣지가 없는 그래프다. 직접 센 값은 `recordPurchase` 비테스트 호출자 2곳(`purchase.ts` 래퍼 1·`settle.ts` 1), 구현 2곳(`d1.ts`·`file.ts`)이다. `Purchase` 를 직접 만드는 비테스트 코드는 `d1.ts`·`file.ts` 둘이고 시험 헬퍼 셋은 이 batch 에서 고쳤다. 5번째 인자는 선택 필드 추가라 호출자는 고치지 않아도 컴파일되고 typecheck 가 통과했다 | 판별자 `grep -c "payment?.consentedAt" apps/web/lib/db/file.ts` 1 -> 0 (`consentedAt: null` 로 바꿈): db.test.ts 3건 빨강, 모두 파일 저장소이며 `expected null to be '2026-10-10T03:04:05.000Z'`. 판별자 `grep -c "consented_at = excluded" apps/web/lib/db/d1.ts` 1 -> 0 (upsert 문에서 줄 삭제): D1 저장소의 무료 기간 위 결제 1건 빨강, `expected '2026-09-01T00:00:00.000Z' to be '2026-10-10T03:04:05.000Z'`. 추가로 0004 의 열 이름을 `consented_on` 으로 바꾸면 15건 빨강이고 D1 이관 pragma 테스트도 `expected undefined to be 'consented_at'` 로 빨개졌다. 세 번 모두 Edit 로 복구했고 판별자는 각 1 로 돌아왔으며 `git diff --stat` 는 의도한 변경 파일만 남았다 | - 테스트: apps/web/lib/__tests__/db.test.ts ← V1·V3 — 케이스 10개(새 9·고친 기존 1) / 경계값 0·단위 변환 0·판정 순서 4·null 빈값 3·화면 동작 0. 합계 7이 10과 다르다. 나머지 3개는 결함 종류 다섯에 안 든다: 이관 열 확인 1(V1 원문이 요구)과 값을 넣어 기록하면 같은 시각이 나오는 2(파일·D1 각 1. V1 원문 관측이자 값 없음 케이스의 양성 대조)<br>- 테스트: apps/web/lib/__tests__/receipt.test.ts ← V1 기반(헬퍼만 고침) — 케이스 0개(헬퍼 `purchase()` 리터럴에 `consentedAt: null` 한 줄. 필수 필드를 더해 타입 검사가 요구) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0<br>- 테스트 이름: 제목 10개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 10개 = 케이스 10개, 삭제·합침·나눔 없음. 다만 값을 넣어 기록하는 케이스 2개는 revert-to-red 에서 처음 시각 유지·무료 기간 승격 케이스와 같은 변이로 함께 빨개져 변이 중복이다. 그래도 V1 원문(`consentedAt` 으로 돌려준다)의 직접 관측이고 `null 이다` 부정 단언의 양성 대조라 남겼다<br>- 주석 문체: 직역·의인화·자리 0건<br>리뷰 후속: 구매 기록의 동의 시각 `describe.each` 에 「동의 시각이 든 무료 기간 기록 위에 동의 시각 없는 결제를 기록하면 무료 기간의 시각을 이어받지 않고 비어 있다」를 파일·D1 양쪽에 더했다(판정 요약 6의 증거 없는 결제 쪽). 케이스 10개가 12개가 되고 결함 종류는 null 빈값 +2다(시각이 없을 때 무료 기간 값으로 채우는 폴백을 막는다). 무료 기간 행의 시각은 기존 승격 테스트와 같이 `recordPurchase(..., null, false, { consentedAt })` 로 심었다. 5번째 인자가 결제 아이디 없이도 시각을 받아 저장소 공개 API 로 충분했다<br>리뷰 후속 revert-to-red: 판별자 `grep -c "consented_at = excluded.consented_at" apps/web/lib/db/d1.ts` 1 -> 0 (`coalesce(excluded.consented_at, purchases.consented_at)` 로 바꿈): 새 D1 케이스 1건만 빨강, `expected '2026-09-01T00:00:00.000Z' to be null`. 판별자 `grep -c "payment?.consentedAt ?? null" apps/web/lib/db/file.ts` 1 -> 0 (`payment?.consentedAt ?? existing?.consentedAt ?? null` 로 바꿈): 새 파일 케이스 1건만 빨강, 같은 메시지. 두 변이 모두 기존 「다른 동의 시각이 든 결제를 기록하면 결제 쪽 시각으로 바뀐다」 케이스는 초록이라 새 케이스가 따로 막는다. 두 번 모두 Edit 로 복구했고 판별자는 각 1 로 돌아왔다. 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=fa787ab tree=9172625f3f029b51ed0c576724162ccc9b6d9bac tests=unset` |
| 2 | 이 batch 에 직접 매핑된 V 없음(「4. 검증 매핑」 표에 batch 2 행이 없다). V1 미매핑(batch 1 에서 충족). V2 미매핑(batch 5·6·7 몫). V3 미매핑(batch 4 몫). 이번에 만든 모듈은 V2 의 결제창 값 왕복과 V3 의 웹훅 증거 읽기가 쓰므로 `apps/web/lib/__tests__/paymentConsent.test.ts` 가 그 기반(서명 왕복·변조·증거 없음)을 unit 으로 고정했다. 만족 주장은 하지 않는다<br>래퍼 `gate_verify.sh --base origin/feat/payment-launch-task-7` 마지막 줄 `GATE_VERIFY_RESULT=green checks=5 sha=2f69972` | skip: 신규 export 3개(`encodeConsentCustomData`·`readConsentedAt`·`ConsentEvidence`)만 더했고 기존 공용 심볼의 시그니처·이름·멤버는 바꾸지 않았다(4a 해당 없음). 기존 export 인 `decodeCustomData`·`PortonePayment`(`verify.ts`)는 읽기만 하고 고치지 않았다 | 판별자 `grep -c "return valid ? c : null" apps/web/lib/payment/consent.ts` 1 -> 0 (검증 결과가 거짓이어도 시각을 돌려줌): 14건 중 5건 빨강(시각 변조·옮기기 3·다른 키), 예 `expected '2026-10-10T03:04:06.000Z' to be null`. 판별자 `grep -c "CONTEXT, paymentId" ...` 1 -> 0 (서명 대상에서 결제 아이디 제외): 옮기기 중 결제 아이디 1건만 빨강. 같은 방식으로 상품 제외는 상품 옮기기 1건만, 대상 제외는 대상 옮기기 1건만, 시각 제외는 시각 변조 1건만 빨강(판별자 `grep -c "paymentId, productId, targetId, consentedAt\])" ...` 1 -> 0 에서 확인). 판별자 `grep -c "catch" ...` 1 -> 0 (try/catch 제거): 빈 비밀 1건만 빨강, `DataError: Zero-length key is not supported` 로 던짐. 읽기에서 비밀을 `"api-secret"` 상수로 바꾸면 다른 키·빈 비밀 2건 빨강. 일곱 번 모두 Edit 로 복구했고 판별자는 각 1 로 돌아왔으며 `git diff --stat` 는 신규 두 파일 외 변경이 없다 | - 테스트: apps/web/lib/__tests__/paymentConsent.test.ts ← V2·V3 기반(직접 매핑 V 없음) — 케이스 14개(새 14) / 경계값 4·단위 변환 0·판정 순서 0·null 빈값 7·화면 동작 0. 합계 11이 14와 다르다. 나머지 3개는 결함 종류 다섯에 안 든다: 정상 증거 읽기 1(null 단언들의 양성 대조), 다른 키 1(서명 키 결합), 기존 `decodeCustomData` 호환 1(A8. 모르는 키 때문에 결제 확인이 거절되지 않음)<br>- 테스트 이름: 제목 14개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 14개 = 케이스 14개, 삭제·합침·나눔 없음. 서명 대상 변조 4개(시각·결제 아이디·상품·대상)는 같은 방향이지만 서명 대상에서 그 필드만 빼는 변이를 각각 하나씩만 물어 서로 대신할 수 없어 남겼다. 다른 키 케이스는 비밀을 무시하는 변이에서 빈 비밀 케이스와 함께 빨개져 변이가 겹치지만 빈 비밀 케이스의 목적은 던지지 않는 계약이고 이쪽은 서명 키 결합이라 둘 다 남겼다. 합계가 11 이라 3개는 위에서 밝힌 대로 다섯 종류 밖이다<br>- 주석 문체: 직역·의인화·자리 0건<br>리뷰 후속: `consent.ts` 의 `JSON.parse(raw)` 재파싱과 c·s 형식 가드를 `try` 안으로 옮겨 「어떤 입력에도 던지지 않는다」를 한 곳에서 지키게 했다(동작 그대로. 주석 한 줄만 고침). 그 뒤에 「읽을 수 없는 입력」 `it.each` 6행 중 4행(customData 가 null · 서명 없음 · 서명이 16진수가 아님 · 결제 아이디 없음)을 지웠고 증거 없음 · JSON 이 아님 두 행을 남겼다. 케이스 14개가 10개가 되고 결함 종류는 null 빈값 7이 3으로 줄어 합계 7이다(나머지 3개는 위와 같은 다섯 종류 밖). 주석 문체: 직역·의인화·자리 0건<br>리뷰 후속 revert-to-red: 가드를 하나씩 지운 변이 여섯 개(`!custom`·`typeof raw`·`typeof payment.id`·`typeof c`·`typeof s`·`SIGNATURE_PATTERN.test`)와 가드 줄째 지운 변이(try 앞 줄·c·s 줄·둘 다)는 14건 모두 초록이다. `try` 가 받아 주면 어느 입력도 던지지 않아서다. 가드와 catch 를 함께 걷어야 갈린다. (a) catch 를 던지기로 바꾸고 c·s 가드 줄 제거: 증거 없음·서명 없음·빈 비밀 3건 빨강. (b) catch 를 던지기로 바꾸고 `!custom` 만 제거: JSON 이 아님·빈 비밀 2건 빨강이고 customData 가 null 은 초록(`typeof raw` 가 먼저 막는다). (c) 가드를 전부 지우고 catch 도 던지기로: 증거 없음·customData 가 null·JSON 이 아님·서명 없음·빈 비밀 5건 빨강이고 서명이 16진수가 아님·결제 아이디 없음은 어느 변이에서도 초록이다(16진수가 아닌 글자는 0 바이트로 풀려 서명이 안 맞고 빈 결제 아이디도 서명이 안 맞아 둘 다 null). 그래서 이 둘은 지웠다. customData 가 null 은 (b) 에서 초록이고 (c) 에서만 JSON 이 아님과 같이 빨개져 부분집합이라 지웠다. 서명 없음은 (a)·(c) 에서 증거 없음과 항상 같이 빨개져 지웠다. 남긴 둘은 (a) 에서 증거 없음만, (b) 에서 JSON 이 아님만 빨개져 서로 다른 변이를 문다. 서명 검증 결과를 무시하는 변이는 시각 변조·옮기기 3·다른 키 5건 빨강이고 `it.each` 행은 초록이다(앞 기록과 같음). catch 만 던지기로 바꾸면 빈 비밀 1건만 빨강이다. 모든 변이를 Edit 로 복구했고 `git status` 는 `consent.ts`·테스트 파일의 의도한 변경뿐이다. 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=fa787ab tree=9172625f3f029b51ed0c576724162ccc9b6d9bac tests=unset` |
| 3 | 이 batch 에 직접 매핑된 V 없음(「4. 검증 매핑」 표에 batch 3 행이 없다). V1 미매핑(batch 1 에서 충족). V2 미매핑(batch 5·6·7 몫). V3 미매핑(batch 4 몫). 이번에 넓힌 `settlePayment` 는 batch 4 의 브라우저 확인·웹훅이 읽은 시각을 저장소 기록 호출까지 나르는 길이라, `apps/web/lib/__tests__/payment.test.ts` 가 그 길(시각이 있으면 5번째 인자에 실리고 없으면 키가 빠짐)을 unit 으로 고정했다. 만족 주장은 하지 않는다<br>래퍼 `gate_verify.sh --base origin/feat/payment-launch-task-7` 마지막 줄 `GATE_VERIFY_RESULT=green checks=5 sha=e5a0e1d tree=89581f27990804e0fc3b481c7b0fd6a7b76a93c7 tests=unset` | caller 수 판정 불가: `graphify explain "settlePayment" --graph .planning/graphify-out/graph.json` 이 contains 엣지 하나(Degree 1. L26 은 현재 L40 과 달라 낡음)뿐이다. 대조군으로 호출되는 줄을 아는 `verifyPayment` 도 contains 하나뿐이라 호출 엣지가 없는 그래프다. 직접 센 값은 비테스트 호출자 2곳(`confirm.ts` 74행·`webhookOutcome.ts` 100행)이다. 3번째 인자는 기본값이 있는 선택 인자라 두 곳 모두 고치지 않아도 컴파일되고 typecheck 가 통과했다. `SettleStore.recordPurchase` 의 `payment` 인자는 선택 필드 하나를 더했고 `Store`(types.ts)의 같은 모양과 맞춰 구현 둘(`d1.ts`·`file.ts`)은 그대로다 | 판별자 `grep -c "consentedAt ? { consentedAt } : {}" apps/web/lib/payment/settle.ts` 1 -> 0 두 가지로 돌렸다. (가) 스프레드를 `consentedAt` 고정 키로 바꿈: 기존 「브라우저 확인 뒤 같은 결제 아이디로 웹훅이 들어오면...」 1건 빨강, 받은 인자에 `"consentedAt": null` 이 더 있다. 새 테스트는 이 변이에서 통과한다(키가 없어야 한다는 쪽은 기존 단언이 받는다). (나) 스프레드를 지워 시각을 아예 안 넘김: 새 테스트 1건 빨강, 기대한 `"consentedAt": "2026-10-10T03:04:05.000Z"` 가 받은 인자에 없다. 두 번 모두 Edit 로 복구했고 판별자는 1 로 돌아왔으며 `git diff --stat` 는 `settle.ts`·`payment.test.ts` 둘뿐이다 | - 테스트: apps/web/lib/__tests__/payment.test.ts ← V3 기반(직접 매핑 V 없음) — 케이스 1개(새 1) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0. 시각이 없을 때 키를 뺀다는 null 빈값 쪽 단언은 새 케이스가 아니라 기존 첫 멱등 테스트의 인자 단언이 받는다(고치지 않음)<br>- 테스트 이름: 제목 1개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 1개 = 케이스 1개, 삭제·합침·나눔 없음. 시각이 없는 쪽 케이스는 기존 단언이 이미 양성 대조이자 변이 (가) 를 물어 새로 만들면 변이가 겹쳐 두지 않았다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | V3 충족 · unit apps/web/lib/__tests__/paymentWebhookOutcome.test.ts (실제 `d1Store(sqliteD1())`. 증거 없는 결제의 웹훅만으로 기록하면 행이 있고 `consentedAt`·`refundedAt` 이 null 이다. 시각이 든 행이 먼저 있고 증거 없는 같은 결제의 웹훅이 와도 시각이 그대로다). 판정 요약 1 에 따라 V3 의 null 단언은 「증거 없는 결제의 웹훅」 시나리오로만 시험했다. 서명된 증거가 실린 결제의 웹훅은 시각이 채워지는 쪽이라 별도 테스트가 그 동작을 고정한다. 열람 조건은 `findUnlockedPurchase` 의 `!refundedAt` 을 행의 `refundedAt` null 로 대신 확인했다. `isUnlocked` 는 부르지 않았다(`purchase.test.ts` 기존 케이스 몫)<br>V1 미매핑(batch 1 에서 충족). V2 미매핑(batch 5·6·7 몫)<br>래퍼 `gate_verify.sh --base origin/feat/payment-launch-task-7` 마지막 줄 `GATE_VERIFY_RESULT=green checks=5 sha=f4205d0 tree=8c25ad26db1d13cb07a07746c959435fe8b34f4c tests=unset` | skip: 공용 심볼의 시그니처·이름·멤버를 바꾸지 않았다(4a 해당 없음). `confirmPortonePayment`·`processWebhook` 은 인자와 반환이 그대로이고 안에서 기존 export `readConsentedAt`(batch 2)과 `settlePayment`(batch 3 이 넓힌 3번째 인자)를 부르기만 한다. 이 두 호출이 batch 3 문서가 센 `settlePayment` 비테스트 호출자 2곳(`confirm.ts`·`webhookOutcome.ts`)의 해당 줄이다 | 판별자 `grep -c "readConsentedAt(config.apiSecret" apps/web/lib/payment/confirm.ts` 1 -> 0 (`const consentedAt = null;` 로 바꿈): paymentConfirm 1건 빨강(서명된 증거). `expected null to be '2026-10-10T03:04:05.000Z'`. 같은 판별자를 `webhookOutcome.ts` 에 걸어 1 -> 0: paymentWebhookOutcome 1건 빨강(서명된 증거). 같은 메시지. 두 변이 모두 증거 없음·변조·시각 보존 쪽 새 테스트는 초록이다(null 이 기대값이라 그렇다). 추가 변이로 증거를 못 읽으면 기록을 거절하게 했다(`confirm.ts` 에 `if (!consentedAt) return refused;`, `webhookOutcome.ts` 에 `if (!consentedAt) return 200;`): 8건 빨강이다. 새 테스트 3건(confirm 의 증거 없음·변조 둘과 webhook 의 증거 없음)과 기존 5건이다. 메시지는 `expected { ok: false, retryable: false } to deeply equal { ok: true }`. 웹훅은 `expected null to match object`. 시각이 든 행을 지키는 새 케이스는 위 세 변이 모두에서 초록이다. 이 batch 파일의 변이로는 그 케이스를 빨갛게 만들 수 없다. `settle.ts` 의 `already` 분기(batch 3 파일)와 `d1.ts` 의 `payment_id is null` 보호(batch 1 파일)가 두 겹으로 막기 때문이다. 증거를 읽는 순서(결제 확인 앞뒤)는 읽기가 던지지 않고 결과가 확인 판정에 쓰이지 않아 결과로 구분되지 않는다. 그래서 순서를 바꾸는 변이는 돌리지 않았다. 세 번 모두 Edit 로 복구했고 판별자는 각 1 로 돌아왔다. `git diff --stat` 는 batch 4 의 네 파일만 남았다 | - 테스트: apps/web/lib/__tests__/paymentConfirm.test.ts ← V3 기반(브라우저 확인 경로. 매핑 표 batch 4 행의 시나리오는 웹훅 쪽이다) — 케이스 3개(새 3. 가짜 저장소 `recordPurchase` 가 행에 `consentedAt` 을 담도록 한 줄 고침) / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 1·화면 동작 0. 합계 2가 3과 다르다. 나머지 1개는 서명된 증거가 실린 결제를 확인하면 그 시각이 남는 양성 대조라 다섯 종류에 안 든다(나머지 두 null 단언의 짝이다)<br>- 테스트: apps/web/lib/__tests__/paymentWebhookOutcome.test.ts ← V3 — 케이스 3개(새 3) / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 1·화면 동작 0. 합계 2가 3과 다르다. 나머지 1개는 서명된 증거가 실린 결제의 웹훅이 시각을 남기는 판정 요약 1 의 새 동작이다. 증거 없는 쪽 단언들의 양성 대조도 된다<br>- 테스트 이름: 제목 6개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 6개 = 케이스 6개, 삭제·합침·나눔 없음. 다만 웹훅의 「시각이 든 구매는 증거 없는 웹훅이 와도 그대로」는 batch 1 의 저장소 계약 테스트와 settle 의 `already` 기존 테스트가 단일 변이를 각자 잡는다. 그래서 이 batch 변이로는 빨개지지 않는다. 그래도 V3 뒤 문장을 웹훅 경로 끝에서 끝까지 관측하는 유일한 케이스이고 impl 문서 batch 4 상세가 요구해 남겼다. 증거 읽기 순서(결제 확인 앞뒤)를 호출 순서로 고정하는 케이스는 만들지 않았다. 순서를 바꿔도 결과가 같다. 판정 순서의 관측 가능한 쪽(증거 실패가 기록을 막지 않음)은 변조·증거 없음 케이스가 받는다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 5 | V2 중 batch 5 매핑 시나리오 충족 · unit apps/web/lib/__tests__/purchase.test.ts (개발용 `confirm` 이 받은 `consentedAt` 을 `recordPurchase` 5번째 인자로 넘기고, 포트원 `prepare` 가 낸 `customData` 를 `readConsentedAt` 이 입력한 시각으로 읽는다). 시각이 없으면 5번째 인자가 없는 쪽도 같은 파일이 받는다<br>V2 원문 전체(`unlockReport` 경로에서 확인 칸을 체크하면 서버 시각이 채워지고 체크하지 않으면 `needConsent`)는 미충족 · 미실행 — `unlock.test.ts` 는 batch 6·7 몫이라 이번 만족 주장 없음(not-yet). V1 미매핑(batch 1 에서 충족). V3 미매핑(batch 4 에서 충족)<br>래퍼 `gate_verify.sh --base origin/feat/payment-launch-task-7` 마지막 줄 `GATE_VERIFY_RESULT=green checks=5 sha=e247101 tree=43a20d2f7b1a28029c0c6289c28b13096623bd53 tests=unset` | caller 수 판정 불가: `graphify explain "recordPurchase"` 와 `"paymentAdapter"`(`PaymentAdapter` 인터페이스 노드에 걸림) 와 대조군 `isUnlocked` 가 모두 contains 엣지 하나(Degree 1)뿐이라 호출 엣지가 없는 그래프다. 직접 센 값은 래퍼 `recordPurchase`(purchase.ts export) 비테스트 호출자 1곳(`devAdapter.confirm` 126행), `PaymentAdapter.prepare` 호출자 1곳(`actions.ts` 137행), `confirm` 호출자 3곳(`actions.ts` 147·171행, 복귀 라우트 40행)이다. 모두 5 이하이고 래퍼 5번째 인자 타입과 `prepare`·`confirm` 입력에 선택 필드를 더했을 뿐이라 호출자는 고치지 않아도 컴파일되고 typecheck 가 통과했다. `blockedAdapter` 와 `confirmPortonePayment` 는 그대로다 | 판별자 `grep -c "customData: consentedAt" apps/web/lib/purchase.ts` 1 -> 0 (`customData: false` 로 바꿔 서명 분기를 항상 `encodeCustomData` 로 보냄): purchase.test.ts 1건 빨강(포트원 `prepare` 에 시각을 주는 쪽). `expected null to be '2026-10-10T03:04:05.000Z'`. 판별자 `grep -c "consentedAt ? { consentedAt } : undefined" apps/web/lib/purchase.ts` 1 -> 0 두 가지로 돌렸다. (가) 인자를 `undefined` 로 고정해 시각을 안 넘김: 개발용 `confirm` 에 시각을 주는 쪽 1건 빨강, 기대한 `{ consentedAt: "2026-10-10T03:04:05.000Z" }` 대신 `undefined` 가 기록됐다. (나) 인자를 `{ consentedAt }` 로 고정함: 시각 없는 쪽 1건 빨강, 받은 인자에 `"consentedAt": undefined` 를 가진 객체가 있다. 세 번 모두 Edit 로 복구했고 판별자는 각 1 로 돌아왔으며 `git diff --stat` 는 `purchase.ts`·`purchase.test.ts` 둘뿐이다 | - 테스트: apps/web/lib/__tests__/purchase.test.ts ← V2 중 batch 5 몫(`../db` 대체에 `recordPurchase` 스파이를 더함) — 케이스 3개(새 3) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0. 합계 1이 3과 다르다. 나머지 2개는 시각이 있을 때를 보는 양성 대조라 다섯 종류에 안 든다: 포트원 `prepare` 가 낸 값에서 같은 시각을 읽음 1(V2 원문의 「결제창 값의 시각이 결제로 가는 길」 관측), 개발용 `confirm` 이 시각을 기록 인자로 넘김 1(null 빈값 케이스의 짝)<br>- 테스트 이름: 제목 3개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 3개 = 케이스 3개, 삭제·합침·나눔 없음. 시각 없이 `prepare` 하면 서명이 없는 쪽은 새 케이스가 아니라 기존 「포트원 설정에서 구매 행이 없는 대상이면 금액과 대상이 담긴 결제창 정보를 준다」의 `customData` 단언이 받아 두지 않았다. 대체 협력자는 `../db` 저장소와 결제 설정 읽기 둘로 상한(3 미만) 안이다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 6 | V2 중 batch 6 매핑 시나리오 충족 · unit apps/web/lib/__tests__/unlock.test.ts (확인 칸 검사가 대상 확인보다 먼저다. 없는 대상에 확인 칸을 체크하지 않으면 `needConsent` 이고 대상 확인 호출이 0이다). V2 원문 전체(확인 칸을 체크하고 결제를 기록하면 `consentedAt` 이 서버 시각으로 채워진다)는 미충족 · 미실행 — 시각을 잡는 일은 batch 7 몫이라 이번 만족 주장 없음(not-yet). V1 미매핑(batch 1 에서 충족). V3 미매핑(batch 4 에서 충족)<br>래퍼 `gate_verify.sh --base origin/feat/payment-launch-task-7` 마지막 줄 `GATE_VERIFY_RESULT=green checks=5 sha=a80be37 tree=669e9e3d6f9aacd10c9e700597d9447b3f1ba9a4 tests=unset`. `unlockGate.test.ts` 소스 스캔 2건도 같은 래퍼 안에서 통과(`actions.ts` 에 `isUnlocked` 가 남고 `apps/web/app` 에 `findPurchase` 0건) | skip: 기존 공용 심볼의 시그니처·이름·멤버를 바꾸지 않았다(4a 해당 없음). `unlockReport`(서버 액션 export)는 인자와 반환 모양이 그대로이고 안에서 `unlockCore` 를 부르게만 바꿨다. 신규 export 는 `unlockCore`·`UnlockDeps`·`UnlockError`·`UnlockResult` 넷이고 호출자는 `actions.ts` 1곳이다(직접 셈). 이 worktree 그래프는 호출 엣지가 없어(batch 1 기록 참조) 조회하지 않았다 | 판별자 `grep -n "!consent" apps/web/lib/unlock.ts` 48행 -> 53행 (대상 확인 블록을 확인 칸 검사 앞으로 옮김): unlock.test.ts 1건 빨강(확인 칸 미체크 테스트), `expected { ok: false, error: 'badProduct' } to deeply equal { ok: false, error: 'needConsent' }`. 확인 칸을 체크한 쪽 테스트는 순서와 무관하게 같은 결과라 초록이다. 판별자 `grep -c "deps.isUnlocked" apps/web/lib/unlock.ts` 1 -> 0 (`if (false)` 로 바꿔 열림 확인을 건너뜀): 1건 빨강(이미 열려 있는 대상), `expected "spy" to not be called at all, but actually been called 1 times`. 두 번 모두 Edit 로 복구했고 판별자는 각 원래 값(48행, 1)으로 돌아왔으며 `git diff --stat` 는 `actions.ts` 하나와 신규 두 파일(`unlock.ts`·`unlock.test.ts`)만 남았다 | - 테스트: apps/web/lib/__tests__/unlock.test.ts ← V2 중 batch 6 몫(판정 순서) — 케이스 4개(새 4) / 경계값 0·단위 변환 0·판정 순서 3·null 빈값 0·화면 동작 0. 합계 3이 4와 다르다. 나머지 1개는 아직 열리지 않은 대상이 결제를 준비하고 확인한 뒤 열리는 양성 대조라 다섯 종류에 안 든다(이미 열린 대상의 「준비 호출 0」 단언의 짝이다)<br>- 테스트 이름: 제목 4개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 4개 = 케이스 4개, 삭제·합침·나눔 없음. 계획의 새 테스트 셋(확인 칸 먼저·없는 대상·이미 열림)에 양성 대조 하나를 더했다. 부정 단언 짝 규칙 때문이다. 확인 칸 미체크 테스트의 짝은 같은 없는 대상에 체크만 한 두 번째 테스트가 맡는다. 두 변이 가운데 순서 변이는 첫 테스트만, 열림 확인 제거 변이는 세 번째 테스트만 빨갛게 해서 서로 대신하지 않는다. 시험하지 않은 것: 상품이 없을 때 확인 칸보다 먼저 `badProduct` 를 내는 순서, 결제 준비 실패(`payUnavailable`)·결제창 방식(`checkout` 반환)·확인 실패(`payFailed`) 분기. 모두 동작 그대로 옮긴 줄이고 계획의 새 테스트 셋 밖이다. 결제창 방식은 batch 7 이 다룬다. 대체한 협력자는 어댑터와 시계 둘(이 batch 에서는 시계를 읽지 않음)로 상한 안이라 `모킹:` 줄은 없다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 7 | V2 충족 · unit apps/web/lib/__tests__/unlock.test.ts (고정 시계를 주입하고 확인을 실제 SQL 저장소에 기록하는 즉시 열림 어댑터로 확인 칸을 체크해 열면 `findPurchase().consentedAt` 이 시계 값 `2026-10-10T03:04:05.000Z` 다. 체크하지 않으면 `needConsent` 이고 시계 읽기 0·`prepare` 0·`confirm` 0이며 `findPurchase` 가 null 이다. 결제창 방식이면 `confirm` 호출 0이고 `prepare` 가 시계 값을 `consentedAt` 으로 받는다). V2 의 batch 5(어댑터)와 batch 6(판정 순서) 매핑 시나리오는 앞 batch 에서 충족했다. 이 batch 로 V2 원문 전체가 unit 으로 닿는다. 다만 `actions.ts` 의 `unlockReport` 자체(폼의 `consent` 읽기와 `now: () => new Date()` 연결)는 단위 테스트가 닿지 않는 서버 액션이라 소스 대조로만 확인했다<br>V1 미매핑(batch 1 에서 충족). V3 미매핑(batch 4 에서 충족)<br>래퍼 `gate_verify.sh --base origin/feat/payment-launch-task-7` 마지막 줄 `GATE_VERIFY_RESULT=green checks=5 sha=ed9ac80 tree=273dac4cd7f6b99352c938dc44235a244b24e4c7 tests=unset` | skip: 기존 공용 심볼의 시그니처·이름·멤버를 바꾸지 않았다(4a 해당 없음). `unlockCore` 의 인자·반환 모양과 `UnlockDeps` 가 그대로이고 본문에서 `PaymentAdapter.prepare/confirm` 의 선택 입력 `consentedAt`(batch 5 가 더함)을 채워 넘길 뿐이다. 호출자는 `actions.ts` 1곳이다(직접 셈). 이 worktree 그래프는 호출 엣지가 없어(batch 1 기록 참조) 조회하지 않았다 | 판별자 `grep -c "targetId, consentedAt }" apps/web/lib/unlock.ts` 1 -> 0 (`confirm` 호출에서 `consentedAt` 을 뺌): unlock.test.ts 1건 빨강(확인 칸을 체크하고 열면). 기대한 `"consentedAt": "2026-10-10T03:04:05.000Z"` 대신 받은 값이 `"consentedAt": null`. 판별자 `grep -n "deps.now()" apps/web/lib/unlock.ts` 52행 -> 48행 (시계 읽기를 확인 칸 검사 앞으로 옮김): 1건 빨강(확인 칸을 체크하지 않으면). `expected "spy" to not be called at all, but actually been called 1 times`. 결과값은 같아서 나머지 6건은 초록이다. 판별자 `grep -c "consentedAt," apps/web/lib/unlock.ts` 1 -> 0 (`prepare` 입력에서 `consentedAt` 을 뺌): 1건 빨강(결제창 방식). 받은 인자에 `consentedAt` 키가 없다. 세 번 모두 Edit 로 복구했고 판별자는 각각 1·52행·1 로 돌아왔다. `grep -c consentedAt apps/web/lib/unlock.ts` 는 3줄이고 복구 뒤 `git diff --stat` 는 `unlock.ts`·`unlock.test.ts` 둘뿐이었다 | - 테스트: apps/web/lib/__tests__/unlock.test.ts ← V2 — 케이스 3개(새 3. 기존 4개는 그대로 두고 `setup()` 의 대체 `confirm` 이 실제 저장소에 기록하도록 고치고 시계를 호출 기록 스파이로 바꿈) / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 2·화면 동작 0<br>- 테스트 이름: 제목 3개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 3개 = 케이스 3개, 삭제·합침·나눔 없음. 세 변이가 각각 다른 한 테스트만 빨갛게 해서 서로 대신하지 않는다. 확인 칸 미체크 테스트는 기존 첫 테스트(없는 대상)와 겹쳐 보이지만 존재하는 대상으로 시계 읽기·결제 준비·구매 행을 보고 시계를 앞당기는 변이는 이쪽만 잡는다. 결제창 방식 테스트는 `prepare` 가 받은 시각과 `confirm` 호출 0을 함께 본다. `confirm` 호출 0 단언은 `window` 분기를 빼는 변이에서 결과 단언이 먼저 깨질 것이라 따로 빨개지지 않는다고 본다(돌려 보지 않은 판단). 계획 문서가 요구한 단언이라 남겼다. 대체한 협력자는 어댑터와 시계 둘이라 상한 안이고 `모킹:` 줄은 없다<br>- 주석 문체: 직역·의인화·자리 0건<br>리뷰 후속: 오류 분기 셋의 특성화 테스트를 더했다(V2 판정 순서의 연장). 상품을 찾지 못한 요청과 대상 아이디가 빈 요청이 확인 칸을 비웠어도 확인 칸 오류가 아니라 상품 오류로 거절된다(`it.each` 2행. 같은 한 줄의 두 조건이라 한 묶음), 결제 준비 실패는 `payUnavailable`, 결제 확인 실패는 `payFailed` 다. 뒤의 둘은 원인과 안내 문구가 달라 묶지 않고 따로 뒀다. 케이스 7개가 11개가 된다(새 4, 제목 3개 대조·걸린 것 없음). 시나리오 4개 = 케이스 4개이고 결함 종류는 판정 순서 2(상품 검사가 확인 칸 검사보다 먼저)와 화면 동작 2(오류 키가 `actions.ts` 에서 안내 문구를 고르는 입력이라 가까운 종류로 셌다. 다섯 종류 경계에 걸친다)다. 결제 준비 실패 케이스에는 `confirm` 호출 0 단언을 두지 않았다. 분기를 지우면 결과 단언이 먼저 빨개져 따로 물지 못한다. 대체한 협력자는 어댑터와 시계 둘로 상한 안이다. 주석 문체: 직역·의인화·자리 0건<br>리뷰 후속 revert-to-red: 판별자 `grep -c "!product || !targetId" apps/web/lib/unlock.ts` 1 -> 0 두 가지로 돌렸다. (가) `!product ||` 제거: 상품을 찾지 못한 행만 빨강, `expected { ok: false, error: 'needConsent' } to deeply equal { ok: false, error: 'badProduct' }`. (나) `|| !targetId` 제거: 대상 아이디가 빈 행만 빨강, 같은 메시지. 판별자 `grep -n "!consent" apps/web/lib/unlock.ts` 48행 -> 44행 (확인 칸 검사를 상품 검사 앞으로 옮김): 두 행이 함께 빨강이다. 판별자 `grep -c 'error: "payUnavailable"' apps/web/lib/unlock.ts` 1 -> 0 (준비 실패 키를 `payFailed` 로 바꿈): 준비 실패 케이스만 빨강, `expected { ok: false, error: 'payFailed' } to deeply equal { ok: false, error: 'payUnavailable' }`. 판별자 `grep -c 'error: "payFailed"' apps/web/lib/unlock.ts` 1 -> 0 (확인 실패 키를 `payUnavailable` 로 바꿈): 확인 실패 케이스만 빨강. 두 분기 줄을 함께 지우면 두 케이스가 `expected { ok: true } to deeply equal ...` 로 빨갛다. 모든 변이를 Edit 로 복구했고 판별자는 각 원래 값(1·48행)으로 돌아왔으며 `git status` 에 `unlock.ts` 가 없다. 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=fa787ab tree=9172625f3f029b51ed0c576724162ccc9b6d9bac tests=unset` |

## N. Notes

- 착수 지점: a43bae0
- 순서: batch 1 -> 2 -> 3 -> 4 -> 5 는 이 순서로 한다(뒤 batch 가 앞 batch 의 export 를 쓴다). batch 6 은 독립이고 batch 7 은 5 와 6 이 끝나야 시작한다.
- TASK-6 체크리스트에 넘길 것: 이관 목록에 `0004_purchase_consent.sql` 추가. 코드 배포 전에 운영 D1 에 먼저 적용(사람 승인 뒤 `AGENTS.md` 배포 절 순서). 테스트 키로 결제한 뒤 D1 `consented_at` 이 채워지는지 확인(모바일 복귀와 웹훅이 먼저 오는 경우 포함). workerd 프리뷰(`cf:preview`)에서 연기 테스트.
- PR 본문에 남길 문구: 「처리방침 보완 필요: 청약철회 제한을 확인한 시각을 구매 기록에 남기게 됐다(구매 기록과 같은 기간 보존). TASK-5 처리방침 문구에 더할지 정한다.」 그리고 판정 요약 1(웹훅도 증거를 읽음)과 운영 이관 다음에 배포하는 순서.
- `docs/architecture.md` 173행(이관 목록)과 176행(`purchases` 열 목록)은 0003 도 빠진 채 낡았다. `/document-release` 에서 0003·0004 와 `consented_at` 을 함께 더한다. 이 task 에서는 고치지 않는다.
- 이 문서를 쓰는 동안 포트원 문서 도구를 쓸 수 없어 `customData` 의 보관·길이 규칙을 원문으로 확인하지 못했다. 근거는 기존 코드(`verify.ts` 가 `customData` 의 `p`·`t` 를 읽고 `CheckoutForm.tsx` 가 `JSON.parse(c.customData)` 를 포트원에 넘기는 흐름)와 학습 지식이다(미결 사안 2행).
- 발견(범위 밖): `scripts/ops/refund-run.mjs` 의 `describeTarget` 이 `customData` 를 `productId`·`targetId` 키로 읽는다는 TASK-7 의 발견은 이번 `c`·`s` 추가와 무관하다(`p`·`t` 는 그대로다).
