# TASK-2 설계 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-2 가 따르는 승인본 원문을 옮긴 사본이다. 6절 시그니처·고정 문구·S4a 가 본 Source 값은 `context/TASK-0a.md` 2·4·5절, 테스트 계획 공통 규칙은 `context/TASK-0d.md` 1절이다. 화면 문구·꼴은 `brief.md` 4.2·4.3·4.4·4.5절이다.

2026-11-15 S4a 재계획(CR d89091a 반영, PRD 재승인 4d4884f): 원본 해시를 새 승인본으로 바꾸고 3절 `PAYMENT_START_ROW_PRODUCTS` 줄, 4절 TC-age-limit-off-006, 5절 AC-age-limit-off-006 을 새 원문으로 고쳤다. 다른 인용은 두 승인본 사이에 글자가 같다.

2026-11-16 S4a 재계획(CR b9c985f 반영, S3 재승인): 원본 해시를 새 승인본으로 바꾸고 2절 「앞 에픽 결제 시험과의 관계」 줄과 그 CR 결과 줄을 새 원문으로 고쳤으며 2a절(테스트 계획 5절의 year-deep 줄)을 더했다. 1·3절 ADR 인용과 4절 TC 원문은 두 승인본 사이에 글자가 같다.

2026-11-17 S4a 재계획(CR 2ba606c 반영, S3 재승인): 원본 해시를 새 승인본으로 바꾸었다. 1절에 2.5 「판 표시와 개정 공지」 새 줄과 2026-11-17 CR 결과 줄을 옮기고, 2절에 2.6 의 2026-11-17 CR 결과 줄(year-deep 맨 위 안내 줄)과 7절 「앞 에픽 시험」 새 줄(허용 꼴 넷)을 옮겼으며, 2a절을 테스트 계획 5절의 새 줄들로 바꾸고, 4절 TC-004 동작 줄과 TC-007 관측 줄을 새 원문으로 고쳤다. 3절 ADR 2.8 인용, TC-006, 5절 AC 원문은 두 승인본 사이에 글자가 같다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0036-age-gate-switch.md | 09c08c85c8f273cad4f02bbf42a770d351b3ce25 |
| epics/age-limit-off/test-plan.md | 75e9a622510e0e8e05a9675f621cd6a411c39977 |
| epics/age-limit-off/prd.md | 4d4884faff32445cb94d234d936de3da4baaeec6 |
| epics/age-limit-off/analytics-spec.md | 295a9231438bf76df9d967fbf4cc0a9eaadbd33c |

## 1. ADR-0036 2.5 약관·처리방침

원본: ADR-0036 2.5 (git_blob `09c08c85c8f273cad4f02bbf42a770d351b3ce25`)

