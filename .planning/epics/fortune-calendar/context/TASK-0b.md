<!-- template: null -->
---
doc-type: task-context
template-version: null
created: 2026-10-23
last-reviewed: 2026-10-28
status: active
epic-key: fortune-calendar
task-id: TASK-0b
input-docs:
  - .planning/epics/fortune-calendar/brief.md
related:
  - .planning/epics/fortune-calendar/tasks/TASK-0b.md
  - .planning/epics/fortune-calendar/context/TASK-0a.md
  - .planning/epics/fortune-calendar/context/TASK-5.md
supersedes: null
superseded-by: null
---

# TASK-0b 맥락: 승인된 테스트 계획 원문

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 승인된 테스트 계획 `epics/fortune-calendar/test-plan.md`(입력 사본 sha256 `cde46c7d100ae584a8f5e4d7a809d1e36f66484f21bb0499bd11c9fb6d66dad5`, brief.md 의 이번 판 S3 재승인 blob. 앞 판은 `f9f24a48…`·`e0b972c6…`·`d1f6f139…`. 2026-10-28 판에서 바뀐 곳은 1절 그룹 픽스처 문단과 표(소축 원값), TC-fortune-calendar-032 전제·동작·관측 결과, 새 TC-fortune-calendar-088, N절 2 끝 문장, N절 4 의 소축 원값 함수 줄, N절 17 이다. 2026-10-24 둘째 판에서 바뀐 곳은 TC-fortune-calendar-017 (나) 동작·관측 결과, TC-fortune-calendar-055 동작 (마)·관측 결과 (마), TC-fortune-calendar-075 (가) 동작·관측 결과, 5절 서버 액션 줄, N절 4 의 승인 대체 자리 줄과 결제 화면 이동 컴포넌트 줄, N절 16 이다. 그 앞 2026-10-24 판에서 바뀐 곳은 TC-fortune-calendar-010·013 관측 결과, N절 2 끝 문장, N절 15 다)의 머리말 규칙과 1~5절·N절을 원문 그대로 옮긴 사본이다. TASK-0b·TASK-0d 와 모든 구현 task 의 V 가 가리키는 TC 본문은 여기서 읽는다. 원문과 이 사본이 다르면 원문(Product)이 이긴다. 시그니처는 `context/TASK-0a.md` 3절, 화면 문구와 Key 표는 `context/TASK-5.md` 에 있다.

## 1. 머리말 규칙 원문

