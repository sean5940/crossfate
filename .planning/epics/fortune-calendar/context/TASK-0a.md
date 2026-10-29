<!-- template: null -->
---
doc-type: task-context
template-version: null
created: 2026-10-23
last-reviewed: 2026-10-28
status: active
epic-key: fortune-calendar
task-id: TASK-0a
input-docs:
  - .planning/epics/fortune-calendar/brief.md
related:
  - .planning/epics/fortune-calendar/tasks/TASK-0a.md
  - .planning/epics/fortune-calendar/context/TASK-0b.md
  - .planning/epics/fortune-calendar/context/TASK-5.md
supersedes: null
superseded-by: null
---

# TASK-0a 맥락: 승인된 설계(ADR-0005·0006·0007·0008)의 결정·공개 API 시그니처·CI 체크 원문

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 승인된 S3 묶음의 ADR 네 개에서 결정 절(2절)과 공개 API 시그니처 절(6절), ADR-0008 의 CI 체크 절(7절)을 원문 그대로 옮긴 사본이고, S4a 계획 세션이 Source 를 읽어 본 것과 TASK-0a 가 확인할 목록을 덧붙인다. TASK-0a 와 모든 구현 task(TASK-1~17·22), QA task TASK-18~21 이 이 파일을 설계 정본의 사본으로 읽는다. 원문과 이 사본이 다르면 원문(Product)이 이긴다. ADR 이 인용하는 ADR-0001~0004 는 open-to-unlock 의 설계이고 그 사본은 `.planning/epics/open-to-unlock/context/TASK-0a.md` 에 있다.

## 1. 출처

| Product 경로 | 입력 사본 sha256 | brief.md 승인 blob |
|---|---|---|
| decisions/adr/0005-kst-period-and-deterministic-content.md | 89b61f91a9dd2a94a65922d997eaa4988e4d58c9a79f97628874481ba61e4aa7 | 이번 판 S3 재승인 blob(brief.md 참조. 앞 판 사본 sha256 a52223ce…) |
| decisions/adr/0006-period-products-and-open-step.md | ad7fbd73213f44c0bb4b2ff219b7522b32b85d8bf50685b657785fe609b6f49d | 2026-10-24 둘째 판 S3 재승인 blob(앞 판 사본 sha256 6c4355c1…) |
| decisions/adr/0007-work-group.md | 389669e4e615bb63149fc52bcfc2d208a7cb67b8ee2b9452dccead112c70ca13 | 이번 판 S3 재승인 blob(brief.md 참조. 앞 판 사본 sha256 e21f9623…) |
| decisions/adr/0008-weekly-views-and-deployment.md | 716fdda046f50d02b00749db863f23b0c952b949b57340413db4bafdc03a4e60 | 이번 판 S3 재승인 blob(brief.md 참조. 앞 판 사본 sha256 11b9b217…) |

2026-10-28 판: Q-fortune-calendar-59 답("0~100 으로 옮김")으로 ADR-0007 은 2절 일하는 방식 축에 「소축 값 옮기기」 항목이 들고 「한 사람의 축 값」 항목이 바뀌었으며, 6절 `work-axes.ts` 에 `SUB_AXIS_RAW_MIN`·`SUB_AXIS_RAW_MAX`·`SubAxisRangeError`·`subAxisPercent` 가 들고 `workAxisValue` 주석이 바뀌었다. 3절 리스크에 어댑터 몸체와 원값 범위 두 줄이 들었다(이 사본에 3절은 없다. 어댑터 task TASK-22 가 그 시험을 V 로 둔다). ADR-0005 는 6절 `SubAxisValues`·`PersonSource.subAxes` 주석만 바뀌었다(원값 -2~+2, 몸체를 채우는 일은 따로 둔 task). ADR-0008 은 7절이 바뀌었다(CIC-0002 에 인수 테스트 JSON 리포트와 업로드 단계, 운영 항목, 배포 명세 `release.json` 줄. 이 변경은 epic root 의 59e64ef 로 이미 들었다). ADR-0006 은 그대로다. 이 사본은 2·3·4절의 바뀐 곳을 옮겼다.

2026-10-24 둘째 판: Q-fortune-calendar-58 답으로 ADR-0006 은 1절·2절 결제 복귀 아래 「결제 확인 서버 액션의 복귀 주소」 항목·5절·6절 `periodConfirmRedirect`·`confirmPayment` 주석·`PeriodConfirmPaymentActionResult`·결제 복귀 route 주석·N절이, ADR-0008 은 7절 CIC-0002 「이 에픽에서 덮는 것」 끝 문장이 바뀌었다. 결제 시작·확인 차례와 기간 키 규칙은 그대로다. 이 사본은 2·6·7절의 바뀐 곳을 옮겼다.

앞 2026-10-24 판: Q-fortune-calendar-57 답으로 ADR-0006 은 1절·2절 열람 스냅숏의 스냅숏 꼴 한 항목·5절·6절 `getDeepSnapshot`·`putDeepSnapshot`·`DeepBody` 주석·N절이, ADR-0008 은 7절 CIC-0002 「이 에픽에서 덮는 것」 끝 문장이 바뀌었다. 결정은 둘 다 그대로다. 이 사본은 2·6·7절의 바뀐 곳을 옮겼다.

## 2. 결정 원문

### 2.1 ADR-0005 2절 Decision

```text
**결정**: 기간 판정은 고정 오프셋 산술 모듈 `kst-period.ts` 하나가 맡고, 이번 주 근거·한 줄 운세·상세 풀이·데이트 코스·로또 번호·올해 운세·올해 상세·그해 문장·같이 일하는 요령의 그해 문장은 모두 (사람 입력, 주 또는 해) 만 받는 순수 함수로 만들며, 페이지는 따로 된 모듈 `now-source.ts` 의 `getNow()` 로 기준 시각을 한 번 읽어 넘긴다.

부연:

- 기간 키. 주는 그 주 월요일의 KST 날짜 문자열 `YYYY-MM-DD`(`WeekKey`), 해는 KST 연도(`number`, 저장할 때는 `'YYYY'`)다. `kstWeekKey(at)` 은 `at + 9시간` 의 UTC 날짜에서 요일을 빼 월요일을 구한다. 2026-10-18T14:59:59Z 는 `2026-10-12`, 2026-10-18T15:00:00Z 는 `2026-10-19` 다(AC-fortune-calendar-001). `kstYear(at)` 은 `at + 9시간` 의 UTC 연도다(AC-fortune-calendar-016). `Date` 의 지역 시간 메서드를 쓰지 않는다.
- 기준 시각. 페이지·opengraph 이미지·route handler 는 요청마다 `getNow()` 를 한 번 부르고 그 값을 아래 함수에 넘긴다. 콘텐츠 함수는 시계를 읽지 않는다. `now-source.ts` 는 ADR-0001 의 `report-content-source.ts` 와 같은 까닭으로 따로 된 모듈이라 테스트가 `vi.mock` 으로 바꾼 값이 페이지 렌더까지 닿는다. 기존 시험의 2026-09-06 고정은 이 모듈을 바꾸지 않으므로 기존 렌더에 영향이 없고, 새 영역을 보는 시험은 이 모듈을 바꿔 기준 시각을 준다. 결제 시작·결제 확인·열어보기처럼 시각을 저장하는 처리는 ADR-0001 의 `Clock` 을 deps 로 받는다(ADR-0006).
- 사람 입력. 콘텐츠 함수는 `FortunePerson`(양력 생년월일과 일간) 만 받는다. 일간과 개인 소축 값은 기존 결과 계산에서 읽어 오고(`person-source.ts` 포트), 이 에픽은 일간을 다시 계산하지 않는다. 출생 시각 경계(자시) 처리는 기존 계산을 그대로 따른다.
- 그 주의 날 기운(REQ-fortune-calendar-002, AC-fortune-calendar-002):
  - 일진: 날짜 d 의 율리우스 일수 JDN 에 대해 육십갑자 순번 `(JDN + 49) mod 60`(0 이 갑자)이고 천간은 순번 mod 10, 지지는 순번 mod 12 다. 2000-01-01 은 무오(54)다. 기존 사주 모듈에 일주 함수가 있으면 S4a TASK-0a 가 2026-10-12~2026-10-25 열네 날로 두 값을 대조하고, 다르면 이 절을 먼저 고친다.
  - 관계: 그날 천간이 각 사람의 일간과 맺는 십신을 다섯 무리(`peer` 비겁, `output` 식상, `wealth` 재성, `officer` 관성, `resource` 인성)로 묶은 값이다. 오행 상생(목→화→토→금→수→목)과 상극(목→토→수→화→금→목)으로 판정한다. 같은 오행이면 `peer`, 그날이 나를 생하면 `resource`, 내가 그날을 생하면 `output`, 그날이 나를 극하면 `officer`, 내가 그날을 극하면 `wealth` 다.
  - 그 주의 주된 관계(`dominantA`·`dominantB`)는 7일 가운데 가장 많이 나온 무리이고, 같으면 `resource`·`peer`·`output`·`wealth`·`officer` 순으로 앞선 것이다.
  - 좋은 날(`bestDay`)은 날마다 두 사람의 무리 점수(`resource` 2, `peer` 1, `output` 1, `wealth` 0, `officer` -1)를 더한 값이 가장 큰 날이고 같으면 이른 날이다.
- 개인 주 수(용어집 personal_week_number): 그 주 월요일 M 의 KST 연도 Y 에 대해 개인년 수 `PY = reduce(digitSum(생월) + digitSum(생일) + digitSum(Y))`, 주 번호 `w = floor((M 의 그해 일차 - 1) / 7) + 1`(1~53), 개인 주 수 `reduce(PY + w)` 다. `reduce` 는 한 자리(1~9)가 될 때까지 자릿수를 더한다. 마스터 수(11·22)를 두지 않는다.
- 이번 주 한 줄 운세(REQ-fortune-calendar-013, NFR-fortune-calendar-01): 문장 사전은 서로 겹치는 문자열이 없는 두 판 `WEEKLY_LINE_POOLS[0]`·`[1]` 이다. 주 순번 `weekOrdinal(week)`(1970-01-05 주가 0)의 홀짝으로 판을 고르고, 판 안 순번은 `(groupIndex(dominantA) * 5 + groupIndex(dominantB)) * 81 + (pwA - 1) * 9 + (pwB - 1)` 을 판 길이로 나눈 나머지다. 연속한 두 주는 홀짝이 달라 서로 다른 판에서 고르므로 같은 문자열이 될 수 없다. 이 성질은 픽스처와 상관없이 성립하고, 결정론 시험(AC-fortune-calendar-042)은 그 결과를 잰다. 두 판이 겹치지 않는다는 것은 사전 단위 시험이 따로 본다.
- 상세 풀이: 두 사람의 주된 관계와 개인 주 수, 좋은 날의 요일을 문장 틀에 넣어 만든다. 틀과 낱말은 사전 `weekly-dictionary.ts` 에 둔다.
- 데이트 코스(REQ-fortune-calendar-012, AC-fortune-calendar-012): `DATE_COURSE_DAYS`(요일 일곱), `DATE_COURSE_PARTS`(오전·오후·저녁), `DATE_COURSE_PLACE_KINDS`(오행마다 둘, 열 개), `DATE_COURSE_ACTIVITIES`(장소 종류마다 셋) 네 목록에서 고른다. 시간대는 `bestDay` 의 요일과 `DATE_COURSE_PARTS[(pwA + pwB) mod 3]`, 장소 종류는 `bestDay` 일진 천간의 오행 두 칸 가운데 `(pwA + pwB) mod 2` 째, 활동은 그 장소 종류의 셋 가운데 `groupIndex(dominantA) mod 3` 째다. 문장은 `<시간대> · <장소 종류> · <활동>` 하나다(UX-fortune-calendar-01 3절 틀). 지역 입력과 상호명 칸이 없다. 근거만 다르고 고른 값이 다른 입력 쌍은 `bestDay` 나 개인 주 수가 다른 두 사람 쌍으로 생긴다.
- 로또 번호(REQ-fortune-calendar-010·011, AC-fortune-calendar-010·011): 근거 값과 상관없이 궁합 아이디와 주만으로 만든다. 씨앗 문자열 `fortune-calendar/lotto/v1|<matchId>|<week>` 를 xmur3 32비트 해시로 접어 sfc32 의사난수기에 넣고, 줄마다 1~45 배열을 부분 Fisher–Yates 로 섞어 앞 6개를 오름차순으로 적는다. 앞서 나온 줄과 같으면 그 줄을 버리고 다시 뽑는다. 다섯 줄이 될 때까지 같은 난수열을 이어 쓴다. 보안 난수가 아니고 결제 판정에 쓰지 않는다. 같은 입력이면 어느 런타임에서나 같은 다섯 줄이 같은 순서로 나온다. 화면 글은 번호마다 ` · ` 로 나눈 한 줄이다(UXDR-0006).
- 올해 운세(REQ-fortune-calendar-017, AC-fortune-calendar-017): 세운은 양력 해 Y 의 연주 `(Y - 4) mod 60` 이고 그 천간이 일간과 맺는 십신(열 가지)과 개인년 수 `PY(Y)` 로 사전 `YEAR_FORTUNE_LINES[tenGod][PY - 1]` 을 고른다. 문장은 `<Y>년은 …` 로 연도를 담는다. 2026 은 병오, 2027 은 정미다.
- 올해 상세(REQ-fortune-calendar-018·019): 섹션 셋 `올해의 큰 흐름`·`달마다 흐름`·`올해의 조언` 이다. 큰 흐름은 세운 십신과 개인년, 달마다 흐름은 1~12월 개인월 수 `reduce(PY + m)` 마다 한 줄, 조언은 세운 십신 무리의 사전 문장이다. 목차·담긴 것 항목은 이 섹션 제목과 같다(UX-fortune-calendar-03 N절).
- 그해 궁합 문장(REQ-fortune-calendar-044, AC-fortune-calendar-049): 연주 천간이 두 사람 일간과 맺는 무리 둘과 두 사람 개인년 수 합의 `reduce` 로 사전 `YEAR_MATCH_LINES` 를 고른다. 문장은 `<Y>년에는 …` 로 시작한다. 6축 점수와 match-deep 본문은 이 함수가 읽지도 바꾸지도 않는다.
- 그룹 간단판의 그해 한 줄(REQ-fortune-calendar-045, AC-fortune-calendar-050): 같은 계산에 보는 멤버와 동료를 넣고 일 말투 사전 `WORK_YEAR_LINES` 를 쓴다. 문장 앞의 `<YYYY>년:` 은 화면 틀이 붙인다(UX-fortune-calendar-07 3절).
- 같이 일하는 요령의 그해 문장(REQ-fortune-calendar-064, AC-fortune-calendar-052·073): `workTipYearLine(viewer, peer, year)` 는 연주 천간이 두 사람 일간과 맺는 무리 둘과 두 사람 개인년 수로 사전 `WORK_TIP_LINES` 를 고른다. 간단판 한 줄(`WORK_YEAR_LINES`)과 문자열이 겹치지 않는 따로 된 사전이라 무료 한 줄이 유료 요령에 그대로 들어가지 않는다. 축별 점수·축별 풀이는 이 함수를 부르지 않고 해를 인자로 받지 않는다(ADR-0007 의 `groupAxisContent`). 그래서 같은 멤버 기준·같은 동료의 축 부분은 기준 시각의 해와 상관없이 같고 요령만 그 판의 해 값이다.
- luck-deep 본문과 6축 점수·match-deep 본문은 이 결정의 함수를 부르지 않는다(REQ-fortune-calendar-020·044). 기존 생성이 시계를 읽으면 S4a TASK-0a 가 그 기준 날짜를 상수로 박아 기준 시각에 따라 바뀌지 않게 한다(3절 리스크).
- 사전 문장은 한국어만 둔다(REQ-fortune-calendar-041). 로또 번호 영역의 문구는 ADR-0006 의 금지 표현 시험을 받는다.
```

### 2.2 ADR-0006 2절 Decision

