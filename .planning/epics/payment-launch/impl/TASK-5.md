<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-09
last-reviewed: 2026-10-09
status: active
epic-key: payment-launch
task-id: TASK-5
input-docs:
  - .planning/epics/payment-launch/brief.md
  - .planning/epics/payment-launch/tasks/TASK-5.md
related:
  - apps/web/lib/legal.ts
  - apps/web/i18n/legal/KR.ko.json
  - apps/web/app/[locale]/page.tsx
  - apps/web/app/[locale]/legal/[slug]/page.tsx
  - docs/research/legal/kr-and-global.md
supersedes: null
superseded-by: null
---

# Impl: TASK-5 약관·처리방침·환불 정책을 실결제 기준으로 고치고 바뀌기 7일 전부터 첫 화면에 알린다

## 판정 요약

- 만드는 것: 한국 판 세 문서를 포트원·KG이니시스 결제 기준으로 고치고 바뀌기 전 본문을 같은 판 안에 이전 판으로 보관합니다. 약관 화면의 "바뀌기 전 약관 보기"(`<details>`)가 그 본문을 엽니다. 첫 화면 위쪽에는 개정 공지 띠를 적용일 7일 전부터 적용일까지 서버 시계(한국 날짜)로 켜고 끕니다. 띠는 문구·링크·기간을 값으로 받는 `NoticeBanner` 와 순수 함수 `buildNotice` 라서 유출 공지 같은 다른 공지에도 씁니다. 적용일은 `legal.ts` 의 `TERMS_EFFECTIVE_DATE`(임시값 2026-10-23) 한 상수가 정합니다.
- 지금 판정할 것:
  1. 첫 화면(`app/[locale]/page.tsx`)을 빌드 때 굳는 정적 페이지에서 요청마다 그리는 동적 페이지로 바꿉니다(`await connection()`). 지금 첫 화면은 빌드 때 정적으로 굳습니다(`/ko` 가 `compute: static`). 서버에서 날짜를 보는 배너를 그대로 얹으면 배포 시점 값에 굳어 배너가 끝내 안 뜨거나 안 내려갑니다. 대안인 브라우저 시계 방식은 JS 를 못 쓰는 방문자에게 공지가 안 가고 기기 시계를 믿어야 해서 뺐습니다. 비용은 첫 화면 렌더가 요청마다 도는 것입니다.
  2. 날짜 기준은 한국 날짜(UTC+9)입니다. 구간은 적용일 7일 전 0시부터 적용일 끝(24시)까지이고 양끝 날짜를 포함합니다(V2 문구 그대로). 적용일 문자열이 잘못되면 예외 대신 배너를 끕니다. 상수 오타 하나로 첫 화면이 500 이 되는 것을 피하려는 기본값이고 상수 형식은 테스트가 지킵니다.
  3. 적용일은 상수 한 곳이 정하지만 약관 본문에 "2026년 10월 23일부터 적용합니다" 같은 글자가 들어가 JSON 에 날짜 사본이 남습니다. task Notes 의 "상수 한 곳"과 다르게 사본을 테스트가 상수와 맞춥니다. V4 가 `{email}`·`{prices}` 밖의 자리 표시를 막아 날짜를 자리 표시로 풀 수 없습니다.
  4. task 2절의 "구매한 사람 본인에게만"은 코드와 다릅니다. 계약 내용 화면은 결과를 만든 브라우저(서명 쿠키)에서만 나옵니다(`receipt.ts`, `ownership.ts`, 커밋 `59327de`). 문장을 "결과를 만든 브라우저에서만"으로 썼습니다.
  5. 처리방침 「처리하는 개인정보 항목」의 "이름, 연락처, 주소, 주민등록번호는 받지 않습니다."는 결제자 이름·휴대폰 번호 수집과 부딪혀 고칩니다(task 에 없던 개정). 취소·환불 정책에는 적용일 문장이 없어 「정책의 변경」 절을 새로 더합니다.
  6. 이전 판은 같은 화면의 `<details>` 로 엽니다(`Paywall`·홈 FAQ 가 쓰는 방식). 이전 본문이 같은 HTML 에 실려 검색 색인에 중복되는 비용이 있습니다.
  7. 컴포넌트 렌더 테스트는 이 저장소에 처음입니다. 새 의존성 없이 `react-dom/server` 의 `renderToStaticMarkup` 을 씁니다. 연기 테스트는 무인 환경에서 못 돌려 task V3 가 허용한 대체입니다.
- 남은 위험: (a) 환불하면 리포트가 다시 잠기는 동작이 이 base 코드에 없습니다(`isUnlocked` 가 환불 여부를 안 봅니다). 환불 정책의 그 문장은 TASK-4 가 같은 배포에 실려야 사실이 됩니다. (b) 법률 문장 개정이라 사용자 확인이 먼저이고 무인 PR 은 draft 로 둡니다. (c) 연기 테스트를 못 돌려 실제 브라우저 확인(배너 표시와 펼침)은 사람이 TASK-6 배포 전에 합니다. (d) 컴포넌트 렌더 테스트가 `.tsx` 변환이나 `next/link` 서버 렌더에서 막힐 수 있습니다(대응은 5절). (e) 이 세션 권한으로 `verify_gate_mapping.py` 를 돌리지 못해 배정을 손으로 확인했습니다(V1~V4 모두 unit, widget, static 중 하나 이상이 있고 V 칸이 `V{n}` 형식입니다).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 적용일 확정(`TERMS_EFFECTIVE_DATE` 임시값 2026-10-23, brief Q6) | 사용자 | 결제를 켜는 날을 확정해 상수와 JSON 날짜 사본을 맞춥니다. 배포한 날부터 적용일까지 7일 이상이어야 하며 TASK-6 이 배포 직전에 확인합니다. 확정 전 운영 배포 금지 |
| 이번 개정이 이용자에게 불리하거나 중대한 변경인가(공지 7일이냐 30일이냐) | 사용자, 전자상거래 변호사 | 약관 본문이 "불리하게 바꿀 때는 30일 전"을 약속하고 지침 제6조는 개별 통지도 요구합니다. 연락처를 저장하지 않는 구조라 확인 필요 항목입니다(`docs/research/legal/kr-and-global.md` 14번). 30일이면 `TERMS_NOTICE_LEAD_DAYS` 와 적용일을 바꿉니다 |
| 법률 문장 개정 전체(Notes 「뜻이 바뀐 문장 목록」 16건)와 결제대행사 분류 | 사용자 | 목록을 확인합니다. 포트원·KG이니시스를 처리 위탁으로 적을지 제3자 제공으로 적을지는 결제대행 계약서 기준입니다(같은 조사 문서 9번). 두 회사의 정식 법인명 표기와 「처리 목적과 근거」 조항 문장 유지 여부도 같이 봅니다 |
| 환불하면 리포트가 다시 잠기는 동작이 코드에 없음 | TASK-4 | 환불 정책의 "다시 잠깁니다" 문장은 TASK-4 가 머지·배포돼야 사실입니다. TASK-6 이 TASK-4 와 같은 배포인지 확인합니다 |
| 방문 통계(2026-10-09 적용) 문단이 개인정보 처리에 드는지와 「처리 목적과 근거」에 목적·근거 조항을 어떻게 적을지 | 사용자 | 결정 전에는 문장을 바꾸지 않습니다(이전 판 보기로 옮기기만 합니다). 근거 자료는 Cloudflare 문서 Web Analytics FAQ·RUM beacon 「Privacy information」(쿠키·localStorage 미사용, IP 는 가까운 데이터센터에서 폐기, 2026-10-09 확인) |

## 1. 가정·전제

- A1: 공지 띠를 놓는 곳은 첫 화면(`/` 와 `/{locale}`) 하나입니다. 레이아웃에 넣지 않습니다. 레이아웃에서 요청 시각을 읽으면 앱 전체가 정적 프리렌더에서 빠집니다(Next 가이드 `preventing-flash-before-hydration.md` 「Storing the theme in a cookie」). 지금 켜진 언어는 `ko` 하나입니다(`LOCALE_SETTINGS`).
  - 컨테이너 대안과 배제 근거: 모달과 바텀시트는 첫 화면 진입을 막고 닫으면 다시 찾을 곳이 없어 "첫 화면에 알립니다"라는 약관 약속에 맞지 않습니다. 별도 라우트는 공지가 첫 화면에 있어야 한다는 요구와 어긋납니다. 그래서 화면 안 요소(본문 맨 위 띠)로 둡니다.
  - 닫기 버튼은 두지 않습니다. 법적 공지는 기간 내내 보여야 합니다. 닫음 상태를 저장하려면 브라우저 저장소가 필요한데 처리방침은 쓰지 않는다고 밝혔습니다.
