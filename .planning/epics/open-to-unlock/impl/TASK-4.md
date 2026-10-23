<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-21
last-reviewed: 2026-10-21
status: draft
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

# Impl: TASK-4 궁합 페이지가 기존 궁합 유료 항목을 unchanged 갈래에서만 그리고 두 페이지가 고지·궁합 라벨을 넘기며 두 세션 보호 경로 렌더가 누출 0 을 보고한다

2026-10-21 재계획 판이다. 첫 판 문서(PR #66 의 `7c19936` 기준)를 덮어쓴다. 첫 판 범위(두 페이지·궁합 공유 이미지의 `getReportView` 교체와 보호 경로 렌더)는 이미 코드에 있다. 이 문서는 지금 코드(`4c4a3aa`)가 V1~V6 에 모자란 차이만 batch 로 잡는다. 같은 날 판정 1 을 선택지 B(점수 숫자·게이지만 궁합 유료 항목으로 보고 제목·등급·총평은 남김)로 개정했다. 개정 전 안(A: `MatchHero` 전체 제거)은 이 문서에 남기지 않았다.

## 판정 요약

- 만드는 것: UI task 다(1절 「화면 명세 대조」·「화면 목록」). 남은 차이는 둘이다.
  1. 궁합 페이지가 열기 전·연 뒤 구매에도 기존 궁합 유료 항목(점수 숫자·게이지·강점/부딪힘 카드·조언)을 그대로 그린다. 이 항목은 `unchanged` 갈래 가운데 무료 기간 기록(`legacy`)에만 남긴다. 열기 전에는 뺀다. 연 뒤에는 `ReportArea` 가 `MatchPaidItemsView` 를 리포트 자리 바로 앞에 그리게 한다. 지금은 페이지가 `paidItemsLabels` 를 안 넘겨서 연 뒤에도 안 그려진다. `MatchHero` 의 제목·등급·총평과 나머지 기존 궁합 영역은 모든 갈래에서 지금처럼 그린다.
  2. 궁합 공유 이미지가 열기 전(`pre_open`)에도 점수·강점/부딪힘 개수를 그린다. 이것을 가린다. 두 사람 이름과 등급은 페이지와 같게 둔다.
  변경 파일은 6개(코드 4 + 시험 2, 시험 하나는 신규)이고 batch 는 3개다.
- 현재 인수 TC 상태(2026-10-21 `4c4a3aa` 에서 직접 돌림): 이 task 의 TC 여덟 개 가운데 일곱(001·002·011·016·040·041·046)은 green 이고 TC-048 하나가 red 다(`연 뒤 match_paid_items 요소: expected null not to be null`). TC-040 출력은 `새는 경로 수: 0 / 전체 32`(= 보호 경로 8 × 상품 2 × 세션 2)이고 TC-041 출력은 `본문 노출 건수: 0 / 렌더 6` 이다. TC-048 은 첫 단언에서 멈춰 열기 전 절반(이름표 조각·금지 문장 0건)은 아직 실행되지 않았다. 코드를 읽으면 그 절반도 red 일 가능성이 높다(`strengthsTitle`·`adviceTitle` 이름표가 열기 전 페이지에 그려진다). 전체 인수 묶음은 201건 중 12건이 red 다. 이 task 몫은 TC-048 한 건이다. 나머지 11건은 다른 task(약관·결제 화면·계약 내용 화면) 몫이고 `support-ux-registry.test.ts` 의 "Key 48개" 단언은 brief 표가 50개가 되어 깨졌다. 둘 다 이 task 와 무관하다.
- 지금 판정할 것:
  1. **기존 궁합 영역에서 무엇이 궁합 유료 항목인가(B 채택. 지금 코드의 `MatchHero` 한 덩어리를 쪼개므로 판정에 올린다).** brief 5.2 `default` 는 열기 전에 "궁합 유료 항목 밖의 기존 궁합 영역은 그대로 보인다"고 하고 `opened` 는 "궁합 유료 항목이 보인다: 궁합 점수, 강점 카드, 부딪힘 카드, 조언"이라고 적는다. 유료 항목은 이 넷이다. task 2절 비목표("기존 궁합 영역 가운데 궁합 유료 항목 밖의 부분")와 REQ-open-to-unlock-023 의 "궁합 유료 항목 밖의 기존 궁합 영역은 바꾸지 않는다"도 같은 범위를 말한다. TC-048 금지 목록도 등급·총평·제목을 금지하지 않는다. 금지 목록은 `integration_test/acceptance/open-to-unlock/support/paid-guard.ts` 의 `paidForbidden`(= `FORBIDDEN_SENTENCES` + 카드·조언·점수 문자열)이고 시험이 `labelProbes` 이름표 조각을 더해 쓴다. 그래서 `MatchHero` 의 점수 숫자와 게이지만 `legacy` 갈래에서 그리고 제목·등급·총평(과 눈썹 문구)은 모든 갈래에서 지금처럼 그린다. 강점·부딪힘 구획과 `AdvicePanel` 은 `legacy` 갈래에서만 그린다. 앞서 세운 안 A(`MatchHero` 전체 제거)는 brief 보다 더 지우는 결정이라 채택하지 않았다. 점수 숫자·게이지는 "궁합 점수" 항목이라 열기 전과 연 뒤 `MatchHero` 에서 모두 빼고 연 뒤의 점수는 `MatchPaidItemsView` 가 그린다. `legacy` 갈래의 `MatchHero` 출력은 지금과 한 글자도 달라지지 않아야 하고 단위 시험이 지킨다. 한계 둘이다. (a) 등급(다섯 단계)과 총평(다섯 갈래)이 점수 구간을 어림하게 한다. PO 가 구간 노출도 유료로 본다면 A 로 좁힌다(미결 사안 1행). A 로 좁히는 일은 `MatchHero` 호출을 갈래로 가리는 작은 변경이다. (b) **대비 규칙**: 등급·총평·제목 문자열이 TC-048 금지 목록(`paidForbidden` + `labelProbes`)과 겹쳐 red 가 되면 겹치는 요소만 빼고 그 사실을 이 판정 요약에 적는다. 코드를 읽어 찾은 후보는 하나다. 총평 `summaryMid`("… 잘 맞는 부분과 부딪히는 부분이 반반인 사이예요 …". 출처는 `packages/narrate/src/locales/ko/match.json` 140줄)가 이름표 조각 '잘 맞는 부분'·'부딪히는 부분'을 담는다. 픽스처 두 결과의 궁합 점수가 58~71이고 강점·부딪힘이 모두 있으면 이 문장이 나온다. 그 점수를 이 단계에서 구하지 못했으므로(Bash 거부) 겹치는지는 batch 2 에서 TC-048 이 가른다. 등급 다섯 문구('더없이 잘 맞는 사이' 등)와 눈썹 '두 사람의 결'은 이름표 조각 넷('잘 맞는 부분'·'부딪히는 부분'·'오래 가려면'·'궁합 점수')을 담지 않는다. 겹치면 총평만 `pre_open` 에서 빼고(TC 가 금지 목록을 거는 곳이 열기 전뿐이다) 그때는 이 요약에 "총평이 열기 전에 가려진다. brief '그대로 보인다'와 어긋남"을 적는다.
  2. **연 뒤 배치가 첫 판과 달라진다.** brief 5.2 `opened` 는 한 문장에서 "기존 궁합 영역 아래, 리포트 자리 위에" 놓는다고 하고 다른 문장에서 "기존 구현이 두던 자리와 모양을 그대로"라고 한다. 두 문장은 어긋난다. 기존 구현은 점수를 맨 위에 두고 카드를 중간에 두고 조언을 중립 구획 앞에 뒀다. 이 계획은 앞 문장과 ADR-0001 2절과 TC-048(`match_paid_items` 가 `report_area` 바로 앞 형제)을 따른다. `MatchHero` 는 제목·등급·총평만 맨 위에 남는다. 전후 배치는 1절 「연 뒤 배치 전후」에 적었다. 모양(클래스)은 TASK-3 의 `MatchPaidItemsView` 가 기존 클래스를 빌려 쓴다.
  3. **궁합 공유 이미지 `pre_open` 은 점수 숫자·카드 개수를 가리고 등급은 페이지와 같게 보인다(첫 판 판정 2 를 바꿈).** 첫 판은 동작 변경을 줄이려고 `pre_open` 에서도 점수·등급·개수를 그렸다. 이번 판 task 2절과 ADR-0001 2절("궁합 opengraph 이미지는 `pre_open` 일 때 … 궁합 유료 항목도 그리지 않는다. `unchanged`·`opened` 는 기존 이미지 그대로다")이 `pre_open` 을 직접 말한다. 그래서 `pre_open` 은 점수 자리를 `??` 로 두고(지금 구매 없음·환불됨과 같은 동작) 강점/부딪힘 개수 칩을 뺀다. 등급은 판정 1 과 같은 기준으로 페이지와 똑같이 보인다. 구매 없음·환불됨·결제 확인 구매의 이미지는 지금 그대로다(`??`·"궁합이 나왔어요"·"열면 점수와 총평이 보여요" 칩). `pre_open` 이미지에는 새 문구를 쓰지 않는다. 기존 칩 `matchLockedChip`("열면 점수와 총평이 보여요")은 총평이 페이지에 이미 보이는 열기 전에는 사실과 맞지 않아 쓰지 않는다. `strengths`·`frictions` 칩은 개수라 가린다. 그래서 `pre_open` 에서는 칩 줄이 없다. 칩이 꼭 필요하다는 판단이 나오면 새 문구를 최소로 더하며 AGENTS.md 사용자 노출 문구 규칙(없는 기능을 된다고 쓰지 않는다. AI 투를 쓰지 않는다)을 따른다. 인수 TC 는 이미지가 바이너리라 이 판정을 못 본다(오라클이 `loadMatchPaidItems` 0회뿐이다). 단위 시험이 받는다.
  4. **`paidItemsLabels` 가 열기 전 응답에 실린다(V3 문구와 부딪힐 수 있음).** 방금 연 경우 `OpenStepReport`(클라이언트 컴포넌트)가 응답의 `paidItems` 를 그리려면 이름표(`strength`·`friction`·`adviceHeading`·`score` 틀)를 prop 으로 미리 받아야 한다(ADR-0001 2절과 TC-049). Next 는 서버에서 클라이언트 컴포넌트로 가는 prop 을 직렬화해 응답에 싣는다(`use-client.md` 50줄). 그래서 실제 Next 응답의 직렬화 데이터에는 열기 전에도 이름표 네 문자열이 있다. 인수 TC-048 은 `react-dom/server` 로 렌더해 그 직렬화를 보지 못하므로 통과한다. V3 문구 "기존 라벨 문자열이 0건"을 응답 원문 그대로 읽으면 어긋난다. 이름표는 범주 이름이고 점수·카드 문장·조언은 아니다. 이 계획은 ADR-0001 설계대로 수용한다. 대안은 열어보기 응답에 이름표를 함께 싣는 것인데 route handler 응답 꼴(ADR-0001 2절)이 바뀐다(미결 사안 2행).
  5. **계약 내용 줄(영수증) 유지(첫 판 판정 4 그대로).** `PurchaseReceipt` 는 brief 5.1·5.2 에 없는 요소다. `ReportArea` 로 바뀌면서 `LuckReportView`·`MatchReportView` 안의 영수증이 사라지므로 소유자에게만 `ReportArea` 아래에 따로 그린다. 이미 코드에 있고 이번에 바꾸지 않는다.
- 남은 위험:
  - (a) 인수 TC 는 무료 기간 기록(`unchanged`+`settled` 거짓)의 기존 전체 렌더와 `unchanged`+결제 확인 구매의 잠긴 레이아웃을 못 본다(픽스처가 열기 전·연 뒤뿐이다). 갈래 판정을 순수 함수 `matchPageMode` 로 뽑아 batch 1 단위 시험이 받고 `legacy` 의 `MatchHero` 출력은 batch 2 의 `match-hero.test.ts` 가 지금 출력에 고정한다. 페이지 JSX 합성 자체는 자동 시험이 없다. 연기 테스트(`scripts/smoke.mjs`)가 개발 결제 어댑터의 `settled` 거짓 기록으로 이 갈래를 지나며 사람 손으로 받는다.
  - (b) V5 는 task 가 `static` 으로 적었지만 돌릴 검사 스크립트가 없다. Grep 출력을 사람이 읽고 PR 본문에 줄마다 설명하는 것이 검증이다(4절).
  - (c) 화면 캡처를 이 무인 파이프에서 찍을 수 있는지 정해지지 않았다(1절 「화면 목록」).
  - (d) `verify_gate_mapping.py` 는 이번 개정 때 돌리지 못했다(Bash 거부). 앞 판의 결과는 5절 끝 줄에 있다.
  - (e) 판정 1(b) 의 겹침 여부는 batch 2 에서 TC-048 이 가른다. 겹치면 총평이 열기 전에 사라지는 변경이 생긴다.
  - (f) 문서 작성 중 Bash 는 일부 명령만 허용됐다(이번 개정 때는 전부 거부). `git` 명령은 막혔고 앞 판에서 인수 테스트만 돌렸다. 게이트 래퍼(`gate_verify.sh`)는 이 단계에서 돌리지 않았다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `MatchHero` 의 등급·총평이 점수 구간을 드러낸다고 볼지(판정 1). B 로 갔다. 열기 전에도 등급·총평이 보인다 | PO·디자이너 | 구간 노출이 문제없으면 할 일 없음. 문제라고 보면 A 로 좁힌다. `MatchHero` 호출을 `legacy` 에서만 하고 연 뒤 총평도 사라진다는 점을 받아들이면 된다. 연 뒤 총평을 살려야 하면 `MatchPaidItems` 포트(총평이 없다)에 총평을 더하는 TASK-2·3 후속을 낸다. 운영 배포(ADR-0003 순서 5) 전까지 |
| 이름표가 열기 전 응답의 직렬화 데이터에 실리는 것을 받아들일지(판정 4) | ADR-0001 소유자(엔지니어 트랙)·PO | 받아들이면 할 일 없음. 안 받아들이면 route handler 응답에 `paidItemsLabels` 를 넣는 ADR 개정과 TASK-2·3 후속이 필요하다 |

## 1. 가정·전제

- A1. 기준 커밋은 `4c4a3aa`(origin/epic/open-to-unlock)이다. `getReportView`(`server/open-step/report-view.ts`)·`ReportArea`·`MatchPaidItemsView`·`getMatchPaidItemsLabels`·`getOpenStepMessages` 가 이미 있다(Read 로 확인). 이 task 는 그 공개 API 를 바꾸지 않고 부르기만 한다. `ReportArea` 는 연 뒤 뷰에 `paidItems` 가 있고 `paidItemsLabels` 가 함께 오면 `MatchPaidItemsView` 를 `OpenedReport` 바로 앞에 그린다.
- A2. 컨테이너는 페이지 안의 리포트 자리(화면 안 요소)다. UXDR-0001(brief 5.6)이 정했고 대안을 다시 봐도 배제 근거가 선다. 새 라우트는 열었다는 사실이 서버 열람 시각 하나로 정해지는데 주소가 같은 상태를 한 번 더 든다. 모달은 PRD 5절이 확인 창을 두지 않기로 했고 안내 문구가 버튼 앞에 늘 보인다. 바텀시트는 긴 본문이 시트 안에 들어가 페이지 흐름(공유·결과 링크 구획) 밖으로 나간다. 시안 헤더 모양(X 닫기)은 근거로 쓰지 않았다.
- A3. 궁합 페이지의 갈래는 세 가지다. `locked`(`unchanged` 이면서 무료 기간 기록이 아님: 구매 없음·결제 확인 전·환불됨·`getReportView` 가 `unchanged` 로 떨어진 결제 확인 구매)와 `legacy`(`unchanged` 이면서 `settled` 거짓인 무료 기간 기록: 기존 전체 렌더 그대로)와 `open_step`(`pre_open`·`opened`: 새 렌더)이다. 갈래는 순수 함수 `matchPageMode(view, purchase)` 한 곳에서 정한다. 결과 페이지는 이미 `getReportView`+`legacyBodyOpen` 으로 같은 3갈래를 가르고 있어 이번에 건드리지 않는다.
- A4. `open_step` 갈래에서 페이지에 남기는 기존 궁합 영역은 헤더·`MatchHero`(제목·등급·총평·눈썹 문구. 점수 숫자와 게이지는 뺀다)·`PeopleStrip`·`ShareBar`·무난한 부분 구획·좋고 나쁨을 따지지 않는 부분 구획·`resultLinks` 다. 강점·부딪힘 구획과 `AdvicePanel` 은 `legacy` 갈래에서만 그린다(판정 1). `MatchHero` 의 점수 숫자·게이지도 `legacy` 갈래에서만 그린다. `legacy` 갈래의 순서(`MatchHero` → `PeopleStrip` → `ShareBar` → 강점 → 부딪힘 → 무난 → 조언 → 중립 → `MatchReportView` → `resultLinks`)와 출력은 바꾸지 않는다.
- A5. `buildMatchReport`(`detail`)는 `locked` 의 미리보기와 `legacy` 의 `MatchReportView` 에만 쓰이므로 `unchanged` 일 때만 계산한다. ADR-0001 3절 리스크 표 둘째 줄이 "기존 궁합 계산을 `unchanged` 밖에서 부르는지"를 리뷰에서 본다고 했다. `buildMatchProfile` 은 `MatchHero`·`PeopleStrip`·무난·중립 구획에 쓰이므로 모든 갈래에서 부른다. `profile.score` 는 `open_step` 갈래에서 어디에도 그리지 않는다(`MatchHero` 에 `scoreVisible` 거짓을 넘긴다).
- A6. 이름표는 `getMatchPaidItemsLabels(locale)` 를 `open_step` 갈래에서 항상 `ReportArea` 에 넘긴다. 열기 전에도 넘겨야 방금 연 경우 `OpenStepReport` 가 `paidItems` 를 그린다(TC-049). 직렬화 영향은 판정 4 에 있다.
- A7. 공유 이미지가 무엇을 보일지는 `matchOgReveal(view, purchase)` 한 곳에서 정한다. 값은 `"full"`(점수·등급·개수)과 `"grade"`(점수·개수는 가리고 등급은 보임)와 `"none"`(점수·등급·개수 모두 가림)이다. `matchPageMode` 에서 파생한다. `locked` 는 `none` 이고 `legacy` 는 `full` 이다. `open_step` 은 `view.kind === "opened"` 이면 `full` 이고 `pre_open` 이면 `grade` 다. 이 함수가 현재 `paidSummaryVisible` 을 대신하며(batch 3) 페이지는 batch 2 에서 `paidSummaryVisible` 을 더는 쓰지 않는다.
- A8. Next 16 코드라 착수 전에 `apps/web/node_modules/next/dist/docs/01-app/03-api-reference/01-directives/use-client.md`(서버에서 클라이언트로 가는 prop 직렬화)를 다시 본다. `params` 는 Promise 라 `await` 한다(기존 코드가 이미 그렇다). 페이지·opengraph 기본 export 이름과 시그니처는 인수 TC 가 동적 import 해 부르므로 바꾸지 않는다.
- A9. 인수 TC(`test/acceptance/**`·`integration_test/acceptance/**`)와 지원 모듈은 고치지 않는다(QA 소유). 구현이 TC 에 맞춘다.
- A10. 결과 페이지(`result/[id]/page.tsx`)와 결과 공유 이미지와 서버 액션과 결제 복귀 route 와 열어보기 route handler 는 이번 재계획에서 코드가 V 를 이미 만족하므로 고치지 않는다. 결과 페이지는 고지가 든 `messages` 를 `ReportArea` 에 이미 넘긴다(172~176줄). 근거는 2절 「손대지 말 것」.
- A11. B 는 총평이 궁합 유료 항목 밖이라는 읽기에 선다. `MatchPaidItems` 포트(`score`·`cards`·`advice`)에 총평이 없고 brief 5.2 가 유료 항목을 넷으로 적은 것이 근거다. 등급·총평이 점수 구간을 드러내는 문제는 PO 몫이다(미결 사안 1행).

### 화면 명세 대조 (brief 5.1·5.2 ↔ 이 계획)

이 task 는 UI task 다. 화면 01(결과 페이지)은 첫 판 그대로 두고 화면 02(궁합 페이지)만 바뀐다. 컴포넌트 안의 배치와 Key 는 TASK-3 가 채웠다. 이 task 는 컴포넌트를 페이지의 어느 갈래에서 어디에 놓는지만 정하고 기존 컴포넌트 `MatchHero` 에 점수 숫자·게이지를 끄는 prop 하나를 더한다.

| 항목 | brief 5.1·5.2 / UXDR 명세 | 이 계획 | 다른 점 |
|---|---|---|---|
| 리포트 자리 컨테이너 | `report_area` 하나가 열기 전·연 뒤 표시를 모두 품는다. 새 페이지·대화 상자 없음 | 두 페이지 모두 `ReportArea` 한 요소. 결과는 `LuckyPanel` 뒤·'계산 근거' 접힘 앞(변경 없음). 궁합은 기존 궁합 영역 뒤·`resultLinks` 앞 | 없음 |
| 열기 전 읽기 순서 | 제목 → `목차` → 목차 목록 → 안내 문구 → 누구나 열기 고지 → 열어보기 버튼. 본문 문장 없음. 확인 창·동의 칸 없음 | `pre_open` 뷰를 `ReportArea` 에 넘긴다. 순서·Key·문구는 컴포넌트가 낸다 | 없음 |
| 궁합 열기 전: 궁합 유료 항목 | `match_paid_items` 와 그 안의 점수·카드·조언이 화면과 응답 HTML 에 없고 자리표시·잠금 표시도 없다 | `open_step` 갈래에서 `MatchHero` 의 점수 숫자·게이지와 강점/부딪힘 구획과 `AdvicePanel` 을 그리지 않고 대체 표시도 두지 않는다 | 없음 |
| 궁합 열기 전: 기존 궁합 영역 | 궁합 유료 항목 밖의 기존 궁합 영역은 그대로 | 헤더·`MatchHero`(제목·등급·총평)·`PeopleStrip`·`ShareBar`·무난·중립 구획·`resultLinks` 유지 | 없음. 총평이 TC-048 금지 목록과 겹치면 총평만 열기 전에서 빠진다(판정 1 대비 규칙) |
| 궁합 연 뒤 | 기존 궁합 영역 아래·리포트 자리 위에 점수·강점 카드·부딪힘 카드·조언. 기존 구현이 두던 자리와 모양 그대로 | `ReportArea` 가 `MatchPaidItemsView`(`match_paid_items`)를 `report_area` 바로 앞에 그린다. 모양은 `MatchPaidItemsView` 가 기존 클래스를 빌려 쓴다 | 점수·카드·조언이 기존 자리에서 리포트 자리 앞으로 옮겨진다(판정 2) |
| 방금 연 경우 | 본문과 궁합 유료 항목이 페이지 이동 없이 함께 나타나고 초점이 첫 섹션 제목으로 간다 | 페이지가 `paidItemsLabels` 를 넘기면 `OpenStepReport` 가 한 렌더에 둘을 그린다(TASK-3) | 없음 |
| 결제 확인 전·환불됨·구매 없음 | 표시를 바꾸지 않는다(PRD 5절) | `locked` 갈래: 기존 잠긴 레이아웃 그대로 | 없음 |
| 무료 기간 기록 | 명세에 없음(기존 동작) | `legacy` 갈래: 기존 전체 렌더 그대로(`MatchHero` 출력 포함) | 없음 |
| 계약 내용 줄(영수증) | 명세에 없음 | 소유자에게만 `ReportArea` 아래에 `PurchaseReceipt` | 더함(판정 5. 첫 판 그대로) |
| 궁합 공유 이미지 | 명세에 없음. ADR-0001 2절은 `pre_open` 에서 유료 항목을 그리지 않는다 | `pre_open` 은 점수 `??`·개수 칩 없음·등급은 페이지와 같게. 나머지 갈래는 지금 그대로 | 첫 판에서 바뀜(판정 3) |

화면 시험이 보는 Key 는 두 화면 모두 `data-ux-key="ux.open_to_unlock.<NN>.<element>"` 꼴이다. 열기 전 궁합 페이지에는 `report_area`·`report_title`·`toc_heading`·`toc`·`toc_item`·`pre_open_notice`·`anyone_opens_notice`·`open_button` 이 있고 `match_*` 일곱 Key 와 `section_title`·`section_body` 는 없어야 한다. 연 뒤에는 `match_paid_items` 가 `report_area` 바로 앞 형제로 있고 그 안에 `match_score`·`match_card`(카드마다)·`match_card_label`·`match_card_text`·`match_advice_heading`·`match_advice` 가 있어야 한다.

### 연 뒤 배치 전후 (task Notes 「궁합 유료 항목의 기존 자리」)

지금 코드(`4c4a3aa`)의 궁합 페이지는 열기 전·연 뒤 구매를 모두 구매 레이아웃으로 그린다. 연 뒤의 전후 배치는 아래와 같다. PR 본문에 그대로 옮긴다.

| 순서 | 지금(전) | 이 계획(후, `opened`) |
|---|---|---|
| 1 | 헤더 | 헤더 |
| 2 | `MatchHero`(점수 숫자·게이지·제목·등급·총평) | `MatchHero`(제목·등급·총평. 점수 숫자·게이지 없음) |
| 3 | `PeopleStrip` | `PeopleStrip` |
| 4 | `ShareBar` | `ShareBar` |
| 5 | 강점 구획 | 무난한 부분 구획(있을 때) |
| 6 | 부딪힘 구획 | 좋고 나쁨을 따지지 않는 부분 구획(있을 때) |
| 7 | 무난한 부분 구획 | 궁합 유료 항목(`match_paid_items`: 점수·강점/부딪힘 카드·조언) |
| 8 | `AdvicePanel` | 리포트 자리(`report_area`) |
| 9 | 좋고 나쁨을 따지지 않는 부분 구획 | 영수증(소유자만) |
| 10 | `MatchReportView`(리포트 자리) | `resultLinks` |
| 11 | `resultLinks` | |

열기 전(`pre_open`)의 후 배치는 위 표에서 7번(궁합 유료 항목)이 빠지고 8번이 열기 전 표시다. 무료 기간 기록(`legacy`)은 전 배치와 같다.

### 화면 목록 (AS-IS/TO-BE 캡처)

첫 판 문서가 정한 20장(화면 01·02 × 상태 5 × 폭 2) 가운데 화면 01 은 이번에 바뀐 것이 없다. 화면 02 의 열기 전과 연 뒤가 바뀌므로 이 둘만 다시 찍는다.

- 화면: UX-open-to-unlock-02(궁합 페이지 match-deep 자리)
- 상태: 열기 전과 연 뒤(여는 중·오류·오프라인은 `OpenStepReport` 안의 상태라 이번 변경이 닿지 않는다)
- 폭: 360 과 1280
- 합계: 1 화면 × 2 상태 × 2 폭 = 4장. AS-IS 는 `4c4a3aa` 이고 TO-BE 는 batch 2 뒤다
- 찍는 방법: 로컬 `corepack pnpm dev` 로 결제 확인 구매(열람 시각 없음)와 열람 시각이 있는 구매를 파일 저장소에 만든다. 개발용 결제 어댑터는 `settled` 거짓 기록만 만들어 `legacy` 로 간다. 열기 전 표시를 보려면 `.data/store.json` 에 `settled: true` 와 `paidAt` 을 채운 시험용 구매 행을 넣어야 한다(칸 이름은 `apps/web/server/purchases/file-purchase-store.ts` 가 읽는 이름). 이 파일에는 생년월일이 있어 커밋하지 않는다(AGENTS.md).
- 찍지 못하면 PR 본문 확인 표에 `미확인` 으로 남긴다. 판정 요약 남은 위험 (c)가 그 이유다.

## 2. 영향 파일

**추정이 아니라 검증된 경로**. 아래 다섯 파일은 모두 Read 로 현재 내용을 확인했다. 신규 파일은 시험 하나(`match-hero.test.ts`)다. 라우트마다 페이지와 이미지가 한 파일씩이고 게이트 모듈이 하나라 후보를 좁힐 근거가 따로 필요한 곳은 없다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/open-step/legacy-body-gate.ts` | 수정 | `matchPageMode` 추가(batch 1). `paidSummaryVisible` 을 `matchOgReveal` 로 바꾸고 머리 주석을 맞춘다(batch 3) | read |
| `apps/web/server/open-step/__tests__/legacy-body-gate.test.ts` | 수정 | `matchPageMode` 표 추가(batch 1). `궁합 점수·등급 노출 판정` 표를 `matchOgReveal` 표로 바꾼다(batch 3). 이 파일은 에픽 안에서 첫 판이 만든 것이라 `main` 에는 없다 | read |
| `apps/web/components/MatchPanels.tsx` | 수정 | `MatchHero` 에 점수 숫자·게이지를 끄는 prop `scoreVisible`(기본 참)을 더한다(batch 2). `MatchHero` 의 호출자는 궁합 페이지 하나다 | read |
| `apps/web/components/__tests__/match-hero.test.ts` | 신규 | `MatchHero` 기본 출력이 지금과 같고 `scoreVisible` 거짓이면 점수 숫자·게이지만 빠지는지 지킨다(batch 2). 이 디렉터리(`apps/web/components/__tests__/`)는 아직 없다. 컴포넌트 시험은 `components/open-step/__tests__/` 처럼 컴포넌트 폴더 아래 `__tests__` 에 둔다는 기존 관례를 따른다 | read |
| `apps/web/app/[locale]/match/[id]/page.tsx` | 수정 | 갈래를 `matchPageMode` 로 정하고 궁합 유료 항목을 `legacy` 에서만 그린다. `MatchHero` 점수·게이지는 `legacy` 에서만 켠다. `open_step` 에서 `paidItemsLabels` 를 넘긴다. `detail` 계산을 `unchanged` 로 좁힌다 | read |
| `apps/web/app/[locale]/match/[id]/opengraph-image.tsx` | 수정 | 머리 주석(구매한 궁합은 열기 전에도 점수를 보인다는 설명)을 고치고 `matchOgReveal` 의 세 값으로 점수·등급·칩을 가른다(batch 3) | read |

**손대지 말 것**: task 파일 2번 범위의 같은 항목을 이어받는다.

- `test/acceptance/**`, `integration_test/acceptance/**`: 인수 TC 와 지원 모듈(A9).
- `apps/web/app/[locale]/result/[id]/page.tsx`: V1·V2·V4 가 이미 green 이다. `ReportArea` 에 고지가 든 `messages` 를 넘기고(172~176줄) `legacyBodyOpen` 으로 기존 렌더를 좁힌다(183줄). 손대면 회귀 위험만 는다.
- `apps/web/app/actions.ts`: `unlockReport`(134~159줄)와 `confirmPayment`(167~187줄)는 `FormState`(`{ error }`·`{ checkout }`·`{}`)만 돌려주고 리포트 본문을 읽지도 싣지도 않는다. `isUnlocked`(14·146줄)는 `unlockCore` 가 이미 열린 대상이면 결제창을 만들지 않는 판정에만 쓴다. 시그니처와 반환 꼴은 task 가 고정했다.
- `apps/web/app/api/payment/return/[locale]/[productId]/[targetId]/route.ts`: 303/404 리다이렉트만 낸다. 이동 주소 `/result/<id>`·`/match/<id>` 를 task 가 고정했다.
- `apps/web/app/api/payment/webhook/route.ts`, `apps/web/app/api/open-step/open/route.ts`, `apps/web/app/[locale]/legal/[slug]/page.tsx`: 본문 판정이 없거나 TASK-2·7 몫이다.
- `apps/web/app/[locale]/result/[id]/opengraph-image.tsx`: 유형 이름과 행운 요일·행성·색만 쓴다. 구매·유료 본문 호출이 없다.
- `apps/web/server/open-step/report-view.ts`, `report-content.ts`, `report-content-source.ts`, `match-paid-items-source.ts`, `guarded-routes.ts`, `open-report.ts`: TASK-2 산출이다. 호출만 한다.
- `apps/web/components/open-step/**`(`ReportArea`·`OpenStepReport`·`MatchPaidItemsView`·`messages.ts`)와 `apps/web/components/PremiumReports.tsx`와 `apps/web/components/MatchCard.tsx`: 컴포넌트(TASK-3)와 `legacy` 갈래의 기존 렌더다. `MatchPanels.tsx` 안에서는 `MatchHero` 만 고치고 `LockedMatchHero`·`PeopleStrip`·`AdvicePanel` 은 고치지 않는다.
- `apps/web/lib/purchase.ts`, `lib/unlock.ts`, `lib/receipt.ts`, `lib/db/**`: 환불 시 재잠금과 접근 규칙의 기존 구현이다(접근 규칙 변경은 비목표).
- `apps/web/i18n/**/ui.json`, `apps/web/i18n/open-step.json`: 새 문구가 없다.

## 3. Commit 로드맵

작업을 batch로 쪼갠다. 각 batch는 독립 리뷰·롤백 가능해야 한다. 게이트와 단위 테스트는 래퍼로만 돌린다. 테스트 러너·tsc·eslint 를 직접 부르거나 서브셸·파이프·리다이렉트로 감싸지 않는다.

- 게이트(G): `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` 의 마지막 줄이 `GATE_VERIFY_RESULT=green`. 설치·단위 테스트(acceptance 제외)·typecheck·lint·build 를 래퍼가 돌린다.
- 인수 TC(T): `corepack pnpm exec vitest run test/acceptance integration_test/acceptance --exclude '**/node_modules/**'`(worktree 루트에서 감싸지 않는다). 이 task 의 TC 는 세 파일에 있다. `integration_test/acceptance/open-to-unlock/report-pages.test.ts`(TC-001·002·011·041·046)와 `.../guarded-routes.test.ts`(TC-016·040)와 `.../match-paid-items.test.ts`(TC-048)다. 한 번에 보려면 세 파일 경로를 vitest 인자로 준다. 인수 묶음 전체에는 이 task 와 무관한 red 가 12건 있으므로 "전체 green"을 기준으로 삼지 않는다. 이 task 의 TC 여덟이 모두 green 인지 본다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 궁합 페이지의 세 갈래를 한 함수가 정한다 | `apps/web/server/open-step/legacy-body-gate.ts`, `apps/web/server/open-step/__tests__/legacy-body-gate.test.ts` | G + T. 동작이 바뀌지 않으므로 T 는 TC 여덟이 batch 전과 같은 상태(TC-048 만 red)인지 본다. 이 batch 는 판정 순서(`matchPageMode` 의 세 갈래)를 새로 쓰므로 새 단위 시험이 `matchPageMode` 표(legacy-body-gate.test.ts)다 |
| 2 | 궁합 페이지가 점수·카드·조언을 무료 기간 기록에서만 그리고 연 뒤에는 `ReportArea` 가 리포트 자리 앞에 그린다 | `apps/web/components/MatchPanels.tsx`, `apps/web/components/__tests__/match-hero.test.ts`, `apps/web/app/[locale]/match/[id]/page.tsx` | G + T. 기대: TC-048 이 red 에서 green 으로 바뀌고 TC-001·002·011·016·040·041·046 은 green 을 유지한다. TC-040 출력에 `새는 경로 수: 0 / 전체 32` 가 있고 TC-041 출력에 `본문 노출 건수: 0 / 렌더 6` 이 있다. 이 batch 는 조건부 렌더 게이트(`MatchHero` 점수·게이지, 강점·부딪힘·조언)를 바꾸므로 새 단위 시험이 `match-hero.test.ts` 다. 페이지 JSX 합성은 TC-048 이 열기 전·연 뒤를 받는다. `legacy`·`locked` 합성은 시험이 없다(남은 위험 a) |
| 3 | 궁합 공유 이미지가 열기 전에는 점수·개수를 그리지 않는다 | `apps/web/server/open-step/legacy-body-gate.ts`, `apps/web/server/open-step/__tests__/legacy-body-gate.test.ts`, `apps/web/app/[locale]/match/[id]/opengraph-image.tsx` | G + T 세 파일(batch 2 의 green 유지. `match-opengraph` 행이 본문 문장 0건이고 `loadReportSections` 0회) + V5 Grep(4절). 이 batch 는 판정(공유 이미지가 무엇을 보일지)을 바꾸므로 `legacy-body-gate.test.ts` 의 `matchOgReveal` 표가 새 시험이다 |

batch 별 변경 요지다. 워커가 코드를 쓸 때 기준이며 문장은 의도이고 이름은 실제 코드에 맞춘다.

- Batch 1.
  - `legacy-body-gate.ts`: `export type MatchPageMode = "locked" | "legacy" | "open_step"` 과 `matchPageMode(view, purchase)` 를 더한다. `view.kind !== "unchanged"` 이면 `"open_step"` 이다. 아니면 `legacyBodyOpen` 이 참일 때 `"legacy"` 이고 그 밖은 `"locked"` 다. `paidSummaryVisible` 은 이 batch 에서 건드리지 않는다. 머리 주석에 세 갈래를 한 줄씩 더한다.
  - `legacy-body-gate.test.ts`: `matchPageMode` 표를 `it.each` 로 더한다. 행은 (`unchanged`+구매 없음 → locked) (`unchanged`+무료 기간 → legacy) (`unchanged`+결제 확인 구매 → locked) (`pre_open`+결제 확인 구매 → open_step) (`pre_open`+무료 기간 → open_step) (`opened`+결제 확인 구매 → open_step)다. 모킹 0개. `ReportView` 값은 파일 위쪽 상수를 쓴다.
- Batch 2.
  - `MatchPanels.tsx`: `MatchHero` 의 props 에 `scoreVisible?: boolean`(기본 참)을 더한다. 거짓이면 점수 숫자·단위 줄(`mt-6 flex items-baseline` 블록)과 게이지(`mt-5 h-2` 블록)를 그리지 않고 눈썹·제목·등급·총평은 그대로 그린다. 기본값에서는 지금과 같은 마크업이 나와야 한다. 점수 줄이 빠진 자리의 등급 위 간격(`mt-2`)은 제목 바로 밑에 맞게 화면 캡처로 확인해 정한다(기본값 출력은 건드리지 않는다). 대비 규칙(판정 1 b)으로 총평만 빼야 하면 같은 방식으로 `summaryVisible?: boolean`(기본 참)을 더한다.
  - `match-hero.test.ts`(신규): `react-dom/server` 의 `renderToStaticMarkup` 으로 `MatchHero` 를 함수로 불러 그린다(`.ts` 라 JSX 를 쓰지 않는다). 프로필은 점수 숫자(예: 87)가 다른 글자와 겹치지 않는 값으로 만든 스텁이고 `t` 는 `getMessages("ko").ui.match` 다. 모킹 0개. 시험은 셋이다. 첫째는 prop 없이 그린 출력이 컴포넌트를 고치기 전에 고정해 둔 지금 출력 문자열과 한 글자도 다르지 않다는 것이다(워커는 컴포넌트를 고치기 전에 현재 출력을 기대 문자열로 먼저 적고 green 을 본 뒤 prop 을 더한다). 둘째는 `scoreVisible` 거짓이면 점수 숫자·`width: 87%` 게이지·단위가 없고 눈썹·제목·등급·총평은 있다는 것이다. 셋째는 `scoreVisible` 참을 명시한 출력이 기본값 출력과 같다는 것이다.
  - `match/[id]/page.tsx`: `const mode = matchPageMode(reportView, purchase)` 로 갈래를 정한다. `detail`(`buildMatchReport`)은 `reportView.kind === "unchanged"` 일 때만 계산하고 아니면 null 이다. `locked` 의 `preview` 는 `detail?.axes[0]` 로 받고 `legacy` 의 `MatchReportView` 는 `detail` 이 있을 때만 그린다. `mode === "locked"` 이면 지금의 잠긴 레이아웃을 그대로 낸다. 그 아래 구매 레이아웃에서 `MatchHero` 는 모든 갈래에서 그리되 `scoreVisible={mode === "legacy"}` 를 넘긴다. `AdvicePanel` 은 `mode === "legacy"` 일 때만 그린다. `sections` 배열의 강점·부딪힘 항목에 `paid: true` 를 달고 무난 항목에 `paid: false` 를 달아 `mode === "legacy" || !s.paid` 인 것만 순서대로 그린다(순서 강점→부딪힘→무난은 그대로). `PeopleStrip`·`ShareBar`·무난 구획·중립 구획·`resultLinks` 는 갈래와 무관하게 그린다. 끝의 리포트 자리는 `reportView.kind !== "unchanged"` 이면 `<ReportArea view={reportView} messages={getOpenStepMessages(locale)} paidItemsLabels={getMatchPaidItemsLabels(locale)} />` 와 소유자 영수증을 그리고 아니면 `MatchReportView` 를 그린다(타입 좁힘 때문에 갈래 이름 대신 `reportView.kind` 로 가른다). `getMatchPaidItemsLabels` 는 `@/components/open-step/messages` 에서 가져온다. `ShareBar` 위 주석("점수 바로 밑에 둔다")은 `legacy` 에만 맞으므로 갈래별 설명으로 고친다. 이 batch 뒤 페이지는 `paidSummaryVisible` 을 import 하지 않는다. 변경 규모는 대략 60줄이다.
  - 대비 규칙: 구현을 마친 뒤 인수 TC(T)에서 TC-048 을 돌린다. 열기 전 단언(`leakedFragments(html, [...paidForbidden(labels), ...labelProbes(labels)])`)이 `MatchHero` 가 그리는 제목·등급·총평·눈썹 문구와 겹쳐 red 이면 겹치는 요소만 `pre_open` 에서 뺀다(연 뒤는 TC 가 금지 목록을 걸지 않으므로 그대로 둔다). 후보는 총평 `summaryMid` 다(판정 1 b). 뺐다면 「판정 요약」 지금 판정할 것 1번에 어느 요소를 왜 뺐는지 적고 6절 자가검증 기록과 PR 본문에도 남긴다. 겹침이 없으면 이 줄은 "겹침 없음"으로 6절에만 적는다.
- Batch 3.
  - `legacy-body-gate.ts`: `paidSummaryVisible` 을 `matchOgReveal(view, purchase): "full" | "grade" | "none"` 으로 바꾼다. `matchPageMode` 에서 파생한다. `locked` 는 `none` 이고 `legacy` 는 `full` 이다. `open_step` 은 `view.kind === "opened"` 이면 `full` 이고 아니면 `grade` 다. 머리 주석(열기 전·연 뒤에는 보인다)을 새 판정에 맞게 고친다. 연 뒤와 무료 기간 기록은 점수·등급·개수가 보이고 열기 전은 등급만 보이며 그 밖은 아무것도 안 보인다고 적는다. 이 함수를 쓰는 곳은 궁합 공유 이미지 하나다.
  - `legacy-body-gate.test.ts`: `궁합 점수·등급 노출 판정` 표를 `matchOgReveal` 표로 바꾼다. 행은 (`opened`+결제 확인 구매 → full) (`pre_open`+결제 확인 구매 → grade) (`unchanged`+무료 기간 → full) (`unchanged`+구매 없음 → none) (`unchanged`+결제 확인 구매 → none)다. 주석의 "열기 전과 연 뒤는 구매 행과 상관없이 보인다"도 새 판정에 맞게 고친다.
  - `opengraph-image.tsx`: 28~30줄 머리 주석("구매한 궁합은 리포트를 열어보기 전에도 점수를 보여준다")을 "열기 전에는 점수 자리를 `??` 로 두고 개수 칩을 빼며 등급은 페이지와 같게 보인다. 연 뒤와 무료 기간 기록은 점수·등급·개수가 보인다"로 고친다. `const unlocked = paidSummaryVisible(view, purchase)` 를 `const reveal = matchOgReveal(view, purchase)` 로 바꾸고 JSX 를 셋으로 가른다. 점수 숫자는 `full` 일 때만 `String(profile.score)` 이고 아니면 `"??"` 다(색도 `full` 일 때만 진하게 한다). 등급 줄은 `none` 일 때만 `t.matchLocked` 이고 아니면 `profile.grade` 다. 칩 줄은 `full` 이면 강점·부딪힘 개수 두 칩을 그린다. `none` 이면 `t.matchLockedChip` 하나를 그린다. `grade` 이면 칩 줄 전체를 그리지 않는다. 새 문구는 만들지 않는다(판정 3).

UI 커밋 단위: 위젯(`MatchHero`)에 prop 을 더한 변경과 그 화면 배치(페이지 합성)를 다른 batch 로 나누지 않았다(batch 2 가 한 번에 낸다). batch 1 은 판정 함수와 시험뿐이라 화면에 보이는 위젯이 없다. batch 3 은 이미지 응답 하나라 위젯 신설과 배치 분리에 해당하지 않는다.

## 4. 검증 매핑

task 파일의 검증 기준이 어느 batch에서 만족되는지 적었다. 마지막 열에는 task 파일의 V 문구를 **사용자 의도 그대로** 옮겼다(연결어미 뒤 쉼표만 문체 규칙 때문에 뺐다).

V1~V4 의 인수 TC 는 이미 있다(TASK-0b). 이 task 는 TC 를 새로 쓰지 않고 TC-048 이 green 이 되게 구현한다. 현재 상태는 판정 요약에 있다(TC-048 만 red).

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2 | integration | `report-pages.test.ts` 의 TC-001(luck-deep)과 TC-002(match-deep). 열기 전 구매 한 건을 넣고 세션 P·O 로 렌더한다. 단언: `report_area` Key 와 `anyone_opens_notice` 를 포함한 열기 전 Key 가 있고 `section_title`·`section_body` 와 본문 문장이 0건이며 두 세션의 `report_area` HTML 이 같다. 지금 green 이고 batch 2 뒤에도 유지돼야 한다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-001·002 가 통과한다. 세션 P·O 두 HTML 모두 화면 01·02 의 `anyone_opens_notice` 를 포함한 열기 전 Key 가 있고 본문 문장 0건이며 두 세션의 `report_area` HTML 이 같다. |
| V2 | 2 | integration | `report-pages.test.ts` 의 TC-011(연 구매 네 HTML)과 TC-046(열기 전 네 문서의 `anyone_opens_notice.nextElementSibling` 이 `open_button` 이고 `PAYER_ONLY_PATTERNS` 불일치). 지금 green 이고 batch 2 뒤에도 유지돼야 한다 | 같은 명령에서 TC-open-to-unlock-011·046 이 통과한다. 연 구매의 네 HTML 에 본문이 있고 고지·버튼이 없으며 열기 전 네 문서의 `anyone_opens_notice.nextElementSibling` 이 `open_button` 이고 `PAYER_ONLY_PATTERNS` 가 맞지 않는다. |
| V3 | 2 | integration | `match-paid-items.test.ts` 의 TC-048. 열기 전 구매와 궁합 유료 항목 픽스처를 쓴다. 열기 전 두 세션 페이지와 궁합 opengraph 요청에 `match_*` 일곱 Key 가 없고 금지 문장·이름표 조각이 0건이며 `loadMatchPaidItems` 호출이 0회다. 연 뒤 세션 O 에서 `match_paid_items` 가 `report_area` 바로 앞 형제이고 점수·카드·조언이 픽스처와 같다. `MatchHero` 의 제목·등급·총평이 금지 목록과 겹치면 판정 1 대비 규칙을 따른다. **현재 red**(연 뒤 `match_paid_items` 없음). batch 2 에서 green | 같은 명령에서 TC-open-to-unlock-048 이 통과한다. 열기 전 궁합 페이지 두 HTML 과 궁합 opengraph 요청에 `match_*` Key·궁합 유료 항목 금지 목록·기존 라벨 문자열이 0건이고 `loadMatchPaidItems` 0회이며 연 뒤 `match_paid_items` 가 `report_area` 바로 앞 형제다. |
| V3 | 2 | unit | `match-hero.test.ts`. `MatchHero` 의 점수 숫자·게이지를 끄는 조건부 렌더는 인수 TC 가 열기 전 페이지의 금지 문장만 보고 `legacy` 출력 보존은 못 본다. 기본값 출력이 지금 출력 문자열과 같다고 단언하고 `scoreVisible` 거짓이면 점수 숫자·게이지·단위가 없으며 눈썹·제목·등급·총평은 있다고 단언한다 | 같은 명령에서 TC-open-to-unlock-048 이 통과한다. 열기 전 궁합 페이지 두 HTML 과 궁합 opengraph 요청에 `match_*` Key·궁합 유료 항목 금지 목록·기존 라벨 문자열이 0건이고 `loadMatchPaidItems` 0회이며 연 뒤 `match_paid_items` 가 `report_area` 바로 앞 형제다. |
| V3 | 3 | unit | `legacy-body-gate.test.ts` 의 `matchOgReveal` 표. 궁합 opengraph 응답은 바이너리라 점수·등급·개수 노출을 문장으로 못 찾는다. 판정을 순수 함수로 뽑아 (`opened` → full) (`pre_open` → grade) (`unchanged`+무료 기간 → full) (`unchanged`+구매 없음 → none) (`unchanged`+결제 확인 구매 → none)를 단언한다 | 같은 명령에서 TC-open-to-unlock-048 이 통과한다. 열기 전 궁합 페이지 두 HTML 과 궁합 opengraph 요청에 `match_*` Key·궁합 유료 항목 금지 목록·기존 라벨 문자열이 0건이고 `loadMatchPaidItems` 0회이며 연 뒤 `match_paid_items` 가 `report_area` 바로 앞 형제다. |
| V4 | 2, 3 | integration | `guarded-routes.test.ts` 의 TC-016·040 과 `report-pages.test.ts` 의 TC-041. 열린 구매 대조군(두 페이지에 본문 문장이 모두 보임)을 먼저 단언한 뒤 `OPEN_STEP_GUARDED_ROUTES` 8개를 두 상품·두 세션으로 돈다. 출력 `새는 경로 수: 0 / 전체 32` 와 `본문 노출 건수: 0 / 렌더 6`. 지금 green 이고 batch 2·3 뒤에도 유지돼야 한다(batch 3 은 `match-opengraph` 행이 0 을 유지하는지 본다) | 같은 명령에서 TC-open-to-unlock-016·040·041 이 통과하고 TC-open-to-unlock-040 출력에 `새는 경로 수: 0 / 전체 <m>` 이 있으며 m 이 `OPEN_STEP_GUARDED_ROUTES.length × 2 × 2` 와 같고 TC-open-to-unlock-041 출력에 `본문 노출 건수: 0 / 렌더 6` 이 있다. |
| V5 | 1, 3 | unit | `legacy-body-gate.test.ts`. `matchPageMode` 표(batch 1)와 `legacyBodyOpen` 표(이미 있음)와 `matchOgReveal` 표(batch 3). 단언: 열람 시각 없는 결제 확인 구매(`unchanged`+`settled` 참)는 `locked` 이고 `legacyBodyOpen` 이 거짓이다. `pre_open` 은 무료 기간 기록이어도 `open_step` 이다. 모킹 0개 | `rg -n "findUnlockedPurchase\|isUnlocked\(\|isOwner" apps/web/app` 출력의 각 줄이 `unchanged` 갈래의 기존 렌더나 결제창 준비 또는 지우기 버튼·결제자 이름에만 쓰이고 열기 전 구매의 본문·궁합 유료 항목을 만들지 않으며 리포트 자리 표시를 세션으로 가르지 않는다는 설명이 PR 본문에 줄마다 있다. |
| V5 | 3 | static | Grep 도구로 패턴 `findUnlockedPurchase\|isUnlocked\(\|isOwner` 를 경로 `apps/web/app` 에서 출력 모드 content 로 찾는다. 모든 코드 batch 가 끝난 뒤 아래 13줄(줄 번호는 batch 뒤에 달라질 수 있다)이 나오는지 본다. 줄 수가 다르거나 설명할 수 없는 줄이 있으면 멈추고 원인을 적는다. PR 본문에 줄마다 설명을 쓴다(아래 초안) | `rg -n "findUnlockedPurchase\|isUnlocked\(\|isOwner" apps/web/app` 출력의 각 줄이 `unchanged` 갈래의 기존 렌더나 결제창 준비 또는 지우기 버튼·결제자 이름에만 쓰이고 열기 전 구매의 본문·궁합 유료 항목을 만들지 않으며 리포트 자리 표시를 세션으로 가르지 않는다는 설명이 PR 본문에 줄마다 있다. |
| V6 | 1, 2, 3 | static | batch 마다 G(`bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock`. 마지막 줄 `GATE_VERIFY_RESULT=green`). 이 래퍼가 `install --frozen-lockfile --prefer-offline`·`test --exclude '**/acceptance/**'`·`typecheck`·`lint`·`build` 를 CIC-0001 순서로 돈다. 기존 테스트 기대값 유지는 `git diff origin/epic/open-to-unlock --stat -- '*.test.*'` 가 `legacy-body-gate.test.ts` 와 신규 `match-hero.test.ts` 두 파일만 내고 그 변경이 새 행 추가와 `paidSummaryVisible` 표를 `matchOgReveal` 표로 바꾼 것과 신규 시험 파일뿐인지로 본다. `legacy-body-gate.test.ts` 는 이 에픽이 첫 판에 만든 시험이라 `main` 에는 없다. 결과·궁합 페이지·서버 액션·결제 복귀의 기존 시험(`lib/__tests__/unlock.test.ts`·`unlockGate.test.ts`·`purchase.test.ts` 등)은 건드리지 않는다 | `corepack pnpm install --frozen-lockfile --prefer-offline` 과 `corepack pnpm test --exclude '**/acceptance/**'` 와 `corepack pnpm typecheck` 와 `corepack pnpm --filter @crossfate/web lint` 와 `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). 기존 페이지·서버 액션·결제 복귀 테스트가 기대값 변경 없이 통과한다(`git diff main -- '*.test.*'` 에 그 테스트의 기대값 변경이 없다). |

V3 와 V5 는 게이트가 둘 이상이라 행을 나눴다(V3 는 integration 하나와 unit 둘). 이 task 에는 `device`·`out-of-scope` 가 없다.

### V5 줄마다 설명 초안 (`4c4a3aa` 기준 출력 13줄)

Grep(= `rg`) 패턴에 `isOwner` 가 들어 있어 결과가 첫 판보다 늘었다. 줄 번호는 batch 뒤에 달라지므로 PR 본문은 마지막 출력으로 갱신한다. 어느 줄도 열람 시각 없는 구매의 본문과 궁합 유료 항목을 만들지 않고 리포트 자리 표시를 세션으로 가르지 않는다.

| 파일:줄 | 코드 | 쓰임 |
|---|---|---|
| `apps/web/app/actions.ts:11` | `import { grantOwnership, isOwner, revokeOwnership }` | 소유 쿠키 관리 import. 본문과 무관 |
| `apps/web/app/actions.ts:94` | `isOwner,` | `pickGender` 가 `addGenderReading` 에 넘기는 의존성. 성별 입력은 결과를 만든 브라우저만 할 수 있다는 서버 검사다. 리포트 자리 표시를 가르지 않는다 |
| `apps/web/app/actions.ts:125` | `await isOwner(id)` | `deleteMyReading`: 결과 지우기를 결과를 만든 브라우저에게만 허용(지우기 버튼의 짝) |
| `apps/web/app/[locale]/match/[id]/page.tsx:39` | `import { isOwner }` | 아래 :100 의 import |
| `apps/web/app/[locale]/match/[id]/page.tsx:40` | `import { findUnlockedPurchase, paymentAdapter }` | 아래 :81 의 import |
| `apps/web/app/[locale]/match/[id]/page.tsx:81` | `findUnlockedPurchase("match-deep", id)` | 옛 `Purchase` 행이다. (1) `matchPageMode` 의 `legacy` 판정(무료 기간 기록인지)과 (2) 영수증 필드(`receiptForOwner`)에만 쓴다. `open_step` 갈래의 리포트 자리와 궁합 유료 항목은 `getReportView` 가 정한다 |
| `apps/web/app/[locale]/match/[id]/page.tsx:100` | `isOwner(match.b) ? … : isOwner(match.a)` | `ownId`: 지우기 버튼(`DeleteReading`)과 결제자 이름(`defaultPayerName`. `locked` 갈래의 결제창)과 영수증 노출 소유자 게이트. 리포트 자리 표시를 세션으로 가르지 않는다 |
| `apps/web/app/[locale]/result/[id]/page.tsx:44` | `import { findUnlockedPurchase, paymentAdapter }` | 아래 :76 의 import |
| `apps/web/app/[locale]/result/[id]/page.tsx:46` | `import { isOwner }` | 아래 :81 의 import |
| `apps/web/app/[locale]/result/[id]/page.tsx:76` | `findUnlockedPurchase("luck-deep", id)` | 영수증 필드와 `legacyBodyOpen`(무료 기간 기록이면 기존 `LuckReportView` 아니면 `Paywall`)에만 쓴다. `reportView.kind !== "unchanged"` 갈래는 이 값을 영수증에만 쓴다 |
| `apps/web/app/[locale]/result/[id]/page.tsx:81` | `await isOwner(id)` | 영수증 노출과 지우기 버튼과 성별 입력 구획(`genderPickView`)과 결제자 이름. `ReportArea` 는 `owner` 와 무관하게 `reportView.kind` 만으로 그린다 |
| `apps/web/app/[locale]/match/[id]/opengraph-image.tsx:11` | `import { findUnlockedPurchase }` | 아래 :92 의 import |
| `apps/web/app/[locale]/match/[id]/opengraph-image.tsx:92` | `findUnlockedPurchase("match-deep", id)` | `matchOgReveal` 에 넘기는 구매 행이다. `unchanged` 에서 무료 기간 기록인지 가르는 데만 쓴다. 이미지는 섹션 본문을 읽지도 그리지도 않는다 |

패턴 `isUnlocked\(` 은 `apps/web/app` 에서 한 줄도 맞지 않는다. 정규식이 놓치는 `isUnlocked` 참조 둘은 `apps/web/app/actions.ts:14`(import)와 `:146`(`isUnlocked,` 로 `unlockCore` 에 넘김)이다. `unlockCore` 가 이미 열린 대상이면 결제창을 만들지 않는 판정이다. 본문을 읽지도 싣지도 않는다.

## 5. 리스크·트레이드오프

- R1. 리스크: 열기 전에도 등급(다섯 단계)과 총평(다섯 갈래)이 보여 점수 구간을 어림할 수 있다(판정 1 한계 a). 연 뒤에는 점수가 `MatchHero` 에서 사라지고 `MatchPaidItemsView` 가 그린다. 대응: 미결 사안 1행으로 PO 에게 올렸다. A 로 좁히려면 `MatchHero` 호출을 `legacy` 에서만 하면 되고 그 대가로 연 뒤 총평이 사라진다(포트에 총평이 없다). 이 task 의 PR 은 미결 사안이 2행이라 draft 로 낸다.
- R1b. 리스크: 총평(`summaryMid`)이 이름표 조각과 겹쳐 TC-048 열기 전 단언이 red 가 될 수 있다. 대응: batch 2 의 대비 규칙대로 겹치는 요소(총평)만 `pre_open` 에서 빼고 판정 요약에 적는다. 이때 열기 전 총평이 사라지는 것은 brief 5.2 "그대로 보인다"와 어긋나므로 PO 에게 올린다.
- R2. 리스크: 이름표가 열기 전 응답의 직렬화 데이터에 실린다(판정 4). 인수 TC 가 못 본다. 대응: 미결 사안 2행. 이름표는 범주 이름이고 유료 값이 아니다. 실제 응답을 보려면 `corepack pnpm build` 뒤 프로덕션 서버나 `cf:preview` 에서 열기 전 구매의 `/match/<id>` 응답 원문을 직접 본다(이 계획은 돌리지 않았다).
- R3. 리스크: `legacy`(무료 기간 기록)와 `locked`(구매 없음이나 결제 확인 구매의 `unchanged` 떨어짐) 합성에 자동 시험이 없다. 인수 픽스처가 열기 전·연 뒤뿐이다. 첫 판 batch 3 의 revert-to-red 기록도 같은 구멍을 짚었다. 대응: 갈래 판정은 `matchPageMode` 단위 표가 받고 `legacy` 의 `MatchHero` 출력은 `match-hero.test.ts` 가 지금 출력에 고정한다. JSX 합성은 연기 테스트(`corepack pnpm dev` 를 띄운 뒤 `node scripts/smoke.mjs http://localhost:3000`)가 무료 기간 갈래를 지나며 받는다. 구멍이 남는 부분은 판정 요약 남은 위험 (a)에 있다.
- R4. 리스크: 같은 리포트를 두 번 계산한다(페이지의 `buildMatchProfile` 과 `getReportView` 의 원천이 같은 narrate 함수를 부른다). 공유 이미지는 연 구매에서 `getReportView` 가 `loadReportSections` 까지 읽는다(점수만 필요하다). 대응: Workers 한도(`limits.cpu_ms: 30000`) 안에 든다고 보고 줄이지 않는다. 줄이려면 종류만 읽는 `getReportViewKind` 를 TASK-2 모듈에 더하는 후속이 맞다. A5 대로 `detail` 계산은 이번에 `unchanged` 로 좁혀 오히려 한 번 덜 계산한다.
- R5. 리스크: `getReportView` 가 던지는 오류(저장소 실패와 `ReportUnavailableError` 가 아닌 원천 실패)는 페이지를 500 으로 만든다. 대응: TASK-2 설계를 따른다. `unchanged` 로 떨어지는 결제 확인 구매는 `locked` 라 본문이 나가지 않는다.
- R6. 리스크: 링크를 가진 구매자 아닌 사람이 열어보기를 누른다(ADR-0001 3절 리스크 표. 사람이 받아들임). 대응 없음. 접근 규칙은 바꾸지 않는다.
- R7. 리스크: 인수 묶음 전체가 green 이 아니다. 이 task 몫이 아닌 red 가 11건 더 있다. 대응: 이 task 의 완료 기준은 TC 여덟이 green 인 것이다. 나머지는 해당 task 몫이다. `support-ux-registry.test.ts` 의 Key 48개 단언은 brief 표(50개)와 어긋난 QA 지원 시험 쪽 문제라 오케스트레이터에 알린다.
- R8. 공용 심볼 fan-in: graphify skip 사유는 `.planning/graphify-out/graph.json` 이 worktree 에 없다는 것이다. 대신 호출자를 Grep 으로 직접 대조했다(대조군: 호출한다고 아는 `legacyBodyOpen` 도 같은 질의로 호출처를 찾았다). 수정하는 export 는 `MatchHero`(호출처: 궁합 페이지 1. prop 은 선택이고 기본값이 지금 출력이라 호환된다)와 `paidSummaryVisible`→`matchOgReveal`(호출처: 궁합 공유 이미지 1 · 단위 시험 1. 궁합 페이지는 batch 2 에서 더는 쓰지 않는다)과 신규 `matchPageMode`(호출처: 궁합 페이지 · `matchOgReveal`)와 라우트 기본 export 둘(`MatchPage`·`MatchOgImage`)이다. 호출자는 모두 5개 이하다. 라우트 기본 export 의 호출자는 Next 라우터와 인수 TC 지원 모듈 `page-env.ts`·`guarded-invoker.ts` 의 동적 import 뿐이다. `paidSummaryVisible` 의 호출처가 batch 2 에서 사라진 뒤 batch 3 에서 이름과 의미를 바꾸므로 batch 2 가 단독으로 빌드와 시험을 통과한다.
- 자가검증 한계: `verify_gate_mapping.py` 결과는 이 절 끝 줄에 적는다.

verify_gate_mapping 실행 결과(앞 판 기준): `GATE_MAPPING=skipped tasks=0 fail=0 warn=0 skipped_format=1 scope=assignment-only`. task V 줄이 `V1 [integration]:` 꼴이라 스크립트의 V 항목 정규식이 번호 뒤 태그를 읽지 못해 판정하지 않았다(선행 문서에도 같은 기록이 있다). 이번 개정 때는 Bash 가 거부되어 다시 돌리지 못했다. 통과로 세지 않고 4절 표를 task V1~V6 과 손으로 대조했다. V1~V6 이 모두 표에 있고 게이트 칸 값은 `integration`·`unit`·`static` 뿐이다.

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
| 1 | V5(unit 몫) 충족 · unit apps/web/server/open-step/__tests__/legacy-body-gate.test.ts 15건 green(`matchPageMode` 표 6행). V5 static(Grep)은 batch 3 몫이라 미실행. V6 충족 · static gate_verify.sh `GATE_VERIFY_RESULT=green checks=5`. 동작 변경 없음 확인용 인수 TC 여덟: TC-001·002·011·016·040·041·046 green, TC-048 만 red(`연 뒤 match_paid_items 요소: expected null not to be null`. batch 전과 같은 상태). TC-040 `새는 경로 수: 0 / 전체 32`, TC-041 `본문 노출 건수: 0 / 렌더 6` | skip: 새 export `matchPageMode`·`MatchPageMode` 만 추가했고 기존 export 시그니처는 그대로(공용 심볼 변경 없음). 호출자는 아직 없다 | `matchPageMode` 의 `view.kind !== "unchanged"` 분기를 지우자 `궁합 페이지 갈래 판정` 3행 red(`expected 'locked' to be 'open_step'`: 열기 전 결제 확인 구매·열기 전 무료 기간 기록·연 뒤 결제 확인 구매). 되돌리자 15건 green | 테스트: apps/web/server/open-step/__tests__/legacy-body-gate.test.ts ← V5 — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 5·null 빈값 1·화면 동작 0<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · integration report-pages.test.ts TC-001·002 green. V2 충족 · integration TC-011·046 green. V3 충족 · integration match-paid-items.test.ts TC-048 green(batch 전 red) + unit apps/web/components/__tests__/match-hero.test.ts 3건 green(V3 batch 3 의 `matchOgReveal` unit 은 batch 3 몫이라 미실행). V4 충족 · integration guarded-routes.test.ts TC-016·040, report-pages.test.ts TC-041 green. TC-040 `새는 경로 수: 0 / 전체 32`, TC-041 `본문 노출 건수: 0 / 렌더 6`. V6 충족 · static gate_verify.sh `GATE_VERIFY_RESULT=green checks=5`(기존 테스트 기대값 변경 없음, 신규 시험 파일 하나만 추가). V5 static(Grep)은 batch 3 몫이라 미실행. 대비 규칙: 겹침 없음(TC-048 열기 전 단언이 `MatchHero` 제목·등급·총평을 그대로 둔 채 green, 총평 제거 안 함) | `graphify explain MatchHero` 는 worktree 에 graph.json 이 없어 실패(skip: 그래프 파일 없음). 대신 Grep 으로 호출자를 대조: `MatchHero` 호출처 1(궁합 페이지), prop 은 선택이고 기본값 참이라 호환. 대조군은 같은 Grep 으로 `LockedMatchHero` 호출처 1을 찾음 | (1) `scoreVisible` 을 넣기 전 컴포넌트에서 숨김 시험 실행: `expected '<section class=…' not to contain '87'` red, 컴포넌트 수정 뒤 3건 green. (2) 페이지 `{legacy && <AdvicePanel/>}` 를 무조건 그림으로 되돌림: TC-048 red `열기 전 세션 P 페이지에 있는 궁합 유료 항목 문장과 이름표: expected [ '오래 가려면' ] to deeply equal []`. (3) 강점·부딪힘 구획의 `(legacy \|\| !s.paid) &&` 제거: TC-048 red `expected [ '잘 맞는 부분', '부딪히는 부분' ] to deeply equal []`. (4) `paidItemsLabels` 제거: TC-048 red `연 뒤 match_paid_items 요소: expected null not to be null`. (5) 페이지의 `scoreVisible={legacy}` 를 항상 참으로 되돌림: TC-048·TC-041 모두 green 그대로(점수 숫자는 TC 금지 목록에 없어 페이지 합성의 점수 게이트는 인수 TC 가 못 물고 `match-hero.test.ts` 가 컴포넌트 쪽만 지킨다. 남은 위험 a 에 속함). 전부 복원 후 래퍼 green | 테스트: apps/web/components/__tests__/match-hero.test.ts ← V3 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 3<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 3개, 모두 V·결함 종류 대응(it.each 두 행은 전제만 다르고 결과가 같은 기존 마크업 보존 한 시나리오. 점수 표시 prop 없음과 참 명시를 같이 두어 기본값이 바뀌는 변이를 둘 다 문다)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V3 충족 · unit apps/web/server/open-step/__tests__/legacy-body-gate.test.ts 15건 green(`matchOgReveal` 표 5행) + integration match-paid-items.test.ts TC-048 green. V4 충족 · integration guarded-routes.test.ts TC-016·040, report-pages.test.ts TC-041 green(TC-040 `새는 경로 수: 0 / 전체 32`, TC-041 `본문 노출 건수: 0 / 렌더 6`). V1·V2 충족 · integration TC-001·002·011·046 green. V5 충족 · unit `matchPageMode` 표와 `legacyBodyOpen` 표 green, static Grep(`findUnlockedPurchase\|isUnlocked\(\|isOwner`, 경로 apps/web/app) 13줄: 초안과 줄 수 같고 match/[id]/page.tsx 의 `ownId` 줄만 :100 에서 :101 로 바뀜. 줄마다 쓰임이 초안 설명과 맞음(열기 전 구매의 본문·궁합 유료 항목을 만들지 않고 리포트 자리 표시를 세션으로 가르지 않음). V6 충족 · static gate_verify.sh `GATE_VERIFY_RESULT=green checks=5`, 베이스 대비 시험 파일 변경은 legacy-body-gate.test.ts 와 신규 match-hero.test.ts 둘뿐(`paidSummaryVisible` 표를 `matchOgReveal` 표로 바꿈. 호출처가 공유 이미지 하나뿐이었다가 이번에 없어져 함수와 표를 함께 지움) | skip: `graphify explain paidSummaryVisible` 이 worktree 에 graph.json 이 없어 실패. 대신 Grep 으로 호출처를 대조: 이름 바꾼 `paidSummaryVisible` 은 공유 이미지 1 · 단위 시험 1 이었고 둘 다 `matchOgReveal` 로 옮김. 남은 참조 0(apps/web·integration_test·test). 호출처가 5개 이하라 호환 주석은 달지 않음 | (1) `matchOgReveal` 의 `view.kind === "opened" ? "full" : "grade"` 를 `"full"` 로 되돌림: `열기 전 표시에서는 궁합 공유 이미지는 '등급만 보인다'` 1건 red(`expected 'full' to be 'grade'`), 복원 뒤 15건 green. 공유 이미지 JSX 합성(칩 줄·`??`)은 바이너리 응답이라 자동 시험이 못 본다. `reveal` 값만 단위 표가 지킨다 | 테스트: apps/web/server/open-step/__tests__/legacy-body-gate.test.ts ← V3 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 5·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 착수 지점: 4c4a3aa
- 문서 갱신 후속: `docs/architecture.md` 4.2 의 개인 결과·궁합 흐름 그림 설명이 잠금 판정을 `findUnlockedPurchase` 로 적고 있다. 리포트 자리 판정이 `getReportView` 로 바뀌었고 궁합 유료 항목이 연 뒤에만 나가도록 바뀌므로 `/document-release` 가 맞춘다(AGENTS.md: 살아있는 문서는 in-place 갱신). 이 task 는 문서를 고치지 않는다.
- 캡처용 시험 데이터: 개발 서버의 `.data/` 에는 시험으로 넣은 생년월일이 있다. 커밋하지 않고 빌드 결과물에도 싣지 않는다.
- 인수 묶음 현황(2026-10-21 `4c4a3aa`): 201건 중 12건 red. 이 task 몫은 TC-048 한 건이다. 나머지는 checkout-block(051·059)과 checkout-screen과 contract-screen(052)과 legal-clause-sentence(061)와 refund-policy-page(060·062)와 terms-page(063)와 terms-section(027)과 support-ux-registry(Key 개수) 쪽이고 이 task 의 파일 범위 밖이다.
- 이 계획은 선행 task 의 impl 문서를 읽지 않았다. 다른 TASK 파일과 `tasks/INDEX.md` 도 읽지 않았다. 첫 판 같은 경로의 impl 문서는 덮어쓰기 전에 읽었다(참고용).
- 2026-10-21 개정: 판정 1 을 선택지 B 로 바꿨다. 근거는 brief 5.2 의 유료 항목 정의 넷과 task 2절 비목표와 TC-048 금지 목록 구성이다. 그에 따라 batch 를 둘에서 셋으로 나눴다(`MatchHero` prop 과 시험이 더해져 한 batch 가 파일 5개에 닿는 것을 피했다). 이번 개정에서는 Bash 가 거부되어 TC-048 열기 전 단언이 `MatchHero` 문구와 겹치는지 직접 돌려 보지 못했다. 겹침 후보는 코드 읽기로만 찾았다.