```text
**결정**: 새 상품 id `week-deep`·`year-deep`·`group-deep` 의 구매 행은 결제 시작 때 서버 시각으로 정한 기간 키(`period_key`)와 그룹 상세면 멤버 결과 id(`viewer_result_id`)를 담아 결제 확인 전 행으로 만들고, 이번 주·올해 상세 자리는 서버 모듈 `getPeriodDeepView` 가 상품·대상·기간이 모두 같은 구매로 `not_bought`·`pre_open`·`opened` 를 판정하며(그룹 상세 자리는 같은 구매 조회 위에서 ADR-0007 이 판정한다), 열어보기는 route handler `POST /api/fortune-calendar/open` 이 ADR-0001 의 `markOpened` 로 열람 시각을 저장한 뒤에만 본문을 돌려준다.

부연:

- 상품과 금액. 세 상품 모두 금액 1,000원 단건 결제 요청 한 번이고 정기 결제·빌링키·여러 기간 묶음 요청이 없다(AC-fortune-calendar-005·018). 상품 id 는 기존 구매 행의 상품 칸에 그대로 넣는다. luck-deep·match-deep 행의 `period_key`·`viewer_result_id` 는 null 이고 ADR-0001 의 판정은 이 두 칸을 읽지 않는다.
- 대상(구매 표 칸 `target_id`, 코드 이름 `subjectId`). `week-deep` 은 궁합 id, `year-deep` 은 결과 id, `group-deep` 은 그룹 id 이고 `viewer_result_id` 가 그 그룹 안에서 산 멤버의 결과 id 다. 그룹 행이 지워져도 구매 행의 `target_id` 는 그 그룹 id 그대로다(환불 기록이고 ADR-0007 의 남은 판이 이 id 로 묶인다). 칸 이름은 Q-fortune-calendar-55 가 적은 Source 의 이름이고 지난 판의 `subject_id` 는 ADR-0003 의 가정이었다.
- 구매 표 유일성(Q-fortune-calendar-55 답대로). 이관 0006 이 `purchases` 를 다시 만들어 표 제약 `unique (product_id, target_id)` 를 빼고 유일 색인 `purchases_period_uq` 를 둔다(SQL 은 ADR-0008 6절). 답의 네 칸을 그대로 쓰되 SQLite 에서 답의 뜻이 서도록 두 가지를 붙였다.
  - 칸은 `coalesce(period_key, '')`·`coalesce(viewer_result_id, '')` 식으로 넣는다. SQLite 유일 색인은 null 을 서로 다른 값으로 보므로 맨 칸으로 두면 두 칸이 null 인 luck-deep·match-deep 행의 지금 유일성(대상마다 한 행)이 사라지고, `viewer_result_id` 가 null 인 이번 주·올해 상세도 같은 기간 행을 막지 못한다.
  - 색인 조건은 `where period_key is null or refunded_at is null` 이다. luck-deep·match-deep 행은 늘 색인에 들어 지금 표 제약과 같은 유일성을 지킨다. 세 상품 행은 환불되기 전까지만 들어 같은 상품·대상·기간(·멤버)에 환불 안 된 행이 많아야 하나다. 환불된 기간을 다시 살 수 있어야 해서다(AC-fortune-calendar-006 의 환불 뒤 다시 보이는 구매 버튼과 REQ-fortune-calendar-005 의 결제 요청). 환불 처리 중(`refund_claimed_at` 만 있음)인 행은 아직 환불되지 않은 행이다.
  - 그래서 같은 기간 키의 환불 안 된 세 상품 행은 결제 확인 전이든 뒤든 하나뿐이다. 아래 결제 시작·같은 기간의 구매·고르기 규칙이 이 성질 위에 선다.
- 기간 키. `week-deep` 은 `WeekKey`, 나머지는 `'YYYY'` 다(ADR-0005). 결제 시작은 결제 버튼을 눌러 서버의 결제 시작 처리(기존 `unlockReport` 서버 액션이 부르는 `startPeriodPurchase`)가 요청을 받은 때이고, 그 서버 시각으로 `periodKeyOf(product, startedAt)` 을 구해 결제 확인 전 구매 행(`settled = 0`)에 쓴다. 행 쓰기는 `createPendingPeriodPurchase` 한 번이다. 같은 기간 키에 환불 안 된 행이 없으면 새 행을 넣고(`created`), 결제 확인 전 행이 있으면 새 행 없이 그 행을 그대로 돌려주며(`reused`, 결제 창을 닫고 다시 누른 경우), 결제 확인 행이 있으면 `already_bought` 다. D1 구현은 `insert … on conflict (product_id, target_id, coalesce(period_key, ''), coalesce(viewer_result_id, '')) where period_key is null or refunded_at is null do nothing` 뒤 같은 조건으로 그 행을 한 번 읽는다. `reused` 면 그 행의 id 가 결제 대행사 주문 id 그대로라 같은 주문 id 로 결제 요청을 다시 낸다. 결제 확인(기존 `confirmPayment` 가 부르는 `confirmPeriodPayment`)은 그 행의 `settled`·`paid_at`·결제 키만 바꾸고 기간 키를 다시 구하지 않는다. 그래서 2026-10-18 23:59:30 KST 에 시작해 2026-10-19 00:00:30 KST 에 확인된 구매의 기간은 `2026-10-12` 다(AC-fortune-calendar-047). 클라이언트가 보낸 기간 값은 받지 않는다. 사지 않은 지난 기간을 파는 길이 생기지 않는다(PRD 5절).
  - 화면을 띄워 둔 채 경계를 넘겨 누르면 결제 화면 대상 줄(렌더 시각의 기간)과 산 기간이 어긋난다. Q-fortune-calendar-38 답대로 결제 화면에는 알리는 표시를 두지 않고 결제 복귀가 산 기간을 고른 상세 자리와 결제 확인 문구로 보인다(아래 결제 복귀). PRD 의 "결제를 시작한 시각" 을 글자대로 따르고 클라이언트 시각을 믿지 않으려고 화면을 연 때가 아니라 누른 때를 골랐다(4절 A).
- 결제 시작 거절. 같은 상품·대상·기간(·멤버)에 결제 확인되고 환불되지 않은 구매가 있으면 `already_bought` 로 결제 요청을 내지 않는다(REQ-fortune-calendar-006 의 버튼 숨김 뒤 남은 직접 요청). 그룹 상세는 그룹 행이 없으면(만든 사람이 지웠거나 멤버가 0명이 되어 지워짐, REQ-fortune-calendar-029·065) `not_found`, 요청한 브라우저의 소유 쿠키로 그 그룹의 지금 멤버를 찾지 못하면 `forbidden`, 지금 멤버가 한 명뿐이면 `solo_group` 이다(REQ-fortune-calendar-059 의 버튼 숨김 뒤 남은 직접 요청, ADR-0007). 한국어가 아닌 로캘이면 `not_korean`(REQ-fortune-calendar-041), 그 상품 단계가 운영에 열리지 않았으면 `not_released`(ADR-0008)다.
  - 판정 차례(Q-fortune-calendar-56 답대로 그대로 둠). `startPeriodPurchase` 는 `invalid_input`(상품 id·대상 id 꼴) → `not_korean` → `not_released`(`isPhaseReleased(phaseOf(product))`) → 그룹 상세면 `not_found`·`forbidden`·`solo_group` → `createPendingPeriodPurchase`(`already_bought`·`store_failed`) → 결제 요청 차례로 보고 앞에서 걸리면 뒤를 보지 않는다. 그래서 단계 표지가 닫혀 있으면 대상이 있어도 `not_released` 이고 저장소에 쓰지 않는다.
  - 대상 존재. 이번 주 상세의 궁합과 올해 상세의 결과가 있는지는 `startPeriodPurchase` 가 보지 않는다. 기존 `unlockReport` 서버 액션이 match-deep·luck-deep 결제 시작에서 하던 대상 확인을 세 상품에도 먼저 하고, 대상이 없으면 이 함수를 부르지 않고 기존 오류 길로 돌려보낸다. 그룹 상세만 그룹 행·멤버 판정이 결제 시작 규칙(REQ-fortune-calendar-059·065)에 들어 있어 이 함수가 `GroupStore` 로 본다. 그래서 이 함수를 바로 부르는 시험은 단계 표지를 연 채(ADR-0008 N절의 `release.ts` 대체나 환경 값) 있는 궁합·결과로 불러야 `started` 를 받는다. 없는 대상 id 로 부르면 `started` 가 나올 수 있지만 그것은 서버 액션을 거치지 않은 시험만의 길이고 판정 근거로 쓰지 않는다.
- 같은 기간의 구매가 둘(PRD N절, Q-fortune-calendar-39·55): Q-fortune-calendar-55 답의 유일 색인 때문에 같은 기간 키에 환불 안 된 구매 행은 둘이 될 수 없다. 두 사람이 거의 같은 때 시작하면 뒤에 시작한 쪽이 앞 사람의 결제 확인 전 행을 `reused` 로 받아 두 결제 창이 같은 주문 id 를 쓴다. 결제 확인은 먼저 온 쪽 하나만 된다. `confirmPayment` 는 세 상품이면 결제 대행사 승인을 부르기 전에 `findById(주문 id)` 로 행을 읽고, 이미 `settled = 1` 이면 승인을 부르지 않고 `already_settled` 로 끝내 기존 결제 실패 길로 돌려보낸다. 승인하지 않은 결제는 결제 대행사에서 청구되지 않는다. 두 확인이 그 읽기를 함께 지나도 결제 대행사가 한 주문 id 를 한 번만 승인하므로(N절 TASK-0a 확인 항목) 두 번째 승인은 실패한다. 그래서 Q-fortune-calendar-39 가 다룬 "결제가 두 건 확인되는" 경우는 이 저장 방식에서 생기지 않는다. Q-fortune-calendar-39 답은 환불 규칙으로 그대로 둔다. 운영자가 그런 두 번째 청구를 알게 되어도 먼저 찾아 돌려주지 않고 구매자 문의를 기다리며, 결제 확인 때의 자동 취소를 두지 않는다(4절 E). 화면 표시는 구매 하나가 있는 것과 같다(UXDR-0006 N절).
- 고르기 규칙(`findPeriodPurchase`): 같은 상품·대상·기간(·멤버)의 행 가운데 (1) 결제 확인·환불 안 됨·열람 시각 있음인 행이 있으면 열람 시각이 가장 이른 행, (2) 없으면 결제 확인·환불 안 됨인 행 가운데 `paid_at` 이 가장 이른 행, (3) 없으면 null 이다. 결제 확인 전 행과 환불된 행(열람 시각이 있어도)만 있으면 null 이라 사지 않은 표시다(AC-fortune-calendar-004·006·072). 유일 색인 아래에서 (1)·(2) 에 드는 행은 많아야 하나라 규칙은 그 행을 고르는 것과 같다. 규칙을 그대로 두는 것은 메모리·파일 구현이 같은 판정을 내게 하려는 것이다.
- 상세 자리 판정(`getPeriodDeepView`, 이번 주·올해 상세). ADR-0001 의 `getReportView` 와 같은 세 갈래를 낸다. `not_bought` 는 담긴 것 항목 이름만, `pre_open` 은 목차만 담고 본문 칸이 없다(환불 처리 중인 행도 `pre_open` 이고 그때 열면 409 다, ADR-0001 2절과 같다). `opened` 만 본문을 담는다. 본문을 만드는 함수(ADR-0005 의 `weeklyDeepSections`·`yearDeepSections`)는 `deep-content.ts` 의 `loadPeriodDeepBody` 하나로만 부르고 그 함수를 부르는 곳은 `period-deep-view.ts`·`open-period-deep.ts` 둘뿐이다. 그룹 상세 본문의 길은 ADR-0007 이 같은 방식으로 `deep-content.ts` 의 `loadGroupDeepBody` 하나로 모은다.
- 열람 스냅숏. `week-deep`·`year-deep` 은 열람 시각을 저장한 직후 그 본문을 JSON 문자열로 `period_deep_snapshots` 에 한 번 넣는다(`insert … on conflict do nothing`). `opened` 판정은 스냅숏이 있으면 그것을 돌려주고, 없으면(넣기가 실패했거나 이 결정 전 행) 본문을 만들어 같은 문장으로 넣은 뒤 돌려준다. 그래서 산 주·해의 판은 사전 문장이 그 뒤에 바뀌어도 연 때의 문자열로 남는다(REQ-fortune-calendar-008·019, AC-fortune-calendar-008·019).
  - 스냅숏 꼴(Q-fortune-calendar-57 답대로 그대로 둠). `content` 는 `PeriodDeepBody` 를 `JSON.stringify` 한 문자열이다. 이번 주 상세의 로또는 `WeeklyDeepSections.lotto`(ADR-0005 `LottoLine` 다섯, 숫자 여섯씩 오름차순)로 숫자 배열 그대로 담기고 화면 글자(`formatLottoLine` 의 `'3 · 11 · 19 · 24 · 32 · 41'`)를 담지 않는다. 화면 글자는 `DeepBody` 가 그릴 때마다 `formatLottoLine` 으로 만든다. 숫자가 고정되면 같은 판의 로또 글자도 같으므로 REQ-fortune-calendar-008·011 이 숫자 배열로 성립한다. 글자를 스냅숏에 함께 담으면 한 판에 같은 값이 두 꼴로 있어 어긋날 길이 생긴다. 상세 풀이와 데이트 코스 문장은 사전 문장이 바뀌는 대상이라 문자열 그대로 담긴다. `group-deep` 은 이 표를 쓰지 않는다. 지금 그룹의 판은 산 뒤 들어온 동료를 더하고 나간 동료를 빼야 하므로(REQ-fortune-calendar-028·048) 볼 때마다 지금 멤버로 만들고, 그룹 밖에 남는 판은 ADR-0007 이 굳혀 남긴다.
- 열어보기. `POST /api/fortune-calendar/open` 의 본문은 `{ product, subjectId, periodKey, viewerResultId? }` 다. `viewerResultId` 는 `group-deep` 에서만 필수이고 서버가 요청 브라우저의 소유 쿠키가 가리키는 결과에 그 id 가 있는지 본다(없으면 403). 서버가 `findPeriodPurchase` 로 행을 찾고 ADR-0001 의 `markOpened(purchaseId, now)` 를 한 번 부른다. 성공과 `already_opened` 면 본문을 돌려주고, 상태 코드·오류 꼴은 ADR-0001 2절과 같다(500 저장 실패, 403 접근 불가, 404 구매 없음, 409 열 수 없음, 400 잘못된 입력). 오류 응답에는 본문이 없다. 이번 주·올해 상세의 접근 판정은 링크를 가진 누구나다(ADR-0001 의 `ReportAccess` 와 같은 규칙). 그룹 상세의 접근 판정과 본문(지금 그룹의 판인지 남은 판인지)은 ADR-0007 `resolveGroupDeepOpen` 이 정한다. ADR-0001 의 `/api/open-step/open` 은 바꾸지 않는다(4절 B).
- 환불. ADR-0002 의 환불 스크립트를 그대로 쓴다. 판정은 상품을 보지 않으므로 세 상품에도 열람 우선·날 단위 7일 기간·전액(`amount` 1,000원) 취소가 같다(AC-fortune-calendar-014·021·056·059·060). 페이지 언어와 상관없이 구매에 적용한다(PRD N절). 진입점이 상품 id 를 거르면 S4a TASK-0a 가 세 id 를 더한다. 그룹이 지워졌거나 산 멤버가 나간 그룹 상세 구매도 같은 길이다(REQ-fortune-calendar-055).
- 지난 기간 목록(UXDR-0005). `listBoughtPastPeriods` 는 결제 확인·환불 안 됨인 행의 기간 가운데 지금 기간이 아닌 것을 최근부터 낸다(열람 시각을 남긴 채 환불된 기간은 없다, AC-fortune-calendar-072). 지난 기간 항목은 같은 페이지에 고른 기간 인자(`?week=YYYY-MM-DD`·`?year=YYYY`)를 단 링크다. 페이지는 인자가 꼴에 맞고 그 기간이 목록에 있을 때만 고른 상세 자리를 그리고, 아니면 인자를 무시한다. 고른 상세 자리도 `getPeriodDeepView` 로 판정하고 열어보기 요청에 그 기간 키를 싣는다. 인자에는 생년월일이 없다.
- 결제 복귀(Q-fortune-calendar-38 답대로, UXDR-0005·0007). 기존 결제 복귀 경로(`/api/payment/return/[locale]/[productId]/[targetId]`)는 세 상품이면 결제 확인 뒤 그 구매 행의 기간 키를 읽어 `periodReturnPath` 로 303 이동한다. 산 기간이 지금 기간이면 기간 인자 없이 그 페이지, 경계를 넘겼으면 산 기간을 고른 인자를 단 페이지다. 그룹 상세는 결제 확인 때 그 그룹이 있고 결제한 멤버가 지금 멤버면 그룹 페이지, 아니면 그 멤버의 한국어 결과 페이지다(ADR-0007 이 `groupStillMember` 를 정한다). 이동 주소에는 결제 확인 표지 `paid=<표지>` 를 단다. 표지는 `week:<WeekKey>`·`year:<YYYY>`·`group:<YYYY>`·`kept:<groupId>:<YYYY>` 넷 가운데 하나이고 생년월일이 없다. 페이지는 표지가 가리키는 상세 자리가 `pre_open` 이나 `opened` 일 때만 그 자리 제목 바로 아래에 `paid_notice` 를 한 번 그리고, 표지가 틀리거나 그 자리가 `not_bought` 면 무시한다(결제가 아직 확인 전이면 사지 않은 표시다, UXDR-0005 N절). 표시 컴포넌트 `PaidNotice` 는 그린 뒤 `history.replaceState` 로 주소에서 `paid` 인자만 걷어 같은 페이지를 다시 열면 문구가 없다. 응답 본문이 없다.
  - 결제 확인 서버 액션의 복귀 주소(Q-fortune-calendar-58 답대로). PC 팝업 결제처럼 결제 대행사 화면이 결제 화면 밖에서 끝나 결제 복귀 경로를 거치지 않고 결제 화면이 `confirmPayment` 를 바로 부르는 길에서도 같은 자리로 간다. `confirmPayment` 는 세 상품이고 이번 호출이 `confirmPeriodPayment` 의 `settled` 로 끝나면 `{ redirectTo }` 를 돌려준다. `redirectTo` 는 위 결제 복귀 경로가 303 으로 보내는 주소와 같은 값이다. 둘 다 `periodConfirmRedirect` 하나로 구하고 그 함수는 구매 행의 기간 키·대상·멤버와 그룹 상세면 `isCurrentMember` 로 `periodReturnPath` 를 부른다. 그래서 경계를 넘긴 결제는 산 기간을 고른 인자가, 그룹 밖 결제 확인은 결과 페이지 남은 판 표지가 붙는다. 주소는 같은 사이트 안의 경로(`/` 로 시작, 스킴·호스트 없음)이고 기간 키·대상 id·`paid` 표지 밖의 값이 없어 생년월일과 본문이 들지 않는다. 결제 화면은 `redirectTo` 를 받으면 `window.location.assign(redirectTo)` 로 옮겨 서버 렌더가 `paid` 표지를 읽게 한다(클라이언트 라우터 이동은 쓰지 않는다). `already_settled`·`not_found`·`store_failed` 와 결제 대행사 승인 실패는 지금처럼 기존 결제 실패 길이고 `redirectTo` 가 없다. luck-deep·match-deep 의 반환값은 지금 그대로다.
- 페이지 조립. 한국어 궁합 페이지는 `getMatchWeekView` 로 이번 주 영역·이번 주 상세 자리·지난 주 목록·고른 지난 주 자리를 기존 궁합 내용보다 앞에 그리고, 기존 궁합 내용 안 6축 점수 바로 위에 `YearMatchLine` 을 둔다(UXDR-0005 2절 표, AC-fortune-calendar-003). 한국어 결과 페이지는 기존 올해 문장 자리에 `getResultYearView` 의 올해 영역·올해 상세 자리·지난해 목록·고른 지난해 자리를 둔다. 한국어가 아닌 로캘과 그 단계가 아직 운영에 나가지 않은 경우(ADR-0008 `isPhaseReleased`)에는 두 함수를 부르지 않고 지금 렌더 그대로다. 이미 산 상세(연 것과 열지 않은 것)도 한국어가 아닌 페이지에는 그리지 않는다(REQ-fortune-calendar-041, AC-fortune-calendar-041). match-deep·luck-deep 자리는 ADR-0001 대로 그대로다.
- 한국어 판정은 `isKoreanLocale(locale)` 하나로 한다. 값은 기존 로캘 목록의 한국어 코드(`ko`)다.
- 컴포넌트. 상세 자리 안의 조각은 네 화면(01·03·07·09)이 같이 쓴다: 사지 않은 표시 `NotBoughtBlock`(01·03·07), 열기 전 표시와 열어보기 `PreOpenBlock`(01·03·07·09, 클라이언트), 결제 확인 문구 `PaidNotice`. 이번 주·올해 상세 자리는 `PeriodDeepArea` 가 이 조각과 본문 `DeepBody` 를 묶는다. `PreOpenBlock` 은 ADR-0001 의 `OpenStepReport` 와 같은 상태 전환(누르는 순간 `loading`·`disabled`·`aria-busy`, 요청 한 번, `fetch` reject 는 offline, 2xx 밖은 error, 자동 재전송 없음, 성공하면 부모가 같은 자리를 본문으로 바꾸고 첫 섹션 제목에 초점)을 하되 Key 를 `ux.fortune_calendar.<screen>.<element>` 로 내고 고지 Key 를 상품마다 고른다(`week-deep`·`year-deep` 은 `anyone_opens_notice`, `group-deep` 은 `open_notice`, UXDR-0006). 열기 전 자리 안 문서 순서는 `deep_title` → (`paid_notice`) → `toc_heading` → `toc` → `pre_open_notice` → 고지 → `open_button` → (`open_error`) 이고 고지는 버튼 바로 앞 형제다. 사지 않은 자리는 `deep_title` → `deep_intro` → `contents` → `buy_button` 이다.
- 결제 화면. 세 상품의 결제 화면(UX-fortune-calendar-02·04·08)은 표시 컴포넌트 `PeriodCheckoutBlock` 이 상품 정보 넷(상품 이름·대상 줄·금액 줄·담긴 것 설명)과 ADR-0004 의 다섯 요소 순서(상품 제공 방법 → 청약철회 안내 → 고지 → 결제 확인 칸 → 결제 버튼)를 `ux.fortune_calendar.<02|04|08>.*` Key 로 그린다. 체크 칸·결제 버튼 속성은 ADR-0004 와 같이 `consentInputProps`·`payButtonProps` 로 기존 값을 그대로 받는다. 숨은 값과 `data-ux-key` 밖의 `data-*` 를 내지 않는다(ADR-0004 2절). 대상 줄은 렌더 시각의 기간이고 그 아래 경계 알림이 없다(Q-fortune-calendar-38). 그룹 상세 결제 화면에는 `noindex` 를 단다(UXDR-0007).
- 문구. 화면 문구는 메시지 모듈 `messages.ts` 의 한국어 상수와 틀 함수가 화면 명세 3절 표와 글자 그대로 같게 낸다. 서버 페이지가 골라 prop `messages` 로 넘기고 클라이언트 컴포넌트는 i18n 제공자에 기대지 않는다(ADR-0001 2절). 새 콘텐츠는 한국어만이라 다른 로캘 사전 키를 두지 않는다.
- 로또 문구 시험(NFR-fortune-calendar-02, AC-fortune-calendar-043). 금지 표현 목록은 REQ-fortune-calendar-015 대조 결과를 상수 `LOTTO_BANNED_PHRASES_KO` 에, 건강·의료·투자 조언 금지 표현을 `ADVICE_BANNED_PHRASES_KO` 에 둔다. 검사 대상은 `lottoCopySurfaces()` 가 모은 문자열(로또 섹션 제목·로또 아래 한 줄·이번 주 상세 결제 화면 메시지 전체·담긴 것 설명·사지 않은 주 소개)이다. `countBannedMatches` 는 대상마다 목록 표현을 부분 문자열로 찾아 센다. 목록 대조 전에는 `LOTTO_BANNED_PHRASES_KO` 가 UXDR-0006 2절의 피할 낱말 여섯(행운 번호·당첨·확률·적중·분석으로 고른·운이 좋은 번호)으로 시작하고 대조 기록이 나오면 그 목록으로 바꾼다(ADR-0008 배포 체크리스트).
- 응답 경로 목록. 본문을 내보내지 않아야 하는 경로를 상수 `FORTUNE_CALENDAR_GUARDED_ROUTES` 로 둔다(ADR-0001 의 `GuardedRoute` 꼴). 궁합·결과 페이지와 두 opengraph 이미지, 그룹 페이지·들어오기 페이지와 그룹 opengraph 이미지, 기존 서버 액션 둘(`unlockReport`·`confirmPayment`), 결제 복귀 경로, `/api/fortune-calendar/open`, ADR-0007 의 그룹 route handler 넷이다. 렌더 테스트(AC-fortune-calendar-004·051·052)가 이 목록을 돈다. 궁합·결과 opengraph 이미지는 이 결정과 ADR-0007 의 본문 함수를 부르지 않는다.
```

### 2.3 ADR-0007 2절 Decision