```text
TC 항목은 `### <TC ID> 제목` 줄로 시작하고 제목줄 바로 다음 줄(빈 줄 없이)에 링크 줄을 둔다.
`verifies` 는 AC·NFR 만 가리킨다. REQ 를 바로 가리키지 않는다. `oracle` 은 필수이고 값은 widget·integration·golden·device_manual 가운데 하나다.
코드 앵커: TC-ID 를 테스트 이름 문자열 앞머리에 둔다. 예: `it('TC-fortune-calendar-001 월요일 0시 KST 를 지나야 이번 주가 바뀐다', ...)`. 테스트 태그에는 두지 않는다.
oracle 이 device_manual 인 TC 는 테스트 이름 대신 사람이 남기는 서명(SGN)이 앵커다.
지금 동작이 그대로인지 보는 새 TC(예: 이관 전후 같은 값)는 인수 테스트를 쓰자마자 green 이다. 그런 TC 에만 링크 줄 끝에 `; baseline: green` 을 붙인다. 작성 task 검증의 red-first 가 S3 승인본의 이 칸을 보고 green 을 받아 준다. 동작을 바꾸는 TC 에는 붙이지 않는다.
ID 꼴과 링크 키의 정본은 `references/sdlc-trace-schema.toml` 이다.
```

## 2. 본문 원문

### 2.1 범위와 전략(원문 1절)

````text
## 1. 범위와 전략

이 에픽의 위험은 여덟이다. 첫째, KST 주·해 경계의 한 끗 오류와 기준 시각에 따라 같은 주의 콘텐츠가 달라지는 비결정(REQ-fortune-calendar-001·011·013·016). 둘째, 사지 않았거나 다른 기간·다른 멤버 기준으로 산 상세 본문이 페이지·opengraph·서버 액션 응답에 담기는 누출(REQ-fortune-calendar-004·009·046·049). 셋째, 경계를 넘긴 결제의 기간이 확인 시각으로 정해지는 오류(REQ-fortune-calendar-042)와, 같은 기간을 거의 같이 시작한 두 결제가 두 번 청구되거나 환불된 기간을 다시 사지 못하는 일(Q-fortune-calendar-55 답의 구매 표 유일성, REQ-fortune-calendar-005·006). 넷째, 그룹의 열 명 조건·나가기·지우기·결과 지우기가 동시 요청과 실패에서 상태를 어긋나게 두는 일(REQ-fortune-calendar-024·028~032·050). 다섯째, 그룹이 지워지거나 산 멤버가 나간 뒤 남는 그룹 상세(남은 판)가 그때의 동료로 굳지 않거나, 그 뒤 나가거나 결과를 지운 동료가 빠지지 않거나, 환불된 뒤에도 보이는 일(REQ-fortune-calendar-052~055·058·062·063). 여섯째, 그룹 상세의 축 부분과 해마다의 요령 부분이 해가 바뀔 때 잘못 열리거나 닫히는 일(REQ-fortune-calendar-046·047·064). 일곱째, 해가 바뀔 때 이미 판 luck-deep·match-deep 본문과 6축 점수가 바뀌거나 한국어가 아닌 화면이 바뀌는 회귀(REQ-fortune-calendar-020·041·044)와 로또 문구의 금지 표현·운영 배포 전 대조 기록(REQ-fortune-calendar-015·034). 여덟째, 마지막 멤버가 나가거나 결과를 지워 멤버가 0명이 된 그룹이 저장소에 남아 다시 들어올 수 있거나, 그 그룹에서 나간 멤버가 산 그룹 상세가 함께 사라지는 일(REQ-fortune-calendar-065).

그래서 기간 판정과 콘텐츠 계산은 ADR-0005 6절의 순수 함수를 바로 부르는 integration TC 로 손계산 기대값 표와 견주고, 결제 시작·상세 자리 판정·열어보기·그룹 동작·남은 판은 ADR-0006·0007 6절의 함수와 route handler 를 메모리 저장소로 부르는 integration TC 로 덮고, 페이지 응답의 누출과 배치는 페이지·opengraph 기본 export 를 렌더한 HTML 로 보며, 화면 상태 전환·문구·순서는 widget TC 로, 이 에픽 전 렌더와 같아야 하는 화면은 HTML 골든 파일로, 운영 기록으로만 판정할 수 있는 AC 는 device_manual TC 로 사람 서명을 받는다.

| oracle | 이 계획에서의 뜻 | 쓰는 심볼(ADR 6절) |
|---|---|---|
| integration | Node 환경 프로세스 안에서 순수 함수·서버 모듈·route handler·페이지와 opengraph 기본 export·서버 액션·운영 스크립트를 부르고 반환값·저장소 상태·응답 본문을 본다. 구매는 `createMemoryPurchaseStore`(ADR-0001, ADR-0006 6절 머리 주석), 그룹은 `createMemoryGroupStore`, 열람 기록은 `createMemoryWeeklyViewStore`, SQL 칸 확인은 기존 시험 대역 `sqliteD1()` 위 `createD1GroupStore`·`createD1WeeklyViewStore` 를 쓴다. 기준 시각은 `now-source` 모듈 대체, 단계 표지는 `release` 모듈 대체, 사람 입력은 `person-source` 모듈 대체, 결제 요청은 호출을 세는 `PaymentRequester` 스텁, 결제 취소는 ADR-0002 환불 스크립트의 취소 포트 대역이다 | ADR-0005~0008 6절, ADR-0001·0002 6절 |
| widget | jsdom 에서 `PeriodDeepArea`·`PreOpenBlock`·`PeriodCheckoutBlock`·`GroupArea`·`JoinForm`·`GroupActions`·`KeptDeepPanel` 과 시험 진입점 `periodCheckoutScreenElement` 결과를 렌더하고 `[data-ux-key="..."]` 로 요소를 찾는다. 문구는 `messages.ts`·`group-messages.ts` 의 한국어 상수를 prop 으로 넘긴다. `fetch` 는 테스트가 바꿔 끼워 지연·reject·상태 코드를 만든다 | 위 컴포넌트와 `fcKey`·`deepScreenOf`·`checkoutScreenOf`·`openNoticeElement`·`periodOpenReducer`·`groupActionReducer` |
| golden | 이 에픽 전 코드로 렌더한 페이지 HTML 을 작성 task(TASK-0b)가 골든 파일로 남기고 그 뒤 렌더와 글자 그대로 견준다. 픽셀 비교는 하지 않는다 | 페이지 기본 export |
| device_manual | 사람이 배포 체크리스트·운영 배포 기록·`revisit_reports` 를 보고 `sdlc sign` 으로 서명한다 | — |

공통 규칙:

- Key 표기: 이 문서는 Key 를 `<NN>.<element>` 로 줄여 적는다. 실제 값은 머리 `ux.fortune_calendar.` 를 붙인 문자열이다(예: `01.weekly_line` = `ux.fortune_calendar.01.weekly_line`). 테스트는 `fcKey(screen, element)` 로 만든 문자열과 레지스트리 Key(`uxkey:` 를 뗀 값)를 둘 다 상수로 두고 같은지 먼저 확인한 뒤 쓴다. 같은 Key 가 한 화면에 여럿인 `deep_area`·`tips_area` 는 그 안 제목(`deep_title`·`tips_title`) 문자열로 가린다(keys.md N절).
- 기준 시각: 테스트 파일마다 `vi.mock('…/server/fortune-calendar/now-source')` 로 `getNow()` 가 테스트가 정한 `Date` 를 내게 한다. 시각은 `new Date('2026-10-14T12:00:00+09:00')` 처럼 오프셋을 붙인 ISO 로 쓴다. 순수 함수 TC 는 시각을 인자로 넘긴다. 시각을 저장하는 처리(`startPeriodPurchase`·`confirmPeriodPayment`·`openPeriodDeep`·그룹 동작)는 deps 의 `Clock` 을 고정값으로 준다. baseline TC(TC-fortune-calendar-025·050)만 이 모듈 대신 `vi.useFakeTimers({ toFake: ['Date'] })` 와 `vi.setSystemTime` 을 쓴다. 이 에픽 전 코드에는 `now-source` 가 없어서다.
- 단계 표지: 단계가 열린 동작을 보는 TC 는 `vi.mock('…/server/fortune-calendar/release')` 로 `isPhaseReleased` 가 세 단계 모두 참을 내게 한다. TC 가 따로 적은 경우만 닫는다. baseline TC 는 `process.env.FORTUNE_CALENDAR_PHASES` 를 정하고 끝에서 되돌린다(ADR-0008 7절).
- 결제 시작 전제(Q-fortune-calendar-56 답, ADR-0006 2절 판정 차례·대상 존재): `startPeriodPurchase` 를 바로 불러 `started`·`already_bought`·`reused` 를 보는 TC 는 모두 그 상품 단계를 위 꼴로 연 채 부른다. 단계가 닫혀 있으면 대상이 있어도 `not_released` 라서다. 대상은 있는 것만 쓴다. 이번 주 상세는 `PAIR_X` 의 궁합 `m-fc-x`, 올해 상세는 결과 `r-x` 이고, 둘 다 `person-source` 대체가 내는 것에 더해 기존 `unlockReport` 가 대상 확인에 읽는 궁합·결과 저장에도 seed 로 넣는다(N절 4). 그룹 상세는 그룹 저장소 seed 의 그룹이다. 저장소에 없는 궁합·결과 id 로 `startPeriodPurchase` 를 바로 불러 얻은 `started` 는 판정 근거로 쓰지 않는다.
- 짝 픽스처: `vi.mock('…/server/fortune-calendar/person-source')` 로 `getPersonSource()` 가 아래 픽스처를 내는 `PersonSource` 를 돌려주게 한다. 결과를 지운 TC 는 그 결과의 `person`·`subAxes` 가 `null` 을 내게 바꾼다.
  - `PAIR_X`: 궁합 id `m-fc-x`. a = 생년월일 1995-03-04, 일간 0(갑). b = 생년월일 1997-11-28, 일간 3(정). 같은 두 사람의 다른 궁합 `m-fc-y` 도 둔다(AC-fortune-calendar-009). 결과 `r-x` 는 a 를 사람으로 하는 결과다.
  - `FIXTURE_PAIRS`: `PAIR_X` 와 열여섯 짝. i = 0~9 마다 a 일간 i·b 일간 (i + 3) mod 10, a 생년월일 1990-01-01 + 41i 일, b 생년월일 1992-06-15 + 53i 일. k = 0~4 마다 a·b 일간이 같은 2k, a 1988-07-07 + 97k 일, b 1993-12-31 − 61k 일. 2월 29일생 짝 하나(2000-02-29 일간 4, 1996-02-29 일간 9). 궁합 id 는 `m-fc-p01`~`m-fc-p16` 이다. PRD N절이 짝 표본을 이 계획에 맡겼다.
- 그룹 픽스처: 결과 넷. `WORK_AXES` 의 각 축에 묶인 모든 `subAxes` id 에 그 사람의 그 축 소축 원값(-2~+2, 아래 표)을 채워 `SubAxisValues` 를 만든다(테스트가 `WORK_AXES` 를 읽어 만든다. 소축 id 는 TASK-0a 가 채운다). `PersonSource.subAxes` 는 원값을 내고 0~100 으로 옮기는 것은 `subAxisPercent` 다(Q-fortune-calendar-59 답, ADR-0007 2절 소축 값 옮기기, ADR-0005 6절 `SubAxisValues`). 괄호 안은 `(원값 + 2) × 25` 로 옮긴 축 값이다. 한 축의 소축 원값이 모두 같아 평균도 그 값이고 `Math.round` 가 부동소수 오차를 걷는다. 축 값은 TC-fortune-calendar-032 가 먼저 확인한다.

| 결과 | 생년월일 | 일간 | pace | structure | communication | decision |
|---|---|---|---|---|---|---|
| `r-a`(A, 만든 사람) | 1990-05-17 | 6(경) | 1.2 (80) | −0.6 (35) | 0.4 (60) | 0 (50) |
| `r-b`(B) | 1988-11-02 | 1(을) | 0.2 (55) | 1.6 (90) | 0.4 (60) | −0.36 (41) |
| `r-c`(C) | 1993-02-21 | 8(임) | −1.2 (20) | 0 (50) | 1 (75) | 0.64 (66) |
| `r-d`(D) | 1996-08-09 | 4(무) | −0.2 (45) | −0.2 (45) | −0.2 (45) | −0.2 (45) |

  - 그룹 id 는 `newGroupId()` 꼴에 맞는 고정값 G = `gfcaaaaaa2`, G1 = `gfcbbbbbb2`, G2 = `gfccccccc2`, G3 = `gfcddddddd` 다. 메모리 그룹 저장소 seed 로 넣고 들어온 차례대로 동료 번호 A 1·B 2·C 3·D 4 다. 따로 적지 않으면 그룹을 만든 시각은 2027-02-01 10:00:00 KST 다.
  - 보는 브라우저는 `ownershipCookieHeader([resultId])`(ADR-0007 fixtures.ts)로 만든 Cookie 헤더이고 쿠키 없는 브라우저는 헤더가 비어 있다. 페이지는 `next/headers` 의 `headers()` 를 모듈 대체해 그 Cookie 헤더와 일반 브라우저 User-Agent 를 준다.
  - 축 점수 기대값(ADR-0007 2절 식, 손계산): B 와 A 는 75·45·100·91, 종합 78. B 와 C 는 65·60·85·75, 종합 71. B 와 D 는 90·55·85·96, 종합 82(81.5 를 올림). C 와 A 는 40·85·85·84, 종합 74.
- 두 세션: "결제한 브라우저와 다른 브라우저" 를 말하는 이번 주·올해 상세 TC 는 open-to-unlock 테스트 계획 1절의 세션 P·세션 O 규칙을 그대로 쓴다. 세션 P 는 기존 결제 흐름이 결제한 브라우저에 남기는 쿠키를 담고 세션 O 는 쿠키와 헤더가 비어 있다.
- 저장소 대체: 페이지·opengraph·route handler·서버 액션은 `deps` 를 받지 않으므로 `getPurchaseStore`·`getGroupStore`·`getWeeklyViewStore`·`getResultCreator`·`getPaymentRequester`·`getPersonSource` 를 메모리 구현이나 스텁을 돌려주도록 모듈 대체한다. `getOwnershipReader` 는 대체하지 않고 실제 구현에 `ownershipCookieHeader` 로 만든 헤더를 준다(소유 쿠키 판정 자체가 시험 대상이라서다). `getResultCreator` 는 `create` 마다 새 결과 id 와 그 id 의 `ownershipCookieHeader` 값을 `setCookie` 로 내고 `create`·`remove` 호출을 세는 대역이다(N절 4).
- 구매 픽스처: 메모리 구매 저장소 seed 로 행을 넣는다. 상태 이름은 이렇게 쓴다. 결제 확인 전 = settled 0. 결제 확인 = settled 1·환불 없음. 열기 전 = 결제 확인·열람 시각 null. 연 구매 = 결제 확인·열람 시각 있음. 환불됨 = 환불 시각 있음. 세 상품 행에는 `periodKey` 와(그룹 상세면) `viewerResultId` 를 채운다. 따로 적지 않으면 그룹 상세 구매는 `periodKey` `2027`, `paid_at` 2027-03-01 10:00:00 KST 다. 같은 상품·대상·기간(·멤버)에 환불 안 된 행은 한 seed 에 많아야 하나만 둔다. 이관 0006 의 유일 색인 `purchases_period_uq` 가 그런 두 행을 막고 메모리·파일 구현도 같은 판정을 내기 때문이다(Q-fortune-calendar-55 답, ADR-0006 2절 구매 표 유일성). 같은 기간 행이 둘 이상 필요한 TC(환불 뒤 다시 사기)는 환불 안 된 행을 하나만 둔다. 같은 상품의 두 번째 구매가 필요한 TC 는 새 저장소나 다른 기간에 둔다.
  - D1·파일 저장소에 저장소 메서드로 행을 넣는 시험 도우미(작성 task 의 `seedPeriodRowsThroughStore` 등)는 `createPendingPeriodPurchase` 로 넣고 `settlePeriodPurchase`·열람·환불 칸을 차례로 채운다. 결제 확인 전 행은 `createPendingPeriodPurchase` 가 돌려준 `purchase` 나 기존 `findById` 로 읽고 `findPeriodPurchase` 로 다시 읽지 않는다. `findPeriodPurchase` 는 세 구현 모두 결제 확인 전 행에 null 을 낸다(ADR-0006 2절 고르기 규칙, 6절 주석). 결제 확인 뒤 행만 `findPeriodPurchase` 로 읽는다(Q-fortune-calendar-56 답).
- 본문 금지 목록: 누출을 보는 TC 가 응답 원문과 HTML 에서 뽑은 텍스트 둘 다에서 찾는 문자열이다.
  - 이번 주 상세: 테스트가 `weeklyDeepSections(pair, matchId, week)` 를 직접 불러 얻은 상세 풀이 문장(마침표로 나눈 10자 이상 조각), `dateCourse.text`, `formatLottoLine` 으로 만든 다섯 줄, 다섯 줄의 JSON 배열 꼴(`[3,11,19,24,32,41]`).
  - 올해 상세: `yearDeepSections(person, year)` 의 섹션 본문 조각.
  - 그룹 상세(보는 멤버 V 기준): 동료마다 `groupAxisContent(V, peer)` 의 `<label> · <score>점` 줄과 `reading` 조각, `groupWorkTip(V, peer, year)` 의 `workTip` 조각과 `workTipYearLine(V.person, peer.person, year)`.
  - 조각이 같은 응답에 무료로 보이는 문장(한 줄 운세·올해 운세·그해 궁합 문장·그해 한 줄)의 부분 문자열이면 그 조각을 빼고, 빼고 남은 조각이 상품마다 하나 이상인지 먼저 확인한다.
- 본문 읽기 감시: 누출 TC 는 `deep-content` 모듈의 `loadPeriodDeepBody`·`loadGroupDeepBody` 와 `group-deep-content` 의 `groupDeepMembers`, `kept-view` 의 `getKeptDeepPanels` 를 `vi.spyOn` 으로 감싸 호출 수와 인자를 센다. opengraph 이미지처럼 응답이 바이너리라 문장을 찾을 수 없는 경로는 이 감시가 오라클이다.
- 호출 격리: 보호 경로를 도는 누출 TC 는 경우·세션(또는 쿠키)·경로마다 메모리 저장소(구매·그룹·열람 기록)를 그 경우의 seed 로 새로 만들고 읽기 감시 수를 0 으로 되돌린 뒤 부른다. 열어보기는 열람 시각을 남기고, 서버 액션·결제 복귀는 구매 행을, 그룹 route handler 는 멤버·그룹 행과 남은 판을 바꾸므로 한 호출이 뒤 호출의 응답이나 감시 수에 닿지 않게 하려는 것이다. 한 경우 안에서 차례가 정해진 호출 묶음(예: 지운 뒤 결과 페이지 렌더)은 TC 가 따로 적고 그 묶음 하나가 새 저장소 하나를 쓴다.
- 보호 경로: `FORTUNE_CALENDAR_GUARDED_ROUTES`(ADR-0006 6절)의 항목을 `module`·`exportName` 으로 불러 돈다. 궁합 쪽은 궁합 페이지·궁합 opengraph 이미지·`unlockReport`·`confirmPayment`·결제 복귀 `GET`·`/api/fortune-calendar/open` 이고, 결과 쪽은 결과 페이지·결과 opengraph 이미지, 그룹 쪽은 그룹 페이지·들어오기 페이지·그룹 opengraph 이미지·그룹 route handler 넷이다. 서버 액션은 기존 폼 칸(ADR-0001 6절)에 상품 id 를 세 상품 가운데 하나로 넣어 부른다.
- 페이지 렌더: 페이지 기본 export 는 `{ params: Promise.resolve({ locale, id }), searchParams: Promise.resolve({ ... }) }` 로 부르고 `react-dom/server` 로 HTML 문자열을 만든다. 같은 Key 가 여러 번 나오는 요소는 문서 순서로 읽는다.
- 문구: 판정의 정본은 UXDR-0005~0008 의 표와 문장, ADR-0006·0007 6절 `messages.ts`·`group-messages.ts` 주석의 틀이다(화면 명세 3절 표는 이 입력 사본에 없다, N절 9). 테스트는 그 한국어 문구를 상수로 두고 메시지 상수가 글자 그대로 같은지 먼저 확인한 뒤 렌더 결과와 견준다.
- 날짜 기대값 표(ADR-0005 2절 식으로 손계산했다). 일진 순번은 (JDN + 49) mod 60 이고 2026-10-12 의 JDN 은 2461326 이다. 2026-10-12 는 월요일이다.

| 날짜 | 순번 | 일진 | a(갑, 목) 관계 | b(정, 화) 관계 | 날 점수 |
|---|---|---|---|---|---|
| 2026-10-12 | 55 | 기미 | wealth | output | 1 |
| 2026-10-13 | 56 | 경신 | officer | wealth | −1 |
| 2026-10-14 | 57 | 신유 | officer | wealth | −1 |
| 2026-10-15 | 58 | 임술 | resource | officer | 1 |
| 2026-10-16 | 59 | 계해 | resource | officer | 1 |
| 2026-10-17 | 0 | 갑자 | peer | resource | 3 |
| 2026-10-18 | 1 | 을축 | peer | resource | 3 |

  - `PAIR_X` 의 2026-10-12 주: `dominantA` = resource(officer·resource·peer 가 둘씩, 동점 순서), `dominantB` = resource(wealth·officer·resource 가 둘씩), `bestDay` = 2026-10-17(토). 2026 개인년 수 a 8·b 4, 주 번호 41, 개인 주 수 a 4·b 9. `weekOrdinal('2026-10-12')` = 2962(짝수, 판 0). 판 안 순번 식의 값은 (0 × 5 + 0) × 81 + 3 × 9 + 8 = 35 이라 한 줄 운세는 `WEEKLY_LINE_POOLS[0][35 % 판 길이]` 다. 데이트 코스는 시간대 `토요일 오후`((4 + 9) mod 3 = 1), 장소 종류 `DATE_COURSE_PLACE_KINDS.wood[1]`((4 + 9) mod 2 = 1), 활동 `DATE_COURSE_ACTIVITIES[그 장소 종류][0]`(groupIndex(resource) mod 3 = 0)이다.
  - 2026-10-19 주: 일진 순번 2~8(병인·정묘·무진·기사·경오·신미·임신), 주 번호 42, 개인 주 수 a 5·b 1, `dominantA` = output, `dominantB` = peer, `bestDay` = 2026-10-19. `weekOrdinal` = 2963(판 1), 판 안 순번 식의 값은 (2 × 5 + 1) × 81 + 4 × 9 + 0 = 927 이다.
  - 해 경계 주(ADR-0005 3절 리스크): 2026-12-28 주는 주 번호 52·개인 주 수 a 6·b 2, 2027-01-04 주는 2027 개인년 수 a 9·b 5·주 번호 1·개인 주 수 a 1·b 6.
  - 세운: 2026 병오(순번 42), 2027 정미(순번 43), 2028 무신(순번 44). a 의 올해 운세 사전 자리는 2026 `YEAR_FORTUNE_LINES.siksin[7]`, 2027 `YEAR_FORTUNE_LINES.sanggwan[8]` 이다.
  - 그룹 픽스처의 요령 무리(연주 천간과 일간의 관계): 2027(정, 화)은 A officer·B output·C wealth, 2028(무, 토)은 A resource·B wealth·C officer 다. 세 사람 모두 두 해의 무리가 달라 AC-fortune-calendar-052·073 의 "두 해 요령이 다른 동료" 를 만드는 입력으로 골랐다. 실제로 다른지는 TC 가 전제로 먼저 확인한다(N절 5).
````

### 2.2 테스트 케이스(원문 2절)

````text
## 2. 테스트 케이스

### TC-fortune-calendar-001 월요일 0시 KST 를 지나야 이번 주가 바뀐다
verifies: AC-fortune-calendar-001; oracle: integration

- 전제: `PAIR_X`. 테스트는 `TZ` 를 정하지 않는다. CI 실행기(UTC)와 로컬 게이트(KST) 두 곳에서 같은 단언이 돈다(ADR-0008 7절).
- 동작: `kstWeekKey` 를 2026-10-12 00:00:00 KST, 2026-10-18 23:59:59 KST, `2026-10-18T14:59:59Z`, `2026-10-18T15:00:00Z` 에 부른다. 같은 시각마다 `weeklyLine(computeWeeklyBasis(pair, kstWeekKey(at)))` 와 궁합 페이지(`ko`) 렌더의 `01.weekly_line` 텍스트를 얻는다.
- 관측 결과: 주 키가 차례로 `2026-10-12`·`2026-10-12`·`2026-10-12`·`2026-10-19` 다. 앞 셋의 한 줄 운세가 서로 같고 `WEEKLY_LINE_POOLS[0][35 % 판 길이]` 와 같으며, 넷째는 `WEEKLY_LINE_POOLS[1][927 % 판 길이]` 와 같다. 페이지의 한 줄 운세가 같은 시각의 함수 값과 같다. `weekStartsAt('2026-10-19')` 가 `2026-10-18T15:00:00Z`, `weekEndsAt('2026-10-12')` 가 같은 값이다.

### TC-fortune-calendar-002 이번 주 근거 값이 그 주 7일 일진과 두 사람 개인 주 수의 기대값 표와 같다
verifies: AC-fortune-calendar-002; oracle: integration

- 전제: `PAIR_X`. 1절 날짜 기대값 표.
- 동작: `computeWeeklyBasis(pair, kstWeekKey(2026-10-14 12:00:00 KST))` 와 `computeWeeklyBasis(pair, kstWeekKey(2026-10-21 12:00:00 KST))` 를 부른다. `personalWeekNumber` 를 2026-12-28·2027-01-04 주에도 부른다. `dayPillar('2000-01-01')`·`yearPillar(2026)`·`yearPillar(2027)`·`yearPillar(2028)` 을 부른다.
- 관측 결과: 첫 결과의 `days` 가 일곱이고 날짜가 2026-10-12~18 차례이며 `pillar.index`·`stem`·`branch`·`relationA`·`relationB` 가 표와 같다. `dominantA`·`dominantB`·`bestDay`·`personalWeekA`·`personalWeekB` 가 표 아래 줄 값과 같다. 둘째 결과의 `days` 날짜가 2026-10-19~25 이고 순번이 2~8 이며 `dominantA` output·`dominantB` peer·`bestDay` 2026-10-19·개인 주 수 a 5·b 1 이다. 해 경계 주 값이 표와 같다. 일주 순번이 2000-01-01 54, 연주 순번이 42·43·44 다.

### TC-fortune-calendar-003 궁합 페이지 맨 앞에 무료 한 줄 운세가 있다
verifies: AC-fortune-calendar-003; oracle: integration

- 전제: `PAIR_X` 궁합에 이번 주 상세 구매도 match-deep 구매도 없다. 기준 시각 2026-10-14 12:00:00 KST.
- 동작: 단계를 닫은 채 궁합 페이지(`ko`)를 렌더해 기존 궁합 내용의 첫 블록 요소(본문 영역의 첫 자식 블록) 텍스트를 얻는다. 단계를 연 채 같은 페이지를 다시 렌더한다.
- 관측 결과: 둘째 HTML 에 `01.week_area` 가 하나 있고 그 안에 `01.week_title`·`01.week_range`·`01.weekly_line` 이 이 순서로 있으며 `weekly_line` 텍스트가 `weeklyLine` 값과 같다. `week_area` 가 문서 순서에서 첫째 HTML 의 첫 블록과 같은 텍스트를 가진 요소보다 앞이다. 그 사이에 `01.deep_area` 가 있고 사지 않은 표시(`deep_intro` → `contents` → `buy_button`)다. 결제 확인 문구 `01.paid_notice` 가 없다.

### TC-fortune-calendar-004 사지 않은 주의 상세 풀이·데이트 코스·로또 번호는 보호 경로 어느 응답에도 없다
verifies: AC-fortune-calendar-004; oracle: integration

- 전제: 기준 시각 2026-10-14 12:00:00 KST. `PAIR_X` 궁합의 2026-10-12 주에 네 경우를 따로 둔다. 구매 없음, 결제 확인 전, 환불됨, 열기 전. 1절 본문 금지 목록과 읽기 감시. 1절 호출 격리대로 경우·세션·경로마다 저장소를 새로 seed 한다.
- 동작: 보호 경로 가운데 궁합 쪽 경로를 경우마다 세션 P·세션 O 에서 부른다. 서버 액션과 열어보기에는 `{ product: 'week-deep', subjectId: 'm-fc-x', periodKey: '2026-10-12' }` 를 싣는다. 페이지는 `?week=2026-10-12` 와 `?paid=week:2026-10-12` 를 단 요청도 한다.
- 관측 결과: 열기 전 경우의 열어보기 응답을 뺀 모든 응답에 금지 목록 문자열이 0건이다. 열기 전 경우의 열어보기는 ADR-0006 2절 열어보기대로 산 사람이 여는 단계라 두 세션 모두 200·`status: 'opened'` 와 본문을 받는 것이 맞으므로 금지 목록 단언에서 빼고, 그 응답의 상태만 본다. 열기 전이 아닌 세 경우의 열어보기 응답은 404 또는 409 이고 `httpStatusOfPeriodOpen` 과 같으며 본문 칸이 없다. 열기 전 경우의 열어보기 호출을 뺀 모든 호출 동안 `loadPeriodDeepBody` 호출이 0회다. 궁합 opengraph 이미지 요청 동안 `loadPeriodDeepBody` 호출이 0회다. 대조군으로 같은 주를 연 구매로 바꾸면 궁합 페이지에 금지 목록 문자열이 보인다(금지 목록이 비어 거짓 통과하는 일을 막는다).

### TC-fortune-calendar-005 이번 주 상세 결제는 그 궁합의 이번 주를 대상으로 한 1,000원 단건 요청 하나다
verifies: AC-fortune-calendar-005; oracle: integration

- 전제: 1절 결제 시작 전제대로 `week` 단계를 연다(`release` 모듈 대체). 궁합 `m-fc-x`(`PAIR_X`)가 있고 구매가 없다. 고정 `Clock` 2026-10-14 12:00:00 KST, 메모리 구매 저장소, 호출을 세는 `PaymentRequester` 스텁, 전역 `fetch` 감시(외부 호출을 막고 센다). Q-fortune-calendar-56 답, ADR-0006 2절 판정 차례.
- 동작: `startPeriodPurchase({ product: 'week-deep', subjectId: 'm-fc-x', locale: 'ko' }, null, deps)` 를 부른다. 새 저장소에서 `isPhaseReleased('week')` 만 거짓으로 바꿔 같은 요청을 한 번 더 부른다.
- 관측 결과: 결과가 `status: 'started'`, `periodKey: '2026-10-12'` 다. `requestSinglePayment` 가 한 번, `amount` 1000 으로 불렸고 그 `orderId` 가 결과의 `purchaseId` 와 같다. `PaymentRequester` 에 다른 메서드가 없고 전역 `fetch` 호출이 0회다(빌링키·정기 결제 요청 0회). `listPeriodPurchases({ product: 'week-deep', subjectId: 'm-fc-x' })` 가 결제 확인 전 행 하나이고 `findById(purchaseId)` 가 같은 행이며 그 `product` 가 `week-deep`, `subjectId` 가 `m-fc-x`, `periodKey` 가 `2026-10-12`, `viewerResultId` 가 null, 금액이 1000 이다. 그 행에 `findPeriodPurchase({ product: 'week-deep', subjectId: 'm-fc-x', periodKey: '2026-10-12' })` 는 null 이다(결제 확인 전). `PERIOD_PRODUCT_PRICE` 가 1000 이고 `periodKeyOf('week-deep', 2026-10-14 12:00:00 KST)` 가 `2026-10-12` 다. 단계를 닫은 호출은 `{ status: 'error', code: 'not_released' }` 이고 `requestSinglePayment` 호출과 행이 0이다.

### TC-fortune-calendar-006 세 상품의 결제 화면이 금액·대상 줄·다섯 요소 순서를 지키고 경계 알림이 없다
verifies: AC-fortune-calendar-005, AC-fortune-calendar-018, AC-fortune-calendar-027; oracle: widget

- 전제: `periodCheckoutScreenElement({ product, subjectId, locale: 'ko', now })` 를 세 상품마다 기준 시각 2026-10-14 12:00:00 KST 로 만든다(그룹 상세는 멤버 A·B 그룹 G 와 B 의 Cookie 헤더). `periodCheckoutMessagesKo` 의 칸이 UXDR-0006 2절 문구와 같은지 먼저 확인한다.
- 동작: 렌더한다.
- 관측 결과: `checkoutScreenOf(product)` 화면 번호 Key 로 `product_name` → `target` → `price` → `product_description` → `delivery_method` → `withdrawal_notice` → 고지(`openNoticeElement(product)`) → `consent_label`(안에 `consent_checkbox`) → `pay_button` 이 이 문서 순서다. `price` 텍스트가 세 화면 모두 `1,000원 · 한 번만 결제` 다. `target` 이 `대상: 이 궁합 · 10월 12일(월)부터 시작하는 주`, `대상: 이 결과 · 2026년`, `대상: 이 그룹의 내 기준 · 2026년` 이고 `target` 다음 형제가 `price` 라 그 사이에 경계 알림이 없다(Q-fortune-calendar-38 답). 고지 텍스트가 UXDR-0006 2절 표의 결제 화면 고지와 같다. 08 화면의 고지 Key 는 `open_notice` 이고 `anyone_opens_notice` 가 없다. 02·04 는 그 반대다. `pay_button` 텍스트가 `결제하기` 다. 02 화면 `product_description` 이 `로또 번호 5게임(1부터 45까지의 수 가운데 6개씩 5줄, 재미로 보는 번호)` 을 담는다. `input[type="hidden"]` 과 `data-ux-key` 밖의 `data-*` 속성이 0개다. "정기", "구독", "자동 결제" 가 화면 텍스트에 없다.

### TC-fortune-calendar-007 산 주에는 이번 주 상세 구매 버튼이 없고 환불되면 다시 보인다
verifies: AC-fortune-calendar-006; oracle: integration

- 전제: `PAIR_X` 궁합의 2026-10-12 주 열기 전 구매. 기준 시각 2026-10-15 12:00:00 KST.
- 동작: 궁합 페이지(`ko`)를 렌더한다. 그 구매에 환불 시각을 넣고 다시 렌더한다. 같은 구매를 환불 없는 연 구매로 바꿔 한 번 더 렌더한다.
- 관측 결과: 첫 렌더의 `deep_title` `이번 주 상세` 인 `01.deep_area` 에 `buy_button` 이 없고 `open_button` 이 있다. 환불 뒤 렌더에는 `buy_button` 이 있고 `toc`·`open_button` 이 없다. 연 구매 렌더에도 `buy_button` 이 없다.

### TC-fortune-calendar-008 산 주에 직접 보낸 결제 시작 요청은 결제 요청을 내지 않는다
verifies: AC-fortune-calendar-006; oracle: integration

- 전제: 세 경우를 따로 둔다. (가) TC-fortune-calendar-007 의 열기 전 구매. (나) 같은 주의 결제 확인 전 행 P1 만 있음. (다) 같은 주의 환불된 행 P2(열람 시각 있음)만 있음. 구매 저장소는 메모리 구현, `sqliteD1()`(0006 까지 적용) 위 `createD1PurchaseStore`, `createFilePurchaseStore(임시 디렉터리)` 세 가지로 같은 단언을 돈다(Q-fortune-calendar-55 답, ADR-0006 2절 결제 시작).
- 동작: 경우마다 고정 `Clock` 2026-10-15 12:00:00 KST 로 `startPeriodPurchase({ product: 'week-deep', subjectId: 'm-fc-x', locale: 'ko' }, null, deps)` 를 부른다. (다)는 이어서 받은 구매 id 로 `confirmPeriodPayment` 를 부르고 `findPeriodPurchase({ product: 'week-deep', subjectId: 'm-fc-x', periodKey: '2026-10-12' })` 와 궁합 페이지(`ko`)를 본다.
- 관측 결과: (가) `{ status: 'error', code: 'already_bought' }` 이고 `requestSinglePayment` 호출과 새 행이 0이다. (나) `started` 이고 `purchaseId` 가 P1 이며 요청이 한 번, `orderId` P1 로 나간다. `listPeriodPurchases({ product: 'week-deep', subjectId: 'm-fc-x' })` 가 P1 하나 그대로다(결제 창을 닫고 다시 누른 경우의 `reused`). (다) `started` 이고 `purchaseId` 가 P2 가 아닌 새 id 이며 요청이 한 번, 그 새 id 로 나간다. 행이 둘(P2 환불됨, 새 행 결제 확인 전)이고 P2 의 칸은 그대로다. 확인 뒤 `findPeriodPurchase` 가 새 행이고 궁합 페이지의 이번 주 `01.deep_area` 가 열기 전 표시다(환불된 기간을 다시 산다).

### TC-fortune-calendar-009 결제하지 않은 브라우저에서도 연 주의 상세가 같은 문자열로 보인다
verifies: AC-fortune-calendar-007; oracle: integration

- 전제: `PAIR_X` 궁합의 2026-10-12 주 연 구매(환불 없음). 기준 시각 2026-10-15 12:00:00 KST.
- 동작: 궁합 페이지(`ko`)를 세션 P 와 세션 O 에서 각각 렌더한다.
- 관측 결과: 두 HTML 모두 이번 주 `01.deep_area` 안에 `section_title` 셋(`상세 풀이`·`데이트 코스`·`로또 번호 5게임` 차례, `WEEK_DEEP_SECTION_TITLES` 와 같음), `deep_reading`, `date_course`, `lotto_lines` 안 `lotto_line` 다섯, `lotto_note`(`재미로 보는 번호예요.`)가 있다. 두 세션의 `deep_reading`·`date_course`·`lotto_line` 텍스트 목록이 같고 `weeklyDeepSections(pair, 'm-fc-x', '2026-10-12')` 로 만든 값(`formatLottoLine` 다섯 줄 차례)과 같다. `buy_button`·`open_button` 이 없다.

### TC-fortune-calendar-010 지난 주에 산 상세를 다음 주에 같은 문자열로 다시 본다
verifies: AC-fortune-calendar-008; oracle: integration

- 전제: `PAIR_X` 궁합의 2026-10-12 주 열기 전 구매.
- 동작: 기준 시각 2026-10-15 12:00:00 KST 에 `openPeriodDeep({ product: 'week-deep', subjectId: 'm-fc-x', periodKey: '2026-10-12' }, null, deps)` 로 열고 궁합 페이지를 렌더해 상세 세 문자열 묶음을 기록한다. 기준 시각을 2026-10-21 12:00:00 KST 로 옮겨 궁합 페이지를 인자 없이, 다시 `?week=2026-10-12` 로 렌더한다. `listBoughtPastPeriods({ product: 'week-deep', subjectId: 'm-fc-x', now })` 를 부른다.
- 관측 결과: 열기 직후 `getDeepSnapshot(purchaseId)` 가 null 이 아니다. 그 문자열을 `JSON.parse` 한 값의 `product` 가 `week-deep` 이고 `sections.reading`·`sections.dateCourse.text` 가 기록한 상세 풀이·데이트 코스 문자열과 같다. `sections.lotto` 는 숫자 여섯씩 다섯 줄의 배열이고, 각 줄을 `formatLottoLine` 한 글자가 기록한 `lotto_line` 다섯의 글과 순서까지 같으며 `lottoLines('m-fc-x', '2026-10-12')` 와 숫자까지 같다. 스냅숏 JSON 안에서 화면 글자(`3 · 11 · …` 꼴)를 찾지 않는다(Q-fortune-calendar-57 답, ADR-0006 2절 스냅숏 꼴). 둘째 렌더에 `01.past_weeks` 가 있고 `past_week_item` 이 하나이며 그 링크가 `?week=2026-10-12` 를 단 같은 궁합 주소다. 이번 주 `deep_area` 의 `deep_title` 이 `이번 주 상세` 이고 사지 않은 표시다. 셋째 렌더에 `deep_title` 이 `10월 12일 주 상세` 인 `deep_area` 가 하나 더 있고 그 안의 상세 풀이·데이트 코스·로또 다섯 줄이 기록한 문자열과 모두 같다. 그 `past_week_item` 에 `aria-current="true"` 가 있다. `listBoughtPastPeriods` 가 `['2026-10-12']` 다. `?week=2026-10-05`(사지 않은 주)나 `?week=2026-10-13`(월요일 아님)을 주면 고른 자리가 그려지지 않는다.

### TC-fortune-calendar-011 이번 주 상세 구매는 다른 주·match-deep·다른 궁합을 열지 않는다
verifies: AC-fortune-calendar-009; oracle: integration

- 전제: 세 경우. (가) `m-fc-x` 의 2026-10-12 주만 연 구매, 기준 시각 2026-10-21. (나) `m-fc-x` 에 match-deep 만 연 구매(ADR-0001 픽스처), 기준 시각 2026-10-14. (다) (가) 상태에서 같은 두 사람의 다른 궁합 `m-fc-y`.
- 동작: 경우마다 `getMatchWeekView` 를 부르고 궁합 페이지(`ko`)를 렌더한다.
- 관측 결과: (가) 2026-10-19 주의 금지 목록이 응답에 없고 `current.kind` 가 `not_bought` 다. match-deep 본문(ADR-0001 픽스처 섹션 본문)과 `ux.open_to_unlock.02.section_body` 가 없다. (나) 2026-10-12 주의 금지 목록이 없고 `current.kind` 가 `not_bought` 다. (다) `m-fc-y` 의 `current.kind` 가 `not_bought` 이고 `pastWeeks` 가 비었으며 2026-10-12 주의 `m-fc-y` 금지 목록과 `m-fc-x` 금지 목록이 응답에 없다.

### TC-fortune-calendar-012 로또 번호는 서로 다른 6개 번호의 오름차순 줄 5줄이다
verifies: AC-fortune-calendar-010; oracle: integration

- 전제: `FIXTURE_PAIRS` 의 궁합 id 열일곱, 2026-01-05 주부터 `nextWeekKey` 로 이은 52주.
- 동작: 모든 (궁합, 주)에 `lottoLines(matchId, week)` 를 부른다.
- 관측 결과: 884개 결과 모두 길이 5다. 각 줄은 길이 6, 모든 값이 1 이상 45 이하 정수, 줄 안 중복 없음, 엄격한 오름차순이다. 한 결과 안 다섯 줄이 서로 다르다. `formatLottoLine` 이 숫자를 ` · ` 로 이은 꼴이다.

### TC-fortune-calendar-013 같은 궁합·같은 주의 로또 번호는 시각과 브라우저가 달라도 같다
verifies: AC-fortune-calendar-011; oracle: integration

- 전제: `PAIR_X` 궁합의 2026-10-12 주 연 구매.
- 동작: 기준 시각 2026-10-12 00:00:00 KST 와 2026-10-18 23:59:59 KST 에 궁합 페이지를 세션 P·세션 O 에서 각각 렌더한다. 같은 두 시각으로 `lottoLines('m-fc-x', kstWeekKey(at))` 를 부른다. 열람 스냅숏을 지워 본문을 다시 만드는 경우도 돈다.
- 관측 결과: 네 렌더의 `lotto_line` 다섯 텍스트가 차례까지 같고 함수 값(숫자 배열)의 각 줄을 `formatLottoLine` 한 글자와 같다. 스냅숏을 지운 경우도 같다. `LOTTO_SEED_PREFIX` 가 `fortune-calendar/lotto/v1` 이다.

### TC-fortune-calendar-014 데이트 코스는 정한 목록 값만으로 엮이고 지역 입력이 없다
verifies: AC-fortune-calendar-012; oracle: integration

- 전제: `FIXTURE_PAIRS` 와 TC-fortune-calendar-012 의 52주.
- 동작: 모든 (짝, 주)에 `buildDateCourse(computeWeeklyBasis(pair, week))` 를 부른다. 이번 주 상세 연 구매가 있는 궁합 페이지와 이번 주 상세 결제 화면(TC-fortune-calendar-006)을 렌더하고, `PreOpenBlock` 의 열어보기 요청 본문 꼴을 확인한다.
- 관측 결과: `timeSlot` 이 `DATE_COURSE_DAYS` 하나와 `DATE_COURSE_PARTS` 하나를 공백으로 이은 값이다. `placeKind` 가 `DATE_COURSE_PLACE_KINDS` 의 열 값 가운데 하나이고 `activity` 가 `DATE_COURSE_ACTIVITIES[placeKind]` 셋 가운데 하나다. `text` 가 `<timeSlot> · <placeKind> · <activity>` 와 같다. `PAIR_X` 2026-10-12 주의 값이 1절 표 아래 줄과 같다. 같은 주에서 근거(`bestDay`·`personalWeekA`·`personalWeekB`·`dominantA` 가운데 하나 이상)가 다르고 고른 세 값 가운데 하나 이상이 다른 짝 쌍이 하나 이상 있다. 두 화면에 `input`·`select`·`textarea` 가 결제 확인 칸 밖에 없고 "지역"·"동네"·"위치" 텍스트가 없다. 열어보기 요청 본문 키가 `product`·`subjectId`·`periodKey` 셋뿐이다.

### TC-fortune-calendar-015 같은 궁합·같은 주의 이번 주 콘텐츠는 기준 시각이 달라도 같다
verifies: AC-fortune-calendar-013; oracle: integration

- 전제: `PAIR_X`. 2026-10-12 주 연 구매를 둔 궁합과 열기 전 구매를 둔 궁합 둘.
- 동작: 기준 시각 2026-10-12 00:00:00, 2026-10-15 09:30:00, 2026-10-18 23:59:59 KST 마다 `getMatchWeekView` 와 `weeklyDeepSections` 를 두 번씩 부른다.
- 관측 결과: 여섯 결과의 `line`, `reading`, `dateCourse.text` 가 모두 같다. 연 구매 궁합의 `current.body` 여섯이 같다.

### TC-fortune-calendar-016 이번 주 상세는 열기 전 상태를 거치고 열어보기·환불 판정이 open-to-unlock 과 같다
verifies: AC-fortune-calendar-014; oracle: integration

- 전제: `PAIR_X` 궁합의 2026-10-12 주 결제 확인 직후 구매(열기 전). 기준 시각 2026-10-14 12:00:00 KST.
- 동작: 궁합 페이지(`ko`)를 렌더한다. `POST /api/fortune-calendar/open` 에 그 구매 키를 보낸다. 같은 요청을 한 번 더 보낸다. ADR-0002 환불 스크립트(`runRefund`)를 그 구매에, 그리고 새 저장소에 따로 둔 같은 주 열기 전 구매에 결제 확인 뒤 3일 시각을 문의 접수 시각으로 넣어 돈다(같은 기간 환불 안 된 행은 한 저장소에 하나뿐이다, 1절 구매 픽스처). 환불 처리 중 표시가 있는 열기 전 구매에도 열어보기를 보낸다.
- 관측 결과: 렌더의 이번 주 `01.deep_area` 에 `deep_title` → `toc_heading` → `toc`(`toc_item` 셋, `deepOutline('week-deep')` 와 같음) → `pre_open_notice` → `anyone_opens_notice` → `open_button` 이 이 순서로 있고 고지가 버튼 바로 앞 형제다. `pre_open_notice` 텍스트가 `열어보면 단순 변심으로는 환불할 수 없어요. 열어보기를 누르는 순간 이번 주 상세 제공이 시작돼요.` 이고 고지 텍스트가 UXDR-0006 2절 표의 이번 주 상세 열기 전 고지다. 금지 목록이 0건이다. 열어보기 첫 응답이 200 이고 `status: 'opened'` 와 본문을 담는다. 둘째 응답도 200 이고 저장소 열람 시각이 첫 값 그대로다. 연 구매의 환불이 사유 `열람함` 으로 거절되고 취소 대역 호출이 0회다. 열지 않은 구매는 1,000원 전액 취소 요청이 1회다. 환불 처리 중 구매의 열어보기는 409 이고 본문이 없다.

### TC-fortune-calendar-017 같은 주를 거의 같이 시작한 두 결제는 구매 행 하나와 주문 id 하나를 쓰고 두 번째 확인은 승인 없이 끝난다
verifies: AC-fortune-calendar-005, AC-fortune-calendar-014; oracle: integration

- 전제: `PAIR_X` 궁합의 2026-10-12 주에 구매가 없다. Q-fortune-calendar-55 `[S3]` 답(0006 에서 구매 표를 다시 만들어 `(product_id, target_id, period_key, viewer_result_id)` 유일 색인으로 바꿈)과 Q-fortune-calendar-39 `[S3]` 답(두 번째 청구는 구매자 문의를 기다려 환불하고 결제 확인 때 자동 취소하지 않음), ADR-0006 2절 결제 시작·같은 기간의 구매가 둘·고르기 규칙. 구매 저장소는 메모리 구현, `sqliteD1()`(0006 까지 적용) 위 `createD1PurchaseStore`, `createFilePurchaseStore(임시 디렉터리)` 세 가지로 같은 단언을 돈다. 호출을 세는 `PaymentRequester` 스텁, 기존 `confirmPayment` 가 부르는 결제 대행사 승인의 호출을 세는 대역(N절 4), 환불 취소 포트 대역.
- 동작:
  - (가) 세션 P 에서 고정 `Clock` 2026-10-14 10:00:00 KST 로 `startPeriodPurchase({ product: 'week-deep', subjectId: 'm-fc-x', locale: 'ko' }, …)` 를, 세션 O 에서 10:00:20 KST 로 같은 요청을 부른다. 새 저장소에서 같은 두 요청을 `Promise.all` 로 한 번 더 보낸다.
  - (나) (가) 첫 경우의 구매 id 로 `precheckPeriodPayment` → `confirmPeriodPayment({ purchaseId, paymentKey: 'pk-1' })` 를 10:01:00 KST 에 부르고, 같은 id 로 `precheckPeriodPayment` 와 `confirmPeriodPayment({ purchaseId, paymentKey: 'pk-2' })` 를 10:01:30 KST 에 다시 부른다. 새 저장소에서 (가)를 다시 만들어 기존 서버 액션 `confirmPayment` 를 그 구매 id 로 두 번 차례로 부르고(기준 시각과 `Clock` 은 10:01:00·10:01:30 KST, 폼 칸 `locale` 은 `ko`) 두 반환값을 기록한다.
  - (다) (나) 뒤 10:05:00 KST 에 세션 O 로 같은 결제 시작을 다시 부른다. 저장소의 `createPendingPeriodPurchase` 를 같은 상품·대상·기간으로 직접 부른다.
  - (라) 기준 시각 2026-10-14 12:00:00 KST 에 궁합 페이지(`ko`)를 렌더하고 열어보기를 보낸 뒤 다시 렌더한다. 기준 시각 2026-10-21 에 `listBoughtPastPeriods` 를 부르고 궁합 페이지를 렌더한다.
- 관측 결과:
  - (가) 두 결과 모두 `status: 'started'`, `periodKey: '2026-10-12'` 이고 `purchaseId` 가 같다. `requestSinglePayment` 가 두 번 불렸고 두 호출의 `orderId` 가 그 구매 id 로 같으며 `amount` 가 1000 이다. `listPeriodPurchases({ product: 'week-deep', subjectId: 'm-fc-x' })` 가 결제 확인 전 행 하나다. `Promise.all` 경우도 행이 하나이고 두 `purchaseId` 가 같다.
  - (나) 첫 precheck 가 `approvable`, 첫 확인이 `settled` 다. 둘째 precheck 와 둘째 확인이 `already_settled` 이고 행의 결제 키가 `pk-1`, `paid_at` 이 10:01:00 KST 그대로다. `confirmPayment` 두 호출 동안 결제 대행사 승인 대역 호출이 1회이고 둘째 호출은 승인을 부르지 않는다. 첫 `confirmPayment` 의 반환값은 `{}` 가 아니라 키가 `redirectTo` 하나인 객체이고 그 값이 `/ko/match/m-fc-x?paid=week:2026-10-12` 다(산 주가 지금 주라 `week` 인자가 없다). 같은 시각·같은 행으로 부른 `periodConfirmRedirect({ purchase, locale: 'ko', now })` 와 `periodReturnPath` 의 값과 같다. 그 값은 `/` 로 시작하고 `//`·스킴·호스트가 없으며 1절 본문 금지 목록 문자열과 픽스처 생년월일(숫자 꼴)이 없다. 둘째 `confirmPayment`(`already_settled`)의 반환값은 기존 결제 실패 길의 꼴이고 `redirectTo` 키가 없다(Q-fortune-calendar-58 `[S3]` 답, ADR-0006 2절 결제 확인 서버 액션의 복귀 주소). 확인하는 동안 환불 취소 포트 호출이 0회다(결제 확인 때 자동 취소 없음).
  - (다) `{ status: 'error', code: 'already_bought' }` 이고 `requestSinglePayment` 호출이 더 늘지 않으며 행이 하나 그대로다. 직접 부른 `createPendingPeriodPurchase` 가 `already_bought` 이고 그 행을 돌려준다.
  - (라) 첫 렌더에 이번 주 `01.deep_area` 가 하나이고 열기 전 표시다. 열어본 뒤 렌더에 본문이 한 벌만 있다. 2026-10-21 의 `listBoughtPastPeriods` 가 `['2026-10-12']` 하나이고 `past_week_item` 도 하나다. 그 구매의 환불 판정은 TC-fortune-calendar-016 과 같다(Q-fortune-calendar-39 답의 문의 환불이 따로 길을 두지 않는다).

