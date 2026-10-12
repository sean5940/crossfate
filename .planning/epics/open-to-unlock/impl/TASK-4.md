<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-12
last-reviewed: 2026-10-12
status: active
epic-key: open-to-unlock
task-id: TASK-4
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/tasks/TASK-4.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-4 결과·궁합 페이지와 opengraph 이미지·서버 액션이 getReportView 로만 본문을 다루고 보호 경로 렌더 테스트가 누출 0 을 보고한다

## 판정 요약

승인자가 표 네 개를 끝까지 읽지 않고도 "지금 내가 정할 것"을 알 수 있게 맨 앞에 둔다. 번호를 붙이지 않는 예외 섹션이다(`_conventions.md` 2절).

- 만드는 것: UI task 다(1절 「화면 명세 대조」·「화면 목록」). 결과·궁합 페이지의 리포트 자리를 `getReportView` 한 곳에서 판정한다. 결과가 `pre_open`·`opened` 이면 `<ReportArea view messages={getOpenStepMessages(locale)} />` 를 그린다(결과 페이지는 `LuckReportView`·`Paywall` 자리에 궁합 페이지는 `MatchReportView` 자리에). `unchanged` 이면 기존 렌더를 그대로 둔다. 궁합 공유 이미지는 점수·등급을 궁합 페이지 위쪽과 같은 때 보인다(`isUnlocked` 대신 `getReportView` 로 판정). 기존 렌더가 본문을 열어도 되는 구매와 유료 요약(궁합 위쪽·공유 이미지 점수)을 보이는 때는 순수 함수 둘(`legacyBodyOpen`·`paidSummaryVisible`)로 한 곳에 모으고 단위 시험을 붙인다. 파일은 5개(신규 2·수정 3)이고 batch 는 4개다. 착수 전 인수 TC 여섯(001·002·011·016·040·041)이 모두 red 다(2026-10-12 `7c19936` 에서 확인). 원인은 하나다. 두 페이지가 `getReportView`·`ReportArea` 를 아직 쓰지 않는다. 열기 전 응답에는 본문이 원래 없어 누출 단언은 이미 0 이다. 모자란 것은 `report_area` Key(001·002)와 연 뒤 `section_title`·`section_body`(011)와 연 상태 대조군의 본문 문장(016·040·041)이다. 이 task 가 끝나면 여섯이 green 이 된다.
- 지금 판정할 것:
  1. **궁합 페이지 열기 전 위쪽 영역(범위 해석).** task 2절 비목표(「페이지 위쪽 기존 결과·궁합 영역」)와 brief 5.2(리포트 자리만 말함)를 따라 열기 전(`pre_open`)에도 궁합 점수·강점/부딪힘 카드·조언은 기존대로 보인다. 바뀌는 것은 `MatchReportView` 자리(상세 리포트)뿐이다. 그런데 궁합 상품 설명(`packages/narrate/src/locales/ko/products.json` 의 `match-deep.includes` 첫 줄)은 "궁합 점수와 한 줄 총평"을 유료 포함 항목으로 적는다. 열기 전에 점수가 보이면 열지 않고 환불을 문의하는 구매자도 점수를 본 셈이다. task 가 이 범위를 정하지 않아 좁은 쪽(위쪽을 건드리지 않음)을 골랐다. PO 가 "열기 전에는 점수도 가린다"로 정하면 후속 task 로 낸다(미결 사안 1행).
  2. **궁합 공유 이미지는 궁합 페이지 위쪽과 같은 때 점수를 보인다.** task 2절은 공유 이미지가 섹션 본문을 쓴다고 추정했지만 이미지는 섹션 본문을 쓰지 않고 점수·등급·강점/부딪힘 개수만 쓴다. `isUnlocked` 로 가르던 것을 `getReportView` 판정(`paidSummaryVisible`)으로 바꾸되 보이는 때는 그대로 둔다. 열기 전(`pre_open`)·연 뒤(`opened`)·무료 기간 기록이면 보이고 구매 없음·환불됨이면 지금처럼 "??" 다. 이미지 주소를 아는 사람은 같은 궁합 페이지도 열 수 있어서 이미지만 가리면 막는 것이 없고 페이지(판정 1)와 어긋나기만 한다. 오케스트레이터가 계획 초안의 "열기 전에는 이미지 점수를 가린다"를 이렇게 바꿨다(동작 변경을 줄이는 쪽). PO 가 1번을 "가린다"로 정하면 페이지와 이미지를 같은 함수 한 곳에서 함께 바꾼다.
  3. **task 2절 추정과 다른 곳(코드를 바꾸지 않는 파일).** 결과 공유 이미지(`result/[id]/opengraph-image.tsx`)는 구매 판정도 유료 본문도 쓰지 않는다(유형 이름과 행운 요일·행성·색만 쓴다). 서버 액션 `unlockReport`·`confirmPayment` 와 결제 복귀 route 는 이미 본문을 읽지 않으며 반환 꼴이 고정이다(`FormState` 와 303/404). `OPEN_STEP_GUARDED_ROUTES` 에 TASK-0a 가 더한 다른 경로도 없다(8개 전부 이 task 의 두 페이지·두 공유 이미지·두 서버 액션·결제 복귀·`/api/open-step/open`). 그래서 이 파일들은 고치지 않고 TC-016·040 이 계속 0 을 보는지로 지킨다. 근거는 2절 「손대지 말 것」.
  4. **영수증(계약 내용 줄) 보존. brief 5.1·5.2 에 없는 요소를 더한다.** 지금 `PurchaseReceipt` 는 `LuckReportView`·`MatchReportView` 안에 있다. `ReportArea` 로 바꾸면 소유자의 계약 내용 표시가 사라진다. 표시 의무가 걸린 줄일 수 있어 소유자에게만 `ReportArea` 아래에 따로 그린다(`receiptForOwner` 그대로). 이 줄에는 본문이 없어 누출과 상관없다. 반대로 `PaidBadge`("상세 리포트" 배지)는 brief 에 없어 `ReportArea` 로 바뀌면서 사라진다. 리포트 제목 `h2` 는 같은 문구(`p.luckTitle`·`p.matchTitle`)를 `report_title` 이 대신한다.
  5. **기존 렌더 쪽 방어(도달하지 않는 상태의 동작 변경).** `unchanged` 이면서 결제가 확인되고 환불 안 된 구매는 리포트 원천이 null 일 때만 생긴다. 실제로는 도달하지 않는 상태다. 지금은 이 상태에서 기존 렌더가 본문을 낸다. 이 task 는 그 상태에서 본문을 내지 않는다(결과 페이지는 `Paywall` 궁합 페이지는 잠긴 레이아웃). V5 의 "열람 시각 없는 결제 확인 구매의 본문을 만들지 않는다"를 줄마다 참으로 만들기 위해서다. 무료 기간 기록(`settled` 거짓)은 지금처럼 기존 렌더로 본문을 연다.
  6. 인수 TC·지원 모듈은 고치지 않는다. 구현이 TC 에 맞춘다.