```text
**결정**: 그룹은 `work_groups`·`work_group_members` 두 표에 두고, 만들기·들어오기·나가기·지우기는 경로가 고정된 route handler 넷이 처리하며(만들기·들어오기는 클라이언트가 만든 요청 id 로 한 번만), 보는 사람은 소유 쿠키가 가리키는 결과 가운데 그 그룹 지금 멤버인 것으로만 정하고, 그룹 상세 자리는 그 멤버 기준 구매 기록에서 "연 해가 있는가" 와 "지금 해의 구매 상태" 를 따로 읽어 축 부분과 요령 부분을 판정하며, 그룹 지우기와 나가기는 그때 결제 확인 전이거나 환불되지 않은 그 멤버의 그룹 상세 구매마다 그때의 동료로 만든 판을 `group_deep_kept_panels`·`group_deep_kept_peers` 에 넣는 일과 멤버·그룹 행 지우기를 한 batch 로 하며, 나가기와 결과 지우기는 같은 batch 끝에 "멤버 행이 남지 않은 그룹 행 지우기" 조건부 문장을 친다.

부연:

- 표(이관 0006, ADR-0008).
  - `work_groups(id text primary key, creator_result_id text not null, created_at text not null, next_member_no integer not null, create_request_id text unique)`.
  - `work_group_members(group_id text not null, result_id text not null, member_no integer not null, joined_at text not null, join_request_id text unique, primary key (group_id, result_id), unique (group_id, member_no))`.
  - `group_deep_kept_panels(purchase_id text primary key, group_id text not null, group_created_at text not null, viewer_result_id text not null, viewer_member_no integer not null, year integer not null, reason text not null, kept_at text not null)`. `reason` 은 `deleted`(그룹이 지워짐)·`left`(산 멤버가 나감)다. 판 행이 동료 행과 따로 있어 동료가 모두 빠져도 판이 남고 동료가 모두 떠났다는 문구를 그릴 수 있다(REQ-fortune-calendar-058).
  - `group_deep_kept_peers(purchase_id text not null, peer_result_id text not null, peer_member_no integer not null, content text not null, primary key (purchase_id, peer_result_id))`. `content` 는 그때 만든 `GroupDeepMemberContent`(축 부분과 그 판의 해 요령)의 JSON 이다.
  - 네 표 어디에도 생년월일·출생 시각 칸이 없다. 시각 칸은 ADR-0001 2절대로 UTC `Z` 꼴 ISO 문자열이다.
- 그룹 id 와 주소. 그룹 id 는 `crypto.getRandomValues` 로 뽑은 10자 소문자 base32(헷갈리는 `i·l·o·0·1` 을 뺀 글자)다. 그룹 주소는 `/<locale>/group/<id>`, 초대 링크는 `/<locale>/group/<id>/join` 이다. 둘 다 그룹 id 밖의 값을 담지 않아 생년월일이 들 자리가 없다(AC-fortune-calendar-035). id 가 겹치면(기본 키 충돌) 한 번 다시 뽑는다.
- 보는 사람 판정(`resolveViewer`). `OwnershipReader.ownedResultIds(cookieHeader)` 가 기존 소유 쿠키를 검증해 그 브라우저가 가진 결과 id 를 낸다. 그 가운데 그 그룹 지금 멤버인 결과가 보는 사람이다. 둘 이상이면 동료 번호가 가장 작은 멤버다. 없으면 멤버로 알아볼 수 없는 브라우저다(REQ-fortune-calendar-049). 멤버 판정에 다른 쿠키나 주소 인자를 쓰지 않는다.
- 한국어가 아닌 언어 경로(REQ-fortune-calendar-057, AC-fortune-calendar-062). 그룹 페이지와 들어오기 페이지는 저장소를 읽기 전에 로캘이 한국어가 아니면 `redirect('/ko/group/<id>')`·`redirect('/ko/group/<id>/join')`(307)로 옮기고 본문을 그리지 않는다. 쿼리 인자는 그대로 옮긴다.
- 만들기(`POST /api/groups`, 본문 `{ resultId, requestId, locale }`). `resultId` 가 소유 쿠키의 결과가 아니면 403 이고 그룹 행이 생기지 않는다(AC-fortune-calendar-022). 로캘이 한국어가 아니면 400 이다. 그룹 행(`next_member_no = 2`)과 만든 사람 멤버 행(`member_no = 1`)을 한 batch 로 쓴다. 같은 `requestId` 가 이미 있으면 그 그룹을 그대로 돌려준다(응답을 잃고 다시 보낸 경우). 한 결과가 그룹을 여럿 만들 수 있다(AC-fortune-calendar-061).
- 들어오기(`POST /api/groups/<id>/join`, 본문은 `requestId`·`locale` 과 기존 1:1 초대 입력 칸을 담은 `multipart/form-data`).
  1. 같은 `requestId` 의 멤버가 있으면 그 결과로 성공을 돌려준다(응답을 잃고 다시 보낸 경우). 쿠키는 다시 준다.
  2. 그룹이 없으면 `no_group`(404), 멤버가 이미 10명이면 `full`(409)이고 아무것도 저장하지 않는다(AC-fortune-calendar-024).
  3. 입력을 기존 초대 입력 해석기(`parseJoinInput`)로 읽어 기존 결과 만들기(`ResultCreator.create`)로 새 결과를 저장한다. 기존 결과를 다시 쓰지 않는다(4절 D).
  4. 멤버 자리 잡기(`GroupStore.addMember`): 그룹이 있고 멤버 수가 10 미만일 때만 멤버 행을 넣는 조건부 한 문장과, 넣은 행이 있을 때만 `next_member_no` 를 올리는 문장을 한 batch 로 친다. 동료 번호는 그 그룹 행의 `next_member_no` 라 나간 사람의 번호를 다시 쓰지 않는다(UXDR-0007). 동시에 온 들어오기 둘이 열 번째 자리를 다퉈도 한 문장 조건이라 하나만 들어온다.
  5. 4가 `full`·`no_group` 이거나 저장 실패면 3에서 만든 결과를 `ResultCreator.remove` 로 지우고 그 결과(`full`·`no_group`·500)를 돌려준다. 소유 쿠키는 4가 성공한 때만 응답에 싣는다. 그래서 실패한 들어오기는 멤버 수도 결과도 남기지 않고 화면은 넣은 값을 그대로 둔다(AC-fortune-calendar-032).
  - 한 번 보내는 입력은 한 사람 분이다(REQ-fortune-calendar-023). 해석기는 사람 둘 이상의 칸을 받지 않는다.
  - 소유 쿠키로 이미 멤버인 브라우저가 초대 링크 페이지를 열면 그룹 주소로 307 이동한다. 그 브라우저에 들어오기 폼을 보이지 않는다.
  - 멤버가 0명이 되어 지워진 그룹은 그룹 행이 없어 2에서 `no_group` 이고 결과도 멤버 행도 생기지 않는다(REQ-fortune-calendar-065, AC-fortune-calendar-074). 마지막 멤버의 나가기와 들어오기가 겹쳐도 두 batch 가운데 먼저 친 쪽으로 정해진다: 나가기가 먼저면 그룹 행이 지워져 4의 조건부 문장이 행을 넣지 않고 `no_group`, 들어오기가 먼저면 멤버 행이 남아 나가기 batch 의 그룹 지우기 문장이 행을 지우지 않고 들어온 사람 혼자인 그룹이 남는다.
  - 결과 지우기 정리(`onResultDeleted`)가 실패해 결과가 없는 멤버 행만 남은 그룹도 그룹 없음으로 본다. 들어오기는 2에서 `PersonSource.person` 이 null 이 아닌 멤버가 0명이면 `no_group` 이다. 남은 행은 서버 로그(3절 리스크)로 찾아 운영자가 지운다.
- 굳히기(`freezeGroupDeepPanels`). 나가기와 지우기가 부른다. 대상 멤버 V 의 그 그룹 group-deep 구매 가운데 환불되지 않은 것(결제 확인 전 포함)마다 판 하나를 만든다. 동료는 지금 멤버 가운데 V 와 결과가 없는 멤버를 뺀 나머지이고, 동료마다 `loadGroupDeepBody({ groupId, viewerResultId: V, year: 구매의 해 })`(ADR-0006 deep-content.ts)의 그 동료 내용을 넣는다. 결제 확인 전 구매도 굳히는 것은 그 뒤 결제가 확인되면 그룹이 지워진 때나 나간 때의 멤버로 판을 보여야 해서다(REQ-fortune-calendar-062). 이미 판이 있는 구매(같은 `purchase_id`)는 건너뛴다.
- 나가기(`POST /api/groups/<id>/leave`). 보는 사람 V 가 없으면 403 이다. `GroupStore.leaveGroup(groupId, V, panels)` 가 (1) V 의 판 넣기(`reason = 'left'`), (2) 이 그룹에서 먼저 나간 멤버들의 판에서 V 동료 행 지우기(REQ-fortune-calendar-053 의 "아직 있는 그룹에서 나가면"), (3) V 의 멤버 행 지우기, (4) 멤버 행이 남지 않았으면 그룹 행 지우기(`delete from work_groups where id = ? and not exists (select 1 from work_group_members where group_id = ?)`)를 한 batch 로 친다. 만든 사람도 같다(REQ-fortune-calendar-028·050). batch 가 실패하면 아무것도 바뀌지 않고 500 이다(AC-fortune-calendar-032). 결과와 소유 쿠키는 그대로다.
  - V 가 마지막 멤버면 굳히기의 동료가 0명이라 V 의 판은 동료 행 없는 판 행만 들어가 결과 페이지에서 `all_left` 로 보인다(UX-fortune-calendar-09 empty, AC-fortune-calendar-075). (4)로 그룹 행이 지워져도 판 표와 그룹 상세 구매 행은 그대로이고 따로 환불하지 않는다(REQ-fortune-calendar-065). 그 뒤 그룹 주소와 초대 링크는 그룹 없음이다(AC-fortune-calendar-074). 응답의 `groupDeleted` 가 (4)가 행을 지웠는지를 알린다. 화면은 이 칸을 쓰지 않고 `router.refresh()` 로 다시 그린 결과(그룹 없음)를 따른다.
  - 만든 사람이 나가고 남은 멤버가 있으면 (4)가 아무것도 지우지 않아 그룹이 남고 지우기는 누구에게도 없다(REQ-fortune-calendar-050, AC-fortune-calendar-055). 마지막 남은 멤버가 그 뒤 나가면 (4)가 그룹을 지운다(AC-fortune-calendar-074 G1).
- 지우기(`POST /api/groups/<id>/delete`). 보는 사람의 결과가 `creator_result_id` 이고 그 결과가 아직 멤버일 때만 지운다. 아니면 403 이다. 만든 사람이 나간 그룹은 누가 보내도 거절되고 행이 그대로다(AC-fortune-calendar-055). 지금 멤버마다 굳히기를 해 판을 모으고(`reason = 'deleted'`), `GroupStore.deleteGroup(groupId, panels)` 가 판 넣기·멤버 행 지우기·그룹 행 지우기를 한 batch 로 친다. batch 가 실패하면 아무것도 바뀌지 않고 500 이다.
  - 그 뒤 그룹 주소와 초대 링크는 어느 브라우저에서나 그룹 없음만 보이고 저장소에 그 그룹 행과 멤버 행이 없다(AC-fortune-calendar-029). 그룹 상세 구매 행은 지우지 않는다(환불 기록이다).
- 결과 지우기(REQ-fortune-calendar-030·053). 기존 결과 지우기 경로가 결과를 지운 뒤 `onResultDeleted(resultId)` 를 부른다. `GroupStore.removeResultEverywhere` 가 그 결과의 모든 멤버 행, 그 결과가 동료인 남은 판 동료 행, 그 결과가 산 멤버인 남은 판과 그 동료 행을 지우고, 이어 그 결과가 멤버였던 그룹 가운데 멤버 행이 남지 않은 그룹 행을 지우는 조건부 문장(나가기 (4)와 같은 꼴)을 같은 batch 로 친다(REQ-fortune-calendar-065, AC-fortune-calendar-074 G2). 산 멤버 자신의 판은 굳히지 않는다(PRD N절 Q-fortune-calendar-37·50). 만든 사람의 결과이고 다른 멤버가 남으면 멤버 행만 빠지고 그룹은 남아 REQ-fortune-calendar-050 을 따른다(AC-fortune-calendar-030). 이 호출이 실패해도 볼 때 거르므로 응답에 그 사람이 나오지 않는다: 그룹 화면·그룹 상세·남은 판은 `PersonSource.person` 이 null 인 결과의 멤버 행과 동료 행을 그리지 않고, 그렇게 거른 뒤 멤버가 0명인 그룹은 그룹 화면에서 `no_group` 이며 들어오기도 `no_group` 이다(들어오기 2).
- 그룹 화면(`getGroupView`). 그룹이 없으면 `no_group`, 보는 사람이 없으면 `join`(멤버 정보와 멤버 수를 담지 않는다), 있으면 `member` 다. `member` 는 나머지 멤버마다 종합 점수와 그해 한 줄을 동료 번호 순으로 담고(REQ-fortune-calendar-025·045), 다른 멤버가 없으면 카드 대신 혼자 표시다(REQ-fortune-calendar-031). 보는 사람이 멤버로 남은 만든 사람이면 `isCreatorMember` 가 참이고 그때만 지우기 버튼을 그린다(AC-fortune-calendar-029·055). 보는 사람이 유일한 멤버면 `isLastMember` 가 참이다. 나가기 확인 창은 `isLastMember` 면 창 문장과 만든 사람 문장 대신 마지막 멤버 문장(`confirm_last_notice`)을 그리고(UX-fortune-calendar-07 confirm-last, REQ-fortune-calendar-065), 아니고 `isCreatorMember` 면 창 문장 뒤에 만든 사람 문장을 더한다. 지우기 확인 창은 `isLastMember` 와 상관없이 confirm 꼴이다. 보는 사람의 이 그룹 group-deep 구매 가운데 결제 확인·환불 안 됨인 것이 있으면 `viewerHasKeepablePurchase` 가 참이고 확인 창의 남는 상세 문장을 그린다(UXDR-0007). 다른 멤버 기준의 그룹 상세는 어느 갈래에도 담지 않는다(REQ-fortune-calendar-027·046).
- 그룹 상세 자리 판정(`getGroupDeepView`, UXDR-0008 2절 표). 보는 멤버 V 기준 구매를 `listPeriodPurchases({ product: 'group-deep', subjectId: groupId, viewerResultId: V })` 로 읽고, 결제 확인·환불 안 됨인 구매를 "산 구매", 그 가운데 열람 시각이 있는 것을 "연 구매" 라 한다. 지금 해 Y 의 구매는 ADR-0006 `findPeriodPurchase` 의 고르기 규칙으로 고른다.
  - 동료 0명이고 산 구매가 있음: `all_left`(REQ-fortune-calendar-058, AC-fortune-calendar-063·071 (2)). 열기 전 구매만 있어도 같다(N절 디자이너 확인 요청). 열어보기 버튼과 구매 버튼이 없다.
  - 동료 0명이고 산 구매가 없음: null(자리를 그리지 않는다, REQ-fortune-calendar-059).
  - 연 구매가 없고 지금 해 구매가 열기 전: `pre_open`(목차 세 항목).
  - 연 구매가 없고 지금 해 구매가 없음: `not_bought`(담긴 것 세 항목과 구매 버튼).
  - 연 구매가 있음: `axes_open`. 축 부분은 지금 동료마다 `groupAxisContent` 이고(해를 받지 않는다), 요령 부분 `current` 는 지금 해가 연 뒤면 동료마다 그 해 요령, 열기 전이면 목차 `같이 일하는 요령` 한 항목, 구매가 없으면 소개와 구매 버튼이다(AC-fortune-calendar-052·071 (1)·073). 사지 않은 해의 요령 문자열은 어느 응답에도 없다(REQ-fortune-calendar-046).
  - 지난해 목록은 ADR-0006 `listBoughtPastPeriods`(이 멤버 기준)이고, 고른 해는 같은 규칙으로 요령 부분만 판정한다. 고른 해가 열기 전이면 목차는 연 구매가 있으면 한 항목, 없으면 세 항목이다(UXDR-0008 2절). 연 해의 요령은 지금 동료(그 뒤 들어온 동료 포함, 나간 동료 제외)마다 그 해 값으로 만든다(PRD N절 Q-fortune-calendar-30).
  - 환불된 구매는 연 적이 있어도 산 구매·연 구매로 세지 않는다(AC-fortune-calendar-072).
- 그룹 상세 본문. `groupAxisContent(viewer, peer)` 는 동료마다 축 넷의 이름·점수·풀이를 낸다(해 인자가 없다). `groupWorkTip(viewer, peer, year)` 는 점수가 가장 낮은 축의 요령 사전 문장 뒤에 ADR-0005 `workTipYearLine(보는 사람, 동료, year)` 을 붙인다. `groupDeepMembers({ groupId, viewerResultId, year })` 가 지금 동료마다 두 값을 묶은 `GroupDeepMemberContent` 를 동료 번호 순으로 내고, 앱 코드는 ADR-0006 `loadGroupDeepBody` 로만 부른다. `getGroupDeepView` 는 축 부분을 `groupAxisMembers` 로 만들고, 요령은 그 해가 연 뒤일 때만 `loadGroupDeepBody` 로 만든다. 그래서 연 해가 있는데 지금 해를 사지 않은 자리에서는 요령 문자열이 만들어지지도 않는다.
- 남은 판 자리(`getKeptDeepPanels`, UX-fortune-calendar-09). 결과 페이지가 소유 쿠키로 그 결과의 주인임을 확인한 때만 그 결과가 산 멤버인 판을 읽는다. 판의 구매가 결제 확인·환불 안 됨일 때만 낸다(결제 확인 전이면 그리지 않고 확인되면 그때부터 보인다, REQ-fortune-calendar-062). 결과가 없는 동료 행은 뺀다. 동료가 0명이면 `all_left`, 구매에 열람 시각이 없으면 `pre_open`(목차 세 항목), 있으면 `opened`(동료마다 굳힌 내용 그대로)다. 판은 해가 최근인 것부터, 같은 해면 그룹 만든 날짜가 최근인 것부터다. 새해 구매 버튼과 그룹 주소 링크가 없다(REQ-fortune-calendar-047). 소유 쿠키가 없는 브라우저, 사지 않은 멤버, 한국어가 아닌 결과 페이지의 응답에는 담지 않는다(AC-fortune-calendar-041·057). 결과 페이지 opengraph 이미지는 이 함수를 부르지 않는다(AC-fortune-calendar-058·068·070).
- 그룹 상세 열어보기의 접근(`resolveGroupDeepOpen`, ADR-0006 `openPeriodDeep` 이 부른다). 요청의 `viewerResultId` 가 소유 쿠키에 있어야 한다. 그 멤버 기준·그 해 구매를 고른 뒤, 그 결과가 그 그룹 지금 멤버면 `group`(본문은 `loadGroupDeepBody`), 아니고 그 구매의 남은 판이 있으면 `kept`(본문은 굳힌 동료 행), 둘 다 아니면 403 이다. 동료가 0명이면 409 다(열어 환불 길을 닫지 않는다). 성공이면 `openPeriodDeep` 이 `markOpened` 를 한 번 부른 뒤 본문을 돌려준다(REQ-fortune-calendar-051·054·062·063).
- 결제 복귀의 갈 곳. ADR-0006 결제 복귀가 `isCurrentMember(groupId, viewerResultId)` 로 그룹 페이지와 결과 페이지 남은 판 가운데 고른다(UXDR-0007).
- 결과 페이지 그룹 자리(`getResultGroupArea`, UX-fortune-calendar-05). 소유 쿠키에 그 결과가 있을 때만 그 결과가 지금 멤버인 그룹을 최근에 만든 것부터 내고 그룹마다 `creator`(내가 만든 그룹)·`invited`(초대받아 들어간 그룹)를 붙인다. 지워진 그룹과 나간 그룹은 없다(AC-fortune-calendar-061). 소유 쿠키가 없으면 null 이고 자리를 그리지 않는다.
- 일하는 방식 축(REQ-fortune-calendar-026). 축은 넷이다: `pace` 일의 속도, `structure` 계획과 즉흥, `communication` 말하는 방식, `decision` 정하는 방식. 축마다 `WORK_AXES[i].subAxes` 에 기존 개인 소축 id 를 묶는다. 한 소축은 많아야 한 축에 든다.
  - 소축 값 옮기기(Q-fortune-calendar-59 답대로). 기존 개인 소축 값은 -2~+2 실수다. `PersonSource.subAxes` 는 그 원값을 그대로 내고(ADR-0005 `SubAxisValues`), 축 계산이 소축마다 `subAxisPercent(v) = (v + 2) × 25` 로 0~100 에 곧게 옮긴다. -2 는 0, 0 은 50, +2 는 100 이다. 이 단계에서는 반올림하지 않는다. 원값이 유한한 수가 아니거나 -2~+2 밖이면 `SubAxisRangeError` 다(자르지 않는다. 범위 밖 값은 기존 계산이나 어댑터의 결함이라 그룹 점수로 감추지 않는다).
  - 한 사람의 축 값: 그 축 소축의 옮긴 값(0~100)의 산술 평균을 반올림한 정수다. 반올림은 평균에 한 번만 한다. 묶인 소축 값이 하나라도 없으면 오류다.
  - 두 사람의 축 점수: `100 - |보는 사람 축 값 - 동료 축 값|` 이다(0~100). 기준은 보는 사람이지만 점수는 대칭이고 풀이·요령이 보는 사람 쪽에서 쓰인다.
  - 종합 점수: 네 축 점수의 산술 평균을 반올림한 정수다. 생년월일과 소축 값만 쓰므로 기준 시각의 해와 상관없이 같다(REQ-fortune-calendar-045, AC-fortune-calendar-050).
  - 축별 풀이: 축마다 보는 사람·동료 축 값을 세 칸(40 미만, 40~59, 60 이상)으로 나눈 아홉 경우의 사전 문장이다. 해를 쓰지 않는다(REQ-fortune-calendar-064).
  - 축 이름 넷은 기존 연애 6축 이름(`ROMANCE_AXIS_LABELS_KO`)과 겹치지 않는다(AC-fortune-calendar-026).
  - 반올림은 `Math.round` 다(0.5 는 올린다).
- 화면 상태. 네 동작은 클라이언트 컴포넌트가 ADR-0001 과 같은 상태 전환(누르는 순간 `loading`·`disabled`·`aria-busy`, 요청 한 번, `fetch` reject 는 offline, 2xx 밖은 error, 자동 재전송 없음)을 한다(UXDR-0007 2절). 만들기·들어오기의 요청 id 는 화면이 처음 그려질 때 `crypto.randomUUID()` 로 하나 만들고 같은 화면에서 다시 보낼 때 그대로 쓴다. 들어오기 실패 때 입력 칸의 값을 지우지 않는다. 나가기·그룹 지우기는 누르면 확인 창(`role="dialog"`·`aria-modal="true"`)을 먼저 띄우고 확인을 눌렀을 때만 요청을 한 번 보낸다. 취소·Esc·창 밖 누르기는 요청 없이 닫고 초점을 누른 버튼으로 돌린다(REQ-fortune-calendar-060, AC-fortune-calendar-065). 진행 중 표시는 확인을 누른 뒤부터이고 그동안 두 버튼 모두 비활성이다. 들어오기 409 `full` 은 가득 참 표시, 404 `no_group` 은 그룹 없음 표시이고 오류 문구가 아니다. 만들기 성공은 같은 자리를 만든 뒤 표시로 바꾸고, 들어오기 성공은 그룹 주소로 `router.replace`, 나가기·지우기 성공은 `router.refresh()` 로 같은 주소를 다시 그려 들어오기 화면·그룹 없음이 된다(마지막 멤버의 나가기는 그룹이 지워져 그룹 없음이다). 그룹 상세 열어보기 성공은 같은 자리를 본문으로 바꾸고, 고른 지난해 자리에서 축 부분까지 처음 연 경우에는 `router.refresh()` 로 위쪽 축 부분까지 다시 그린다.
- 검색 비노출. 그룹 페이지와 들어오기 페이지의 `generateMetadata` 가 `robots: { index: false, follow: false }` 를 낸다(AC-fortune-calendar-035). 그룹 상세 결제 화면은 ADR-0006 가 같은 값을 단다.
- 그룹 opengraph 이미지는 그룹 id 밖의 값을 읽지 않는 고정 그림이다. 멤버 정보와 그룹 상세를 담지 않는다(AC-fortune-calendar-051·052).
- 새 페이지 둘의 첫 로딩 표시는 기존 결과·궁합 페이지의 `loading.tsx` 꼴을 두 디렉터리에 그대로 둔다(UXDR-0007 N절 디자이너 권고, N절 상류 확인 요청).
- 단계 표지. 결과 페이지의 그룹 자리·남은 판 자리, 그룹 페이지·들어오기 페이지, 그룹 route handler 넷은 ADR-0008 `isPhaseReleased('group')` 이 거짓이면 그리지 않거나 404 다.
- 1:1 궁합과의 관계(PRD N절): 그룹은 결과만 가리키고 궁합 행을 만들거나 읽지 않는다. 같은 결과가 1:1 궁합과 그룹에 함께 들어도 서로 영향이 없다.
```

### 2.4 ADR-0008 2절 Decision