> - 한국어. `pickLegalEdition({ locale: 'ko', … })` 가 고를 수 있는 판 파일(`apps/web/i18n/legal/KR.ko.json` 과 TASK-0a 가 찾는 다른 ko 판)의 이용약관·개인정보처리방침에서 만 14세 미만 이용 불가, 그 정보를 받지 않거나 지운다, 법정대리인 동의를 받거나 확인한다는 문장을 지운다. 그 문장만 담은 조항·소제목은 조항째 지우고 뒤 조항 번호는 하나씩 당긴다(번호가 본문 안 상호 참조에 쓰였으면 참조도 고친다). 대신 넣는 문장은 없다. 수집 항목 문장은 바꾸지 않는다.
> - 영어. `GLOBAL.en.json` 의 이용약관·개인정보처리방침 두 문서에서 만 14세 미만 문장 자리를 `LEGAL_AGE_CLAUSE_EN`(`Children under 13 may not use this service.`) 한 문장으로 바꾸고 `data-ux-key="ux.age_limit_off.02.age_clause"` 를 단 요소로 그린다. 한 문서에 나이 문장이 없으면 이용 자격 절(없으면 첫 조항 끝)에 같은 문장을 둔다. parental consent 문장은 지운다.
> - 판정 낱말(AC-age-limit-off-004). `LEGAL_AGE_PHRASES` 가 언어판마다 `forbidden`(있으면 안 되는 구절)과 `required`(있어야 하는 구절)를 담는다. `forbidden` 은 TASK-0a 가 이 에픽 전 두 판 문서에서 지우거나 바꾸는 문장의 핵심 구절(예: 「만 14세 미만」, 「법정대리인」, `under 14`, `under the age of 14`, `parental consent`)을 뽑아 적고, `required.en` 은 `under 13` 이다. 인수 시험은 이 상수를 import 해 네 페이지 본문 글을 견준다. 낱말은 시험 파일에도 상수에도 같은 값으로 한 곳(상수)에만 둔다.
> - 판 표시와 개정 공지. 이번 증분은 시행일·개정일 값을 올리지 않고 이전 판 보기·개정 공지 장치에 줄을 더하지 않는다. 셋 다 다음 증분의 법 해석 정리(PRD 6절)로 미룬다. 까닭은 아래 2026-11-17 CR 결과 셋째 줄이다(이 줄의 첫 판은 날짜를 올린다고 적었다). 약관 판 고르기(`pickLegalEdition`)와 판 id 는 바꾸지 않는다.
> - 문장 대조 시험(`test/acceptance/open-to-unlock/support/legal-sentences.ts` 등, PRD N절). 그 목록이 지우거나 바꾸는 나이 문장을 담고 있으면 그 항목만 같은 커밋에서 빼거나 새 문장으로 바꾼다. PRD 가 바꾸라고 정한 문장이라 다른 항목은 고치지 않는다. 그 목록이 결제 화면 법 고지(open-step 문구)만 담으면 손대지 않는다.
> - 2026-11-17 CR 결과(TASK-2 세 번째 멈춤). TASK-2 워커가 이 절대로 한국어 처리방침의 「만 14세 미만 아동」 조항을 조항째 지우자 아래 셋이 함께 걸려 `spec_gap` 으로 멈췄다. 셋 다 이 절이 이미 정한 변경의 결과라 이 절과 7절을 아래처럼 고친다.
>   - 조항 번호를 단언하는 앞 에픽 단위 시험. `apps/web/components/reactions/__tests__/reaction-privacy-page.test.ts` 의 「새 판 적용일 전/뒤 … 5번이며 …」 `it.each` 는 지운 조항 뒤 번호 숫자만 하나씩 당긴다(`4.`·`5.`·`6.`·`15.` → `3.`·`4.`·`5.`·`14.`, 제목의 「5번」 → 「4번」). 조항 제목 글자와 단언 수와 같은 파일의 다른 시험은 그대로다. 반응 기록 조항 자리 상수 `REACTION_PLACEMENT["KR.ko"]` 도 같은 까닭으로 값만 하나씩 준다(`{14, 4}` → `{13, 3}`). 조항 번호를 당기는 것은 TASK-0d 가 인수 시험 골든에서 번호 조각을 빼며 이미 받아들인 대가다(TASK-0d PR #623).
>   - TASK-0a 가 남긴 판 파일 낱말 단언. `apps/web/server/age-gate/__tests__/age-gate.test.ts` 의 `forbidden` 낱말이 판 파일 글에 있다는 단언(`toBe(true)`)은 TASK-2 가 `toBe(false)` 로 뒤집고 그 위 주석 한 줄을 고친다. TASK-0a 가 그 주석에 TASK-2 가 함께 고치라고 적었다. 지운 문장이 정말 없는지 보는 쪽이라 단언이 세진다. TASK-2 V4 의 `apps/web/server/age-gate` 빈 diff 조건에서 이 파일의 그 두 줄만 뺀다.
>   - 시행일·개정일. 이번 증분은 바꾼 문서의 `updatedAt` 과 「…의 변경」 조항의 적용일·바뀐 내용 글을 올리지 않는다. AC-age-limit-off-004 가 네 페이지 본문(이전 판 접힘 포함)에 옛 나이 낱말이 하나도 없기를 요구하므로 바뀌기 전 판을 이전 판 보기에 그대로 남기거나 「바뀐 내용」 줄에 지운 문장을 적을 수 없다. 날짜만 올리면 바뀐 내용 기록이 없는 새 판이 된다. 그래서 날짜 올리기는 개정 공지·이전 판 보존과 함께 다음 증분의 법 해석 정리(PRD 6절)로 미룬다(위 「판 표시와 개정 공지」 줄이 이 결정을 따른다). 앞 에픽 `apps/web/lib/__tests__/legal.test.ts` 의 날짜 단언은 고치지 않는다. 이전 판 글에서도 나이 문장을 지우는 것은 AC-age-limit-off-004 와 TASK-0a 낱말 단언(판 파일 전체)이 요구한 것이라 그대로 둔다(3절 Risks).

S4a 주:

- 지울 원문과 남길 결제 취소 문장은 `context/TASK-0a.md` 5절 (사)다. 「법정대리인」 은 미성년자 결제 취소 문장(KR 39·138·763·822행, GLOBAL 39·261행)에도 나온다. 그 문장은 나이 제한 문장이 아니고 REQ-age-limit-off-007 이 남기라고 한 뜻이라 지우지 않는다. TC-004 의 동의 문장 판정은 「동의 없이」·`without` 을 담은 문장을 빼고 센다(4절 원문). `LEGAL_AGE_PHRASES.ko.forbidden` 에 「법정대리인」 을 그대로 넣으면 결제 취소 문장 때문에 TC-004 가 실패한다. 그런 충돌이 보이면 상수를 고치지 않고(TASK-0a 소유 값이다) `BLOCK_REASON=spec_gap` 으로 멈추고 PR 본문에 적는다. TASK-0a 의 `age-gate.test.ts` 139행이 이미 「`forbidden` 낱말이 결제 취소 문장에 없다」 를 단언하므로 지금 값에서 이 충돌은 없다.
- 「만 14세 미만 아동의 법정대리인도 같은 권리를 행사할 수 있습니다.」(권리 절)는 만 14세 미만 문장이라 지운다(UX-age-limit-off-02: 법정대리인 동의를 받거나 확인한다는 문장 0건, 만 14세 미만 문장 0건).
- 이전 판 글(판 파일 안 이전 판 보기에 담긴 옛 본문)의 나이 문장도 같은 규칙으로 지운다(위 CR 결과 셋째 줄 끝). 날짜·「바뀐 내용」 글은 그대로 둔다.
- 반응 기록 조항 자리 상수 `REACTION_PLACEMENT` 는 `apps/web/components/reactions/privacy-placement.ts:11` 에 있다. 같은 디렉터리 `__tests__/privacy-placement.test.ts:32` 가 `clauseCount` 를 판 파일 조항 수와 견주므로 상수를 고치면 그 시험은 고치지 않고 green 이다.
- `legal-sentences.ts` 는 S4a 가 grep 한 범위에서 나이 문장을 담지 않았다. 담고 있으면 그 파일은 QA 소유 인수 시험 경로라 이 task 가 고치지 않고 `BLOCK_REASON=spec_gap` 으로 멈춘다(TASK-0d 가 고칠 일).
- epic-20261102 골든 TC-018·040 은 TASK-0d 가 진입 웨이브에서 나이 문장과 조항 번호 조각을 견줌에서 빼는 준비 줄을 더했다(`context/TASK-0d.md` 3절, 테스트 계획 5절). 이 task 는 그 시험 파일과 골든을 고치지 않는다.

## 2. ADR-0036 2.6 결제 화면 미성년자 안내

원본: ADR-0036 2.6 (같은 git_blob)

> - 문장 하나. `MINOR_CANCEL_NOTICE_KO` 가 공통 글이다. 값은 luck-deep 결제 화면에 지금 있는 미성년자 안내 문장(UX-age-limit-off-03 3절 「만 19세 미만이 법정대리인 동의 없이 결제하면 본인이나 법정대리인이 계약을 취소할 수 있어요.」)이다. 지금 코드의 글자가 이 표와 다르면 코드 글자가 정본이고 상수를 그 값으로 둔다(새 문장을 짓지 않는다, PRD N절 「같은 뜻 문장이 있으면 그 문장으로 갈음」).
> - luck-deep(·match-deep). `CheckoutScreen` 의 ko `minorNotice` 를 이 상수에서 받게 하고(지금 문구 원천이 다른 곳이면 그 원천 값을 이 상수가 가리키게 해 두 글이 따로 바뀔 수 없게 한다) 그 요소에 `data-ux-key="ux.age_limit_off.03.minor_cancel_notice"` 를 단다. 자리(상품 정보 안, `pay_button` 보다 문서 순서상 앞, 접힘 밖)와 꼴(본문 크기 muted)은 그대로다. `CHECKOUT_BLOCK_ORDER` 는 블록 단위라 바뀌지 않는다.
> - year-deep. `PeriodCheckoutBlock` 에 선택 칸 `minorNotice?: string | null` 을 더하고 값이 있으면 담긴 것 설명 바로 뒤, 상품 제공 방법 앞에 `p`(같은 Key, 본문 크기 muted, 띠 칸 클래스 없음)로 그린다. 결제 화면이 `periodCheckoutMinorNotice(product)` 를 넘기고 이 함수는 `year-deep` 이면 `MINOR_CANCEL_NOTICE_KO`, 그 밖이면 `null` 이다. `PeriodCheckoutMessages` 꼴은 바꾸지 않는다(그 메시지를 통째로 견주는 시험이 깨지지 않게).
> - 결과 나이와 무관. 두 화면 모두 결과의 생년월일을 읽어 문장을 바꾸거나 숨기지 않는다.
> - 앞 에픽 결제 시험과의 관계. year-deep 결제 화면의 문장 목록이나 Key 요소 순서를 통째로 견주는 fortune-calendar 시험이 있어 새 요소로 빨개지면 PRD N절대로 S4 를 멈추고 CR 로 범위를 고친다. TASK-0a 가 그런 단언이 있는지 N절에 적는다. luck-deep 은 요소를 더하지 않고 속성만 더하므로 닿지 않는다.
>   - 2026-11-16 CR 결과: TASK-0a 가 확인한 그 시험은 `apps/web/components/fortune-calendar/__tests__/period-checkout-screen.test.tsx` 의 「결제 화면은 상품 이름부터 결제 버튼까지 문서 순서대로 그려진다」 `it.each` 하나다(week-deep·year-deep 의 `[data-ux-key]` 목록을 순서까지 `toEqual` 로 견준다). TASK-2 가 그 시험의 기대값을 상품별로 나눠 고친다. week-deep 기대 목록은 글자 그대로 둔다. year-deep 기대 목록은 지금 열 Key 를 그대로 두고 `ux.fortune_calendar.04.product_description` 과 `ux.fortune_calendar.04.delivery_method` 사이에 `ux.age_limit_off.03.minor_cancel_notice` 하나만 끼운다. 같은 파일의 다른 시험(금액·대상·숨은 입력·`data-*`·체크 칸)은 고치지 않는다. 앞 에픽이 단언하던 열 Key 와 그 순서는 하나도 빠지지 않고 새 요소의 자리(설명 바로 뒤, 제공 방법 앞)까지 단언하게 되므로 시험이 느슨해지지 않는다. 이 밖에 앞 에픽 시험이 새 요소로 빨개지면 그 diff 가 같은 자리에 같은 요소 하나를 끼우는 것뿐일 때만 같은 방식으로 고치고, 그 밖의 기대값 수정이 필요하면 `BLOCK_REASON=spec_gap` 으로 멈춘다.
>   - 2026-11-17 CR 결과: year-deep 결제 폼(`premium/CheckoutForm.tsx`) 맨 위에는 Key 없는 같은 미성년자 안내 줄이 이미 있다(TASK-0d PR #623 발견). 블록 안 Key 요소를 더하면서 맨 위 줄을 그대로 두면 AC-age-limit-off-007 의 「본문에 한 번」 이 깨진다. 그래서 year-deep 에서만 맨 위 줄을 빼고 블록 안 Key 요소 하나로 둔다. week-deep 의 맨 위 줄은 그대로다. 판매 갈래 폼(`premium/SaleCheckoutForm.tsx`)의 같은 줄은 이 에픽 화면 명세 밖이라 고치지 않는다. 앞 에픽 시험이 year-deep 폼에서 그 안내 글자가 보인다고 단언하면 그 단언은 지우지 않고 대상만 맨 위 줄에서 블록 안 Key 요소(`ux.age_limit_off.03.minor_cancel_notice`)로 옮긴다. 같은 글자가 화면에 한 번 있다는 단언이 남으므로 시험이 느슨해지지 않는다(7절 넷째 꼴).

원본: ADR-0036 7절 CIC-0001 「앞 에픽 시험」 줄 (같은 git_blob)

> - 앞 에픽 시험: 2.4 대로 만 14세 미만 거절 시험은 단언을 고치지 않고 전제만 스위치 14 로 둔다. 2.5 대로 법 문장 목록 시험은 PRD 가 바꾸라고 정한 나이 문장 항목만 같은 커밋에서 고친다. 2.6 CR 결과대로 year-deep 결제 화면을 통째로 견주는 시험은 year-deep 기대 목록에 새 안내 Key 하나를 제자리에 끼우는 것만 고친다. 2026-11-17 CR 결과(2.5)부터는 2.5·2.6 이 정한 변경이 기계적으로 바꾸는 단위 시험 기대값을 같은 커밋에서 고친다. 허용하는 꼴은 넷이다. 지운 조항 뒤 번호 숫자를 하나씩 당기기, 지운 나이 문장이 있다는 단언을 없다는 단언으로 뒤집기, 새 안내 Key 하나를 제자리에 끼우기, year-deep 폼 맨 위 미성년자 안내 줄을 가리키던 단언의 대상을 블록 안 Key 요소로 옮기기(2.6, 글자 기대값은 그대로)다. 조건은 단언을 지우지 않고 단언 수를 줄이지 않으며 나이 문장 밖 글자 기대값을 고치지 않는 것이다. PR 본문에 파일마다 바꾸기 전과 뒤의 기대값을 적는다. 이 넷 밖의 기대값 수정이나 인수 시험 경로(`test/`·`integration_test/`, QA 소유) 수정이 필요하면 S4 를 멈춰 CR 로 올린다. 반환 타입 필수 칸 추가가 없어 통째 비교로 줄줄이 빨개지는 시험은 없다.

S4a 주:

- luck-deep 의 지금 원천은 `components/checkout/checkout-page.tsx:196` 의 `ui.paywall.minorsNote`, 그리는 곳은 `components/checkout/CheckoutScreen.tsx:53` 이다. `PeriodCheckoutBlock.tsx` 머리 주석은 「`input type="hidden"` 과 `data-ux-key` 밖의 `data-*` 를 내지 않는다」 고 적었다. 새 `p` 도 그 규칙 안이다.
- 2026-11-17 S4a 가 본 epic root: `premium/CheckoutForm.tsx:357` 과 `premium/SaleCheckoutForm.tsx:185` 에 `{!screen && <p …>{t.minorsNote}</p>}` 꼴 줄이 있다. CR 이 말한 「맨 위 줄」 이 이 줄인지, year-deep 결제 화면에서 실제로 그려지는 다른 줄인지는 워커가 year-deep 결제 화면을 렌더해 확인한다. 어느 쪽이든 year-deep 화면 본문에서 `MINOR_CANCEL_NOTICE_KO` 가 블록 안 Key 요소 한 번만 나오게 하고 week-deep·판매 갈래 화면 글은 그대로 둔다.
- 2026-11-17 S4a grep: `apps/web/**/__tests__/` 에서 `paywall.minorsNote`·`계약을 취소` 를 단언하는 시험은 `server/age-gate/__tests__/age-gate.test.ts:112·114`(상수 값 단언, 고치지 않는다)뿐이었다. 인수 시험 쪽은 `integration_test/acceptance/epic-20261104/support/copy.ts:56`(luck-deep 글자, 바뀌지 않는다)이다. year-deep 맨 위 줄을 보는 앞 에픽 시험이 이 밖에서 빨개지면 넷째 꼴로만 고치고, 인수 시험 경로면 멈춘다.

## 2a. 테스트 계획 5절 회귀 보존

원본: test-plan.md 5절 (git_blob `75e9a622510e0e8e05a9675f621cd6a411c39977`). 이 task 에 닿는 줄만 옮긴다.

> - epic-20261102 골든 TC(TC-epic-20261102-018 약관 본문, TC-epic-20261102-040 처리방침 본문): 작성 task TASK-0d(PR #623)가 견주기 전 준비 줄로 양쪽에서 `LEGAL_AGE_PHRASES` 로 찾은 문장과 조항 번호만 담은 조각(「3.」)을 뺀다. 그래서 나이 조항을 조항째 지우고 뒤 번호를 당겨도 두 TC 는 그대로 green 이다. 대가로 두 TC 는 약관 조항 번호를 더는 견주지 않는다. ADR-0036 2.5 의 2026-11-17 CR 결과가 이 대가를 받아들였다. 나머지 글자 견줌은 그대로다.
> - 약관 조항 번호를 단언하는 앞 에픽 단위 시험(`apps/web/components/reactions/__tests__/reaction-privacy-page.test.ts` 의 「새 판 적용일 전/뒤 … 5번이며 …」 `it.each`, 상수 `REACTION_PLACEMENT["KR.ko"]`): ADR-0036 2.5 2026-11-17 CR 결과대로 지운 조항 뒤 번호 숫자만 하나씩 당긴다(`4.`·`5.`·`6.`·`15.` → `3.`·`4.`·`5.`·`14.`, 제목의 「5번」 → 「4번」, `{14, 4}` → `{13, 3}`). 조항 제목 글자와 단언 수, 같은 파일의 다른 시험은 그대로다.
> - 약관 날짜 단언(`apps/web/lib/__tests__/legal.test.ts`): 이번 증분은 시행일·개정일·「…의 변경」 조항 글을 올리지 않으므로(ADR-0036 2.5) 고치지 않고 그대로 green 이어야 한다.
> - TASK-0a 의 판 파일 낱말 단언(`apps/web/server/age-gate/__tests__/age-gate.test.ts` 의 `forbidden` 낱말이 판 파일 글에 있다는 `toBe(true)`): 약관을 고치는 task 가 `toBe(false)` 로 뒤집는다(ADR-0036 2.5). 지운 문장이 없는지 보는 쪽이라 단언이 세진다.
> - year-deep 결제 폼 맨 위의 Key 없는 미성년자 안내 줄(`premium/CheckoutForm.tsx`): ADR-0036 2.6 2026-11-17 CR 결과대로 year-deep 에서만 빼고 블록 안 Key 요소 하나로 둔다. 앞 에픽 시험이 year-deep 폼에서 그 글자가 보인다고 단언하면 단언을 지우지 않고 대상만 `ux.age_limit_off.03.minor_cancel_notice` 요소로 옮긴다(글자 기대값 그대로). week-deep 의 맨 위 줄과 판매 갈래 폼(`premium/SaleCheckoutForm.tsx`)의 같은 줄, 그것을 보는 시험은 그대로다.
> - 위 기대값 수정의 한도: ADR-0036 7절 CIC-0001 「앞 에픽 시험」 줄이 허용하는 꼴 넷(지운 조항 뒤 번호 당기기, 지운 나이 문장이 있다는 단언을 없다는 단언으로 뒤집기, 새 안내 Key 하나를 제자리에 끼우기, year-deep 맨 위 안내 줄 단언의 대상을 블록 안 Key 요소로 옮기기)뿐이다. 단언을 지우거나 단언 수를 줄이거나 나이 문장 밖 글자 기대값을 고치지 않는다. 이 밖의 수정이나 인수 시험 경로(`test/`·`integration_test/`) 수정이 필요하면 S4 를 멈춰 CR 로 올린다. 그 diff 가 이 꼴 넷 안인지는 그 task PR 검토가 PR 본문의 바꾸기 전·뒤 기대값으로 본다.
> - year-deep 결제 화면의 Key 요소 순서를 통째로 견주는 fortune-calendar 시험(`apps/web/components/fortune-calendar/__tests__/period-checkout-screen.test.tsx` 의 「결제 화면은 상품 이름부터 결제 버튼까지 문서 순서대로 그려진다」 `it.each`): ADR-0036 2.6 의 2026-11-16 CR 결과대로 기대값을 상품별로 나눈다. week-deep 기대 목록은 글자 그대로 두고, year-deep 기대 목록은 지금 열 Key 와 그 순서를 그대로 둔 채 `ux.fortune_calendar.04.product_description` 과 `ux.fortune_calendar.04.delivery_method` 사이에 `ux.age_limit_off.03.minor_cancel_notice` 하나만 끼운다. 같은 파일의 다른 시험(금액·대상·숨은 입력·`data-*`·체크 칸)은 고치지 않는다. 그 diff 가 이 한 Key 끼우기와 상품별 나누기뿐인지는 그 task PR 검토가 본다. 그 밖의 앞 에픽 시험이 새 요소로 빨개지면 같은 자리에 같은 요소 하나를 끼우는 diff 일 때만 같은 방식으로 고치고, 다른 기대값 수정이 필요하면 S4 를 멈춘다(`BLOCK_REASON=spec_gap`). luck-deep 결제 화면은 요소를 더하지 않고 속성만 더해 닿지 않는다. 새 요소의 자리(설명 뒤, 제공 방법 앞)는 이 고친 시험이 단언하고 TC-007 은 AC 대로 결제 버튼 앞인지를 본다.
> - epic-20261104 결제 화면 시험(미성년자 안내 문장 글자): 글자를 바꾸지 않으므로 그대로다. TC-007 머리 단언이 골든과 같은 글자를 확인한다.

S4a 주: TASK-0a 확인 기록(`impl/TASK-0a.md` (차))에서 period-checkout-screen 의 그 `it.each` 는 54~73행이고 75~107행의 금액·대상·숨은 입력·`data-*` 시험은 영향이 없다. reaction-privacy-page 의 그 `it.each` 는 2026-11-17 epic root 에서 28~39행이다.

## 3. ADR-0036 2.8 판정 집계 명령

원본: ADR-0036 2.8 (같은 git_blob)

> - 명령. `apps/web/scripts/ops/age-judgment-tally.ts --from S --to E`. 기간은 ADR-0018 `parsePeriod`(오프셋 붙은 ISO 8601, 반열린 [S, E))다. 운영자 터미널에서 운영 저장소 자격으로 돈다(ADR-0018 과 같다).
> - 읽는 것(`JUDGMENT_TALLY_READ_COLUMNS`). 개인 결과의 아이디·만든 시각·생년월일, `purchases` 의 `product_id`·`target_id`(상품이 `luck-deep`·`year-deep` 인 행 전부, 결제 확인·환불 여부와 상관없이), `smoke_markers.result_id`. 그 밖의 칸(닉네임·성별·출생 시각·좌표)을 고르지 않는다. 저장소 포트 `JudgmentTallySource` 의 D1 구현은 `select` 만 쓰고 쓰기 문장이 없다(AC-age-limit-off-006 「돌리기 전과 뒤의 표마다 행 수가 같다」).
> - 「개인 결과」 는 ADR-0018 `listPersonalResults` 와 같은 집합이다. 궁합·그룹 상대 입력은 세지 않는다. 상대 입력이 개인 결과 표에 행으로 들어가면 같은 SQL 조건으로 뺀다(TASK-0a, ADR-0018 3절 Risks 와 같은 확인). 연기 테스트 표지가 달린 결과는 뺀다(ADR-0031 2절 「결과 수 운영 스크립트는 표지된 결과를 뺀다」). 표지 수는 내지 않는다(출력이 기간과 숫자 셋뿐이어야 한다).
> - 세기(`computeJudgmentTally`, 순수).
>   - `personalResults`: 만든 시각이 [S, E) 인 개인 결과 수.
>   - `childResults`: 그 가운데 `ageOnKst(birthDate, createdAt) < CHILD_AGE_LIMIT`(14) 인 수. 스위치 값과 상관없이 늘 14 다.
>   - `childResultsWithPaymentStart`: 그 child 결과 가운데 `product_id` 가 `PAYMENT_START_ROW_PRODUCTS` 에 있고 `target_id` 가 그 결과 아이디인 구매 행이 하나 이상 있는 결과 수. 결과마다 한 번만 센다. 구매 시각은 보지 않는다(ADR-0018 4절 D 와 같은 까닭).
>   - `PAYMENT_START_ROW_PRODUCTS` 는 hypothesis MET-age-limit-off-02 가 정한 결제 시작 상품이다. 값은 `['luck-deep', 'year-deep']` 이다. 하나라도 결제 시작(결제 확인 전)에 행을 만들지 않으면 그 상품을 빼지 않고 `childResultsWithPaymentStart` 를 `null`(잴 수 없음)로 낸다(한 상품만 세면 hypothesis 의 분자가 아니다).
>   - 2026-11-15 CR 결과: TASK-0a 가 luck-deep 은 결제 확인 전 행을 만들지 않는다고 확인했다(PRD N절). 그래서 `PAYMENT_START_MEASURABLE = false` 를 두고 판정 집계 명령은 이 값을 `paymentStartMeasurable` 로 넘겨 셋째 숫자를 `null` 로 낸다. 상품 목록은 그대로 둔다. 결제 확인 행을 결제 시작으로 바꿔 세지 않는다(결제 완료만 세면 hypothesis 가 정의한 「결제 시작」 이 아니다). 결제 코드는 바꾸지 않는다. luck-deep 이 결제 확인 전 행을 만들게 바뀌면 TC-age-limit-off-006 의 `starts` 단언이 빨개지고 그때 이 상수를 다시 정한다. AC-age-limit-off-006 의 셋째 기대값은 「잴 수 없음」 으로 고쳤다.
> - 출력(`formatJudgmentTally`). 사람이 읽는 넷 줄과 JSON 한 줄이다: 1) `기간 <formatKst(S)> ~ <formatKst(E)>`, 2) `개인 결과 <n>`, 3) `만 14세 미만 결과 <n>`, 4) `결제 시작이 있는 만 14세 미만 결과 <n | 잴 수 없음>`, 5) `{"record":"judgment_tally","from":"…","to":"…","personalResults":n,"childResults":n,"childResultsWithPaymentStart":n|null}`. 생년월일·결과 아이디·닉네임·표지 수를 내지 않는다. 비율은 내지 않는다(운영자가 숫자로 기록하고 판정에서 나눈다). 종료 코드 0 성공, 1 실패(인자 꼴 오류, `from >= to` 포함)다. 오류 메시지에도 행 값을 싣지 않는다.
> - 판정 기간 중 스위치를 제한 쪽으로 되돌렸으면 운영자는 `--to` 를 되돌린 시각으로 준다(hypothesis 3절).