### TC-fortune-calendar-018 상세 자리 컴포넌트가 세 상품에서 같은 상태 전환과 상품별 고지 Key 를 쓴다
verifies: AC-fortune-calendar-014, AC-fortune-calendar-021, AC-fortune-calendar-056; oracle: widget

- 전제: `week-deep`·`year-deep` 은 `pre_open` 뷰로 `<PeriodDeepArea view messages buyHref />`, `group-deep` 은 `<PreOpenBlock screen="07" product="group-deep" … request={{ …, viewerResultId: 'r-b' }} />` 을 `periodDeepMessagesKo(product, periodKey, true)` 로 렌더한다. `fetch` 를 바꿔 끼운다.
- 동작: `open_button` 을 누른다. 응답을 (가) 지연 뒤 200 본문, (나) 500, (다) reject 로 둔다. (가)에서 응답 전 같은 버튼을 세 번 더 누른다.
- 관측 결과: 화면 번호가 `deepScreenOf(product)`(01·03·07)이다. 고지 Key 가 week·year 는 `anyone_opens_notice`, group 은 `open_notice`(`openNoticeElement` 와 같음)이고 `open_button` 바로 앞 형제다. 고지 텍스트가 UXDR-0006 2절 표의 열기 전 고지와 같다. 누르는 순간 버튼이 `disabled`·`aria-busy="true"` 이고 그 자손에 `open_progress`(`role="status"`)가 있다. (가) `fetch` 가 한 번만 `/api/fortune-calendar/open` 에 `POST` 본문 `request` 그대로(group 은 `viewerResultId` 포함)로 불렸다. 성공 뒤 week·year 는 같은 `deep_area` 가 본문으로 바뀌고 첫 `section_title` 에 초점이 가며 `tabindex="-1"` 이다. group 은 `onOpened` 가 응답 본문으로 한 번 불린다. (나)·(다) `open_error`(`role="alert"`)가 버튼 뒤에 있고 버튼을 다시 누를 수 있으며 문구가 `<상품 이름>을/를 열지 못했어요. 열어보기를 다시 눌러 주세요.` 틀의 서버 오류판과 오프라인판으로 다르다. 자동 재전송이 없다. `periodOpenReducer` 가 `loading` 에서 `press` 를 받으면 상태를 바꾸지 않는다.

### TC-fortune-calendar-019 로또 번호 운영 배포 전에 대조 기록과 금지 표현 목록이 있다
verifies: AC-fortune-calendar-015; oracle: device_manual

- 전제: Source 배포 체크리스트(ADR-0008 2절)의 「로또 표시·광고 대조」 와 「이번 주 단계 운영 배포」 항목.
- 동작: 사람이 이번 주 단계 운영 배포 직전과 직후에 체크리스트를 연다. `LOTTO_BANNED_PHRASES_KO` 를 바꾼 커밋과 그 빌드의 TC-fortune-calendar-083 결과를 연다.
- 관측 결과: 대조한 공정위 로또 번호 추천 업체 제재 사례(사건 번호나 의결 번호), 표시광고법 조항, 사례별 문제 표현, 금지 표현 목록, 대조 날짜가 있다. 대조 날짜가 이번 주 단계 배포가 끝난 시각보다 앞선다. `LOTTO_BANNED_PHRASES_KO` 가 체크리스트 목록과 같고 TC-fortune-calendar-083 이 그 빌드에서 green 이다. 서명에 체크리스트 커밋 sha, 배포 커밋 sha, 대조 날짜와 배포 끝 시각을 적는다.

### TC-fortune-calendar-020 1월 1일 0시 KST 를 지나야 올해가 바뀐다
verifies: AC-fortune-calendar-016; oracle: integration

- 전제: 테스트는 `TZ` 를 정하지 않는다(TC-fortune-calendar-001 과 같다).
- 동작: `kstYear`·`periodKeyOf('year-deep', at)`·`nextNewYear` 를 `2026-12-31T14:59:59Z`, `2026-12-31T15:00:00Z` 에 부른다. 결과 `r-x` 의 `getResultYearView` 를 같은 두 시각으로 부른다.
- 관측 결과: `kstYear` 가 2026, 2027 이고 `periodKeyOf` 가 `'2026'`, `'2027'` 이며 `nextNewYear` 가 2027, 2028 이다. 뷰의 `year` 가 2026, 2027 이다.

### TC-fortune-calendar-021 결과 화면 올해 운세가 새해에 그해 값으로 바뀐다
verifies: AC-fortune-calendar-017; oracle: integration

- 전제: 결과 `r-x`. 1절 세운 줄.
- 동작: 결과 페이지(`ko`)를 기준 시각 2026-12-31 23:59:59 KST 와 2027-01-01 00:00:00 KST 에 렌더한다. `yearFortune(a, 2026)`·`yearFortune(a, 2027)`·`tenGod(0, yearPillar(y).stem)`·`personalYearNumber(a.birth, y)` 를 부른다.
- 관측 결과: `tenGod` 가 2026 `siksin`·2027 `sanggwan`, 개인년 수가 8·9 다. 두 렌더의 `03.year_title` 이 `2026년 올해 운세`·`2027년 올해 운세` 이고 `03.year_fortune` 이 `2026년은`·`2027년은` 으로 시작한다. 각 `year_fortune` 이 같은 해의 `yearFortune` 값과 같고 그 값이 1절 사전 자리(`YEAR_FORTUNE_LINES.siksin[7]`, `.sanggwan[8]` 에 연도를 채운 것)의 문장이다. 두 문장이 다르다.

### TC-fortune-calendar-022 올해 상세 결제는 그 결과의 올해를 대상으로 한 1,000원 단건이다
verifies: AC-fortune-calendar-018; oracle: integration

- 전제: 고정 `Clock` 2027-03-01 12:00:00 KST, 결과 `r-x`, 전역 `fetch` 감시.
- 동작: `startPeriodPurchase({ product: 'year-deep', subjectId: 'r-x', locale: 'ko' }, null, deps)` 를 부른다.
- 관측 결과: `started`, `periodKey: '2027'` 이다. `requestSinglePayment` 가 1회, `amount` 1000 이다. 결제 확인 전 행 하나의 `product` 가 `year-deep`, `subjectId` 가 `r-x`, `periodKey` 가 `2027` 이다. 전역 `fetch` 호출이 0회다.

### TC-fortune-calendar-023 2027년에 산 올해 상세는 2028년에도 같은 문자열로 보이고 2028년 판은 열지 않는다
verifies: AC-fortune-calendar-019; oracle: integration

- 전제: 결과 `r-x` 의 `periodKey` `2027` 연 구매.
- 동작: 기준 시각 2027-12-31 23:59:59 KST 에 결과 페이지(`ko`)를 렌더해 올해 `03.deep_area` 의 `section_title`·`section_body` 문자열을 기록한다. 2028-01-01 00:00:00 KST 로 옮겨 인자 없이, 다시 `?year=2027` 로 렌더한다.
- 관측 결과: 기록 시점의 `deep_title` 이 `2027년 올해 상세` 이고 `section_title` 이 `YEAR_DEEP_SECTION_TITLES` 차례다. 2028 인자 없는 렌더의 올해 `deep_area` 는 `deep_title` `2028년 올해 상세` 의 사지 않은 표시이고 `buy_button` 이 있으며 `yearDeepSections(a, 2028)` 의 본문 조각이 0건이다. `03.past_years` 에 `past_year_item` 하나가 `?year=2027` 로 간다. `?year=2027` 렌더의 `deep_title` `2027년 올해 상세` 자리 문자열이 기록과 같다. `getDeepSnapshot` 이 그 구매에 null 이 아니다.

### TC-fortune-calendar-024 luck-deep 은 해가 바뀌어도 열리고 올해 상세를 열지 않는다
verifies: AC-fortune-calendar-020; oracle: integration

- 전제: 결과 `r-x` 에 luck-deep 연 구매(ADR-0001 픽스처)만 있다. 단계를 연다.
- 동작: 결과 페이지(`ko`)를 기준 시각 2026-10-14 12:00:00 KST 와 2027-06-01 12:00:00 KST 에 렌더한다. 2027-06-01 에 `getResultYearView('r-x', now)` 를 부른다.
- 관측 결과: 두 렌더 모두 `ux.open_to_unlock.01.section_body` 가 픽스처 섹션 수만큼 있고 텍스트 목록이 서로 같다. 2027 렌더에 `03.year_area` 가 있고 `year_title` 이 `2027년 올해 운세` 다(대조군: 새 자리가 실제로 그려진다). 2027 렌더의 올해 `deep_area` 가 `buy_button` 이 있는 사지 않은 표시이고 `yearDeepSections(a, 2027)` 의 본문 조각이 0건이다. 뷰의 `current.kind` 가 `not_bought` 다.

### TC-fortune-calendar-025 단계를 닫은 궁합·결과 페이지는 기준 시각과 상관없이 이 에픽 전 렌더와 같다
verifies: AC-fortune-calendar-020, AC-fortune-calendar-049; oracle: golden; baseline: green

- 전제: 궁합 `m-fc-x` 에 match-deep 연 구매, 결과 `r-x` 에 luck-deep 연 구매(ADR-0001 픽스처). `process.env.FORTUNE_CALENDAR_PHASES` 를 비운다. 골든 파일은 작성 task 가 이 에픽 전 epic root 에서 2026-10-14 12:00:00 KST 로 렌더해 남긴다.
- 동작: `vi.setSystemTime` 으로 2026-10-14 12:00:00, 2026-12-31 23:59:59, 2027-01-01 00:00:00, 2027-06-01 12:00:00 KST 마다 궁합 페이지와 결과 페이지(`ko`)를 세션 O 에서 렌더한다.
- 관측 결과: 시각 넷의 궁합 HTML 이 서로 같고 골든과 같다. 결과 HTML 도 같다. 6축 점수, match-deep 본문, luck-deep 본문, 기존 올해 문장이 기준 시각에 따라 바뀌지 않는다는 뜻이다. 이 에픽 전 코드에서 바로 green 이다.

### TC-fortune-calendar-026 올해 상세는 열기 전 상태를 거치고 열어보기·환불 판정이 open-to-unlock 과 같다
verifies: AC-fortune-calendar-021; oracle: integration

- 전제: 결과 `r-x` 의 `2026` 결제 확인 직후 구매. 기준 시각 2026-10-14 12:00:00 KST.
- 동작: TC-fortune-calendar-016 의 동작을 `year-deep`·결과 페이지로 한다.
- 관측 결과: TC-fortune-calendar-016 의 관측을 03 화면 Key, `deepOutline('year-deep')`(= `YEAR_DEEP_SECTION_TITLES`), 상품 이름 `올해 상세`, UXDR-0006 2절 표의 올해 상세 고지로 같게 확인한다. 열기 전 렌더에 `section_body` 가 없고 `yearDeepSections(a, 2026)` 조각이 0건이다.
````

````text
### TC-fortune-calendar-027 결과 소유 브라우저만 그룹을 만들고 그룹 주소와 초대 링크를 받는다
verifies: AC-fortune-calendar-022; oracle: integration

- 전제: 결과 `r-a`. 빈 메모리 그룹 저장소. 기준 시각 2027-02-01 10:00:00 KST.
- 동작: `POST /api/groups` 에 본문 `{ resultId: 'r-a', requestId: 'q1', locale: 'ko' }` 를 (가) `ownershipCookieHeader(['r-a'])` 헤더로, (나) 헤더 없이, (다) `ownershipCookieHeader(['r-b'])` 헤더로 보낸다. 결과 페이지 `r-a`(`ko`)를 (가)·(나) 브라우저에서 렌더한다.
- 관측 결과: (가) 200, `status: 'created'`, `groupPath` 가 `/ko/group/<id>`, `invitePath` 가 `/ko/group/<id>/join` 이고 `findGroup(id).creatorResultId` 가 `r-a`, `listMembers` 가 `r-a` 하나(`memberNo` 1)다. (나)·(다) 403 이고 그룹 행이 늘지 않는다. 결과 페이지는 (가) 브라우저에만 `05.group_area` 와 `05.create_button` 이 있고 (나) 브라우저에는 `05.group_area` 가 없다.

### TC-fortune-calendar-028 그룹 만들기 자리가 성공하면 같은 자리에 그룹 주소와 초대 링크를 보인다
verifies: AC-fortune-calendar-022; oracle: widget

- 전제: `<GroupArea resultId="r-a" locale="ko" links={[]} messages={GROUP_AREA_MESSAGES_KO} />`. `fetch` 가 TC-fortune-calendar-027 (가) 응답을 낸다.
- 동작: `create_button` 을 누른다.
- 관측 결과: `fetch` 가 `/api/groups` 에 `POST` 한 번, 본문 `{ resultId, requestId, locale }` 로 불렸다. 같은 `05.group_area` 안에 `created_notice`(`role="status"`), `group_link_label`, `group_link`(`href` 가 `groupPath`), `invite_link_label`, `invite_link`(`href` 가 `invitePath`)가 있다. `links` 가 비어 `group_links` 가 없다.

### TC-fortune-calendar-029 초대 링크에서 넣은 한 사람 분 생년월일이 새 결과로 저장되고 멤버가 된다
verifies: AC-fortune-calendar-023; oracle: integration

- 전제: 멤버가 A 하나인 그룹 G. `ResultCreator` 대역.
- 동작: 들어오기 페이지 `/ko/group/G/join` 을 쿠키 없는 브라우저에서 렌더한다. `POST /api/groups/G/join` 에 `fixtureJoinForm({ requestId: 'j1', locale: 'ko', birth: { year: 1988, month: 11, day: 2 } })` 를 보낸다. 받은 쿠키로 그룹 페이지를 렌더한다. A 의 쿠키로 들어오기 페이지를 요청한다.
- 관측 결과: 들어오기 HTML 에 `06.join_area`·`06.join_form` 이 하나씩 있고 `join_form` 안 `birth_input` 이 하나다(한 사람 분). 멤버 정보가 없다. 들어오기 응답이 200, `status: 'joined'` 이고 `Set-Cookie` 헤더가 대역이 낸 새 결과의 쿠키다. 응답 JSON 에 `setCookie` 칸이 없다(ADR-0007 N절). `ResultCreator.create` 가 1회, `remove` 가 0회다. `countMembers(G)` 가 2이고 새 멤버 `memberNo` 가 2, `resultId` 가 새 결과 id 다. 그 쿠키의 그룹 페이지에 `07.group_page` 가 있다. A 의 브라우저는 그룹 주소로 307 이동이고 들어오기 폼을 받지 않는다.

### TC-fortune-calendar-030 열한 번째 사람은 들어오지 못하고 동시 들어오기도 열 명을 넘지 않는다
verifies: AC-fortune-calendar-024; oracle: integration

- 전제: 멤버 10명(만든 사람 포함) 그룹, 9명 그룹. 그룹 저장소는 메모리 구현, `sqliteD1()` 위 `createD1GroupStore`, `createFileGroupStore(임시 디렉터리)` 세 가지로 같은 단언을 돈다.
- 동작: 10명 그룹에 들어오기를 보낸다. 9명 그룹에 하나를 보낸다. 새 9명 그룹에 서로 다른 `requestId` 의 들어오기 둘을 `Promise.all` 로 보낸다. 이 동시 경우의 `ResultCreator` 대역은 `create` 가 두 번 불릴 때까지 첫 호출의 응답을 붙잡아 두 요청이 모두 ADR-0007 2절 들어오기 2(멤버 수 확인)를 지나 4(`addMember`)에서 열 번째 자리를 다투게 한다. 가득 찬 응답을 받은 `JoinForm` 도 렌더한다.
- 관측 결과: 10명 그룹 응답이 409, `status: 'full'` 이고 `Set-Cookie` 헤더가 없으며 `countMembers` 가 10 그대로이고 `ResultCreator.create`·`remove` 가 그 요청으로 0회 불렸다. 9명 그룹은 200 이고 10 이 된다. 동시 둘은 하나가 `joined`, 하나가 `full` 이고 멤버가 10, `memberNo` 가 겹치지 않는다. 이 경우 `ResultCreator.create` 가 2회, `remove` 가 1회이고 지운 결과 id 가 `full` 을 받은 요청에서 만든 결과이며 `full` 응답에 `Set-Cookie` 헤더가 없다. `JoinForm` 은 폼 자리에 `06.full_notice` 만 있고 문구가 `이 그룹은 10명이 모두 들어와 더 들어갈 수 없어요.` 이며 다시 시도 버튼이 없다. `GROUP_MAX_MEMBERS` 가 10 이다.

### TC-fortune-calendar-031 멤버마다 자기 기준 궁합을 나머지 멤버 수만큼 본다
verifies: AC-fortune-calendar-025; oracle: integration

- 전제: 멤버 A·B·C·D 그룹 G. 기준 시각 2027-03-02 12:00:00 KST.
- 동작: `getGroupView` 와 그룹 페이지(`ko`)를 B 의 쿠키로, C 의 쿠키로 부른다.
- 관측 결과: B 의 뷰가 `kind: 'member'`, `selfMemberNo` 2, `peers.memberNo` 가 [1, 3, 4] 다. HTML 의 `07.member_card` 가 셋이고 `member_label` 이 `동료 1`·`동료 3`·`동료 4`, `self_label` 이 `나: 동료 2` 다. 카드의 `overall_score` 가 `종합 78점`·`종합 71점`·`종합 82점` 이다. C 의 뷰는 `peers` [1, 2, 4] 이고 동료 1 카드가 `종합 74점` 이다. 어느 응답에도 보는 사람 자신의 카드가 없다.

### TC-fortune-calendar-032 그룹 궁합은 연애 6축이 아닌 일하는 방식 축 점수다
verifies: AC-fortune-calendar-026; oracle: integration

- 전제: 1절 그룹 픽스처의 B(보는 사람)와 A(동료) `SubAxisValues`(소축 원값 -2~+2). Q-fortune-calendar-59 답, ADR-0007 2절 소축 값 옮기기.
- 동작: 네 사람의 `SubAxisValues` 로 `WORK_AXES` 마다 `workAxisValue` 를 부른다. `workAxisScores(B, A)`·`overallWorkScore` 를 부른다. `subAxisPercent('s', raw)` 를 raw −2, 0, 2, 0.5, −1.25 와 −2.01, 2.01, `NaN`, `Infinity` 로 부른다. 소축 셋의 원값이 0.016·0.016·0.056(옮긴 값 50.4·50.4·51.4)인 시험용 `WorkAxisDef` 로 `workAxisValue` 를 부른다. 묶인 소축 하나를 뺀 값, 묶인 소축 하나의 원값을 2.5 로 바꾼 값으로도 부른다. `workAxisScores(A, B)` 를 부른다.
- 관측 결과: 네 사람의 축 값이 1절 표 괄호 안 값(A 80·35·60·50, B 55·90·60·41, C 20·50·75·66, D 45·45·45·45)과 같다. 축 id 가 `pace`·`structure`·`communication`·`decision` 차례이고 label 이 `일의 속도`·`계획과 즉흥`·`말하는 방식`·`정하는 방식` 이다. 어느 label 도 `ROMANCE_AXIS_LABELS_KO` 에 없다(그 목록 길이가 6 이다). 점수가 75·45·100·91, 종합이 78 이다. `subAxisPercent` 가 0·50·100·62.5·18.75 이고(반올림 없음), 범위 밖·유한하지 않은 네 값은 `SubAxisRangeError` 이며 `subAxis` 가 `'s'`, `value` 가 넣은 값이다(자르지 않는다). `SUB_AXIS_RAW_MIN` 이 −2, `SUB_AXIS_RAW_MAX` 가 2 다. 시험용 축의 `workAxisValue` 가 51 이다(평균 50.73 에 한 번만 반올림. 소축마다 먼저 반올림하면 50 이 된다). 소축을 뺀 경우 `MissingSubAxisError` 가 나고 `subAxis` 가 뺀 id 다. 원값 2.5 인 경우 `SubAxisRangeError` 가 나고 `subAxis` 가 그 id 다. `WORK_AXES` 의 `subAxes` 사이에 겹치는 id 가 없다. `workAxisScores(A, B)` 의 점수도 같다(대칭).

### TC-fortune-calendar-033 그룹 상세는 산 멤버 기준만 열린다
verifies: AC-fortune-calendar-027; oracle: integration