```text
**결정**: 주간 첫 열람은 페이지 서버 렌더가 `weekly_views` 에 `(kind, target_id, week_start)` 기본 키로 `insert … on conflict do nothing` 한 문장을 치되 링크 미리보기 봇과 prefetch 요청은 거르고, 재열람 비율은 운영 스크립트가 순수 함수로 계산해 `revisit_reports` 에 남기며, 배포는 이관 0006 적용 → 이번 주 단계 → 올해 단계(2027-01-01 00:00 KST 전) → 그룹 단계 순서로 하고 각 단계는 환경 값 `FORTUNE_CALENDAR_PHASES` 에 단계 이름을 더하는 배포로 연다.

부연:

- 열람 기록(REQ-fortune-calendar-036, AC-fortune-calendar-036).
  - 표 `weekly_views(kind text not null, target_id text not null, week_start text not null, first_viewed_at text not null, primary key (kind, target_id, week_start))`. `kind` 는 `match`·`result`·`group`, `week_start` 는 ADR-0005 의 `WeekKey`, `first_viewed_at` 은 UTC `Z` 꼴 ISO 문자열이다. 칸은 이 넷뿐이다(NFR-fortune-calendar-05, AC-fortune-calendar-046). 아이디는 주소의 궁합·결과·그룹 id 그대로이고 생년월일이 들지 않는다.
  - 남기는 곳: 궁합 페이지·결과 페이지·그룹 페이지(`/[locale]/group/[id]`) 서버 렌더가 `recordWeeklyView` 를 한 번 부른다. 궁합·결과 페이지는 로캘과 상관없이 남긴다. 그룹 페이지는 한국어가 아닌 경로를 그리지 않고 한국어 주소로 옮기므로(ADR-0007) 옮긴 뒤의 한국어 렌더 한 번만 남는다. 그룹 페이지는 멤버 화면과 들어오기 화면 모두 남기고 그룹 없음이면 남기지 않는다. 들어오기 주소(`/join`)와 opengraph 이미지와 route handler 는 남기지 않는다. 주는 그 요청의 `getNow()` 로 정한다(ADR-0005).
  - 거르기: User-Agent 가 `LINK_PREVIEW_BOT_PATTERNS`(카카오톡 스크랩, facebookexternalhit, Twitterbot, Slackbot, Discordbot, TelegramBot, LinkedInBot, WhatsApp, Line 미리보기, Googlebot·bingbot 같은 검색 봇)에 맞거나, prefetch 표지(`Next-Router-Prefetch: 1`, `Purpose: prefetch`, `Sec-Purpose: prefetch`)가 있으면 남기지 않는다. 이 거르기는 사람이 아닌 열람으로 REQ-fortune-calendar-037 비율이 부푸는 것을 막는다(PRD N절). 목록 밖 봇은 섞일 수 있다(3절 리스크).
  - 실패: 쓰기 오류는 삼키고 서버 로그에 한 줄 남긴다. 페이지 응답은 기록 성공과 상관없다.
- 재열람 집계(REQ-fortune-calendar-037·038, AC-fortune-calendar-037·038).
  - 주간: 대상 주 W(월요일이어야 한다)와 앞 주 P = `previousWeekKey(W)` 에 대해 종류마다 분모 = P 에 기록이 있는 아이디 수, 분자 = 그 가운데 W 에도 기록이 있는 아이디 수, 비율 = `Math.round(분자 / 분모 * 10000) / 100`(소수 둘째 자리, ADR-0003 `ratePercent` 와 같다), 분모 0 이면 null 이다. 결과는 `match`·`result`·`group` 순서 세 줄이다.
  - 해 단위: 분모 = 만든 시각의 `kstYear` 가 2026 인 결과 수, 분자 = 그 가운데 `YEARLY_REVISIT_WEEKS`(`2027-01-04`·`2027-01-11`·`2027-01-18`·`2027-01-25`) 가운데 한 주라도 `kind = 'result'` 기록이 있는 결과 수다. 결과 목록은 기존 결과 표의 만든 시각에서 읽는다(`ResultCreatedSource`). 지워진 결과는 분모에 들지 않는다(N절).
  - 계산은 순수 함수에 두고 스크립트는 읽기·출력·기록만 한다(ADR-0003 2절과 같다). 출력은 사람이 읽는 줄과 끝 JSON 한 줄이다. 시각은 `formatKst` 다.
  - 기록: `--record` 를 주면 결과 줄마다 `revisit_reports(report text not null, target text not null, kind text not null, denominator integer not null, numerator integer not null, rate_percent real, ran_at text not null)` 에 한 행을 넣는다. `report` 는 `weekly`·`yearly`, `target` 은 W 나 `'2027'` 이다. 같은 대상을 다시 돌리면 행이 더 쌓인다(실행 기록이라서다).
  - 매주 월요일(NFR-fortune-calendar-04, AC-fortune-calendar-045): 운영자가 월요일(KST)마다 지난주를 대상 주로 `weekly-revisit --week <지난주 월요일> --record` 를 돈다. 그날 시작한 주는 아직 진행 중이라 대상 주로 쓰지 않는다. `missingRevisitMondays` 가 기록 표에서 "그 월요일 KST 날짜에 `ran_at` 이 있고 `target` 이 그 앞 주 월요일인 weekly 행" 이 없는 월요일을 낸다. 운영자는 `revisit-mondays --since <단계 배포 뒤 둘째 월요일>` 로 빠진 월요일 수를 본다.
- 이관 `apps/web/migrations/0006_fortune_calendar.sql`(`purchases` 다시 만들기 하나와 칸·표 추가):
  - `purchases` 다시 만들기(Q-fortune-calendar-55 답대로). 0001~0005 가 정한 칸 정의를 이름·꼴·기본값·null 허용·기본 키까지 그대로 옮기고 표 제약 `unique (product_id, target_id)` 만 뺀 `purchases_new` 에 `period_key text`, `viewer_result_id text` 를 더해 만든다(ADR-0006 `FORTUNE_CALENDAR_PURCHASE_COLUMNS`). 기존 칸을 이름으로 적은 `insert into purchases_new (…) select … from purchases` 로 모든 행을 옮기고(새 두 칸은 null), `drop table purchases`, `alter table purchases_new rename to purchases` 차례다. 0001~0005 가 `purchases` 에 둔 색인·트리거를 같은 정의로 다시 만든다. 파일 맨 앞에 `pragma defer_foreign_keys = true` 를 둔다(D1 에서 다른 표가 `purchases` 를 외래 키로 가리켜도 표를 지우고 바꾸는 동안 검사를 미룬다). D1 이 이관 파일 하나를 한 트랜잭션으로 적용해 중간에 실패하면 옛 표가 그대로 남는다고 가정했다(N절 TASK-0a 확인 항목).
  - 유일 색인 `purchases_period_uq on purchases (product_id, target_id, coalesce(period_key, ''), coalesce(viewer_result_id, '')) where period_key is null or refunded_at is null`. luck-deep·match-deep 행에는 지금 표 제약과 같은 유일성이고, 세 상품 행에는 환불되기 전까지 같은 상품·대상·기간(·멤버)에 한 행이다. 식과 조건의 까닭은 ADR-0006 2절 구매 표 유일성이다. 조회 색인 `purchases_period_idx (product_id, target_id, period_key)` 도 둔다(환불된 행까지 읽는 지난 기간 목록 `listPeriodPurchases` 가 쓴다). 대상 칸 이름은 Q-fortune-calendar-55 가 적은 `target_id` 다. 지난 판의 `subject_id` 는 ADR-0003 의 가정이었다.
  - 새 표: `period_deep_snapshots(purchase_id text primary key, content text not null, created_at text not null)`(ADR-0006), `work_groups`·`work_group_members`·`group_deep_kept_panels`·`group_deep_kept_peers`(ADR-0007 2절), `weekly_views`, `revisit_reports`. 색인 `weekly_views_week_idx (week_start, kind)`, `work_group_members_result_idx (result_id)`, `group_deep_kept_panels_viewer_idx (viewer_result_id)`, `group_deep_kept_panels_group_idx (group_id)`, `group_deep_kept_peers_peer_idx (peer_result_id)`.
  - 그룹 표도 이번 주 단계 전에 함께 만든다. 빈 표는 옛 코드와 이번 주 단계 코드가 읽지 않아 해가 없고 이관을 한 번으로 줄인다.
- 단계 표지. `FORTUNE_CALENDAR_PHASES` 는 쉼표로 나눈 단계 이름(`week`·`year`·`group`)이다. 값이 없거나 비면 어느 단계도 열리지 않는다. `isPhaseReleased(phase)` 가 요청마다 읽는다.
  - `week`: 궁합 페이지의 이번 주 영역·이번 주 상세·지난 주 목록·그해 궁합 문장, `week-deep` 결제 시작, 세 종류 주소의 열람 기록.
  - `year`: 결과 페이지의 올해 영역·올해 상세·지난해 목록, `year-deep` 결제 시작.
  - `group`: 결과 페이지의 그룹 자리·남은 판 자리, 그룹 페이지·들어오기 페이지·그룹 route handler 넷(닫혀 있으면 404), `group-deep` 결제 시작.
  - 닫힌 단계의 자리는 한국어가 아닌 화면과 같이 지금 렌더 그대로다(ADR-0006 2절 페이지 조립). 열어보기 route handler 와 결제 복귀 경로는 단계를 보지 않는다(이미 산 구매는 단계와 상관없이 열고 돌아가야 한다).
  - 열람 기록은 `week` 단계에서 세 종류를 함께 시작한다. 그룹 주소는 `group` 단계 전에는 페이지가 404 라 기록이 생기지 않는다.
- 배포 순서:
  0. (TASK-0a 가 기존 코드에서 `purchases` 에 `on conflict (product_id, target_id)` 를 찾았을 때만) 그 SQL 을 옛 표와 다시 만든 표 모두에서 도는 꼴(같은 대상 행을 먼저 읽고 없을 때 넣기, 또는 충돌 대상을 적지 않는 `insert or ignore`)로 고쳐 단계 표지 없이 먼저 배포한다. 다시 만든 표에는 그 충돌 대상과 맞는 유일 제약이 없어 고치지 않은 옛 코드는 이관 직후 luck-deep·match-deep 결제 확인에서 SQL 오류를 낸다.
  1. 이관 0006 을 운영 D1 에 적용한다. 적용 전후 `select count(*) from purchases` 와 상품별 행 수가 같은지 보고 체크리스트에 적는다. 옛 코드는 새 칸·표를 읽지 않고 luck-deep·match-deep 행의 유일성이 그대로라 그대로 돈다.
  2. 이번 주 단계: 배포 체크리스트(아래)의 로또 대조 기록 항목이 확인됨이고, `LOTTO_BANNED_PHRASES_KO`(ADR-0006)가 그 기록의 금지 표현 목록과 같으며, 그 빌드에서 AC-fortune-calendar-043 TC 가 green 이면 `FORTUNE_CALENDAR_PHASES=week` 로 배포한다. 하나라도 아니면 내지 않는다(REQ-fortune-calendar-015). 배포가 끝난 시각을 체크리스트에 적는다. 이 시각이 NFR-fortune-calendar-04 의 "REQ-fortune-calendar-036 을 담은 운영 배포" 다.
  3. 올해 단계: `FORTUNE_CALENDAR_PHASES=week,year` 로 배포한다. 배포가 끝난 시각을 운영 배포 기록에서 읽어 체크리스트에 적고 2027-01-01T00:00:00+09:00 보다 앞서는지 본다(NFR-fortune-calendar-03, AC-fortune-calendar-044). 체크리스트에 마감 대비 안전 여유로 2026-12-28 을 목표일로 적고, 그날까지 올해 단계 task 가 머지되지 않을 것 같으면 사람에게 출시 순서를 다시 묻는다(PRD N절 A-fortune-calendar-06).
  4. 그룹 단계: 체크리스트의 개인정보처리방침 대조 항목이 확인됨이고, 미충족 판정이 있으면 고친 방침의 운영 배포 시각이 이 배포 시각보다 늦지 않을 때(같은 배포에 담거나 먼저 낸다) `FORTUNE_CALENDAR_PHASES=week,year,group` 으로 배포한다(REQ-fortune-calendar-034, AC-fortune-calendar-034).
  - 2·3·4 는 그때의 main 에서 배포한다. 단계 표지가 다음 단계 코드를 닫아 두므로 main 에 다음 단계 코드가 머지돼 있어도 된다.
- 배포 체크리스트: Source `.planning/epics/fortune-calendar/deploy-checklist.md`(경로는 ADR-0003 과 같은 가정). 항목마다 상태(확인됨·해당 없음·미확인), 확인 시각(오프셋이 붙은 ISO 8601), 근거 칸을 둔다.
  - 이관 0006 운영 적용: 적용 시각, 적용 전후 `purchases` 행 수(전체·상품별), 배포 순서 0 이 필요했는지와 그 배포 커밋 sha.
  - 로또 표시·광고 대조(REQ-fortune-calendar-015, AC-fortune-calendar-015): 대조한 공정위 로또 번호 추천 업체 제재 사례와 표시광고법 조항, 사례별 문제 표현, 금지 표현 목록, 대조 날짜. 대조 날짜는 2의 배포보다 앞서야 한다. 근거에 `LOTTO_BANNED_PHRASES_KO` 를 바꾼 커밋과 AC-fortune-calendar-043 TC 결과를 적는다.
  - 이번 주 단계 운영 배포: 배포 커밋 sha, 배포가 끝난 시각, 단계 표지 값.
  - 올해 단계 운영 배포(NFR-fortune-calendar-03): 배포 커밋 sha, 운영 배포 기록에서 읽은 배포가 끝난 시각, 2027-01-01T00:00:00+09:00 보다 앞서는지.
  - 개인정보처리방침 대조(REQ-fortune-calendar-034): 대조한 방침 조항, 흐름별 판정(생년월일 본인 입력 REQ-fortune-calendar-023, 보관, 나가기 삭제와 나간 멤버의 남은 판 REQ-fortune-calendar-028·050·063, 결과 지우기 REQ-fortune-calendar-030·053, 그룹 지우기 삭제와 남은 판 REQ-fortune-calendar-029·052·054·062, 멤버가 0명이 된 그룹의 지우기와 나간 멤버의 남은 판 REQ-fortune-calendar-065, 멤버 아닌 브라우저의 노출 범위 REQ-fortune-calendar-049), 대조 날짜(4의 배포보다 앞섬). 미충족이 있으면 고친 방침 문장과 그 운영 배포 시각.
  - 그룹 단계 운영 배포: 배포 커밋 sha, 배포가 끝난 시각.
  - 운영 항목: 매주 월요일 재열람 집계 기록(NFR-fortune-calendar-04)과 `revisit-mondays` 의 빠진 월요일 수를 주마다 한 줄로 적는다.
  - 배포 뒤 서명 항목(Q-fortune-calendar-48): 운영에서 이번 주 단계 배포 뒤 둘째 월요일 0시 KST 에 이번 주 영역이 새 주로 바뀌는지 본 기기 확인과 그 서명 id.
- 롤백: 이관은 되돌리지 않는다(칸·표는 지우지 않고 다시 만든 `purchases` 를 옛 표 제약으로 되돌리지 않는다. 세 상품 행이 생긴 뒤에는 옛 제약을 다시 걸 수 없다). 한 단계를 연 뒤 그 단계 상품이 한 건이라도 결제 확인됐으면 단계 표지를 빼지 않는다. 빼면 산 기간 상세 자리가 그려지지 않아 REQ-fortune-calendar-008·019·047 을 어긴다. 그 뒤에는 앞으로 고친다. 결제 확인 전이면 표지에서 그 단계를 빼는 배포로 되돌린다.
- 실패 관측: 열람 기록 쓰기 실패 로그 수, `/api/fortune-calendar/open` 과 그룹 route handler 의 500·409 수, 들어오기 보상 실패 로그 수(ADR-0007)를 기존 서버 로그로 본다. 운영 스크립트는 종료 코드 0 성공, 1 실패(인자 꼴 오류 포함)다.
```

## 3. 공개 API 시그니처 원문

### 3.1 ADR-0005 6절

경로 머리 `apps/web/` 는 확인된 앱 뿌리이고 그 아래 디렉터리 이름은 ADR-0001 N절과 같은 가정이다. 이 절의 모듈은 `person-source.ts`·`now-source.ts` 밖에는 `import 'server-only'` 없이 순수 함수라 단위 시험이 바로 부른다.

```text
apps/web/server/fortune-calendar/kst-period.ts
  export type WeekKey = string   // 'YYYY-MM-DD'. 그 주 월요일의 KST 날짜
  export type DateKey = string   // 'YYYY-MM-DD'. KST 날짜
  export function kstWeekKey(at: Date): WeekKey   // AC-fortune-calendar-001. TZ 를 읽지 않는다
  export function kstYear(at: Date): number   // AC-fortune-calendar-016
  export function kstDateKey(at: Date): DateKey
  export function weekStartsAt(week: WeekKey): Date   // 그 월요일 00:00:00 KST(= 전날 15:00:00Z)
  export function weekEndsAt(week: WeekKey): Date   // 다음 월요일 00:00:00 KST. 구간 밖
  export function weekDays(week: WeekKey): readonly DateKey[]   // 월~일 일곱 날
  export function nextWeekKey(week: WeekKey): WeekKey
  export function previousWeekKey(week: WeekKey): WeekKey
  export function weekOrdinal(week: WeekKey): number   // 1970-01-05 주가 0
  export function nextChangeMonday(at: Date): WeekKey   // nextWeekKey(kstWeekKey(at)). AC-fortune-calendar-039
  export function nextNewYear(at: Date): number   // kstYear(at) + 1. AC-fortune-calendar-048
  export function isWeekKey(raw: string): raw is WeekKey   // 꼴이 맞고 월요일이면 true
  export function isYearKey(raw: string): boolean   // 네 자리 숫자
  export function formatWeekRangeKo(week: WeekKey): string   // '10월 12일(월) ~ 10월 18일(일)'
  export function formatMonthDayKo(date: DateKey): string   // '10월 19일'
  export function formatMonthDayWeekdayKo(date: DateKey): string   // '10월 12일(월)'
  export function formatYearMonthDayKo(at: Date): string   // KST 날짜로 '2026년 10월 14일'. 그룹 만든 날짜 표시
  export function weekdayKo(date: DateKey): string   // '월요일' … '일요일'

apps/web/server/fortune-calendar/calendar-math.ts
  export type Stem = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9   // 갑을병정무기경신임계
  export type Branch = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11   // 자축인묘진사오미신유술해
  export type Element = 'wood' | 'fire' | 'earth' | 'metal' | 'water'
  export interface Pillar { index: number; stem: Stem; branch: Branch }   // index 는 육십갑자 순번 0~59(0 이 갑자)
  export function dayPillar(date: DateKey): Pillar   // (JDN + 49) mod 60
  export function yearPillar(year: number): Pillar   // (year - 4) mod 60. 양력 해 경계
  export function stemElement(stem: Stem): Element
  export type TenGodGroup = 'peer' | 'output' | 'wealth' | 'officer' | 'resource'
  export const TEN_GOD_GROUP_ORDER: readonly TenGodGroup[]   // ['resource', 'peer', 'output', 'wealth', 'officer']. 동점 순서이자 groupIndex 의 기준
  export function groupIndex(group: TenGodGroup): number   // TEN_GOD_GROUP_ORDER 안 순번
  export function tenGodGroup(dayMaster: Stem, other: Stem): TenGodGroup
  export type TenGod = 'bigyeon' | 'geopjae' | 'siksin' | 'sanggwan' | 'pyeonjae' | 'jeongjae' | 'pyeongwan' | 'jeonggwan' | 'pyeonin' | 'jeongin'
  export function tenGod(dayMaster: Stem, other: Stem): TenGod   // 음양이 같으면 앞(편), 다르면 뒤(정)
  export function reduceDigits(n: number): number   // 1~9
  export interface BirthDate { year: number; month: number; day: number }   // 양력
  export function personalYearNumber(birth: BirthDate, year: number): number
  export function personalWeekNumber(birth: BirthDate, week: WeekKey): number   // 2절 식
  export function personalMonthNumber(birth: BirthDate, year: number, month: number): number   // reduce(PY + month)

apps/web/server/fortune-calendar/person-source.ts   // import 'server-only'. 테스트의 모듈 대체 지점
  import type { BirthDate, Stem } from './calendar-math'
  export interface FortunePerson { birth: BirthDate; dayMaster: Stem }
  export interface FortunePair { a: FortunePerson; b: FortunePerson }   // a·b 는 기존 궁합의 두 사람 순서
  export type SubAxisValues = Readonly<Record<string, number>>   // 기존 개인 소축 id → 원값 -2~+2 실수. 0~100 으로 옮기는 것은 ADR-0007 work-axes.ts 의 subAxisPercent 다(Q-fortune-calendar-59)
  export interface PersonSource {
    person(resultId: string): Promise<FortunePerson | null>   // 결과가 없거나 지워졌으면 null
    pair(matchId: string): Promise<FortunePair | null>
    subAxes(resultId: string): Promise<SubAxisValues | null>   // 기존 결과 계산의 개인 소축 원값을 그대로 낸다. 몸체를 채우는 일은 S4a 가 따로 둔 task 다(ADR-0007 N절)
  }
  export function getPersonSource(): PersonSource   // 기존 결과·궁합 계산에 붙인다. 테스트는 vi.mock('…/person-source') 로 픽스처를 낸다

apps/web/server/fortune-calendar/now-source.ts   // import 'server-only'. 테스트의 모듈 대체 지점
  export function getNow(): Date   // systemClock.now()(ADR-0001 time.ts). 페이지·opengraph·route handler 가 요청마다 한 번 부른다

apps/web/server/fortune-calendar/weekly-basis.ts
  import type { FortunePair } from './person-source'
  export interface DayEnergy { date: DateKey; pillar: Pillar; relationA: TenGodGroup; relationB: TenGodGroup }
  export interface WeeklyBasis { week: WeekKey; days: readonly DayEnergy[]; personalWeekA: number; personalWeekB: number; dominantA: TenGodGroup; dominantB: TenGodGroup; bestDay: DateKey }   // days 는 일곱, 월요일부터
  export function computeWeeklyBasis(pair: FortunePair, week: WeekKey): WeeklyBasis   // AC-fortune-calendar-002

apps/web/server/fortune-calendar/weekly-dictionary.ts
  export const WEEKLY_LINE_POOLS: readonly [readonly string[], readonly string[]]   // 두 판에 같은 문자열이 없다
  export const DATE_COURSE_DAYS: readonly string[]   // ['월요일', …, '일요일']
  export const DATE_COURSE_PARTS: readonly string[]   // ['오전', '오후', '저녁']
  export const DATE_COURSE_PLACE_KINDS: Readonly<Record<Element, readonly [string, string]>>
  export const DATE_COURSE_ACTIVITIES: Readonly<Record<string, readonly [string, string, string]>>   // 키는 장소 종류
  export const DATE_COURSE_TEMPLATE = '<시간대> · <장소 종류> · <활동>'

apps/web/server/fortune-calendar/lotto.ts
  export type LottoLine = readonly [number, number, number, number, number, number]   // 오름차순
  export function lottoLines(matchId: string, week: WeekKey): readonly LottoLine[]   // 다섯 줄, 서로 다름. AC-fortune-calendar-010·011
  export function formatLottoLine(line: LottoLine): string   // '3 · 11 · 19 · 24 · 32 · 41'
  export const LOTTO_SEED_PREFIX = 'fortune-calendar/lotto/v1'

apps/web/server/fortune-calendar/weekly-content.ts
  export const WEEK_DEEP_SECTION_TITLES: readonly ['상세 풀이', '데이트 코스', '로또 번호 5게임']
  export function weeklyLine(basis: WeeklyBasis): string   // 2절 식. 판은 WEEKLY_LINE_POOLS[weekOrdinal(basis.week) % 2]
  export function weeklyDeepReading(basis: WeeklyBasis): string
  export interface DateCourse { timeSlot: string; placeKind: string; activity: string; text: string }   // timeSlot = '<요일> <때>', text = '<timeSlot> · <placeKind> · <activity>'
  export function buildDateCourse(basis: WeeklyBasis): DateCourse
  export interface WeeklyDeepSections { reading: string; dateCourse: DateCourse; lotto: readonly LottoLine[] }
  export function weeklyDeepSections(pair: FortunePair, matchId: string, week: WeekKey): WeeklyDeepSections   // ADR-0006 deep-content.ts 만 부른다

apps/web/server/fortune-calendar/year-content.ts
  import type { FortunePair, FortunePerson } from './person-source'
  import type { ReportSection } from '../open-step/report-content'
  export const YEAR_DEEP_SECTION_TITLES: readonly ['올해의 큰 흐름', '달마다 흐름', '올해의 조언']
  export function yearFortune(person: FortunePerson, year: number): string   // AC-fortune-calendar-017. '<year>년은 …'
  export function yearDeepSections(person: FortunePerson, year: number): readonly ReportSection[]   // 세 섹션, 제목은 YEAR_DEEP_SECTION_TITLES 순서. ADR-0006 deep-content.ts 만 부른다
  export function yearMatchLine(pair: FortunePair, year: number): string   // AC-fortune-calendar-049. '<year>년에는 …'
  export function workYearLine(viewer: FortunePerson, peer: FortunePerson, year: number): string   // AC-fortune-calendar-050. 앞의 '<YYYY>년: ' 은 붙이지 않는다
  export function workTipYearLine(viewer: FortunePerson, peer: FortunePerson, year: number): string   // AC-fortune-calendar-052·073. WORK_TIP_LINES 에서 고른다. ADR-0007 group-deep-content.ts 만 부른다

apps/web/server/fortune-calendar/year-dictionary.ts
  export const YEAR_FORTUNE_LINES: Readonly<Record<TenGod, readonly string[]>>   // 개인년 1~9 마다 하나, 아홉
  export const YEAR_MATCH_LINES: readonly string[]
  export const WORK_YEAR_LINES: readonly string[]
  export const WORK_TIP_LINES: readonly string[]   // WORK_YEAR_LINES 와 같은 문자열이 없다
```

### 3.2 ADR-0006 6절

경로 머리 `apps/web/` 는 확인된 앱 뿌리이고 그 아래 디렉터리 이름은 ADR-0001 N절과 같은 가정이다. `PremiumProduct`·`PurchaseRecord`·`PurchaseStore`·`MarkOpenedResult`·`Clock`·`OpenReportErrorCode`·`GuardedRoute`·`ReportSection` 은 ADR-0001 6절의 것이다. `WeekKey`·`WeeklyDeepSections` 는 ADR-0005, `GroupDeepBody`·`OwnershipReader`·`GroupStore`·`resolveGroupDeepOpen` 은 ADR-0007 6절의 것이다.