- 남은 위험: (a) 결제 안내와 영수증 문구가 열어보기 흐름과 어긋난다. 영수증 `delivery` 값("결제가 끝나면 바로 이 화면에 열려요")과 결제 구획의 "결제하면 바로 이 화면에서 볼 수 있습니다"(`products.json` 의 `delivery`)가 열기 전 표시 옆에 놓인다. 고치려면 `ui.json` 9개 로캘과 `check-locale` 검사를 함께 만져야 해서 이 task 에서 고치지 않는다. 운영 배포는 사람이 ADR-0003 순서 5 로 하므로 그 전에 고치면 사용자에게 보이지 않는다(미결 사안 2행). (b) TASK-3 에서 넘어온 두 가지가 있다. AS-IS/TO-BE 캡처 20장과 `--font-size-body`(16px `text-base`) 시안 대조다. 시안 CSS 는 Source 에 없어 대조하지 못한다(미결 사안 3행). 캡처를 이 무인 파이프에서 찍을 수 있는지도 정해지지 않았다. (c) 열기 전·연 뒤 요청마다 같은 리포트를 두 번 계산한다(페이지의 `buildLuckReport`·`buildMatchReport` 와 원천). Workers CPU 한도(30s) 안에는 든다. 다만 공유 이미지는 크롤러 요청에도 연 구매의 전체 본문을 읽는다(5절 R2). (d) `getReportView` 는 저장소·원천 오류를 삼키지 않고 던진다. 원천 읽기 실패가 새 500 경로가 된다(TASK-2 설계, 5절 R4). (e) 인수 TC 는 공유 이미지의 점수 노출을 보지 못한다. 응답이 바이너리라 오라클이 `loadReportSections` 호출 수뿐이다. 판정 2번은 단위 시험(`paidSummaryVisible`)과 리뷰가 받는다. (f) `verify_gate_mapping.py` 가 `GATE_MAPPING=skipped` 를 냈다. task V 줄이 `V1 [integration]:` 꼴이라 스크립트의 V 항목 정규식이 번호 뒤 태그를 읽지 못해 판정하지 않은 것이다(`skipped_format=1`). 통과로 세지 않고 4절 표를 task V1~V6 과 손으로 대조했다. 게이트 칸 값은 `integration`·`unit`·`static` 뿐이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 궁합 페이지 열기 전(`pre_open`)에 점수·강점/부딪힘 카드·조언을 보일지 가릴지(판정 1·2) | PO | "가린다"로 정하면 열기 전 궁합 페이지를 `LockedMatchHero`+`PeopleStrip` 위에 `ReportArea` 를 얹는 모양으로 바꾸고 `paidSummaryVisible` 의 `pre_open` 갈래를 거짓으로 바꾸는 후속 task 를 낸다(페이지·공유 이미지가 함께 바뀐다). "보인다"로 정하면 할 일이 없다 |
| 영수증 `delivery`·`products.json` 의 `delivery`·결제 구획 안내가 열어보기 흐름과 어긋남(남은 위험 a) | PO·문구 소유자 | 열어보기 흐름에 맞는 문구를 정하고 `ui.json` 9개 로캘과 `check-locale` 을 함께 고치는 후속 task. 운영 배포(ADR-0003 순서 5) 전까지 |
| `--font-size-body` 실제 값과 Product 시안(`tokens.css`·`screens.css`)의 간격·색(TASK-3 에서 넘어옴) | Product 디자인 소유자 | 화면이 붙은 뒤 안내 문구 `text-base`(16px)가 시안의 본문 크기 이상인지 대조한다. 더 크면 `OpenStepReport.tsx` 안내 문구 클래스 한 곳만 올린다 |

## 1. 가정·전제

구현 시작 전 명시화한 가정. 사용자가 동의한 뒤에만 다음 단계 진입.

- A1. 기준 커밋은 `7c19936`(origin/epic/open-to-unlock)이다. 선행 TASK-0m·2·3 이 머지돼 `getReportView`(`server/open-step/report-view.ts`)·`ReportArea`·`OpenStepReport`·`OpenedReport`·`getOpenStepMessages` 가 코드에 있다(Read 로 확인). 이 task 는 그 공개 API 를 바꾸지 않고 부르기만 한다.
- A2. 컨테이너는 페이지 안의 리포트 자리(화면 안 요소)다. UXDR-0001(brief 5.4)이 정했고 대안을 다시 보아도 배제 근거가 선다. 새 라우트는 열었다는 사실이 서버 열람 시각 하나로 정해지는데(ADR-0001) 주소가 같은 상태를 한 번 더 든다. 모달은 PRD 5절이 확인 창을 두지 않기로 했고 안내 문구가 버튼 앞에 늘 보인다. 바텀시트는 긴 본문이 시트 안에 들어가 페이지 흐름(공유·인쇄 구획) 밖으로 나간다. 시안 헤더 모양(X 닫기)은 근거로 쓰지 않았다.
- A3. **`ReportArea` 는 `view === "paywall" && luckReport` 조건 밖에 둔다.** 인수 TC 의 저장된 결과는 `{ date: "1990-05-15" }` 로 성별이 없다. 열 해 흐름(`readings.saju.raw.luck`)은 성별이 있을 때만 계산된다(`packages/engines/src/saju/index.ts` 156줄). 그래서 시험 환경에서 `buildLuckReport` 는 null 이고 `genderPickView` 는 `"none"` 이다. 조건 안에 두면 TC-001·011·041 에서 자리가 통째로 사라진다. 운영에서는 `pre_open`·`opened` 이면 원천이 null 이 아니므로 `luckReport` 도 null 이 아니라서 결과가 같다. 판정은 `getReportView` 하나가 한다.
- A4. `unchanged` 갈래의 기존 렌더는 그대로 두되 `legacyBodyOpen(view, purchase)` 가 참일 때만 본문을 연다. 참은 `view.kind === "unchanged"` 이고 `purchase` 가 있고 `purchase.settled` 가 거짓일 때(무료 기간 기록)뿐이다. 구매 없음·환불됨(`findUnlockedPurchase` 가 null)·결제 확인 구매는 거짓이다. 거짓이면 결과 페이지는 `Paywall` 을 궁합 페이지는 잠긴 레이아웃을 낸다(판정 5).
- A5. 궁합 페이지는 `showPurchased = paidSummaryVisible(reportView, purchase)`(= `reportView.kind !== "unchanged" || legacyBodyOpen(...)`) 로 레이아웃(잠금/구매)을 고른다. 구매 레이아웃 안에서 `reportView.kind !== "unchanged"` 이면 `MatchReportView` 자리에 `ReportArea` 를 두고 아니면 `MatchReportView` 를 그대로 둔다. 구매 레이아웃의 나머지(점수·카드·조언·`resultLinks`)는 건드리지 않는다(판정 1).
- A6. `getReportView` 는 `findUnlockedPurchase` 와 따로 구매를 한 번 더 읽는다. 영수증이 옛 `Purchase` 모양(`paymentId`·`amount`)을 요구해 `findUnlockedPurchase` 를 없앨 수 없다. 두 읽기 사이에 환불이 끝나면 `purchase` 는 null 인데 뷰는 `pre_open` 일 수 있다. 그 경우 영수증은 null 이라 그리지 않고 `ReportArea` 는 그대로 그린다(누르면 409 가 나는 TASK-2 의 알려진 경우와 같은 모양).
- A7. 공유 이미지는 `Promise.all` 에 `getReportView("match-deep", id)` 와 `findUnlockedPurchase("match-deep", id)` 를 함께 넣고 `paidSummaryVisible(view, purchase)` 로 `unlocked` 를 정한다(궁합 페이지 `showPurchased` 와 같은 함수). 이미지는 `loadReportSections` 결과를 쓰지 않지만 `opened` 일 때 `getReportView` 가 그 본문을 읽는다. 이 선택의 근거는 5절 R2.
- A8. Next 16 코드라 착수 전에 `apps/web/node_modules/next/dist/docs/01-app/03-api-reference/01-directives/use-client.md`(서버 페이지가 클라이언트 컴포넌트에 직렬화되는 props 를 넘기는 규칙)와 `.../03-file-conventions/01-metadata/opengraph-image.md` 를 본다. `params` 는 Promise 라 `await` 한다(기존 코드가 이미 그렇다).
- A9. 인수 TC(`test/acceptance/**`·`integration_test/acceptance/**`)와 지원 모듈은 고치지 않는다. 페이지 기본 export 는 TC 가 `{ params: Promise.resolve({ locale: "ko", id }) }` 로 동적 import 해 부르므로 export 이름·시그니처를 바꾸지 않는다.
- A10. 이 task 는 `docs/architecture.md` 4.2 그림(잠금 판정이 `findUnlockedPurchase` 라고 적힌 곳)을 고치지 않는다. 살아있는 문서 갱신은 `/document-release` 몫이다(Notes).

### 화면 명세 대조 (brief 5.1·5.2 ↔ 이 계획)

화면 01(결과 페이지 luck-deep)과 02(궁합 페이지 match-deep)는 문구·배치·Key 가 같고 `screen` 값만 다르다. 컴포넌트 안의 배치·Key 는 TASK-3 가 이미 채웠다. 이 task 는 컴포넌트를 페이지의 어느 자리에 놓고 어느 구매 상태에서 그리는지만 정한다.

