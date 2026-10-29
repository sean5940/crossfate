<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-29
last-reviewed: 2026-10-29
status: active
epic-key: global-launch
task-id: TASK-7
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/tasks/TASK-7.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-7 무료 결과·궁합 문장과 리포트 원천·읽기 함수·열어보기 요청이 끝 인자 locale 을 받아 영어 화면에서 영어 문장과 영어 열어보기 단계를 낸다

## 판정 요약

- 만드는 것: 리포트·궁합 유료 항목 원천(`report-content-source.ts`·`match-paid-items-source.ts`)과 읽기 함수(`getReportView`)·`openReport`·열어보기 route 가 `locale` 을 끝까지 넘기게 한다. `OPEN_STEP_MESSAGES_EN` 값을 채우고 `OpenStepReport` 가 요청 본문에 `locale` 을 싣는다. 결과·궁합·초대 페이지에 `data-ux-key` 를 단다. 인수 시험이 부르는 진입점(`resultPageElement`·`matchPageElement`·`invitePageElement`·`createFreeResultForTest`·`createMatchForTest`)이 en 을 그대로 그리게 한다. 영어 무료 결과·궁합 문장 원천은 이미 있다(`packages/narrate/src/locales/en/`, TASK-0a N절 17행). 새 영어 문장은 쓰지 않는다. 1주 초과 리스크(task 3절)에 해당하지 않으므로 blocked 가 아니다.
- 지금 판정할 것:
  1. **V1 의 TC-016 은 이 task 만으로 green 이 되지 않습니다(시험 쪽 선결).** `report-slot-en.test.ts` 의 `afterEach` 가 `expectHeads({ specEn: true })` 입니다. 이 단언은 `SALE_MESSAGES_EN`(TASK-9)·`OPEN_STEP_CHECKOUT_MESSAGES_EN`·`CHECKOUT_PAYMENT_MESSAGES_EN`(TASK-10)·`COMMON_ENGLISH_LEGAL_MESSAGES`(TASK-8)까지 `SPEC_EN` 과 견줍니다. 지금 base 에서 넷 모두 빈 스텁입니다. TC-045 가 같은 문제를 `specEn: "unconfirmed"` 로 풀었던 전례가 있습니다(PR #231·#232). 기본값은 이렇습니다. 이 task 는 시험을 고치지 않습니다. `support/keys.ts` 에 `specEn: "openStep"`(`OPEN_STEP_MESSAGES_EN` 만 견줌)을 더하고 `report-slot-en.test.ts` 가 그것을 쓰게 하는 시험 고침 PR 을 선행으로 요청합니다. 그 PR 이 합쳐지기 전에는 TC-016 두 건의 본문 단언만 통과하고 `afterEach` 만 실패로 남습니다.
  2. **brief 5.2 의 `02.result_error` 를 `result/[id]/not-found.tsx` 로 답니다.** 지금 결과 없음 화면은 모든 라우트가 함께 쓰는 `app/[locale]/not-found.tsx`(`06.not_found`)입니다. 결과 라우트만 Key 를 바꾸려면 라우트 단위 `not-found.tsx` 가 필요합니다. 공통 화면을 `NotFoundScreen` 으로 뽑아 Key 만 다르게 넘깁니다. 결과 라우트에서는 `06.not_found` 대신 `02.result_error` 가 나옵니다. brief 는 "기존 표시 그대로이고 로케일 en 은 `result_error` 와 홈 링크가 영어"라고만 적었으므로 이 대체가 의도에 맞는지 확인이 필요합니다.
  3. task 2절은 시험 진입점으로 `invitePageElement` 와 `localePageElement` 만 적었습니다. TC-016·045·002 는 `resultPageElement`·`matchPageElement`(`sale-screens.tsx`)도 en 으로 그려야 합니다. 지금 `renderLocale` 이 늘 ko 로 바꾸는 스텁입니다(파일 머리 주석 "구현 task 가 제거한다"). 기본값은 이렇습니다. 이 task 가 결과·궁합·초대 세 엘리먼트의 `renderLocale` 을 걷어냅니다. `checkoutFlowScreenElement` 는 TASK-10 몫으로 남깁니다. `country`·`globalLaunch`·`store` 입력은 TASK-9(안내 자리)가 쓸 때까지 계속 무시합니다.
  4. `02.free_result`·`03.free_match` 컨테이너 범위는 brief 가 "무료 결과 구획 컨테이너"라고만 정했습니다. 기본값은 이렇습니다. 결과 페이지는 `ProfileHero` 부터 `LuckyPanel` 까지(올해 자리 `yearBlock`·`thisYear` 포함)를 한 `div` 로 감쌉니다. 궁합 페이지는 `locked` 갈래와 그 밖의 갈래 모두 `header` 부터 무료 구획 끝까지 감쌉니다. `legacy`(무료 기간 기록) 갈래는 유료 카드가 이 컨테이너 안에 듭니다. 그것은 이 에픽 전 화면 그대로입니다.
  5. 리포트 자리를 쓰는 ko 페이지도 `OpenStepReport` 에 `locale="ko"` 를 넘기므로 ko 페이지의 열어보기 요청 본문에 `locale: "ko"` 가 실립니다. 컴포넌트를 직접 올리는 기존 시험(`open-flow.test.tsx:129` 의 `toEqual({ product, subjectId })`)은 prop 을 넘기지 않아 본문이 그대로입니다. 서버는 `locale` 이 없으면 ko 로 읽습니다. ko 페이지가 prop 을 넘기지 않기를 원하면 B4 의 두 페이지 줄만 바뀝니다.
- 남은 위험: 위 1번이 첫째입니다. 둘째는 결과·궁합·초대 페이지의 "손님 입력 밖 한글 0" 단언(TC-002·003)입니다. 유료 상품 안내 자리(`Paywall`, TASK-9)가 끝나야 green 이라 그 단언만 실패로 남을 수 있습니다(task V2 가 허용). `Paywall` 밖에 한글이 더 새는지는 시험을 돌려야 보입니다. 새는 곳이 이 task 영향 파일 밖이면 고치지 않고 보고서에 올립니다. 셋째는 게이트 배정 검사입니다. `verify_gate_mapping.py` 가 task 파일의 `- [ ] V1 [integration·widget]:` 꼴을 못 읽어 `GATE_MAPPING=skipped`(형식 밖)를 냈습니다. 판정이 아니므로 4절 표가 V1~V4 를 모두 담고 게이트 값이 다섯 값뿐임을 손으로 확인했습니다. 넷째는 궁합 점수 이름표입니다. en 사전 값 그대로 `Compatibility score {score}pts` 라 "88pts" 처럼 붙습니다. 이 에픽 전 en 화면 동작이라 바꾸지 않고 TASK-11 모델 검수에 올립니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-016 머리 단언이 다른 task 상수(TASK-8·9·10)에 묶임 | 시험 고침 PR(전례 #231·#232) | `support/keys.ts` 에 `specEn: "openStep"` 추가 후 `report-slot-en.test.ts` 의 `afterEach` 가 그것을 쓰게 한다. 합쳐지기 전까지 V1 의 TC-016 은 `afterEach` 실패가 남는다 |
| `02.result_error` 를 라우트 단위 `not-found.tsx` 로 달아 이 라우트의 `06.not_found` 를 대체해도 되는가 | 승인자 | 맞으면 B9 대로 진행한다. 아니면 B9 를 빼고 `02.result_error` 를 `06.not_found` 와 같은 요소로 본다는 결정이 필요하다 |

## 1. 가정·전제

- A1: 읽는 쪽 시그니처는 TASK-0a 가 이미 끝 선택 인자로 열어 두었다. `report-content.ts` 의 네 함수와 `getReportView(…, deps?, locale?)` 와 `openReport` 입력의 `locale?` 와 두 원천 인터페이스와 `OpenStepReport` 의 `locale?` prop 이 그것이다. 빠진 것은 호출 전달이다. `getReportView` 의 `pre_open`·`opened` 갈래는 아직 locale 을 넘기지 않는다(`unconfirmed` 만 넘김). `openReport` 의 세 읽기와 두 원천 구현(`DEFAULT_LOCALE` 고정)과 `OpenStepReport` 요청 본문과 route 도 같다. 모두 읽어서 확인했다.
- A2: 영어 문장 원천은 새로 만들지 않는다. `buildLuckReport`·`buildProfile`·`buildMatchProfile`·`buildMatchReport`·`fallbackNames`·`getMessages(locale).ui.premium` 이 이미 locale 을 받는다. en 팩 분량도 ko 와 비슷하다(`luckReport.json` 17,315 바이트 대 17,560). ADR-0014 6절의 `free-result-locale.ts` 는 TASK-0a 결정(A4)대로 만들지 않는다. 영어 새 문장 작성량이 0 이므로 task 3절의 1주 초과 조건에 해당하지 않는다.
- A3: `OPEN_STEP_MESSAGES_EN` 값의 정본은 UX-global-launch-02 3절 표다. 같은 값이 시험 `support/keys.ts` 의 `SPEC_EN.openStep` 일곱 칸에 있다. 구현은 그 글자와 같아야 한다. 기존 영어 번역은 없다(`open-step.json` 은 `ko` 하나뿐). 그래서 task N절이 말한 "기존 번역과 다른 점"은 없다고 PR 본문에 적는다.
- A4: 사전 자리는 `apps/web/i18n/open-step.json` 에 `en` 키를 더한다. TASK-6 의 키 짝 판정(`flattenMessageKeys`)은 `apps/web/i18n/<locale>/` 만 걸으므로 이 파일을 보지 않는다. PR 본문에 그 사실과 en 값 자리(`open-step.json` 의 `en`)를 적는다.
- A5: `getMatchPaidItemsLabels('en')` 은 스위치(`GLOBAL_LAUNCH`)와 무관하게 en 사전(`ui.match`)을 읽는다. 지금은 `isEnabledLocale(locale)` 로 거른다. en 이 꺼진 빌드에서는 ko 로 떨어져 단위 시험이 환경 값에 기댄다. `'xx'` 같은 다른 로케일은 지금처럼 ko 다(`messages.test.ts` 의 기존 단언). `getOpenStepMessages` 는 `Object.hasOwn` 사전 방식이라 `en` 키만 더하면 된다.
- A6: 열어보기 route 의 locale 판정은 값이 문자열이면서 `isLocaleEnabled(value)` 가 참일 때 그 값이다. 아니면 `'ko'` 다. 켜진 로케일이 아닌 값과 타입이 어긋난 값과 없음이 모두 ko 다. 열람 시각·환불 판정은 locale 을 보지 않는다(`openReport` 의 `markOpened` 호출은 그대로).
- A7: 결과·궁합 페이지는 이미 `reportLocale`(`locale === "en" ? "en" : "ko"`)을 `getReportView` 4번째 인자로 넘긴다(TASK-4). 이 task 는 같은 값을 `ReportArea` 에서 `OpenStepReport` 로 내린다. 다른 로케일(ja 등)은 지금 켜져 있지 않아 ko 로 읽는다.
- A8: 새 화면·뷰를 띄우는 task 가 아니다. 리포트 자리(`report_area`)는 기존 컴포넌트이고 그 안 문구만 영어다. 라우트·모달 대안 검토는 해당 없다. 결함 수정 task 도 아니라 근본 원인 표는 뺐다.
- A9: 생년월일 제출 핵심 분리(B10)는 시험 진입점 `createFreeResultForTest`·`createMatchForTest` 가 "운영 생년월일 제출 경로와 같은 서버 코드"를 부르게 하려는 것이다. 시험은 `@/app/actions` 를 빈 함수로 대체하므로 액션을 직접 부를 수 없다. 액션은 `redirect` 를 던지기도 한다. 그래서 제출 핵심을 `"use server"` 밖 모듈로 뽑는다. 액션은 그것을 부른 뒤 `redirect` 한다. 출생지 도시 번호는 `parsePlace` 가 양의 정수만 보고(`geo/place.ts:123`) 데이터에 있는지는 보지 않는다. 시험 진입점은 `1` 을 쓴다.
- A10: 접속 나라는 받지 않는다(ADR-0012 2절). 이 문서를 쓰는 동안 시험은 돌리지 않았다(게이트는 래퍼만 쓴다). 한글 단언의 현재 실패 지점은 모른다.

## 2. 영향 파일

실재를 Read·Grep 으로 확인한 경로만 적었다. 신규 파일은 같은 폴더 형제 파일의 실재로 위치를 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/open-step/report-content-source.ts` | 수정 | `report(product, subjectId, locale = "ko")` 가 `luckContent`·`matchContent` 에 locale 을 넘긴다. `buildLuckReport`·`buildProfile`·`buildMatchProfile`·`buildMatchReport`·`fallbackNames`·`getMessages(locale).ui` 가 그 값을 쓴다. `DEFAULT_LOCALE` 고정을 걷는다 | read |
| `apps/web/server/open-step/match-paid-items-source.ts` | 수정 | `items(subjectId, locale = "ko")` 가 `matchPaidItems` 에 locale 을 넘긴다 | read |
| `apps/web/server/open-step/__tests__/report-content-source.test.ts` | 수정 | en 으로 부르면 영어 제목·섹션이 나오고 인자 없으면 ko 인 케이스 | read |
| `apps/web/server/open-step/__tests__/match-paid-items-source.test.ts` | 수정 | 같은 케이스(궁합 유료 항목) | read |
| `apps/web/server/open-step/report-view.ts` | 수정 | `pre_open`·`opened` 갈래의 `loadReportOutline`·`loadReportSections`·`loadMatchPaidItems` 에 locale 전달 | read |
| `apps/web/server/open-step/open-report.ts` | 수정 | 존재 확인·본문·궁합 유료 항목 읽기에 `input.locale ?? "ko"` 전달. 켜진 로케일 판정 함수 `openLocaleOf(value: unknown): AppLocale` 을 낸다 | read |
| `apps/web/app/api/open-step/open/route.ts` | 수정 | 본문 `locale` 을 `openLocaleOf` 로 읽어 `openReport` 입력에 싣는다 | read |
| `apps/web/server/open-step/__tests__/report-view.test.ts` | 수정 | `pre_open`·`opened` 에서 원천이 받은 locale 확인. 인자 없으면 ko | read |
| `apps/web/server/open-step/__tests__/open-report.test.ts` | 수정 | 열어보기 입력 locale 이 세 읽기에 가는지와 없으면 ko 인지 확인. `openLocaleOf` 값 표 | read |
| `apps/web/i18n/open-step.json` | 수정 | `en` 키(일곱 칸)를 더한다 | read |
| `apps/web/components/open-step/messages.ts` | 수정 | `OPEN_STEP_MESSAGES_EN = openStepDictionary.en`. `getMatchPaidItemsLabels('en')` 이 en 사전을 스위치 없이 읽는다 | read |
| `apps/web/components/open-step/__tests__/messages.test.ts` | 수정 | `getOpenStepMessages('en')`·`getMatchPaidItemsLabels('en')` 값과 `'xx'` 는 ko | read |
| `apps/web/components/open-step/OpenStepReport.tsx` | 수정 | `props.locale` 이 있을 때만 요청 본문에 `locale` 을 싣는다 | read |
| `apps/web/components/open-step/ReportArea.tsx` | 수정 | `locale?: AppLocale` prop 을 받아 `OpenStepReport` 에 넘긴다 | read |
| `apps/web/components/open-step/__tests__/open-step-report-locale.test.tsx` | 신규 | prop 있음·없음의 요청 본문(`global-launch/__tests__/unconfirmed-notice.test.tsx` 의 tsx 시험 방식을 따른다) | qmd |
| `apps/web/app/[locale]/result/[id]/page.tsx` | 수정 | `ReportArea` 에 `locale={reportLocale}`. 무료 구획을 `02.free_result` 컨테이너로 감싼다 | read |
| `apps/web/app/[locale]/match/[id]/page.tsx` | 수정 | 같은 `locale` 전달. 무료 구획을 `03.free_match` 컨테이너로 감싼다(두 갈래) | read |
| `apps/web/components/global-launch/__tests__/sale-screens.tsx` | 수정 | 결과·궁합·초대 엘리먼트의 `renderLocale` 을 걷고 `input.locale` 로 그린다(시험 진입점) | read |
| `apps/web/components/BirthForm.tsx` | 수정 | `uxKeys` 에 `error` 칸을 더해 오류 문구 `p` 에 단다. 기존 호출은 칸이 없어 변화가 없다 | read |
| `apps/web/app/[locale]/invite/[id]/page.tsx` | 수정 | `BirthForm` 에 `partner_form`·`partner_birth_input`·`partner_submit`·`partner_error` Key 를 넘긴다 | read |
| `apps/web/components/LoadingScreen.tsx` | 수정 | 선택 prop `uxKey?: string` 을 바깥 `role="status"` 요소에 단다 | read |
| `apps/web/app/[locale]/result/[id]/loading.tsx` | 수정 | `02.page_loading` Key | read |
| `apps/web/app/[locale]/match/[id]/loading.tsx` | 수정 | `03.page_loading` Key | read |
| `apps/web/app/[locale]/invite/[id]/loading.tsx` | 수정 | `03.page_loading` Key(초대·궁합 두 페이지의 첫 로딩) | read |
| `apps/web/components/NotFoundScreen.tsx` | 신규 | `app/[locale]/not-found.tsx` 본문을 뽑은 표시 컴포넌트. `uxKey` prop | read |
| `apps/web/app/[locale]/not-found.tsx` | 수정 | `NotFoundScreen` 에 `06.not_found` 를 넘긴다(출력 마크업 그대로) | read |
| `apps/web/app/[locale]/result/[id]/not-found.tsx` | 신규 | 결과 없음 화면이 `02.result_error` 를 낸다 | read |
| `apps/web/components/__tests__/not-found-screen.test.tsx` | 신규 | 두 Key 와 en 문구와 홈 링크 | qmd |
| `apps/web/lib/birth-submit.ts` | 신규 | `readLocale`·`readForm`·`readNickname`·`submitReading(formData)`·`submitMatch(formData)`. `redirect` 하지 않고 결과(`{ ok: true, id, path }` 또는 `{ ok: false, error, errorField }`)를 돌려준다 | read |
| `apps/web/app/actions.ts` | 수정 | 위 세 헬퍼를 import 로 바꾼다. `createReading`·`createMatch` 는 `submit*` 결과로 `redirect` 한다 | read |
| `apps/web/lib/__tests__/birth-submit.test.ts` | 신규 | en 폼이면 경로가 `/en/result/<id>`·`/en/match/<id>`. 잘못된 입력이면 오류 문구와 `errorField` | qmd |
| `apps/web/components/global-launch/__tests__/locale-screens.tsx` | 수정 | `createFreeResultForTest`·`createMatchForTest` 몸체(시험 진입점). `localePageElement` 의 result·invite·match 갈래는 이미 위 엘리먼트로 가므로 코드 변경이 없다 | read |

확인만 하고 고치지 않는 파일은 아래와 같다.

- `apps/web/server/open-step/report-content.ts`: locale 인자가 이미 있다(A1).
- `apps/web/components/open-step/OpenedReport.tsx`·`MatchPaidItemsView.tsx`: 한글은 주석뿐이다.
- `apps/web/i18n/config.ts`·`apps/web/i18n/message-keys.ts`.
- `apps/web/app/[locale]/match/[id]/opengraph-image.tsx`: `getReportView("match-deep", id)` 를 인자 없이 ko 로 읽고 `matchOgReveal` 갈래 판정에만 쓴다. locale 이 갈래를 바꾸지 않는다. 이미지 안 한글 여부는 PR 본문에 알린다(ADR-0014 N절).
- `apps/web/test-support/locale-flows.ts`: 다른 에픽의 진입점이고 이 task 시험이 쓰지 않는다.
- `test/acceptance/**`·`integration_test/acceptance/**`: 시험은 정본 계약이라 고치지 않는다.

**손대지 말 것**: 열람 시각·환불 판정(`explainOpenMiss`·`markOpened`·`decideRefund`). 유료 상품 안내 자리(`Paywall`·`OfferArea`, TASK-9)와 결제 화면(TASK-10)과 약관(TASK-8). `unconfirmed` 갈래의 제목 읽기와 `UnconfirmedPaymentNotice`(TASK-4). open-to-unlock 인수 시험과 `apps/web/server/open-step/__tests__/*` 의 기존 케이스(인자 없이 ko 로 통과해야 한다). `OpenStepReport` 의 인자 없는 요청 본문 `{ product, subjectId }`.

### 디자인·UI 명세 대조(brief 5.2·5.3)

배치와 요소는 모두 기존 컴포넌트 그대로다. 이 task 가 바꾸는 것은 Key 와 문구뿐이다. 다르게 가는 곳은 판정 요약 2번(`result_error` 라우트 단위 not-found)과 4번(컨테이너 범위)이다.

| 화면·상태 | brief 요소·Key | 구현 | 다른 점 |
|---|---|---|---|
| 02 default | `free_result`(컨테이너) 다음 `offer_area` | `free_result` 만(B6). `offer_area` 는 TASK-9 | 없음 |
| 02 loading | `page_loading` 과 `role="status"` | `LoadingScreen` 의 기존 `role="status"` 요소에 Key(B8). en 문구는 `ui.loading` 이 이미 en | 없음 |
| 02 error | `result_error` 와 홈 링크 | `result/[id]/not-found.tsx`(B9) | 이 라우트에서 06.not_found 를 대체 |
| 02 locked | 제목·`Contents`·목차·안내·고지·`Open report` 순서. 본문 문장 없음 | `OpenStepReport` 기존 마크업. 문구는 `OPEN_STEP_MESSAGES_EN`(B3·B4) | 없음 |
| 02 locked 진행 | 버튼 비활성과 `Opening…` | `open_progress` 기존 | 없음 |
| 02 open-error | 오류 문구 영어 | `errorServer`·`errorOffline` | 없음 |
| 02 opened | 본문 영어 | 서버가 en 섹션을 낸다(B1·B2) | 없음 |
| 03 default | `free_match` 다음 `offer_area` | `free_match`(B6) | 컨테이너 범위(판정 4) |
| 03 loading | `page_loading`(초대·궁합) | 두 `loading.tsx`(B8) | 없음 |
| 03 error | `partner_error` 가 `role="alert"` 로 보이고 넣은 값이 남음 | `BirthForm` 오류 `p` 에 Key 와 `role="alert"`(B7) | 오류 `p` 에 지금 `role` 이 없다. 초대 폼에서만 단다 |
| 03 invite | `partner_form` 안에 `partner_birth_input`·`partner_submit` | B7 | 없음 |
| 03 locked·opened | open-to-unlock 02 와 같고 문구 영어. 궁합 유료 항목은 연 뒤에만 | B1~B4 | 없음 |

## 3. Commit 로드맵

각 batch 는 1 책임에 파일 5개 이하 diff 200줄 이하다. 앞 batch 는 뒤 batch 없이도 `typecheck`·기존 시험이 통과해야 한다. 인자를 빼면 모두 ko 로 돌아 기존 동작이 보존된다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 리포트·궁합 유료 항목 원천이 locale 로 문장을 만든다 | `apps/web/server/open-step/report-content-source.ts`·`apps/web/server/open-step/match-paid-items-source.ts`·`apps/web/server/open-step/__tests__/report-content-source.test.ts`·`apps/web/server/open-step/__tests__/match-paid-items-source.test.ts` | 새 케이스는 locale 인자의 판정 순서다. `'en'` 이면 영어 제목이고 인자 없음·`'ko'` 면 기존 값이다. 기존 ko 케이스는 그대로 통과 |
| 2 | 읽기 함수·열어보기·route 가 locale 을 끝까지 넘긴다 | `apps/web/server/open-step/report-view.ts`·`apps/web/server/open-step/open-report.ts`·`apps/web/app/api/open-step/open/route.ts`·`apps/web/server/open-step/__tests__/report-view.test.ts`·`apps/web/server/open-step/__tests__/open-report.test.ts` | 새 케이스는 원천 대역이 받은 locale(`pre_open`·`opened`·`openReport` 세 읽기)과 입력에 없을 때 ko 와 `openLocaleOf` 표(`'en'` 켜짐·`'en'` 꺼짐·`'xx'`·숫자·undefined)다. 열람 시각 케이스는 locale 에 영향받지 않는다 |
| 3 | 영어 열어보기 문구와 궁합 이름표 | `apps/web/i18n/open-step.json`·`apps/web/components/open-step/messages.ts`·`apps/web/components/open-step/__tests__/messages.test.ts` | 새 케이스는 `OPEN_STEP_MESSAGES_EN` 일곱 칸이 비지 않고 한글이 없음과 `getOpenStepMessages('en')` 이 같은 값이고 `'xx'` 는 ko 임이다. `getMatchPaidItemsLabels('en')` 은 네 칸이 비지 않고 `{score}` 를 포함한다. 값 자체의 글자 일치는 TC-016 머리 단언(`SPEC_EN`)이 본다 |
| 4 | 열어보기 요청에 locale 을 싣고 리포트 자리가 받는다 | `apps/web/components/open-step/OpenStepReport.tsx`·`apps/web/components/open-step/ReportArea.tsx`·`apps/web/app/[locale]/result/[id]/page.tsx`·`apps/web/app/[locale]/match/[id]/page.tsx`·`apps/web/components/open-step/__tests__/open-step-report-locale.test.tsx` | 새 시험은 prop `locale="en"` 이면 요청 본문이 `{ product, subjectId, locale: "en" }` 이고 prop 이 없으면 `{ product, subjectId }` 임을 본다. `test/acceptance/open-to-unlock/open-flow.test.tsx:129` 는 고침 없이 통과 |
| 5 | 시험 진입점이 결과·궁합·초대 페이지를 en 으로 그린다 | `apps/web/components/global-launch/__tests__/sale-screens.tsx` | `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-(016\|045)"` 로 en 렌더를 본다. TC-016 의 `afterEach` 는 판정 요약 1번대로 시험 고침 전에는 실패할 수 있다 |
| 6 | 무료 결과·궁합 컨테이너 Key | `apps/web/app/[locale]/result/[id]/page.tsx`·`apps/web/app/[locale]/match/[id]/page.tsx` | TC-002·003 의 `free_result`·`free_match` Key 단언 |
| 7 | 초대 폼 Key 넷 | `apps/web/components/BirthForm.tsx`·`apps/web/app/[locale]/invite/[id]/page.tsx` | TC-003 의 `partner_form` Key. `partner_error` 는 오류 `p` 에 단다 |
| 8 | 첫 로딩 Key | `apps/web/components/LoadingScreen.tsx`·`apps/web/app/[locale]/result/[id]/loading.tsx`·`apps/web/app/[locale]/match/[id]/loading.tsx`·`apps/web/app/[locale]/invite/[id]/loading.tsx` | `uxKey` 를 넘기지 않는 호출(`BirthForm`·`Paywall`)은 속성이 없는 채로 `typecheck` 와 기존 시험을 통과한다. 렌더 시험은 없다(5절) |
| 9 | 결과 없음 화면 Key | `apps/web/components/NotFoundScreen.tsx`·`apps/web/app/[locale]/not-found.tsx`·`apps/web/app/[locale]/result/[id]/not-found.tsx`·`apps/web/components/__tests__/not-found-screen.test.tsx` | 새 시험은 `uxKey` 두 값이 요소에 실리고 en 문구에 한글이 없음을 본다. 루트 `not-found.tsx` 출력은 `06.not_found` 로 그대로다 |
| 10 | 생년월일 제출 핵심을 액션 밖으로 | `apps/web/lib/birth-submit.ts`·`apps/web/app/actions.ts`·`apps/web/lib/__tests__/birth-submit.test.ts` | 새 시험은 `locale=en` 폼이면 경로 `/en/result/<id>`·`/en/match/<id>` 임을 본다. 잘못된 날짜면 en 오류 문구와 `errorField` 가 나온다. `inviterId` 가 없으면 궁합은 `badInvite` 다. 기존 `lib/__tests__/parse*.test.ts` 는 통과 |
| 11 | 시험 진입점 결과·궁합 만들기 | `apps/web/components/global-launch/__tests__/locale-screens.tsx` | `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-(002\|003)"` |

batch 5 는 batch 1~4 가 있어야 뜻이 있다(원천이 en 으로 불려야 TC-016 의 `sourceCalls` 가 선다). batch 11 은 batch 10 이 있어야 한다. 시험 진입점 파일은 운영 코드가 import 하지 않는다.

batch 별 구현 지침은 아래와 같다.

- B1: `luckContent(subjectId, locale)` 안의 `DEFAULT_LOCALE` 사용처(`buildLuckReport`·`getMessages`·`fallbackNames`·`buildProfile` 둘·`buildMatchProfile`·`buildMatchReport`)를 인자로 바꾼다. 원천 객체는 `report: (product, subjectId, locale = "ko") => …` 이다. `DEFAULT_LOCALE` import 가 남지 않으면 지운다. `matchPaidItems` 도 같다.
- B2: `isOpenInput` 의 반환 타입은 넓히지 않는다(기존 호출 타입 보존). route 는 `openReport({ product: body.product, subjectId: body.subjectId, locale: openLocaleOf((body as { locale?: unknown }).locale) }, request)` 로 부른다. `openReport` 는 `input.locale ?? "ko"` 를 쓴다. `openLocaleOf` 는 `typeof value === "string" && isLocaleEnabled(value) ? value : "ko"` 다.
- B3: JSON 일곱 칸은 `SPEC_EN.openStep`(`integration_test/acceptance/global-launch/support/keys.ts:108`)과 글자 하나까지 같게 옮긴다(말줄임표 `…` 한 글자). 값은 새로 쓰지 않고 정본 표를 옮긴다. `getMatchPaidItemsLabels` 의 로케일 선택은 `locale === "en" ? "en" : isEnabledLocale(locale) ? locale : DEFAULT_LOCALE` 다.
- B4: `OpenStepReport` 본문은 `JSON.stringify({ product, subjectId, ...(props.locale !== undefined ? { locale: props.locale } : {}) })` 다. 페이지는 `<ReportArea … locale={reportLocale} />` 를 쓴다.
- B5: `renderLocale` 은 `checkoutFlowScreenElement` 에만 남기고 쓰는 곳이 하나면 인라인한다. `resultPageElement`·`matchPageElement`·`invitePageElement` 는 페이지 `params` 의 `locale` 과 `RootLayout` 의 `params` 에 `input.locale` 을 그대로 쓴다. 파일 머리 주석의 "구현 task 가 제거한다" 문장은 남은 부분(TASK-9·10)만 가리키게 고친다.
- B6: 결과 페이지는 `<ProfileHero …/>` 앞에서 `<LuckyPanel …/>` 뒤까지를 `<div data-ux-key={uxKeyGL("02", "free_result")}>` 로 감싼다. 궁합 페이지는 `locked` 갈래에서 `{header}` 부터 `<PeopleStrip>`(그리고 `yearMatchBlock`)까지를 감싼다. 그 밖의 갈래는 `{header}` 부터 `neutral` 구획과 `yearMatchBlock` 까지를 `uxKeyGL("03", "free_match")` 로 감싼다. `weekBlock` 은 밖에 둔다.
- B7: `BirthForm` 의 `uxKeys` 타입에 `error?: string` 을 더한다. 오류 `p`(`state.error` 가 있을 때)에 `data-ux-key={uxKeys?.error}` 를 달고 `uxKeys?.error` 가 있을 때만 `role="alert"` 를 단다. 생년월일 입력 폼은 TASK-6 이 정한 대로 그대로 둔다. 초대 페이지는 `form: uxKeyGL("03","partner_form")`·`date: uxKeyGL("03","partner_birth_input")`·`submit: uxKeyGL("03","partner_submit")`·`error: uxKeyGL("03","partner_error")` 를 넘긴다. `place` 는 넘기지 않는다.
- B8: `LoadingScreen({ variant, uxKey })` 의 바깥 `div role="status"` 에 `data-ux-key={uxKey}` 를 단다. 세 `loading.tsx` 가 각 Key 를 넘긴다.
- B9: `NotFoundScreen` 은 `"use client"` 와 `useI18n` 을 그대로 가져온다. `result/[id]/not-found.tsx` 는 `<NotFoundScreen uxKey={uxKeyGL("02", "result_error")} />` 이다.
- B10: `submitReading` 은 `readLocale` 다음 `readForm` 다음 `saveReading` 다음 `grantOwnership` 순서와 오류 문구(`getMessages(locale).ui.errors[…]`)를 지금 `createReading` 그대로 낸다. `submitMatch` 도 `createMatch` 와 같은 순서다. 액션은 `ok` 면 `redirect(path)` 하고 아니면 `{ error, errorField }` 를 돌려준다. `"use server"` 파일은 비동기 함수만 export 하므로 헬퍼는 새 모듈에 둔다.
- B11: `createFreeResultForTest` 는 `FormData`(`date`·`time`·`locale`·`unknownTime`)를 만든다. `birthPlace` 가 있으면 `placeCountry=KR`·`placeCity=1`·`placeName=<birthPlace>`·`placeLat=37.5665`·`placeLon=126.978`·`placeTz=Asia/Seoul` 도 넣는다. `submitReading` 을 불러 `{ resultId: id, path }` 를 돌려주고 실패하면 던진다. `createMatchForTest` 는 초대한 쪽 결과를 만든 뒤 `inviterId` 를 넣은 `submitMatch` 를 불러 `invitePath`(`/<locale>/invite/<inviterId>`)와 `matchPath` 를 낸다.

## 4. 검증 매핑

게이트와 테스트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/global-launch` 래퍼로만 돌린다. 아래 명령은 어느 시험이 어느 V 를 받는지 적은 것이다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1·2·3·4 | unit | 원천 대역이 받은 locale 과 `openLocaleOf` 값 표와 `OPEN_STEP_MESSAGES_EN` 일곱 칸과 요청 본문 locale 유무(위 batch 검증 칸의 새 시험) | `corepack pnpm test test/acceptance/global-launch integration_test/acceptance/global-launch -t "TC-global-launch-(016\|017)"` 이 통과한다(en 리포트 자리 넷과 한글 0·`OPEN_STEP_MESSAGES_EN` 같음·원천이 `'en'` 으로 불림, 누르면 요청 본문 `locale: 'en'`·같은 자리 영어 본문·열람 시각). |
| V1 | 5 | integration | `integration_test/acceptance/global-launch/report-slot-en.test.ts` TC-016: luck-deep·match-deep 결제 확인 구매를 en·US 로 렌더한다. `toc`·`pre_open_notice`·`anyone_opens_notice`·`open_button` Key 가 있고 글이 `SPEC_EN.openStep` 과 같다. 자리 한글 0. 원천이 `locale: 'en'` 으로 불린다 | 위와 같은 V1 문구 |
| V1 | 4 | widget | `test/acceptance/global-launch/open-report-en.test.tsx` TC-017: `OpenStepReport locale="en"` 에서 열어보기 클릭 시 fetch 본문이 `{ product, subjectId, locale: "en" }` 이다. 같은 `report_area` 에 영어 `section_body` 가 보이고 한글 0 이며 저장소 `openedAt` 이 null 이 아니다 | 위와 같은 V1 문구 |
| V2 | 5·6·7·11 | integration | `integration_test/acceptance/global-launch/english-pages.test.ts` TC-002(`createFreeResultForTest` en 둘. 경로 `/en/result/<id>`. `free_result` Key 와 글이 비지 않음. 한글 0 은 `Seoul` 을 빼고 센다)와 TC-003(`createMatchForTest` en. 초대·궁합 경로 `/en/`. `partner_form`·`free_match` Key. 두 페이지 한글 0)과 `unconfirmed-report.test.ts` TC-045(en 제목 한글 0. 읽기 갈래 `unconfirmed`·`unchanged`). 결과 표를 PR 본문에 붙인다 | 같은 명령으로 TC-global-launch-002·003·045 를 돌린 결과 표가 PR 본문에 있고 무료 결과·궁합 컨테이너 Key·경로·결과 문장 부분과 TC-045 의 en 제목 한글 0 은 통과한다. 페이지 전체 한글 0 단언은 유료 상품 안내 자리(TASK-9)가 끝나야 green 이라 그 단언만 실패로 남을 수 있다. |
| V3 | 1·2·3·4 | static | `corepack pnpm typecheck`(CIC-0001)가 `locale` 이 끝 선택 인자이고 기본값이 ko 라 인자 없는 기존 호출이 컴파일됨을 본다. 서명 목록은 PR 본문에 `rg -n "locale" apps/web/server/open-step/report-view.ts apps/web/server/open-step/open-report.ts` 출력으로 붙인다 | `rg -n "locale" apps/web/server/open-step/report-view.ts apps/web/server/open-step/open-report.ts` 와 각 원천의 시그니처가 6절대로 끝 선택 인자이고 기본값 `'ko'` 다. open-to-unlock 인수 테스트(`test/acceptance/open-to-unlock`·`integration_test/acceptance/open-to-unlock`)가 고침 없이 통과한다. |
| V3 | 4·5 | integration | `test/acceptance/open-to-unlock`·`integration_test/acceptance/open-to-unlock` 전부가 고침 없이 통과한다(인자 없이 ko. 요청 본문에 locale 없음) | 위와 같은 V3 문구 |
| V4 | 11 | static | 게이트 래퍼 `gate_verify.sh --base origin/epic/global-launch` 에서 CIC-0001 다섯 명령이 순서대로 종료 코드 0 이다. CIC-0002 에서 base 에서 통과하던 테스트가 하나도 실패하지 않는다 | CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이고 CIC-0002 명령에서 base 에서 통과하던 테스트가 하나도 실패하지 않는다. |

TC-016 `afterEach`(판정 요약 1번)는 base 에서 이미 실패하던 케이스이므로 CIC-0002 회귀로 세지 않는다.

## 5. 리스크·트레이드오프

- 리스크 1(시험 선결): V1 의 TC-016 `afterEach` 가 다른 task 상수에 묶인다. 대응은 판정 요약 1번의 시험 고침 PR 선행이다. 그 전에는 본문 단언 통과 여부와 `afterEach` 실패 이유를 PR 본문에 나눠 적는다. 다른 task 상수를 코드로 채워 억지로 green 을 만들지 않는다.
- 리스크 2(공용 심볼 fan-in): `getReportView`·`loadReport*`·`openReport`·`ReportContentSource`·`MatchPaidItemsSource`·`getOpenStepMessages`·`getMatchPaidItemsLabels` 를 고친다. graphify skip 사유는 worktree 에서 MCP 가 막히기 때문이다. 대신 `apps/web` 전체를 Grep 으로 셌다. 운영 코드 호출처는 route 1곳과 결과 페이지 3곳과 궁합 페이지 4곳과 궁합 opengraph 1곳(`getReportView`)과 `report-view.ts`·`open-report.ts` 내부 호출이다. 새 인자는 모두 끝 선택 인자라 호환된다. caller 가 5를 넘는 파일은 시험 파일(`report-view.test.ts` 20건·`open-report.test.ts` 26건)이고 시험은 인자를 바꾸지 않는다. 대조군으로 같은 Grep 이 `getOpenStepMessages` 를 두 페이지에서 찾았다.
- 리스크 3(한글 새는 곳): 정적으로 가리지 못한 한글이 `Paywall` 밖에 있을 수 있다. 대응은 B6·B7·B11 뒤에 TC-002·003 을 돌려 첫 한글 조각을 보는 것이다. 새는 곳이 TASK-9 의 안내 자리면 그대로 두고 V2 허용 범위로 적는다. 이 task 영향 파일(결과·궁합·초대 페이지와 `BirthForm`)에서 나오면 고친다. 그 밖(예: `ShareBar`·`GenderPick`·`DeleteReading`)에서 나오면 파일 경계를 넘으므로 고치지 않고 판정 요약에 올린다.
- 리스크 4(`app/actions.ts` 리팩터): `readLocale`·`readForm`·`readNickname` 은 `pickGender`·`deleteMyReading`·`unlockReport`·`createMatch` 에서도 쓰인다. 대응은 함수 본문을 그대로 새 모듈로 옮기고 import 만 바꾸는 것이다. `"use server"` 파일에서 비동기가 아닌 export 를 만들지 않는다.
- 리스크 5(`not-found.tsx` 라우트 단위): 결과 라우트의 `notFound()` 가 새 `not-found.tsx` 로 잡히는지는 Next 렌더 환경에서만 확인된다. 시험 진입점은 페이지 함수를 직접 불러 `notFound()` 가 던지기만 한다. 대응은 표시 컴포넌트 시험(B9)과 연기 테스트다. 연기 때 존재하지 않는 `/en/result/xxxx` 를 한 번 열어 Key 를 본다(`scripts/smoke.mjs` 는 고치지 않는다).
- 트레이드오프: `getMatchPaidItemsLabels('en')` 을 스위치와 무관하게 읽게 해(A5) 단위 시험이 환경 값에 기대지 않게 했다. 스위치가 꺼진 빌드에서 en 은 어차피 404 라 노출 문제가 없다.
- 영어 새 문장은 없다. 모델 검수 대상(TASK-11 체크리스트)에 올릴 새 파일 목록은 비어 있다. 다만 `apps/web/i18n/open-step.json` 의 `en` 칸 일곱은 UXDR-0013 표의 값을 옮긴 것이다. 검수할 때 표와 같은 글자인지 대조할 수 있게 PR 본문에 파일과 자리를 적는다.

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
| 1 | V1 부분 충족 · unit report-content-source.test.ts·match-paid-items-source.test.ts (batch 1~4 뒤 래퍼 GATE_VERIFY_RESULT=green, sha=ebd5f53. 래퍼의 test 게이트는 acceptance 를 제외함)<br>V3 static 충족 · 래퍼 typecheck green | skip: worktree 라 graphify MCP 막힘. 시그니처는 끝 선택 인자(기본 ko)라 호환, Grep 으로 호출처 계수는 5절 | 안 돌림: 래퍼가 작업 중 vitest 직접 실행을 허용하지 않음 | 테스트: apps/web/server/open-step/__tests__/report-content-source.test.ts, match-paid-items-source.test.ts ← V1 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 4·화면 동작 0 (locale 기본값·인자 전달)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 부분 충족 · unit report-view.test.ts·open-report.test.ts (batch 1~4 뒤 래퍼 green, sha=ebd5f53)<br>V3 static 충족 · 래퍼 typecheck green. 기존 caller 단언 두 곳을 `(…, "ko")` 로 고침(읽기 함수가 ko 를 명시해 넘기므로) | skip: worktree 라 graphify MCP 막힘. 호출처는 Grep 으로 셈(route 1, 결과 페이지 3, 궁합 페이지 4, opengraph 1). 새 인자는 모두 끝 선택 인자 | 안 돌림: 래퍼가 vitest 직접 실행을 허용하지 않음 | 테스트: apps/web/server/open-step/__tests__/report-view.test.ts, open-report.test.ts ← V1 — 케이스 10개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 10·화면 동작 0 (locale 기본값·켜짐 판정)<br>테스트 이름: 제목 8개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 10개 = 케이스 10개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 부분 충족 · unit components/open-step/__tests__/messages.test.ts (batch 1~4 뒤 래퍼 green, sha=ebd5f53). 값 글자 일치는 TC-016 머리 단언 몫<br>V3 static 충족 · 래퍼 typecheck green | skip: worktree 라 graphify MCP 막힘. `getOpenStepMessages`·`getMatchPaidItemsLabels` 는 시그니처 불변, `OPEN_STEP_MESSAGES_EN` 은 값만 채움 | 안 돌림: 래퍼가 vitest 직접 실행을 허용하지 않음 | 테스트: apps/web/components/open-step/__tests__/messages.test.ts ← V1 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 2·화면 동작 0<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 부분 충족 · widget apps/web/components/open-step/__tests__/open-step-report-locale.test.tsx (batch 1~4 뒤 래퍼 green, sha=ebd5f53. TC-017 인수 시험은 래퍼 test 게이트가 acceptance 를 제외해 이 worktree 에서 안 돌림)<br>V3 static 충족 · 래퍼 typecheck green. open-to-unlock 인수 시험은 미실행(요청 본문은 prop 이 없으면 기존 `{ product, subjectId }`) | skip: worktree 라 graphify MCP 막힘. `OpenStepReport` 는 이미 있던 선택 prop `locale` 을 쓰기만 했고 `ReportArea` 에 선택 prop `locale?` 추가, 호출처는 결과·궁합 페이지 둘 | 안 돌림: 래퍼가 vitest 직접 실행을 허용하지 않음 | 테스트: apps/web/components/open-step/__tests__/open-step-report-locale.test.tsx ← V1 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 1<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응. 모킹: fetch 하나(상한 3 미만)<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 integration integration_test/acceptance/global-launch/report-slot-en.test.ts(TC-016) · 래퍼 test 게이트가 acceptance 를 제외해 이 worktree 에서 안 돌림 (gate: 미실행 — 래퍼 제외, satisfied: not-yet)<br>V3 static 충족 · 래퍼 typecheck (batch 5~9 뒤 결과는 아래 N절 기록 참고) | skip: 시험 진입점 파일이라 export 시그니처 불변(`renderLocale` 은 비export 라 삭제) | 안 돌림: 시험 진입점 수정이라 판별 대상 테스트 없음 | 테스트: 쓰지 않음 — 이 batch 는 인수 시험이 import 하는 시험 진입점(sale-screens.tsx)만 고치고 판정 로직을 바꾸지 않는다. 인수 TC-016·045 가 이 진입점을 거쳐 검증한다<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V2 integration english-pages.test.ts TC-002·003 의 `free_result`·`free_match` Key 단언 · 래퍼 test 게이트가 acceptance 를 제외해 이 worktree 에서 안 돌림 (gate: 미실행 — 래퍼 제외, satisfied: not-yet)<br>V3 static · 래퍼 typecheck (결과는 batch 9 뒤 기록) | skip: 페이지 default export 의 시그니처 불변, 마크업에 div 한 겹만 더함 | 안 돌림: 판정 로직 변경 없음 | 테스트: 쓰지 않음 — 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정)에 해당하는 판정을 새로 쓰거나 고치지 않고 `data-ux-key` 컨테이너만 더했다. TC-002·003 인수 시험이 Key 를 단언한다<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V2 integration english-pages.test.ts TC-003 의 `partner_form` Key 단언 · 래퍼 test 게이트가 acceptance 를 제외해 이 worktree 에서 안 돌림 (gate: 미실행 — 래퍼 제외, satisfied: not-yet)<br>V3 static · 래퍼 typecheck (결과는 batch 9 뒤 기록) | skip: `BirthForm` 의 `uxKeys` 는 선택 prop 의 선택 칸 추가라 기존 호출(칸 없음)이 그대로 컴파일된다 | 안 돌림: 판정 로직 변경 없음 | 테스트: 쓰지 않음 — 결함 종류 다섯에 해당하는 판정을 고치지 않고 `data-ux-key`·`role` 속성만 더했다. 인수 TC-003 이 Key 를 단언한다<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V2 · 이 batch 의 `page_loading` Key 는 task V 항목에 직접 대응하는 인수 단언이 없고 렌더 시험도 없다(5절). 게이트: static 래퍼 typecheck (batch 9 뒤 결과 기록). satisfied: 해당 V 없음, typecheck 로 확인 | skip: `LoadingScreen` 은 선택 prop `uxKey?` 만 더해 BirthForm·Paywall 등 기존 호출이 그대로 컴파일된다 | 안 돌림: 판정 로직 변경 없음 | 테스트: 쓰지 않음 — 결함 종류 다섯에 해당하는 판정 없이 `data-ux-key` 속성만 더했고 impl-plan 8번 batch 가 렌더 시험을 두지 않기로 했다<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | V2 보조 · widget apps/web/components/__tests__/not-found-screen.test.tsx (02 result_error 는 task V 에 직접 인수 단언이 없어 표시 컴포넌트 시험으로 본다). batch 5~9 뒤 래퍼 1회차 red(match-page-week-gate 1건: 그해 궁합 문장 다음 형제가 Paywall 이어야 함, batch 6 의 locked 컨테이너 때문), 컨테이너에서 yearMatchBlock 을 빼는 수정(872c821) 뒤 2회차 GATE_VERIFY_RESULT=green. 5개 게이트(install·test·typecheck·lint·build) 모두 통과. TC-016·017·002·003·045 인수 시험은 래퍼가 acceptance 를 제외해 안 돌림<br>판정 요약 2번(result_error 를 라우트 단위 not-found 로)은 문서 기본값대로 진행 | skip: `app/[locale]/not-found.tsx` 는 기본 export 시그니처 불변, `NotFoundScreen` 은 신규 | 안 돌림: 판정 로직 없음. Key 를 prop 으로 받아 싣는 표시 컴포넌트 | 테스트: apps/web/components/__tests__/not-found-screen.test.tsx ← V2 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 3 (Key 를 prop 에서 받아 싣는 조건부 렌더·영어 홈 링크 경로)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응. 모킹 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 10 | V2 보조 · unit apps/web/lib/__tests__/birth-submit.test.ts (batch 10~11 뒤 래퍼 green, sha=260f98c). 시험 진입점이 쓸 제출 핵심을 액션 밖으로 뺀 batch<br>V3 static 충족 · 래퍼 typecheck green | skip: worktree 라 graphify MCP 막힘. `app/actions.ts` 의 `createReading`·`createMatch` 시그니처 불변, 옮긴 `readLocale` 등은 비export 였다가 새 모듈 export. 호출처는 actions.ts 안(Grep) | 안 돌림: 래퍼가 vitest 직접 실행을 허용하지 않음 | 테스트: apps/web/lib/__tests__/birth-submit.test.ts ← V2 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 1 (초대 아이디 검사가 저장보다 먼저)·null 빈값 3 (폼 locale 에 따른 경로 접두 2·틀린 날짜 오류 1)·화면 동작 0<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응<br>모킹: ownership·store 둘(상한 3 미만)<br>주석 문체: 직역·의인화·자리 0건 |
| 11 | V2 integration english-pages.test.ts TC-002·003 (createFreeResultForTest·createMatchForTest 몸체) · 래퍼 test 게이트가 acceptance 를 제외해 이 worktree 에서 안 돌림 (gate: 미실행 — 래퍼 제외, satisfied: not-yet). batch 10~11 뒤 래퍼 GATE_VERIFY_RESULT=green(5개 게이트 통과, 코드 sha=260f98c)<br>V4 static 충족 · 같은 래퍼 green | skip: 시험 진입점 파일이라 운영 코드가 import 하지 않고 export 시그니처 불변 | 안 돌림: 시험 진입점이라 판별 대상 테스트 없음 | 테스트: 쓰지 않음 — 이 batch 는 인수 시험이 import 하는 시험 진입점만 채웠고 판정은 batch 10 의 submitReading·submitMatch 에 있다. 인수 TC-002·003 이 이 진입점으로 검증한다<br>주석 문체: 직역·의인화·자리 0건 |
| 마무리 | 인수 시험을 메인이 직접 돌림(`corepack pnpm test test/acceptance/global-launch integration_test/acceptance/global-launch -t "TC-global-launch-(002\|003\|016\|017\|045)"`). 처음엔 TC-002·003·016·045 가 시험 진입점이 스위치를 켜지 않아 실패(en 이 꺼진 언어 → `/result` 경로·404). 진입점이 `vi.stubEnv("GLOBAL_LAUNCH","on")` 을 부르게 고친 뒤(784c82c) TC-002·003·017·045 통과, TC-016 은 본문 단언 통과·afterEach 머리 단언(`SALE_MESSAGES_EN` 등 TASK-8·9·10 상수)만 실패(판정 요약 1번)<br>V3 · open-to-unlock 인수 시험 199/201 통과. 실패 2건(support-ux-copy·support-ux-registry)은 open-to-unlock brief.md 와 시험 지원 상수 대조이고 두 입력 모두 이 diff 밖(`git diff --stat 3ae7d75 HEAD` 빈 출력)<br>V4 · 래퍼 GATE_VERIFY_RESULT=green sha=784c82c | skip: 시험 진입점 파일, export 시그니처 불변 | 안 돌림: 시험 진입점 수정 | 테스트: 쓰지 않음 — 시험 진입점의 환경 값 켜기만 고쳤고 인수 TC-002·003·016·045 가 이 진입점으로 검증한다<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 착수 지점: 3ae7d75
- 이 문서는 무인 자율 모드로 썼다. 애매한 곳(판정 요약 1~5번)은 가장 관습적인 선택을 기본값으로 적었다.
- 선행 구현 문서 `impl/TASK-4.md` 는 배경으로만 읽었다. `getReportView` 4번째 인자와 `unconfirmed` 갈래는 TASK-4 가 이미 머지했다.
- PR 본문에 적을 것은 여섯이다. (1) V2 시험 결과 표 (2) `open-step.json` 이 `message-keys` 판정 밖이라는 사실과 en 값 자리 (3) 영어 새 문장 없음 (4) 결과·궁합 opengraph 이미지 안 한글 여부(ADR-0014 N절. 고치지 않고 알림) (5) V3 의 `rg` 출력 (6) TC-016 `afterEach` 실패 사유와 선행 시험 고침 PR 번호.

### 오케스트레이터 기록 (2026-10-29, 검토 차단 뒤)

- (가) TC-016 머리 단언(판정 요약 1번)은 시험 고침 PR #236 이 에픽에 머지돼 풀렸다. `report-slot-en.test.ts` 가 `specEn: "openStep"` 으로 열어보기 문구 상수만 견준다. 에픽을 합친 head 에서 `-t "TC-global-launch-0(02|03|16|17|45) "` 8건이 모두 통과했다(016 둘 포함). V1 은 이제 문자 그대로 충족한다.
- (나) 독립 검토 차단(build-engineer-01): 기존 시험 `open-report.test.ts`·`report-view.test.ts` 의 `loadMatchPaidItems` 호출 단언 두 곳을 `(…, "ko")` 로 고친 것이 task 2절 「고침 없이 green(인자 없이 ko)」을 어겼다. 구현을 바꿔 단언 두 곳을 base 모양으로 되돌렸다.
  - `open-report.ts`·`report-view.ts` 가 locale 이 없을 때 `"ko"` 를 채워 넘기지 않는다. 본문 읽기에는 `undefined` 를 그대로 넘기고 `loadMatchPaidItems` 는 인자를 빼고 부른다. 읽기 함수와 원천은 locale 이 없으면 ko 로 읽는다.
  - 이 task 가 새로 더한 "locale 이 없으면" 시험 둘은 `"ko"` 대신 locale 을 넘기지 않는지를 본다.
  - `git diff origin/epic/global-launch` 에서 두 기존 시험 파일이 지운 줄은 `openLocaleOf` 를 더한 import 한 줄뿐이다. `apps/web/server/open-step` 단위 시험 112건 통과.
- (다) V3 의 open-to-unlock 인수 시험 실패 2건(support-ux-copy·support-ux-registry)은 이 task 와 무관하다. 두 시험은 `.planning/epics/open-to-unlock/brief.md` 를 읽는데 이 파일이 에픽 기준에도 없다. 두 시험의 입력(`.planning/epics/open-to-unlock`·`integration_test/acceptance/open-to-unlock`)은 `git diff --stat origin/epic/global-launch` 출력이 비어 이 diff 가 건드리지 않았다. Key 를 `06.not_found` 에서 `02.result_error` 로 바꾼 결과 라우트는 이 두 시험이 읽지 않는다.