```text
apps/web/server/purchases/purchase-store.ts   // ADR-0001 의 모듈에 더한다. D1 SQL 은 createD1PurchaseStore, 파일 판정은 createFilePurchaseStore, 시험은 createMemoryPurchaseStore 가 낸다
  export type PeriodProduct = 'week-deep' | 'year-deep' | 'group-deep'
  export type StoredProduct = PremiumProduct | PeriodProduct
  export const PERIOD_PRODUCTS: readonly PeriodProduct[]
  export const FORTUNE_CALENDAR_PURCHASE_COLUMNS: readonly ['period_key', 'viewer_result_id']   // 0006 이관이 purchases 에 더하는 칸 전부. 다시 만든 표의 나머지 칸은 0005 까지의 칸 그대로다
  export const PURCHASES_PERIOD_UNIQUE_INDEX = 'purchases_period_uq'   // 0006 이관이 표 제약 unique (product_id, target_id) 대신 두는 유일 색인 이름(Q-fortune-calendar-55, ADR-0008 6절)
  export type CreatePendingPeriodPurchaseResult = { status: 'created' | 'reused'; purchase: PurchaseRecord } | { status: 'already_bought'; purchase: PurchaseRecord }   // reused 는 같은 기간 키의 결제 확인 전 행, already_bought 는 같은 기간 키의 결제 확인·환불 안 된 행
  // PurchaseRecord 에 더하는 칸(기존 칸은 그대로). product 의 꼴이 StoredProduct 로 넓어진다
  //   product: StoredProduct; periodKey: string | null; viewerResultId: string | null   // luck-deep·match-deep 은 둘 다 null
  export interface PeriodPurchaseQuery { product: PeriodProduct; subjectId: string; periodKey: string; viewerResultId?: string }   // viewerResultId 는 group-deep 일 때만, 그때는 필수
  export interface PendingPeriodPurchase { product: PeriodProduct; subjectId: string; periodKey: string; viewerResultId: string | null; amount: number; startedAt: Date }
  interface PurchaseStore {
    createPendingPeriodPurchase(input: PendingPeriodPurchase): Promise<CreatePendingPeriodPurchaseResult>   // 같은 기간 키에 환불 안 된 행이 없을 때만 settled = 0 행을 넣는다(2절 결제 시작). id 는 결제 대행사 주문 id 로 쓴다. startedAt 은 기존 행 생성 시각 칸이 있으면 그 칸에 쓴다. reused 는 그 행을 바꾸지 않는다. 메모리·파일 구현도 유일 색인과 같은 판정을 낸다
    settlePeriodPurchase(input: { purchaseId: string; paymentKey: string; paidAt: Date }): Promise<{ settled: boolean }>   // settled = 0 인 행만 settled = 1·paid_at·결제 키. period_key 를 바꾸지 않는다. 이미 1 이면 settled false
    findPeriodPurchase(query: PeriodPurchaseQuery): Promise<PurchaseRecord | null>   // 2절 고르기 규칙. 결제 확인 전 행은 돌려주지 않는다(D1·파일·메모리 모두 null). 결제 확인 전 행은 createPendingPeriodPurchase 가 돌려준 purchase 나 기존 findById 로 읽는다(Q-fortune-calendar-56)
    listPeriodPurchases(query: Omit<PeriodPurchaseQuery, 'periodKey'>): Promise<PurchaseRecord[]>   // 기간 상관없이 그 대상(·멤버)의 모든 행(결제 확인 전·환불됨 포함). 정렬은 periodKey 내림차순, 같은 기간은 paid_at 오름차순
    listGroupDeepPurchases(groupId: string): Promise<PurchaseRecord[]>   // 그 그룹 id 의 group-deep 행 전부. ADR-0007 의 지우기·나가기가 쓴다
    getDeepSnapshot(purchaseId: string): Promise<string | null>   // 넣은 content 그대로. JSON.parse 하면 PeriodDeepBody
    putDeepSnapshot(purchaseId: string, content: string, at: Date): Promise<void>   // insert … on conflict(purchase_id) do nothing. content = JSON.stringify(PeriodDeepBody), week-deep 의 lotto 는 LottoLine 숫자 배열(화면 글자 아님, Q-fortune-calendar-57)
  }

apps/web/server/fortune-calendar/products.ts
  export const PERIOD_PRODUCT_PRICE = 1000
  export function periodKeyOf(product: PeriodProduct, at: Date): string   // week-deep → kstWeekKey(at), 나머지 → String(kstYear(at))
  export function isPeriodProduct(raw: string): raw is PeriodProduct
  export function isKoreanLocale(locale: string): boolean
  export function isCurrentPeriod(product: PeriodProduct, periodKey: string, now: Date): boolean   // periodKey === periodKeyOf(product, now)
  export type PaidMarker = { kind: 'week'; week: WeekKey } | { kind: 'year'; year: number } | { kind: 'group'; year: number } | { kind: 'kept'; groupId: string; year: number }
  export function formatPaidMarker(marker: PaidMarker): string   // 'week:2026-10-12' · 'year:2026' · 'group:2027' · 'kept:<groupId>:2027'
  export function parsePaidMarker(raw: string | undefined): PaidMarker | null   // 꼴이 틀리면 null
  export function periodConfirmRedirect(input: { purchase: PurchaseRecord; locale: string; now: Date }, deps?: { groups: GroupStore }): Promise<string>
    // 결제 확인된 세 상품 구매 행의 복귀 주소. group-deep 이면 ADR-0007 isCurrentMember(subjectId, viewerResultId) 로 groupStillMember 를 정해 periodReturnPath 를 부른다. 결제 복귀 route 의 303 Location 과 confirmPayment 의 redirectTo 가 이 값 하나다(Q-fortune-calendar-58)
  export function periodReturnPath(input: { product: PeriodProduct; subjectId: string; locale: string; periodKey: string; now: Date; viewerResultId?: string; groupStillMember?: boolean }): string
    // week-deep: '/<locale>/match/<id>?paid=week:<periodKey>' 에 지금 주가 아니면 '&week=<periodKey>'
    // year-deep: '/<locale>/result/<id>?paid=year:<periodKey>' 에 지금 해가 아니면 '&year=<periodKey>'
    // group-deep 이고 groupStillMember: '/<locale>/group/<id>?paid=group:<periodKey>' 에 지금 해가 아니면 '&year=<periodKey>'
    // group-deep 이고 아니면: '/<locale>/result/<viewerResultId>?paid=kept:<id>:<periodKey>'

apps/web/server/fortune-calendar/payment-requester.ts   // import 'server-only'. 기존 결제 대행사 클라이언트에 붙이는 포트이자 테스트의 모듈 대체 지점
  export interface CheckoutRequest { orderId: string; amount: number; orderName: string; redirect: string }   // 기존 unlockReport 가 돌려주던 { checkout } 칸의 값과 같은 꼴로 TASK-0a 가 맞춘다
  export interface PaymentRequester { requestSinglePayment(input: { orderId: string; amount: number; orderName: string; returnPath: string }): Promise<CheckoutRequest> }   // 단건 결제 요청 한 번. 빌링키·정기 결제 메서드가 없다(AC-fortune-calendar-005)
  export function getPaymentRequester(): PaymentRequester

apps/web/server/fortune-calendar/start-purchase.ts
  export type StartPeriodPurchaseErrorCode = 'invalid_input' | 'not_found' | 'forbidden' | 'solo_group' | 'already_bought' | 'not_korean' | 'not_released' | 'store_failed'
  export type StartPeriodPurchaseResult = { status: 'started'; purchaseId: string; periodKey: string; checkout: CheckoutRequest } | { status: 'error'; code: StartPeriodPurchaseErrorCode }
  export interface StartPeriodPurchaseDeps { store: PurchaseStore; clock: Clock; owners: OwnershipReader; payments: PaymentRequester; groups: GroupStore }
  export function startPeriodPurchase(input: { product: PeriodProduct; subjectId: string; locale: string }, cookieHeader: string | null, deps?: StartPeriodPurchaseDeps): Promise<StartPeriodPurchaseResult>
    // 판정 차례는 2절: invalid_input → not_korean → not_released → (group-deep) not_found·forbidden·solo_group → createPendingPeriodPurchase. week-deep·year-deep 대상(궁합·결과)이 있는지는 보지 않는다. 부르는 쪽(unlockReport)이 먼저 본다(Q-fortune-calendar-56)
    // periodKey = periodKeyOf(product, deps.clock.now()). group-deep 의 viewerResultId 는 소유 쿠키의 결과 가운데 그 그룹 지금 멤버(ADR-0007 resolveViewer). 결제 요청은 createPendingPeriodPurchase 가 created·reused 일 때 그 행 id 를 주문 id 로 한 번. already_bought 면 결제 요청 없이 already_bought. 기존 unlockReport 가 productId 가 세 상품이면 이 함수를 부른다
  export type PeriodPaymentPrecheck = { status: 'approvable'; purchase: PurchaseRecord } | { status: 'already_settled'; purchase: PurchaseRecord } | { status: 'error'; code: 'not_found' | 'store_failed' }
  export function precheckPeriodPayment(input: { purchaseId: string }, deps?: { store: PurchaseStore }): Promise<PeriodPaymentPrecheck>
    // findById 한 번. settled = 0 이면 approvable, 1 이면 already_settled. 기존 confirmPayment 가 세 상품이면 결제 대행사 승인 전에 부르고 approvable 일 때만 승인한다(2절 같은 기간의 구매가 둘)
  export type ConfirmPeriodPaymentResult = { status: 'settled' | 'already_settled'; purchase: PurchaseRecord } | { status: 'error'; code: 'not_found' | 'store_failed' }
  export function confirmPeriodPayment(input: { purchaseId: string; paymentKey: string }, deps?: { store: PurchaseStore; clock: Clock }): Promise<ConfirmPeriodPaymentResult>
    // settlePeriodPurchase(paidAt = clock.now()). 그룹·멤버가 남아 있는지 보지 않고 자동 취소하지 않는다(REQ-fortune-calendar-055). 기존 confirmPayment 가 세 상품이면 precheckPeriodPayment 가 approvable 이고 결제 대행사 승인이 성공한 뒤 이 함수를 부른다

apps/web/server/fortune-calendar/deep-content.ts   // import 'server-only'. 본문을 만드는 유일한 길
  export type PeriodDeepBody =
    | { product: 'week-deep'; sections: WeeklyDeepSections }
    | { product: 'year-deep'; sections: readonly ReportSection[] }
  export function loadPeriodDeepBody(input: { product: 'week-deep' | 'year-deep'; subjectId: string; periodKey: string }): Promise<PeriodDeepBody | null>   // 부르는 곳은 period-deep-view.ts·open-period-deep.ts 뿐
  export function loadGroupDeepBody(input: { groupId: string; viewerResultId: string; year: number }): Promise<GroupDeepBody>   // ADR-0007 groupDeepMembers 를 부른다. 부르는 곳은 ADR-0007 group-deep-view.ts·group-actions.ts(굳히기)·open-period-deep.ts 뿐
  export function deepOutline(product: PeriodProduct): readonly string[]   // 목차·담긴 것 항목 이름. week: WEEK_DEEP_SECTION_TITLES, year: YEAR_DEEP_SECTION_TITLES, group: GROUP_DEEP_SECTION_TITLES

apps/web/server/fortune-calendar/period-deep-view.ts
  export type PeriodDeepView =
    | { kind: 'not_bought'; product: 'week-deep' | 'year-deep'; subjectId: string; periodKey: string; contents: readonly string[] }
    | { kind: 'pre_open'; product: 'week-deep' | 'year-deep'; subjectId: string; periodKey: string; toc: readonly string[] }   // 본문 칸이 없다
    | { kind: 'opened'; product: 'week-deep' | 'year-deep'; subjectId: string; periodKey: string; body: PeriodDeepBody }
  export interface PeriodDeepViewDeps { store: PurchaseStore }
  export function getPeriodDeepView(input: { product: 'week-deep' | 'year-deep'; subjectId: string; periodKey: string }, deps?: PeriodDeepViewDeps): Promise<PeriodDeepView>
    // opened 는 스냅숏이 있으면 그것을 JSON 으로 읽고, 없으면 loadPeriodDeepBody 로 만들어 putDeepSnapshot 한 뒤 돌려준다
  export function listBoughtPastPeriods(input: { product: PeriodProduct; subjectId: string; viewerResultId?: string; now: Date }, deps?: PeriodDeepViewDeps): Promise<string[]>   // 결제 확인·환불 안 됨, 지금 기간 아님, 최근부터, 같은 기간은 하나

apps/web/server/fortune-calendar/match-week-view.ts
  export interface MatchWeekView {
    week: WeekKey; weekRange: string; line: string; nextChange: WeekKey   // weekRange = formatWeekRangeKo(week), nextChange = nextChangeMonday(now)
    yearMatch: { year: number; line: string }
    current: PeriodDeepView; pastWeeks: readonly WeekKey[]; selected: PeriodDeepView | null   // selected 는 selectedWeek 가 pastWeeks 에 있을 때만
    paid: PaidMarker | null   // paid 인자가 current·selected 가운데 pre_open·opened 인 자리를 가리킬 때만
  }
  export function getMatchWeekView(matchId: string, now: Date, query?: { week?: string; paid?: string }, deps?: PeriodDeepViewDeps): Promise<MatchWeekView | null>   // 궁합이 없으면 null

apps/web/server/fortune-calendar/result-year-view.ts
  export interface ResultYearView { year: number; fortune: string; nextChangeYear: number; current: PeriodDeepView; pastYears: readonly number[]; selected: PeriodDeepView | null; paid: PaidMarker | null }
  export function getResultYearView(resultId: string, now: Date, query?: { year?: string; paid?: string }, deps?: PeriodDeepViewDeps): Promise<ResultYearView | null>

apps/web/server/fortune-calendar/open-period-deep.ts
  export type OpenPeriodDeepBody = PeriodDeepBody | { product: 'group-deep'; body: GroupDeepBody }
  export type OpenPeriodDeepResult = { status: 'opened'; body: OpenPeriodDeepBody } | { status: 'error'; code: OpenReportErrorCode }
  export interface OpenPeriodDeepDeps { store: PurchaseStore; clock: Clock; owners: OwnershipReader; groups: GroupStore }
  export function openPeriodDeep(input: { product: PeriodProduct; subjectId: string; periodKey: string; viewerResultId?: string }, cookieHeader: string | null, deps?: OpenPeriodDeepDeps): Promise<OpenPeriodDeepResult>
    // week·year: findPeriodPurchase → markOpened → putDeepSnapshot → 본문. group-deep: viewerResultId 가 소유 쿠키에 없으면 forbidden, 접근·본문은 ADR-0007 resolveGroupDeepOpen
  export function httpStatusOfPeriodOpen(result: OpenPeriodDeepResult): 200 | 400 | 403 | 404 | 409 | 500

apps/web/app/api/fortune-calendar/open/route.ts
  export async function POST(request: Request): Promise<Response>   // 요청 본문 { product: PeriodProduct; subjectId: string; periodKey: string; viewerResultId?: string }, 응답 본문 OpenPeriodDeepResult, 상태 코드 httpStatusOfPeriodOpen

apps/web/server/fortune-calendar/lotto-copy.ts
  export const LOTTO_BANNED_PHRASES_KO: readonly string[]   // REQ-fortune-calendar-015 대조 결과. 대조 전에는 ['행운 번호', '당첨', '확률', '적중', '분석으로 고른', '운이 좋은 번호']
  export const ADVICE_BANNED_PHRASES_KO: readonly string[]   // 건강·의료·투자 조언 금지 표현
  export function lottoCopySurfaces(): ReadonlyArray<{ name: string; text: string }>   // 로또 섹션 제목, 로또 아래 한 줄, 이번 주 상세 결제 화면 메시지 칸 전부, 담긴 것 설명, 사지 않은 주 소개
  export function countBannedMatches(texts: ReadonlyArray<{ name: string; text: string }>, phrases: readonly string[]): { count: number; hits: Array<{ name: string; phrase: string }> }   // 부분 문자열 일치

apps/web/server/fortune-calendar/guarded-routes.ts
  export const FORTUNE_CALENDAR_GUARDED_ROUTES: readonly GuardedRoute[]   // 2절 응답 경로 목록. module·exportName 은 ADR-0001 GuardedRoute 규칙

apps/web/components/fortune-calendar/ux-key.ts
  export type FortuneCalendarScreen = '01' | '02' | '03' | '04' | '05' | '06' | '07' | '08' | '09'
  export function fcKey(screen: FortuneCalendarScreen, element: string): string   // 'ux.fortune_calendar.<NN>.<element>'. 속성 이름은 ADR-0001 UX_KEY_ATTR('data-ux-key')
  export function deepScreenOf(product: PeriodProduct): '01' | '03' | '07'
  export function checkoutScreenOf(product: PeriodProduct): '02' | '04' | '08'
  export function openNoticeElement(product: PeriodProduct): 'anyone_opens_notice' | 'open_notice'   // group-deep 만 open_notice

apps/web/components/fortune-calendar/messages.ts
  export interface WeekAreaMessages { title: string; nextChange: (monday: WeekKey) => string; homeScreen: string }   // '이번 주 운세', '이번 주 운세는 <M>월 <D>일 월요일에 바뀌어요.'
  export const WEEK_AREA_MESSAGES_KO: WeekAreaMessages
  export interface YearAreaMessages { title: (year: number) => string; nextChange: (year: number) => string; homeScreen: string }   // '<YYYY>년 올해 운세', '올해 운세는 <YYYY>년 1월 1일에 바뀌어요.'
  export const YEAR_AREA_MESSAGES_KO: YearAreaMessages
  export const YEAR_MATCH_TITLE_KO: (year: number) => string   // '<YYYY>년 두 사람'
  export interface PreOpenMessages { tocHeading: string; preOpenNotice: string; openNotice: string; openButton: string; opening: string; errorServer: string; errorOffline: string }
  export interface NotBoughtMessages { intro: string; contents: readonly string[]; buyButton: string }
  export interface PeriodDeepMessages { title: string; notBought: NotBoughtMessages; preOpen: PreOpenMessages; paidNotice: string; pastHeading: string; pastItem: (periodKey: string) => string }
  export function periodDeepMessagesKo(product: PeriodProduct, periodKey: string, isCurrent: boolean): PeriodDeepMessages
    // 값은 UX-fortune-calendar-01·03·07 3절 표와 글자 그대로. title: 지금 기간이면 '이번 주 상세'·'<YYYY>년 올해 상세'·'내 기준 그룹 상세', 지난 기간이면 '<M>월 <D>일 주 상세'·'<YYYY>년 올해 상세'
    // paidNotice: '결제가 확인됐어요. <M>월 <D>일(월)부터 시작하는 주의 이번 주 상세예요.'·'결제가 확인됐어요. <YYYY>년 올해 상세예요.'·'결제가 확인됐어요. <YYYY>년 내 기준 그룹 상세예요.'
    // group-deep 의 buyButton 은 '<YYYY>년 그룹 상세 구매하기 · 1,000원'
  export interface PeriodCheckoutMessages { productName: string; target: string; price: string; description: string; deliveryMethodHeading: string; deliveryMethod: string; withdrawalHeading: string; withdrawalNotice: string; openNotice: string; consentLabel: string; payButton: string }
  export function periodCheckoutMessagesKo(product: PeriodProduct, periodKey: string): PeriodCheckoutMessages   // 값은 UX-fortune-calendar-02·04·08 3절 표와 글자 그대로. target 은 periodKey 로 채운다

apps/web/components/fortune-calendar/period-open-state.ts
  export type PeriodOpenState<B> = { phase: 'idle' } | { phase: 'loading' } | { phase: 'error' } | { phase: 'offline' } | { phase: 'opened'; body: B }
  export type PeriodOpenEvent<B> = { type: 'press' } | { type: 'succeeded'; body: B } | { type: 'server_failed' } | { type: 'network_failed' }
  export function periodOpenReducer<B>(state: PeriodOpenState<B>, event: PeriodOpenEvent<B>): PeriodOpenState<B>   // ADR-0001 openStepReducer 와 같은 전이. loading 중 press 는 상태를 바꾸지 않는다

apps/web/components/fortune-calendar/PaidNotice.tsx   // 'use client'
  export function PaidNotice(props: { screen: '01' | '03' | '07' | '09'; text: string }): JSX.Element   // Key: paid_notice, role="status". 그린 뒤 history.replaceState 로 주소의 paid 인자만 걷는다

apps/web/components/fortune-calendar/NotBoughtBlock.tsx   // 훅이 없는 표시 컴포넌트
  export function NotBoughtBlock(props: { screen: '01' | '03' | '07'; messages: NotBoughtMessages; buyHref: string }): JSX.Element   // Key: deep_intro, contents(ul) > contents_item(li), buy_button(a href=buyHref). 이 순서

apps/web/components/fortune-calendar/PreOpenBlock.tsx   // 'use client'
  export interface PreOpenBlockProps<B> { screen: '01' | '03' | '07' | '09'; product: PeriodProduct; toc: readonly string[]; messages: PreOpenMessages; request: { product: PeriodProduct; subjectId: string; periodKey: string; viewerResultId?: string }; onOpened(body: B): void; endpoint?: string }   // endpoint 기본값 '/api/fortune-calendar/open'
  export function PreOpenBlock<B>(props: PreOpenBlockProps<B>): JSX.Element
    // Key: toc_heading, toc(ol) > toc_item(li), pre_open_notice, openNoticeElement(product)(open_button 바로 앞 형제), open_button, open_progress(loading, role=status, open_button 자손), open_error(error·offline, role=alert, open_button 뒤)
    // 요청: fetch(endpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(request) }). 200 이면 onOpened(응답 body)

apps/web/components/fortune-calendar/DeepBody.tsx   // 훅이 없는 표시 컴포넌트
  export interface DeepBodyProps { body: PeriodDeepBody; focusFirst?: boolean }
  export function DeepBody(props: DeepBodyProps): JSX.Element
    // week-deep(01): section_title 셋(tabindex=-1 은 첫째), deep_reading, date_course, lotto_lines > lotto_line 다섯(문서 순서가 body.sections.lotto 순서, 글은 그 줄의 숫자를 formatLottoLine 으로 그린 것), lotto_note
    // year-deep(03): section_title·section_body 섹션마다

apps/web/components/fortune-calendar/PeriodDeepArea.tsx   // 'use client'. 이번 주·올해 상세 자리
  export interface PeriodDeepAreaProps { view: PeriodDeepView; messages: PeriodDeepMessages; buyHref: string; showPaidNotice?: boolean; endpoint?: string }
  export function PeriodDeepArea(props: PeriodDeepAreaProps): JSX.Element
    // Key 화면은 deepScreenOf(view.product). 컨테이너 deep_area > deep_title, (showPaidNotice 이고 pre_open·opened 면) PaidNotice
    // not_bought: NotBoughtBlock. pre_open: PreOpenBlock(성공하면 같은 자리를 DeepBody focusFirst 로 바꾼다). opened: DeepBody

apps/web/components/fortune-calendar/PastPeriodList.tsx
  export interface PastPeriodListProps { screen: '01' | '03' | '07'; heading: string; items: ReadonlyArray<{ periodKey: string; label: string; href: string }>; selected?: string }
  export function PastPeriodList(props: PastPeriodListProps): JSX.Element | null   // items 가 비면 null. Key: 01 은 past_weeks·past_weeks_heading·past_week_item, 03·07 은 past_years·past_years_heading·past_year_item. 고른 항목 aria-current="true"

apps/web/components/fortune-calendar/WeekArea.tsx
  export interface WeekAreaProps { view: MatchWeekView; messages: WeekAreaMessages }
  export function WeekArea(props: WeekAreaProps): JSX.Element   // Key(01): week_area > week_title, week_range, weekly_line, next_change_notice, home_screen_notice. 상세 자리·지난 주 목록은 페이지가 이 뒤에 둔다

apps/web/components/fortune-calendar/YearArea.tsx
  export interface YearAreaProps { view: ResultYearView; messages: YearAreaMessages }
  export function YearArea(props: YearAreaProps): JSX.Element   // Key(03): year_area > year_title, year_fortune, next_change_notice, home_screen_notice

apps/web/components/fortune-calendar/YearMatchLine.tsx
  export interface YearMatchLineProps { year: number; line: string }
  export function YearMatchLine(props: YearMatchLineProps): JSX.Element   // Key(01): year_match_title('<YYYY>년 두 사람'), year_match_line. 6축 점수 바로 앞 형제

apps/web/components/fortune-calendar/PeriodCheckoutBlock.tsx   // 훅이 없는 표시 컴포넌트
  export interface PeriodCheckoutBlockProps { product: PeriodProduct; messages: PeriodCheckoutMessages; consentInputProps?: Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'>; payButtonProps?: Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> }
  export function PeriodCheckoutBlock(props: PeriodCheckoutBlockProps): JSX.Element
    // Key 화면은 checkoutScreenOf(product). 문서 순서: product_name → target → price → product_description → delivery_method → withdrawal_notice → openNoticeElement(product) → consent_label(label, 안에 consent_checkbox) → pay_button
    // input type="hidden" 과 data-ux-key 밖의 data-* 를 내지 않는다

apps/web/components/fortune-calendar/__tests__/period-screens.tsx   // 시험 진입점(ADR-0004 premium-screens.tsx 와 같은 자리 규칙)
  export interface PeriodCheckoutScreenInput { product: PeriodProduct; subjectId: string; locale: string; now: Date; cookieHeader?: string }
  export function periodCheckoutScreenElement(input: PeriodCheckoutScreenInput): Promise<JSX.Element>   // 운영 결제 화면 route 가 그리는 기존 결제 화면을 이 상품으로 렌더한 요소. 결제 대행사 호출은 하지 않는다

// 페이지 기본 export. 인자 꼴은 ADR-0001 6절과 같은 Next.js 판이고 searchParams 가 더해진다
apps/web/app/[locale]/match/[id]/page.tsx
  export default async function Page(props: { params: Promise<{ locale: string; id: string }>; searchParams: Promise<{ week?: string; paid?: string }> }): Promise<JSX.Element>
  // 한국어이고 week 단계가 운영이면 now = getNow(), view = getMatchWeekView(id, now, { week, paid }) 로 <WeekArea/> → <PeriodDeepArea view={view.current}/> → <PastPeriodList/> → (selected 면) <PeriodDeepArea view={view.selected}/> 를 기존 궁합 내용 앞에, <YearMatchLine/> 을 6축 점수 바로 앞에 둔다. 기록은 ADR-0008 recordWeeklyView({ kind: 'match', targetId: id, now, headers: await headers() })
apps/web/app/[locale]/result/[id]/page.tsx
  export default async function Page(props: { params: Promise<{ locale: string; id: string }>; searchParams: Promise<{ year?: string; paid?: string }> }): Promise<JSX.Element>
  // 한국어이고 year 단계가 운영이면 기존 올해 문장 자리에 <YearArea/> → <PeriodDeepArea/> → <PastPeriodList/> → (selected) 를 둔다. 한국어이고 group 단계가 운영이면 기존 luck-deep 자리 뒤에 ADR-0007 의 그룹 자리와 남은 판 자리를 둔다. 기록은 kind 'result'

// 기존 결제 흐름에 붙이는 자리(시그니처는 ADR-0001 6절 그대로)
apps/web/app/actions.ts
  unlockReport(_prev, formData)   // productId 가 세 상품이면 startPeriodPurchase 를 부르고 { checkout } 이나 { error } 를 돌려준다. 본문을 싣지 않는다
  confirmPayment(input)   // 세 상품이면 precheckPeriodPayment → (approvable 일 때만) 결제 대행사 승인 → confirmPeriodPayment 차례다. already_settled 면 승인하지 않고 기존 결제 실패 길로 돌려보낸다. period_key 를 다시 구하지 않는다
    // 세 상품이고 confirmPeriodPayment 가 settled 면 반환값은 { redirectTo: string }(= periodConfirmRedirect, '/' 로 시작하는 같은 사이트 경로, 본문 없음). 그 밖의 결과는 기존 반환 꼴 그대로이고 redirectTo 가 없다. luck-deep·match-deep 은 지금 반환값 그대로(Q-fortune-calendar-58)
  export type PeriodConfirmPaymentActionResult = { redirectTo: string }   // 세 상품 성공 반환 꼴. 결제 화면 클라이언트는 받으면 window.location.assign(redirectTo)
apps/web/app/api/payment/return/[locale]/[productId]/[targetId]/route.ts
  GET   // 세 상품이면 periodConfirmRedirect 의 값으로 303. group-deep 의 groupStillMember 는 ADR-0007 isCurrentMember(groupId, viewerResultId). 본문 없음
```