| 항목 | brief 5.1·5.2 / UXDR-0001 명세 | 이 계획 | 다른 점 |
|---|---|---|---|
| 리포트 자리 컨테이너 | `report_area` 하나가 열기 전·연 뒤 표시를 모두 품는다. 새 페이지·대화 상자 없음 | 두 페이지 모두 `ReportArea` 한 요소가 `report_area` 를 낸다. 결과 페이지는 `LuckyPanel` 뒤·'계산 근거' 접힘 앞에 놓고 궁합 페이지는 중립 카드 구획 뒤·`resultLinks` 앞에 놓는다(각각 지금 `LuckReportView`·`MatchReportView` 자리) | 없음 |
| 열기 전 읽기 순서 | 리포트 제목 → `목차` 머리말 → 목차 목록(`ol`/`li` 링크 모양 없음) → 안내 문구 → 열어보기 버튼. 본문 문장은 화면·응답에 없다. 확인 창·동의 칸 없음 | `pre_open` 뷰를 `ReportArea` 에 넘긴다. 순서·Key·안내 문구는 컴포넌트가 낸다(TASK-3). 페이지는 확인 창·동의 칸을 더하지 않는다. `pre_open` 뷰에 `sections` 가 없어 본문이 클라이언트 payload 로도 가지 않는다 | 없음 |
| 연 뒤 | 리포트 제목과 섹션마다 제목·본문. 목차·안내·버튼 없음. 다시 방문해도 같은 표시이고 열람 시각이 있었는지는 화면에 드러나지 않는다 | `opened` 뷰를 `ReportArea` 에 넘긴다(`focusFirstSection` 없음. 방금 연 경우의 초점 이동은 클라이언트 `OpenStepReport` 가 맡는다) | 없음 |
| 화면 번호 | 01 은 luck-deep 02 는 match-deep | 결과 페이지는 `getReportView("luck-deep", id)` 궁합 페이지는 `getReportView("match-deep", id)` 를 부른다. `screenOf` 가 컴포넌트 안에서 `01`·`02` 를 고른다 | 없음 |
| 결제 확인 전·환불됨·구매 없음 | 표시를 바꾸지 않는다(PRD 5절) | `unchanged` 로 기존 `Paywall`(결과)·잠긴 레이아웃(궁합)이 그대로 나간다 | 없음 |
| 배포 전 결제 확인 구매 | 배포 때 채워진 열람 시각으로 연 뒤 표시가 바로 보인다 | 코드가 아니라 채우기(TASK-6)와 배포 순서(TASK-8)가 맡는다. 이 task 는 열람 시각이 있으면 `opened` 로 보이는 것만 지킨다 | 없음 |
| 계약 내용 줄(영수증) | 명세에 없음 | 소유자에게만 `ReportArea` 아래에 `PurchaseReceipt` 를 그린다 | **더함**(판정 4) |
| "상세 리포트" 배지(`PaidBadge`) | 명세에 없음 | `pre_open`·`opened` 에서는 그리지 않는다 | **뺌**(판정 4) |
| 궁합 페이지 위쪽(점수·카드·조언) | 명세에 없음 | `pre_open` 에서도 기존대로 보인다 | 판정 1 |

화면 시험이 보는 Key는 두 화면 모두 `data-ux-key="ux.open_to_unlock.<NN>.<element>"` 꼴이다. 열기 전 페이지에서는 `report_area`·`report_title`·`toc_heading`·`toc`·`toc_item`·`pre_open_notice`·`open_button` 이 있어야 하고 연 뒤 페이지에서는 `report_area`·`report_title`·`section_title`·`section_body` 가 있어야 한다. `open_progress`·`open_error` 는 클라이언트 상태(여는 중·오류)에서만 생겨 서버 렌더 페이지에는 없다.

### 화면 목록 (AS-IS/TO-BE 캡처)

TASK-3 가 컴포넌트만 만들고 페이지에 붙이지 않아 AS-IS(지금 페이지가 구매자에게 유료 리포트를 바로 보이는 화면)와 TO-BE(열어보기 단계)의 실화면 비교를 이 task 의 PR 에서 찍기로 넘겼다. 코드 batch 가 아니라 PR 첨부다.

- 화면: UX-open-to-unlock-01(결과 페이지 luck-deep 자리), UX-open-to-unlock-02(궁합 페이지 match-deep 자리)
- 상태: 열기 전·여는 중·오류·오프라인·연 뒤. 여는 중·오류·오프라인은 Playwright `route` 로 `/api/open-step/open` 요청을 지연·500·abort 시켜 만든다
- 폭: 360 과 1280 (오프라인 문구가 긴 줄로 넘치지 않는지는 360 에서 본다)
- 합계: 2 화면 × 5 상태 × 2 폭 = 20장
- 찍는 방법: 로컬 `corepack pnpm dev` 로 결제 확인 구매(열람 시각 없음)와 열람 시각이 있는 구매를 파일 저장소에 만든다. 개발용 결제 어댑터는 `settled` 거짓 기록만 만들므로(= `unchanged`) 열기 전 표시를 보려면 `.data/store.json` 에 `settled: true` 와 `paidAt` 을 채운 시험용 구매 행을 넣어야 한다. 칸 이름은 `apps/web/server/purchases/file-purchase-store.ts` 가 읽는 이름을 따른다. 이 파일에는 생년월일이 있어 커밋하지 않는다(AGENTS.md).
- 찍지 못하면 PR 본문 확인 표에 `미확인` 으로 남기고 판정 요약 남은 위험 (b)에 이유를 적는다.

## 2. 영향 파일