S4a 주(상대 입력 빼기): 지금 ADR-0018 `CONVERSION_SQL.results`(`server/metrics/conversion-source.ts:21`)는 `select id, created_at from readings` 이고 궁합 상대·그룹 참여 결과도 `readings` 행이다(`context/TASK-0a.md` 5절 (아)). 그래서 「listPersonalResults 와 같은 집합」 을 그대로 쓰면 AC-age-limit-off-006 픽스처의 궁합 상대가 세어져 개인 결과 6·만 14세 미만 3 이 된다. 이 task 는 `listPersonalResultBirths` 의 SQL(D1·파일 두 구현)에서 `matches.reading_b` 에 든 결과와 그룹에 들어오기로 만든 결과를 뺀다(TASK-0a 기록의 표·칸 이름). ADR-0018 `conversion-source.ts` 는 고치지 않는다(그 지표 정의는 이 에픽 범위 밖이다). 생년월일은 `readings.input` JSON 에서 그 칸만 고른다(D1 은 `json_extract`). PR 본문에 고른 SQL 을 그대로 적는다.

## 4. TC 원문(이 task 의 tested-by)

원본: test-plan.md 2절 (git_blob `75e9a622510e0e8e05a9675f621cd6a411c39977`)

> ### TC-age-limit-off-004 약관·처리방침 두 언어판의 나이 문장이 기본값과 맞고 법정대리인 동의 문장이 없다
> verifies: AC-age-limit-off-004; oracle: integration
>
> - 전제: 영어 문맥. 골든 `legal-before.json`(`source_commit` 을 먼저 단언). `AGE_LIMIT_OFF_UX_KEYS.ageClause`·`LEGAL_AGE_CLAUSE_EN` 이 `ux.age_limit_off.02.age_clause`·`Children under 13 may not use this service.` 인지 먼저 단언한다. 판정 낱말은 `LEGAL_AGE_PHRASES`(ADR-0036 2.5, 이 에픽 전 문서에서 뽑은 값)다. 그 목록이 실제 옛 문장에서 왔는지 보려고 먼저 단언한다: `ko.forbidden`·`en.forbidden` 이 비지 않고, 낱말마다 골든의 그 로케일 두 문서 본문 가운데 하나 이상에 나오며, `en.required` 가 `['under 13']` 이다. 낱말 목록이 비거나 옛 문서에 없는 낱말로 차서 거짓 통과하는 일을 막는다. 테스트 안 최소 낱말(목록과 별도): ko `14세 미만`, en(대소문자 무시) `under 14`·`under the age of 14`. 동의 문장 판정: ko 는 `법정대리인` 을 담고 `동의` 나 `확인` 을 담으며 `동의 없이` 를 담지 않는 문장, en(대소문자 무시)은 `parent`·`guardian` 가운데 하나와 `consent`·`verif` 가운데 하나를 담고 `without` 을 담지 않는 문장이다(미성년자 결제 취소 문장은 동의 받기 문장이 아니다).
> - 동작: 로케일 `ko`·`en` 마다 `termsPageElement`·`privacyPageElement` 를 렌더해 본문 텍스트와 HTML 을 얻는다. 본문 텍스트는 1절 규칙대로 닫힌 이전 판 보기 안 글까지 담는다(ADR-0036 2.5 2026-11-17 CR 결과: AC-age-limit-off-004 는 이전 판 접힘을 포함한 네 페이지 본문을 본다).
> - 관측 결과: 한국어 두 문서 본문에 `LEGAL_AGE_PHRASES.ko.forbidden` 낱말과 최소 낱말 `14세 미만` 이 0번 나온다. 영어 두 문서 본문에 `under 13` 을 담은 문장이 각각 1개 이상이고, 각 문서에 `02.age_clause` 요소가 1개 이상이며 그 텍스트가 `LEGAL_AGE_CLAUSE_EN` 이다. 영어 두 문서에 `LEGAL_AGE_PHRASES.en.forbidden` 낱말과 최소 낱말이 0번 나온다. 네 문서 모두 동의 문장이 0개다. 대조로 골든 한국어 본문에서는 최소 낱말이 1번 이상 나온다(옛 판에 있던 문장이 지워졌다는 근거).
>
> ### TC-age-limit-off-006 판정 집계가 픽스처에서 기간과 숫자 셋(5·2·잴 수 없음)만 내고 어떤 표도 바꾸지 않는다
> verifies: AC-age-limit-off-006; oracle: integration; observes: EVT-age-limit-off-01
>
> - 전제: 기간 S = `2026-11-01T00:00:00+09:00`, E = `2026-12-01T00:00:00+09:00`. `CHILD_AGE_LIMIT` 가 14 이고 `PAYMENT_START_ROW_PRODUCTS` 가 `luck-deep`·`year-deep` 을 담으며 `PAYMENT_START_MEASURABLE` 이 `false` 인지 먼저 단언한다(2026-11-15 CR, PRD N절). 새 `sqliteD1()` 에 개인 결과를 기존 결과 저장 메서드로 만든 시각을 지정해 넣는다(scripts-smoke-mjs-db 테스트 계획 1절 「결과·구매 넣기」 와 같다). 닉네임은 결과마다 다르다.
>   - 기간 안 만 30세 둘: `a1`(만든 시각 `2026-11-10T12:00:00+09:00`)·`a2`(`2026-11-11T12:00:00+09:00`), 둘 다 생년월일 `1996-05-17`, 닉네임 `어른하나`·`어른둘`.
>   - 기간 안 만 13세 둘(만든 시각 기준 14번째 생일 하루 전): `c1`(`2026-11-15T12:00:00+09:00`, 생년월일 `2012-11-16`, 닉네임 `아이하나`)·`c2`(`2026-11-20T10:00:00+09:00`, `2012-11-21`, `아이둘`).
>   - 기간 안 14번째 생일 당일 하나: `e1`(`2026-11-18T00:30:00+09:00`, `2012-11-18`, `생일당일`). 이 시각은 UTC 날짜가 11-17 이라 UTC 로 세면 만 13세가 된다(KST 기준을 보는 함정).
>   - 기간 밖 만 13세 하나: `o1`(`2026-10-20T12:00:00+09:00`, `2012-10-21`, `기간밖`).
>   - 기간 안 궁합 상대 입력 하나: `a1` 을 초대자로 한 궁합에 상대 생년월일 `2012-11-13`, 닉네임 `상대아이` 를 `2026-11-12T12:00:00+09:00` 에 궁합 상대 저장 경로로 넣는다.
>   - 구매 행: `c1` 을 대상으로 luck-deep 결제 시작을 두 번(결제 대행 대역, 결제 확인 전에서 멈춤), `c2` 를 대상으로 luck-deep 결제를 결제 확인까지 한 번(결제 대행 대역, 기존 결제 확인 저장 경로), `a1` 을 대상으로 `startPeriodPurchase({ product: 'year-deep', subjectId: a1, locale: 'ko' }, null, deps)` 한 번. 표지(`smoke_markers`)는 없다.
> - 동작: `sqlite_master` 의 모든 사용자 표마다 행 수와 각 행 값을 적는다. `src = createD1JudgmentTallySource(db)` 로 `rows = await src.listPersonalResultBirths()`, `starts = await src.listPaymentStartRows(PAYMENT_START_ROW_PRODUCTS)`, `marked = await src.listMarkedResultIds()` 를 얻고 `r = computeJudgmentTally({ results: rows, paymentStarts: starts, marked, paymentStartMeasurable: PAYMENT_START_MEASURABLE }, parsePeriod(S, E))`, `lines = formatJudgmentTally(r)` 를 부른다(판정 집계 명령이 넘기는 값과 같다). 다시 표마다 행 수와 값을 읽는다. 따로 같은 입력에 `paymentStartMeasurable: true` 로 계산한다(세는 규칙 확인).
> - 관측 결과: `starts` 가 `c2` 대상 luck-deep 하나(결제 확인 행)와 `a1` 대상 year-deep 하나뿐이고 `c1` 대상 행은 없다. luck-deep 은 결제 확인 전 행을 만들지 않는다는 TASK-0a 확인(A-age-limit-off-13 이 luck-deep 에서 서지 않음)을 지키는 단언이다. 이 단언이 빨개지면 `PAYMENT_START_MEASURABLE` 을 다시 정한다. `r.personalResults` 5, `r.childResults` 2, `r.childResultsWithPaymentStart` 가 `null` 이다. `lines` 가 정확히 다섯 줄이고 차례로 `기간 <formatKst(S)> ~ <formatKst(E)>`, `개인 결과 5`, `만 14세 미만 결과 2`, `결제 시작이 있는 만 14세 미만 결과 잴 수 없음`, JSON 한 줄이다. JSON 의 키가 `record`·`from`·`to`·`personalResults`·`childResults`·`childResultsWithPaymentStart` 여섯뿐이고 `record` 가 `judgment_tally`(EVT-age-limit-off-01 의 기록), 값이 5·2·`null` 이다. 출력 전체에 픽스처의 생년월일(`YYYY-MM-DD`·`YYYYMMDD`·`YYYY.MM.DD` 꼴), 결과 아이디 일곱(`a1`·`a2`·`c1`·`c2`·`e1`·`o1` 의 실제 아이디와 궁합 아이디), 닉네임 일곱이 0번 나온다. 부른 뒤 모든 표의 행 수와 값이 부르기 전과 같다. `paymentStartMeasurable: true` 로 센 `childResultsWithPaymentStart` 는 1 이다(만 14세 미만 `c2` 한 번, 어른 `a1` 의 행은 세지 않는다).
>
> ### TC-age-limit-off-007 개인 결과 결제 화면 넷에 같은 미성년자 결제 취소 안내가 구매 버튼 앞에 한 번씩 있다
> verifies: AC-age-limit-off-007; oracle: integration
>
> - 전제: 시각 T0. 새 `sqliteD1()` 에 결과 둘을 기존 결과 저장 메서드로 바로 넣는다: 만 10세(`B10`) 결과 `rc`, 만 30세(`B30`) 결과 `ra`(입력 거절 경로를 거치지 않아 이 TC 가 나이 제한 task 에 기대지 않는다). `AGE_LIMIT_OFF_UX_KEYS.minorCancelNotice` 가 `ux.age_limit_off.03.minor_cancel_notice` 인지, `periodCheckoutMinorNotice('year-deep')` 가 `MINOR_CANCEL_NOTICE_KO` 이고 다른 기간 상품은 `null` 인지 먼저 단언한다. 골든 `luck-deep-checkout-before.ko.json` 본문에 `MINOR_CANCEL_NOTICE_KO` 가 정확히 한 번 나오는지 단언한다(새 문장을 짓지 않고 지금 문장으로 갈음했다는 근거, PRD N절).
> - 동작: `checkoutScreenElement({ product: 'luck-deep', subjectId, locale: 'ko', phase: 'idle' })` 를 `rc`·`ra` 로, `periodCheckoutScreenElement({ product: 'year-deep', subjectId, locale: 'ko', now: T0 })` 를 `rc`·`ra` 로 렌더한다(네 화면).
> - 관측 결과: 화면마다 `03.minor_cancel_notice` 요소가 정확히 1개이고 그 텍스트(공백을 접은 값)가 `MINOR_CANCEL_NOTICE_KO` 다. 네 텍스트가 서로 같고 `법정대리인`·`취소` 를 담는다. 화면마다 그 요소가 결제 버튼(luck-deep 은 `ux.open_to_unlock.04.pay_button`, year-deep 은 `ux.fortune_calendar.04.pay_button`)보다 앞이다. 화면마다 본문 텍스트에 `MINOR_CANCEL_NOTICE_KO` 가 정확히 한 번 나온다(같은 말이 두 번 나오지 않는다. year-deep 은 결제 폼 맨 위의 Key 없는 같은 글자 줄을 빼고 블록 안 Key 요소 하나만 남긴다, ADR-0036 2.6 2026-11-17 CR 결과). 같은 상품의 `rc` 화면과 `ra` 화면에서 그 요소의 텍스트와 앞뒤 형제 요소 수가 같다(결과 나이로 갈리지 않는다).