### 3.3 ADR-0007 6절

경로 머리 `apps/web/` 는 확인된 앱 뿌리이고 그 아래 디렉터리 이름은 ADR-0001 N절과 같은 가정이다. `Clock`·`PurchaseRecord` 는 ADR-0001, `PurchaseStore`·`PaidMarker`·`PreOpenBlock`·`NotBoughtBlock`·`PaidNotice`·`PeriodDeepMessages` 는 ADR-0006, `FortunePerson`·`SubAxisValues`·`PersonSource`·`BirthDate` 는 ADR-0005 6절, `D1Database` 는 기존 포트(`apps/web/lib/db/d1.ts`)다.

```text
apps/web/server/fortune-calendar/ownership.ts   // import 'server-only'
  export interface OwnershipReader { ownedResultIds(cookieHeader: string | null): Promise<readonly string[]> }   // 기존 HMAC 소유 쿠키를 검증해 그 브라우저가 가진 결과 id. 서명이 틀린 쿠키는 뺀다
  export function getOwnershipReader(): OwnershipReader   // 기존 결과 지우기가 쓰는 판정과 같다

apps/web/server/groups/group-store.ts
  export const GROUP_MAX_MEMBERS = 10
  export const FORTUNE_CALENDAR_GROUP_TABLES: readonly ['work_groups', 'work_group_members', 'group_deep_kept_panels', 'group_deep_kept_peers']
  export interface WorkGroup { id: string; creatorResultId: string; createdAt: Date }
  export interface GroupMember { groupId: string; resultId: string; memberNo: number; joinedAt: Date }
  export type AddMemberResult = { result: 'added' | 'already_added'; member: GroupMember } | { result: 'full' } | { result: 'no_group' }
  export type KeptReason = 'deleted' | 'left'
  export interface KeptPanel { purchaseId: string; groupId: string; groupCreatedAt: Date; viewerResultId: string; viewerMemberNo: number; year: number; reason: KeptReason; keptAt: Date }
  export interface KeptPeer { purchaseId: string; peerResultId: string; peerMemberNo: number; content: GroupDeepMemberContent }
  export interface KeptPanelInput { panel: KeptPanel; peers: readonly KeptPeer[] }
  export interface GroupStore {
    createGroup(input: { id: string; creatorResultId: string; requestId: string; now: Date }): Promise<{ group: WorkGroup; created: boolean }>   // 그룹 행과 만든 사람 멤버 행(member_no 1)을 한 batch. 같은 requestId 면 created false 와 기존 그룹
    findGroup(groupId: string): Promise<WorkGroup | null>
    listMembers(groupId: string): Promise<GroupMember[]>   // member_no 오름차순
    countMembers(groupId: string): Promise<number>
    findMemberByRequest(groupId: string, requestId: string): Promise<GroupMember | null>
    listGroupsOfResult(resultId: string): Promise<WorkGroup[]>   // 그 결과가 지금 멤버인 그룹. created_at 내림차순
    addMember(input: { groupId: string; resultId: string; requestId: string; now: Date }): Promise<AddMemberResult>   // 2절 들어오기 4. 조건부 한 문장 + next_member_no 올리기를 한 batch
    leaveGroup(groupId: string, resultId: string, panels: readonly KeptPanelInput[]): Promise<{ removed: boolean; groupDeleted: boolean }>   // 2절 나가기 (1)~(4)를 한 batch. groupDeleted 는 (4)가 그룹 행을 지웠는지. 실패하면 throw 하고 아무것도 바뀌지 않는다
    deleteGroup(groupId: string, panels: readonly KeptPanelInput[]): Promise<void>   // 판 넣기·멤버 행 지우기·그룹 행 지우기를 한 batch. 실패하면 throw 하고 아무것도 바뀌지 않는다
    removeResultEverywhere(resultId: string): Promise<{ groupIds: string[]; deletedGroupIds: string[] }>   // 멤버 행, 동료인 판 동료 행, 산 멤버인 판과 그 동료 행, 멤버 행이 남지 않은 그룹 행을 한 batch. groupIds 는 그 결과가 멤버였던 그룹, deletedGroupIds 는 그 가운데 지운 그룹
    findKeptPanel(purchaseId: string): Promise<KeptPanel | null>
    listKeptPanels(viewerResultId: string): Promise<KeptPanel[]>   // year 내림차순, 같은 해는 group_created_at 내림차순
    listKeptPeers(purchaseId: string): Promise<KeptPeer[]>   // peer_member_no 오름차순
  }
  export function getGroupStore(): GroupStore   // apps/web/lib/db/index.ts 의 store() 가 고른 구현 위에 얹는다

apps/web/server/groups/d1-group-store.ts
  export function createD1GroupStore(db: D1Database): GroupStore   // 시험은 sqliteD1() 을 넘긴다(0006 까지 적용된 메모리 SQLite)
apps/web/server/groups/file-group-store.ts
  export function createFileGroupStore(dir: string): GroupStore   // D1 구현과 같은 판정. 판정·쓰기 사이에 await 이 없다
apps/web/server/groups/memory-group-store.ts
  export interface MemoryGroupStore extends GroupStore { failNext(method: keyof GroupStore, error?: Error): void }   // 저장소 오류 주입(AC-fortune-calendar-032)
  export function createMemoryGroupStore(seed?: { groups?: readonly (WorkGroup & { nextMemberNo: number })[]; members?: readonly GroupMember[]; kept?: readonly KeptPanelInput[] }): MemoryGroupStore

apps/web/server/groups/result-creator.ts   // import 'server-only'. 기존 1:1 초대 결과 만들기에 붙이는 포트
  export type JoinBirthInput = unknown   // 기존 1:1 초대 입력 꼴. TASK-0a 가 기존 타입으로 바꿔 다시 내보낸다(이름은 그대로)
  export function parseJoinInput(form: FormData): JoinBirthInput | null   // 기존 초대 입력 해석기. 한 사람 분만 받는다. 꼴이 틀리면 null
  export interface ResultCreator {
    create(input: JoinBirthInput, locale: string): Promise<{ resultId: string; setCookie: string }>   // 새 결과 저장과 그 결과의 소유 쿠키 Set-Cookie 값
    remove(resultId: string): Promise<void>   // 들어오기 보상. 기존 결과 지우기와 같은 경로이고 onResultDeleted 를 부른다
  }
  export function getResultCreator(): ResultCreator

apps/web/server/groups/work-axes.ts
  export type WorkAxisId = 'pace' | 'structure' | 'communication' | 'decision'
  export interface WorkAxisDef { id: WorkAxisId; label: string; subAxes: readonly string[] }
  export const WORK_AXES: readonly WorkAxisDef[]   // 이 순서. label: '일의 속도' · '계획과 즉흥' · '말하는 방식' · '정하는 방식'. subAxes 는 TASK-0a 가 기존 소축 id 로 채운다
  export const ROMANCE_AXIS_LABELS_KO: readonly string[]   // 기존 연애 6축 이름. 기존 모듈에서 다시 내보낸다
  export class MissingSubAxisError extends Error { subAxis: string }
  export const SUB_AXIS_RAW_MIN = -2
  export const SUB_AXIS_RAW_MAX = 2
  export class SubAxisRangeError extends Error { subAxis: string; value: number }
  export function subAxisPercent(subAxis: string, raw: number): number   // (raw + 2) * 25. 반올림 없음. 유한하지 않거나 -2~+2 밖이면 SubAxisRangeError(Q-fortune-calendar-59)
  export function workAxisValue(values: SubAxisValues, axis: WorkAxisDef): number   // 묶인 소축마다 subAxisPercent 로 옮긴 값의 평균을 Math.round. 없는 소축이면 MissingSubAxisError
  export interface WorkAxisScore { id: WorkAxisId; label: string; score: number; viewerValue: number; peerValue: number }
  export function workAxisScores(viewer: SubAxisValues, peer: SubAxisValues): WorkAxisScore[]   // WORK_AXES 순서. score = 100 - |viewerValue - peerValue|
  export function overallWorkScore(scores: readonly WorkAxisScore[]): number   // 평균의 Math.round

apps/web/server/groups/group-deep-content.ts
  export const GROUP_DEEP_SECTION_TITLES: readonly ['축별 점수', '축별 풀이', '같이 일하는 요령']
  export const GROUP_TIPS_ONLY_TOC: readonly ['같이 일하는 요령']
  export interface GroupAxisLine { id: WorkAxisId; label: string; score: number; reading: string }
  export interface GroupAxisMember { memberNo: number; axes: readonly GroupAxisLine[] }   // 해와 상관없다
  export interface GroupTipMember { memberNo: number; workTip: string }   // 그 해 값
  export interface GroupDeepMemberContent { memberNo: number; axes: readonly GroupAxisLine[]; workTip: string }
  export interface GroupDeepBody { year: number; members: readonly GroupDeepMemberContent[] }   // 동료 번호 순. 동료 0명이면 members 가 빈다
  export interface GroupPartyInput { person: FortunePerson; subAxes: SubAxisValues }
  export function groupAxisContent(viewer: GroupPartyInput, peer: GroupPartyInput & { memberNo: number }): GroupAxisMember   // 해 인자가 없다(REQ-fortune-calendar-064)
  export function groupWorkTip(viewer: GroupPartyInput, peer: GroupPartyInput & { memberNo: number }, year: number): GroupTipMember   // 가장 낮은 축의 요령 문장 + workTipYearLine
  export function groupAxisMembers(input: { groupId: string; viewerResultId: string }, deps?: { groups: GroupStore; persons: PersonSource }): Promise<GroupAxisMember[]>   // 지금 동료 축 부분만. group-deep-view.ts 만 부른다
  export function groupDeepMembers(input: { groupId: string; viewerResultId: string; year: number }, deps?: { groups: GroupStore; persons: PersonSource }): Promise<GroupDeepMemberContent[]>   // 지금 멤버 가운데 보는 멤버와 결과가 없는 멤버를 뺀 나머지. ADR-0006 deep-content.ts 만 부른다

apps/web/server/groups/viewer.ts
  export function resolveViewer(groupId: string, cookieHeader: string | null, deps?: { groups: GroupStore; owners: OwnershipReader }): Promise<GroupMember | null>   // 소유 쿠키의 결과 가운데 지금 멤버, 둘 이상이면 member_no 가 가장 작은 것
  export function isCurrentMember(groupId: string, resultId: string, deps?: { groups: GroupStore }): Promise<boolean>

apps/web/server/groups/group-deep-view.ts
  export type GroupTipsView =
    | { kind: 'not_bought'; year: number }   // 소개와 구매 버튼. 요령 칸이 없다
    | { kind: 'pre_open'; year: number; toc: readonly string[] }   // 연 해가 있으면 GROUP_TIPS_ONLY_TOC, 없으면 GROUP_DEEP_SECTION_TITLES
    | { kind: 'opened'; year: number; tips: readonly GroupTipMember[] }
  export type GroupDeepView =
    | { kind: 'not_bought'; year: number; contents: readonly string[] }
    | { kind: 'pre_open'; year: number; toc: readonly string[] }   // 목차 세 항목. 축·요령 칸이 없다
    | { kind: 'axes_open'; axes: readonly GroupAxisMember[]; current: GroupTipsView }
    | { kind: 'all_left' }
  export interface GroupDeepViewDeps { purchases: PurchaseStore; groups: GroupStore; persons: PersonSource }
  export function getGroupDeepView(input: { groupId: string; viewerResultId: string; now: Date; peerCount: number }, deps?: GroupDeepViewDeps): Promise<GroupDeepView | null>   // 2절 그룹 상세 자리 판정. null 은 자리를 그리지 않음(혼자이고 산 구매 없음)
  export function getGroupTipsView(input: { groupId: string; viewerResultId: string; year: number; peerCount: number; axesOpen: boolean }, deps?: GroupDeepViewDeps): Promise<GroupTipsView | { kind: 'all_left' } | null>   // 고른 지난해. 산 구매가 없으면 null

apps/web/server/groups/group-view.ts
  export interface GroupPeerCard { memberNo: number; overallScore: number; year: number; yearLine: string }
  export type GroupView =
    | { kind: 'no_group' }
    | { kind: 'join'; groupId: string }   // 멤버 정보·멤버 수 칸이 없다
    | { kind: 'member'; groupId: string; selfResultId: string; selfMemberNo: number; isCreatorMember: boolean; isLastMember: boolean; viewerHasKeepablePurchase: boolean; invitePath: string; peers: readonly GroupPeerCard[]; deep: GroupDeepView | null; pastYears: readonly number[]; selected: { year: number; view: GroupTipsView | { kind: 'all_left' } } | null; paid: PaidMarker | null }
  export interface GroupViewDeps { groups: GroupStore; purchases: PurchaseStore; owners: OwnershipReader; persons: PersonSource }
  export function getGroupView(input: { groupId: string; locale: string; now: Date; selectedYear?: string; paid?: string }, cookieHeader: string | null, deps?: GroupViewDeps): Promise<GroupView>
    // 그룹 행이 없거나 결과 있는 멤버가 0명이면 no_group. isLastMember 는 peers 가 빈 member(보는 사람이 유일한 멤버)

apps/web/server/groups/kept-view.ts
  export type KeptPanelState = { kind: 'pre_open'; toc: readonly string[] } | { kind: 'opened'; members: readonly GroupDeepMemberContent[] } | { kind: 'all_left' }
  export interface KeptDeepPanelView { purchaseId: string; groupId: string; groupCreatedAt: Date; year: number; reason: KeptReason; state: KeptPanelState }
  export function getKeptDeepPanels(resultId: string, cookieHeader: string | null, deps?: { groups: GroupStore; purchases: PurchaseStore; owners: OwnershipReader; persons: PersonSource }): Promise<KeptDeepPanelView[]>   // 소유 쿠키에 resultId 가 없으면 []. 구매가 결제 확인·환불 안 됨인 판만. 결과가 없는 동료 행은 뺀다

apps/web/server/groups/result-group-area.ts
  export interface ResultGroupLink { groupId: string; createdAt: Date; role: 'creator' | 'invited'; groupPath: string }
  export function getResultGroupArea(resultId: string, locale: string, cookieHeader: string | null, deps?: { groups: GroupStore; owners: OwnershipReader }): Promise<{ links: readonly ResultGroupLink[] } | null>   // 소유 쿠키에 resultId 가 없으면 null. links 는 created_at 내림차순

apps/web/server/groups/group-deep-open.ts
  export type GroupDeepOpenAccess = { access: 'group'; purchase: PurchaseRecord } | { access: 'kept'; purchase: PurchaseRecord; panel: KeptPanel } | { access: 'denied'; code: 'forbidden' | 'not_found' | 'not_openable' }
  export function resolveGroupDeepOpen(input: { groupId: string; year: number; viewerResultId: string }, cookieHeader: string | null, deps?: { groups: GroupStore; purchases: PurchaseStore; owners: OwnershipReader; persons: PersonSource }): Promise<GroupDeepOpenAccess>   // 2절 그룹 상세 열어보기의 접근. ADR-0006 open-period-deep.ts 만 부른다

apps/web/server/groups/on-result-deleted.ts
  export function onResultDeleted(resultId: string, deps?: { groups: GroupStore }): Promise<void>   // 기존 결과 지우기 경로가 결과를 지운 뒤 부른다. removeResultEverywhere

apps/web/server/groups/group-actions.ts
  export type GroupActionErrorCode = 'invalid_input' | 'not_korean' | 'forbidden' | 'store_failed'
  export type CreateGroupResult = { status: 'created'; groupId: string; groupPath: string; invitePath: string } | { status: 'error'; code: GroupActionErrorCode }
  export type JoinGroupResult = { status: 'joined'; groupId: string; resultId: string; groupPath: string; setCookie: string } | { status: 'full' } | { status: 'no_group' } | { status: 'error'; code: GroupActionErrorCode }
  export type LeaveGroupResult = { status: 'left'; groupDeleted: boolean } | { status: 'no_group' } | { status: 'error'; code: GroupActionErrorCode }   // groupDeleted: 마지막 멤버라 그룹을 지움(REQ-fortune-calendar-065)
  export type DeleteGroupResult = { status: 'deleted' } | { status: 'no_group' } | { status: 'error'; code: GroupActionErrorCode }
  export interface GroupActionDeps { groups: GroupStore; purchases: PurchaseStore; owners: OwnershipReader; results: ResultCreator; persons: PersonSource; clock: Clock; newGroupId(): string }
  export function createGroup(input: { resultId: string; requestId: string; locale: string }, cookieHeader: string | null, deps?: GroupActionDeps): Promise<CreateGroupResult>
  export function joinGroup(input: { groupId: string; requestId: string; form: FormData; locale: string }, deps?: GroupActionDeps): Promise<JoinGroupResult>
  export function leaveGroup(input: { groupId: string }, cookieHeader: string | null, deps?: GroupActionDeps): Promise<LeaveGroupResult>   // 굳히기(reason 'left') 뒤 GroupStore.leaveGroup. 마지막 멤버면 같은 batch 에서 그룹 행까지 지운다
  export function deleteGroup(input: { groupId: string }, cookieHeader: string | null, deps?: GroupActionDeps): Promise<DeleteGroupResult>   // 만든 사람이 아니거나 나간 만든 사람이면 forbidden. 굳히기(reason 'deleted') 뒤 GroupStore.deleteGroup
  export function freezeGroupDeepPanels(input: { groupId: string; viewer: GroupMember; reason: KeptReason; now: Date }, deps?: GroupActionDeps): Promise<KeptPanelInput[]>   // 2절 굳히기. 환불되지 않은 그 멤버 group-deep 구매마다, 이미 판이 있는 구매는 건너뛴다
  export function groupHttpStatus(result: CreateGroupResult | JoinGroupResult | LeaveGroupResult | DeleteGroupResult): 200 | 400 | 403 | 404 | 409 | 500   // full → 409, no_group → 404, not_korean·invalid_input → 400
  export function newGroupId(): string   // 10자 소문자 base32
  export function groupPath(locale: string, groupId: string): string   // '/<locale>/group/<id>'
  export function invitePath(locale: string, groupId: string): string   // '/<locale>/group/<id>/join'

apps/web/app/api/groups/route.ts
  export async function POST(request: Request): Promise<Response>   // 본문 { resultId: string; requestId: string; locale: string }, 응답 CreateGroupResult. group 단계가 닫혀 있으면 404
apps/web/app/api/groups/[id]/join/route.ts
  export async function POST(request: Request, ctx: { params: Promise<{ id: string }> }): Promise<Response>   // 본문 multipart/form-data: requestId, locale, 기존 초대 입력 칸. 응답 JoinGroupResult(setCookie 칸은 Set-Cookie 헤더로 옮기고 본문에서 뺀다)
apps/web/app/api/groups/[id]/leave/route.ts
  export async function POST(request: Request, ctx: { params: Promise<{ id: string }> }): Promise<Response>   // 본문 없음, 응답 LeaveGroupResult
apps/web/app/api/groups/[id]/delete/route.ts
  export async function POST(request: Request, ctx: { params: Promise<{ id: string }> }): Promise<Response>   // 본문 없음, 응답 DeleteGroupResult

apps/web/server/groups/__tests__/fixtures.ts   // 시험 도움 모듈(테스트 파일 꼴이 아니다)
  export function ownershipCookieHeader(resultIds: readonly string[]): Promise<string>   // 기존 서명 함수로 만든 Cookie 헤더 값
  export function fixtureJoinForm(input: { requestId: string; locale: string; birth: BirthDate }): FormData   // 기존 초대 입력 칸을 채운 폼

apps/web/components/fortune-calendar/group-messages.ts   // 값은 각 화면 명세 3절 표와 글자 그대로
  export interface GroupAreaMessages { title: string; linksHeading: string; linkLabel: (createdAt: Date) => string; roleCreator: string; roleInvited: string; intro: string; createButton: string; creating: string; errorServer: string; errorOffline: string; created: string; groupLinkLabel: string; inviteLinkLabel: string }
  export const GROUP_AREA_MESSAGES_KO: GroupAreaMessages   // UX-fortune-calendar-05. linkLabel → '<YYYY>년 <M>월 <D>일에 만든 그룹'
  export interface JoinMessages { title: string; groupExists: string; deviceNotice: string; birthLabel: string; joinButton: string; joining: string; errorServer: string; errorOffline: string; full: string; noGroup: string }
  export const JOIN_MESSAGES_KO: JoinMessages   // UX-fortune-calendar-06
  export interface GroupPageMessages {
    title: string; selfLabel: (memberNo: number) => string; peersHeading: string; memberLabel: (memberNo: number) => string; overallScore: (score: number) => string; yearLine: (year: number, line: string) => string; solo: string; inviteLinkLabel: string
    deepTitle: string; axisLine: (label: string, score: number) => string; tipsTitle: (year: number) => string; tipsIntro: (year: number) => string; allLeft: string; pastHeading: string
    leaveButton: string; deleteButton: string; leaving: string; deleting: string; leaveErrorServer: string; leaveErrorOffline: string; deleteErrorServer: string; deleteErrorOffline: string
    confirmLeaveTitle: string; confirmLeaveMessage: string; confirmDeleteTitle: string; confirmDeleteMessage: string; confirmCreatorNotice: string; confirmLastNotice: string; confirmKeptLeave: string; confirmKeptDelete: string; confirmLeaveOk: string; confirmDeleteOk: string; confirmCancel: string
    noGroup: string
  }
  export const GROUP_PAGE_MESSAGES_KO: GroupPageMessages   // UX-fortune-calendar-07. selfLabel → '나: 동료 <N>', overallScore → '종합 <점수>점', yearLine → '<YYYY>년: <문장>', axisLine → '<축 이름> · <점수>점', confirmLastNotice → '지금 그룹에 나 혼자라 내가 나가면 그룹이 지워지고, 이 초대 링크로 더는 누구도 들어올 수 없어요.'
  export interface KeptPanelMessages { title: (year: number) => string; groupLine: (createdAt: Date, reason: KeptReason) => string; reasonNotice: (reason: KeptReason) => string; memberLabel: (memberNo: number) => string; axisLine: (label: string, score: number) => string; allLeft: string }
  export const KEPT_PANEL_MESSAGES_KO: KeptPanelMessages   // UX-fortune-calendar-09. groupLine → '<YYYY>년 <M>월 <D>일에 만든 그룹 · 지워진 그룹'(또는 '· 내가 나온 그룹')

apps/web/components/fortune-calendar/group-action-state.ts
  export type GroupActionKind = 'create' | 'join' | 'leave' | 'delete'
  export type GroupActionState = { phase: 'idle' } | { phase: 'confirm'; action: 'leave' | 'delete' } | { phase: 'loading'; action: GroupActionKind } | { phase: 'error'; action: GroupActionKind } | { phase: 'offline'; action: GroupActionKind } | { phase: 'full' } | { phase: 'no_group' } | { phase: 'done'; action: GroupActionKind }
  export type GroupActionEvent = { type: 'press'; action: GroupActionKind } | { type: 'confirm' } | { type: 'cancel' } | { type: 'succeeded' } | { type: 'full' } | { type: 'no_group' } | { type: 'server_failed' } | { type: 'network_failed' }
  export function groupActionReducer(state: GroupActionState, event: GroupActionEvent): GroupActionState   // leave·delete 의 press 는 confirm, confirm 은 loading, cancel 은 idle. create·join 의 press 는 바로 loading. loading 중 press 는 상태를 바꾸지 않는다

apps/web/components/fortune-calendar/GroupArea.tsx   // 'use client'. 결과 페이지 그룹 자리(05)
  export interface GroupAreaProps { resultId: string; locale: string; links: readonly ResultGroupLink[]; messages: GroupAreaMessages; endpoint?: string }   // endpoint 기본값 '/api/groups'
  export function GroupArea(props: GroupAreaProps): JSX.Element
    // Key(05): group_area > group_title, (links 가 있으면) group_links > group_links_heading, group_link_item(a, 링크마다) + group_link_role, group_intro, create_button(loading 동안 disabled·aria-busy), create_progress(role=status, 버튼 자손), create_error(role=alert, 버튼 뒤), created_notice(role=status), group_link_label, group_link(a), invite_link_label, invite_link
    // 요청: fetch(endpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ resultId, requestId, locale }) })

apps/web/components/fortune-calendar/JoinForm.tsx   // 'use client'
  export interface JoinFormProps { groupId: string; locale: string; messages: JoinMessages; endpoint?: string }   // endpoint 기본값 '/api/groups/<groupId>/join'
  export function JoinForm(props: JoinFormProps): JSX.Element
    // Key(06): join_area > join_title, group_exists_notice, device_notice(입력 폼 앞), join_form(form, 안에 기존 1:1 초대 입력 칸 컴포넌트와 birth_input), join_button, join_progress, join_error, full_notice(full), no_group_notice(no_group)
    // 요청: fetch(endpoint, { method: 'POST', body: FormData(requestId, locale, 입력 칸) }). loading 동안 입력 칸은 readOnly, 실패해도 값이 남는다

apps/web/components/fortune-calendar/NoGroupNotice.tsx
  export function NoGroupNotice(props: { screen: '06' | '07'; text: string }): JSX.Element   // Key: no_group_notice

apps/web/components/fortune-calendar/GroupPeerList.tsx   // 훅이 없는 표시 컴포넌트
  export interface GroupPeerListProps { peers: readonly GroupPeerCard[]; invitePath: string; messages: GroupPageMessages }
  export function GroupPeerList(props: GroupPeerListProps): JSX.Element   // Key(07): member_list_heading, member_list > member_card > member_label, overall_score, year_line. peers 가 비면 member_list 대신 solo_notice 와 바로 아래 GroupInviteLink

apps/web/components/fortune-calendar/GroupInviteLink.tsx
  export function GroupInviteLink(props: { invitePath: string; label: string }): JSX.Element   // Key(07): invite_link_label, invite_link. 한 페이지에 하나

apps/web/components/fortune-calendar/GroupDeepArea.tsx   // 'use client'. 그룹 페이지 내 기준 그룹 상세 자리(07)
  export interface GroupDeepAreaProps { groupId: string; viewerResultId: string; view: GroupDeepView; messages: GroupPageMessages; deepMessages: PeriodDeepMessages; buyHref: string; showPaidNotice?: boolean }
  export function GroupDeepArea(props: GroupDeepAreaProps): JSX.Element
    // Key(07): deep_area > deep_title, (showPaidNotice) PaidNotice
    // not_bought: NotBoughtBlock(07). pre_open: PreOpenBlock(07, toc 세 항목, request.viewerResultId), 성공하면 축 부분과 요령 부분으로 바꾼다
    // axes_open: deep_member(동료마다) > deep_member_label(tabindex=-1 은 첫째), axis_score(축마다), axis_reading; 이어 tips_area > tips_title, [not_bought: tips_intro, buy_button | pre_open: PreOpenBlock(07, 한 항목) | opened: tip_member(동료마다) > tip_member_label, work_tips]
    // all_left: all_left_notice

apps/web/components/fortune-calendar/GroupTipsArea.tsx   // 'use client'. 고른 지난해 요령 자리(07)
  export interface GroupTipsAreaProps { groupId: string; viewerResultId: string; year: number; view: GroupTipsView | { kind: 'all_left' }; axesOpen: boolean; messages: GroupPageMessages; deepMessages: PeriodDeepMessages; showPaidNotice?: boolean }
  export function GroupTipsArea(props: GroupTipsAreaProps): JSX.Element   // Key(07): tips_area > tips_title, (showPaidNotice) PaidNotice, PreOpenBlock | tip_member > tip_member_label, work_tips | all_left_notice. axesOpen 이 거짓인 채 열면 router.refresh()

apps/web/components/fortune-calendar/GroupActions.tsx   // 'use client'
  export interface GroupActionsProps { groupId: string; isCreatorMember: boolean; isLastMember: boolean; viewerHasKeepablePurchase: boolean; messages: GroupPageMessages }
  export function GroupActions(props: GroupActionsProps): JSX.Element
    // Key(07): leave_button, (isCreatorMember 일 때만) delete_button, action_progress(누른 버튼 자손, role=status), action_error(누른 버튼 뒤, role=alert)
    // confirm 상태: confirm_dialog(role=dialog, aria-modal=true) > confirm_title(열릴 때 초점), [나가기이고 isLastMember: confirm_last_notice | 그 밖: confirm_message, (나가기이고 isCreatorMember) confirm_creator_notice], (viewerHasKeepablePurchase) confirm_kept_notice, confirm_cancel, confirm_ok. 취소가 먼저
    // 요청: confirm_ok 를 누른 때만 fetch('/api/groups/<id>/leave' | '/api/groups/<id>/delete', { method: 'POST' }). 성공하면 router.refresh()

apps/web/components/fortune-calendar/KeptDeepPanel.tsx   // 'use client'. 결과 페이지 남은 판(09)
  export interface KeptDeepPanelProps { resultId: string; panel: KeptDeepPanelView; messages: KeptPanelMessages; deepMessages: PeriodDeepMessages; showPaidNotice?: boolean }
  export function KeptDeepPanel(props: KeptDeepPanelProps): JSX.Element
    // Key(09): kept_area > kept_title, kept_group, kept_notice, (showPaidNotice) PaidNotice
    // pre_open: PreOpenBlock(09, request { product: 'group-deep', subjectId: groupId, periodKey: year, viewerResultId: resultId }), 성공하면 opened 꼴
    // opened: deep_member(동료마다) > deep_member_label, axis_score(축마다), axis_reading, work_tips
    // all_left: all_left_notice

// 페이지 기본 export. 인자 꼴은 ADR-0001 6절과 같은 Next.js 판
apps/web/app/[locale]/group/[id]/page.tsx
  export default async function Page(props: { params: Promise<{ locale: string; id: string }>; searchParams: Promise<{ year?: string; paid?: string }> }): Promise<JSX.Element>
  // group 단계가 닫혀 있으면 notFound(). 한국어가 아니면 redirect('/ko/group/<id>'). getGroupView(…, (await headers()).get('cookie')). no_group → <NoGroupNotice screen="07"/>, join → <JoinForm/>, member → 컨테이너 group_page(Key 07) 안에 group_title('우리 직장 그룹')·self_label → <GroupPeerList/> → (deep 이 있으면) <GroupDeepArea/> → <PastPeriodList screen="07"/> → (selected) <GroupTipsArea/> → (혼자가 아니면) <GroupInviteLink/> → <GroupActions/>. 기록은 no_group 이 아니면 ADR-0008 recordWeeklyView({ kind: 'group', targetId: id, now, headers: await headers() })
  export async function generateMetadata(): Promise<Metadata>   // { robots: { index: false, follow: false } }
apps/web/app/[locale]/group/[id]/join/page.tsx
  export default async function Page(props: { params: Promise<{ locale: string; id: string }> }): Promise<JSX.Element>   // group 단계가 닫혀 있으면 notFound(). 한국어가 아니면 redirect('/ko/group/<id>/join'). 그룹 없음 → <NoGroupNotice screen="06"/>, 멤버 브라우저 → 그룹 주소로 307, 아니면 <JoinForm/>
  export async function generateMetadata(): Promise<Metadata>   // 위와 같다
apps/web/app/[locale]/group/[id]/opengraph-image.tsx
  export default async function Image(props: { params: Promise<{ locale: string; id: string }> }): Promise<Response>   // 고정 그림. 저장소를 읽지 않는다
apps/web/app/[locale]/group/[id]/loading.tsx
apps/web/app/[locale]/group/[id]/join/loading.tsx
  export default function Loading(): JSX.Element   // 기존 결과·궁합 페이지 loading.tsx 와 같은 꼴

// 결과 페이지(ADR-0006 6절)에 붙이는 자리: 한국어이고 group 단계가 운영이면 기존 luck-deep 자리 뒤에 getResultGroupArea 가 null 이 아닐 때 <GroupArea/>, 그 뒤에 getKeptDeepPanels 의 판마다 <KeptDeepPanel/>(paid 표지가 kept:<groupId>:<year> 인 판에 showPaidNotice)
```

