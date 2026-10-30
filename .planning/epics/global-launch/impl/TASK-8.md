<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-29
last-reviewed: 2026-10-29
status: active
epic-key: global-launch
task-id: TASK-8
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/tasks/TASK-8.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-8 영어 화면의 약관 세 페이지가 공통 영어 판 GLOBAL.en 하나를 읽고 환불 정책에 결제 통화 그대로 환불 문장을 둔다

## 판정 요약

- 만드는 것: `/en/legal/{terms,privacy,refund}` 가 접속 나라와 무관하게 새 판 `GLOBAL.en.json`(영어 약관 셋)을 읽습니다. 본문은 `ux.global_launch.05.legal_body` 컨테이너 하나에 담깁니다. 환불 정책 끝에는 영어 열어보기 절과 결제 통화 그대로 환불 문장이 붙습니다. 이용약관 끝에는 준거법 문장이 붙습니다. 스텁인 `pickLegalEdition`·`legalHref`·`COMMON_ENGLISH_LEGAL_MESSAGES`·`CommonEnglishLegalParts` 의 몸체를 채웁니다. 로케일 ko 의 판 고르기와 렌더는 그대로입니다.
- 지금 판정할 것:
  1. 이용약관 영어 판에서 한국어 판의 「준거법과 재판 관할」 절(KR.ko.json 87~91행)을 옮기는 방식. ADR-0014 N절은 "한국어 판에 있으면 옮긴다"인데 UX-05 는 준거법 문장을 `GoverningLawClause` 로 따로 붙입니다. 둘 다 두면 준거법 문장이 두 번 나옵니다. 이 문서는 JSON 에 「Jurisdiction」 절로 재판 관할 문장(이용자 주소지 관할 법원)만 옮깁니다. 준거법 문장은 `GoverningLawClause` 한 곳에만 둡니다. ADR N절의 "옮긴다"를 절 단위가 아니라 문장 단위로 읽은 안입니다 (task V·brief 와 다르게 가는 결정은 아니지만 ADR 읽기가 갈립니다).
  2. 영어 판 결제 설명 문장의 결제대행사 이름. KR.ko 는 "포트원·KG이니시스"를 적습니다. 영어 판은 대행사 이름을 적지 않고 "our payment provider" 로 씁니다. 국가별 대행사는 이 task 범위 밖이라 없는 것을 단정하지 않으려는 선택입니다. 운영자가 TASK-11 체크리스트에서 확인합니다.
  3. `pickLegalEdition` 의 ko 반환값 형식. ADR-0014 6절은 반환형이 `string` 이라는 것만 정합니다. 이 문서는 ko 에서 `editionFor(...)` 가 있으면 `` `${country}.${locale}` ``(예: `"KR.ko"`) 를 돌려줍니다. 형식은 `OPEN_STEP_LEGAL_EDITION` 과 같습니다. 판이 없으면 `""` 입니다.
  4. `legalDocs`·`findLegal` 이 `locale === "en"` 이면 `GLOBAL.en` 문서를 돌려주도록 `lib/legal.ts` 를 고칩니다. 그 결과 사이트맵·alternates(`server/seo/public-pages.ts`, `page-seo.ts`)가 en 약관 경로를 새로 내보냅니다. 의도한 효과지만 task 2번 범위에는 적히지 않은 파급입니다.
- 남은 위험:
  - 한국어 약관·개인정보처리방침의 영어 판은 법적 문장입니다. 이 task 는 법률 검토를 하지 않습니다(non-goal). 운영자가 TASK-11 에서 봅니다. 영어 판이 한국어 판과 뜻이 어긋나도 테스트로 못 잡습니다.
  - `ui.legalPage`(제목 아래 「최종 수정」 문구와 사업자 정보 카드 라벨)의 en 값과 `BUSINESS` 필드(한글 상호·주소)는 `legal_body` 밖입니다. TC-027 의 한글 0 단언에 안 걸립니다. 이 task 는 건드리지 않습니다. en 화면에 한글이 남을 수 있으니 워커가 렌더 결과로 확인해 Notes 에 적습니다.
  - 이 세션은 Bash 가 거부돼 `verify_gate_mapping.py` 를 못 돌렸습니다. 게이트 배정은 손으로 세 값(integration·static·unit)만 썼습니다. 오케스트레이터가 한 번 돌려 `GATE_MAPPING=green` 을 봅니다.
  - 공용 심볼 `legalDocs`·`findLegal` 의 호출자는 5개 파일 이하입니다(5절).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 준거법 문장과 한국어 판 「준거법과 재판 관할」 절의 중복 처리(위 1번) | 오케스트레이터(승인) | 이 문서의 「관할만 옮김」 안을 받거나 다른 안을 정한다 |