- 전제: 멤버 A·B·C 그룹 G. B 의 연 그룹 상세 구매. 기준 시각 2027-03-02 12:00:00 KST.
- 동작: 그룹 페이지(`ko`)를 B 의 쿠키와 C 의 쿠키로 렌더한다. C 의 쿠키로 `POST /api/fortune-calendar/open` 에 `{ product: 'group-deep', subjectId: G, periodKey: '2027', viewerResultId: 'r-c' }` 를, 또 `viewerResultId: 'r-b'` 로 보낸다.
- 관측 결과: B 의 HTML 에 07 `deep_area` 안 `deep_member` 둘(동료 1·3)과 B 기준 금지 목록 문자열이 있다. C 의 HTML 의 `deep_area` 는 `buy_button` 이 있는 사지 않은 표시이고 B 기준 금지 목록과 C 기준 금지 목록이 0건이다. C 의 첫 열어보기는 404(C 기준 구매 없음), 둘째는 403(`r-b` 가 C 의 소유 쿠키에 없음)이고 본문이 없으며 B 구매의 열람 시각이 그대로다. `getGroupView` 의 C 뷰 어느 칸에도 B 의 구매 id·본문이 없다.

### TC-fortune-calendar-034 나간 멤버의 궁합은 남은 모두의 화면과 산 상세에서 사라진다
verifies: AC-fortune-calendar-028; oracle: integration

- 전제: 멤버 A(만든 사람)·B·C·D 그룹 G. B 의 연 그룹 상세 구매. 기준 시각 2027-03-02 12:00:00 KST.
- 동작: C 의 쿠키로 `POST /api/groups/G/leave` 를 보낸다. A·B·D 의 쿠키로 그룹 페이지를 렌더한다. C 의 쿠키로도 렌더한다. 멤버가 아닌 브라우저(쿠키 없음)로 나가기를 보낸다.
- 관측 결과: 응답 200 `{ status: 'left', groupDeleted: false }`, `countMembers` 3 이고 C 의 결과는 그대로다(`PersonSource.person('r-c')` 가 null 이 아님). A·B·D 의 HTML 에 `동료 3` 카드와 B 기준 C 금지 목록이 0건이고, B 의 연 상세 `deep_member` 가 동료 1·4 둘이다. C 의 브라우저는 `06.join_area` 를 본다. C 는 B 의 구매를 산 사람이 아니라 남은 판이 생기지 않는다(`listKeptPanels('r-c')` 가 비었다). 멤버가 아닌 브라우저의 나가기는 403 이다.

### TC-fortune-calendar-035 만든 사람이 지운 그룹은 누구에게나 그룹 없음만 보이고 행이 남지 않는다
verifies: AC-fortune-calendar-029; oracle: integration

- 전제: 멤버 A(만든 사람)·B·C 그룹 G. 그룹 저장소는 메모리와 `sqliteD1()` 두 가지다.
- 동작: B 의 쿠키로 그룹 페이지를 렌더하고 `POST /api/groups/G/delete` 를 보낸다. A 의 쿠키로 지우기를 보낸다. A·B·C 쿠키와 쿠키 없는 브라우저로 그룹 주소와 초대 링크를 렌더한다.
- 관측 결과: B 의 HTML 에 `07.delete_button` 이 없고 뷰의 `isCreatorMember` 가 거짓이며 B 의 지우기는 403, 행이 그대로다. A 의 지우기는 200 `deleted` 다. 여덟 응답 모두 `no_group_notice`(07 또는 06)가 있고 문구가 `이 그룹은 없어요. 지워졌거나 주소가 맞지 않아요.` 이며 `member_card`·`overall_score`·`self_label`·`join_form` 과 `동료 ` 텍스트가 없다. `findGroup(G)` 가 null 이고 `listMembers(G)` 가 비었다. `sqliteD1()` 에서 `work_groups`·`work_group_members` 에 G 행이 0개다.

### TC-fortune-calendar-036 결과를 지운 멤버는 그룹에서 빠지고 만든 사람이면 그룹이 남는다
verifies: AC-fortune-calendar-030; oracle: integration

- 전제: 멤버 A(만든 사람)·B·C 그룹 G.
- 동작: C 의 결과를 지운다(결과를 지운 뒤 `onResultDeleted('r-c')` 를 부르고 `PersonSource` 는 그 뒤 `r-c` 에 null 을 낸다, N절 4). A·B 의 쿠키로 그룹 페이지를 렌더한다. 이어서 A 의 결과를 같은 방법으로 지우고 B 의 쿠키로 렌더하고 B 의 쿠키로 지우기를 보낸다. 따로, `onResultDeleted` 를 부르지 않고 `PersonSource` 만 null 로 바꾼 경우도 렌더한다.
- 관측 결과: C 를 지운 뒤 `countMembers` 2, A·B 의 HTML 에 `동료 3` 카드가 없다. A 를 지운 뒤 `countMembers` 1, `findGroup(G)` 가 있고 B 의 HTML 에 `delete_button` 이 없으며 `solo_notice` 가 있다. B 의 지우기는 403 이다. `onResultDeleted` 를 부르지 않은 경우도 응답에 지운 사람의 카드가 없다(ADR-0007 2절 볼 때 거르기).

### TC-fortune-calendar-037 혼자인 그룹은 궁합 목록 대신 초대 안내를 보인다
verifies: AC-fortune-calendar-031; oracle: integration

- 전제: 만든 사람 A 만 있는 그룹 G.
- 동작: A 의 쿠키로 그룹 페이지를 렌더한다. 한 사람이 들어온 뒤 다시 렌더한다.
- 관측 결과: 첫 HTML 에 `07.solo_notice`(`지금 그룹에 동료가 없어요. 아래 초대 링크를 보내 동료를 초대해 보세요.`)와 그 바로 아래 `invite_link_label`·`invite_link`(`href` 가 `invitePath('ko', G)`)가 있고 `invite_link` 가 페이지에 하나뿐이며 `member_card` 가 없다. 둘째 HTML 에 `member_card` 가 하나이고 `solo_notice` 가 없다.

### TC-fortune-calendar-038 저장에 실패한 만들기·들어오기·나가기·지우기는 상태를 바꾸지 않고 다시 보내면 된다
verifies: AC-fortune-calendar-032; oracle: integration

- 전제: 메모리 그룹 저장소. 동작마다 `failNext` 로 그 메서드(`createGroup`·`addMember`·`leaveGroup`·`deleteGroup`)에 오류를 한 번 건다. 나가기·지우기 경우에는 B 의 연 그룹 상세 구매를 둔다.
- 동작: 동작마다 route handler 로 한 번 보내고, 오류를 걷고 같은 본문(같은 `requestId`)으로 다시 보낸다. 나가기는 B 의 쿠키, 지우기는 A 의 쿠키다.
- 관측 결과: 첫 응답이 500 이고 `status: 'error'`, `code: 'store_failed'` 다. 만들기는 만든 사람이 `r-a` 인 그룹 0개다. 들어오기는 멤버 수 그대로이고 `ResultCreator.remove` 가 그 요청의 결과로 1회 불렸으며 응답에 `Set-Cookie` 가 없다. 나가기·지우기는 그룹·멤버 행과 `listKeptPanels('r-b')` 가 요청 전과 같다. 다시 보낸 응답은 200 이고 각각 그룹 하나, 멤버 하나 추가, 멤버 하나 제거, 그룹 없음이 된다.

### TC-fortune-calendar-039 실패와 오프라인에서 오류 문구와 누를 수 있는 버튼이 남고 넣은 값이 지워지지 않는다
verifies: AC-fortune-calendar-032; oracle: widget

- 전제: `GroupArea`·`JoinForm`·`GroupActions`(`isCreatorMember` 참, `isLastMember` 거짓). `fetch` 를 500 응답과 reject 로 바꿔 낀다. 나가기·지우기는 확인 창에서 확인을 누른 뒤를 본다.
- 동작: 동작마다 버튼을 누른다. 들어오기는 생년월일을 넣은 뒤 누른다. 실패 뒤 `fetch` 를 성공으로 바꾸고 같은 버튼을 다시 누른다.
- 관측 결과: 500 이면 누른 버튼 뒤에 오류 Key(`05.create_error`·`06.join_error`·`07.action_error`)가 `role="alert"` 로 있고 문구가 UXDR-0007 2절 `<동작>하지 못했어요. <버튼 이름>을/를 다시 눌러 주세요.` 틀이다. reject 면 같은 자리에 오프라인 문구다. 버튼이 `disabled` 가 아니다. `birth_input` 값이 넣은 값 그대로다. 실패 뒤 자동 요청이 0회다. 다시 누른 요청의 `requestId` 가 첫 요청과 같다(만들기·들어오기).

### TC-fortune-calendar-040 처리 중 표시가 보이고 같은 화면에서 요청이 한 번만 나간다
verifies: AC-fortune-calendar-033; oracle: widget

- 전제: TC-fortune-calendar-039 의 세 컴포넌트. `fetch` 는 테스트가 풀어 줄 때까지 응답하지 않는다.
- 동작: 동작마다 버튼을 누르고(나가기·지우기는 확인까지) 응답 전에 같은 자리를 세 번 더 누른다. 그 뒤 응답을 풀어 준다.
- 관측 결과: 응답 전 버튼이 `disabled`·`aria-busy="true"` 이고 자손에 진행 Key(`05.create_progress`·`06.join_progress`·`07.action_progress`)가 `role="status"` 로 있으며 문구가 `만드는 중…`·`들어가는 중…`·`나가는 중…`·`지우는 중…` 이다. 들어오기 동안 입력 칸이 `readOnly` 다. 그룹 화면에서 하나를 처리하는 동안 `leave_button`·`delete_button` 이 둘 다 `disabled` 다. 동작마다 `fetch` 호출이 1회다. `groupActionReducer` 가 `loading` 에서 `press` 를 받으면 같은 상태를 낸다.

### TC-fortune-calendar-041 같은 요청 id 로 다시 온 만들기·들어오기는 그룹·멤버를 하나 더 만들지 않고 서버가 받은 요청은 한 번이다
verifies: AC-fortune-calendar-033; oracle: integration

- 전제: 결과 `r-a` 와 빈 저장소, 멤버 하나인 그룹 G. route handler 넷을 감싸 받은 요청 수를 센다.
- 동작: `POST /api/groups` 에 같은 `requestId` 로 둘을 차례로, 또 `Promise.all` 로 둘을 보낸다. 들어오기도 같은 `requestId` 로 둘을 보낸다. TC-fortune-calendar-040 의 화면 흐름을 `fetch` 가 이 route handler 를 부르도록 이어 한 번 더 돈다.
- 관측 결과: 만들기는 그룹 행이 하나뿐이고 두 응답의 `groupId` 가 같다. 들어오기는 멤버가 하나만 늘고 두 응답의 `resultId` 가 같으며 둘째 응답에도 `Set-Cookie` 가 있다. 둘째 요청은 `ResultCreator.create` 를 다시 부르지 않는다. 화면 흐름에서 서버가 받은 요청 수가 만들기·들어오기·나가기·지우기마다 1이고 그룹 행·멤버 행 변화도 한 번이다.

### TC-fortune-calendar-042 그룹 궁합 운영 배포 전에 개인정보처리방침 대조 기록이 있다
verifies: AC-fortune-calendar-034; oracle: device_manual

- 전제: 배포 체크리스트의 「개인정보처리방침 대조」 와 「그룹 단계 운영 배포」 항목.
- 동작: 사람이 그룹 단계 운영 배포 직전과 직후에 체크리스트를 열고, 미충족 판정이 있으면 운영 개인정보처리방침 페이지를 브라우저로 연다.
- 관측 결과: 대조한 방침 조항, 흐름별 판정(생년월일 본인 입력, 보관, 나가기 삭제와 나간 멤버의 남은 판, 결과 지우기, 그룹 지우기 삭제와 남은 판, 멤버 아닌 브라우저의 노출 범위), 대조 날짜가 있고 대조 날짜가 그룹 단계 배포보다 앞선다. 미충족이 있으면 운영 방침 페이지에 그 흐름을 담은 문장이 있고 그 문장의 운영 배포 시각이 그룹 단계 배포 시각보다 늦지 않다. 서명에 체크리스트 커밋 sha, 방침 페이지 URL 과 배포 시각들을 적는다.

### TC-fortune-calendar-043 그룹·초대 주소와 페이지에 생년월일이 없고 검색 비노출이다
verifies: AC-fortune-calendar-035; oracle: integration

- 전제: 생년월일 1990-05-17 인 A 가 그룹을 만들고 `fixtureJoinForm` 에 생년월일 1988-11-02 를 넣은 B 가 들어온다(기존 초대 입력에 출생 시각 칸이 있으면 09:30 을 넣는다).
- 동작: 만들기 응답의 `groupPath`·`invitePath`, `newGroupId()` 1000개, 그룹 페이지·들어오기 페이지 모듈의 `generateMetadata()` 와 두 페이지의 렌더 HTML 을 얻는다.
- 관측 결과: 두 주소와 HTML 안 모든 `href` 에 `19900517`·`1990-05-17`·`900517`·`19881102`·`1988-11-02`·`881102`·`0930`·`09:30` 이 없다. `newGroupId()` 가 모두 `/^[a-z0-9]{10}$/` 에 맞고 `i`·`l`·`o`·`0`·`1` 을 담지 않는다. 두 페이지 모듈의 `generateMetadata()` 반환값이 `robots: { index: false, follow: false }` 를 담는다(ADR-0007 6절). 이 반환값이 검색 비노출 표시의 관측 자리다. 페이지 기본 export 를 `react-dom/server` 로 렌더한 HTML 에는 프레임워크가 head 에 넣는 meta 가 들지 않으므로 그 HTML 의 robots meta 는 단언하지 않는다.

### TC-fortune-calendar-044 같은 주에 여러 번 열어도 주소·주마다 열람 기록이 한 행이다
verifies: AC-fortune-calendar-036; oracle: integration

- 전제: 메모리 열람 기록 저장소. 궁합 `m-fc-x`, 결과 `r-x`, 멤버 A·B 그룹 G. 요청 헤더는 일반 브라우저 User-Agent.
- 동작: 세 페이지를 각각 기준 시각 2026-10-13, 2026-10-15, 2026-10-18 정오 KST 에 한 번씩, 2026-10-19 정오 KST 에 한 번 렌더한다. 그룹은 A 의 쿠키와 쿠키 없는 브라우저(들어오기 화면)로 번갈아 연다. 영어 로캘(`en`) 궁합 페이지를 2026-10-16 에 한 번 연다. 들어오기 주소, 그룹 opengraph 이미지, 그룹 route handler 를 부른다. 지운 그룹 G3 의 주소를 렌더한다.
- 관측 결과: `rows()` 가 종류마다 `(kind, targetId, week)` 가 `2026-10-12` 한 행·`2026-10-19` 한 행, 모두 여섯 행이다. 2026-10-12 행의 `firstViewedAt` 이 2026-10-13 렌더 시각이다. 들어오기 주소, opengraph 이미지, route handler, 지운 그룹 주소는 행을 만들지 않는다. 영어 로캘 렌더도 같은 궁합 주 행에 들어가 행이 늘지 않는다.

### TC-fortune-calendar-045 링크 미리보기 봇·prefetch 요청과 기록 실패는 페이지를 막지 않고 행을 늘리지 않는다
verifies: AC-fortune-calendar-036; oracle: integration

- 전제: 메모리 열람 기록 저장소(빈 상태).
- 동작: 궁합 페이지를 User-Agent `facebookexternalhit/1.1`, `kakaotalk-scrap/1.0`, `Slackbot-LinkExpanding 1.0` 으로, 헤더 `Next-Router-Prefetch: 1`·`Sec-Purpose: prefetch` 로 각각 렌더한다. 저장소에 `failNext` 를 건 뒤 일반 요청으로 렌더한다. `recordWeeklyView`·`isLinkPreviewBot`·`isPrefetchRequest` 를 같은 입력으로 직접 부른다.
- 관측 결과: 봇·prefetch 렌더 뒤 행이 0개이고 `recordWeeklyView` 가 `skipped_bot`·`skipped_prefetch` 를 낸다. 실패 렌더도 HTML 이 정상이고 `failed` 를 내며 throw 하지 않는다. 그 뒤 일반 요청은 `recorded`, 같은 주 다음 요청은 `already` 다. 일반 User-Agent 는 `isLinkPreviewBot` 이 거짓이다.

### TC-fortune-calendar-046 주간 재열람 집계가 정의대로 센다
verifies: AC-fortune-calendar-037; oracle: integration

- 전제: AC-fortune-calendar-037 의 픽스처 행(궁합 12, 결과 5, 그룹 2 주소).
- 동작: `computeWeeklyRevisit(rows, '2026-10-19')` 를 부른다. `formatWeeklyRevisit` 와 `toReportRows` 를 부른다. `computeWeeklyRevisit(rows, '2026-10-20')` 을 부른다. 운영 스크립트 `weekly-revisit` 를 `--week 2026-10-19 --record` 로, `--week 2026-10-20` 으로 돈다(저장소 대체). 그룹 행만 뺀 픽스처로도 집계한다.
- 관측 결과: `previousWeek` 가 `2026-10-12`, `lines` 가 `match` 10·4·40, `result` 5·1·20, `group` 2·2·100 차례다. 그룹 행을 뺀 픽스처는 `group` 의 `ratePercent` 가 null 이다. 출력 첫 줄이 `실행 시각: ` 으로 시작하고 끝 줄이 같은 값을 담은 JSON 이다. `--record` 뒤 `revisit_reports` 에 `report` `weekly`·`target` `2026-10-19` 세 행이 생긴다. 월요일이 아닌 주는 throw 하고 스크립트 종료 코드 1 이다.

### TC-fortune-calendar-047 해 단위 재열람 집계가 정의대로 센다
verifies: AC-fortune-calendar-038; oracle: integration

- 전제: AC-fortune-calendar-038 의 픽스처. 2026년 결과 열 개 가운데 하나는 `2026-12-31T14:59:59Z`(2026 KST)에 만든 것이다. 2027-01-02 결과 둘 말고 `2026-12-31T15:00:00Z`(2027 KST)에 만든 결과 하나도 2027-01-11 주 기록과 함께 둔다.
- 동작: `computeYearlyRevisit(results, rows)` 와 `yearly-revisit --record` 를 부른다.
- 관측 결과: `cohortYear` 2026, `weeks` 가 `YEARLY_REVISIT_WEEKS` 넷, 분모 10·분자 3·`ratePercent` 30 이다. 2027-02-01 주에만 기록이 있는 결과와 2027 KST 에 만든 결과는 분자·분모에 들지 않는다. `revisit_reports` 에 `report` `yearly`·`target` `2027`·`kind` `result` 한 행이 생긴다.

### TC-fortune-calendar-048 궁합 화면에 다음 바뀌는 월요일 날짜가 든 안내가 보인다
verifies: AC-fortune-calendar-039; oracle: integration

- 전제: 궁합 `m-fc-x`.
- 동작: 궁합 페이지(`ko`)를 기준 시각 2026-10-14 12:00:00 KST 와 2026-10-19 00:00:00 KST 에 렌더한다. `nextChangeMonday` 를 같은 시각에 부른다.
- 관측 결과: `01.next_change_notice` 텍스트가 `이번 주 운세는 10월 19일 월요일에 바뀌어요.`·`이번 주 운세는 10월 26일 월요일에 바뀌어요.` 이고 `week_area` 안에서 `weekly_line` 뒤, `home_screen_notice` 앞이다. `week_range` 가 `10월 12일(월) ~ 10월 18일(일)`·`10월 19일(월) ~ 10월 25일(일)` 이다. 함수 값이 `2026-10-19`·`2026-10-26` 이다.

### TC-fortune-calendar-049 결과·궁합 화면에 홈 화면 추가·즐겨찾기 안내가 보인다
verifies: AC-fortune-calendar-040; oracle: integration

- 전제: 궁합 `m-fc-x`, 결과 `r-x`. 기준 시각 2026-10-14 12:00:00 KST.
- 동작: 두 페이지(`ko`)를 렌더한다.
- 관측 결과: 궁합 HTML 에 `01.home_screen_notice`, 결과 HTML 에 `03.home_screen_notice` 가 하나씩 있다. 두 텍스트가 같고 `WEEK_AREA_MESSAGES_KO.homeScreen`·`YEAR_AREA_MESSAGES_KO.homeScreen` 과 같으며 "홈 화면" 과 "즐겨찾기" 를 담는다. 안내 안에 `button`·`a` 가 없다(UXDR-0005 2절).

### TC-fortune-calendar-050 한국어가 아닌 궁합·결과 페이지는 단계를 열어도 이 에픽 전 렌더와 같다
verifies: AC-fortune-calendar-041; oracle: golden; baseline: green

- 전제: 궁합 `m-fc-x`(구매 없음), 결과 `r-x`(구매 없음). `process.env.FORTUNE_CALENDAR_PHASES` 를 `week,year,group` 으로 둔다. 로캘은 기존 로캘 목록에서 `ko` 를 뺀 전부다(N절 4). 골든 파일은 작성 task 가 이 에픽 전 epic root 에서 같은 로캘마다 렌더해 남긴다.
- 동작: `vi.setSystemTime` 으로 2026-10-14 12:00:00 KST 와 2027-01-01 00:00:00 KST 에 두 페이지를 로캘마다 세션 O 로 렌더한다.
- 관측 결과: 모든 HTML 이 같은 로캘 골든과 글자 그대로 같다. `ux.fortune_calendar.` 로 시작하는 `data-ux-key` 가 0개다. 결과 페이지의 올해 문장이 골든의 십신 고정 문장 그대로다. 이 에픽 전 코드에서 바로 green 이다.

### TC-fortune-calendar-051 한국어가 아닌 페이지는 산 상세·그룹 링크·남은 판·새 결제를 그리지 않고 한국어 페이지는 그린다
verifies: AC-fortune-calendar-041; oracle: integration

- 전제: 단계를 연다. 기준 시각 2026-10-15 12:00:00 KST. 골든과 같은 대상 `m-fc-x`·`r-x` 로 경우 넷을 두고 경우마다 저장소를 새로 seed 한다. (가) `m-fc-x` 에 2026-10-12 주 이번 주 상세 연 구매, (나) 같은 주 열기 전 구매, (다) `r-x` 에 2026 올해 상세 연 구매, (라) 같은 해 열기 전 구매. 네 경우 모두 그 한 행 밖에 구매가 없어 TC-fortune-calendar-050 골든을 남긴 상태(구매 없음)와 이 에픽 상품 행 하나만 다르다. 따로 (마) 결과 `r-b`: 지금 든 그룹 G1(멤버 B·D)이 있고 AC-fortune-calendar-057 의 상태(G 를 A 가 지워 B 의 2027 남은 판이 있음)이며 기준 시각 2027-03-02 다. 1절 금지 목록. TC-fortune-calendar-050 의 골든.
- 동작: (가)·(나)는 궁합 페이지를, (다)·(라)는 결과 페이지를 로캘마다(`ko` 밖 전부) 세션 P·세션 O 로 렌더한다. (마)는 `r-b` 결과 페이지를 B 의 쿠키로 로캘마다 렌더한다. 같은 것을 `ko` 로 렌더한다. `startPeriodPurchase` 를 세 상품마다 `ko` 밖 로캘로 부른다. `isKoreanLocale` 을 로캘마다 부른다.
- 관측 결과: 한국어가 아닌 렌더 전부(가~마, 두 세션)에 `01.week_area`·`01.deep_area`·`01.year_match_line`·`03.year_area`·`03.deep_area`·`05.group_area`·`09.kept_area` 와 `toc`·`open_button` 이 없고 이번 주 상세·올해 상세·B 남은 판 금지 목록이 0건이며 `getKeptDeepPanels`·`getResultGroupArea`·`loadPeriodDeepBody` 호출이 그 렌더 동안 0회다. 골든 비교는 (가)~(라)의 세션 O 렌더에만 한다. 그 렌더에서 `data-ux-key` 가 `ux.fortune_calendar.` 로 시작하는 요소를 뺀 HTML 이 같은 로캘 골든과 같다(기존 궁합 내용과 올해 문장이 이 에픽 전과 같다). 세션 P 렌더(소유 쿠키가 기존 화면을 바꿀 수 있다)와 (마)(다른 사람의 결과라 기존 결과 내용과 id 가 다르다)는 골든과 견주지 않는다. `ko` 렌더에는 연 구매가 본문, 열기 전 구매가 열기 전 표시이고 `r-b` 에 `05.group_link_item`(G1)과 `09.kept_area` 가 있다. `startPeriodPurchase` 는 `{ status: 'error', code: 'not_korean' }` 이고 결제 요청이 0회다. `isKoreanLocale` 은 `ko` 만 참이다.

### TC-fortune-calendar-052 2027년판 올해 운세·올해 상세의 운영 배포가 2027-01-01 00:00 KST 보다 앞선다
verifies: AC-fortune-calendar-044; oracle: device_manual

- 전제: 배포 체크리스트 「올해 단계 운영 배포」 항목과 운영 배포 기록.
- 동작: 사람이 올해 단계 배포 직후 운영 배포 기록에서 그 배포(`FORTUNE_CALENDAR_PHASES` 에 `year` 가 든 첫 배포)를 찾고, 운영 결과 페이지(`ko`)를 브라우저로 열어 `03.year_area` 가 있는지 본다.
- 관측 결과: 그 배포가 끝난 시각이 2027-01-01T00:00:00+09:00 보다 앞서고 체크리스트의 시각과 같다. 운영 결과 페이지에 올해 영역과 올해 상세 자리가 있다. 서명에 배포 커밋 sha, 배포 기록에서 읽은 끝 시각, 확인 시각을 적는다.