테스트 계획 1절 「본문 텍스트」(같은 git_blob): 페이지 `main` 의 `textContent` 에서 공백을 하나로 접은 값이다. 닫힌 접힘(이전 판 보기 같은 `details`) 안 글도 든다. 「문장」 은 그 텍스트를 `.`·`?`·`!` 뒤 공백에서 나눈 조각이다.

## 5. AC 원문

원본: prd.md 2절 (git_blob `4d4884faff32445cb94d234d936de3da4baaeec6`)

> ### AC-age-limit-off-004 약관·처리방침 두 언어판의 나이 문장이 기본값과 맞는다
> 시험 서버에서 한국어판·영어판 약관과 개인정보 처리방침 화면을 각각 요청하면 한국어판 본문에 만 14세 미만 이용 불가나 수집 거절을 말하는 문장이 0건이고, 영어판 본문에 만 13세 미만 이용 불가를 말하는 문장이 1건 이상이며 만 14세 미만 이용 불가를 말하는 문장이 0건이고, 네 화면 모두 법정대리인 동의를 받거나 확인한다고 말하는 문장이 0건이다. 판정 낱말 목록은 S3 가 이 에픽 전 문서의 해당 문장에서 뽑아 시험에 적는다.
>
> ### AC-age-limit-off-006 판정 집계 명령이 픽스처에서 기간과 숫자 셋만 기대값대로 낸다
> 아래 픽스처를 담은 시험 D1 에서 판정 기간을 주고 판정 집계 명령을 돌리면 출력이 기간과 숫자 셋뿐이고 숫자가 개인 결과 5, 만 14세 미만 결과 2 이며 셋째(결제 시작 행이 있는 만 14세 미만 결과)는 숫자 대신 「잴 수 없음」 이다. `luck-deep` 이 결제 확인 전 구매 행을 만들지 않아 결제 시작을 셀 수 없기 때문이다(N절 2026-11-15 CR). 출력에 픽스처의 생년월일·결과 아이디·닉네임 문자열이 0개이고, 명령을 돌리기 전과 뒤의 표마다 행 수가 같다.
> - 기간 안 개인 결과: 만 30세 2건, 생성 시각 기준 만 13세(14번째 생일 하루 전) 2건, 생성 시각에 14번째 생일 당일인 1건
> - 기간 밖에 만들어진 만 13세 개인 결과 1건, 기간 안 궁합·그룹 상대로 들어온 만 13세 입력 1건
> - 구매 표: 기간 안 만 13세 결과 하나를 대상으로 결제 확인까지 마친 `luck-deep` 행 1건, 만 30세 결과 하나를 대상으로 한 `year-deep` 결제 시작 행(결제 확인 전) 1건. 결제 확인을 마친 `luck-deep` 행이 있어도 셋째는 「잴 수 없음」 이다(결제 완료를 결제 시작으로 바꿔 세지 않는다)
>
> ### AC-age-limit-off-007 개인 결과 결제 화면 넷에 같은 미성년자 취소 안내가 구매 버튼 앞에 있다
> 한국어판에서 시험일 기준 만 10세 결과와 만 30세 결과의 `luck-deep`·`year-deep` 결제 화면 넷을 각각 열면 화면마다 미성년자가 법정대리인 동의 없이 한 결제는 취소할 수 있다는 안내 문장이 문서 순서상 구매 버튼보다 앞에 1건 있고 네 화면의 그 문장이 서로 같다.