### 3.4 ADR-0008 6절

경로 머리 `apps/web/` 는 확인된 앱 뿌리이고 그 아래 디렉터리 이름은 ADR-0001 N절과 같은 가정이다. 운영 스크립트의 시각 인자는 ADR-0001 `parseIsoWithOffset`, 출력 시각은 `formatKst` 로 쓴다. `PeriodProduct` 는 ADR-0006, `WeekKey`·`DateKey` 는 ADR-0005 6절의 것이다.

```text
apps/web/migrations/0006_fortune_calendar.sql   // D1 이관. purchases 다시 만들기(Q-fortune-calendar-55) 하나와 칸·표 추가. <옛 칸 정의>·<옛 칸 목록>·<옛 색인·트리거> 는 TASK-0a 가 0001~0005 에서 글자 그대로 옮긴다
  pragma defer_foreign_keys = true;
  create table purchases_new (<옛 칸 정의 전부, 표 제약 unique (product_id, target_id) 만 뺌>, period_key text, viewer_result_id text);
  insert into purchases_new (<옛 칸 목록>) select <옛 칸 목록> from purchases;
  drop table purchases;
  alter table purchases_new rename to purchases;
  <옛 색인·트리거를 같은 정의로 다시 만듦>;
  create unique index purchases_period_uq on purchases (product_id, target_id, coalesce(period_key, ''), coalesce(viewer_result_id, '')) where period_key is null or refunded_at is null;
  create index purchases_period_idx on purchases (product_id, target_id, period_key);
  create table period_deep_snapshots (purchase_id text primary key, content text not null, created_at text not null);
  create table work_groups (id text primary key, creator_result_id text not null, created_at text not null, next_member_no integer not null, create_request_id text unique);
  create table work_group_members (group_id text not null, result_id text not null, member_no integer not null, joined_at text not null, join_request_id text unique, primary key (group_id, result_id), unique (group_id, member_no));
  create index work_group_members_result_idx on work_group_members (result_id);
  create table group_deep_kept_panels (purchase_id text primary key, group_id text not null, group_created_at text not null, viewer_result_id text not null, viewer_member_no integer not null, year integer not null, reason text not null, kept_at text not null);
  create index group_deep_kept_panels_viewer_idx on group_deep_kept_panels (viewer_result_id);
  create index group_deep_kept_panels_group_idx on group_deep_kept_panels (group_id);
  create table group_deep_kept_peers (purchase_id text not null, peer_result_id text not null, peer_member_no integer not null, content text not null, primary key (purchase_id, peer_result_id));
  create index group_deep_kept_peers_peer_idx on group_deep_kept_peers (peer_result_id);
  create table weekly_views (kind text not null, target_id text not null, week_start text not null, first_viewed_at text not null, primary key (kind, target_id, week_start));
  create index weekly_views_week_idx on weekly_views (week_start, kind);
  create table revisit_reports (report text not null, target text not null, kind text not null, denominator integer not null, numerator integer not null, rate_percent real, ran_at text not null);

apps/web/server/fortune-calendar/release.ts   // 테스트의 모듈 대체 지점이기도 하다
  export type FortuneCalendarPhase = 'week' | 'year' | 'group'
  export function releasedPhases(): ReadonlySet<FortuneCalendarPhase>   // process.env.FORTUNE_CALENDAR_PHASES 를 요청마다 읽는다. 모르는 이름은 버린다. 값이 없으면 빈 집합
  export function isPhaseReleased(phase: FortuneCalendarPhase): boolean
  export function phaseOf(product: PeriodProduct): FortuneCalendarPhase   // week-deep → week, year-deep → year, group-deep → group

apps/web/server/metrics/weekly-views.ts
  export type ViewKind = 'match' | 'result' | 'group'
  export const WEEKLY_VIEW_COLUMNS: readonly ['kind', 'target_id', 'week_start', 'first_viewed_at']   // weekly_views 칸 전부(AC-fortune-calendar-046)
  export interface WeeklyViewRow { kind: ViewKind; targetId: string; week: WeekKey; firstViewedAt: Date }
  export interface WeeklyViewStore {
    recordFirstView(row: WeeklyViewRow): Promise<{ inserted: boolean }>   // insert … on conflict do nothing
    listViews(weeks: readonly WeekKey[]): Promise<WeeklyViewRow[]>
  }
  export function getWeeklyViewStore(): WeeklyViewStore   // store() 가 고른 구현(D1·파일) 위에 얹는다
  export function createD1WeeklyViewStore(db: D1Database): WeeklyViewStore
  export function createMemoryWeeklyViewStore(seed?: readonly WeeklyViewRow[]): WeeklyViewStore & { failNext(error?: Error): void; rows(): WeeklyViewRow[] }
  export const LINK_PREVIEW_BOT_PATTERNS: readonly RegExp[]
  export function isLinkPreviewBot(userAgent: string | null): boolean
  export function isPrefetchRequest(headers: Headers): boolean   // Next-Router-Prefetch: 1, Purpose: prefetch, Sec-Purpose: prefetch
  export function recordWeeklyView(input: { kind: ViewKind; targetId: string; now: Date; headers: Headers }, deps?: { store: WeeklyViewStore }): Promise<'recorded' | 'already' | 'skipped_bot' | 'skipped_prefetch' | 'failed'>   // throw 하지 않는다. 페이지는 (await headers()) 를 넘긴다

apps/web/server/metrics/revisit.ts
  export const YEARLY_REVISIT_WEEKS: readonly ['2027-01-04', '2027-01-11', '2027-01-18', '2027-01-25']
  export const YEARLY_REVISIT_COHORT_YEAR = 2026
  export interface RevisitLine { kind: ViewKind; denominator: number; numerator: number; ratePercent: number | null }   // ratePercent = Math.round(numerator / denominator * 10000) / 100, 분모 0 이면 null
  export interface WeeklyRevisitResult { targetWeek: WeekKey; previousWeek: WeekKey; lines: readonly RevisitLine[] }   // lines 는 match, result, group 순서 셋
  export function computeWeeklyRevisit(rows: readonly WeeklyViewRow[], targetWeek: WeekKey): WeeklyRevisitResult   // targetWeek 가 월요일이 아니면 throw
  export interface YearlyRevisitResult { cohortYear: number; weeks: readonly WeekKey[]; denominator: number; numerator: number; ratePercent: number | null }
  export function computeYearlyRevisit(results: ReadonlyArray<{ id: string; createdAt: Date }>, rows: readonly WeeklyViewRow[]): YearlyRevisitResult   // 분모는 kstYear(createdAt) === 2026, 분자는 YEARLY_REVISIT_WEEKS 에 kind 'result' 기록
  export interface RevisitReportRow { report: 'weekly' | 'yearly'; target: string; kind: ViewKind; denominator: number; numerator: number; ratePercent: number | null; ranAt: Date }
  export function toReportRows(result: WeeklyRevisitResult | YearlyRevisitResult, ranAt: Date): RevisitReportRow[]   // yearly 는 kind 'result' 한 행
  export function missingRevisitMondays(reports: readonly RevisitReportRow[], since: DateKey, until: DateKey): DateKey[]   // since~until 의 월요일 가운데 그날 KST 에 ranAt 이 있고 target 이 그 앞 주 월요일인 weekly 행이 없는 날
  export function formatWeeklyRevisit(result: WeeklyRevisitResult, ranAt: Date): string[]   // 첫 줄 '실행 시각: ' + formatKst(ranAt), 이어 종류마다 한 줄, 끝 JSON 한 줄
  export function formatYearlyRevisit(result: YearlyRevisitResult, ranAt: Date): string[]

apps/web/server/metrics/revisit-store.ts
  export interface RevisitReportStore { append(rows: readonly RevisitReportRow[]): Promise<void>; list(): Promise<RevisitReportRow[]> }
  export function createD1RevisitReportStore(db: D1Database): RevisitReportStore
  export function getRevisitReportStore(): RevisitReportStore

apps/web/server/metrics/result-created-source.ts
  export interface ResultCreatedSource { listResultsCreated(): Promise<Array<{ id: string; createdAt: Date }>> }   // 기존 결과 표의 만든 시각. 지워진 결과는 없다
  export function getResultCreatedSource(): ResultCreatedSource

apps/web/scripts/ops/weekly-revisit.ts
  CLI 인자: --week <YYYY-MM-DD, 월요일> [--record]   // 출력 formatWeeklyRevisit. --record 면 revisit_reports 에 세 행. 종료 코드 0 성공, 1 실패(월요일이 아니거나 꼴 오류 포함)
apps/web/scripts/ops/yearly-revisit.ts
  CLI 인자: [--record]   // 출력 formatYearlyRevisit. 종료 코드 0·1
apps/web/scripts/ops/revisit-mondays.ts
  CLI 인자: --since <YYYY-MM-DD> [--until <YYYY-MM-DD>]   // until 기본값은 실행 시각의 KST 날짜. 출력: 빠진 월요일 목록과 수, 끝 JSON 한 줄. 종료 코드 0(빠진 날 0), 2(빠진 날 있음), 1 실패

.planning/epics/fortune-calendar/deploy-checklist.md   // Source 저장소. 경로는 가정(2절 배포 체크리스트)
  항목: 이관 0006 운영 적용 | 로또 표시·광고 대조 | 이번 주 단계 운영 배포 | 올해 단계 운영 배포 | 개인정보처리방침 대조 | 그룹 단계 운영 배포 | 운영 항목(주마다 한 줄) | 배포 뒤 서명
  칸: 상태(확인됨 | 해당 없음 | 미확인), 확인 시각(ISO 8601 + 오프셋), 근거
```

## 4. CI 체크 원문(ADR-0008 7절)

```text
이 에픽은 새 CI 체크와 새 job 을 두지 않는다. ADR-0003 7절이 둔 workflow `.github/workflows/ci.yml` 과 그 job 둘(CIC-0001·CIC-0002)을 쓰고, CIC-0002 에만 인수 테스트 JSON 리포트를 쓰고 올리는 단계를 더한다(아래 CIC-0002 줄). 트리거가 `pull_request` 의 `branches: [main, 'epic/**']` 라서 epic root `epic/fortune-calendar` 로 가는 task PR 과 S5 뒤 main 으로 가는 epic root 머지 PR 에서 이미 돈다. 새 CIC-ID 를 두지 않는 까닭: CIC-ID 는 프로젝트 범위라 이 절에 CIC-0001·0002 제목줄을 다시 두면 같은 ID 가 두 ADR 에 정의된다. 새 ID 를 두면 job name 앞머리 앵커 때문에 같은 다섯 명령을 도는 job 을 하나 더 만들어야 해서 PR 마다 같은 검사가 두 번 돈다. 그래서 이 절은 두 job 이 이 에픽에서 무엇을 막는지와 이 에픽이 지킬 전제만 적는다. 두 job 의 정의(명령·필수 여부·실행기·인수 테스트 거르기)의 정본은 ADR-0003 7절이다.

이 에픽에서 두 job:

- CIC-0001 로컬 게이트(job `.github/workflows/ci.yml#cic-0001-local-gates`, job name `CIC-0001 local gates`)
  - 필수 여부: 필수. `epic/fortune-calendar` 로 가는 task PR 과 main 으로 가는 머지 PR 에서 머지를 막는 체크는 이것 하나다.
  - 명령(이 순서로 한 job 에서, 하나라도 실패하면 job 실패):
    1. `corepack pnpm install --frozen-lockfile --prefer-offline`
    2. `corepack pnpm test --exclude '**/acceptance/**'`
    3. `corepack pnpm typecheck`
    4. `corepack pnpm --filter @crossfate/web lint`
    5. `corepack pnpm build`
  - 로컬 게이트와 차이: 없다. 입력 사본 `settings/local-gates.json`(출처 Source `ultra.config.json`)의 `gates` 다섯 명령과 순서·글자가 같다. 2의 `--exclude '**/acceptance/**'` 는 ADR-0009 의 `--exclude-tags acceptance` 를 vitest 로 적은 꼴이고 로컬 게이트도 이미 이 꼴이라 N절에 맞출 일이 없다.
  - 이 에픽에서 덮는 것: 6절의 새 모듈(`release.ts`, `server/metrics/*`, `scripts/ops/*` 셋)과 ADR-0005~0007 의 모듈이 모두 `apps/web/` 아래라 3의 타입 검사·4의 web lint·5의 빌드를 받는다. 비인수 단위 테스트는 2에서 돈다.