### TC-fortune-calendar-053 출시 뒤 매주 월요일 지난주 집계 결과가 남아 있다
verifies: AC-fortune-calendar-045; oracle: device_manual

- 전제: 이번 주 단계 운영 배포가 끝난 시각(체크리스트)에서 둘째 월요일 S.
- 동작: 사람이 운영자 터미널에서 `revisit-mondays --since <S>` 를 돌린다. 체크리스트 운영 항목의 주마다 줄을 연다.
- 관측 결과: 종료 코드 0, 빠진 월요일 수 0 이다. 운영 항목에 S 부터 확인한 날까지 월요일마다 한 줄이 있다. 서명에 S, 확인한 날, 스크립트 끝 JSON 줄, 운영 커밋 sha 를 적는다.

### TC-fortune-calendar-054 빠진 월요일 판정 도구가 월요일마다 지난주 weekly 행을 찾는다
verifies: AC-fortune-calendar-045; oracle: integration

- 전제: `RevisitReportRow` 픽스처. 2026-11-02(월) KST 에 `target` `2026-10-26` 인 weekly 행, 2026-11-09 에는 `target` `2026-11-09` 인 행(진행 중인 주라 틀림)만, 2026-11-16 행 없음, 2026-11-23 23:59 KST(= 14:59Z)에 `target` `2026-11-16` 인 행, 2026-11-30 에는 yearly 행만.
- 동작: `missingRevisitMondays(reports, '2026-11-02', '2026-11-30')` 를 부르고 `revisit-mondays --since 2026-11-02 --until 2026-11-30` 을 돈다.
- 관측 결과: `['2026-11-09', '2026-11-16', '2026-11-30']` 이다. 스크립트 종료 코드가 2 이고 끝 JSON 줄에 같은 목록과 수 3 이 있다. 빠진 날이 없는 픽스처는 종료 코드 0 이다.
````

````text
### TC-fortune-calendar-055 경계를 넘긴 결제는 결제를 시작한 주·해를 대상으로 기록되고 복귀가 산 기간 자리에 결제 확인 문구를 보인다
verifies: AC-fortune-calendar-047; oracle: integration

- 전제: 궁합 `m-fc-x`, 결과 `r-x`, 2026-12-01 에 만든 멤버 A·B 그룹 G. Q-fortune-calendar-38 `[S3]` 답(결제 화면에 경계 표시를 두지 않고 결제 복귀가 산 기간을 보인다)과 UXDR-0005 2절 결제 복귀.
- 동작: (가) `Clock` 2026-10-18 23:59:30 KST 로 `startPeriodPurchase(week-deep)` 를 부르고, `Clock` 2026-10-19 00:00:30 KST 로 그 구매 id 를 `confirmPeriodPayment` 에 넘긴다. 같은 시각으로 `periodReturnPath` 를 부른다. 기준 시각 2026-10-19 00:01:00 KST 에 궁합 페이지를 인자 없이, 다시 그 복귀 주소의 인자(`paid`·`week`)로 렌더한다. (나) 결과 `r-x` 에 `year-deep` 을 2026-12-31 23:59:30 KST 에 시작하고 2027-01-01 00:00:30 KST 에 확인한 뒤 복귀 주소와 그 인자의 결과 페이지를 같은 방법으로 본다. (다) B 의 쿠키로 그룹 G 의 `group-deep` 을 (나)와 같은 시각으로 하고 `periodReturnPath({ …, groupStillMember: isCurrentMember(G, 'r-b') })` 를 부른다. (라) 폼에 기간 값을 실어 보낸 `unlockReport` 요청을 같은 시각으로 한다. (마) 새 저장소에서 (가)~(다)의 시작을 다시 하고 확인을 `confirmPeriodPayment` 대신 기존 서버 액션 `confirmPayment` 로 같은 확인 시각에 한다(PC 팝업 결제처럼 결제 복귀 경로를 거치지 않는 길, Q-fortune-calendar-58 `[S3]` 답). 반환값의 `redirectTo` 인자로 페이지를 렌더한다.
- 관측 결과: (가) 행의 `periodKey` 가 `2026-10-12` 이고 확인 뒤에도 그대로다(`settled` 참). 복귀 주소가 `/ko/match/m-fc-x?paid=week:2026-10-12&week=2026-10-12` 다. 인자 없는 렌더의 이번 주 `deep_area` 는 `deep_title` `이번 주 상세` 의 사지 않은 표시이고 `buy_button` 이 있으며 2026-10-19 주 금지 목록이 0건이고 `paid_notice` 가 없다. 인자 렌더는 `deep_title` `10월 12일 주 상세` 자리가 열기 전 표시이고 그 `deep_title` 바로 다음 형제가 `01.paid_notice`(`role="status"`, `결제가 확인됐어요. 10월 12일(월)부터 시작하는 주의 이번 주 상세예요.`)이며 `paid_notice` 가 페이지에 하나다. (나) `periodKey` 가 `2026`, 복귀 주소가 `/ko/result/r-x?paid=year:2026&year=2026` 이고 `deep_title` `2026년 올해 상세` 자리에 `03.paid_notice`(`결제가 확인됐어요. 2026년 올해 상세예요.`)가 있다. (다) `periodKey` 가 `2026`, `viewerResultId` 가 `r-b` 이고 복귀 주소가 `/ko/group/G?paid=group:2026&year=2026` 이다. (라) 저장된 기간 키가 서버 시각의 기간이다. (마) 세 반환값이 모두 키가 `redirectTo` 하나인 객체이고 값이 차례로 (가)·(나)·(다)의 복귀 주소와 글자 그대로 같으며 같은 행으로 부른 `periodConfirmRedirect` 값과도 같다. 그 인자로 렌더한 페이지가 (가)·(나)의 인자 렌더와 같은 자리에 같은 `paid_notice` 를 하나 보인다. 따로 `paid=week:2026-10-05`(사지 않은 주)나 깨진 표지를 주면 `parsePaidMarker` 가 null 이거나 그 자리가 `not_bought` 라 `paid_notice` 가 없다.

### TC-fortune-calendar-056 결과 화면에 다음 1월 1일 날짜가 든 올해 운세 안내가 보이고 다음 주 안내는 없다
verifies: AC-fortune-calendar-048; oracle: integration

- 전제: 결과 `r-x`.
- 동작: 결과 페이지(`ko`)를 기준 시각 2026-10-14 12:00:00 KST 와 2027-01-01 00:00:00 KST 에 렌더한다.
- 관측 결과: `03.next_change_notice` 텍스트가 `올해 운세는 2027년 1월 1일에 바뀌어요.`·`올해 운세는 2028년 1월 1일에 바뀌어요.` 다. 두 HTML 에 `01.next_change_notice` 가 없고 "월요일에 바뀌어요" 가 없다.

### TC-fortune-calendar-057 궁합 화면의 그해 문장은 해마다 그해 값이고 6축 점수와 match-deep 본문은 같다
verifies: AC-fortune-calendar-049; oracle: integration

- 전제: 궁합 `m-fc-x` 에 match-deep 연 구매(ADR-0001 픽스처). 단계를 연다.
- 동작: 궁합 페이지(`ko`)를 기준 시각 2026-12-31 23:59:59 KST 와 2027-01-01 00:00:00 KST 에 렌더한다. 단계를 닫고 2026-12-31 23:59:59 KST 에 한 번 더 렌더한다. `yearMatchLine(PAIR_X, 2026)`·`(…, 2027)` 을 부른다.
- 관측 결과: `01.year_match_title` 이 `2026년 두 사람`·`2027년 두 사람` 이다. `01.year_match_line` 이 `2026년에는`·`2027년에는` 으로 시작하고 같은 해의 `yearMatchLine` 값과 같으며 그 값이 `YEAR_MATCH_LINES` 항목(연도 자리를 그 해로 채운 것) 가운데 하나다. 두 해 문장이 다르다(N절 5). `YearMatchLine` 뿌리 요소의 다음 형제(6축 점수 요소)의 outerHTML 과 `ux.open_to_unlock.02.section_body` 텍스트 목록이 두 렌더에서 같고, 그 outerHTML 이 단계를 닫은 렌더 HTML 에 그대로 들어 있다.

### TC-fortune-calendar-058 그룹 간단판은 동료마다 종합 점수와 그해 한 줄이고 종합 점수는 해가 바뀌어도 같다
verifies: AC-fortune-calendar-050; oracle: integration

- 전제: 멤버 A·B·C 그룹 G, 그룹 상세 구매 없음.
- 동작: B 의 쿠키로 그룹 페이지(`ko`)를 기준 시각 2026-12-31 23:59:59 KST 와 2027-01-01 00:00:00 KST 에 렌더한다. `workYearLine(B, A, y)`·`workYearLine(B, C, y)` 를 부른다.
- 관측 결과: 두 HTML 모두 `07.member_card` 둘(동료 1·3)에 `overall_score`·`year_line` 이 있다. 두 렌더의 `overall_score` 텍스트가 같고 `종합 78점`·`종합 71점` 이다. `year_line` 이 `2026년: <workYearLine(B, 동료, 2026)>`·`2027년: <…, 2027>` 와 같고 그 문장이 `WORK_YEAR_LINES` 항목 가운데 하나이며 `workYearLine` 값은 `<YYYY>년:` 으로 시작하지 않는다. `year_line` 문장이 `WORK_TIP_LINES` 에 없다.

### TC-fortune-calendar-059 사지 않은 기준의 그룹 축별 점수·풀이·요령은 보호 경로 어느 응답에도 없다
verifies: AC-fortune-calendar-051; oracle: integration

- 전제: 멤버 A·B·C 그룹 G, 기준 시각 2027-03-02 12:00:00 KST. 네 경우: 구매 없음, B 의 2027 구매가 결제 확인 전, 환불됨, 열기 전. B 기준 금지 목록(해 2027)과 읽기 감시. 1절 호출 격리대로 경우·경로마다 구매·그룹 저장소를 새로 seed 한다(나가기·만들기·들어오기가 멤버와 남은 판을, 열어보기가 열람 시각을 바꾸므로).
- 동작: 보호 경로 가운데 그룹 쪽 경로와 `unlockReport`·`confirmPayment`·결제 복귀·`/api/fortune-calendar/open` 을 경우마다 B 의 쿠키로 부른다. 그룹 route handler 넷은 만들기(`resultId` `r-b`)·들어오기(새 사람 폼)·나가기·지우기 모두 B 의 쿠키다. 경우마다 차례가 정해진 묶음 둘을 새 저장소에서 따로 돈다. (ㄱ) A 의 쿠키로 지우기 route handler 를 부른 뒤 B 의 결과 페이지를 B 의 쿠키로 렌더한다. (ㄴ) B 의 쿠키로 나가기 route handler 를 부른 뒤 B 의 결과 페이지를 B 의 쿠키로 렌더한다.
- 관측 결과: 열기 전 경우의 열어보기 응답을 뺀 모든 응답(나가기·지우기 응답과 묶음 (ㄱ)·(ㄴ)의 결과 페이지 포함)에 B 기준 금지 목록이 0건이다. 열기 전 경우의 열어보기는 ADR-0007 `resolveGroupDeepOpen` 대로 B 가 지금 멤버라 200 과 B 기준 본문을 받는 것이 맞으므로 금지 목록 단언에서 빼고 상태만 본다. 열어보기·나가기·A 의 지우기 호출을 뺀 모든 호출(페이지·opengraph·서버 액션·결제 복귀·만들기·들어오기·B 의 지우기·묶음의 결과 페이지 렌더) 동안 `loadGroupDeepBody`·`groupDeepMembers` 호출이 0회다. 나가기와 A 의 지우기는 ADR-0007 2절 굳히기대로 환불되지 않은 구매마다 `loadGroupDeepBody` 를 부르므로 호출 수를 보지 않고 응답이 `{ status: 'left', groupDeleted: false }`·`{ status: 'deleted' }` 칸뿐인지 본다. B 의 지우기는 B 가 만든 사람이 아니라 403 이고 그룹 행이 그대로다. 그룹 opengraph 이미지 요청 동안 저장소 읽기와 두 함수 호출이 0회다. 열기 전이 아닌 세 경우의 열어보기는 404 또는 409 다. (ㄱ)·(ㄴ)의 B 결과 페이지는 구매 없음·결제 확인 전·환불됨 경우 `09.kept_area` 가 없고(`getKeptDeepPanels` 는 결제 확인·환불 안 됨 판만 낸다) 열기 전 경우 열기 전 표시뿐이다. 대조군으로 연 구매로 바꾸면 그룹 페이지에 금지 목록이 보인다.

### TC-fortune-calendar-060 2027년에 산 그룹 상세는 2028년에도 축 부분과 2027년 요령이 같게 보이고 2028년 요령은 어느 응답에도 없다
verifies: AC-fortune-calendar-052; oracle: integration

- 전제: 멤버 A·B·C 그룹 G. B 가 2027-03-01 에 시작·확인하고 연 `periodKey` `2027` 그룹 상세 구매. 전제 확인: A·C 마다 `workTipYearLine(B, 동료, 2027)` 과 `(…, 2028)` 이 다르다(아니면 픽스처가 틀렸다는 실패로 멈춘다).
- 동작: 기준 시각 2027-12-31 23:59:59 KST 에 B 의 쿠키로 그룹 페이지(`ko`)를 렌더해 `07.deep_member` 안 `axis_score`·`axis_reading` 과 `07.tip_member` 안 `work_tips` 문자열을 기록한다. 2028-01-01 00:00:00 KST 에 인자 없이, 다시 `?year=2027` 로 렌더한다. 같은 시각으로 그룹 opengraph 이미지와 그룹 route handler 넷, `unlockReport`·`/api/fortune-calendar/open`(`periodKey` `2028`)을 B 의 쿠키로 부른다(1절 호출 격리대로 경로마다 저장소를 새로 seed 한다). `getGroupDeepView` 를 2028 시각으로 부른다.
- 관측 결과: 기록 시점 `deep_title` 이 `내 기준 그룹 상세` 이고 `tips_title` 이 `2027년 같이 일하는 요령` 이다. 2028 인자 없는 렌더의 뷰가 `axes_open` 이고 `current.kind` 가 `not_bought`, `year` 2028 이다. HTML 의 `deep_member` 둘(동료 1·3)의 축 문자열이 기록과 같다. `tips_title` `2028년 같이 일하는 요령` 인 `tips_area` 에 `tips_intro` 와 `buy_button`(`2028년 그룹 상세 구매하기 · 1,000원`)이 있고 `work_tips` 가 없다. `07.past_years` 머리말이 `지난해 같이 일하는 요령` 이고 `past_year_item` 하나가 `?year=2027` 로 간다. `?year=2027` 렌더의 `tips_title` `2027년 같이 일하는 요령` 자리 `work_tips` 가 기록과 같다. 모든 응답에 `workTipYearLine(B, 동료, 2028)`·`groupWorkTip(B, 동료, 2028).workTip` 이 0건이고 `loadGroupDeepBody` 가 `year` 2028 로 불리지 않는다. 열어보기는 404 다.

### TC-fortune-calendar-061 그룹 상세를 산 뒤 들어온 동료가 산 판에 추가 결제 없이 더해진다
verifies: AC-fortune-calendar-053; oracle: integration

- 전제: 멤버 A·B·C 그룹 G. B 가 `startPeriodPurchase`·`confirmPeriodPayment` 로 산 2027 그룹 상세를 연 상태. `PaymentRequester` 스텁 호출 수는 그 구매의 1회.
- 동작: D 가 초대 링크로 들어온다. 기준 시각 2027-03-02 에 B 의 쿠키로 그룹 페이지를 렌더한다.
- 관측 결과: B 의 상세 `deep_member` 가 동료 1·3·4 셋이고 동료 4 카드에 `axis_score` 넷(`일의 속도 · 90점`·`계획과 즉흥 · 55점`·`말하는 방식 · 85점`·`정하는 방식 · 96점`)과 `axis_reading` 이 있으며 `tip_member` 도 셋이고 동료 4 의 `work_tips` 가 `groupWorkTip(B, D(memberNo 4), 2027).workTip` 과 같다. `requestSinglePayment` 호출이 여전히 1회이고 B 기준 group-deep 구매 행이 하나다.

### TC-fortune-calendar-062 멤버로 알아볼 수 없는 브라우저는 그룹이 있다는 것과 들어오기 화면만 본다
verifies: AC-fortune-calendar-054; oracle: integration

- 전제: 멤버 A·B·C 그룹 G, B 의 연 그룹 상세 구매. 네 브라우저: 쿠키 없음, B 의 결과 소유 쿠키를 뺀 브라우저(다른 결과 `r-z` 쿠키만 있음), 나가기를 한 C 의 브라우저, 서명이 틀린 `r-b` 쿠키 브라우저.
- 동작: 네 브라우저에서 그룹 주소와 초대 링크를 렌더하고 `getGroupView` 를 부른다.
- 관측 결과: 모든 응답에 `06.group_exists_notice` 와 `06.join_form` 이 있고 `07.group_page`·`member_card`·`overall_score`·`year_line`·`deep_member`·`axis_score`·`self_label` 이 없다. A·B·C 어느 기준의 종합 점수 문자열(`종합 <n>점`)·그해 한 줄·축 점수 줄·풀이 문장이 0건이다. 뷰가 `{ kind: 'join', groupId }` 이고 다른 칸이 없다(멤버 수도 없다).

### TC-fortune-calendar-063 만든 사람이 나간 그룹은 남은 멤버끼리 남고 아무도 지우지 못한다
verifies: AC-fortune-calendar-055; oracle: integration

- 전제: 멤버 A(만든 사람)·B·C 그룹 G.
- 동작: A 의 쿠키로 나가기를 보낸다. B·C 의 쿠키로 그룹 페이지를 렌더한다. A·B·C 의 쿠키로 `POST /api/groups/G/delete` 를 보낸다.
- 관측 결과: 나가기 200 이고 `groupDeleted` 가 거짓이며 `countMembers` 2, `findGroup(G)` 가 있고 `creatorResultId` 가 `r-a` 그대로다. B·C 의 HTML 에 `member_card` 가 하나씩(서로)이고 `동료 1` 카드와 `delete_button` 이 없으며 뷰의 `isCreatorMember` 가 거짓이다. 세 지우기 요청이 모두 403 이고 그룹 행과 멤버 행이 그대로다.

### TC-fortune-calendar-064 그룹 상세는 열기 전 상태를 거치고 열어보기·환불 판정이 open-to-unlock 과 같다
verifies: AC-fortune-calendar-056; oracle: integration

- 전제: 멤버 A·B·C 그룹 G. B 의 2027 그룹 상세 결제 확인 직후 구매(열기 전). 기준 시각 2027-03-01 12:00:00 KST.
- 동작: B 의 쿠키로 그룹 페이지를 렌더한다. C 의 쿠키(`viewerResultId` `r-c`)와 B 의 쿠키(`r-b`)로 열어보기를 보낸다. 환불 스크립트를 TC-fortune-calendar-016 과 같이 돈다.
- 관측 결과: B 의 07 `deep_area` 에 `toc_heading` → `toc`(`toc_item` 셋이 `GROUP_DEEP_SECTION_TITLES` 와 같음) → `pre_open_notice` → `open_notice` → `open_button` 이 이 순서로 있고 `anyone_opens_notice` 가 없다. `open_notice` 텍스트가 UXDR-0006 2절 표의 그룹 상세 열기 전 고지다. B 기준 금지 목록이 0건이다. C 의 열어보기는 404 이고 B 구매의 열람 시각이 null 그대로다. B 의 열어보기는 200 이고 열람 시각이 생기며 응답 본문의 `members` 가 동료 1·3 이다. 환불 결과가 TC-fortune-calendar-016 과 같다(연 구매 거절·취소 0회, 열지 않은 구매 1,000원 1회).

### TC-fortune-calendar-065 지운 그룹의 상세를 산 멤버는 자기 한국어 결과 페이지에서 지운 때의 내용을 보고 환불되면 사라진다
verifies: AC-fortune-calendar-057; oracle: integration

- 전제: 멤버 A(만든 사람)·B·C 그룹 G. B 의 2027 연 그룹 상세 구매. 기준 시각 2027-03-02.
- 동작: B 의 쿠키로 그룹 페이지를 렌더해 동료 1·3 상세 문자열(축 줄·풀이·요령)을 기록한다. A 의 쿠키로 지우기를 보낸다. 결과 페이지 `r-b`(`ko`)를 B 의 쿠키로, 쿠키 없이 렌더한다. 결과 페이지 `r-c` 를 C 의 쿠키로 렌더한다. 그룹 주소를 B 의 쿠키로 렌더한다. 결과 페이지 opengraph 이미지를 부른다. 이어서 B 의 구매에 환불 시각을 넣고 B 의 쿠키로 결과 페이지를 다시 렌더한다.
- 관측 결과: `listKeptPanels('r-b')` 가 판 하나(`year` 2027, `reason` `deleted`, `viewerMemberNo` 2)이고 `listKeptPeers` 가 `r-a`·`r-c`(`peerMemberNo` 1·3) 두 행이다. B 쿠키의 `r-b` 결과 페이지에 `09.kept_area` 가 하나 있고 `kept_title` 이 `2027년 내 기준 그룹 상세`, `kept_group` 이 `2027년 2월 1일에 만든 그룹 · 지워진 그룹` 이며 `deep_member` 둘의 `deep_member_label` 이 `동료 1`·`동료 3`, 축 줄·풀이·`09.work_tips` 문자열이 기록과 같다. 판 안에 `buy_button`·그룹 주소 링크가 없다. 쿠키 없는 `r-b` 결과 페이지와 `r-c` 결과 페이지에 `kept_area` 와 기록 문자열이 0건이다. 그룹 주소는 `no_group_notice` 만 있다. opengraph 이미지 요청 동안 `getKeptDeepPanels` 호출이 0회다. 환불 뒤 렌더에는 `kept_area` 와 기록 문자열이 0건이다.

### TC-fortune-calendar-066 남은 상세에 든 동료가 결과를 지우면 그 동료와의 궁합만 빠진다
verifies: AC-fortune-calendar-058; oracle: integration

- 전제: TC-fortune-calendar-065 의 지운 뒤 상태(환불 전). 동료 1·3 상세 문자열 기록.
- 동작: C 의 결과를 지운다(`onResultDeleted('r-c')`, `PersonSource` 는 `r-c` 에 null). B 의 쿠키로 결과 페이지 `r-b` 와 그 opengraph 이미지를 요청한다. `onResultDeleted` 를 부르지 않고 `PersonSource` 만 바꾼 경우도 같은 요청을 한다.
- 관측 결과: `listKeptPeers` 가 `r-a` 한 행이다. 결과 페이지의 판에 `deep_member` 가 하나(`동료 1`)이고 그 문자열이 기록과 같으며 C(동료 3)의 축 줄·풀이·요령 기록 문자열이 응답 어디에도 없다. opengraph 응답 생성 동안 `getKeptDeepPanels`·`listKeptPeers` 호출이 0회다. `onResultDeleted` 를 부르지 않은 경우도 응답에 C 문자열이 없다.

### TC-fortune-calendar-067 열지 않은 채 그룹이 지워진 상세는 산 멤버의 결과에서 열기 전 상태로 보이고 열면 지운 때의 판이 보인다
verifies: AC-fortune-calendar-059; oracle: integration

- 전제: 멤버 A(만든 사람)·B·C 그룹 G. B 의 2027 결제 확인 열기 전 그룹 상세 구매. 기준 시각 2027-03-02.
- 동작: A 의 쿠키로 지우기를 보낸다. B 의 쿠키로 결과 페이지 `r-b`(`ko`)를 렌더한다. B 의 쿠키로 `POST /api/fortune-calendar/open` 에 `{ product: 'group-deep', subjectId: G, periodKey: '2027', viewerResultId: 'r-b' }` 를 보낸 뒤 다시 렌더한다. 쿠키 없는 브라우저로 `r-b` 결과 페이지를 렌더하고 같은 열어보기를 보낸다. 같은 상태를 다시 만들어 열어보기 전에 결제 확인 뒤 2일 시각을 문의 접수 시각으로 넣어 환불 스크립트를 돌린 뒤 B 의 쿠키로 렌더한다. 열기 전 판을 `<KeptDeepPanel>` 로 렌더한다.
- 관측 결과: 첫 렌더의 `09.kept_area` 에 `toc_heading` → `toc`(`toc_item` 셋) → `pre_open_notice` → `open_notice` → `open_button` 이 있고 `deep_member`·`axis_score`·`work_tips` 와 B 기준 금지 목록이 없다. 열어보기는 200 이고 구매에 열람 시각이 남으며 `resolveGroupDeepOpen` 이 `kept` 다. 열어본 뒤 렌더에 동료 1·3 의 축 줄·풀이·요령이 있고 지울 때 `listKeptPeers` 에 굳힌 `content` 와 같다. 쿠키 없는 결과 페이지에는 `kept_area` 가 없고 그 열어보기는 403 이다. 환불 경우는 1,000원 전액 취소 요청이 1회이고 그 뒤 렌더에 `kept_area` 와 B 기준 금지 목록이 없다. `KeptDeepPanel` 의 `PreOpenBlock` 요청 본문이 `{ product: 'group-deep', subjectId: G, periodKey: '2027', viewerResultId: 'r-b' }` 다.