- A2: 시간은 서버 시계를 한국 날짜(UTC+9, 서머타임 없음)로 바꿔 비교합니다. 적용일 `YYYY-MM-DD` 는 한국 날짜입니다. 구간은 `[적용일-7일, 적용일]` 이며 문자열 비교로 판정합니다. `NaN` 시각이나 `YYYY-MM-DD` 가 아닌 적용일은 예외 대신 null 을 냅니다. 상수 오타 하나로 첫 화면이 500 이 되면 안 됩니다. 상수가 올바른지는 테스트가 지킵니다.
- A3: 적용일은 `TERMS_EFFECTIVE_DATE = "2026-10-23"`(임시값, 사용자 확정 필요) 한 상수이고 공지 리드 일수는 `TERMS_NOTICE_LEAD_DAYS = 7` 상수입니다. 7일이 30일로 바뀌어도 상수만 고칩니다. 운영 라우트에 날짜를 바꾸는 쿼리나 환경 값(시험용 뒷문)을 만들지 않습니다. `termsNotice` 의 `effectiveDate` 인자는 테스트가 값을 넣는 용도이고 화면은 기본값만 씁니다.
- A4: 배너를 띄울 판은 `editionFor(locale)` 가 고른 운영 판(현재 KR)의 `terms` 문서에 `notice` 가 있을 때입니다. 개정이 있는 판의 방문자에게만 띄운다는 기본 가정을 그대로 따랐습니다. 운영 판이 없는 언어에는 약관 화면도 없으니 배너도 없습니다. 한 언어에 운영 판이 둘이 되면(번체 대만·홍콩 등) 첫 화면이 방문 국가를 몰라 판을 못 고릅니다. 지금은 해당 없고 그때 `cf-ipcountry` 를 넘기도록 넓힙니다.
- A5: 첫 화면 렌더 방식은 지금 정적입니다(Notes 「정적 렌더 확인 결론」). `await connection()` 으로 요청 시각 렌더를 명시합니다(`node_modules/next/dist/docs/01-app/03-api-reference/04-functions/connection.md`). 서버가 한 번 판정해 문자열을 내리고 브라우저는 다시 계산하지 않습니다. 하이드레이션이 어긋날 자리가 없습니다(`Date` 를 클라이언트 컴포넌트에서 읽지 않습니다).
- A6: 이전 판 구조는 문서마다 선택 필드 두 개를 더하는 방식입니다. `previousLabel`("바뀌기 전 약관 보기" 등)과 `previous`(최신순 `{ title, updatedAt, intro, sections }` 배열)입니다. 공지는 `terms` 문서의 선택 필드 `notice: { message, linkLabel }` 에 둡니다. 배너가 가리키는 문서가 `terms` 이기 때문입니다. 이러면 해외 초안 JSON 11개는 배열 모양 그대로입니다(최상위 객체로 감싸면 12개 중 한 파일만 모양이 달라집니다). `message` 의 `{date}` 는 `buildNotice` 가 `fmt` 로 "2026년 10월 23일" 꼴로 채웁니다. 문서 본문의 자리 표시는 `{email}`·`{prices}` 둘뿐입니다(V4).
- A7: 이전 판 본문은 지어내지 않고 옮깁니다. 이용약관과 환불 정책의 이전 판(2026-09-25 적용)은 origin/main(fc24de4)의 현재 본문입니다. 처리방침의 이전 판 둘은 현재 본문(2026-10-09 적용)과 `git show 4717ac3^:apps/web/i18n/legal/KR.ko.json` 의 처리방침(2026-09-25 적용)입니다. `4717ac3` 은 이 파일에서 처리방침만 고쳤습니다(`updatedAt`, 「처리 위탁」 첫 문단, 「쿠키」 절 제목과 둘째 문단, 방문 통계 문단 셋, 「처리방침의 변경」 둘째·셋째 문단). 약관과 환불은 건드리지 않았습니다. 작성은 `Edit` 로 하고 편집 뒤에 읽기 전용 대조 스크립트로 사본이 원문과 같은지 확인합니다(`~/.ai-config/references/bulk-text-edit.md`).
- A8: 새 문장은 코드와 맞춰 씁니다. 결제창 입력 정보는 `CheckoutForm.tsx` 의 `PayerField` 세 칸(이름 1~30자, 휴대폰, 이메일)입니다. `name` 속성이 없어 서버 액션 `FormData` 에 안 실리고 `PortOne.requestPayment({ customer })` 로 브라우저가 포트원에 직접 넘깁니다. 서버 코드(`app/actions.ts`, `lib/payment/*`)에는 `customer`·`fullName`·`phoneNumber` 참조가 없고 서버 로그도 결제 아이디만 찍습니다. 이름 칸 처음 값은 결과를 만든 브라우저에서만 닉네임으로 채웁니다(`defaultPayerName`). 계약 내용 화면의 항목은 `receiptFields` 가 정합니다(상호, 상품, 결제 금액, 결제 시각, 거래번호, 제공 방법, 청약철회, 문의). "인쇄하거나 PDF로 저장" 버튼이 있습니다(`PurchaseReceipt.tsx`). 환불 기록(`refundedAt`)이 있으면 `receiptFields` 가 null 이라 화면이 안 나옵니다.
- A9: 방문 통계 문단과 그 근거 문장은 바꾸지 않습니다. 해외 초안 11개와 `draft` 상태, `{email}`·`{prices}` 채우기, 약관 화면의 사업자 정보 칸은 그대로 둡니다. `ui.json` 은 이번 범위 밖이라 배너 문구와 "바뀌기 전 약관 보기" 라벨은 약관 판 JSON 에 둡니다.
- A10: 테스트는 `apps/web/lib/__tests__/` 에 둡니다. 파일은 `.test.ts` 로 쓰고 컴포넌트는 `createElement` 로 부릅니다(테스트 파일 안에 JSX 변환을 기대하지 않습니다). 루트 `vitest.config.ts` 는 `@` 별칭만 있고 환경은 node 입니다. 컴포넌트 `.tsx` 는 가장 가까운 `apps/web/tsconfig.json`(`jsx: react-jsx`)으로 변환됩니다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/notice.ts` | 신규 | 공지 기간 판정 순수 함수(`kstDate`, `shiftDate`, `koreanDate`, `buildNotice`)와 `Notice`·`NoticeText` 타입입니다. 어떤 공지에도 쓰도록 약관에 의존하지 않습니다. `receipt.ts` 의 한국 시각 변환(`KST_OFFSET_MS`)처럼 `Intl` 을 쓰지 않습니다 | read |
| `apps/web/lib/legal.ts` | 수정 | `LegalVersion` 타입, `LegalDocument` 의 `previousLabel`·`previous`·`notice` 선택 필드, 상수 `TERMS_EFFECTIVE_DATE`·`TERMS_NOTICE_LEAD_DAYS`, `termsNotice(locale, now, effectiveDate?)`, 이전 판 본문의 `{prices}`·`{email}` 채우기, `BUSINESS.paymentProvider` 값 | qmd, read |
| `apps/web/i18n/legal/KR.ko.json` | 수정 | 세 문서에 `previousLabel`·`previous` 와 `terms.notice` 를 더하고 현재 판 문장을 개정합니다. `updatedAt` 은 적용일로 바꿉니다 | read |
| `apps/web/components/NoticeBanner.tsx` | 신규 | 문구와 링크를 값으로 받는 공지 띠(서버 컴포넌트)입니다. `notice` 가 null 이면 아무것도 안 그립니다 | read |
| `apps/web/components/PreviousVersions.tsx` | 신규 | 문서의 이전 판들을 `<details>` 로 펼치는 서버 컴포넌트입니다 | read |
| `apps/web/app/[locale]/page.tsx` | 수정 | `await connection()` 으로 요청 시각 렌더를 명시하고 `termsNotice(locale, new Date())` 결과를 `NoticeBanner` 로 본문 맨 위에 그립니다 | read |
| `apps/web/app/[locale]/legal/[slug]/page.tsx` | 수정 | 본문 아래 사업자 정보 칸 위에 `PreviousVersions` 를 그립니다. 사업자 정보 칸은 그대로입니다 | qmd, read |
| `apps/web/lib/__tests__/notice.test.ts` | 신규 | `buildNotice` 경계(V2) | read |
| `apps/web/lib/__tests__/legal.test.ts` | 수정 | 이전 판 모양과 지문, `termsNotice`, V1·V4, 적용일 상수 고정. 기존 처리방침 `updatedAt` 단언을 이전 판 쪽으로 옮깁니다 | qmd, read |
| `apps/web/lib/__tests__/noticeBanner.test.ts` | 신규 | 날짜를 주입한 배너 렌더(V3). 7일 전부터 적용일까지만 보입니다 | read |
| `apps/web/lib/__tests__/homeDynamic.test.ts` | 신규 | 첫 화면 소스가 `connection()` 을 날짜 판정 앞에서 부르는지 지키는 검사(빌드 때 굳음 방지) | read |
| `apps/web/lib/__tests__/previousVersions.test.ts` | 신규 | `PreviousVersions` 렌더(V3). 이전 판 본문이 "바뀌기 전 약관 보기" 아래에 나옵니다 | read |
| `vitest.config.ts` | 조건부 수정 | 컴포넌트 `.tsx` 변환이 막힐 때만 `esbuild: { jsx: "automatic" }` 를 더합니다. 막히지 않으면 손대지 않습니다 | read |

**손대지 말 것**:

- `apps/web/i18n/**/ui.json` — TASK-3 가 결제 문구를 고쳤고 병렬 충돌을 피합니다(task 2절). 배너 문구와 라벨을 `ui.json` 에 넣지 않습니다.
- 해외 초안 JSON 11개(`JP.ja`, `TW.zh-hant`, `HK.zh-hant`, `TH.th`, `VN.vi`, `ID.id`, `MY.en`, `SG.en`, `PH.en`, `AE.ar`, `EG.ar`)와 `EDITIONS` 의 `draft` 상태.
- `legalDocs`·`findLegal` 의 기존 출력(`{prices}`·`{email}` 채우기)은 넓히기만 하고 바꾸지 않습니다. 약관 화면의 사업자 정보 칸(`businessFooterFields`, 공정위 링크)과 `BUSINESS` 의 다른 필드도 그대로입니다. `businessFooterFields` 산출물에 `paymentProvider` 를 넣지 않습니다.
- `apps/web/app/[locale]/layout.tsx` — 정적을 유지합니다. 배너를 레이아웃에 넣지 않습니다.
- 문장 근거로만 읽는 파일(고치지 않음): `apps/web/lib/checkoutCustomer.ts`, `apps/web/components/premium/CheckoutForm.tsx`, `apps/web/components/Paywall.tsx`, `apps/web/components/premium/PurchaseReceipt.tsx`, `apps/web/app/actions.ts`, `apps/web/lib/receipt.ts`, `apps/web/lib/ownership.ts`, `apps/web/lib/purchase.ts`, `apps/web/lib/db/types.ts`.
- `scripts/smoke.mjs` — 무인 환경에서 못 돌려 검증 안 된 코드를 더하지 않습니다(Notes 「못 한 확인」).

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 공지 기간 판정 함수를 만든다 | `apps/web/lib/notice.ts`, `apps/web/lib/__tests__/notice.test.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/main`. 새 테스트 `notice.test.ts`(경계값, 단위 변환, null 빈값) |
| 2 | 약관 판에 이전 판·공지 구조를 넣고 이용약관·환불 정책의 이전 판을 보관한다 | `apps/web/lib/legal.ts`, `apps/web/i18n/legal/KR.ko.json`, `apps/web/lib/__tests__/legal.test.ts` | 같은 래퍼 한 줄. `legal.test.ts` 에 이전 판 자리 표시와 `termsNotice`(운영 판 없음, 공지 없음, 기간 경계) 단언을 더함. JSON 증가분은 현재 본문 사본 |
| 3 | 처리방침 이전 판 둘을 보관한다 | `apps/web/i18n/legal/KR.ko.json`, `apps/web/lib/__tests__/legal.test.ts` | 같은 래퍼 한 줄. `legal.test.ts` 에 이전 판 지문 단언. JSON 증가분 약 450줄은 사본이라 줄 수 예외(대조 스크립트로 리뷰) |
| 4 | 한국 판 세 문서를 실결제 기준으로 고치고 적용일을 맞춘다 | `apps/web/i18n/legal/KR.ko.json`, `apps/web/lib/__tests__/legal.test.ts` | 같은 래퍼 한 줄. `legal.test.ts` 의 V1·V4·적용일 상수 고정 |
| 5 | 첫 화면에 개정 공지 띠를 요청 시각 기준으로 띄운다 | `apps/web/components/NoticeBanner.tsx`, `apps/web/app/[locale]/page.tsx`, `apps/web/lib/__tests__/noticeBanner.test.ts`, `apps/web/lib/__tests__/homeDynamic.test.ts`, `vitest.config.ts`(조건부) | 같은 래퍼 한 줄. 새 테스트 `noticeBanner.test.ts`(조건부 렌더 게이트), `homeDynamic.test.ts`(소스 검사) |
| 6 | 약관 화면에서 바뀌기 전 본문을 연다 | `apps/web/components/PreviousVersions.tsx`, `apps/web/app/[locale]/legal/[slug]/page.tsx`, `apps/web/lib/__tests__/previousVersions.test.ts` | 같은 래퍼 한 줄. 새 테스트 `previousVersions.test.ts`(조건부 렌더 게이트) |

Batch 상세(워커가 편집 경계로 씁니다):

- Batch 1
  - `notice.ts`
    - `kstDate(now: Date): string | null` — 시각에 9시간을 더한 UTC ISO 앞 열 자리입니다. `NaN` 시각은 null 입니다.
    - `shiftDate(date: string, days: number): string | null` — `Date.UTC` 에 일수를 더해 되돌립니다. 형식이 아니거나 달력에 없는 날짜(`2026-02-30`)는 null 입니다. 다시 찍은 값이 입력과 다르면 달력에 없는 날짜로 봅니다.
    - `koreanDate(date: string): string` — "2026-10-23" 을 "2026년 10월 23일"(0 채움 없음)로 바꿉니다. `Intl` 을 쓰지 않습니다.
    - `buildNotice(now, { text, href, effectiveDate, leadDays }): Notice | null` — 시작일은 `shiftDate(effectiveDate, -leadDays)` 이고 오늘은 `kstDate(now)` 입니다. 시작일 ≤ 오늘 ≤ 적용일이면 `{ message: fmt(text.message, { date: koreanDate(effectiveDate) }), linkLabel, href }` 를 내고 아니면 null 입니다. 날짜 계산이 null 을 내도 null 입니다.
  - `notice.test.ts`(결함 종류 셋을 모두 다룹니다)
    - 경계값: 적용일 8일 전 한국 시각 23:59:59 는 null. 7일 전 00:00:00 은 문구. 적용일 23:59:59 는 문구. 다음 날 00:00:00 은 null.
    - 단위 변환(UTC→한국 날짜): `2026-10-22T15:00:00Z` 는 한국 날짜로 10월 23일이라 보이고 `2026-10-23T15:00:00Z` 는 24일이라 안 보입니다.
    - null 빈값: 잘못된 적용일(`2026-10-2`, `2026-02-30`, 빈 문자열)과 `new Date(NaN)` 은 예외 없이 null.
    - `{date}` 가 "2026년 10월 23일" 로 채워지는지 한 케이스.
- Batch 2
  - `legal.ts`: 타입과 상수를 더합니다. `legalDocs` 는 `previous` 각 판의 `sections` 에도 `{prices}`·`{email}` 을 채웁니다(없는 문서는 `previous` 를 만들지 않습니다). `termsNotice` 는 `editionFor(locale)` 의 `terms` 문서 `notice` 를 `buildNotice` 에 넘기고 `href` 는 `localePath(locale, "/legal/terms")` 입니다. `BUSINESS.paymentProvider` 는 `"포트원(PortOne), KG이니시스"` 로 채웁니다.
  - `KR.ko.json`: `terms` 와 `refund` 에 `previousLabel`("바뀌기 전 약관 보기", "바뀌기 전 정책 보기")과 `previous` 한 건을 더합니다. 한 건은 `title`("2026년 9월 25일부터 적용한 약관", "2026년 9월 25일부터 적용한 정책")과 `updatedAt` "2026-09-25" 와 현재 `intro`·`sections` 사본입니다. `terms.notice` 는 Notes 의 문구입니다. 현재 판 문장과 `updatedAt` 은 이 batch 에서 안 건드립니다.
  - `legal.test.ts`
    - "약관 판" 반복 검사의 자리 표시 단언이 `previous` 의 문단도 돕니다.
    - `legalDocs("ko")` 의 `terms.previous` 에 `{prices}`·`{email}` 이 안 남습니다.
    - `termsNotice("ko", …, "2026-10-23")` 가 8일 전, 7일 전, 적용일, 다음 날(경계 쌍 포함)에서 실제 문구와 `href === "/legal/terms"` 를 내거나 null 입니다(V2 실문구 쪽과 V3 링크). `termsNotice("ja", …)` 는 null 입니다(운영 판 없음).
    - 지문: `terms.previous[0]` 이 "이 약관은 2026년 9월 25일부터 적용합니다." 와 "결제 수단이 연결되기 전까지는" 을 갖고 `refund.previous[0]` 이 "지금은 결제 수단이 연결되지 않아" 를 갖습니다.
- Batch 3
  - `KR.ko.json`: `privacy` 에 `previousLabel` "바뀌기 전 방침 보기" 와 `previous` 둘(최신순)을 더합니다. 첫째 `{ title: "2026년 10월 9일부터 적용한 방침", updatedAt: "2026-10-09" }` 는 현재 처리방침 전체 사본입니다(「처리방침의 변경」의 "2026년 10월 9일에 바뀐 내용" 문단 포함). 둘째 `{ title: "2026년 9월 25일부터 적용한 방침", updatedAt: "2026-09-25" }` 는 `git show 4717ac3^:apps/web/i18n/legal/KR.ko.json` 의 처리방침 사본입니다.
  - `legal.test.ts`: 지문 단언입니다. 10월 9일 판은 「쿠키와 방문 통계」 절과 "2026년 10월 9일에 바뀐 내용" 문단을 갖습니다. 9월 25일 판은 「쿠키」 절과 "분석 도구나 광고용 쿠키는 쓰지 않습니다." 를 갖고 방문 통계 문단이 없습니다.
- Batch 4
  - `KR.ko.json` 현재 판: Notes 「뜻이 바뀐 문장 목록」 1~16 을 `Edit` 로 적용합니다. 세 문서 `updatedAt` 을 "2026-10-23" 으로 바꿉니다. 처리방침 「처리방침의 변경」에서 "2026년 10월 9일에 바뀐 내용" 문단을 빼고(이전 판에 남아 있습니다) "2026년 10월 23일에 바뀐 내용" 문단을 넣습니다.
  - `legal.test.ts`
    - V1: `privacy` 「처리 위탁」 절에 "포트원"·"KG이니시스". 「처리하는 개인정보 항목」 절에 "결제자 이름"·"휴대폰 번호"·"이메일"과 "저장하지 않". 세 문서 `updatedAt === TERMS_EFFECTIVE_DATE`. 각 문서 변경 절에 `koreanDate(TERMS_EFFECTIVE_DATE)` 와 "부터 적용합니다" 문장.
    - 적용일 상수 고정: `TERMS_EFFECTIVE_DATE` 가 `YYYY-MM-DD` 이고 `shiftDate` 가 null 을 안 냅니다(오타가 CI 에서 잡힙니다).
    - V4: 현재 판 세 문서(이전 판 제외)에 금지 구절이 없습니다. 구절은 "지금은 결제 수단이 연결되지 않아", "결제 수단이 연결되기 전까지는", "결제를 연결하면", "(결제를 연결한 뒤)" 와 정규식 `/결제(를| 수단이| 수단을)? ?연결/`(예전 제목 "결제 연결 전" 포함)입니다. `{email}`·`{prices}` 밖 자리 표시는 없습니다(기존 반복 검사가 현재 판과 이전 판을 함께 돕니다). `refund` 에 "3영업일"과 `/다시 잠깁니다/` 가 있습니다.
    - 기존 단언 교체: `privacy.updatedAt === "2026-10-09"` 는 방문 통계 시작일을 가리키던 단언입니다. `updatedAt: "2026-10-09"` 인 이전 판이 "Cloudflare Web Analytics" 를 말하는지로 옮깁니다. 현재 처리방침 `updatedAt` 은 `TERMS_EFFECTIVE_DATE` 와 같습니다.
- Batch 5
  - `page.tsx`(첫 화면): `import { connection } from "next/server"` 를 더합니다. `Home` 맨 처음에 `await connection()` 을 부르고 그 뒤에 `const notice = termsNotice(locale, new Date())` 를 둡니다. `<main>` 첫 자식으로 `<NoticeBanner notice={notice} />` 를 그립니다. 코드 주석에 "빌드 때 굳으면 배너가 안 뜨거나 안 내려간다"는 이유를 적습니다.
  - `NoticeBanner.tsx`: `{ notice: Notice | null }` 을 받습니다. `<aside>` 안에 `<p>` 문구와 `next/link` 링크(`href` 는 `notice.href`)를 둡니다. 한국어 문구는 `break-keep`, 링크 높이는 44px 이상, 포커스 링을 지우지 않고 색은 `var(--color-gold)`·`var(--color-card)` 토큰을 씁니다. 닫기 버튼은 없습니다. 시안이 없는 요소라 디자인 판단은 이 범위(토큰과 접근성 기준)에서 합니다.
  - `noticeBanner.test.ts`: `renderToStaticMarkup(createElement(NoticeBanner, { notice: termsNotice("ko", now, "2026-10-23") }))` 입니다. 7일 전과 적용일에는 마크업에 `href="/legal/terms"` 와 "2026년 10월 23일" 과 링크 문구가 있고 8일 전과 다음 날에는 빈 문자열입니다.
  - `homeDynamic.test.ts`: `node:fs` 로 `apps/web/app/[locale]/page.tsx` 소스를 읽어 `from "next/server"` 의 `connection` import 가 있는지와 `await connection()` 위치가 `termsNotice(` 호출보다 앞인지 단언합니다. 실패 메시지에 "첫 화면이 빌드 때 굳으면 공지 배너가 안 뜨거나 안 내려간다"를 적습니다.
  - `vitest.config.ts`: 첫 렌더 테스트가 `.tsx` 변환에서 막히면 `esbuild: { jsx: "automatic" }` 를 더합니다. 막히지 않으면 건드리지 않습니다.
- Batch 6
  - `PreviousVersions.tsx`: `{ label: string; versions: LegalVersion[] }` 를 받습니다. 빈 배열이면 null 입니다. 바깥 `<details>` 의 `<summary>` 가 `label` 이고 안에서 판마다 `<h3>` 제목과 소개를 두며 절마다 `<h4>` 제목과 문단을 둡니다. 페이지의 기존 클래스(`font-display`, `text-[14px] leading-relaxed`)를 따릅니다.
  - 약관 화면: 본문 `sections` 뒤 사업자 정보 칸 앞에 `doc.previousLabel && doc.previous?.length` 일 때 `PreviousVersions` 를 그립니다. 이전 판이 없는 문서(해외 초안 등)는 화면이 그대로입니다.
  - `previousVersions.test.ts`: `legalDocs("ko")` 의 `terms` 로 렌더하면 `<summary>` 에 "바뀌기 전 약관 보기" 가 있고 `<details>` 안에 "이 약관은 2026년 9월 25일부터 적용합니다." 가 있습니다. `{prices}`·`{email}` 이 안 남습니다. 이전 판이 빈 배열이면 빈 마크업입니다. 처리방침으로 렌더하면 판 제목 둘이 최신순으로 나옵니다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 4 | unit | `legal.test.ts`: `legalDocs("ko")` 처리방침 「처리 위탁」 절에 "포트원"·"KG이니시스". 「처리하는 개인정보 항목」 절에 "결제자 이름"·"휴대폰 번호"·"이메일"과 "저장하지 않". 세 문서 `updatedAt` 이 `TERMS_EFFECTIVE_DATE` 와 같고 변경 절의 "부터 적용합니다" 문장 날짜도 `koreanDate(TERMS_EFFECTIVE_DATE)` 와 같음. 상수 형식 단언 | `legal.test.ts` 에서 한국 처리방침의 처리 위탁 절에 "포트원"과 "KG이니시스"가 들어 있고 수집 항목에 결제자 이름·휴대폰 번호·이메일이 있으며 "저장하지 않"는다는 뜻의 문장이 있고 이용약관·처리방침·환불 정책의 `updatedAt` 이 `legal.ts` 의 적용일 상수와 같은 것을 확인한다. |
| V2 | 1 | unit | `notice.test.ts`: `buildNotice` 에 적용일 `2026-10-23` 을 주고 8일 전 23:59:59, 7일 전 00:00:00, 적용일 23:59:59, 다음 날 00:00:00(모두 한국 시각)을 넣어 null, 문구, 문구, null 을 확인. UTC 경계(`T15:00:00Z`)와 잘못된 날짜와 `NaN` 도 확인 | 공지 배너 조립 함수에 적용일을 주고 적용일 8일 전, 7일 전, 적용일, 적용일 다음 날을 넣은 단위 테스트로 7일 전부터 적용일까지만 배너가 나오는 것을 확인한다. |
| V2 | 2 | unit | `legal.test.ts`: 실제 한국 판 문구로 `termsNotice("ko", now, "2026-10-23")` 를 같은 네 시점에 호출. 운영 판 없는 언어는 null | 공지 배너 조립 함수에 적용일을 주고 적용일 8일 전, 7일 전, 적용일, 적용일 다음 날을 넣은 단위 테스트로 7일 전부터 적용일까지만 배너가 나오는 것을 확인한다. |
| V3 | 5 | widget | `noticeBanner.test.ts`: `termsNotice("ko", now, "2026-10-23")` 를 `NoticeBanner` 에 넣어 `renderToStaticMarkup`. 7일 전과 적용일 마크업에 `href="/legal/terms"` 와 공지 문구가 있고 8일 전과 다음 날은 빈 마크업(연기 테스트 대체, PR 본문에 적음) | 연기 테스트에서 개정 공지 기간으로 맞춘 날짜로 첫 화면을 열면 배너가 보이고 배너 링크가 `/legal/terms` 로 간다. 약관 화면의 "바뀌기 전 약관 보기"를 누르면 이전 판 본문(2026-09-25 적용)이 나온다. 연기 테스트를 무인 환경에서 돌릴 수 없으면 같은 확인을 날짜를 주입한 컴포넌트 렌더 단위 테스트로 대신하고 PR 본문에 적는다. |
| V3 | 5 | static | `homeDynamic.test.ts`: 첫 화면 소스가 `next/server` 의 `connection` 을 가져오고 `await connection()` 이 `termsNotice(` 호출보다 앞에 있음. 빌드 때 굳으면 날짜 주입 렌더 테스트가 초록이어도 운영 첫 화면은 배너를 못 켜므로 따로 필요한 검사 | 연기 테스트에서 개정 공지 기간으로 맞춘 날짜로 첫 화면을 열면 배너가 보이고 배너 링크가 `/legal/terms` 로 간다. 약관 화면의 "바뀌기 전 약관 보기"를 누르면 이전 판 본문(2026-09-25 적용)이 나온다. 연기 테스트를 무인 환경에서 돌릴 수 없으면 같은 확인을 날짜를 주입한 컴포넌트 렌더 단위 테스트로 대신하고 PR 본문에 적는다. |
| V3 | 6 | widget | `previousVersions.test.ts`: `legalDocs("ko")` 의 `terms` 로 `PreviousVersions` 를 렌더해 `<summary>` "바뀌기 전 약관 보기" 와 그 `<details>` 안의 "이 약관은 2026년 9월 25일부터 적용합니다." 를 확인. 네이티브 `<details>` 라 누르는 핸들러가 없고 펼침은 브라우저 동작 | 연기 테스트에서 개정 공지 기간으로 맞춘 날짜로 첫 화면을 열면 배너가 보이고 배너 링크가 `/legal/terms` 로 간다. 약관 화면의 "바뀌기 전 약관 보기"를 누르면 이전 판 본문(2026-09-25 적용)이 나온다. 연기 테스트를 무인 환경에서 돌릴 수 없으면 같은 확인을 날짜를 주입한 컴포넌트 렌더 단위 테스트로 대신하고 PR 본문에 적는다. |
| V4 | 4 | unit | `legal.test.ts`: 현재 판 세 문서에 금지 구절 넷과 정규식 `/결제(를\| 수단이\| 수단을)? ?연결/` 이 없고 자리 표시는 `{email}`·`{prices}` 뿐. `refund` 에 "3영업일"과 `/다시 잠깁니다/` | `legal.test.ts` 에서 한국 판 세 문서에 "지금은 결제 수단이 연결되지 않아"처럼 결제 전 상태를 현재형으로 말하는 문장이 남지 않고 `{email}`·`{prices}` 밖의 자리 표시가 없는 것을 확인한다. 환불 정책에 "3영업일"과 환불 뒤 리포트가 다시 잠긴다는 문장이 있는 것도 같은 파일에서 확인한다. |

## 5. 리스크·트레이드오프

- 리스크: 첫 화면이 정적에서 동적으로 바뀝니다.
  - 대응: 증거와 근거는 Notes 「정적 렌더 확인 결론」. 첫 화면은 DB 를 안 읽는 가벼운 렌더라 요청마다 그려도 `limits.cpu_ms: 30000` 안입니다. 비용이 크면 `connection()` 한 줄을 빼 정적으로 되돌립니다(그러면 배너는 동결됩니다). 배너를 브라우저 시계로 옮기는 대안은 JS 를 못 쓰는 방문자와 틀린 기기 시계 때문에 법적 공지로 약합니다.
- 리스크: `connection()` 이 실수로 빠지면 개발 서버(`next dev`)에서는 안 보이고 프로덕션 빌드에서만 굳습니다. 날짜 주입 렌더 테스트는 이 회귀를 못 잡습니다.
  - 대응: `homeDynamic.test.ts`(V3 static 행)가 소스에서 막습니다. PR 전에 `next build` 출력에서 `/[locale]` 이 동적(ƒ)으로 찍히는지 눈으로 한 번 봅니다.
- 리스크: 날짜 사본이 상수 하나와 JSON 글자 여러 곳(`updatedAt` 세 곳과 적용 문장 세 곳)에 나뉩니다.
  - 대응: Batch 4 의 테스트가 상수와 사본을 맞춥니다. 적용일이 확정되면 상수와 JSON 사본을 함께 고칩니다. 어긋나면 어느 문서의 어느 문장인지 메시지가 알려 줍니다.
- 리스크: 법률 문장 개정입니다.
  - 대응: 무인 PR 은 draft 로 두고 본문에 Notes 「뜻이 바뀐 문장 목록」을 그대로 옮깁니다. 결제대행사 분류(위탁이냐 제3자 제공이냐)와 법인명 표기와 7일 대 30일은 미결 사안 표에 올렸습니다.
- 리스크: 환불 뒤 다시 잠기는 동작이 코드에 없습니다(`purchase.ts` 의 `isUnlocked` 는 `findPurchase !== null` 만 봅니다. `refundedAt` 은 `receiptFields` 만 읽습니다). 정책이 먼저 나가면 사실과 다른 문장이 공개됩니다.
  - 대응: 미결 사안 표. 문장은 task 가 정한 대로 적습니다. TASK-4 와 같은 배포인지는 TASK-6 이 확인합니다.
- 리스크: 개정 약관이 효력 전(적용일 7일 전)부터 약관 화면에 보입니다. 그동안 결제 화면은 개발용 안내(`devNotice`, "결제 수단이 연결되지 않았습니다")를 그대로 낼 수 있습니다.
  - 대응: 약관 마지막 절의 "2026년 10월 23일부터 적용합니다"와 첫 화면 띠가 효력 시점을 알립니다. 약관 화면 맨 위 "마지막 개정 {date}" 표시는 적용일을 보여 미래 날짜로 읽힐 수 있습니다(`ui.json` 소관이라 이번 범위에서 못 고칩니다).
- 리스크: 컴포넌트 렌더 테스트가 이 저장소에 처음입니다. 아직 돌려 보지 못한 가정이 둘 있습니다. 루트 vitest 가 `apps/web/components/*.tsx` 를 `apps/web/tsconfig.json` 의 `jsx: react-jsx` 로 변환한다는 것과 `next/link` 가 라우터 컨텍스트 없이 `renderToStaticMarkup` 에서 렌더된다는 것입니다(`next/dist/client/app-dir/link.js` 는 `useContext(AppRouterContext)` 가 비어도 렌더 경로에서 던지지 않는 것으로 읽었습니다).
  - 대응: 변환이 막히면 `vitest.config.ts` 에 `esbuild: { jsx: "automatic" }` 를 더합니다(Batch 5 조건부). `next/link` 서버 렌더가 막히면 `NoticeBanner` 의 링크를 `<a href>` 로 바꿔도 됩니다. 그 판단은 Batch 5 안에서 하고 자가검증 칸에 적습니다. 테스트 파일은 JSX 를 쓰지 않아 변환 의존을 줄였습니다.
- 리스크: 이전 판 사본 오타입니다. 약 600줄을 `Edit` 로 옮깁니다.
  - 대응: 편집 뒤 읽기 전용 대조 스크립트(임시 경로, 저장소에 커밋 안 함)로 `git show origin/main:…` 와 `git show 4717ac3^:…` 의 해당 문서와 `previous` 본문을 deep-equal 비교하고 결과를 자가검증 칸에 적습니다. 지문 단언은 모양 확인일 뿐 전수 비교를 대신하지 않습니다.
- 리스크: 이전 본문이 `<details>` 안이라 같은 HTML 에 실려 검색 색인에 중복됩니다. 약관 화면에는 `noindex` 가 없습니다.
  - 대응: 이번에는 받아들입니다. 이전 판 주소를 따로 공유해야 하면 `?version=` 방식으로 후속 task 에서 바꿉니다.
- fan-in(graphify skip 사유: graphify MCP 가 worktree 에서 hook 으로 막혀 호출하지 못했습니다. qmd 와 단일 파일 Grep 으로 import 를 전수 확인했습니다):
  - `apps/web/lib/legal.ts` 를 가져오는 파일은 `app/[locale]/layout.tsx`, `app/[locale]/legal/[slug]/page.tsx`, `app/[locale]/match/[id]/page.tsx`, `app/[locale]/result/[id]/page.tsx`, `lib/receipt.ts` 와 테스트 둘(`legal.test.ts`, `receipt.test.ts`)입니다.
  - 이번에 모양이 바뀌는 심볼 `LegalDocument`, `LegalEdition`, `EDITIONS`, `legalDocs`, `findLegal` 의 호출처는 약관 화면 페이지 하나와 `legal.test.ts` 뿐입니다(5 이하). 바뀌는 방식도 선택 필드 추가라 기존 호출이 깨지지 않습니다.
  - 나머지 네 곳은 `BUSINESS`, `CONTACT_EMAIL`, `business*`, `ftc*` 만 읽고 시그니처가 같습니다. `BUSINESS.paymentProvider` 는 값만 채우며 읽는 코드가 지금 없습니다.
  - 해외 초안 JSON 11개는 읽기만 하고 구조를 안 바꿉니다.
- 트레이드오프: JSON 이 약 600줄 늘어 서버 번들이 조금 커집니다(약관 JSON 은 서버 컴포넌트와 `receipt.ts` 에서만 쓰이고 클라이언트 컴포넌트는 가져오지 않습니다).
- 후보 단일성: 영향 파일 후보가 둘 이상인 항목은 없었습니다(첫 화면 라우트 `app/[locale]/page.tsx` 와 약관 화면 `app/[locale]/legal/[slug]/page.tsx` 가 각각 유일).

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
| 1 | V2 충족(Batch 1 몫) · unit apps/web/lib/__tests__/notice.test.ts — 적용일 2026-10-23 에 한국 시각 8일 전 23:59:59 null, 7일 전 00:00:00 공지, 적용일 23:59:59 공지, 다음 날 00:00:00 null. 래퍼 GATE_VERIFY_RESULT=green (test·typecheck·lint·build). V2 의 Batch 2 몫(`termsNotice` 실문구)은 이 batch 밖이라 미실행. 배정 재조정 없음 | skip: worktree 에서 graphify MCP 가 hook 으로 막힘. 이 batch 는 신규 파일 둘뿐이고 기존 export 심볼을 바꾸거나 지우지 않아 해당 없음 | 래퍼를 변이마다 돌려 빨강을 확인하고 `Edit` 로 복구한 뒤 마지막에 green 확인. (1) `today > effectiveDate` → `>=`(grep 1건): 적용일 23:59:59 테스트와 적용일이 오늘인 날짜 문구 테스트 2건 red. (2) `ms + KST_OFFSET_MS` → `ms`(grep 1건): 7일 전 0시와 다음 날 0시 테스트 2건 red. (3) `today < start` → `<=` 와 달력 검사 비활성(`!== date` → `=== ""`)을 함께 적용: 7일 전 0시 테스트와 2월 30일 테스트 2건 red. (4) 달력 검사만 비활성: 2월 30일 테스트 1건 red. 형식 아닌 적용일 행("2026-10-2")은 (4)에서 red 가 안 됨 — `Date.parse` 가 NaN 을 내 `Number.isNaN` 검사가 잡는다 | 테스트: apps/web/lib/__tests__/notice.test.ts ← V2 — 케이스 9개 / 경계값 4·단위 변환 1·판정 순서 0·null 빈값 4·화면 동작 0 (경계값 4 중 7일 전 0시와 다음 날 0시는 UTC 날짜와 한국 날짜가 갈리는 시각이라 한국 날짜 변환 변이도 문다)<br>테스트 이름: 제목 9개 대조, 걸린 것 없음 (구현 상수·내부 이름 없음. `{date}` 표기는 제목에서 뺌)<br>케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V2·결함 종류 대응. 단위 변환 1개는 날짜 표기 변환(`2026-03-05` → `2026년 3월 5일`)이라 정의의 단위 변환과 거리가 있고 문구 조립·링크 전달의 유일한 관측점이라 둠. 잘못된 적용일 셋(`2026-10-2`, `2026-02-30`, 빈 문자열) 중 `2026-02-30` 은 달력 검사를 따로 물어서 단독 케이스로, 나머지 둘은 `it.each` 두 행으로 둠<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 충족(Batch 2 몫, 한국 판 실문구) · unit apps/web/lib/__tests__/legal.test.ts — `termsNotice("ko", …, "2026-10-23")` 에 한국 시각 8일 전 23:59:59 null, 7일 전 00:00:00 공지, 적용일 23:59:59 공지, 다음 날 00:00:00 null. 공지 쪽은 실제 문구·링크 문구·`href` `/legal/terms` 까지 toEqual 로 대조(V3 링크 몫). 운영 판이 없는 일본어는 같은 시각에 null. 래퍼 GATE_VERIFY_RESULT=green (test·typecheck·lint·build). V1·V4 는 Batch 4 몫, V3 의 배너 렌더·`<details>` 렌더는 Batch 5·6 몫이라 이 batch 에서 안 돌림. 이전 판 본문(2026-09-25)은 지문 단언까지만 한다. 배정 재조정 없음. plan 의 「공지 없음」 케이스는 운영 판이 KR 하나라 테스트 안에서 JP 판의 status 를 잠시 live 로 바꿔 만들고 finally 로 되돌림 | skip: 코드 그래프 `graphify-out/graph.json` 이 worktree 와 메인 체크아웃 어디에도 없음(CLI explain 과 MCP get_neighbors 모두 `graph file not found`. `.planning/graphify-out` 은 문서 온톨로지라 `legalDocs` 노드가 없음). 대신 Grep 으로 확인: `legalDocs`·`findLegal` 호출처는 `app/[locale]/legal/[slug]/page.tsx` 한 파일(호출 3곳)과 `legal.test.ts` 뿐이라 caller 5 이하. 변경은 `LegalDocument` 선택 필드 셋 추가와 `legalDocs` 출력의 `previous` 문단 채움, 새 export 넷(`LegalVersion`·`TERMS_EFFECTIVE_DATE`·`TERMS_NOTICE_LEAD_DAYS`·`termsNotice`)이라 기존 호출이 안 깨짐. `BUSINESS.paymentProvider` 는 값만 채웠고 읽는 코드가 없음(Grep 0건) | 변이마다 래퍼를 돌려 빨강을 보고 `Edit` 로 복구했다. 판별자는 변이 뒤 Grep 건수이고 복구 뒤 원래 건수를 확인했다. (1) `legalDocs` 의 `doc.previous &&` 블록 삭제(건수 1→0): 2건 red — 「이용약관 의 이전 판 본문에는 문의 메일이 채워지고 자리 표시가 남지 않는다」, 「취소·환불 정책 의 이전 판 본문에는 …」. (2) `termsNotice` 의 `href` 를 `/legal/privacy` 로(`/legal/terms` 건수 1→0): 3건 red — tail 40줄에 보인 것은 표 행 1건(이름 잘림)과 「같은 시각에 한국어에는 공지가 나오고 …」. 나머지 1건 이름은 안 보임. (3) `if (!text) return null;` 삭제(건수 1→0): 2건 red(`text.message` TypeError) — 「같은 시각에 한국어에는 …일본어에는 나오지 않는다」, 「일본 판을 운영으로 올려도 약관에 공지 문구가 없으면 …」. 이 변이는 lint 도 같이 red(비 null 단언 규칙)였고 복구 뒤 green. (4) `TERMS_NOTICE_LEAD_DAYS` 7→6(`= 7` 건수 1→0): 1건 red — 「… 적용일 7일 전 00:00:00 에 이용약관 화면으로 가는 문구가 나온다」. (5) 7→8: 1건 red — 「… 적용일 8일 전 23:59:59 에 나오지 않는다」. (6) 이전 판 사본 세 곳 변조(14칸 들여쓰기 사본에서만: 약관 `이용 방법` 문단 마침표 삭제, 같은 절 문단 끝에 `{date}` 덧붙임, 환불 「지금은 결제 수단이 연결되지 않아」→「연결돼 있지 않아」): 4건 red. 이름이 보인 것은 임시 사본 대조 테스트뿐이고 나머지 셋은 tail 밖이다. 예상은 「KR.ko 는 약관 화면이 기대하는 모양이다」, 「이용약관 의 이전 판 본문에는 …」, 「환불 정책의 이전 판은 …」이고 건수 4가 예상과 같다. 복구 판별자: `{date}` 1건(공지 문구 줄)만 남고 변조 구절 0건. (사본 대조) 스크래치의 읽기 전용 스크립트(`node …/compare-previous.mjs`)는 무인 모드가 Bash 를 거부해 못 돌렸다. 같은 대조를 임시 테스트로 `legal.test.ts` 에 잠시 넣어 래퍼로 돌린 뒤 지웠다(지운 뒤 `TEMP`·`execFileSync` Grep 0건 마지막 래퍼 green). 임시 테스트는 `git show origin/main:apps/web/i18n/legal/KR.ko.json` 의 `terms`·`refund` 와 작업 트리 `previous[0]` 의 `intro`·`updatedAt`·`sections` 를 `toStrictEqual` 로 비교했다. 두 문서의 현재 판 필드(`previous`·`previousLabel`·`notice` 를 뺀 나머지)와 `privacy` 문서 전체와 문서 순서도 origin 과 같은지 봤다. 변조 (6)에서 이 대조가 실제로 red 가 돼 민감함을 보였다. 복구 뒤 (1)~(5) 다섯 회차에서 계속 통과했다. 결과는 같음 | 테스트: apps/web/lib/__tests__/legal.test.ts ← V2 (+ V3 링크, V4 몫 이전 판 자리 표시) — 새 케이스 10개 / 경계값 4·단위 변환 0·판정 순서 0·null 빈값 4·화면 동작 0 (합계 8 ≠ 10: 이전 판 지문 2개는 종류를 못 댐. 아래 케이스 판단 참조. 기존 「약관 판 모양」 반복 검사의 자리 표시 단언을 이전 판 문단까지 넓힘)<br>테스트 이름: 제목 6개 대조, 걸린 것 없음 (구현 상수·내부 이름 없음. `자리 표시`는 문서가 placeholder 를 가리키는 말)<br>케이스 판단: 시나리오 10개 = 케이스 10개. 경계값 4는 공지 표 4행(8일 전·7일 전·적용일·다음 날, 양끝 한 쌍씩)이고 앞쪽 두 행이 `TERMS_NOTICE_LEAD_DAYS` 6·8 변이를 각각 문다. 끝쪽 두 행은 Batch 1 의 buildNotice 경계와 겹치지만 V2 가 네 시점을 실문구로 요구하고 `href` 도 이 행들이 문다. null 빈값 4는 일본어 null(같은 시각 한국어 공지가 양성 대조), 공지 문구가 없는 판 null, 이전 판 자리 표시 채움 2(이용약관·환불 정책. 값이 없으면 `{email}` 이 그대로 노출되는 결함이라 이 종류로 셌고 정의와는 거리가 있음). 이전 판 지문 2(이용약관·환불 정책)는 결함 종류 다섯에 안 든다. plan 이 지시한 V3 몫(이전 판 본문 2026-09-25 보존) 단언이고 Batch 4 가 현재 판 문장을 고칠 때 이전 판이 함께 바뀌는 회귀를 막는 유일한 관측점이라 둠(변이 (6)이 환불 지문을 red 로 만듦). 지문 2개 제거 시 합계가 8로 맞음<br>주석 문체: 직역·의인화·자리 0건 (`자리 표시`는 placeholder 의 고정 용어) |
| 3 | V3 중 이전 판 본문 보존 몫만 unit apps/web/lib/__tests__/legal.test.ts(처리방침 이전 판 둘의 순서·지문). 화면 렌더(V3 widget)는 Batch 6 몫이라 미실행. 래퍼 GATE_VERIFY_RESULT=green (install·test·typecheck·lint·build). 배정 재조정 없음 | skip: 코드 그래프 없음(Batch 2 와 같음). 이 batch 는 export 심볼을 안 바꾸고 JSON 데이터와 테스트만 더함 | 변이 후 `corepack pnpm test` 로 빨강을 보고 복구했다(판별자는 변이 줄 sed 뒤 재확인). (1) 9월 25일 판의 절 제목 「쿠키」→「쿠키와 방문 통계」: 1건 red, 「처리방침의 9월 25일 판은 쿠키 절만 …」. (2) 10월 9일 사본의 updatedAt 을 10-10 으로: 1건 red, 「처리방침의 이전 판은 최신순으로 …」. 복구 뒤 JSON 증가분이 252줄로 같음. 사본 대조: 읽기 전용 node 스크립트로 `previous[0]` 의 intro·updatedAt·sections 가 HEAD 의 처리방침과, `previous[1]` 이 `4717ac3^` 의 처리방침과 deepStrictEqual 이고 `previous`·`previousLabel` 을 뺀 나머지가 HEAD 와 같음을 확인(copy ok). 사본은 같은 소스를 읽어 만든 조각을 `awk` 로 끼운 것이라 손 입력 오타가 없음 | 테스트: apps/web/lib/__tests__/legal.test.ts ← V3 — 새 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 0 (합계 1 ≠ 3: 이전 판 지문 둘은 종류를 못 댐. 기존 「이전 판 자리 표시」 it.each 에 처리방침 행을 더함)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개. 순서 1은 최신순 단언. 지문 둘(10월 9일 판, 9월 25일 판)은 결함 종류 다섯에 안 들지만 Batch 4 가 현재 방침을 고칠 때 이전 판이 함께 바뀌는 회귀를 막는 유일한 관측점이라 Batch 2 와 같은 이유로 둠(변이 (1)이 문다)<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 충족 · unit apps/web/lib/__tests__/legal.test.ts — 처리 위탁 절에 포트원·KG이니시스, 수집 항목 절에 결제자 이름·휴대폰 번호·이메일·"저장하지 않", 세 문서 updatedAt 과 마지막 절의 "{koreanDate(적용일)}부터 적용합니다" 날짜가 `TERMS_EFFECTIVE_DATE` 와 같음, 상수 형식. V4 충족 · 같은 파일 — 현재 판 세 문서(제목 포함)에 금지 구절 넷과 정규식 없음, 환불 정책에 "3영업일"과 /다시 잠깁니다/. `{email}`·`{prices}` 밖 자리 표시 금지는 기존 반복 검사가 현재 판과 이전 판을 함께 돔. 래퍼 GATE_VERIFY_RESULT=green (install·test·typecheck·lint·build). 배정 재조정 없음. 뜻이 바뀐 문장 16건은 Notes 의 문장 그대로 넣음 | skip: 코드 그래프 없음(Batch 2 와 같음). 이 batch 는 JSON 문장과 테스트만 바꾸고 export 심볼을 안 바꿈 | 변이 후 `corepack pnpm test` 로 빨강을 보고 파일을 복구했다(복구 뒤 `cmp` 로 변이 전 사본과 같음 확인). (1) 처리 위탁 문단에서 KG이니시스 삭제: 1건 red. (2) 환불 정책 절 제목을 「결제 연결 전」으로: 1건 red(금지 구절). (3) 이용약관 updatedAt 을 10-22 로: 1건 red. 처음엔 `sed` 주소가 BSD 에서 안 먹어 변이가 안 걸려 통과했고 줄 번호로 다시 해서 red. (4) 상수를 `2026-02-30` 으로: 7건 red(상수 형식 1, 개정일 3, 마지막 절 날짜 3). (5) 환불 3영업일→5영업일과 "다시 잠깁니다" 삭제: 1건 red. (6) 수집 항목의 "저장하지 않으며"→"보관하며": 1건 red. 문장 적용은 임시 node 스크립트가 옛 문장이 현재 판 `sections` 에 정확히 한 번 있는지 확인한 뒤 바꿨고, JSON 왕복 출력이 원본 서식과 같음을 먼저 확인했다. 이전 판 사본 줄은 그대로(diff 44줄뿐) | 테스트: apps/web/lib/__tests__/legal.test.ts ← V1, V4 — 새 케이스 8개(it.each 로 18 실행) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (합계 0 ≠ 8: 이 케이스들은 문장 내용 단언이라 결함 종류 다섯에 안 들지만 task V1·V4 가 문장 내용을 직접 요구해 둠. 상수 형식은 경계값에 가까움)<br>테스트 이름: 제목 8개 대조, 걸린 것 없음 (`적용일 상수`·`TERMS_EFFECTIVE_DATE` 같은 구현 이름은 제목에 안 씀. 「적용일 상수」는 문서가 쓰는 말)<br>케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V1 또는 V4 대응. 기존 「방문 통계」 단언 한 줄(`updatedAt === 2026-10-09`)은 현재 방침이 개정돼 틀려져, 이전 판에서 같은 근거를 확인하는 케이스 1개로 옮김<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V3 중 배너 몫 충족 · widget apps/web/lib/__tests__/noticeBanner.test.ts — 실제 한국 판 문구로 `termsNotice("ko", now, "2026-10-23")` 를 `NoticeBanner` 에 넣어 `renderToStaticMarkup`. 7일 전 0시와 적용일 마지막 순간에 `href="/legal/terms"`·"2026년 10월 23일"·링크 문구가 있고 8일 전 마지막 순간과 다음 날 0시는 빈 마크업. static apps/web/lib/__tests__/homeDynamic.test.ts — 첫 화면 소스가 `next/server` 의 `connection` 을 가져오고 `await connection()` 이 `termsNotice(` 보다 앞이며 띠가 `<main>` 첫 자식임. 연기 테스트(dev 서버)는 무인 환경에서 못 돌려 렌더 테스트로 대신하며 PR 본문에 "smoke 미실행"을 적음. `<details>` 쪽 V3 는 Batch 6 몫. 래퍼 GATE_VERIFY_RESULT=green. 빌드 뒤 `.next/prerender-manifest.json` 의 routes 에 `/ko` 가 없고 `.next/server/app/ko.html` 도 없어 첫 화면이 더는 정적으로 굳지 않음을 확인. 컴포넌트 `.tsx` 변환과 `next/link` 서버 렌더는 `vitest.config.ts` 를 안 고쳐도 막히지 않아 그 파일은 그대로 | skip: 코드 그래프 없음(Batch 2 와 같음). 이 batch 는 새 컴포넌트 하나와 첫 화면 페이지(기본 export 이고 호출처는 라우터뿐)만 건드리고 기존 export 심볼 시그니처를 안 바꿈 | 변이 뒤 vitest 로 빨강을 보고 복구했다. 복구 뒤 `cmp` 로 같음을 확인했다. (1) `await connection()` 줄 삭제: homeDynamic 1건 red. (2) `NoticeBanner` 의 null 분기를 `<p>` 로 바꿈: noticeBanner 2건 red(8일 전·다음 날). (3) 링크 `href` 를 `/legal/privacy` 로 바꿈: 2건 red(7일 전·적용일). (4) 페이지에서 `<NoticeBanner …/>` 삭제: 처음엔 5건 모두 통과해 배선을 못 물었다. 맨 위 요소 검사를 더한 뒤 같은 변이로 1건 red | 테스트: apps/web/lib/__tests__/noticeBanner.test.ts ← V3 — 케이스 2개(it.each 로 4 실행) / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (보임 쌍과 안 보임 쌍이고 각 쌍이 경계의 양끝). apps/web/lib/__tests__/homeDynamic.test.ts ← V3 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 1 (요청 시각 렌더가 조건부 렌더 게이트의 전제라 소스를 읽음. `connection()` 이 판정보다 앞이라는 순서 1, 띠 배선 1)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음 (`connection`·`NoticeBanner` 같은 구현 이름은 제목에 안 씀)<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V3 대응. 맨 위 요소 검사는 변이 (4)를 다른 케이스가 못 물어 더함<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V3 중 이전 판 몫 충족 · widget apps/web/lib/__tests__/previousVersions.test.ts — `legalDocs("ko")` 의 이용약관으로 `PreviousVersions` 를 `renderToStaticMarkup`. `</summary>` 앞에 "바뀌기 전 약관 보기" 가 있고 뒤에 "이 약관은 2026년 9월 25일부터 적용합니다." 가 있으며 `{`·`}` 가 안 남음. 처리방침은 판 제목 둘이 최신순. 빈 배열은 빈 마크업. 네이티브 `<details>` 라 누르는 핸들러가 없고 펼침은 브라우저 동작이라 단언 못 함. 약관 화면 페이지에 이 컴포넌트를 끼운 배선은 페이지가 `headers()` 에 의존해 Next 런타임 없이 렌더할 수 없어 테스트가 못 묾(typecheck·build 가 통과한 것까지만 확인). 연기 테스트는 못 돌려 PR 본문에 "smoke 미실행"을 적음. 래퍼 GATE_VERIFY_RESULT=green. 배정 재조정 없음 | skip: 코드 그래프 없음(Batch 2 와 같음). 이 batch 는 새 컴포넌트 하나를 약관 페이지(기본 export, 호출처는 라우터뿐)에 더하고 기존 export 심볼을 안 바꿈 | 변이 뒤 vitest 로 빨강을 보고 복구했다. 복구 뒤 `cmp` 로 같음을 확인했다. (1) 빈 배열 가드 삭제: 1건 red. (2) 판 순서를 뒤집음: 1건 red. (3) 문단 출력을 빈 문자열로: 1건 red. (4) 접힘 제목을 고정 문구로: 1건 red | 테스트: apps/web/lib/__tests__/previousVersions.test.ts ← V3 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 1·화면 동작 1 (판 순서 1, 빈 배열 1, 이용약관 접힘 제목과 본문 1)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V3 대응<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

착수 지점: fc24de4

### 정적 렌더 확인 결론

- 결론: 지금 첫 화면은 빌드 때 정적으로 굳습니다. 서버에서 날짜를 보는 배너를 그대로 얹으면 배포 시점 값에 굳습니다. 그래서 `await connection()` 으로 요청 시각 렌더를 강제합니다.
- 증거 1: `apps/web/.next/prerender-manifest.json`(메인 체크아웃의 이전 빌드)의 `"/ko"` 항목이 `"compute": "static"` 이고 `apps/web/.next/server/app/ko.meta` 가 `x-nextjs-prerender: 1` 이며 `ko.html` 이 있습니다. worktree 에는 `.next` 가 없어 이 빌드가 어느 커밋인지는 모릅니다.
- 증거 2: `app/[locale]/page.tsx` 는 `headers`, `cookies`, `connection`, `dynamic`, `revalidate` 를 쓰지 않습니다. `app/[locale]/layout.tsx` 는 `generateStaticParams` 로 켜진 언어마다 정적 페이지를 만듭니다. `app/**` 에서 `connection(`, `force-dynamic`, `export const revalidate` 는 없습니다(`revalidatePath` 만 `actions.ts` 에 있습니다). 약관 화면은 `headers()`(`cf-ipcountry`) 때문에 이미 동적입니다.
- 증거 3(Next 16 문서): `connection.md` 는 `cookies`·`headers` 를 안 쓰지만 `new Date()` 처럼 요청마다 달라지는 출력에 `connection()` 을 쓰라고 합니다. `caching-without-cache-components.md` 에 따르면 `cacheComponents` 를 안 켠 이 프로젝트에서 `export const dynamic = "force-dynamic"` 도 유효합니다. `connection()` 을 고른 이유는 문서가 이 용도로 직접 가리키기 때문입니다. `preventing-flash-before-hydration.md` 는 루트 레이아웃에서 요청 데이터를 읽으면 앱 전체가 프리렌더에서 빠진다고 적습니다.
- 반증을 찾아본 결과: 운영 Worker 가 정적 페이지를 요청마다 다시 그리는지(`open-next.config.ts` 는 증분 캐시를 안 붙인 기본 설정)는 확인하지 못했습니다. 다시 그린다면 서버 날짜 판정이 우연히 맞을 수 있습니다. 그 동작에 기대지 않습니다.
- 하이드레이션: 서버 컴포넌트가 한 번 판정해 문자열을 내리고 클라이언트 컴포넌트는 날짜를 읽지 않습니다. 서버와 브라우저가 같은 문자열을 내야 한다는 규칙을 구조로 지킵니다.

### task 문장과 코드가 어긋난 곳

- 계약 내용 화면이 보이는 대상: task 는 "구매한 사람 본인에게만"이고 코드는 결과를 만든 브라우저(서명 쿠키 `own_<id>`)에서만입니다. 링크를 받은 사람은 구매 기록이 보여도 계약 내용 화면은 못 봅니다. 쿠키가 없는 다른 기기나 브라우저에서는 구매한 본인도 못 봅니다. 문장은 "결과를 만든 브라우저에서만"으로 썼습니다.
- 결제 정보를 저장하지 않는다는 것: 서버 코드에 참조가 없는 것은 확인했습니다. 포트원과 KG이니시스가 그 정보를 얼마나 보관하는지는 코드로 알 수 없어 문장에 쓰지 않았습니다.
- 환불 뒤 다시 잠기는 동작: 코드에 없습니다. TASK-4 의 동작이라는 task 문장을 따라 정책에 적었고 미결 사안에 올렸습니다.
- 결제 수단: `payMethod: "CARD"` 로 결제창을 열지만 KG이니시스 채널은 `channelKey` 설정 값이라 코드에서 PG 이름을 확인할 수 없습니다(brief Q1 이 포트원 V2 + KG이니시스로 정했습니다). 약관에 결제 수단 이름은 쓰지 않습니다.
- 거래번호: 계약 내용 화면의 "거래번호"는 `paymentId`(우리가 만들어 포트원에 넘기는 결제 아이디)입니다. 포트원이 준 `transactionId` 는 구매 기록에 따로 저장됩니다. 처리방침 항목에는 "결제 아이디"와 "결제대행사 거래번호"로 둘을 나눠 적었습니다.

### 뜻이 바뀐 문장 목록 (PR 본문에 그대로 옮깁니다)

문장은 `KR.ko.json` 에 이대로 넣습니다. "전"이 없는 항목은 추가입니다. 「」 안은 절 제목입니다.

1. 이용약관 · 「유료 콘텐츠」 · 추가(둘째 문단 뒤)
   - 후: "결제는 결제대행사 포트원(PortOne)을 거쳐 KG이니시스가 처리합니다. 결제창을 열려면 결제자 이름, 휴대폰 번호, 이메일이 필요하며 이 정보는 개인정보처리방침에 적은 대로 다룹니다."
   - 뜻: 실제 결제대행사와 결제 때 받는 정보를 약관에 처음 적습니다. 근거: brief Q1, `CheckoutForm.tsx`.
2. 이용약관 · 「유료 콘텐츠」 · 추가(위 문단 뒤)
   - 후: "결제가 끝나면 계약 내용 화면이 나옵니다. 상호, 상품, 결제 금액, 결제 시각, 거래번호, 제공 방법, 청약철회 조건, 문의처가 담겨 있으며 인쇄하거나 PDF로 저장할 수 있습니다. 이 화면은 결과를 만든 브라우저에서만 보이고 결과 링크를 받은 사람에게는 보이지 않습니다."
   - 뜻: 결제 직후 계약 내용 교부를 약속합니다. 노출 대상은 task 문장("구매한 사람 본인")이 아니라 코드를 따랐습니다. 근거: `receipt.ts`, `ownership.ts`, `PurchaseReceipt.tsx`.
3. 이용약관 · 「유료 콘텐츠」 · 다섯째 문단 교체
   - 전: "결제 수단이 연결되기 전까지는 요금을 받지 않고 리포트를 열어 드립니다. 이 기간에 연 리포트에는 나중에도 요금을 청구하지 않습니다."
   - 후: "결제를 시작하기 전에 무료로 열어 드린 리포트에는 요금을 청구하지 않습니다."
   - 뜻: "지금은 무료로 연다"는 현재 상태 서술을 지우고 청구하지 않는다는 약속만 남깁니다.
4. 이용약관 · 「약관의 변경」 · 적용 문장 교체와 문단 추가
   - 전: "이 약관은 2026년 9월 25일부터 적용합니다."
   - 후: "이 약관은 2026년 10월 23일부터 적용합니다." 그리고 "2026년 10월 23일에 바뀐 내용: 유료 리포트를 결제대행사 포트원과 KG이니시스를 거쳐 결제한다는 점과 결제창에 필요한 정보와 결제 뒤 계약 내용 화면을 「유료 콘텐츠」 절에 더했습니다. 결제를 시작하기 전에 연 리포트에 관한 문장은 지금 상태를 말하던 것에서 청구하지 않는다는 약속으로 고쳤습니다. 바꾸는 이유는 이 날부터 유료 리포트의 결제를 받기 때문입니다. 나머지 내용은 같습니다."
   - 뜻: 적용일 변경(임시값)과 바뀐 내용·이유 고지입니다(약관 「약관의 변경」이 약속한 항목).
5. 처리방침 · 「처리하는 개인정보 항목」 · 결제 줄 교체
   - 전: "유료 리포트를 열면: 상품, 금액, 연 시각, 결제대행사 거래번호(결제를 연결한 뒤)."
   - 후: "유료 리포트를 결제하면: 상품, 금액, 결제 시각, 결제 아이디, 결제대행사 거래번호."
   - 뜻: 결제 전 조건("결제를 연결한 뒤")을 지우고 저장하는 값 하나(결제 아이디)를 밝힙니다.
6. 처리방침 · 「처리하는 개인정보 항목」 · 추가(위 줄 뒤)
   - 후: "결제창에 입력하는 정보: 결제자 이름(닉네임을 써도 됩니다), 휴대폰 번호, 이메일. 교차운세 서버에는 저장하지 않으며 결제대행사로만 넘깁니다."
   - 뜻: 결제 때 받는 정보 세 가지가 처음 수집 항목에 들어갑니다. 근거: `CheckoutForm.tsx`(`name` 속성 없음), `app/actions.ts` 와 `lib/payment/*` 에 참조 없음.
7. 처리방침 · 「처리하는 개인정보 항목」 · 마지막 줄 교체
   - 전: "이름, 연락처, 주소, 주민등록번호는 받지 않습니다."
   - 후: "주소와 주민등록번호는 받지 않습니다. 이름과 연락처도 결제창에 입력하는 정보 말고는 받지 않습니다."
   - 뜻: 결제자 이름·휴대폰 번호 수집과 부딪히던 부정문을 고칩니다(task 에 없던 개정).
8. 처리방침 · 「처리 목적과 근거」 · 추가(첫 문단 뒤)
   - 후: "결제창에 입력하는 결제자 이름, 휴대폰 번호, 이메일은 결제창을 열고 결제를 처리하는 데만 쓰입니다."
   - 뜻: 새 수집 항목의 목적입니다. 근거 조항 문장(제15조 제1항 제4호)은 바꾸지 않았습니다.
9. 처리방침 · 「보유 기간과 파기」 · 추가(구매 기록 문단 뒤)
   - 후: "결제창에 입력하는 결제자 이름, 휴대폰 번호, 이메일은 교차운세가 저장하지 않으므로 따로 보관하지 않습니다."
   - 뜻: 새 수집 항목의 보유 기간입니다.
10. 처리방침 · 「처리 위탁」 · 셋째 문단 교체
    - 전: "결제를 연결하면 결제대행사를 이 목록에 더합니다."
    - 후: "포트원(PortOne)과 KG이니시스에 결제창 제공과 결제 처리를 맡깁니다. 결제창에 입력한 결제자 이름, 휴대폰 번호, 이메일이 이 두 곳으로 넘어가며 교차운세 서버에는 저장되지 않습니다."
    - 뜻: 예고를 사실 문장으로 바꾸고 위탁받는 자와 업무를 밝힙니다. 위탁이냐 제3자 제공이냐는 미결 사안입니다.
11. 처리방침 · 「처리방침의 변경」 · 적용 문장 교체와 문단 교체
    - 전: "이 방침은 2026년 10월 9일부터 적용합니다." 와 "2026년 10월 9일에 바뀐 내용: …" 문단
    - 후: "이 방침은 2026년 10월 23일부터 적용합니다." 그리고 "2026년 10월 23일에 바뀐 내용: 결제창에 입력하는 결제자 이름, 휴대폰 번호, 이메일을 처리 항목과 처리 목적에 더하고 포트원과 KG이니시스를 처리 위탁에 더했습니다. 이름과 연락처를 받지 않는다는 문장은 이에 맞춰 고쳤습니다. 결제를 시작하기 전의 상태를 적었던 문구도 고쳤습니다. 바꾸는 이유는 이 날부터 유료 리포트의 결제를 받기 때문입니다. 나머지 내용은 같습니다."
    - 뜻: 적용일(임시값)과 바뀐 내용 고지입니다. 10월 9일 문단은 지우지 않고 「바뀌기 전 방침 보기」의 2026-10-09 판 안에 그대로 남습니다.
12. 환불 정책 · 「환불 방법」 · 첫 문단 교체
    - 전: "문의 메일({email})로 결과 주소와 결제 시각을 적어 보내 주세요. 보낸 날에 청약철회의 효력이 생깁니다."
    - 후: "문의 메일({email})로 결과 주소와 거래번호를 적어 보내 주세요. 거래번호는 결제가 끝나면 나오는 계약 내용 화면에 있습니다. 거래번호를 모르면 결제 시각을 적어 주세요. 보낸 날에 청약철회의 효력이 생깁니다."
    - 뜻: 운영자가 결제 아이디 하나로 취소하므로 요청에 거래번호를 받습니다(brief C4).
13. 환불 정책 · 「환불 방법」 · 둘째 문단 교체
    - 전: "요청을 받은 날부터 3영업일 안에 환불하거나 결제대행사에 결제 취소를 요청합니다. 늦어지면 늦어진 기간에 대해 연 15%의 지연배상금을 드립니다."
    - 후: "요청을 받은 날부터 3영업일 안에 결제대행사 포트원을 거쳐 결제를 취소합니다. 늦어지면 늦어진 기간에 대해 연 15%의 지연배상금을 드립니다."
    - 뜻: "환불하거나 취소를 요청"에서 "포트원을 거쳐 결제를 취소"로 처리 방식을 구체화합니다. 3영업일과 지연배상금은 그대로입니다.
14. 환불 정책 · 「환불 방법」 · 추가(셋째 문단 뒤)
    - 후: "환불이 끝나면 그 리포트는 다시 잠깁니다. 다시 보려면 새로 결제해야 하며 계약 내용 화면도 더는 나오지 않습니다."
    - 뜻: 환불 뒤 이용 제한을 처음 밝힙니다. TASK-4 의 동작이라는 task 문장을 따랐고 코드에는 아직 없습니다(미결 사안).
15. 환불 정책 · 「결제 연결 전」 → 「결제를 시작하기 전에 연 리포트」
    - 전: 제목 "결제 연결 전", 문단 "지금은 결제 수단이 연결되지 않아 요금을 받지 않습니다. 이 기간에 연 리포트에는 나중에도 요금을 청구하지 않습니다."
    - 후: 제목 "결제를 시작하기 전에 연 리포트", 문단 "결제를 시작하기 전에 무료로 열어 드린 리포트에는 요금을 청구하지 않습니다."
    - 뜻: 현재형 상태 서술을 지우고 청구하지 않는다는 약속만 과거형으로 남깁니다.
16. 환불 정책 · 새 절 「정책의 변경」(맨 끝)
    - 후: "이 정책은 2026년 10월 23일부터 적용합니다. 바뀌기 전 정책도 이 페이지에서 볼 수 있게 둡니다." 와 "2026년 10월 23일에 바뀐 내용: 환불 요청에 거래번호를 적는 방법과 결제대행사를 거친 결제 취소와 환불한 리포트가 다시 잠긴다는 점을 「환불 방법」 절에 적었습니다. 무료로 열어 드린 리포트에 관한 절은 요금을 청구하지 않는다는 약속만 남기고 고쳤습니다. 바꾸는 이유는 이 날부터 유료 리포트의 결제를 받기 때문입니다. 나머지 내용은 같습니다."
    - 뜻: 환불 정책에는 적용일 문장이 없었습니다. task 2절 "적용일과 개정일을 바꾼다"를 이행하려면 적용일 문장이 필요해 절을 더합니다.

공지 띠 문구(`terms.notice`): `message` "이용약관, 개인정보처리방침, 취소·환불 정책이 {date}부터 바뀝니다. 이 날부터 유료 리포트 결제를 받기 때문입니다." `linkLabel` "바뀌는 약관 보기".

### 못 한 확인과 사람이 할 확인

- 연기 테스트(`corepack pnpm dev` 뒤 `scripts/smoke.mjs`)는 무인 환경에서 돌릴 수 없어 V3 를 날짜 주입 렌더 테스트로 대신합니다. PR 본문에 그 사실을 적습니다. 서버 시계로 켜고 끄는 배너라 연기 테스트로 날짜를 맞출 방법도 없습니다(시험용 뒷문을 만들지 않기로 했습니다).
- 사람이 할 확인(TASK-6 배포 전): 상수 `TERMS_EFFECTIVE_DATE` 를 오늘+3일로 잠시 바꿔 `corepack pnpm dev` 로 첫 화면의 띠와 `/legal/terms` 의 "바뀌기 전 약관 보기" 펼침을 보고 되돌립니다. 375px 폭에서 띠가 두 줄로 접혀도 링크가 44px 이상인지 문구가 넘치지 않는지 봅니다.
- `docs/legal-launch-checklist.md` 와 `docs/architecture.md` 같은 살아 있는 문서는 이 task 에서 고치지 않습니다. 약관 판 JSON 의 선택 필드(`previousLabel`, `previous`, `notice`)와 첫 화면이 동적이 된 점은 머지 뒤 `/document-release` 가 반영합니다.
- 적용일 임시값과 방문 통계 질문은 사용자 확정 전까지 열려 있습니다.
- 「4. 검증 매핑」의 V1 문구는 원문의 "있고," 쉼표 둘만 문체 훅(연결어미 뒤 쉼표) 때문에 뺐습니다. 낱말은 task 원문과 같습니다.