- CIC-0002 인수 테스트(job `.github/workflows/ci.yml#cic-0002-acceptance`, job name `CIC-0002 acceptance`)
  - 필수 여부: 비필수. job id 와 이름에 acceptance 가 들어 `ci_required.py` 의 `ACCEPTANCE_RE` 가 필수 체크에서 빼고 ADR-0003 7절이 `- 필수 여부: 비필수` 로 적었다. 이 에픽 TASK-0b PR 과 그 뒤 구현 task PR 동안 red 가 정상이다.
  - 명령(이 순서로 한 job 에서):
    1. `corepack pnpm install --frozen-lockfile --prefer-offline`
    2. `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json`
    3. 업로드 단계 `actions/upload-artifact@v4`(`if: always()`, `name: ultra-acceptance-report`, `path: acceptance-report.json`, `if-no-files-found: warn`)
  - 이 에픽이 바꾸는 것: ADR-0003 7절 판의 2는 리포터 인자가 없고 3이 없다. 이 에픽은 2에 JSON 리포터(`--reporter=json --outputFile.json=<파일>`, vitest)를 더하고 3을 더한다. `--reporter=default` 는 job 로그에 지금과 같은 사람이 읽는 출력을 남기려고 함께 둔다. 2가 red 여도 3은 돈다(`if: always()`). 리포트가 있어야 S4b task 검증과 S5 가 골든 TC(테스트 계획의 TC-fortune-calendar-025·050, `oracle: golden`)를 PR head·시험 대상 커밋의 CI 결과로 판정한다(pipeline 골든 TC 판정). 리포트가 없으면 그 두 TC 가 `verify_unavailable` 로 멈춘다. job id·job name·필수 여부·대상 경로는 바꾸지 않는다. 시크릿을 쓰지 않는다(업로드는 workflow 기본 토큰으로 한다).
  - 로컬 게이트와 차이: 로컬 게이트에는 이 job 이 없다. 인수 테스트는 S4b 동안 red 일 수 있어 필수 게이트에 넣지 않는다(ADR-0009 2.2·2.3). 리포터 인자와 업로드는 CI 에만 있는 단계라 로컬 게이트에 맞출 일이 없다.
  - 이 에픽에서 덮는 것: 이 에픽 자동 TC 는 `test/acceptance/`·`integration_test/acceptance/` 아래(하위 디렉터리는 테스트 계획 4절이 정한다)에 있어야 이 job 에서 돌고 CIC-0001 에서 빠진다. 경로에 `acceptance` 디렉터리가 없는 곳에 둔 TC 는 CIC-0001 에서 돌아 red 일 때 task PR 을 모두 막는다. 같은 job 이 open-to-unlock 인수 테스트도 함께 돌린다. `[S3]` 표지 질문 Q-fortune-calendar-56·57 의 답(테스트 계획을 고치고 설계는 그대로)으로 고친 TC-fortune-calendar-005·010 도 이 경로의 인수 TC 라 이 job 에서 돌고, 두 답은 job·명령·필수 여부를 바꾸지 않는다. `[S3]` 표지 질문 Q-fortune-calendar-58 의 답(기간 상품 `confirmPayment` 가 성공 때 복귀 주소를 돌려주고 TC-fortune-calendar-017 이 그 주소를 보게 고침)도 같다. TC-fortune-calendar-017 은 integration TC 라 `integration_test/acceptance/` 아래에서 이 job 으로 돌고 job·명령·필수 여부는 그대로다.

NFR 과의 관계: 두 job 의 `checks:` 줄은 ADR-0003 의 것이고 이 에픽 NFR 을 잇지 않는다. NFR-fortune-calendar-01·02·05 는 테스트 계획의 TC 가 `verifies` 로 잇고 그 TC 는 CIC-0002 에서 돈다. NFR-fortune-calendar-03·04 는 `verification: manual` 이고 배포 체크리스트와 `revisit_reports` 기록으로 판정해(2절) CI 체크로 두지 않는다.

이 에픽이 지킬 전제:

- workflow 가 epic root 에 있어야 한다. PR 의 workflow 는 그 PR 의 가지에 있는 `.github/workflows/ci.yml` 로 돈다. `epic/fortune-calendar` 를 open-to-unlock epic root 가 main 에 머지되기 전의 main 에서 따면 그 파일이 없어 체크가 하나도 서지 않고 task 검증이 `ci_red` 로 막는다(pipeline 「CI 필수 체크」 GCIF). S4a 는 epic root 를 open-to-unlock 머지 뒤의 main 에서 따거나 TASK-0a 에서 main 을 epic root 에 먼저 머지하고 두 job 이 `epic/fortune-calendar` PR 에서 도는지 본다.
- 단계 표지 `FORTUNE_CALENDAR_PHASES` 는 두 job 의 환경에 넣지 않는다. 값이 없으면 어느 단계도 열리지 않으므로 단계가 열린 동작을 보는 테스트는 `release.ts` 를 `vi.mock` 으로 바꾸거나 테스트 안에서 값을 정하고 되돌린다(N절). Q-fortune-calendar-56 답대로 결제 시작이 `started` 를 내기를 보는 TC 도 전제에서 그 단계를 이 꼴로 연다. job 환경에 값을 넣어 열면 닫힌 단계의 `not_released` 를 보는 TC 가 CI 에서만 깨진다. 빌드 결과물은 단계 값에 기대지 않는다(N절).
- `TZ` 는 job 환경에 넣지 않는다. GitHub 호스트 실행기의 기본 UTC 로 돌고 로컬 게이트는 운영자 터미널의 KST 로 돌아서, 주·해 경계가 실행기 시간대에 기대는 코드(ADR-0005 은 KST 를 `getNow()` 와 고정 오프셋으로 셈한다)는 둘 가운데 한쪽에서 깨진다. 한쪽만 red 면 시간대 의존으로 보고 코드를 고친다. 테스트가 `TZ` 를 정하지 않는다.
- 이관 0006 은 CI 에서 어느 D1 에도 적용하지 않는다. 운영 적용은 2절 배포 순서 1 의 운영자 몫이다. 이관 SQL 을 읽는 저장소 시험을 두면 비인수 단위 테스트로 CIC-0001 의 2에서 돈다. 이관 SQL 만 보는 별도 job 은 로컬 게이트에 없어 두지 않는다.
- `purchases` 다시 만들기(Q-fortune-calendar-55 답대로, 2절 이관)를 지키는 시험은 필수 체크에서 돌아야 한다. 3절 리스크 표의 저장소 시험(0001~0005 를 적용한 시험 DB 와 0006 적용 뒤의 `pragma table_info(purchases)`·`purchases` 색인·트리거 목록 견주기)과 luck-deep·match-deep 행의 유일성이 그대로인지 보는 시험은 `acceptance` 디렉터리 밖에 둬 CIC-0001 의 2에서 돌게 한다. 인수 경로에 두면 비필수 CIC-0002 에서만 돌아 옛 칸 정의를 잘못 옮긴 이관이 머지를 막지 못한다.
- open-to-unlock 의 AC-open-to-unlock-040 시험은 0006 의 두 칸 때문에 이 에픽 머지 뒤 red 가 된다(N절 2026-10-23 판). 그 시험이 인수 경로에 있으면 CIC-0002 만 red 가 되어 머지를 막지 않지만 S5 의 open-to-unlock 회귀로 보이므로, TASK-0a 가 그 시험을 `sqliteD1UpTo(5)` 로 묶는 고침을 같은 PR 에 담아 CIC-0002 에서 open-to-unlock TC 가 다시 green 인지 본다. 인수 경로 밖에 있으면 CIC-0001 이 red 가 되어 TASK-0a PR 부터 막히므로 같은 PR 에서 고쳐야 한다.
- 시크릿·서명 키: 두 job 은 쓰지 않는다. 운영 D1 자격과 단계 배포 자격은 CI 에 등록하지 않고 운영자 터미널에만 둔다(1절 제약, ADR-0003 2절 운영 항목). 열람 기록·재열람 집계 시험은 `createMemoryWeeklyViewStore` 같은 메모리 구현을 쓴다(6절).
- 운영 항목: 실행 환경은 ADR-0003 7절의 job 그대로다(GitHub 호스트 실행기). 실패는 PR 체크 결과로 보고 task 검증이 원장 ci 칸에 남긴다. 인수 리포트를 받지 못한 실행은 그 run 의 artifact 목록에 `ultra-acceptance-report` 가 없는 것으로 보인다. 이 에픽의 workflow 변경은 CIC-0002 의 리포터 인자와 업로드 단계 하나다. 이 변경은 epic root `epic/fortune-calendar` 로 가는 task PR 하나에 담고, 그 PR 의 CIC-0002 실행에 artifact 가 올라왔는지 본다. 되돌릴 때는 그 커밋을 되돌려 ADR-0003 7절 판으로 돌린다. 되돌리면 골든 TC 판정이 다시 `verify_unavailable` 이 된다.
- 배포 명세(`epics/fortune-calendar/release.json`): `target` 은 `none` 이다. 이 Product 는 venture 산출물이 없는 기존 앱이고 운영은 이미 Cloudflare Worker 와 D1 이다(ADR-0015·0020). 새 대상을 고르지 않는다. 이 에픽의 운영 배포는 이관 0006 을 먼저 적용하고 단계 표지로 세 단계를 차례로 여는 운영자 배포(2절 배포 순서)라서, main 머지 커밋을 한 번에 올리는 S6 경로로 대신할 수 없다. 그래서 `pipeline.yaml` 의 `release.enabled` 를 켜지 않고 S6 대상도 두지 않는다. 이 때문에 design-infra-07~09 의 검색 노출 항목(정적 렌더 근거·메타와 sitemap 생산 주체·스모크 경로)은 이 ADR 에서 해당 없다. 공개 페이지의 검색 노출은 ADR-0009·0011 이 정하고, 이 에픽의 새 주소(그룹·들어오기)는 검색 비노출이다(REQ-fortune-calendar-035). `build.command` 는 CIC-0001 의 5와 같은 `corepack pnpm build` 이다. `db_migrations` 는 빈 목록이다. 이관 0006 은 S6 가 아니라 운영자가 2절 배포 순서 1 로 운영 D1 에 적용하고 그 기록은 배포 체크리스트의 이관 항목에 남으므로, S6 가 돌지 않는 이 에픽의 배포 명세에 적을 이관이 없다. 이 에픽에는 S0 가설·지표가 없어 지표 이벤트 명세와 GA4 설정(`analytics`)을 두지 않는다(design-engineer-08 해당 없음).
```

## 5. TASK-0a 가 Source 에서 확인해 적을 것

ADR 네 개의 N절이 "S4a TASK-0a 가 확인해 이 절에 적는다" 고 맡긴 항목과 테스트 계획 N절 4 의 엔지니어 확인 요청을 한 표로 모았다. TASK-0a 는 행마다 확인한 값과 근거(파일·줄)를 PR 본문 대응표에 적고 그 심볼 모듈 머리 주석에 남긴다. 값이 ADR 결정을 바꿔야 하면 TASK-0a 를 blocked 로 두고 상류로 돌린다.

| 행 | 확인할 것 | 출처 | 쓰는 곳 |
|---|---|---|---|
| 1 | 기존 사주 모듈의 일간·일주 함수와 2026-10-12~25 열네 날 일주 대조(ADR-0005 `(JDN + 49) mod 60`) | ADR-0005 2절·N절 | TASK-1 `calendar-math.ts`, `person-source.ts` |
| 2 | 개인 소축 값의 id 목록과 범위(0~100 인지), `WORK_AXES.subAxes` 묶음. 확인됨: id 는 `A1~A4 B1~B4 C1~C4 D1~D4 E1~E3` 열아홉, 값은 `AxisVerdict.average`(-2~+2 실수)라 Q-fortune-calendar-59 답으로 `subAxisPercent` 가 옮긴다 | ADR-0005 N절, ADR-0007 N절 | TASK-0a `work-axes.ts`, TASK-11 |
| 3 | 기존 결과 화면 올해 문장(십신 고정 문장)의 생성 위치 | ADR-0005 N절 | TASK-8 |
| 4 | luck-deep·match-deep 본문과 6축 점수 생성이 시계(`Date.now`·`new Date()`)를 읽는지. 읽으면 기준 날짜를 상수로 고정 | ADR-0005 2절·3절 리스크 | TASK-0a, TC-fortune-calendar-025 |
| 5 | 기존 결제 시작 처리(`unlockReport`)가 결제 확인 전 구매 행(`settled = 0`)을 만드는지와 결제 대행사 주문 id 가 구매 행 id 인지 | ADR-0006 N절·3절 리스크 | TASK-3·7 |
| 6 | 구매 표의 상품·대상 칸 이름(Q-fortune-calendar-55 가 적은 `product_id`·`target_id`), 0001~0005 가 `purchases` 에 둔 칸 정의(이름·꼴·기본값·null 허용·기본 키)·색인·트리거 전부 | ADR-0006 N절, ADR-0008 2절·N절 | TASK-0a 이관과 다시 만들기 저장소 시험, TASK-3 |
| 7 | 결제 복귀 경로가 구매 행을 찾는 열쇠(주문 id 쿼리 등)와 `productId`·`targetId` 대응 | ADR-0006 N절·3절 리스크, 테스트 계획 N절 4 | TASK-7·16 |
| 8 | 환불 스크립트 진입점이 상품 id 를 거르는지(거르면 세 id 를 더함)와 결제 취소 포트 이름·대역 자리 | ADR-0006 2절 환불·N절, 테스트 계획 N절 4 | TASK-0a, TASK-0d |
| 9 | 기존 결제 화면 컴포넌트에 상품 정보 칸을 끼울 자리와 결제 화면 route | ADR-0006 N절 | TASK-7·16 |
| 10 | 기존 로캘 목록 상수와 한국어 코드 | ADR-0006 N절, 테스트 계획 N절 4 | TASK-3 `isKoreanLocale`, TASK-0b(050·051·070) |
| 11 | 소유 쿠키의 이름·꼴(결과마다 쿠키인지 하나에 여럿인지)과 검증·서명 함수 | ADR-0007 N절·3절 리스크 | TASK-0a `fixtures.ts`, TASK-11 |
| 12 | 기존 1:1 초대 입력의 칸, 해석기, 결과 만들기 함수(`parseJoinInput`·`ResultCreator` 몸체가 묶는 곳), 출생 시각 칸 유무 | ADR-0007 N절, 테스트 계획 N절 4 | TASK-0a `fixtures.ts`, TASK-11 |
| 13 | 기존 결과 지우기 경로(함수나 route)와 `onResultDeleted` 를 부를 자리 | ADR-0007 N절, 테스트 계획 N절 4 | TASK-11 |
| 14 | 기존 연애 6축 이름 상수 | ADR-0007 N절 | TASK-0a `ROMANCE_AXIS_LABELS_KO` |
| 15 | 기존 결과·궁합 페이지 `loading.tsx` 꼴 | ADR-0007 N절 | TASK-15 |
| 16 | 결과 표의 만든 시각 칸 이름과 꼴(없으면 PO 에게 바로 알림) | ADR-0008 N절·3절 리스크 | TASK-9 |
| 17 | 배포 도구가 환경 값(`FORTUNE_CALENDAR_PHASES`)을 넣는 방법, 운영 배포 기록에서 배포가 끝난 시각을 읽는 방법, 크론 트리거 구성 유무 | ADR-0008 N절·4절 E | TASK-10 |
| 18 | 배포 체크리스트의 실제 위치(ADR-0008 가정 `.planning/epics/fortune-calendar/deploy-checklist.md`) | ADR-0008 N절 | TASK-10 |
| 19 | 세션 P 쿠키의 이름·값(open-to-unlock 테스트 계획과 같은 출처) | 테스트 계획 N절 4 | TASK-0d |
| 20 | `ResultCreator` 실제 구현을 메모리 대역으로 받을 수 있는지(기존 결과 저장의 대체 자리) | 테스트 계획 N절 4 | TASK-0d, TC-fortune-calendar-029 |
| 21 | 구매 표를 쓰는 기존 SQL 가운데 `on conflict (product_id, target_id)` 를 쓰는 곳과 두 스키마에서 도는 꼴로 고친 커밋 sha(배포 순서 0) | ADR-0006 3절 리스크, ADR-0008 2절 배포 순서 0·N절 | TASK-0a, TASK-10 |
| 22 | 결제 대행사가 한 주문 id 를 한 번만 승인하는지와 승인하지 않은 주문 id 로 결제 요청을 다시 받는지(연동 문서 구절과 시험 결제). 하나라도 아니면 spec_gap | ADR-0006 2절 같은 기간의 구매가 둘·3절 리스크·N절 | TASK-3·7 |
| 23 | 기존 `confirmPayment` 가 부르는 결제 대행사 승인 호출의 함수·모듈과 시험에서 바꿔 끼울 자리 | ADR-0006 6절 `confirmPayment` 주석, 테스트 계획 N절 4 | TASK-0d, TASK-7, TC-fortune-calendar-017 |
| 24 | 다른 표가 `purchases` 를 외래 키로 가리키는지, D1 이 이관 파일 하나를 한 트랜잭션으로 적용하는지(중간 실패 때 옛 표가 남는지) | ADR-0008 2절 이관·N절 | TASK-0a 이관 |
| 25 | 파일 구매 저장소(`server/purchases/file-purchase-store.ts`)의 `store.json` 키 꼴과, 세 상품 행을 기간·멤버마다 담을 키 | ADR-0006 6절 `createPendingPeriodPurchase` 주석 | TASK-3 |
| 26 | 기존 `unlockReport` 가 대상(궁합·결과)이 있는지 볼 때 읽는 저장과 시험에서 그 저장에 `m-fc-x`·`r-x` 를 seed 할 자리 | ADR-0006 2절 대상 존재(Q-fortune-calendar-56), 테스트 계획 1절 결제 시작 전제·N절 4 | TASK-18, TASK-7 |
| 27 | 기존 결과 계산이 결과 하나(`StoredReading`)에 내는 개인 소축 원값을 읽는 함수·모듈(지금 `person-source.ts` 머리 주석이 `packages/axes/src/definitions.ts` 와 `AxisVerdict.average` 를 적었다)과, 시험에서 기존 결과 계산을 거친 결과를 기존 결과 저장 대역에 넣는 자리 | ADR-0007 3절 리스크·N절(Q-fortune-calendar-59), 테스트 계획 TC-fortune-calendar-088·N절 4 | TASK-21(TC-fortune-calendar-088 의 기대값 출처), TASK-22(`subAxes` 몸체) |

S4a 다시 돌기(2026-10-28) 메모: 행 27 은 Q-fortune-calendar-59 답으로 테스트 계획 N절 4 에 새로 든 항목이다. TASK-0a 는 done 이라 다시 열지 않는다. TASK-21 이 TC-fortune-calendar-088 을 쓰면서 그 함수를 찾아 PR 본문에 적고, TASK-22 가 같은 함수로 `subAxes` 몸체를 채운다. 두 task 가 다른 함수를 고르면 TASK-22 가 blocked 로 두고 맞춘다.

S4a 다시 돌기(2026-10-23 둘째) 메모: TASK-0a 는 행 1~25 를 확인하고 끝났다(done). 행 22 는 저장소 안 근거가 없어 "미확인" 으로 남았고 사람이 포트원 연동 문서 구절이나 시험 결제 기록으로 닫는다(TASK-3 3절). 행 26 은 Q-fortune-calendar-56 답으로 테스트 계획 N절 4 에 새로 든 항목이라 TASK-0a 가 보지 않았다. TASK-18 이 Source 에서 찾아 그 PR 본문에 적고, 찾기 전까지는 테스트 계획 N절 4 대로 open-to-unlock 인수 시험이 match-deep·luck-deep 대상을 넣는 길을 쓴다.

## 6. 계획 세션이 본 Source(2026-10-23, `epic/fortune-calendar` 의 4c52d73)

- open-to-unlock 이 든 main(0b079c8)이 머지돼 있다. `apps/web/server/purchases/{purchase-store,d1-purchase-store,file-purchase-store,memory-purchase-store,purchase-rules}.ts` 가 있고 `purchase-store.ts` 가 `OPEN_STEP_PURCHASE_COLUMNS` 를 낸다.
- `apps/web/migrations/` 에 `0001_init.sql`~`0005_open_step_columns.sql` 다섯이 있다. `0001_init.sql` 의 `purchases` 는 `id text primary key`, `product_id text not null`, `target_id text not null`, `transaction_id text`, `settled integer not null default 0`, `paid_at text not null` 과 표 제약 `unique (product_id, target_id)` 다. 0002 가 `amount`·`payment_id`·`refunded_at`, 0004 가 `consented_at`, 0005 가 `opened_at`·`refund_claimed_at`·`refund_inquiry_at` 을 더했고, 0003 이 부분 유일 색인 `purchases_payment_id_unique on purchases(payment_id) where payment_id is not null` 을 둔다. 트리거는 보지 못했다(TASK-0a 가 확인한다).
- `apps/web/lib/db/d1.ts` 의 `recordPurchase` 가 `insert into purchases (…) values (…) on conflict(product_id, target_id) do update set … where purchases.payment_id is null returning *` 를 쓰고, 갱신이 없으면 같은 상품·대상 행을 다시 읽는다. `UNIQUE constraint failed` 는 결제 아이디가 다른 대상에 붙은 경우로 보고 null 을 돌려준다. 이 SQL 은 0006 뒤 충돌 대상과 맞는 유일 제약이 없어 오류가 난다(배포 순서 0 대상). `apps/web/lib/__tests__/db.test.ts`·`unlock.test.ts`·`paymentWebhookOutcome.test.ts` 가 `d1Store(sqliteD1())` 위에서 이 함수를 부른다.
- `lib/db/file.ts` 와 `server/purchases/file-purchase-store.ts` 는 `store.json` 의 `purchases` 를 `${productId}:${targetId}` 키로 담는다. `file-purchase-store.ts` 의 `toRecord` 와 D1 구현은 두 상품 밖 행을 null 로 읽는다.
- 0006 의 두 칸에 걸리는 기존 칸 비교 시험: `apps/web/lib/__tests__/sqliteD1UpTo.test.ts` 첫 시험(`sqliteD1UpTo(4)` 와 `sqliteD1()` 의 차이가 `OPEN_STEP_PURCHASE_COLUMNS` 셋), `apps/web/server/purchases/__tests__/consent-record.test.ts`(`onlyInLatest`), `integration_test/acceptance/open-to-unlock/consent-record.test.ts` TC-open-to-unlock-058. `sqliteD1UpTo(5)` 로 고정한 나머지 시험은 0006 에 걸리지 않는다.
- `.github/workflows/ci.yml` 에 job `cic-0001-local-gates`(이름 `CIC-0001 local gates`, 다섯 명령)와 `cic-0002-acceptance`(이름 `CIC-0002 acceptance`)가 있다. 트리거는 `push` 의 `branches: [main]` 과 브랜치 필터 없는 `pull_request` 라 `epic/fortune-calendar` 로 가는 PR 에서도 돈다. `ultra.config.json` 은 저장소에 올리지 않는 로컬 파일이라 가지에 없다(workflow 머리 주석).
- `test/acceptance/open-to-unlock/`·`integration_test/acceptance/open-to-unlock/` 에 open-to-unlock 인수 테스트가 있다.
- 있는 것: `apps/web/lib/ownership.ts`, `apps/web/lib/db/{d1,file,index,types,retention}.ts`, 시험 대역 `apps/web/lib/__tests__/sqliteD1.ts`(`sqliteD1`·`sqliteD1UpTo`·`tableColumns`), `apps/web/app/actions.ts`, 결제 확인 쪽 `apps/web/lib/payment/{confirm,settle}.ts`, 결제 복귀 `apps/web/app/api/payment/return/[locale]/[productId]/[targetId]/route.ts`, 결과·궁합·초대 페이지의 `loading.tsx`(`apps/web/app/[locale]/{result,match,invite}/[id]/loading.tsx`), 궁합·결과 `opengraph-image.tsx`, 결제 화면 쪽 `apps/web/components/premium/CheckoutForm.tsx`.