### TC-fortune-calendar-068 결제 확인 전에 그룹이 지워지거나 산 멤버가 나가도 구매가 확인되고 환불은 환불 스크립트 판정대로다
verifies: AC-fortune-calendar-060; oracle: integration

- 전제: 멤버 A(만든 사람)·B·C 그룹 G1 과 같은 멤버의 다른 그룹 G2. 취소 대역과 전역 `fetch` 감시.
- 동작: G1 에서 B 의 쿠키로 `startPeriodPurchase(group-deep)` 를 부르고, A 의 쿠키로 G1 을 지운 뒤 `confirmPeriodPayment` 를 부른다. G2 에서 C 가 시작하고 C 가 나간 뒤 확인한다. 두 구매에 결제 확인 뒤 1일 시각을 문의 접수 시각으로 넣어 환불 스크립트를 돈다.
- 관측 결과: 두 확인 결과가 `status: 'settled'` 이고 구매 행이 결제 확인 상태이며 확인하는 동안 취소 요청이 0회다. 두 구매의 `subjectId` 가 G1·G2 그대로다. 환불 스크립트는 구매마다 1,000원 전액 취소 요청을 1회씩 낸다.

### TC-fortune-calendar-069 결과 페이지의 그룹 링크는 소유 브라우저에만, 지금 든 그룹만 보인다
verifies: AC-fortune-calendar-061; oracle: integration

- 전제: 결과 `r-a` 가 G1(2027-02-01)·G2(2027-02-02)·G3(2027-02-03)을 만들었다. G2 에서 나가고 G3 을 지운다. G1 의 초대 링크로 B 가 들어와 결과 `r-b` 가 생긴다. 기준 시각 2027-03-02.
- 동작: A 의 쿠키로 `r-a` 결과 페이지(`ko`)를, B 의 쿠키로 `r-b` 결과 페이지를, 쿠키 없는 브라우저로 두 결과 페이지를 렌더한다. `getResultGroupArea` 를 같은 조건으로 부른다.
- 관측 결과: A 쿠키 렌더의 `05.group_links` 에 `group_link_item` 이 하나이고 `href` 가 `groupPath('ko', G1)`, 텍스트가 `2027년 2월 1일에 만든 그룹`, `group_link_role` 이 `내가 만든 그룹` 이다. B 쿠키 렌더의 `group_link_item` 이 G1 하나이고 `group_link_role` 이 `초대받아 들어간 그룹` 이다. 두 렌더 모두 `group_links` 아래에 `create_button` 이 있다. 쿠키 없는 두 렌더에 `05.group_area` 와 G1·G2·G3 주소가 없고 `getResultGroupArea` 가 null 이다.

### TC-fortune-calendar-070 한국어가 아닌 언어의 그룹·초대 주소는 한국어 주소로 옮겨진다
verifies: AC-fortune-calendar-062; oracle: integration

- 전제: 멤버 A·B 그룹 G. 로캘은 기존 로캘 목록에서 `ko` 를 뺀 전부다. 읽기 감시를 그룹 저장소 메서드에 건다.
- 동작: 로캘마다 그룹 페이지와 들어오기 페이지 기본 export 를 A 의 쿠키와 쿠키 없는 브라우저로, `searchParams` `{ year: '2026' }` 을 단 경우도 부른다.
- 관측 결과: 모든 호출이 Next.js `redirect` 의 이동 오류를 던지고 그 주소가 `/ko/group/G`(쿼리를 단 경우 `/ko/group/G?year=2026`)·`/ko/group/G/join` 이며 상태가 307 이다. 렌더된 그룹 화면·들어오기 화면 본문이 없고 그 동안 그룹 저장소 읽기가 0회다.

### TC-fortune-calendar-071 동료가 0명이 된 상세 자리에 동료가 모두 떠났다는 문구가 보인다
verifies: AC-fortune-calendar-063; oracle: integration

- 전제: (가) AC-fortune-calendar-057 의 상태(B 가 연 2027 그룹 상세, A 가 G 를 지움). (나) 멤버 A(만든 사람)·B·C 그룹 G2 에서 B 가 2027 그룹 상세를 사서 연 상태. 기준 시각 2027-03-02.
- 동작: (가) A 와 C 의 결과를 지우고 B 의 쿠키로 결과 페이지 `r-b`(`ko`)를 렌더한다. (나) A 와 C 가 G2 에서 나간 뒤 B 의 쿠키로 G2 주소를 렌더한다. `getGroupDeepView` 를 부른다.
- 관측 결과: (가) `09.kept_area` 가 남아 있고 그 안에 `09.all_left_notice`(`동료가 모두 떠나 보여 줄 궁합이 없어요.`)가 있으며 `deep_member`·`axis_score`·`work_tips`·`open_button` 이 없다. (나) 뷰가 `{ kind: 'all_left' }` 이고 07 `deep_area` 안에 `07.all_left_notice`(`동료가 모두 떠나 보여 줄 궁합이 없어요. 새 동료가 들어오면 여기에 더해져요.`)가 있으며 `deep_member`·`tips_area`·`buy_button`·`open_button` 이 없다.

### TC-fortune-calendar-072 혼자인 그룹에는 구매 버튼 대신 초대 권유가 보인다
verifies: AC-fortune-calendar-064; oracle: integration

- 전제: 만든 사람 A 만 있는 그룹 G, 멤버 A·B 그룹 G1. 그룹 상세 구매 없음. 기준 시각 2027-03-02 12:00:00 KST.
- 동작: A 의 쿠키로 G 주소를 렌더한다. 한 사람이 들어온 뒤 다시 렌더한다. G1 에서 B 가 나간 뒤 A 의 쿠키로 G1 주소를 렌더한다. A 의 쿠키로 G 의 `startPeriodPurchase(group-deep)` 를 혼자인 때 부른다.
- 관측 결과: 첫 렌더와 G1 렌더에 `07.buy_button` 과 07 `deep_area` 가 없고 `07.solo_notice` 와 `07.invite_link` 가 있다. 들어온 뒤 렌더에는 `deep_area` 의 사지 않은 표시 안에 `buy_button`(`2027년 그룹 상세 구매하기 · 1,000원`)이 있다. 혼자인 때의 결제 시작은 `{ status: 'error', code: 'solo_group' }` 이고 결제 요청이 0회다.

### TC-fortune-calendar-073 나가기와 그룹 지우기는 확인을 눌러야 요청이 나가고 확인 창이 결과를 사실대로 적는다
verifies: AC-fortune-calendar-065; oracle: widget

- 전제: 멤버 A(만든 사람)·B·C 그룹 G 의 메모리 저장소. `<GroupActions>` 를 B 의 뷰(`isCreatorMember` 거짓, `isLastMember` 거짓, `viewerHasKeepablePurchase` 거짓)와 A 의 뷰(`isCreatorMember` 참, `isLastMember` 거짓, `viewerHasKeepablePurchase` 참)로 렌더한다. `fetch` 는 받은 요청을 해당 route handler 의 `POST` 에 그 브라우저의 Cookie 헤더로 넘기고 받은 요청 수를 센다.
- 동작: B 화면에서 `leave_button` 을 누르고 `confirm_cancel` 을 누른다. 다시 `leave_button` 을 누르고 Esc 를 누른다. 다시 누르고 `confirm_ok` 를 누른다. A 화면에서 `delete_button` 으로 같은 차례를 밟는다. A 화면에서 `leave_button` 을 눌러 창 문장만 본다.
- 관측 결과: 누르면 `07.confirm_dialog`(`role="dialog"`, `aria-modal="true"`)가 열리고 초점이 `confirm_title` 에 간다. 버튼은 `confirm_cancel` 이 `confirm_ok` 보다 앞이다. 취소·Esc 때 요청 수 0, `countMembers` 3 그대로이고 초점이 누른 버튼으로 돌아온다. 나가기 확인 때 요청 수 1, 멤버 수 2 다. 지우기 취소 때 요청 수 0·그룹 행 그대로, 확인 때 요청 수 1·`findGroup(G)` null 이다. 창 문장이 UXDR-0007 2절 표와 같다: 나가기는 `그룹에서 나갈까요?`·`나가면 모든 동료의 화면에서 나와의 궁합이 사라져요.`, 지우기는 `그룹을 지울까요?`·`지우면 모든 동료의 화면에서 이 그룹이 사라지고 되돌릴 수 없어요.` 이다. `confirm_creator_notice` 는 A 의 나가기 창에만, `confirm_kept_notice` 는 A 의 창에만(나가기 `산 그룹 상세는 나간 때의 동료로 내 결과 페이지에 남아요.`, 지우기 `산 그룹 상세는 지운 때의 동료로 내 결과 페이지에 남아요.`) 있다. 어느 창에도 `confirm_last_notice` 가 없다(마지막 멤버의 창은 TC-fortune-calendar-087). `action_progress` 는 확인을 누른 뒤에만 보인다.

### TC-fortune-calendar-074 들어오기 화면에 처음 들어온 기기에서 열라는 안내가 보인다
verifies: AC-fortune-calendar-066; oracle: integration

- 전제: 멤버 A·B 그룹 G.
- 동작: 쿠키 없는 브라우저로 초대 링크와 그룹 주소를 렌더한다.
- 관측 결과: 두 HTML 모두 `06.join_area` 안에 `group_exists_notice` → `device_notice` → `join_form` 이 이 순서로 있고 `device_notice` 텍스트가 `이미 이 그룹에 들어왔다면 처음 들어온 기기에서 그룹을 열어 주세요. 여기서 다시 들어오면 새 동료로 한 번 더 들어가게 돼요.` 이며 `join_form` 안에 `birth_input` 이 있다.

### TC-fortune-calendar-075 결제 확인 전에 그룹이 지워지거나 나간 뒤 확인된 그룹 상세는 산 멤버의 결과에서 열기 전 상태로 보이고 열면 그때의 멤버로 만든 판이 보인다
verifies: AC-fortune-calendar-067; oracle: integration

- 전제: 멤버 A(만든 사람)·B·C 그룹 G1 과 G2. 기준 시각 2027-03-01 10:00:00 KST.
- 동작: (가) G1 에서 B 가 `startPeriodPurchase(group-deep)` 로 시작하고, A 가 G1 을 지운다. 이때 B 의 결과 페이지를 렌더한다. `confirmPeriodPayment` 로 확인한다. 결제 복귀 주소를 `periodReturnPath({ product: 'group-deep', subjectId: G1, locale: 'ko', periodKey: '2027', now, viewerResultId: 'r-b', groupStillMember: isCurrentMember(G1, 'r-b') })` 로 얻고 그 인자로 B 의 결과 페이지를 렌더한다. 같은 행으로 `periodConfirmRedirect({ purchase, locale: 'ko', now }, { groups })` 를 부른다. 새 저장소에서 같은 차례(시작 → A 가 지움)를 다시 만들어 확인을 기존 서버 액션 `confirmPayment` 로 하고 반환값을 기록한다(Q-fortune-calendar-58 `[S3]` 답). 열어보기를 보내고 다시 렌더한다. (나) G2 에서 C 가 시작하고, C 가 나가고, D 가 G2 에 들어오고, 확인한다. C 의 결과 페이지를 렌더하고 열어보기를 보낸 뒤 다시 렌더한다. (다) 두 경우 모두 기준 시각 2027-03-08 로 옮겨 다시 렌더하고, 쿠키 없는 브라우저로 B·C 의 결과 페이지를 렌더한다. (라) (가)를 다시 만들어 열어보기 전에 환불 스크립트로 B 의 구매를 환불한 뒤 렌더한다.
- 관측 결과: (가) 지울 때 `listKeptPanels('r-b')` 에 그 구매의 판(`reason` `deleted`)이 생기고 동료가 `r-a`·`r-c` 다. 결제 확인 전 렌더에는 `09.kept_area` 가 없다. 복귀 주소가 `/ko/result/r-b?paid=kept:G1:2027` 이고 그 렌더의 판이 열기 전 표시(`toc` 세 항목·`pre_open_notice`·`open_notice`·`open_button`)이며 같은 `kept_area` 안 `kept_notice` 뒤에 `09.paid_notice`(`결제가 확인됐어요. 2027년 내 기준 그룹 상세예요.`)가 있고 축·요령이 없다. `isCurrentMember(G1, 'r-b')` 가 거짓이다. `periodConfirmRedirect` 값과 `confirmPayment` 반환값의 `redirectTo` 가 모두 같은 복귀 주소 `/ko/result/r-b?paid=kept:G1:2027` 이고 반환값에 다른 키가 없다(그룹 밖 결제 확인은 결과 페이지 남은 판 표지). 열어보기 뒤 구매에 열람 시각이 있고 동료 1·3 의 상세가 보인다. (나) 판의 `reason` 이 `left` 이고 `kept_group` 이 `… · 내가 나온 그룹` 이며 열어보기 뒤 동료 1·2 의 상세가 있고 동료 4(D) 의 카드와 C 기준 D 금지 목록이 없다. (다) 2027-03-08 렌더가 같은 상세이고 쿠키 없는 결과 페이지에는 `kept_area` 가 없다. (라) 환불 뒤 렌더에 `kept_area` 와 B 기준 금지 목록이 없다.

### TC-fortune-calendar-076 나간 멤버의 남은 상세에서 그 뒤 나가거나 결과를 지운 동료가 빠진다
verifies: AC-fortune-calendar-068; oracle: integration

- 전제: TC-fortune-calendar-075 (나)의 상태(C 가 나간 뒤 확인된 2027 그룹 상세를 열었다). C 와 A, C 와 B 의 상세 문자열 기록.
- 동작: B 가 G2 에서 나간다. C 의 쿠키로 결과 페이지 `r-c`(`ko`)와 그 opengraph 이미지를 요청한다. 이어서 A 의 결과를 지운다(`onResultDeleted('r-a')`, `PersonSource` 는 `r-a` 에 null). 다시 요청한다.
- 관측 결과: B 가 나간 뒤 C 판의 `listKeptPeers` 가 `r-a` 한 행이고(ADR-0007 2절 나가기 (2)) 응답 어디에도 C 와 B 의 축 줄·풀이·요령 기록 문자열이 없으며 C 와 A 의 상세가 기록과 같다. A 를 지운 뒤 C 와 A 의 문자열도 없고 그 판에 `09.all_left_notice` 가 있다. opengraph 요청 동안 `getKeptDeepPanels` 호출이 0회다.

### TC-fortune-calendar-077 결제 확인 뒤에 나간 멤버는 나간 때의 판을 자기 결과에서 보고 열지 않았으면 열기 전 상태를 본다
verifies: AC-fortune-calendar-069; oracle: integration

- 전제: 멤버 A(만든 사람)·B·C 그룹 G1 과 G2. G1 은 B 가 2027-03-01 에 사서 연 그룹 상세, G2 는 C 의 2027 결제 확인 열기 전 그룹 상세.
- 동작: (가) B 의 쿠키로 G1 을 렌더해 B 와 A, B 와 C 의 상세 문자열을 기록하고 B 가 나가고 D 가 G1 에 들어온다. B 의 쿠키로 결과 페이지 `r-b`(`ko`)와 G1 주소를 렌더한다. (나) C 가 G2 에서 나간다. C 의 결과 페이지를 렌더하고 열어보기를 보낸 뒤 다시 렌더한다. (다) 기준 시각 2028-01-01 00:00:00 KST 로 옮겨 두 결과 페이지를 다시 렌더하고, 쿠키 없는 브라우저로도 렌더한다. (라) G2 를 다시 만들어 C 의 구매에 환불 시각을 넣은 뒤 C 가 나간 경우와, 열기 전인 채 C 가 나간 뒤 열어보기 전에 환불 스크립트로 환불된 경우의 C 결과 페이지를 렌더한다.
- 관측 결과: (가) 나갈 때 `listKeptPanels('r-b')` 에 `reason` `left` 판이 생긴다. B 의 결과 페이지 판의 `deep_member` 가 동료 1·3 이고 문자열이 기록과 같으며 동료 4(D)의 카드가 없다. G1 주소는 `06.join_area` 만 보인다. (나) C 의 판이 열기 전 표시이고 축·요령이 없다. 열어보기 뒤 열람 시각이 남고 동료 1·2 의 상세가 보인다. (다) 2028 렌더가 같은 2027 판이고 `09.buy_button` 이나 2028 요령이 없다. 쿠키 없는 렌더에는 `kept_area` 가 없다. (라) 두 경우 모두 C 의 결과 페이지에 `kept_area` 와 C 기준 금지 목록이 없다. 앞 경우는 나갈 때 환불된 구매를 굳히지 않아 `listKeptPanels('r-c')` 가 비었고, 뒤 경우는 판이 있어도 환불된 구매라 보이지 않는다.

### TC-fortune-calendar-078 결제 확인 뒤에 나간 멤버의 남은 상세에서 그 뒤 나가거나 결과를 지운 동료가 빠진다
verifies: AC-fortune-calendar-070; oracle: integration

- 전제: TC-fortune-calendar-077 (가)의 상태(B 가 연 2027 그룹 상세를 두고 G1 에서 나갔다). B 와 A, B 와 C 의 상세 문자열 기록.
- 동작: A 가 G1 에서 나간다. B 의 쿠키로 결과 페이지 `r-b`(`ko`)와 그 opengraph 이미지를 요청한다. 이어서 C 의 결과를 지우고 다시 요청한다.
- 관측 결과: A 가 나간 뒤 응답 어디에도 B 와 A 의 축 줄·풀이·요령 기록 문자열이 없고 B 와 C 의 상세가 기록과 같다. C 를 지운 뒤 B 와 C 의 문자열도 없고 그 판에 `09.all_left_notice` 가 있다. opengraph 요청 동안 `getKeptDeepPanels` 호출이 0회다.

### TC-fortune-calendar-079 해가 바뀐 뒤 새해 그룹 상세 구매 버튼은 멤버가 2명 이상인 그룹 페이지에만 보인다
verifies: AC-fortune-calendar-071; oracle: integration

- 전제: 기준 시각 2028-01-01 00:00:00 KST. (1) 멤버 A·B·C 그룹 G1 에서 B 가 2027 그룹 상세를 사서 열었다. (2) 멤버 A·B·C 그룹 G2 에서 B 가 2027 그룹 상세를 사서 연 뒤 A 와 C 가 나갔다. (3) AC-fortune-calendar-057 의 상태. (4) AC-fortune-calendar-069 의 G1 상태.
- 동작: (1)·(2)는 B 의 쿠키로 그룹 주소를, (3)·(4)는 B 의 쿠키로 결과 페이지 `r-b`(`ko`)를 렌더한다.
- 관측 결과: (1) 07 `deep_member` 의 축 부분과 `?year=2027` 로 가는 `past_year_item` 이 있고, `tips_title` `2028년 같이 일하는 요령` 자리에 `buy_button`(`2028년 그룹 상세 구매하기 · 1,000원`)이 있다. (2) 07 `deep_area` 에 `all_left_notice` 가 있고 `buy_button` 이 없으며 `solo_notice` 와 `invite_link` 가 있다. (3) `09.kept_area` 에 동료 1·3 의 2027 상세가 기록과 같게 있고 페이지에 2028 그룹 상세 구매 버튼(어느 화면 번호의 `buy_button` 이든 `2028년 그룹 상세 구매하기` 텍스트)이 없다. (4) 2027 판이 보이고 2028 구매 버튼이 없다.

### TC-fortune-calendar-080 환불된 구매는 연 적이 있어도 산 주·해의 판이 보이지 않는다
verifies: AC-fortune-calendar-072; oracle: integration

- 전제: 2026-10-12 주 이번 주 상세를 사서 연 궁합 `m-fc-x`, 2027 올해 상세를 사서 연 결과 `r-x`, 멤버 A·B·C 그룹 G 에서 B 가 2027 그룹 상세를 사서 연 상태. 세 구매에 열람 시각을 남긴 채 환불 시각을 넣는다. 대조군으로 환불하지 않은 같은 상태를 따로 둔다.
- 동작: 기준 시각 2026-10-21 에 `m-fc-x` 궁합 페이지를 인자 없이와 `?week=2026-10-12` 로, 2028-01-01 00:00:00 KST 에 `r-x` 결과 페이지를 인자 없이와 `?year=2027` 로, B 의 쿠키로 G 주소를 인자 없이와 `?year=2027` 로 렌더한다. `listBoughtPastPeriods` 를 세 상품에 부른다.
- 관측 결과: 환불 상태의 모든 응답에 2026-10-12 주 이번 주 상세 금지 목록, 2027 올해 상세 본문 조각, B 기준 2027 축 줄·풀이·요령이 0건이다. `past_weeks`·`past_years` 가 없고 `listBoughtPastPeriods` 가 셋 다 비었다. G 의 B 뷰는 `not_bought` 다. 대조군은 세 상세가 모두 보인다.

### TC-fortune-calendar-081 그룹 상세의 축별 점수·풀이는 해가 바뀌어도 같고 같이 일하는 요령은 그해 값이다
verifies: AC-fortune-calendar-073; oracle: integration

- 전제: 멤버 A·B·C 그룹 G. 전제 확인: A·C 가운데 하나 이상에서 `workTipYearLine(B, 동료, 2027)` 과 `(…, 2028)` 이 다르다.
- 동작: `groupDeepMembers({ groupId: G, viewerResultId: 'r-b', year: kstYear(at) })` 를 기준 시각 2027-01-01 00:00:00 KST, 2027-12-31 23:59:59 KST, 2028-01-01 00:00:00 KST 에 부른다. 동료마다 `groupAxisContent(B, 동료)` 와 `groupWorkTip(B, 동료, y)` 를 부른다.
- 관측 결과: 세 결과의 동료 순서가 1·3 이고 `axes`(이름·점수·풀이)가 모두 같으며 `groupAxisContent` 값과 같다. 동료 1 의 축 점수가 75·45·100·91 이다. 앞 둘의 `workTip` 이 서로 같고 `groupWorkTip(B, 동료, 2027).workTip` 과 같으며 `workTipYearLine(B, 동료, 2027)` 로 끝난다. 셋째의 `workTip` 은 `groupWorkTip(B, 동료, 2028).workTip` 과 같고 `workTipYearLine(B, 동료, 2028)` 로 끝난다. 전제 확인한 동료는 2027·2028 요령이 다르다. `workTipYearLine` 값이 `WORK_TIP_LINES` 항목 가운데 하나이고 `WORK_YEAR_LINES` 에 없다.

### TC-fortune-calendar-085 멤버가 0명이 된 그룹은 저장소에서 지워지고 그 주소·초대 링크·들어오기·결제 시작이 그룹 없음이다
verifies: AC-fortune-calendar-074; oracle: integration

- 전제: 그룹 상세 구매 없음. 기준 시각 2027-03-02 12:00:00 KST. 그룹 저장소는 메모리 구현, `sqliteD1()` 위 `createD1GroupStore`, `createFileGroupStore(임시 디렉터리)` 세 가지로 같은 단언을 돈다(ADR-0007 2절 두 구현이 같은 판정). 경우마다 저장소를 새로 seed 한다. G1 = 멤버 A(만든 사람)·B, G2 = 멤버 A(만든 사람)·B, G3 = 멤버 A(만든 사람)·B·C. 결과 지우기는 TC-fortune-calendar-036 과 같이 `onResultDeleted` 를 부르고 그 뒤 `PersonSource` 가 그 결과에 null 을 낸다(N절 4). `GroupStore.removeResultEverywhere` 를 `vi.spyOn` 으로 감싸 반환값을 읽는다. `ResultCreator` 는 1절 대역이다.
- 동작:
  - (가) G1 에서 B 의 쿠키로 `POST /api/groups/G1/leave`, 이어서 A 의 쿠키로 같은 요청을 보낸다.
  - (나) G2 에서 A 의 쿠키로 나가기를 보낸 뒤 B 의 결과를 지운다(`onResultDeleted('r-b')`).
  - (다) (가)·(나) 뒤 G1·G2 의 그룹 주소와 초대 링크를 A 의 쿠키, B 의 쿠키, 쿠키 없는 브라우저로 렌더한다(그룹마다 여섯 응답).
  - (라) (가) 뒤 쿠키 없는 브라우저로 `POST /api/groups/G1/join` 에 `fixtureJoinForm({ requestId: 'j9', locale: 'ko', birth: { year: 1996, month: 8, day: 9 } })` 를 보낸다.
  - (마) (가) 뒤 A 의 쿠키로 `startPeriodPurchase({ product: 'group-deep', subjectId: G1, locale: 'ko' }, …)` 를 부른다.
  - (바) G3 에서 A, 이어서 B 가 나간다. C 의 쿠키로 G3 주소를 렌더하고 `getGroupView` 를 부른다.
  - (사) 새 저장소에 A 혼자인 그룹 G1 을 두고 A 의 나가기와 쿠키 없는 브라우저의 들어오기를 `Promise.all` 로 보낸다. 저장소 구현마다 열 번 되풀이한다.
  - (아) G2 상태를 다시 만들어 A 가 나간 뒤 `onResultDeleted` 를 부르지 않고 `PersonSource` 만 `r-b` 에 null 을 내게 바꾼다. B 의 쿠키와 쿠키 없는 브라우저로 G2 주소와 초대 링크를 렌더하고 들어오기 요청을 하나 보낸다.