| 영어 판 약관의 결제대행사 이름 표기(위 2번) | 운영자(TASK-11) | 대행사 이름을 넣을지 확인한다 |

## 1. 가정·전제

- A1: `GLOBAL.en.json` 은 `KR.ko.json` 과 같은 배열 꼴입니다(`slug`·`title`·`description`·`updatedAt`·`intro`·`sections[{heading,paragraphs[]}]`). 문서는 `terms`·`privacy`·`refund` 셋이고 `commerce` 는 없습니다(task 2번 "문서 셋"). 「이전 판」(`previous`·`previousLabel`·`notice`)은 두지 않습니다(UX-05 default, task N절).
- A2: 영어 판은 KR.ko 현재 판(terms·refund 2026-10-23, privacy 2026-11-06)을 영어로 옮긴 것입니다. 새 개인정보 항목을 더하지 않습니다(ADR-0014 N절). 한국 법 조항 인용(전자상거래법 제17조 등)은 영어 판에 옮기지 않습니다. 환불 기간은 open-step 영어 문구(`clauseRefundWindow`, KST 기준 7일)와 어긋나지 않게 씁니다.
- A3: 영어 판 refund 문서의 「리포트가 열리는 때」·「청약철회가 제한되는 경우」 절은 한국어의 옛 문장("결제가 끝나는 즉시 열립니다")을 옮기지 않습니다. 열어보기 시작은 `OpenStepTermsSection` 의 영어 조항(Open report 를 누를 때 제공 시작)이 맡습니다. JSON 은 그와 모순되지 않는 문장만 둡니다. 모순 여부는 단위 테스트가 옛 문장 뜻의 영어 표현("immediately after payment" 류)을 금지어로 걸어 봅니다.
- A4: 문의 방법 문장은 `{email}` 자리표시자를 씁니다. `legalDocs()` 의 `fmt` 가 `CONTACT_EMAIL` 로 채웁니다. `getRefundContact()` 도 `CONTACT_EMAIL` 이라 같은 값입니다(TC-046 은 값이나 `{email}` 둘 중 하나를 허용). 문장에 값을 박지 않습니다.
- A5: 컨테이너 대안 판단은 해당 없음. 새 화면이 아니라 기존 라우트 `[locale]/legal/[slug]` 의 본문 컨테이너에 Key 를 다는 변경입니다.
- A6: `COMMON_ENGLISH_LEGAL_MESSAGES` 는 `global-en-clauses.json` 을 import 해 그대로 씁니다. 상수와 JSON 이 "엄격히 같은 값"이어야 하므로 값을 두 곳에 적지 않습니다. 영어 문구 원문은 `integration_test/acceptance/global-launch/support/keys.ts` 의 `SPEC_EN.legal`(140~152행)이고 워커는 글자 그대로 옮깁니다. JSON 키는 `COMMON_ENGLISH_LEGAL_MESSAGES` 와 같은 이름·중첩입니다: `openTerms{heading,clauseOpenStart,clauseRefundWindow,clauseTocPreview}` · `refundSameCurrency` · `governingLawHeading` · `governingLaw`.
- A7: Next 16·Workers 규칙. JSON 은 정적 import 로 읽습니다(`node:fs` 안 씀). import 경로에 `.js` 를 안 붙입니다. 약관 페이지는 이미 `headers()` 를 읽어 요청마다 그려집니다. en 은 `cf-ipcountry` 값을 쓰지 않습니다.
- A8: 순환 import 방지. `editions.ts` 가 `@/lib/legal` 의 `editionFor` 를 가져옵니다(한 방향). `lib/legal.ts` 는 `editions.ts` 를 가져오지 않고 `locale === "en"` 을 직접 검사합니다. 두 곳의 "en 이면 공통 판" 규칙은 단위 테스트(batch 4)가 `legalDocs("en", c)` 와 `pickLegalEdition` 이 같은 판을 가리키는지로 묶습니다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/i18n/legal/GLOBAL.en.json` | 신규 | 공통 영어 판 문서 셋(terms·privacy·refund). 한글 0. 문의 문장에 `{email}` | read |
| `apps/web/i18n/legal/global-en-clauses.json` | 신규 | 열어보기 영어 조항·환불 통화 문장·준거법 문구. 상수와 같은 값 | read |
| `apps/web/components/global-launch/common-english-legal.ts` | 수정 | 스텁 값을 JSON 에서 읽도록 채움 | read |
| `apps/web/i18n/legal/editions.ts` | 수정 | `pickLegalEdition`·`legalHref` 몸체 | read |
| `apps/web/components/open-step/OpenStepTermsSection.tsx` | 수정(필요할 때만) | 선택 prop `children` 은 이미 `clause_toc_preview` 뒤에 렌더됨(53행). 코드 변경이 필요 없으면 손대지 않고 단위 테스트로 위치만 고정 | read |
| `apps/web/components/global-launch/CommonEnglishLegalParts.tsx` | 수정 | `LegalBody`·`RefundSameCurrencySentence`·`GoverningLawClause` 몸체 | read |
| `apps/web/lib/legal.ts` | 수정 | `GLOBAL.en.json` import. `legalDocs` 가 `locale === "en"` 이면 공통 판 문서를 채워 돌려줌 | read, qmd |
| `apps/web/app/[locale]/legal/[slug]/page.tsx` | 수정 | en 이면 `LegalBody` 로 감싸고 환불·약관 끝 요소 추가. ko 갈래는 그대로 | read, qmd |
| `apps/web/lib/__tests__/globalEnLegal.test.ts` | 신규 | `GLOBAL.en.json` 구조·한글 0·옛 문장 금지·`{email}` | read |
| `apps/web/lib/__tests__/legalEditions.test.ts` | 신규 | ko `pickLegalEdition` == `editionFor`. en 여섯 값. `legalHref`. 상수와 clauses JSON 일치 | read |
| `apps/web/lib/__tests__/commonEnglishLegalParts.test.ts` | 신규 | 세 컴포넌트 Key·구조. `OpenStepTermsSection` children 위치 | read |
| `apps/web/lib/__tests__/legalPageGlobalEn.test.ts` | 신규 | en 세 페이지 × 네 나라 렌더 비교. 문서 순서. ko 회귀 | read |

확인만 하고 고치지 않는 파일(실재 확인됨):

- `apps/web/components/global-launch/__tests__/locale-screens.tsx`: `localePageElement` 의 `terms`·`privacy`·`refund` 갈래가 이미 `LegalPage` 를 부릅니다. 고칠 필요가 없으면 두고 막히면 Notes 에 적습니다.
- `apps/web/i18n/legal/refund-contact.ts`: `getRefundContact` 가 `CONTACT_EMAIL` 을 돌려줍니다.
- `apps/web/components/open-step/refund-policy-page.tsx`: `REFUND_POLICY_SLUG`·`TERMS_SLUG` 를 냅니다.
- `integration_test/acceptance/global-launch/legal-en.test.ts` 와 `eximbay-settle.test.ts`: TC-027·029·046 원천이라 수정 금지입니다.

**손대지 말 것**: `KR.ko.json`·`open-step-terms.json`·`open-step-legal.json`·`getOpenStepTermsMessages`·`getOpenStepLegalClauseMessages` 와 다른 `<국가>.<언어>.json` 판(V2, ADR-0003). `EDITIONS` 배열(기존 테스트가 이 배열을 직접 바꿔 가며 판을 끼웁니다. `legalPageEdition.test.ts` 44~56행). `GLOBAL.en` 을 여기에 넣지 않습니다. `editionFor` 의 시그니처·동작(ko 회귀 기준). 결제 화면 링크 렌더(TASK-10). 개인정보처리방침의 새 항목.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 공통 영어 판 데이터(GLOBAL.en.json) | `apps/web/i18n/legal/GLOBAL.en.json`, `apps/web/lib/__tests__/globalEnLegal.test.ts` | 이 파일의 내용이 새 판정(한글 0·옛 문장 없음·`{email}`)을 낳으므로 단위 테스트를 같이 둔다. 래퍼 게이트 |
| 2 | 판 고르기·링크·영어 문구 상수 | `apps/web/i18n/legal/editions.ts`, `apps/web/i18n/legal/global-en-clauses.json`, `apps/web/components/global-launch/common-english-legal.ts`, `apps/web/lib/__tests__/legalEditions.test.ts` | 판 고르기 판정(ko 규칙 이전)을 바꾸므로 `legalEditions.test.ts` 가 ko 회귀와 en 여섯 값을 본다. 래퍼 게이트 |
| 3 | 약관 본문 컴포넌트 | `apps/web/components/global-launch/CommonEnglishLegalParts.tsx`, `apps/web/components/open-step/OpenStepTermsSection.tsx`(필요할 때만), `apps/web/lib/__tests__/commonEnglishLegalParts.test.ts` | 컴포넌트 단독 렌더 테스트. 화면 연결은 batch 4. 래퍼 게이트 |
| 4 | 약관 페이지 연결과 en 판 선택 | `apps/web/lib/legal.ts`, `apps/web/app/[locale]/legal/[slug]/page.tsx`, `apps/web/lib/__tests__/legalPageGlobalEn.test.ts` | 화면 동작 판정(조건부 렌더 갈래)을 새로 쓰므로 렌더 비교 테스트를 같이 둔다. 래퍼 게이트 + 인수 테스트 TC-027·029·046 확인 |

batch 1 은 데이터 전용이라 화면에 보이지 않습니다. 판이 어느 화면에도 연결되지 않는 상태는 batch 4 까지입니다. 데이터가 먼저 있어야 연결이 컴파일되는 순서 때문이고 `GLOBAL.en.json` 은 큰 데이터 파일이라 단독 batch 로 둡니다. 각 batch 는 끝에서 단독으로 래퍼 게이트가 통과해야 합니다. `common-english-legal.ts` 가 JSON 을 읽으므로 batch 2 에서 JSON 과 상수를 함께 바꿉니다.

batch 별 세부:

- batch 1: 문서 셋 영어화.
  - terms 는 KR.ko 의 절 순서를 따릅니다. 「유료 콘텐츠」 절은 열어보기 기준(Open report 를 누를 때 제공 시작)으로 쓰고 옛 "결제가 끝나는 즉시" 문장은 옮기지 않습니다(A3).
  - 「준거법과 재판 관할」 절은 「Jurisdiction」 으로 이름을 바꿔 관할 문장만 둡니다(판정 1).
  - 문의 문장은 `{email}` 을 쓰고 상품 목록은 `{prices}` 자리표시자를 씁니다.
  - privacy 는 KR.ko 현재 판의 절을 그대로 영어로 옮기고 항목을 더하지 않습니다.
  - 한국 법 조항 번호는 옮기지 않습니다. 서비스명은 한글 상호 대신 "Crossfate" 로 씁니다.
  - refund 는 한국어 「환불 방법」 절의 문의 문장에 `{email}` 을 두고 "3영업일 안 취소" 같은 기한은 KR.ko 와 같은 숫자를 씁니다.
  - `updatedAt` 은 terms·refund `"2026-10-23"` 이고 privacy 는 KR.ko 현재 판의 값입니다. `previous` 가 없으면 `legalDocAt` 이 항상 현재 판으로 보므로 날짜는 표시에만 쓰입니다.
- batch 2: `pickLegalEdition({locale, country})` 는 `locale === "en"` 이면 `COMMON_ENGLISH_LEGAL_EDITION` 을 돌려줍니다. 그 외(ko)는 `editionFor(locale, country)` 의 `` `${country}.${locale}` `` 또는 `""` 입니다. `legalHref(locale, slug)` 는 `` `/${locale}/legal/${slug}` `` 입니다. `common-english-legal.ts` 는 JSON 을 `COMMON_ENGLISH_LEGAL_MESSAGES` 로 내보내고 `getCommonEnglishTermsMessages()` 가 `openTerms` 를 돌려줍니다(타입은 `CommonEnglishLegalMessages` 유지).
- batch 3:
  - `LegalBody` 는 `<div className="mt-10 space-y-8" data-ux-key={uxKeyGL("05","legal_body")}>` 입니다. 클래스는 기존 본문 div 와 같습니다.
  - `RefundSameCurrencySentence` 는 이웃 조항과 같은 클래스의 `<p data-ux-key={uxKeyGL("05","refund_same_currency")}>` 입니다.
  - `GoverningLawClause` 는 `<section>` 안에 h2(`font-display text-xl font-bold text-[var(--color-gold-soft)]`)와 `<p data-ux-key={uxKeyGL("05","governing_law")}>` 를 둡니다. h2 앞에 번호를 붙이지 않습니다.
  - `uxKeyGL` 은 `components/global-launch/ux-key.ts` 에 이미 있습니다.
  - `OpenStepTermsSection` 은 `children` 을 이미 `clause_toc_preview` 뒤 `</section>` 앞에 그립니다. 코드 변경이 없으면 파일을 포함 파일에서 빼고 테스트만 둡니다.
- batch 4:
  - `lib/legal.ts` 의 `legalDocs` 첫 줄에서 `locale === "en"` 이면 `GLOBAL.en` 문서를 기존 `fill`(`prices`·`email` 채우기)로 채워 돌려줍니다. `editionFor` 와 `termsNotice` 는 그대로입니다(첫 화면 개정 띠는 ko 전용).
  - `page.tsx` 는 `const common = locale === "en"` 으로 갈라 씁니다. `openStep` 계산은 그대로 두어 en 에서 false 입니다.
  - 본문 `div` 는 common 이면 `LegalBody` 로 아니면 기존 div 로 그립니다. 절 map 은 공유합니다(분기 중복 금지).
  - `doc.slug === "refund" && common` 이면 `<OpenStepTermsSection messages={getCommonEnglishTermsMessages()}>` 안에 `<RefundSameCurrencySentence text={COMMON_ENGLISH_LEGAL_MESSAGES.refundSameCurrency} />` 를 넣습니다.
  - `doc.slug === "terms" && common` 이면 본문 마지막에 `<GoverningLawClause heading=… text=… />` 를 둡니다.
  - `previous` 가 없어 「이전 판」 접힘은 따로 막지 않아도 안 나옵니다. `generateMetadata`·nav 는 `findLegal`·`legalDocs` 가 en 을 돌려주므로 추가 변경이 없습니다.

## 4. 검증 매핑

실행 명령은 전 batch 공통이고 워커는 이 래퍼만 부릅니다: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/global-launch` (내부: install, test --exclude acceptance, typecheck, lint, build). 인수 테스트의 원 명령은 `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-(027|029|046)"` 입니다. 워커가 래퍼 외 명령을 못 부르면 같은 내용을 래퍼가 도는 단위 테스트(batch 1~4 의 `*.test.ts`, acceptance 밖)로 덮습니다. 인수 실행은 오케스트레이터와 CI(CIC-0002)에 넘깁니다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 2, 3, 4 | integration | `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-(027\|029\|046)"` 통과. 027: 세 페이지 × US·SG·JP·KR `legal_body` HTML 같음·한글 0. `pickLegalEdition` 여섯 값 `'GLOBAL.en'`. `GLOBAL.en.json` 한글 0. 029: `global-en-clauses.json` == `COMMON_ENGLISH_LEGAL_MESSAGES`. 열어보기 시작·환불 기간·결제 통화 문장 문서 순서. 046: `KR.ko.json`·`GLOBAL.en.json` 환불 본문에 문의처 값이나 `{email}` | `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-(027\|029\|046)"` 이 통과한다(세 페이지 × 네 나라 `legal_body` HTML 같음·한글 0, `pickLegalEdition` 여섯 값 `'GLOBAL.en'`, `GLOBAL.en.json` 문자열 한글 0, `global-en-clauses.json` 과 상수 같음, 열어보기 시작·환불 기간·결제 통화 문장과 문서 순서, 두 판 본문에 문의처 값). TC-046 은 TASK-4 의 결제 미확인 단언까지 이 PR 에서 모두 green 이다. |
| V1 (단위 보강) | 1, 2, 3, 4 | unit | `globalEnLegal.test.ts`: 문서 셋 slug 3개·문자열 한글 0·`previous` 없음·refund 에 `{email}`. `legalEditions.test.ts`: en × (US·SG·JP·KR·null·"DE") == `"GLOBAL.en"`. clauses JSON toStrictEqual 상수. `commonEnglishLegalParts.test.ts`: 세 Key 요소. `children` 이 `clause_toc_preview` 뒤. `legalPageGlobalEn.test.ts`: en 세 페이지 × 네 나라 `legal_body` 안쪽 HTML 같음·한글 0. 환불에서 `clause_open_start` < `clause_refund_window` < `clause_toc_preview` < `refund_same_currency`. 약관에서 `governing_law` 가 마지막 절. 문서 본문에 `CONTACT_EMAIL` 포함 | 위 V1 문구와 같다(래퍼가 인수 테스트를 못 덮는 경우의 대체 증거) |
| V2 | 1, 2, 4 | static | `git diff origin/epic/global-launch...HEAD -- apps/web/i18n/legal/KR.ko.json apps/web/i18n/legal/open-step-terms.json apps/web/i18n/legal/open-step-legal.json` 이 비어 있다. `git diff --name-only origin/epic/global-launch...HEAD -- 'apps/web/i18n/legal/*.json'` 이 `GLOBAL.en.json`·`global-en-clauses.json` 둘뿐이다 | `git diff origin/epic/global-launch...HEAD -- apps/web/i18n/legal/KR.ko.json apps/web/i18n/legal/open-step-terms.json apps/web/i18n/legal/open-step-legal.json` 이 비어 있고 다른 `<국가>.<언어>.json` 판 파일도 diff 에 없다. 로케일 ko 의 `pickLegalEdition` 결과가 지금 `editionFor` 와 같은지 보는 단위 테스트가 CIC-0001 테스트 명령에서 통과한다. |
| V2 (단위) | 2 | unit | `legalEditions.test.ts`: 국가 KR·JP·TW·US·null·XX 각각 `pickLegalEdition({locale:"ko",country})` 가 `editionFor("ko",country)` 의 `` `${country}.${locale}` `` 와 같다. `editionFor` 가 undefined 면 `""` 다. `EDITIONS` 를 건드리지 않는다 | 로케일 ko 의 `pickLegalEdition` 결과가 지금 `editionFor` 와 같은지 보는 단위 테스트가 CIC-0001 테스트 명령에서 통과한다. |
| V3 | 1, 2, 3, 4 | static | 각 batch 끝에서 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/global-launch` 종료 코드 0(install·test·typecheck·lint·build 순). 기존 open-to-unlock 약관 TC·`legalPageEdition.test.ts`·`legalPageRefundSection.test.ts`·`legal.test.ts` 가 실패하지 않는다 | CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이고 CIC-0002 명령에서 base 에서 통과하던 테스트(open-to-unlock 약관 TC 포함)가 하나도 실패하지 않는다. |

UX-global-launch-05(brief 5.5) 대조: Key 3개(`legal_body`·`refund_same_currency`·`governing_law`)와 default·terms 상태를 그대로 따릅니다. default 는 `legal_body` 안에 열어보기 시작, 환불 기간, 목차 미리 보기, 결제 통화 문장이 이 순서이고 「이전 판」이 없습니다. terms 는 준거법 문장이 다른 조항 뒤에 있고 머리말이 `Governing law` 입니다. brief 에 없는 것은 더하지 않았습니다. 다르게 가는 곳은 판정 요약 1번(약관 JSON 의 「Jurisdiction」 절 하나)과 2번뿐입니다. 화면 상태 `na:`(loading·empty·error·offline)는 해당 없고 없는 slug 는 기존 `notFound()` 그대로입니다.

디자인/UI 명세 표(요소·배치·Key):

| 요소 | 배치 | Key | 비고 |
|---|---|---|---|
| 지금 판 본문 컨테이너 | 제목·intro 아래 기존 `mt-10 space-y-8` 자리 | `ux.global_launch.05.legal_body` | en 세 페이지 공통 |
| 열어보기 절(제목+조항 3) | 환불 정책 본문 마지막 절 | `ux.open_to_unlock.03.open_terms*` 기존 Key | 영어 문구 |
| 결제 통화 그대로 환불 문장 | 열어보기 절 안 `clause_toc_preview` 뒤 | `ux.global_launch.05.refund_same_currency` | |
| 준거법 절 | 이용약관 본문 마지막 | `ux.global_launch.05.governing_law`(문장) | h2 `Governing law` |

## 5. 리스크·트레이드오프

- 리스크: 공용 심볼 fan-in. `legalDocs` 호출자는 `app/[locale]/legal/[slug]/page.tsx`(2곳)와 `server/seo/public-pages.ts` 71행과 테스트들입니다. `findLegal` 호출자는 `page.tsx` 와 `server/seo/page-seo.ts`(49·88행)입니다. 호출자 소스 파일은 5개 이하입니다. 동작이 바뀌는 입력은 `locale === "en"` 뿐입니다(ko·ja 등은 같고 `legal.test.ts` 76행 `legalDocs("ja")` 가 `[]` 인 것도 유지). graphify skip 사유: worktree 에서 graphify MCP 가 hook 으로 막혀 단일 디렉토리 Grep 으로 호출자를 셌습니다. 대조군으로 `editionFor` 도 같은 Grep 으로 세어 page.tsx·legal.ts·legal.test.ts 호출을 확인했습니다.
- 대응: `public-pages.ts` 가 en 약관을 사이트맵에 올리는 효과는 `isLocaleEnabled('en')` 스위치(GLOBAL_LAUNCH) 뒤에서만 의미가 있습니다. batch 4 테스트에 `legalDocs("en")` 이 세 slug 를 돌려주는 단언을 둡니다. `server/seo` 테스트가 깨지면 워커가 기대값만 en 약관을 포함하도록 고치되 먼저 Notes 에 알립니다.
- 리스크: `legalPageEdition.test.ts` 등은 `EDITIONS` 를 직접 바꾸고 `LegalPage` 를 ko 로 부릅니다. 대응: `EDITIONS`·`editionFor` 를 안 바꾸고 `page.tsx` 의 새 갈래는 `locale === "en"` 에서만 켜집니다. base 에서 통과하던 단위·인수 테스트가 그대로 통과해야 합니다(V3).
- 리스크: `LegalBody` 가 기존 본문 div 와 클래스가 다르면 en 과 ko 의 모양이 갈립니다. 대응: 같은 클래스 `mt-10 space-y-8` 를 씁니다.
- 리스크: `GLOBAL.en.json` 은 diff 가 200줄을 넘을 수 있습니다. 대응: 데이터 파일 예외로 단독 batch 1 에 둡니다. `global-en-clauses.json` 은 작습니다.
- 트레이드오프: 영어 판을 `EDITIONS` 에 넣지 않고 `locale === "en"` 갈래로 둡니다. 기존 테스트가 `EDITIONS` 순서·길이를 단언하기 때문입니다. `GLOBAL.en` 은 나라 × 언어 판이 아니라 접속 나라와 무관한 판이라 ADR-0014 의 "접속 나라를 보지 않는다"와도 맞습니다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있으면 `_N/A_` 로 채우지 않는다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1(데이터 부분: JSON 한글 0·문의처 `{email}`) 충족 · unit apps/web/lib/__tests__/globalEnLegal.test.ts, 래퍼 green. 렌더 비교·pickLegalEdition 은 batch 2~4 몫이라 not-yet. V2 static: KR.ko.json 등 미변경(batch 1 은 신규 JSON 하나). V3 static 래퍼 green | skip: 신규 데이터 파일과 테스트뿐, export 심볼 변경 없음 | JSON 제목에 한글 `이용약관` 을 잠시 넣음 → 래퍼 red(`모든 문자열에 한글이 없다` 실패) → 원복 후 green | 테스트: apps/web/lib/__tests__/globalEnLegal.test.ts ← V1 — 케이스 7개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (데이터 불변식 검사라 다섯 종류 밖, V1 단위 보강 줄 지목)<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V1 단위 보강 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1(pickLegalEdition 여섯 값·clauses JSON == 상수 부분) 충족 · unit apps/web/lib/__tests__/legalEditions.test.ts, 래퍼 green. 렌더 비교·인수 TC-027·029 렌더 단언은 batch 3~4 몫이라 not-yet. V2(단위) 충족 · unit legalEditions.test.ts(ko 여섯 나라 == editionFor). V2 static: KR.ko.json·open-step 계열 JSON 미변경. V3 static 래퍼 green | editions.ts: pickLegalEdition·legalHref 는 스텁 몸체 채움(시그니처 불변). 호출자: 인수 테스트·TASK-10 이후 결제 화면 예정, 현 소스 호출 없음(Grep). common-english-legal.ts 는 값 채움, 시그니처 불변. graphify skip: worktree 에서 MCP 차단 | 원본 en 갈래 줄을 잠시 지움 → 래퍼 red(en 여섯 값 케이스 6개 `expected '' to be 'GLOBAL.en'` 실패) → 복구 후 green | 테스트: apps/web/lib/__tests__/legalEditions.test.ts ← V1, V2 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 2·화면 동작 0 (en 갈래 우선 판정, 나라 null·미등록 나라 처리, 링크 문자열은 판정 아님)<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개(it.each 는 한 시나리오), 상수-JSON 일치와 링크 형식은 인수 TC-029·028 이 요구하는 값이라 대응 V1 지목<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1(Key 3개·children 위치 부분) 충족 · unit apps/web/lib/__tests__/commonEnglishLegalParts.test.ts, 래퍼 green. 세 페이지 렌더 비교는 batch 4 몫. V3 static 래퍼 green | LegalBody·RefundSameCurrencySentence·GoverningLawClause 는 스텁 몸체 채움(시그니처 불변). 호출자는 batch 4 의 page.tsx 하나뿐. graphify skip: worktree 에서 MCP 차단 | LegalBody 의 Key 를 `legal_bodyX` 로 잠시 바꿈 → 래퍼 red(`본문 컨테이너를 그리면 자식이 legal_body Key 안에 들어간다` 실패) → 원복 후 green | 테스트: apps/web/lib/__tests__/commonEnglishLegalParts.test.ts ← V1 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 3 (Key 부착과 children 위치)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V1 단위 보강 줄 지목<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1(렌더 비교·문서 순서·준거법 위치·문의 메일 부분) 충족 · unit apps/web/lib/__tests__/legalPageGlobalEn.test.ts, 래퍼 green. V1 integration 충족 · 원 명령 `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-(027|029|046)"` 에서 3건 모두 통과(2026-10-29, 시험 고침 PR #236 이 든 head f611437 에서 다시 돌림). V2 static: KR.ko.json·open-step 계열 JSON 미변경. V3 static 래퍼 green(public-pages 기대값 3곳 고침) | legalDocs·findLegal: 동작이 바뀌는 입력은 locale en 뿐. 소스 호출자 4개 파일(page.tsx, server/seo/public-pages.ts, page-seo.ts, legal.ts 자신), Grep 단일 디렉터리로 셈. graphify skip: worktree 에서 MCP 차단 | page.tsx 의 `common = locale === "en"` 를 `"xx"` 로 잠시 바꿈 → 래퍼 red(새 테스트 5건 실패: 본문 컨테이너 없음, 문장 순서, 준거법) → 원복 후 green | 테스트: apps/web/lib/__tests__/legalPageGlobalEn.test.ts ← V1 — 케이스 7개(it.each 3개 포함) / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 0·화면 동작 5 (en 갈래 렌더, 문서 순서, 준거법 위치, 판 선택, ko 회귀)<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개(it.each 는 한 시나리오), 모두 V1 단위 보강 줄 지목<br>기대값 수정: apps/web/server/seo/__tests__/public-pages.test.ts ← V3 — en 약관 경로 3개가 사이트맵·alternates 에 새로 생겨 경로 합 89→92·영어 항목 43→46·약관 언어 단언을 고침(새 케이스 0)<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 공통 영어 판은 처음 내는 판이라 「이전 판」 접힘이 없다(UX-global-launch-05 default).
- 개인정보처리방침에 접속 나라 처리 항목을 새로 더하지 않는다(ADR-0014 N절). 운영자가 약관 확인 때 함께 본다.
- 준거법 문장은 UXDR-0013 초안이고 운영자가 TASK-11 체크리스트에서 확인한다(A-global-launch-05).
- 이 impl 작성 세션은 Bash 가 거부돼 `verify_gate_mapping.py` 를 돌리지 못했다. 오케스트레이터가 `python3 ~/.ai-config/scripts/verify_gate_mapping.py global-launch TASK-8` 를 한 번 돌려 마지막 줄을 본다.
- 착수 지점: 60d72de
- 인수 테스트(2026-10-29, 메인 실행): TC-046 통과. TC-027·029 는 `legal-en.test.ts` 의 `afterEach(expectHeads({ specEn: true }))` 가 `SALE_MESSAGES_EN.productName` 등 다른 task 가 채울 상수까지 견줘 red 다. `specEn` 을 잠시 false 로 좁혀 돌리면 두 TC 본문은 통과한다(탐침 뒤 원상복구). 이 PR 만으로는 V1 을 green 으로 못 만든다. 이 막힘은 PR #236 머지로 풀렸고 지금은 원 명령이 3건 모두 통과한다(아래 오케스트레이터 기록).
- 사전 리뷰 확인필요(변경필요 0): (1) `clauseRefundWindow` 영어 문장에 한국어 판의 "문의 뒤 환불 처리 전에 열어보기를 누르면 환불되지 않는다" 뜻이 없다. 값은 `SPEC_EN.legal` 원문 그대로라 인수 테스트가 같은 값을 요구한다. 명세 쪽에서 정할 일이다. (2) privacy `updatedAt` 2026-11-06 은 `previous` 가 없어 en 을 켜는 즉시 11-06 판이 보인다. (3) 관할(이용자 주소지 법원)과 준거법(대한민국 법) 두 문장을 TASK-11 법률 확인에 함께 올린다.
- en 화면의 `legal_body` 밖 사업자 정보 카드 값(`BUSINESS` 상호·대표자·주소)은 한글 그대로다. 라벨은 영어다. 이 task 에서 고치지 않았다.
- 무인 승인: 판정 요약 1번(「Jurisdiction」 절에 관할 문장만 옮기고 준거법은 `GoverningLawClause` 한 곳)과 3·4번 안을 그대로 받는다. 2번(대행사 이름)은 운영자 확인으로 넘긴다.
- ADR-0014 원문 사본(`context/TASK-6.md`)의 시그니처 절을 근거로 썼다. TASK-0a·0b 사본은 이 task 의 파일 목록과 겹치는 부분이 스텁 시그니처뿐이라 별도로 읽지 않았다.

### 오케스트레이터 기록 (2026-10-29, 검토 차단 뒤)

- 독립 검토 차단(build-engineer-01): V1 의 인수 명령이 green 이 아니라는 지적이었다. 원인은 위 Notes 의 `legal-en.test.ts` 머리 단언이다.
- 시험 고침 PR #236 이 에픽에 머지돼 풀렸다. `legal-en.test.ts` 가 `specEn: "legal"` 로 공통 영어 약관 상수만 견준다. 028(TASK-10)의 결제 화면 고지는 렌더 결과를 `SPEC_EN` 과 바로 견주므로 그대로 엄격하다.
- 그 고침이 든 이 가지 head 에서 V1 원 명령(`-t "TC-global-launch-0(27|29|46) "`)을 메인이 직접 돌렸다. 3건이 모두 통과했다(027·029·046). 단위 테스트 대체가 아니라 V1 의 integration 게이트를 문자 그대로 충족한다.
- task deps 와 V1 문구(검토 확인필요 F2)는 고치지 않는다. 막던 것이 시험 쪽 결함이었고 고친 뒤 선행 task 범위 안에서 V1 이 green 이다.