**추정이 아니라 검증된 경로**. 아래 기존 파일 세 개는 Read 로 현재 내용을 확인했다. 신규 두 파일의 부모 디렉터리(`apps/web/server/open-step/`·`.../__tests__/`)는 실재한다. 페이지·공유 이미지가 각각 한 파일이라 후보를 좁힐 근거가 따로 필요한 곳은 없다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/open-step/legacy-body-gate.ts` | 신규 | `legacyBodyOpen(view, purchase)` 와 `paidSummaryVisible(view, purchase)` 두 순수 함수. `ReportView` 는 `import type` 으로만 가져와 런타임에 구매 저장소·`server-only` 를 끌어오지 않는다. 세 곳(결과 페이지·궁합 페이지·궁합 공유 이미지)이 같은 판정을 쓰게 한다 | read |
| `apps/web/server/open-step/__tests__/legacy-body-gate.test.ts` | 신규 | 위 두 함수의 판정 순서·null 갈래를 모킹 0개로 시험한다 | read |
| `apps/web/app/[locale]/result/[id]/page.tsx` | 수정 | 리포트 자리를 `getReportView("luck-deep", id)` 로 판정한다. `pre_open`·`opened` 면 `ReportArea`(+소유자 영수증) `unchanged` 면 기존 `LuckReportView`/`Paywall`(`legacyBodyOpen` 으로 본문을 연 갈래를 좁힘) | qmd, read |
| `apps/web/app/[locale]/match/[id]/page.tsx` | 수정 | 같은 판정을 `getReportView("match-deep", id)` 로 한다. 레이아웃(잠금/구매)을 `showPurchased` 로 고르고 `MatchReportView` 자리에 `ReportArea`(+소유자 영수증)를 둔다 | qmd, read |
| `apps/web/app/[locale]/match/[id]/opengraph-image.tsx` | 수정 | `isUnlocked("match-deep", id)` 를 `getReportView`+`findUnlockedPurchase`+`paidSummaryVisible` 로 바꾼다(보이는 때는 그대로). `import { isUnlocked }` 는 `findUnlockedPurchase` 로 바꾼다 | read |

**손대지 말 것**: task 파일 2번 범위의 같은 항목을 이어받고 판정 3번의 근거를 줄 번호로 적는다.

- `test/acceptance/**`, `integration_test/acceptance/**`: 인수 TC 와 지원 모듈(A9).
- `apps/web/app/actions.ts`: `unlockReport`(133~159줄)와 `confirmPayment`(167~187줄)는 `FormState`(`{ error }`·`{ checkout }`·`{}`)만 돌려주고 리포트 본문을 읽지도 싣지도 않는다. `isUnlocked`(14·145줄)는 `unlockCore` 가 이미 열린 대상이면 결제창을 만들지 않는 판정에만 쓴다(결제창 준비). 시그니처·반환 꼴은 task 가 고정했다.
- `apps/web/app/api/payment/return/[locale]/[productId]/[targetId]/route.ts`: 303/404 리다이렉트만 낸다(본문 없음). 이동 주소는 `/result/<id>`·`/match/<id>` 둘뿐이고 목적지를 task 가 고정했다.
- `apps/web/app/api/payment/webhook/route.ts`, `apps/web/app/api/open-step/open/route.ts`, `apps/web/app/[locale]/legal/[slug]/page.tsx`: 본문 판정이 없거나 TASK-2·7 몫이다(`guarded-routes.ts` 머리 주석).
- `apps/web/app/[locale]/result/[id]/opengraph-image.tsx`: `getReading`·`buildProfile`·`luckyItems` 만 쓴다. 구매·유료 본문 호출이 없어 바꿀 곳이 없다(판정 3).
- `apps/web/server/open-step/report-view.ts`, `report-content.ts`, `report-content-source.ts`, `guarded-routes.ts`, `open-report.ts`: TASK-2 산출이다. 호출만 하고 고치지 않는다.
- `apps/web/components/open-step/**`, `apps/web/components/PremiumReports.tsx`, `apps/web/components/premium/**`: 컴포넌트(TASK-3)와 `unchanged` 갈래의 기존 렌더다. 고치지 않는다.
- `apps/web/lib/purchase.ts`, `lib/unlock.ts`, `lib/receipt.ts`, `lib/db/**`: 환불 시 재잠금과 접근 규칙의 기존 구현이다. `findUnlockedPurchase`·`isUnlocked` 는 그대로 쓴다(접근 규칙 변경은 비목표).
- `apps/web/i18n/**/ui.json`, `apps/web/i18n/open-step.json`: 문구 충돌(남은 위험 a)은 후속 task 몫이다.

## 3. Commit 로드맵

작업을 batch로 쪼갠다. 각 batch는 독립 리뷰·롤백 가능해야 한다. 게이트·단위 테스트는 래퍼로만 돌린다. 테스트 러너·tsc·eslint 를 직접 부르거나 서브셸·파이프·리다이렉트로 감싸지 않는다.

- 게이트(G): `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base 7c19936` 의 마지막 줄이 `GATE_VERIFY_RESULT=green`. 설치·단위 테스트(acceptance 제외)·typecheck·lint·build 를 래퍼가 돌린다.
- 인수 TC 전체(T): `corepack pnpm test test/acceptance integration_test/acceptance`. 한 파일만 볼 때는 `corepack pnpm test <파일경로>`.
- 이 task 의 인수 TC 파일은 둘이다. `integration_test/acceptance/open-to-unlock/report-pages.test.ts`(TC-001·002·011·041)와 `integration_test/acceptance/open-to-unlock/guarded-routes.test.ts`(TC-016·040). 둘 다 페이지를 동적 import 해 `{ params: Promise.resolve({ locale: "ko", id }) }` 로 부른다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 기존 렌더가 본문을 열어도 되는 구매를 한 곳에서 판정한다 | `apps/web/server/open-step/legacy-body-gate.ts`, `apps/web/server/open-step/__tests__/legacy-body-gate.test.ts` | G(새 단위 시험이 포함돼 돈다). 판정 순서·null 갈래라 새 테스트 파일이 이 batch 의 검증이다. 아직 호출하는 곳이 없어 화면은 그대로 |
| 2 | 결과 페이지의 리포트 자리를 `getReportView` 로 바꾼다 | `apps/web/app/[locale]/result/[id]/page.tsx` | G + `corepack pnpm test integration_test/acceptance/open-to-unlock/report-pages.test.ts`. 기대: TC-001 통과. TC-002·011·041 은 궁합 쪽이 남아 아직 red 다(같은 시험 안에서 match-deep 줄에서 실패) |
| 3 | 궁합 페이지의 리포트 자리를 `getReportView` 로 바꾼다 | `apps/web/app/[locale]/match/[id]/page.tsx` | G + T 전체. 기대: TC-001·002·011·016·040·041 모두 통과. TC-040 출력에 `새는 경로 수: 0 / 전체 16` TC-041 출력에 `본문 노출 건수: 0 / 렌더 6` |
| 4 | 궁합 공유 이미지의 점수 판정을 `getReportView` 로 바꾼다 | `apps/web/app/[locale]/match/[id]/opengraph-image.tsx` | G + T 전체(batch 3 의 green 이 유지되는지. `match-opengraph` 행이 본문 문장 0건·`loadReportSections` 0회) + V5 Grep(4절) |

batch 별 변경 요지다. 워커가 코드를 쓸 때 기준이며 문장은 의도이고 이름은 실제 코드에 맞춘다.

- Batch 1. `legacyBodyOpen(view: ReportView, purchase: { settled: boolean } | null): boolean` 은 `view.kind === "unchanged" && purchase !== null && !purchase.settled` 다. `paidSummaryVisible(view, purchase): boolean` 은 `view.kind !== "unchanged" || legacyBodyOpen(view, purchase)` 다(궁합 페이지 구매 레이아웃과 궁합 공유 이미지 점수가 함께 쓴다). 시험은 `it.each` 두 묶음이다. `legacyBodyOpen` 은 (구매 없음 → false) (무료 기간 기록 → true) (결제 확인 구매 → false) (`pre_open` 인데 무료 기간 기록 → false. `ReportArea` 와 기존 렌더가 한 번에 둘 다 열리지 않는다)를 본다. `paidSummaryVisible` 은 (`opened` → true) (`pre_open` → true) (`unchanged`+무료 기간 → true) (`unchanged`+구매 없음 → false) (`unchanged`+결제 확인 구매 → false)를 본다. `ReportView` 값은 시험 안에서 직접 쓴다(`{ kind: "unchanged" }` 와 `{ kind: "pre_open", product: "match-deep", subjectId: "s", title: "t", toc: [] }` 와 `{ kind: "opened", product: "match-deep", subjectId: "s", title: "t", sections: [] }`).
- Batch 2. `const reportView = await getReportView("luck-deep", id)` 를 `findUnlockedPurchase` 옆에 둔다. `receipt = receiptForOwner(owner, purchase, products(locale)["luck-deep"], BUSINESS, locale)` 는 한 번 만들어 두 갈래가 함께 쓴다. 렌더는 `reportView.kind !== "unchanged"` 이면 `<><ReportArea view={reportView} messages={getOpenStepMessages(locale)} />{receipt && <PurchaseReceipt fields={receipt} t={ui.receipt} />}</>` 를 낸다. 아니면 기존 `view === "paywall" && luckReport && (legacyBodyOpen(reportView, purchase) ? <LuckReportView settled={purchase?.settled ?? false} receipt={receipt} ... /> : <Paywall ... />)` 를 낸다. `view === "pick"` 구획은 그대로 둔다. A3 대로 `ReportArea` 는 `luckReport`·`view` 조건 밖이다.
- Batch 3. `const reportView = await getReportView("match-deep", id)` 를 `findUnlockedPurchase` 옆에 둔다. `showPurchased = paidSummaryVisible(reportView, purchase)` 가 거짓이면 지금의 잠긴 레이아웃(`LockedMatchHero`·`PeopleStrip`·`Paywall`·`resultLinks`)을 그대로 낸다. 구매 레이아웃에서는 `MatchReportView` 자리를 `reportView.kind !== "unchanged"` 이면 `ReportArea`+소유자 영수증(`ownId !== null` 로 `receiptForOwner`)으로 바꾸고 아니면 `MatchReportView` 를 그대로 둔다. 이때 `purchase` 의 널 가능성은 `legacyBodyOpen` 이 참인 갈래에서만 `purchase` 를 쓰도록 변수를 묶어 좁힌다.
- Batch 4. `Promise.all([shareArtSrc(...), shareArtSrc(...), getReportView("match-deep", id), findUnlockedPurchase("match-deep", id)])` 로 받고 `const unlocked = paidSummaryVisible(view, purchase)` 로 정한다. 나머지 JSX 는 그대로 둔다. `import { isUnlocked } from "@/lib/purchase"` 는 `findUnlockedPurchase` import 로 바꾸고 `getReportView` import 를 더한다.

UI 커밋 단위: 위젯은 TASK-3 에서 이미 만들어졌고 배치는 batch 2·3 이 페이지 하나씩 화면에 보이게 낸다. batch 1 은 화면이 없는 판정 함수라 위젯 신설·배치 분리에 해당하지 않는다.

## 4. 검증 매핑

task 파일의 검증 기준이 어느 batch에서 만족되는지 적었다. 마지막 열에는 task 파일의 V 문구를 **사용자 의도 그대로** 옮겼다.

V1~V4 의 인수 TC 는 이미 있다(TASK-0b). 이 task 는 TC 를 새로 쓰지 않고 TC 가 green 이 되게 구현한다. 인수 TC 가 지금 red 인 이유는 요약의 「만드는 것」에 있다.

V5 의 검색은 오케스트레이터 지정대로 `rg` 가 아니라 Grep 도구로 `apps/web/app` 에서 `findUnlockedPurchase\|isUnlocked\(` 를 찾는다. 모든 batch 가 끝난 뒤 예상 출력은 6줄이다. 결과 페이지 2줄(import 와 `findUnlockedPurchase("luck-deep", id)` 호출)과 궁합 페이지 2줄(import 와 `findUnlockedPurchase("match-deep", id)` 호출)과 궁합 공유 이미지 2줄(import 와 호출)이다. PR 본문에 줄마다 이렇게 설명한다.

- 결과 페이지 import·호출: 영수증용 옛 `Purchase` 행과 `unchanged` 갈래의 기존 렌더(`Paywall`/무료 기간 `LuckReportView`)를 고르는 데만 쓴다. `reportView.kind !== "unchanged"` 갈래는 이 값을 영수증 필드에만 쓴다. `unchanged` 에서 본문은 `legacyBodyOpen`(무료 기간 기록만 참)이 연다.
- 궁합 페이지 import·호출: 같은 이유다. 레이아웃 선택(`showPurchased`)과 영수증에 쓰고 `unchanged` 에서 본문은 `legacyBodyOpen` 이 연다.
- 궁합 공유 이미지 import·호출: `paidSummaryVisible` 에 넘기는 구매 행이다. `unchanged` 갈래에서 무료 기간 기록인지 가르는 데만 쓴다. 이미지는 섹션 본문을 읽지도 그리지도 않는다.
- 정규식이 놓치는 `isUnlocked` 참조 둘(`actions.ts` 14·145줄)도 함께 설명한다. `unlockCore` 의 이미 열린 대상은 결제창을 만들지 않는 판정이다. 본문을 읽지도 싣지도 않는다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2, 3 | integration | `report-pages.test.ts` 의 TC-001(luck-deep, batch 2)과 TC-002(match-deep, batch 3). 열기 전 구매 한 건을 메모리 저장소에 넣고 페이지 기본 export 를 `react-dom/server` 로 렌더한다. 단언: 뷰 `kind` 가 `pre_open` 이고 `sections` 칸이 없다. HTML 에 `report_area`·`report_title`·`toc_heading`·`toc`·`toc_item`·`pre_open_notice`·`open_button` Key 가 있고 `section_title`·`section_body` Key 는 없다. 금지 문장 0건. `loadReportSections` 호출 0회. 인수 명령 T | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-001·002 가 통과한다. 열기 전 구매의 결과·궁합 페이지 HTML 에 화면 01·02 의 `report_area`·`report_title`·`toc_heading`·`toc`·`toc_item`·`pre_open_notice`·`open_button` Key 가 있고 `section_title`·`section_body` 가 없으며 본문 문장 0건, `loadReportSections` 0회다. |
| V2 | 3 | integration | `report-pages.test.ts` 의 TC-011. 두 상품 모두 `openedAt` 이 있는 구매를 넣고 렌더한다. 단언: 뷰 `kind` 가 `opened`. `section_title`·`section_body` 가 섹션 수만큼 있고 픽스처 본문 문장이 모두 있다. `toc`·`pre_open_notice`·`open_button` Key 와 안내 문구는 없다. 궁합 페이지가 붙는 batch 3 에서 두 상품이 모두 통과한다 | 같은 명령에서 TC-open-to-unlock-011 이 통과한다. 열람 시각 있는 구매의 두 페이지 HTML 에 섹션 수만큼 `section_title`·`section_body` 와 픽스처 본문 문장이 모두 있고 `toc`·`pre_open_notice`·`open_button` 과 안내 문구가 없다. |
| V3 | 3, 4 | integration | `guarded-routes.test.ts` 의 TC-016·040. 열린 구매 대조군(두 페이지에 본문 문장이 모두 보임)을 먼저 단언한 뒤 `OPEN_STEP_GUARDED_ROUTES` 8개를 luck-deep·match-deep 열기 전 구매로 돈다. 단언: 새는 경로 0. 행 수는 `OPEN_STEP_GUARDED_ROUTES.length × 2`(= 16). 결제 복귀 응답은 303 또는 404 이고 본문이 빈다. 대조군은 두 페이지가 바뀌는 batch 3 에서 green 이 된다. batch 4(공유 이미지)는 `match-opengraph` 행이 계속 0 인지로 지킨다 | 같은 명령에서 TC-open-to-unlock-016·040 이 통과하고 TC-open-to-unlock-040 출력에 `새는 경로 수: 0 / 전체 <m>` 이 있으며 m 이 `OPEN_STEP_GUARDED_ROUTES.length × 2` 와 같다. 결제 복귀 응답은 303 또는 404 이고 본문이 비어 있다. |
| V4 | 3 | integration | `report-pages.test.ts` 의 TC-041. 열기 전 구매 여섯(luck-deep 셋·match-deep 셋. 섹션 수가 다른 subjectId)을 렌더해 본문 노출 건수를 `본문 노출 건수: <n> / 렌더 <m>` 으로 출력한다. 단언: n=0 이고 m=6. 같은 subjectId 를 연 상태로 렌더하면 본문 문장이 모두 보인다(대조군) | 같은 명령에서 TC-open-to-unlock-041 이 통과하고 출력에 `본문 노출 건수: 0 / 렌더 6` 이 있으며 연 상태 대조군에서 본문 문장이 모두 보인다. |
| V5 | 1 | unit | `apps/web/server/open-step/__tests__/legacy-body-gate.test.ts`. `legacyBodyOpen` 은 결제 확인 구매(`settled` 참)와 구매 없음에서 false 이고 무료 기간 기록에서만 true 다. `paidSummaryVisible` 은 `unchanged`+결제 확인 구매에서 false 이고 `pre_open`·`opened` 에서 true 다. 모킹 0개. 가드(`!purchase.settled`)를 지우면 결제 확인 구매 행이 빨개진다 | `rg -n "findUnlockedPurchase\|isUnlocked\(" apps/web/app` 출력의 각 줄이 `unchanged` 갈래(결제 확인 전·환불됨·구매 없음·무료 기간)의 기존 렌더나 결제창 준비에만 쓰이고 열람 시각 없는 결제 확인 구매의 본문을 만들지 않는다는 설명이 PR 본문에 줄마다 있다. |
| V5 | 4 | static | Grep 도구로 패턴 `findUnlockedPurchase\|isUnlocked\(` 를 경로 `apps/web/app` 에서 출력 모드 content 로 찾는다. 모든 코드 batch 가 끝난 뒤 위 목록 6줄이 나오는지 본다. 줄 수가 6이 아니거나 설명할 수 없는 줄이 있으면 멈추고 원인을 적는다. PR 본문에 줄마다 설명을 쓴다 | `rg -n "findUnlockedPurchase\|isUnlocked\(" apps/web/app` 출력의 각 줄이 `unchanged` 갈래(결제 확인 전·환불됨·구매 없음·무료 기간)의 기존 렌더나 결제창 준비에만 쓰이고 열람 시각 없는 결제 확인 구매의 본문을 만들지 않는다는 설명이 PR 본문에 줄마다 있다. |
| V6 | 1, 2, 3, 4 | static | batch 마다 G(`bash ~/.ai-config/scripts/ultra/gate_verify.sh --base 7c19936`, 마지막 줄 `GATE_VERIFY_RESULT=green`). 이 래퍼가 `install --frozen-lockfile --prefer-offline`·`test --exclude '**/acceptance/**'`·`typecheck`·`lint`·`build` 를 CIC-0001 순서로 돌린다. 기존 테스트 기대값이 그대로인지는 `git diff 7c19936 --stat -- '*.test.*'` 가 신규 `legacy-body-gate.test.ts` 한 줄(추가)만 내는지로 본다. 결과·궁합 페이지와 결제 복귀 route 의 기존 테스트는 저장소에 없다(Grep 으로 확인). 서버 액션 쪽 기존 테스트(`lib/__tests__/unlock.test.ts`·`unlockGate.test.ts`·`purchase.test.ts`)는 건드리지 않는다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). 기존 페이지·서버 액션·결제 복귀 테스트가 기대값 변경 없이 통과한다(`git diff main -- '*.test.*'` 에 그 테스트의 기대값 변경이 없다). |

V5 는 task 가 [static] 한 줄로 적었다. 이 계획은 검색(static)에 더해 그 설명이 참이 되게 하는 판정 함수를 `unit` 으로 받는다. 한 V 에 게이트가 둘이라 행을 나눴다. 이 task 에는 `device`·`out-of-scope` 가 없다.

## 5. 리스크·트레이드오프

- R1. 리스크: `ReportArea` 를 `luckReport`/`view` 조건 안에 두면 인수 TC 환경(성별 없는 결과)에서 자리가 사라진다. 대응: A3 대로 `getReportView` 하나로 판정한다. batch 2 의 TC-001 이 바로 잡는다.
- R2. 리스크: 같은 리포트를 두 번 계산한다. 페이지의 `buildLuckReport`·`buildMatchReport`(결제 전 미리보기와 `unchanged` 렌더용)와 원천(`report-content-source.ts`)이 같은 narrate 함수를 같은 인자로 부른다(TASK-2 가 받아들인 중복). 공유 이미지는 연 구매에서 `getReportView` 가 `loadReportSections` 까지 읽는다(점수만 필요하다). 대응: Workers 한도(`limits.cpu_ms: 30000`) 안에 든다고 보고 이 task 에서는 줄이지 않는다. 줄이려면 종류만 읽는 `getReportViewKind` 를 TASK-2 모듈에 더하는 후속이 맞다. 공유 이미지에서 `viewKindOf` 를 직접 쓸 수도 있지만 task 가 `getReportView` 로만 다루라고 못 박아 따랐다.
- R3. 리스크: 링크를 가진 구매자 아닌 사람이 열어보기를 누른다(ADR-0001 3절 리스크 표. 2026-10-11 사람이 받아들임). 이 task 는 접근 규칙을 바꾸지 않는다. 대응 없음.
- R4. 리스크: `getReportView` 가 던지는 오류(저장소 실패와 `ReportUnavailableError` 가 아닌 원천 실패)는 페이지를 500 으로 만든다. 지금도 `findUnlockedPurchase` 실패는 500 이지만 원천 읽기 실패는 새 경로다. 대응: TASK-2 설계를 따른다(삼켜서 `unchanged` 로 물러나면 본문이 나갈 수 있다). `unchanged` 로 물러나는 경우에도 이제 `legacyBodyOpen` 이 결제 확인 구매의 본문을 막는다.
- R5. 리스크: 인수 TC 가 공유 이미지의 점수 노출을 보지 못한다. 대응: `paidSummaryVisible` 단위 시험과 V5 Grep 과 batch 4 diff 리뷰.
- R6. 리스크: 로컬 개발 서버(`PAYMENT_MODE=dev`)에서는 구매가 `settled` 거짓이라 `unchanged` 로 기존 렌더가 나가서 열어보기 단계를 눈으로 볼 수 없다. 연기 테스트(`scripts/smoke.mjs`)는 지금처럼 통과해야 한다(기존 렌더 불변). 대응: 캡처는 시험용 행으로 만든다(1절 「화면 목록」).
- R7. 리스크: 문구 충돌(남은 위험 a)과 궁합 위쪽 영역(판정 1)이 그대로 배포된다. 대응: 운영 배포는 사람이 ADR-0003 순서 5 로 하므로(TASK-8 체크리스트) 배포 전에 결정할 수 있다. 이 task 의 PR 은 미결 사안이 3행이라 draft 로 낸다.
- R8. 공용 심볼 fan-in: graphify skip 사유는 `.planning/graphify-out/graph.json` 이 없다는 것이다(워크트리와 메인 모두). 대신 호출자를 직접 대조했다. 수정하는 심볼은 라우트 기본 export 셋(`ResultPage`·`MatchPage`·`MatchOgImage`)이다. 앱 코드에서 이 파일들을 import 하는 곳은 없다(호출자는 Next 라우터와 인수 TC 지원 모듈 `page-env.ts`·`guarded-invoker.ts` 의 동적 import 뿐이며 Grep 으로 확인했다). 신규 export 는 기존 공용 심볼의 시그니처를 바꾸지 않는다.
- 자가검증 한계: `verify_gate_mapping.py` 는 task V 줄이 `V1 [integration]:` 꼴이라 V 항목 정규식에 걸리지 않아 `skipped` 를 낼 수 있다(선행 task 문서에도 같은 기록이 있다). 통과로 세지 않고 위 표를 손으로 대조했다. V1~V6 이 모두 표에 있고 게이트 값은 `integration`·`unit`·`static` 뿐이다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다. **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다. 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V5(unit) 충족 · unit apps/web/server/open-step/__tests__/legacy-body-gate.test.ts 9건 통과. 결제 확인 구매에서 `legacyBodyOpen`·`paidSummaryVisible` 이 거짓이고 `pre_open`·`opened` 에서 `paidSummaryVisible` 이 참이다. V5 의 static 행(Grep 6줄)은 batch 4 몫이라 이 batch 에 배정되지 않았다.<br>V6(static) 충족 · `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base 7c19936` 마지막 줄 `GATE_VERIFY_RESULT=green checks=5 sha=b8e4d3e`. `git diff 7c19936 --stat -- '*.test.*'` 출력 없음(기존 테스트 변경 0. 신규 파일은 미추적이라 diff 에 나오지 않는다).<br>V1~V4(integration)는 batch 2·3 몫이라 이 batch 에서 돌리지 않았다(미실행 — batch 2·3 배정). | skip: 신규 export 두 함수만 더하고 기존 공용 심볼의 이름·시그니처를 바꾸지 않는다. 호출하는 곳도 아직 없다. graphify MCP 연결 실패이고 `.planning/graphify-out/graph.json` 도 없다(계획 R8 과 같음). | 가드를 Edit 로 지웠다가 되살리는 3회차. 회차마다 Grep 으로 가드 문자열 개수를 찍어 변형을 확인했다.<br>1회차 `!purchase.settled` 개수 1 → 0: 2건 빨강. `결제가 확인된 구매면`(legacyBodyOpen)과 `기존 렌더 갈래의 결제 확인 구매면`(paidSummaryVisible)이 `expected true to be false`.<br>2회차 `view.kind === "unchanged"` 개수 1 → 0: 1건 빨강. `열기 전 표시가 나가는 무료 기간 기록이면`이 `expected true to be false`.<br>3회차 paidSummaryVisible 의 `view.kind !== "unchanged"` 개수 1 → 0: 2건 빨강. `연 뒤 표시에서는`·`열기 전 표시에서는`이 `expected false to be true`.<br>회차마다 되살린 뒤 Grep 으로 복구를 확인했고 원본은 9건 통과다. 3회차를 잰 뒤 테스트 제목 문체만 고쳤고 단언 논리는 그대로다. | - 테스트: apps/web/server/open-step/__tests__/legacy-body-gate.test.ts ← V5 — 케이스 9개 / 경계값 0·단위 변환 0·판정 순서 7·null 빈값 2·화면 동작 0<br>- 테스트 이름: 제목 9개 대조. 기존 렌더가 본문을 $outcome → 기존 렌더로 본문을 $outcome(주어 제거) / 궁합 점수와 등급이 가린다 → 가려진다(문법)<br>- 케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 luck-deep 쪽 충족, 전체 V1 은 not-yet(batch 3 뒤 충족) · integration integration_test/acceptance/open-to-unlock/report-pages.test.ts 의 TC-open-to-unlock-001 통과. 열기 전 구매의 결과 페이지에 `report_area`·`report_title`·`toc_heading`·`toc`·`toc_item`·`pre_open_notice`·`open_button` Key 가 있고 `section_title`·`section_body` 는 없으며 본문 문장 0건, `loadReportSections` 0회다.<br>같은 파일에서 TC-002(match-deep)는 `ux.open_to_unlock.02.report_area` 가 없어 빨강(궁합 페이지는 batch 3 몫). TC-011 은 luck-deep 을 먼저 돌아 통과하고 `match-deep section_title 요소 수 expected 0 to be 4` 에서, TC-041 은 `본문 노출 건수: 0 / 렌더 6` 을 찍고 luck-deep 연 상태 대조군을 통과한 뒤 `match-deep match-subject-a` 에서 실패한다. 실패는 모두 match-deep 줄이고 luck-deep 쪽 단언은 통과다. V2·V3·V4 는 batch 3 배정이라 satisfied 로 세지 않는다.<br>V6(static) 충족 · `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base 7c19936` 마지막 줄 `GATE_VERIFY_RESULT=green checks=5 sha=70cf3a2 tree=fd4450e22c31651a119b968a78f0f880e5e13760 tests=unset`.<br>V5 의 static 행(Grep 6줄)은 batch 4 몫이라 이 batch 에서 돌리지 않았다(미실행 — batch 4 배정). | graphify CLI 호출: `graphify explain "ResultPage" --graph .planning/graphify-out/graph.json` 연결 3개(라우트·reading `instance_of`, 파일 `contains`), calls·imports 엣지 0. 라우트 기본 export 는 Next 라우터가 부르는 것이라 코드 호출 엣지가 원래 없어 0 은 대조군 없이 근거가 못 된다(판정 불가). 이 batch 는 `ResultPage` 의 이름·props·반환을 바꾸지 않았다. 호출자는 계획 R8 의 Grep 대조 그대로 Next 라우터와 인수 TC 지원 모듈 `page-env.ts`·`guarded-invoker.ts` 의 동적 import 뿐이다. | 판별자 둘을 Edit 로 되돌렸다가 되살렸다. 회차마다 Grep 으로 개수를 찍어 변형을 확인했다.<br>1회차 `reportView.kind !== "unchanged" && view === "paywall" && luckReport` 개수 0 → 1(`ReportArea` 를 결제 구획 조건 안으로 되돌림, 계획 R1 의 실수): 인수 TC 4건 모두 빨강. TC-001 은 `report_area Key: expected [] to include 'ux.open_to_unlock.01.report_area'`, TC-011 은 `luck-deep section_title 요소 수: expected 0 to be 3`, TC-041 은 luck-deep 연 상태 본문 문장 7건 누락. 되살린 뒤 Grep 0 으로 복구를 확인했고 TC-001 은 통과다.<br>2회차 기존 렌더 갈래의 `reportView.kind === "unchanged" &&` 개수 1 → 0: 인수 TC 는 성별 없는 결과(`luckReport` 가 null)라 이 변형을 못 문다. 그래서 성별을 넣은 결과로 임시 통합 검증 4건을 만들어 돌렸다. 열기 전 구매·연 구매 2건이 `id="paywall"` 이 함께 그려져 빨강이고 구매 없음·무료 기간 기록 2건은 통과다. 되살린 뒤 Grep 1 과 임시 검증 4건 통과를 확인했다. 임시 파일은 `git add` 뒤 `git rm -f` 로 지웠다. | - 테스트: 미작성 — 이 batch 가 바꾼 판정은 조건부 렌더 게이트(화면 동작 판정)이고 V1 의 게이트인 기존 인수 TC(TC-open-to-unlock-001)가 받는다. 이 batch 의 포함 파일은 `page.tsx` 한 개라 새 테스트 파일을 둘 수 없다. `legacyBodyOpen` 의 판정 케이스는 batch 1 단위 시험이 가졌다. 페이지 안의 `reportView.kind === "unchanged"` 가드는 성별 있는 결과에서만 닿아 인수 TC 가 못 본다. 임시 통합 검증으로 확인했고 영구 시험은 batch 밖 파일이라 메인 보고 notes 로 올렸다.<br>- 테스트 이름: 새 제목 0개(임시 검증 4개는 지움)<br>- 케이스 판단: 새 케이스 0개<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · integration integration_test/acceptance/open-to-unlock/report-pages.test.ts 의 TC-open-to-unlock-001(luck-deep)·002(match-deep) 통과. 열기 전 구매의 두 페이지에 `report_area`·`report_title`·`toc_heading`·`toc`·`toc_item`·`pre_open_notice`·`open_button` Key 가 있고 `section_title`·`section_body` 는 없으며 본문 문장 0건, `loadReportSections` 0회다.<br>V2 충족 · integration 같은 파일의 TC-open-to-unlock-011 통과. 열람 시각 있는 구매의 두 페이지에 섹션 수만큼 `section_title`·`section_body` 와 픽스처 본문 문장이 모두 있고 `toc`·`pre_open_notice`·`open_button` 과 안내 문구는 없다.<br>V3 충족(batch 3 몫) · integration integration_test/acceptance/open-to-unlock/guarded-routes.test.ts 의 TC-open-to-unlock-016·040 통과. 출력 `새는 경로 수: 0 / 전체 16`. 연 상태 대조군에서 두 페이지의 본문 문장이 모두 보인다. batch 4(공유 이미지)는 이 행이 계속 0 인지 다시 본다.<br>V4 충족 · integration report-pages.test.ts 의 TC-open-to-unlock-041 통과. 출력 `본문 노출 건수: 0 / 렌더 6`. 연 상태 대조군에서 본문 문장이 모두 보인다.<br>V6(static) 충족 · `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base 7c19936` 마지막 줄 `GATE_VERIFY_RESULT=green checks=5 sha=b0c13de tree=3d0c8b7bbfcd215160e74ad00c9be0d99f53784e tests=unset`. revert-to-red 변형을 되살린 뒤 한 번 더 돌려도 tree 해시가 같다.<br>V5 의 unit 행은 batch 1 에서 끝났고 static 행(Grep 6줄)은 batch 4 몫이라 이 batch 에서 돌리지 않았다(미실행 — batch 4 배정).<br>인수 명령 전체(`corepack pnpm test test/acceptance integration_test/acceptance`)는 24개 파일 중 6개가 빨강이다(99건 중 16건). 모두 이 task 몫이 아닌 TC 다: unopened-rate.test.ts(025·026·031), refund-inquiry.test.ts(035·036·037·038·043), refund-run.test.ts(018~022), refund-output.test.ts(023), refund-after-open.test.ts(033), backfill.test.ts(024). 이 여섯 파일은 `@/server/refund/*`·`@/server/metrics/unopened-rate`·`@/server/open-step/backfill-opened-at` 만 부르고 궁합 페이지를 불러 가는 인수 파일은 report-pages.test.ts 와 guarded-routes.test.ts 둘뿐이라(Grep: `guarded-invoker`·`page-env`·`match/[id]` 참조) 이 batch 변경과 무관하다. 이 task 의 여섯 TC 는 모두 통과다. | graphify CLI 호출: `graphify explain "MatchPage" --graph .planning/graphify-out/graph.json` 연결 3개(라우트·match 궁합 `instance_of` 둘, 파일 `contains`), calls·imports 엣지 0. 라우트 기본 export 는 Next 라우터가 부르는 것이라 코드 호출 엣지가 원래 없어 0 은 대조군 없이 근거가 못 된다(판정 불가). 이 batch 는 `MatchPage` 의 이름·props·반환을 바꾸지 않았다. 호출자는 계획 R8 의 Grep 대조 그대로 Next 라우터와 인수 TC 지원 모듈 `page-env.ts`·`guarded-invoker.ts` 의 동적 import 뿐이다. | 판별자 둘을 Edit 로 되돌렸다가 되살렸다. 회차마다 Grep 으로 개수를 찍어 변형을 확인했다.<br>1회차 `reportView.kind !== "unchanged" ? (` 개수 1 → 0(`ReportArea` 갈래를 `false ? (` 로 막아 `MatchReportView` 만 남김): 인수 TC 5건 빨강. TC-002 는 `report_area Key: expected [] to include 'ux.open_to_unlock.02.report_area'`, TC-011 은 `match-deep section_title 요소 수: expected +0 to be 4`, TC-041 은 `match-deep match-subject-a 연 상태에서 안 보이는 본문 문장` 9건 누락, TC-016·040 은 `연 상태 구매 대조군: match-deep: 본문 문장 9건이 안 보임`. TC-001 은 luck-deep 쪽이라 통과다. 되살린 뒤 Grep 1 로 복구를 확인했다.<br>2회차 `!paidSummaryVisible(reportView, purchase)` 개수 1 → 0(옛 `!purchase` 로 되돌림): 인수 TC 6건 모두 통과라 이 판별자는 못 문다. 인수 픽스처의 구매 행(열기 전·연 뒤)은 두 조건이 같은 값을 내고, 둘이 갈리는 `unchanged`+결제 확인 구매(리포트 원천 없음, 판정 5)가 픽스처에 없다. 그 상태를 만드는 임시 통합 검증을 `integration_test/acceptance/open-to-unlock/` 에 두려 했으나 편집 경계 훅이 batch 밖 파일이라 막았고 경계를 넓히지 않았다. 되살린 뒤 Grep 1 과 게이트 tree 해시 동일로 복구를 확인했다. | - 테스트: 미작성 — 이 batch 가 바꾼 판정은 레이아웃 선택과 리포트 자리의 조건부 렌더 게이트(화면 동작 판정)이고 V1~V4 의 게이트인 기존 인수 TC 가 받는다. 이 batch 의 포함 파일은 `page.tsx` 한 개라 새 테스트 파일을 둘 수 없다. 레이아웃 선택에 쓰는 `paidSummaryVisible` 의 판정 케이스는 batch 1 단위 시험 9건이 가졌다. 페이지 안에서 `unchanged`+결제 확인 구매가 잠긴 레이아웃으로 가는지는 인수 TC 가 못 보고(2회차) 영구 시험은 batch 밖 파일이라 메인 보고 notes 로 올린다.<br>- 실행한 인수 TC: integration_test/acceptance/open-to-unlock/report-pages.test.ts(TC-open-to-unlock-001·002·011·041 통과), integration_test/acceptance/open-to-unlock/guarded-routes.test.ts(TC-open-to-unlock-016·040 통과). 인수 파일은 고치지 않았다.<br>- 테스트 이름: 새 제목 0개<br>- 케이스 판단: 새 케이스 0개<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | V3 충족(batch 3·4 몫 중 batch 4) · integration integration_test/acceptance/open-to-unlock/guarded-routes.test.ts 의 TC-open-to-unlock-016·040 통과. 출력 `새는 경로 수: 0 / 전체 16`. 016 은 `describeLeaks` 가 빈 목록이라는 단언이라 `match-opengraph` 행이 본문 문장 0건이고 호출도 실패하지 않았다는 뜻이다. 열기 전 구매에서 `getReportView` 는 목차만 읽어 `loadReportSections` 를 부르지 않는다.<br>V1·V2·V4 유지 확인 · integration 같은 시험 묶음의 report-pages.test.ts TC-open-to-unlock-001·002·011·041 통과(두 파일 6건 모두 통과). 041 출력 `본문 노출 건수: 0 / 렌더 6`.<br>V5(static) 충족 · Grep `findUnlockedPurchase\|isUnlocked\(` 경로 `apps/web/app` 출력 6줄이 계획 4절과 일치한다. `apps/web/app/[locale]/result/[id]/page.tsx:44` import, 같은 파일 `:76` `findUnlockedPurchase("luck-deep", id)` 호출, `apps/web/app/[locale]/match/[id]/page.tsx:40` import, 같은 파일 `:81` `findUnlockedPurchase("match-deep", id)` 호출, `apps/web/app/[locale]/match/[id]/opengraph-image.tsx:11` import, 같은 파일 `:92` `findUnlockedPurchase("match-deep", id)` 호출이다. 정규식이 놓치는 `isUnlocked` 는 `apps/web/app/actions.ts:14` import 와 `:145` 호출(`unlockCore` 가 이미 열린 대상이면 결제창을 만들지 않는 판정) 둘이다. 줄 수가 달랐거나 설명할 수 없는 줄은 없다.<br>V6(static) 충족 · `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base 7c19936` 마지막 줄 `GATE_VERIFY_RESULT=green checks=5 sha=57e835e tree=a5f03d8aa158f7e5eba1e3d68ecf0d408f8710da tests=unset`. revert-to-red 변형을 원복한 뒤 한 번 더 돌려도 tree 해시가 같다. | graphify CLI 호출: `graphify explain "MatchOgImage" --graph .planning/graphify-out/graph.json` 연결 3개(match 궁합·Route 라우트 서버 액션 `instance_of` 둘, 파일 `contains`), calls·imports 엣지 0. 라우트 기본 export 는 Next 라우터가 부르는 것이라 코드 호출 엣지가 원래 없어 0 은 대조군 없이 근거가 못 된다(판정 불가). 이 batch 는 `MatchOgImage` 의 이름·props·반환과 `size`·`contentType`·`alt` export 를 바꾸지 않았다. 호출자는 계획 R8 의 대조 그대로 Next 라우터뿐이다. | 인수 TC 가 이 batch 의 판정을 못 문다는 계획 남은 위험 (e)를 변형 한 번으로 확인했다. `const unlocked = paidSummaryVisible(view, purchase);` 를 `view.kind !== "unchanged" \|\| purchase === null`(구매 없음에서도 점수를 보임)로 바꾸고 Grep 으로 변형 개수 1 을 찍은 뒤 인수 TC 두 파일을 돌렸다. 6건 모두 통과했다. 공유 이미지 응답이 바이너리라 점수 노출을 단언할 수단이 없어서다. 그래서 이 batch 의 판별자는 인수 TC 에 없고 판정 자체는 batch 1 의 legacy-body-gate.test.ts 가 받는다(batch 1 행에 변형 3회 기록). 원복 뒤 Grep 으로 `paidSummaryVisible(view, purchase)` 개수 1·`purchase === null` 개수 0 을 확인했다. | - 테스트: 미작성 — 이 batch 는 새 판정을 만들지 않고 batch 1 의 `paidSummaryVisible` 을 공유 이미지에 연결만 했다. 판정 케이스는 legacy-body-gate.test.ts 9건이 가졌다. 이 batch 의 포함 파일은 opengraph-image.tsx 한 개라 새 테스트 파일을 둘 수 없고 응답이 바이너리라 인수 TC 도 점수 노출을 보지 못한다(계획 R5). 점수 노출은 단위 시험과 diff 리뷰가 받는다.<br>- 실행한 인수 TC: integration_test/acceptance/open-to-unlock/report-pages.test.ts(TC-open-to-unlock-001·002·011·041 통과), integration_test/acceptance/open-to-unlock/guarded-routes.test.ts(TC-open-to-unlock-016·040 통과). 인수 파일은 고치지 않았다.<br>- 테스트 이름: 새 제목 0개<br>- 케이스 판단: 새 케이스 0개<br>- 주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 착수 지점: 7c19936
- 문서 갱신 후속: `docs/architecture.md` 4.2 의 개인 결과·궁합 흐름 그림 설명(115·119줄)과 165줄 근처가 잠금 판정을 `findUnlockedPurchase` 로 적고 있다. 이 task 로 페이지의 리포트 자리 판정이 `getReportView` 로 바뀌므로 `/document-release` 가 맞춘다(AGENTS.md: 살아있는 문서는 in-place 갱신). 이 task 는 문서를 고치지 않는다.
- 캡처용 시험 데이터: 개발 서버의 `.data/` 에는 시험으로 넣은 생년월일이 있다. 커밋하지 않고 빌드 결과물에도 싣지 않는다.
- 이 계획은 선행 task 의 impl 문서 두 개를 공개 API 와 인계 항목(화면 목록 20장과 `--font-size-body` 대조) 확인용으로만 읽었다. 다른 TASK 파일과 `tasks/INDEX.md` 는 읽지 않았다.