- 관측 결과:
  - (가) 첫 응답이 200 `{ status: 'left', groupDeleted: false }`, 둘째가 200 `{ status: 'left', groupDeleted: true }` 다. `findGroup(G1)` 이 null 이고 `listMembers(G1)` 이 비었다. `sqliteD1()` 에서 `work_groups`·`work_group_members` 에 G1 행이 0개다.
  - (나) A 의 나가기는 `groupDeleted` 거짓이다. 결과를 지운 뒤 `removeResultEverywhere` 반환값의 `deletedGroupIds` 가 `[G2]` 이고 `findGroup(G2)` 가 null, `listMembers(G2)` 가 비었으며 SQL 행이 0개다.
  - (다) 열두 응답 모두 `no_group_notice`(그룹 주소는 07, 초대 링크는 06)가 있고 문구가 `이 그룹은 없어요. 지워졌거나 주소가 맞지 않아요.` 이며 `group_exists_notice`·`join_form`·`birth_input`·`member_card`·`solo_notice`·`invite_link` 가 없다.
  - (라) 404 `{ status: 'no_group' }` 이고 `Set-Cookie` 헤더가 없으며 `ResultCreator.create`·`remove` 가 그 요청으로 0회다. `findGroup(G1)` 이 null 그대로이고 `listMembers(G1)` 이 비었다.
  - (마) `{ status: 'error', code: 'not_found' }` 이고 `requestSinglePayment` 호출과 새 구매 행이 0이다.
  - (바) 두 나가기 모두 `groupDeleted` 거짓이고 `findGroup(G3)` 이 있으며 `countMembers` 1 이다. C 의 HTML 에 `07.solo_notice` 와 `07.invite_link`(`href` 가 `invitePath('ko', G3)`)가 있고 `member_card` 가 없다. 뷰의 `isLastMember` 가 참이다.
  - (사) 되풀이마다 둘 가운데 하나다. ① 나가기 `groupDeleted: true`, 들어오기 404 `no_group`, `findGroup` null, 멤버 행 0, `ResultCreator.create` 수와 `remove` 수가 같고 들어오기 응답에 `Set-Cookie` 가 없다. ② 들어오기 200 `joined`, 나가기 `groupDeleted: false`, `findGroup` 이 있고 멤버가 들어온 사람 하나(`memberNo` 2)다. 어느 되풀이에서도 `findGroup` 이 null 이 아니면서 `countMembers` 가 0 인 상태가 없다.
  - (아) 모든 렌더가 (다)와 같은 그룹 없음 표시이고 `getGroupView` 가 `{ kind: 'no_group' }` 이며 들어오기는 404 `no_group`, `ResultCreator.create` 0회다(ADR-0007 2절 볼 때 거르기).

### TC-fortune-calendar-086 멤버가 0명이 되어 지워진 그룹에서 나간 멤버의 그룹 상세는 각자의 결과에 동료가 모두 떠났다는 문구로 남고 환불되지 않는다
verifies: AC-fortune-calendar-075; oracle: integration

- 전제: 멤버 A(만든 사람)·B·C 그룹 G. 메모리 구매·그룹 저장소, 호출을 세는 `PaymentRequester` 스텁, 환불 취소 포트 대역, 전역 `fetch` 감시. 단계를 연다.
- 동작: AC 차례대로 한다. (1) 고정 `Clock` 2027-03-01 10:00:00 KST 에 C 의 쿠키로 `startPeriodPurchase(group-deep)`·`confirmPeriodPayment` 를 부르고 `openPeriodDeep({ product: 'group-deep', subjectId: G, periodKey: '2027', viewerResultId: 'r-c' }, …)` 로 연다. (2) C 의 쿠키로 나가기를 보낸다. (3) 11:00:00 KST 에 B 의 쿠키로 (1)과 같이 사서 연다. (4) A 의 쿠키로 나가기를 보낸다. (5) B 의 쿠키로 나가기를 보낸다. 기준 시각 2027-03-02 12:00:00 KST 에 결과 페이지 `r-b`(`ko`)를 B 의 쿠키로, `r-c` 를 C 의 쿠키로 렌더하고 `getKeptDeepPanels`·`getResultGroupArea` 를 같은 조건으로 부른다. B 의 쿠키로 G 주소를 렌더한다.
- 관측 결과: (2) 뒤 `listKeptPanels('r-c')` 가 판 하나(`reason` `left`, `viewerMemberNo` 3, `year` 2027)이고 `listKeptPeers` 가 `r-a`·`r-b` 다. (4) 응답이 `groupDeleted: false` 이고 그 뒤 C 판의 `listKeptPeers` 가 `r-b` 하나다. (5) 응답이 200 `{ status: 'left', groupDeleted: true }` 이고 `findGroup(G)` 이 null, `listMembers(G)` 가 비었으며, `listKeptPanels('r-b')` 가 판 하나(`reason` `left`, `viewerMemberNo` 2)이고 B 판·C 판의 `listKeptPeers` 가 모두 비었다. 두 결과 페이지에 `09.kept_area` 가 하나씩 있고 `kept_title` 이 `2027년 내 기준 그룹 상세`, `kept_group` 이 `2027년 2월 1일에 만든 그룹 · 내가 나온 그룹` 이며 그 안에 `09.all_left_notice`(`동료가 모두 떠나 보여 줄 궁합이 없어요.`)가 있고 `deep_member`·`axis_score`·`work_tips`·`open_button`·`buy_button` 이 없다. 두 판의 `state.kind` 가 `all_left` 다. 두 페이지에 `href` 가 `groupPath('ko', G)` 인 요소가 없고 `getResultGroupArea` 의 `links` 가 비었다. G 주소는 `no_group_notice` 만 보인다. 두 구매 행이 결제 확인·환불 시각 null·열람 시각 그대로이고 (2)·(4)·(5) 와 렌더 동안 환불 취소 포트 호출과 전역 `fetch` 호출이 0회다. `requestSinglePayment` 호출은 두 구매의 2회뿐이다.

### TC-fortune-calendar-087 혼자 남은 멤버의 나가기 확인 창은 그룹이 지워진다는 문장을 보이고 확인을 눌러야 요청이 나간다
verifies: AC-fortune-calendar-065, AC-fortune-calendar-074; oracle: widget

- 전제: `GROUP_PAGE_MESSAGES_KO.confirmLastNotice` 가 ADR-0007 6절 주석의 `지금 그룹에 나 혼자라 내가 나가면 그룹이 지워지고, 이 초대 링크로 더는 누구도 들어올 수 없어요.` 와 같은지 먼저 확인한다(화면 명세 3절 표가 정본이다, N절 9). `<GroupActions>` 를 (가) A 혼자인 그룹의 A 뷰(`isCreatorMember` 참, `isLastMember` 참, `viewerHasKeepablePurchase` 거짓)와 (나) 만든 사람이 나가 C 혼자 남은 그룹의 C 뷰(`isCreatorMember` 거짓, `isLastMember` 참, `viewerHasKeepablePurchase` 참)로 렌더한다. `fetch` 는 받은 요청을 세고 200 `{ status: 'left', groupDeleted: true }` 를 낸다.
- 동작: (가) `leave_button` → `confirm_cancel`, 다시 `leave_button` → `confirm_ok`. 새로 렌더해 `delete_button` → `confirm_cancel`. (나) `leave_button` → `confirm_ok`.
- 관측 결과: 두 경우의 나가기 창(`07.confirm_dialog`, `role="dialog"`, `aria-modal="true"`)에 `confirm_title` 다음 `confirm_last_notice` 가 있고 텍스트가 위 문장이며 `confirm_message`·`confirm_creator_notice` 가 없다. (나)의 창에는 `confirm_kept_notice`(`산 그룹 상세는 나간 때의 동료로 내 결과 페이지에 남아요.`)가 더 있고 (가)에는 없다. `confirm_cancel` 이 `confirm_ok` 보다 앞이다. 취소 때 요청 수 0 이고 초점이 `leave_button` 으로 돌아온다. 확인 때 `fetch` 가 `/api/groups/<id>/leave` 에 `POST` 로 1회 불렸다. (가)의 지우기 창에는 `confirm_message`(`지우면 모든 동료의 화면에서 이 그룹이 사라지고 되돌릴 수 없어요.`)가 있고 `confirm_last_notice` 가 없으며 요청 수 0 이다. (나)에는 `delete_button` 이 없다.

### TC-fortune-calendar-088 모듈 대체 없는 사람 입력의 소축 원값으로 그룹 점수가 나온다
verifies: AC-fortune-calendar-026, AC-fortune-calendar-050; oracle: integration

- 전제: Q-fortune-calendar-59 답(ADR-0007 2절 소축 값 옮기기·3절 리스크 `PersonSource.subAxes` 어댑터, N절 어댑터 task). 이 TC 만 `person-source` 를 모듈 대체하지 않는다. 기존 결과 저장의 시험 대역 자리(N절 4)에 그룹 픽스처 A·B·C 의 생년월일로 기존 결과 계산을 거친 결과 셋을 만든다. 그룹 저장소는 메모리 구현으로 멤버 A·B·C 그룹 G 를 seed 한다. 기준 시각 2026-12-31 23:59:59 KST 와 2027-01-01 00:00:00 KST, 단계 표지는 1절대로 연다.
- 동작: 실제 `getPersonSource()` 의 `subAxes` 를 세 결과마다 부른다. 같은 결과에 대해 기존 결과 계산이 낸 개인 소축 원값(TASK-0a 가 N절에 적는 기존 함수, N절 4)을 따로 얻는다. `workAxisScores(B, A)`·`workAxisScores(B, C)`·`overallWorkScore` 를 그 값으로 부른다. 두 기준 시각에 B 의 Cookie 헤더로 그룹 페이지(`ko`)를 렌더한다. 없는 결과 id 와 지운 결과에 `subAxes` 를 부른다.
- 관측 결과: 세 결과 모두 `subAxes` 가 null 이 아니고 `WORK_AXES` 의 모든 `subAxes` id 를 키로 가지며 모든 값이 유한하고 −2 이상 2 이하이고 id 마다 기존 결과 계산의 원값과 같다(옮긴 값 0~100 이 아니다). 점수 호출이 `SubAxisRangeError`·`MissingSubAxisError` 없이 끝나고 점수마다 0 이상 100 이하 정수다. 두 렌더 모두 A·C 카드마다 종합 점수가 보이고 그 값이 같은 두 사람의 `overallWorkScore` 와 같으며 두 시각에서 같다. 없는 결과와 지운 결과의 `subAxes` 는 null 이다. 이 TC 가 소축 원값을 지어낸 픽스처 없이 운영 경로의 점수를 본다는 것이 TC-fortune-calendar-032·058 과의 차이다(시험만 green 이고 운영에서 점수가 나오지 않는 일을 막는다).
````

### 2.3 비기능 검증·실행 환경·회귀 보존·Notes(원문 3·4·5·N절)

````text
## 3. 비기능 검증

NFR 은 TC, CI 체크(CIC), 수동 검증 가운데 하나로 덮는다. 수동이면 PRD 의 그 NFR 링크 줄에 `verification: manual` 과 `verification-reason` 을 적는다.

- NFR-fortune-calendar-01·02·05 는 아래 세 TC 가 `verifies` 로 잇고 측정한다. 세 TC 는 인수 테스트 경로 아래 있어 ADR-0008 7절의 CIC-0002(비필수 acceptance job)에서 돈다. ADR-0008 7절은 이 에픽 NFR 을 CIC 의 `checks` 로 잇지 않는다.
- NFR-fortune-calendar-03·04 는 PRD 링크 줄에 `verification: manual` 과 사유가 있다. 그 AC(044·045)는 2절 TC-fortune-calendar-052·053 의 운영 서명과 TC-fortune-calendar-054 의 도구 시험으로 덮는다. 두 서명은 Q-fortune-calendar-48 답대로 배포 뒤에 남기고 그때까지 S5 는 사람이 만든 면제(WVR)로 넘긴다.

### TC-fortune-calendar-082 같은 짝이 연속한 두 주에 같은 한 줄 운세를 보는 경우 0건을 결정론 시험이 보고한다
verifies: NFR-fortune-calendar-01, AC-fortune-calendar-042; oracle: integration

- 측정 방법: 테스트 파일 안에 세기 함수 `countRepeats(pick)` 를 둔다. `FIXTURE_PAIRS` 열일곱 짝마다 2026-01-05 주부터 `kstWeekKey(2035-12-31 12:00:00 KST)` 주까지 `nextWeekKey` 로 이어 `pick(pair, week)` 를 만들고 바로 앞 주와 견주어 같은 경우 수 n 과 비교 수 m 을 돌려준다. 측정은 `pick = (pair, week) => weeklyLine(computeWeeklyBasis(pair, week))` 로 부르고 `연속 주 같은 한 줄 운세: <n> / 비교 <m>` 한 줄로 출력해 n 으로 판정한다. 따로 `WEEKLY_LINE_POOLS[0]`·`[1]` 이 둘 다 비지 않고 교집합이 비었는지, 각 주의 한 줄 운세가 `WEEKLY_LINE_POOLS[weekOrdinal(week) % 2]` 에 드는지 본다. 대조군 둘은 같은 `countRepeats` 에 사전 길이와 ADR-0005 2절 식에 기대지 않는 시험용 `pick` 을 넣는다. (가) 모든 (짝, 주)에 같은 고정 문자열 `'__control__'` 을 낸다. (나) 2026-12-28 주와 2027-01-04 주에만 `'__control__'` 을 내고 나머지 주는 측정과 같은 `weeklyLine` 값을 낸다. 먼저 `'__control__'` 이 두 판 어디에도 없는지 확인한다.
- 기준값: n = 0. m 은 17 × (주 수 − 1) 과 같다(빠진 주 없이 돌았다는 확인). 2026-12-28·2027-01-04 처럼 해를 넘는 주 쌍이 비교에 든다. 대조군 (가)는 n = m 이다(세기가 같은 경우를 빠짐없이 센다는 확인). 대조군 (나)는 n = 17 이다. 고정 문자열을 낸 두 주 사이만 짝마다 한 번 같고, 그 앞뒤 비교는 판에 없는 문자열과 판 문자열이라 다르며, 나머지 비교는 측정의 n = 0 과 같아서다(해를 넘는 주 쌍도 세기에 든다는 확인).

### TC-fortune-calendar-083 로또 번호 관련 문구에서 금지 표현 0건을 문구 시험이 보고한다
verifies: NFR-fortune-calendar-02, AC-fortune-calendar-043; oracle: integration

- 측정 방법: `countBannedMatches(lottoCopySurfaces(), [...LOTTO_BANNED_PHRASES_KO, ...ADVICE_BANNED_PHRASES_KO])` 를 부르고 `금지 표현 일치: <count>` 와 `hits` 를 출력한다. `lottoCopySurfaces()` 의 `name` 에 로또 섹션 제목, 로또 아래 한 줄, 이번 주 상세 결제 화면 메시지 칸 전부(`periodCheckoutMessagesKo('week-deep', …)` 의 열한 칸), 담긴 것 설명, 사지 않은 주 소개가 모두 있는지 먼저 본다. TC-fortune-calendar-006 의 02 화면과 TC-fortune-calendar-009 의 연 뒤 렌더에서 뽑은 텍스트도 같은 목록으로 센다. 대조군: 표면 목록에 `LOTTO_BANNED_PHRASES_KO[0]` 을 담은 픽스처 문구 하나를 더해 다시 센다.
- 기준값: count = 0, 렌더 텍스트 일치 0. 대조군은 count = 1 이고 `hits[0].phrase` 가 넣은 표현이다. 대조 기록 전에는 `LOTTO_BANNED_PHRASES_KO` 가 UXDR-0006 2절의 여섯 표현(`행운 번호`·`당첨`·`확률`·`적중`·`분석으로 고른`·`운이 좋은 번호`)을 담는지 본다. 이 TC 결과는 ADR-0008 배포 순서 2 의 조건이다.

### TC-fortune-calendar-084 주간 열람 기록 표와 행 값에 생년월일이 0건이다
verifies: NFR-fortune-calendar-05, AC-fortune-calendar-046; oracle: integration

- 측정 방법: `sqliteD1()`(0006 까지 적용)에서 `pragma table_info(weekly_views)` 로 칸 목록을 읽어 `WEEKLY_VIEW_COLUMNS` 와 견주고, 칸 이름에 `birth`·`dob`·`born`·`hour`·`place`·`생년`·`출생` 이 드는 칸 수를 센다. 생년월일을 아는 `PAIR_X`(1995-03-04·1997-11-28)와 그룹 픽스처(A 1990-05-17·B 1988-11-02)의 궁합·결과·그룹 페이지를 `getWeeklyViewStore` 가 `createD1WeeklyViewStore(sqliteD1())` 을 내도록 대체해 렌더한 뒤 `select * from weekly_views` 의 모든 값에서 각 생년월일의 `YYYYMMDD`·`YYYY-MM-DD`·`YYMMDD` 꼴을 찾아 센다.
- 기준값: 칸이 `kind`·`target_id`·`week_start`·`first_viewed_at` 넷뿐이고 생년월일류 칸 0개, 값 일치 0건. 대조군으로 행이 셋(종류마다 하나) 이상 있어야 한다(기록이 비어 0 이 나오는 거짓 통과를 막는다).

## 4. 실행 환경

- 테스트 루트: widget·golden TC 는 `test/acceptance/fortune-calendar/`, integration TC 는 `integration_test/acceptance/fortune-calendar/` 에 둔다. 골든 파일은 `test/acceptance/fortune-calendar/__golden__/` 에 둔다. 이 두 루트는 ADR-0008 7절 CIC-0002 명령(`corepack pnpm test test/acceptance integration_test/acceptance`)과 pipeline 시험 실행기 규칙의 인수 테스트 디렉터리와 같다. Product `pipeline.yaml` 의 `trace.test_roots` 는 이 입력 사본에 없어 대조하지 못했다(N절 9).
- 인수 테스트 가르기: vitest 에는 태그가 없어 경로로 가른다. CIC-0002 가 위 두 경로를 돌리고 CIC-0001 은 `--exclude '**/acceptance/**'` 로 뺀다(ADR-0008 7절).
- 실행기: vitest. widget·golden TC 파일은 머리에 `// @vitest-environment jsdom` 을, integration TC 파일은 `// @vitest-environment node` 를 둔다. 공유 설정 파일 없이 테스트 파일 안에서 정한다.
- `server-only`: 테스트 파일에서 `vi.mock('server-only', () => ({}))` 로 빈 모듈로 바꿔 `person-source`·`now-source`·`deep-content`·`ownership`·`result-creator`·`payment-requester` 를 부를 수 있게 한다.
- 시간대: 테스트는 `TZ` 를 정하지 않는다. CI 실행기는 UTC, 로컬 게이트는 KST 로 같은 시험을 돌아 한쪽만 red 면 시간대 의존 결함이다(ADR-0008 7절). 모든 시각은 오프셋을 붙인 ISO 문자열로 만든다.
- 단계 표지: job 환경에 `FORTUNE_CALENDAR_PHASES` 가 없다. 테스트가 `release` 모듈 대체나 `process.env` 로 정하고 되돌린다.
- 시험 DB: TC-fortune-calendar-008·017·030·035·084·085 는 기존 시험 대역 `sqliteD1()`(0006 까지 적용된 메모리 SQLite, 새 의존성 없음)을 쓰고, TC-fortune-calendar-030·085 는 `createFileGroupStore(임시 디렉터리)`, TC-fortune-calendar-008·017 은 `createFilePurchaseStore(임시 디렉터리)` 로도 돈다(ADR-0006·0007 2절 구현마다 같은 판정). 다른 TC 는 메모리 구현이다.
- 도구 판: Node, vitest, React Testing Library, jsdom 판은 Source lockfile 과 기존 고정 판을 따른다. device_manual 확인은 데스크톱 Chrome 최신 안정판 한 대와 운영자 터미널로 한다.
- 외부 호출: 결제 대행사와 운영 저장소에는 닿지 않는다. `PaymentRequester` 와 환불 취소 포트는 스텁이고 전역 `fetch` 는 integration TC 에서 막고 센다. `periodCheckoutScreenElement` 는 렌더만 한다(ADR-0006 6절).

## 5. 회귀 보존

- open-to-unlock 인수 테스트 전부(TC-open-to-unlock-001~): luck-deep·match-deep 의 열기 전·열어보기·환불·결제 화면·약관 동작을 이 에픽은 바꾸지 않는다(ADR-0006 1절 제약, 4절 B). `/api/open-step/open`·`getReportView` 의 결과가 세 새 상품 행이 저장소에 함께 있어도 같아야 한다. 세 상품 행이 섞인 저장소로 그 TC 들을 다시 돌려 확인한다.
- ADR-0003 의 채우기 SQL·`listPurchaseTimes`·`backfillOpenedAt` 테스트: 두 상품 id 로 거르므로 세 상품 행에 열람 시각을 쓰지 않아야 한다(ADR-0006 N절).
- 기준 시각을 2026-09-06 으로 고정한 기존 결과·궁합 테스트: `now-source` 를 바꾸지 않으므로 기존 렌더 기대값 그대로 통과해야 한다(ADR-0005 2절). 단계가 닫힌 기본 환경에서 돌기 때문에 새 자리가 기대값에 끼지 않는다.
- 환불 스크립트 테스트(ADR-0002): 판정이 상품을 보지 않으므로 기존 기대값 그대로다. 진입점이 상품 id 를 거르다 세 id 를 더한 경우 기존 두 상품의 거르기 기대값은 그대로다.
- 서버 액션 `unlockReport`·`confirmPayment` 와 결제 복귀 경로의 기존 테스트: 두 기존 상품의 반환값 꼴과 리다이렉트 목적지가 바뀌지 않아야 한다. luck-deep·match-deep 의 `confirmPayment` 성공 반환값에 `redirectTo` 키가 생기지 않는다(Q-fortune-calendar-58 답은 세 상품 성공 때만 싣는다). 세 상품 분기만 더해진다.
- 기존 결과 지우기 테스트: `onResultDeleted` 를 부르는 줄이 더해질 뿐 결과·소유 쿠키 처리 기대값은 그대로다.
- 이관 테스트: 0006 은 `purchases` 다시 만들기(Q-fortune-calendar-55 답) 하나와 칸·표 추가를 한다. 다시 만들어도 0005 까지의 칸 이름·꼴·값과 행 수가 그대로이고 luck-deep·match-deep 행은 대상마다 한 행인 유일성이 그대로다(ADR-0008 1절·2절). 이 두 가지를 보는 저장소 시험(0006 적용 전후 `pragma table_info(purchases)`·색인·트리거 목록 견주기)은 ADR-0008 7절대로 `acceptance` 디렉터리 밖에 두어 필수 CIC-0001 에서 돌므로 이 계획의 TC 로 두지 않는다. 그 시험이 green 이어야 위 open-to-unlock TC 와 이 계획의 `sqliteD1()` 위 TC 가 기댈 바닥이 선다.
- open-to-unlock 의 AC-open-to-unlock-040 시험: 0006 의 두 칸 때문에 이 에픽 머지 뒤 red 가 된다. ADR-0008 7절·N절대로 TASK-0a 가 그 시험을 `sqliteD1UpTo(5)` 로 묶어 같은 PR 에 담고, CIC-0002 에서 open-to-unlock TC 가 다시 green 인지 본다. 시험의 뜻(문구 판 칸을 더하지 않음)은 그대로다.

## N. Notes

0. 2026-10-22 실행 첫 반복(입력 사본에 findings 없음). 지난 실행이 남긴 이 미추적 판을 고쳤다. (1) 그때 초안이던 결정 기록이 번호를 받아 입력 사본에 ADR-0005~0008·UXDR-0005~0008 로 들어왔으므로 남아 있던 임시 ID 참조(1절·N절의 ADR·UXDR 범위 끝)를 그 번호로 바꿨다. UXDR-0009(시안 원본을 Claude Design 캔버스로 옮김)은 화면·상태·문구를 바꾸지 않아 TC 기대값에 닿지 않는다. (2) Q-fortune-calendar-53 답으로 PRD 에 더해진 REQ-fortune-calendar-065 와 AC-fortune-calendar-074·075 를 TC-fortune-calendar-085·086 으로, 그 답을 따른 ADR-0007 의 마지막 멤버 확인 창(`isLastMember`·`confirm_last_notice`)을 TC-fortune-calendar-087 로 덮었다. (3) ADR-0007 6절에서 바뀐 꼴을 따랐다. `LeaveGroupResult` 의 `groupDeleted` 칸(TC-fortune-calendar-034·059·063), `GroupActionsProps.isLastMember`(TC-fortune-calendar-039·073). 그 밖의 기존 TC 는 멤버가 남는 나가기만 다뤄 REQ-fortune-calendar-065 로 기대값이 바뀌지 않는다는 것을 하나씩 확인했다(TC-fortune-calendar-036·063·071·072·076·078·079 의 그룹에는 나간 뒤에도 멤버가 남는다). 기존 TC 번호는 바꾸지 않았다. 새 TC 는 088 부터 쓴다.
1. (지난 실행) 그 실행의 첫 반복은 입력 사본에 findings 가 없었다(둘째 반복에서 고친 것은 10). 그보다 앞 실행이 남긴 미추적 판은 이 입력 사본에 없는 번호 붙은 ADR-0005~0008·UXDR-0005~0007 을 인용했고 그 뒤 승인된 PRD 의 AC-fortune-calendar-059~073 이 빠져 있었으며 AC-fortune-calendar-041·047·052 의 바뀐 문장을 따르지 않았다. 그래서 그때의 초안 결정 기록(지금의 ADR-0005~0008·UXDR-0005~0008)과 그때 PRD 로 다시 썼다. 승인된 적이 없는 판이라 TC 번호를 AC 순서로 새로 매겼다(2절 AC 순서, 3절 NFR). 기존 번호는 바꾸지 않는다.
2. `[S3]` 표지 질문의 답을 이렇게 반영했다. Q-fortune-calendar-38(결제 화면에 경계 표시를 두지 않고 결제 복귀가 산 기간을 보인다)은 TC-fortune-calendar-006(대상 줄 바로 다음이 금액 줄)과 TC-fortune-calendar-055·075(복귀 주소와 `paid_notice`)다. Q-fortune-calendar-39(같은 주·해 상세의 두 번째 결제는 구매자 문의를 기다려 환불)는 TC-fortune-calendar-017 이다. 두 답 모두 PRD 문장을 바꾸거나 새 AC 를 요구하지 않는다고 보았다. 결제 확인 문구는 AC-fortune-calendar-047 의 복귀 흐름, 중복 구매는 AC-fortune-calendar-014 의 환불 판정 아래에서 시험한다. Q-fortune-calendar-54(답: 중립값으로 승인하고 디자인 기준은 뒤에 따로 정함)는 색·글꼴 기준이라 이 계획의 오라클(Key·문구·순서·상태, 픽셀 비교 없음)에 닿지 않는다. Q-fortune-calendar-55(답: 0006 에서 구매 표를 다시 만들어 네 칸 유일 색인으로 바꿈)는 1절 구매 픽스처 규칙, TC-fortune-calendar-005·008·016·017, 5절 회귀 보존이다(N절 13). Q-fortune-calendar-56(답: 테스트 계획을 고치고 설계는 그대로)은 1절 결제 시작 전제와 구매 픽스처의 저장소 도우미 규칙, TC-fortune-calendar-005 다(N절 14). Q-fortune-calendar-57(답: 테스트 계획을 고치고 설계는 그대로)은 TC-fortune-calendar-010·013 이다(N절 15). Q-fortune-calendar-58(답: 성공 반환값에 복귀 주소)은 TC-fortune-calendar-017·055·075 다(N절 16). Q-fortune-calendar-59(답: 소축 원값을 `(v + 2) × 25` 로 0~100 에 옮김)는 1절 그룹 픽스처, TC-fortune-calendar-032·088 이다(N절 17).
3. 1절 날짜 기대값 표는 ADR-0005 2절 식으로 손계산했다. 일진식이 기존 사주 모듈과 다르면 ADR-0005 이 기존 모듈을 정본으로 고치기로 했으므로(3절 리스크) 그때는 표의 순번·일진·관계·주된 관계·좋은 날·판 안 순번 칸을 고친 식으로 다시 계산해야 한다. 개인 주 수·세운·십신 칸은 일진식과 상관없다.
4. ADR 6절에 없어 S4a TASK-0a 가 확인해 ADR N절에 적어야 TC 가 끝까지 닿는 것(엔지니어 확인 요청):
   - 기존 결과 지우기의 진입점(함수나 route). TC-fortune-calendar-036·066·071·076·078 은 AC 의 "지금의 결과 지우기" 를 `onResultDeleted` 와 `PersonSource` 대역으로 덮는다. 진입점이 정해지면 그 진입점으로 한 번 더 돌아 기존 경로가 `onResultDeleted` 를 부르는지(ADR-0007 3절 리스크)를 본다.
   - 기존 로캘 목록 상수(TC-fortune-calendar-050·051·070 의 "한국어가 아닌 지원 언어마다").
   - 세션 P 쿠키의 이름·값은 open-to-unlock 테스트 계획과 같은 출처를 쓴다.
   - 결제 복귀 `GET` 이 구매 행을 찾는 열쇠(ADR-0006 N절). 정해지기 전까지 TC-fortune-calendar-055·075 는 `periodReturnPath` 와 복귀 주소 인자의 페이지 렌더로 본다.
   - 환불 스크립트의 결제 취소 포트 이름과 대역 자리(ADR-0002 6절, 이 입력 사본 밖). TC 는 그 포트의 호출 수와 금액만 본다.
   - 기존 `confirmPayment` 가 부르는 결제 대행사 승인 호출의 대체 자리(ADR-0006 2절 같은 기간의 구매가 둘, 6절 `confirmPayment` 주석). TC-fortune-calendar-017 (나)가 그 호출 수를 센다. 정해지기 전까지 (나)는 `precheckPeriodPayment`·`confirmPeriodPayment` 의 반환값과 행 칸으로 판정한다. `confirmPayment` 의 `redirectTo`(TC-fortune-calendar-017 (나)·055 (마)·075 (가))도 이 대체 자리가 있어야 서버 액션을 끝까지 부를 수 있다. 그 전까지는 `periodConfirmRedirect` 값으로 판정하고 자리가 정해지면 서버 액션 반환값으로 한 번 더 돈다.
   - 결제 화면 클라이언트가 `redirectTo` 를 받아 `window.location.assign` 하는 컴포넌트(ADR-0006 6절 `PeriodConfirmPaymentActionResult` 주석). 6절에 그 컴포넌트 심볼이 없어 이 이동은 widget TC 로 단언하지 않았다. 심볼이 적히면 TC-fortune-calendar-006 옆에 `window.location.assign` 대역이 그 값 하나로 한 번 불리는지 보는 widget TC 를 더한다.
   - 기존 `unlockReport` 가 대상 확인에 읽는 궁합·결과 저장의 seed 자리(ADR-0006 2절 대상 존재). 1절 결제 시작 전제가 `m-fc-x`·`r-x` 를 그 자리에도 넣는다. TASK-0a 가 그 자리를 적기 전까지는 기존 open-to-unlock 인수 시험이 match-deep·luck-deep 대상을 넣는 길을 그대로 쓴다.
   - 기존 결과 계산이 결과 하나에 내는 개인 소축 원값(-2~+2)을 읽는 함수와 기존 소축 id 목록(ADR-0007 N절). TC-fortune-calendar-088 이 `PersonSource.subAxes` 어댑터 값과 그 함수 값을 id 마다 견준다. 결과를 만드는 자리는 아래 `ResultCreator` 항목과 같은 대역 자리를 쓴다.
   - `ResultCreator` 실제 구현으로 들어오기를 끝까지 돌리는 시험은 기존 결과 저장이 메모리 대역을 받는지에 달렸다. 지금은 대역으로 쓰고(1절 공통 규칙), TASK-0a 가 대역 자리를 적으면 TC-fortune-calendar-029 하나를 실제 구현으로 한 번 더 돈다.
5. 상류 확인 요청(엔지니어, 제안 표지 `[S3]`): ADR-0005 2절은 `YEAR_FORTUNE_LINES` 와 `WEEKLY_LINE_POOLS` 의 자리 식을 적었지만 `YEAR_MATCH_LINES`·`WORK_YEAR_LINES`·`WORK_TIP_LINES` 의 자리 식은 "무리 둘과 개인년 수(합의 reduce)로 고른다" 까지만 적었다. AC-fortune-calendar-049·050·052·073 의 골든 문자열을 손계산 자리로 고정하려면 판 안 순번 식(예: `(groupIndex(gA) * 5 + groupIndex(gB)) * 9 + (reduce(PYa + PYb) − 1)` 을 사전 길이로 나눈 나머지)이 필요하다. 선택지: ADR-0005 2절에 세 사전의 순번 식을 적는다 / 지금처럼 함수 값·사전 소속·연도 머리·해마다 다름으로만 판정한다. 식이 나오기 전까지 TC-fortune-calendar-057·058·060·081 은 뒤쪽으로 판정한다. TC-fortune-calendar-057 의 두 해 문장이 다르다는 단언은 `PAIR_X` 의 2026·2027 무리(a output·b peer 두 해 같음)와 개인년 합(3·5)이 다르다는 것에 기대므로 식이 개인년 합을 쓰지 않으면 이 단언을 고쳐야 한다. TC-fortune-calendar-060·081 의 두 해 요령이 다르다는 것은 테스트가 전제로 먼저 확인한다.
6. 상류 확인 요청(엔지니어, 제안 표지 `[S3]`): ADR-0006 2절과 UXDR-0007 2절은 그룹 상세 결제 화면에 noindex 를 단다고 했지만 ADR-0006 6절에는 그 값을 내는 심볼(결제 화면 route 의 `generateMetadata` 나 본문이 직접 내는 meta)이 없다. `periodCheckoutScreenElement` 는 요소만 돌려주어 프레임워크 metadata 를 담지 않는다. 선택지: 결제 화면 route 의 `generateMetadata` 시그니처를 6절에 적는다 / `PeriodCheckoutBlock` 이 group-deep 일 때 `<meta name="robots" content="noindex">` 를 본문에 낸다고 적는다. AC-fortune-calendar-035 가 요구하는 것은 그룹 페이지·들어오기 페이지 두 곳이라 지금 TC-fortune-calendar-043 으로 AC 는 덮인다.
7. `baseline: green` 은 TC-fortune-calendar-025·050 두 개에만 붙였다. 둘 다 이 에픽 전 코드의 렌더를 골든으로 남기고 같은지 보는 TC 라 작성 직후 green 이다. TC-fortune-calendar-025 가 green 이 아니면(기존 luck-deep·match-deep 생성이 시계를 읽으면) ADR-0005 3절 리스크대로 TASK-0a 가 먼저 고쳐야 한다. 그 밖의 TC 는 새 Key·새 함수·새 경로를 단언하거나 대조군으로 새 자리가 보여야 한다고 적어 작성 직후 red 다. TC-fortune-calendar-024·051·057 처럼 "바뀌지 않음" 을 보는 TC 도 새 자리를 보는 대조군 단언 때문에 red-first 가 성립한다.
8. 멤버가 0명이 된 그룹에 들어오기는 Q-fortune-calendar-53 답(REQ-fortune-calendar-065)으로 정해져 TC-fortune-calendar-085 (라)·(사)가 덮는다. ADR-0007 N절의 남은 상류 확인 요청(새 페이지의 첫 로딩 표시)과 디자이너 확인 요청(동료 0명이고 지금 해 구매가 열기 전이면 `all_left`)은 AC 가 그 경우를 정하지 않아 TC 로 단언하지 않았다. 답이 나와 동작이 정해지면 TC-fortune-calendar-037·071 옆에 TC 를 더한다.
9. 이 입력 사본에는 화면 명세(UX-fortune-calendar-01~09)와 Product `pipeline.yaml` 이 없다. 문구 기대값은 UXDR-0005~0008 과 ADR-0006·0007 6절 메시지 주석에 글자로 나온 것만 적었고 그 밖의 문구는 메시지 상수(`periodDeepMessagesKo`·`GROUP_PAGE_MESSAGES_KO` 등)와 견준다. 화면 명세 3절 표와 다르면 화면 명세가 정본이고 TC 의 문구 상수를 고친다. 테스트 루트가 `trace.test_roots` 와 다르면 4절을 고친다.
10. (지난 실행) 둘째 반복에서 findings 지문 TC-fortune-calendar-082|design-engineer-02 를 고쳤다. 이전 대조군(두 판을 합친 한 목록에서 같은 식으로 고르기)은 ADR-0005 2절 식에서 같은 해 안 연속 주의 판 안 순번 차가 늘 9로 나눈 나머지 1이라, 목록 길이가 3의 배수면 해를 넘는 비교에서만 같은 문장이 나올 수 있었다. 그래서 올바른 구현에서도 n > 0 이 보장되지 않았다. 지금 대조군 둘은 사전 길이와 그 식에 기대지 않는 고정 문자열 `pick` 이라 기대값이 n = m 과 n = 17 로 정확히 정해진다.
11. AC 마다 TC 가 하나 이상 있다(AC-fortune-calendar-001~075 전부). NFR-fortune-calendar-01·02·05 는 3절 TC, 03·04 는 PRD 의 `verification: manual` 이다. PRD 문장을 바꾸거나 새 AC 를 요구하는 상류 결함은 찾지 못했다.
12. (지난 실행) 셋째 반복에서 findings 지문 셋을 고쳤다. TC-fortune-calendar-004|design-engineer-02 와 TC-fortune-calendar-059|design-engineer-02: 열기 전 경우의 열어보기는 ADR-0006·0007 대로 200 과 본문을 돌려주고, 그룹 나가기·지우기는 굳히기에서 `loadGroupDeepBody` 를 부르므로 "모든 응답 0건" 과 "열어보기 전 호출 0회" 가 올바른 구현에서 지켜질 수 없었다. 1절에 호출 격리 규칙(경우·세션·경로마다 저장소를 새로 seed)을 두고, 열기 전 경우의 열어보기 응답을 금지 목록 단언에서 빼고 상태만 보며, 읽기 감시 0회는 열어보기·나가기·만든 사람의 지우기 밖의 호출에만 단언했다. 지우기·나가기 뒤 결과 페이지는 차례가 정해진 묶음으로 따로 돈다. TC-fortune-calendar-060 도 같은 route handler 넷을 차례로 부르므로 같은 격리를 적었다. TC-fortune-calendar-051|design-engineer-02: 골든 비교를 골든과 같은 대상(`m-fc-x`·`r-x`)에 이 에픽 상품 행 하나만 둔 경우 넷의 세션 O 렌더로 좁히고, 세션 P 렌더와 `r-b` 렌더는 새 Key 부재·금지 목록·읽기 감시만 단언한다.
13. 2026-10-23 실행 첫 반복(입력 사본에 findings 없음). S4b TASK-0a 가 spec_gap 으로 멈춘 구매 표 제약에 `[S3]` 표지 질문 Q-fortune-calendar-55 답(표 다시 만들기)이 나와 ADR-0006·0008 이 바뀌었고, 이 판은 그 변경과 ADR-0006 N절의 테스트 계획 확인 요청을 따랐다. (1) TC-fortune-calendar-017 은 같은 주에 결제 확인·환불 안 된 구매 둘을 전제로 두었는데 유일 색인 뒤에는 어느 저장소도 그런 두 행을 담지 못한다. 그래서 두 번째 시작이 `reused` 로 같은 주문 id 를 받고 두 번째 확인이 `precheckPeriodPayment` 의 `already_settled` 로 승인 없이 끝나는 꼴로 다시 썼다. 번호와 제목줄 자리는 그대로 두고 제목과 `verifies` 에 AC-fortune-calendar-005(단건 결제 요청)를 더했다. (2) TC-fortune-calendar-008 의 결제 확인 전 경우를 `reused`(같은 행·같은 주문 id), 환불된 경우를 `created`(새 행) 로 나눠 단언하고 환불 뒤 다시 산 행이 열기 전 표시로 보이는 것까지 본다(AC-fortune-calendar-006 의 환불 뒤 다시 사기). 두 TC 는 메모리·D1·파일 저장소 세 구현으로 돈다. (3) TC-fortune-calendar-005 에 주문 id 가 구매 id 라는 단언을 더했다. (4) TC-fortune-calendar-016 의 두 번째 열기 전 구매를 새 저장소에 두게 고쳤다(TC-fortune-calendar-026·064 가 이 동작을 따른다). (5) 1절 구매 픽스처에 같은 기간 환불 안 된 행은 한 seed 에 하나라는 규칙을 두고, 나머지 TC 의 seed 를 하나씩 보았다. 그룹 상세 구매가 둘인 TC(TC-fortune-calendar-068·086)는 그룹이나 멤버가 달라 색인에 걸리지 않고, TC-fortune-calendar-080 의 대조군은 따로 둔 상태다. (6) 5절에 `purchases` 다시 만들기의 회귀 범위와 AC-open-to-unlock-040 시험의 처리를 적었다. 답은 저장 방식이라 PRD 문장을 바꾸거나 새 AC 를 요구하지 않는다고 보았다(ADR-0006 N절과 같은 판단). 새 TC 번호는 쓰지 않았다. 다음 새 TC 는 088 부터다.
14. 2026-10-23 둘째 실행 첫 반복(입력 사본에 findings 없음). S4b TASK-3 PR #129 가 needs_human 으로 멈춘 결제 시작 전제에 `[S3]` 표지 질문 Q-fortune-calendar-56 답(테스트 계획을 고치고 설계는 그대로)이 나왔고, ADR-0006 2절 판정 차례·대상 존재와 N절의 테스트 계획 확인 요청을 따랐다. (1) TC-fortune-calendar-005 는 단계 표지를 열지 않고 `started` 를 기대했는데 판정 차례상 `not_released` 가 먼저다. 전제에 `week` 단계를 열고 있는 궁합 `m-fc-x` 를 적었고, 단계를 닫은 같은 요청이 `not_released`·결제 요청 0·행 0 인 것을 더 단언한다. 결제 확인 전 행은 `listPeriodPurchases`·`findById` 로 읽고 `findPeriodPurchase` 가 null 인 것을 본다. (2) 1절에 결제 시작 전제(단계를 연다, 있는 대상만 쓴다, 없는 대상의 `started` 는 판정 근거가 아니다)를 두어 `startPeriodPurchase` 를 바로 부르는 다른 TC(008·017·022·055·061·068·072·075·085·086)도 같은 전제를 따르게 했다. 이 TC 들은 이미 단계가 열린 동작과 있는 대상을 썼으므로 기대값은 바뀌지 않는다. TC-fortune-calendar-051 의 `not_korean` 은 판정 차례상 단계 표지보다 앞이라 그대로다. (3) 1절 구매 픽스처에 저장소 메서드로 행을 넣는 도우미(`seedPeriodRowsThroughStore`)가 결제 확인 전 행을 `findPeriodPurchase` 로 다시 읽지 않고, 결제 확인 뒤에만 그것으로 읽는다는 규칙을 두었다. 계획 안에서 `findPeriodPurchase` 를 결제 확인 전 행에 쓰는 TC 는 없다(TC-fortune-calendar-008 (다)는 확인 뒤 읽는다). (4) N절 4 에 `unlockReport` 대상 확인 저장의 seed 자리를 엔지니어 확인 항목으로 더했다. 답은 시험 전제와 도우미 규칙이라 PRD 문장을 바꾸거나 새 AC 를 요구하지 않는다. 새 TC 번호는 쓰지 않았다. 다음 새 TC 는 088 부터다.
15. 2026-10-24 실행 첫 반복(입력 사본에 findings 없음). S4b TASK-6 워커가 needs_human 으로 멈춘 이번 주 상세 스냅숏의 로또 꼴에 `[S3]` 표지 질문 Q-fortune-calendar-57 답(테스트 계획을 고치고 설계는 그대로)이 나왔고, ADR-0006 2절 스냅숏 꼴(`PeriodDeepBody` JSON, 로또는 `LottoLine` 숫자 배열, 화면 글자는 `DeepBody` 가 `formatLottoLine` 으로 그림)과 N절의 테스트 계획 확인 요청을 따랐다. (1) TC-fortune-calendar-010 은 스냅숏 JSON 의 본문이 화면에 그린 문자열과 같기를 단언해 로또 글자를 JSON 안에서 찾게 읽혔다. 스냅숏을 `JSON.parse` 해 상세 풀이·데이트 코스는 문자열로, `sections.lotto` 는 각 줄을 `formatLottoLine` 한 글자가 렌더한 `lotto_line` 다섯과 순서까지 같은지로 견주고 `lottoLines` 숫자와도 견주게 고쳤다. 스냅숏 JSON 안에서 화면 글자를 찾지 않는다고 적었다. (2) TC-fortune-calendar-013 의 "함수 값과 같다" 도 숫자 배열을 `formatLottoLine` 한 글자와 견준다고 적었다. 그 밖에 스냅숏을 읽는 TC(TC-fortune-calendar-023 의 null 아님)는 꼴에 기대지 않아 그대로다. 1절 본문 금지 목록의 JSON 배열 꼴(`[3,11,19,24,32,41]`)은 이 꼴과 맞는다. 답은 시험 단언의 꼴이라 PRD 문장을 바꾸거나 새 AC 를 요구하지 않는다. 새 TC 번호는 쓰지 않았다. 다음 새 TC 는 088 부터다.
16. 2026-10-24 둘째 실행 첫 반복(입력 사본에 findings 없음). S4b TASK-7 독립 검토가 차단한 PC 팝업 결제 뒤 결제 화면에 머무는 결함(REQ-fortune-calendar-042)에 `[S3]` 표지 질문 Q-fortune-calendar-58 답(성공 반환값에 복귀 주소를 싣고 테스트 계획을 고침)이 나왔고, ADR-0006 2절 결제 확인 서버 액션의 복귀 주소·6절 `periodConfirmRedirect`·`PeriodConfirmPaymentActionResult` 와 N절의 테스트 계획 확인 요청을 따랐다. (1) TC-fortune-calendar-017 (나)는 첫 `confirmPayment` 반환값이 `{}` 가 아니라 `{ redirectTo }` 이고 그 값이 산 주 상세 자리 주소(`periodReturnPath`·`periodConfirmRedirect` 와 같은 값, 같은 사이트 경로, 본문·생년월일 없음)인지, 둘째 호출(`already_settled`)에는 `redirectTo` 가 없는지 본다. (2) TC-fortune-calendar-055 에 (마)를 더해 경계를 넘긴 세 상품 결제를 서버 액션으로 확인해도 `redirectTo` 가 결제 복귀 주소와 같고 그 주소의 렌더가 같은 `paid_notice` 를 보이는지 본다. (3) TC-fortune-calendar-075 (가)에 그룹 밖 결제 확인의 `redirectTo` 가 남은 판 표지 주소인지 더했다. (4) 5절에 기존 두 상품의 반환값에 `redirectTo` 가 생기지 않는다고 적었다. (5) N절 4 에 서버 액션을 끝까지 부를 대체 자리와 결제 화면 클라이언트 이동 컴포넌트를 엔지니어 확인 항목으로 더했다. UXDR-0005 N절과 화면 명세 02·04·08 5절은 새 화면·문구가 없다고 적어 문구 기대값은 바뀌지 않는다. 답은 반환값 꼴이라 PRD 문장을 바꾸거나 새 AC 를 요구하지 않는다(AC-fortune-calendar-047 이 이미 결제 복귀의 산 기간을 본다). 새 TC 번호는 쓰지 않았다. 다음 새 TC 는 088 부터다.
17. 2026-10-28 실행 첫 반복(입력 사본에 findings 없음). S4b TASK-11 PR #130 워커가 needs_human 으로 멈춘 소축 값 범위에 `[S3]` 표지 질문 Q-fortune-calendar-59 답("0~100 으로 옮김")이 나왔고, ADR-0007 2절 소축 값 옮기기(`subAxisPercent(v) = (v + 2) × 25`, 반올림은 축 평균에 한 번, 범위 밖·유한하지 않은 값은 `SubAxisRangeError`)·3절 리스크 두 줄·6절 `work-axes.ts`·N절 어댑터 task 와 ADR-0005 6절 `SubAxisValues`(원값 -2~+2)를 따랐다. (1) 1절 그룹 픽스처는 `SubAxisValues` 에 0~100 축 값을 바로 채웠는데 지금 꼴은 원값이다. 같은 축 값이 나오도록 원값(`축 값 / 25 − 2`)으로 바꿔 적었다. 옮긴 축 값이 그대로라 축 점수·종합 점수 기대값(1절)과 그것에 기대는 TC(032·058·060·061·073·081 등)의 기대값은 바뀌지 않는다. (2) TC-fortune-calendar-032 가 네 사람의 축 값을 먼저 확인하고, `subAxisPercent` 의 끝점·반올림 없음·범위 밖 오류, 평균에 한 번만 반올림하는 것(소축마다 먼저 반올림하면 값이 달라지는 입력), 원값 범위 밖 소축의 `SubAxisRangeError` 를 본다. 이전의 0~100 시험용 소축 값(80·81, 10·10·11)은 원값 꼴이 아니라 뺐다. 0.5 올림은 정수 축 점수의 종합(B 와 D 81.5 → 82)으로 보고, 소축 원값으로는 옮긴 값이 정확히 x.5 인 이진 부동소수가 없어 보지 않는다. (3) 답의 발단(시험 대체로만 채워져 운영에서 점수가 나오지 않음)을 막도록 `person-source` 를 대체하지 않는 TC-fortune-calendar-088 을 더했다. ADR-0007 3절이 S4a 어댑터 task 의 시험으로 둔 것과 같은 것을 인수 시험에서도 AC-fortune-calendar-026·050 아래로 본다. 기존 소축 원값을 읽는 함수 이름은 N절 4 에 엔지니어 확인 항목으로 더했다. 답은 계산식과 task 이라 PRD 문장을 바꾸거나 새 AC 를 요구하지 않는다(AC-fortune-calendar-026 이 이미 "S3 가 정한 묶음식" 의 골든 값을 본다). release.json 은 `target: none`·`analytics: null`·스모크 없음이라 지표 이벤트(EVT)·`observes`·`web-path`·스모크 `tc` 를 둘 것이 없다. analytics-spec 과 hypothesis 는 이 입력 사본에 없다. 다음 새 TC 는 089 부터다.
````

S4a 계획 세션 메모: 원문 N절 9 는 S3 입력 사본에 화면 명세가 없었다고 적었다. S4a 입력 사본에는 화면 명세 01~09 가 있어 그 3절 문구 표와 4절 Key 표를 `context/TASK-5.md` 에 옮겼다. 원문 N절 9 의 규칙대로 화면 명세가 문구의 정본이다.
