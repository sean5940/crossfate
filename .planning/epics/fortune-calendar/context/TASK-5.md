<!-- template: null -->
---
doc-type: task-context
template-version: null
created: 2026-10-23
last-reviewed: 2026-10-23
status: active
epic-key: fortune-calendar
task-id: TASK-5
input-docs:
  - .planning/epics/fortune-calendar/brief.md
related:
  - .planning/epics/fortune-calendar/tasks/TASK-5.md
  - .planning/epics/fortune-calendar/tasks/TASK-14.md
  - .planning/epics/fortune-calendar/context/TASK-0a.md
  - .planning/epics/fortune-calendar/context/TASK-0b.md
supersedes: null
superseded-by: null
---

# TASK-5 맥락: 승인된 화면 명세 01~09 의 보이는 문구(3절)와 요소·Key(4절) 원문

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 승인된 화면 명세 아홉(`epics/fortune-calendar/ux/screens/UX-fortune-calendar-01.md`~`09.md`)의 3절 보이는 문구 표와 4절 요소와 Key 표를 원문 그대로 옮긴 사본이다. 화면 문구의 정본은 화면 명세이고(테스트 계획 N절 9, ADR-0006 2절 문구) 메시지 모듈(`messages.ts`·`group-messages.ts`)은 이 표와 글자 그대로 같아야 한다. 코드의 Key 문자열은 `uxkey:` 를 뗀 값이다. 원문과 이 사본이 다르면 원문(Product)이 이긴다. 상태별 명세(2절)와 배치는 ADR-0006·0007 2·6절(`context/TASK-0a.md`)이 컴포넌트 규칙으로 옮겨 두었다.

## 1. 출처

| 화면 | 제목 | 입력 사본 sha256 |
|---|---|---|
| UX-fortune-calendar-01 | 궁합 페이지 이번 주 영역과 그해 궁합 문장 | 9115f00e7b05aa0f3c4a1200e3d111e548a0be59a8806708f07f0e68e003087f |
| UX-fortune-calendar-02 | 이번 주 상세 결제 화면 | 625a58dac6776695c1f808e1acc505ecbf6ca84e6cd3435b89c83b091a890b79 |
| UX-fortune-calendar-03 | 결과 페이지 올해 영역 | ae858ef2461c3135bbdcb26f47ff051eb7d08f2ebb949b688a9bac61cff0433f |
| UX-fortune-calendar-04 | 올해 상세 결제 화면 | 98d2252ffbbe150e3d2ab4f725fdc209885e9225a17c296ca555ec35bdb2726a |
| UX-fortune-calendar-05 | 결과 페이지 그룹 자리(그룹 만들기·지금 든 그룹 링크) | 4d57c9ab2a5bb743d3dbb87c063e4b31d056ffae168d2da9a70ab5229ef30923 |
| UX-fortune-calendar-06 | 그룹 초대 들어오기 화면 | d10a19b610ba93b7ccdca0e6161483b5d19b30b25ae60ccbf6ed8442ae5b8a33 |
| UX-fortune-calendar-07 | 그룹 페이지 | 6dffb474a24bf885ba4d11b603625db97f04f3a3b54d0bd53b7b8a709cbec4ff |
| UX-fortune-calendar-08 | 그룹 상세 결제 화면 | 163cfb46fc13b087f15373d14dd1216cfc57d3de274d2f2b92d1edc210aa5834 |
| UX-fortune-calendar-09 | 결과 페이지 남은 그룹 상세 자리 | 22882edf5121253cc3afa6aa0310a862e1e732d6c6a29d1060f0d4dbe200f9f5 |

## 2. UX-fortune-calendar-01 궁합 페이지 이번 주 영역과 그해 궁합 문장

### 2.1 보이는 문구

아래는 한국어(`ko`) 정본이다. `<…>` 는 데이터로 채우는 자리이고 `(예시)` 행은 시안이 쓰는 값이다. 상세 자리의 두 문구는 open-to-unlock 리포트 자리 문구를 이 상품에 맞춰 옮겼다(UXDR-0006). 로또 번호 영역과 섹션 제목은 REQ-fortune-calendar-015 의 금지 표현 목록이 나오면 다시 대조하고 바뀌면 이 표를 먼저 고친다.

| 자리 | 문구 |
|---|---|
| 이번 주 영역 제목 | 이번 주 운세 |
| 주 범위(틀) | <M>월 <D>일(월) ~ <M>월 <D>일(일) |
| 주 범위(예시) | 10월 12일(월) ~ 10월 18일(일) |
| 이번 주 한 줄 운세(예시) | 서로의 말을 끝까지 들어 주면 작은 오해가 쉽게 풀리는 주예요. |
| 다음 주 안내(틀) | 이번 주 운세는 <M>월 <D>일 월요일에 바뀌어요. |
| 다음 주 안내(예시) | 이번 주 운세는 10월 19일 월요일에 바뀌어요. |
| 홈 화면 추가·즐겨찾기 안내 | 이 주소를 홈 화면에 추가하거나 즐겨찾기에 넣어 두고 다시 찾아오세요. |
| 이번 주 상세 제목 | 이번 주 상세 |
| 지난 주 상세 제목(틀) | <M>월 <D>일 주 상세 |
| 지난 주 상세 제목(예시) | 10월 5일 주 상세 |
| 결제 확인 문구(틀) | 결제가 확인됐어요. <M>월 <D>일(월)부터 시작하는 주의 이번 주 상세예요. |
| 결제 확인 문구(예시) | 결제가 확인됐어요. 10월 12일(월)부터 시작하는 주의 이번 주 상세예요. |
| 사지 않은 주 소개 | 이 궁합의 이번 주에 맞춘 상세가 담겨요. 사면 이 궁합 링크로 여는 누구나 볼 수 있어요. |
| 담긴 것·목차·섹션 제목 1 | 상세 풀이 |
| 담긴 것·목차·섹션 제목 2 | 데이트 코스 |
| 담긴 것·목차·섹션 제목 3 | 로또 번호 5게임 |
| 구매 버튼 | 이번 주 상세 구매하기 · 1,000원 |
| 목차 머리말 | 목차 |
| 열기 전 안내 문구 | 열어보면 단순 변심으로는 환불할 수 없어요. 열어보기를 누르는 순간 이번 주 상세 제공이 시작돼요. |
| 누구나 열기 고지 | 이 궁합 링크를 가진 사람은 짝을 포함해 누구나 열 수 있고, 누가 열든 그때부터 단순 변심으로는 환불할 수 없어요. |
| 열어보기 버튼 | 열어보기 |
| 진행 중 표시 | 여는 중… |
| 오류 문구(error) | 이번 주 상세를 열지 못했어요. 열어보기를 다시 눌러 주세요. |
| 오류 문구(offline) | 인터넷에 연결되어 있지 않아 이번 주 상세를 열지 못했어요. 연결을 확인하고 열어보기를 다시 눌러 주세요. |
| 상세 풀이(예시) | 이번 주는 두 사람 모두 말의 기운이 강해요. 수요일과 목요일에는 결정을 서두르기보다 서로의 계획을 먼저 들어 보세요. |
| 상세 풀이(예시, 지난 주) | 이 주는 두 사람의 속도가 달라 보이기 쉬워요. 주말에는 미뤄 둔 이야기를 천천히 꺼내 보세요. |
| 데이트 코스(틀) | <시간대> · <장소 종류> · <활동> |
| 데이트 코스(예시) | 토요일 오후 · 전시 공간 · 마음에 드는 작품을 하나씩 골라 서로 이유 들려주기 |
| 데이트 코스(예시, 지난 주) | 일요일 아침 · 공원 산책길 · 걸으며 다음 달 하고 싶은 일 하나씩 말하기 |
| 로또 번호 줄(틀) | <n1> · <n2> · <n3> · <n4> · <n5> · <n6> |
| 로또 번호 줄(예시 1) | 3 · 11 · 19 · 24 · 32 · 41 |
| 로또 번호 줄(예시 2) | 5 · 8 · 17 · 26 · 33 · 44 |
| 로또 번호 줄(예시 3) | 1 · 14 · 22 · 29 · 35 · 40 |
| 로또 번호 줄(예시 4) | 7 · 12 · 18 · 27 · 38 · 45 |
| 로또 번호 줄(예시 5) | 2 · 9 · 21 · 30 · 36 · 43 |
| 로또 번호 줄(예시 6, 지난 주) | 4 · 10 · 16 · 23 · 31 · 39 |
| 로또 번호 줄(예시 7, 지난 주) | 6 · 13 · 20 · 28 · 34 · 42 |
| 로또 번호 줄(예시 8, 지난 주) | 2 · 15 · 18 · 25 · 37 · 44 |
| 로또 번호 줄(예시 9, 지난 주) | 8 · 9 · 21 · 30 · 33 · 40 |
| 로또 번호 줄(예시 10, 지난 주) | 1 · 12 · 19 · 27 · 36 · 45 |
| 로또 번호 아래 한 줄 | 재미로 보는 번호예요. |
| 지난 주 상세 머리말 | 지난 주 상세 |
| 지난 주 항목(틀) | <M>월 <D>일 주 |
| 지난 주 항목(예시 1) | 10월 5일 주 |
| 지난 주 항목(예시 2) | 9월 28일 주 |
| 그해 궁합 제목(틀) | <YYYY>년 두 사람 |
| 그해 궁합 제목(예시) | 2026년 두 사람 |
| 그해 궁합 문장(예시) | 2026년에는 서로의 속도를 맞추는 연습이 관계를 단단하게 만들어요. |

### 2.2 요소와 Key

| 요소 | UXKEY | 동작 |
|---|---|---|
| 이번 주 영역 | uxkey:ux.fortune_calendar.01.week_area | 컨테이너. 문서 순서에서 기존 궁합 내용보다 앞. 한국어가 아닌 화면에는 없다 |
| 이번 주 영역 제목 | uxkey:ux.fortune_calendar.01.week_title | 정적 |
| 주 범위 | uxkey:ux.fortune_calendar.01.week_range | 기준 시각의 KST 주 |
| 이번 주 한 줄 운세 | uxkey:ux.fortune_calendar.01.weekly_line | 늘 있다. 결제와 상관없다 |
| 다음 주 안내 | uxkey:ux.fortune_calendar.01.next_change_notice | 다음 월요일 날짜를 담는다 |
| 홈 화면 추가·즐겨찾기 안내 | uxkey:ux.fortune_calendar.01.home_screen_notice | 정적 |
| 이번 주 상세 자리 | uxkey:ux.fortune_calendar.01.deep_area | 컨테이너. 사지 않음·열기 전·연 뒤가 이 안에서 바뀐다. 고른 지난 주의 자리도 같은 Key 다 |
| 상세 자리 제목 | uxkey:ux.fortune_calendar.01.deep_title | `이번 주 상세` 또는 `<M>월 <D>일 주 상세` |
| 결제 확인 문구 | uxkey:ux.fortune_calendar.01.paid_notice | 결제 복귀 요청에만 있다. 산 주를 담는다 |
| 사지 않은 주 소개 | uxkey:ux.fortune_calendar.01.deep_intro | default 에만 있다 |
| 담긴 것 목록 | uxkey:ux.fortune_calendar.01.contents | default 에만 있다. 누를 수 없다 |
| 담긴 것 항목 | uxkey:ux.fortune_calendar.01.contents_item | 세 개 |
| 구매 버튼 | uxkey:ux.fortune_calendar.01.buy_button | default 에만 있다. 누르면 UX-fortune-calendar-02 로 간다 |
| 목차 머리말 | uxkey:ux.fortune_calendar.01.toc_heading | 열기 전에만 있다 |
| 목차 목록 | uxkey:ux.fortune_calendar.01.toc | 열기 전에만 있다. 누를 수 없다 |
| 목차 항목 | uxkey:ux.fortune_calendar.01.toc_item | 세 개. 섹션 제목과 순서·문자열이 같다 |
| 열기 전 안내 문구 | uxkey:ux.fortune_calendar.01.pre_open_notice | 열기 전에만 있다. 문서 순서에서 열어보기 버튼 앞 |
| 누구나 열기 고지 | uxkey:ux.fortune_calendar.01.anyone_opens_notice | 열기 전에만 있다. 열어보기 버튼 바로 앞 |
| 열어보기 버튼 | uxkey:ux.fortune_calendar.01.open_button | 누르면 열어보기 요청 한 번. loading 동안 비활성 |
| 진행 중 표시 | uxkey:ux.fortune_calendar.01.open_progress | loading 에만 있다. 열어보기 버튼 안 |
| 오류 문구 | uxkey:ux.fortune_calendar.01.open_error | error·offline 에만 있다 |
| 섹션 제목 | uxkey:ux.fortune_calendar.01.section_title | opened 에만 있다. 세 개 |
| 상세 풀이 | uxkey:ux.fortune_calendar.01.deep_reading | opened 에만 있다 |
| 데이트 코스 | uxkey:ux.fortune_calendar.01.date_course | opened 에만 있다 |
| 로또 번호 목록 | uxkey:ux.fortune_calendar.01.lotto_lines | opened 에만 있다. 컨테이너 |
| 로또 번호 줄 | uxkey:ux.fortune_calendar.01.lotto_line | 다섯 개. 문서 순서가 생성 순서다 |
| 로또 번호 아래 한 줄 | uxkey:ux.fortune_calendar.01.lotto_note | opened 에만 있다 |
| 지난 주 상세 목록 | uxkey:ux.fortune_calendar.01.past_weeks | 산 지난 주가 있을 때만 있다. 컨테이너 |
| 지난 주 상세 머리말 | uxkey:ux.fortune_calendar.01.past_weeks_heading | 정적 |
| 지난 주 항목 | uxkey:ux.fortune_calendar.01.past_week_item | 누르면 그 주를 가리키는 같은 페이지로 간다 |
| 그해 궁합 제목 | uxkey:ux.fortune_calendar.01.year_match_title | 기존 궁합 내용 안 6축 점수 바로 위 |
| 그해 궁합 문장 | uxkey:ux.fortune_calendar.01.year_match_line | 결제와 상관없이 있다 |

## 3. UX-fortune-calendar-02 이번 주 상세 결제 화면

### 3.1 보이는 문구

아래는 한국어(`ko`) 정본이다. 기존 결제 화면의 존댓말(`~습니다`)을 따른다. 청약철회 안내는 UX-open-to-unlock-04 와 같은 문장이다. `<…>` 는 데이터로 채우는 자리다.

| 자리 | 문구 |
|---|---|
| 상품 이름 | 이번 주 상세 |
| 대상 줄(틀) | 대상: 이 궁합 · <M>월 <D>일(월)부터 시작하는 주 |
| 대상 줄(예시) | 대상: 이 궁합 · 10월 12일(월)부터 시작하는 주 |
| 금액 줄 | 1,000원 · 한 번만 결제 |
| 담긴 것 설명 | 상세 풀이, 데이트 코스, 로또 번호 5게임(1부터 45까지의 수 가운데 6개씩 5줄, 재미로 보는 번호)이 담깁니다. |
| 상품 제공 방법 머리말 | 상품 제공 방법 |
| 상품 제공 방법 | 결제가 확인되면 궁합 화면에 이번 주 상세 목차와 열어보기 버튼이 보입니다. 열어보기를 눌러야 이번 주 상세가 열리며, 그때 제공이 시작됩니다. 산 주가 지난 뒤에도 같은 내용을 다시 볼 수 있습니다. |
| 청약철회 안내 머리말 | 청약철회 안내 |
| 청약철회 안내 | 열어보기를 누르기 전에는 결제가 확인된 날의 다음 날을 1일로 세어 7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지 문의하시면 결제 금액 전액을 환불해 드립니다. 열어보기를 누른 뒤에는 단순 변심으로는 환불할 수 없습니다. |
| 누구나 열기 고지 | 결제가 확인되면 이 궁합 링크를 가진 사람은 짝을 포함해 누구나 어느 브라우저에서나 열어보기를 누를 수 있으며, 누가 열든 그때부터 단순 변심으로는 환불할 수 없습니다. |
| 결제 확인 칸 | 열어보기를 누르면 이번 주 상세 제공이 시작되며, 그 뒤에는 단순 변심으로는 청약철회(환불)를 할 수 없다는 데 동의합니다. |
| 결제 버튼 | 결제하기 |

### 3.2 요소와 Key

| 요소 | UXKEY | 동작 |
|---|---|---|
| 상품 이름 | uxkey:ux.fortune_calendar.02.product_name | 정적 |
| 대상 줄 | uxkey:ux.fortune_calendar.02.target | 렌더 시각의 KST 주 월요일 날짜 |
| 금액 줄 | uxkey:ux.fortune_calendar.02.price | 정적. 1,000원 단건 |
| 담긴 것 설명 | uxkey:ux.fortune_calendar.02.product_description | 정적. NFR-fortune-calendar-02 문구 시험 대상 |
| 상품 제공 방법 | uxkey:ux.fortune_calendar.02.delivery_method | 정적 |
| 청약철회 안내 | uxkey:ux.fortune_calendar.02.withdrawal_notice | 정적 |
| 누구나 열기 고지 | uxkey:ux.fortune_calendar.02.anyone_opens_notice | 정적. 문서 순서에서 결제 버튼 앞 |
| 결제 확인 칸 체크 | uxkey:ux.fortune_calendar.02.consent_checkbox | 기존 체크 칸 동작 그대로 |
| 결제 확인 칸 문구 | uxkey:ux.fortune_calendar.02.consent_label | 체크 칸을 품는 `label` |
| 결제 버튼 | uxkey:ux.fortune_calendar.02.pay_button | 결제를 시작한 시각의 주를 대상으로 1,000원 단건 결제 요청 한 번. 결제가 확인되면 결제 복귀 경로를 거쳐 UX-fortune-calendar-01 로 간다 |

## 4. UX-fortune-calendar-03 결과 페이지 올해 영역

### 4.1 보이는 문구

아래는 한국어(`ko`) 정본이다. `<…>` 는 데이터로 채우는 자리이고 `(예시)`·`(자리표시)` 행은 시안이 쓰는 값이다.

| 자리 | 문구 |
|---|---|
| 올해 영역 제목(틀) | <YYYY>년 올해 운세 |
| 올해 영역 제목(예시) | 2026년 올해 운세 |
| 올해 운세(예시) | 2026년은 쌓아 온 일을 정리하고 다음 걸음을 고르는 해예요. 하반기에는 새로 만나는 사람에게서 기회가 와요. |
| 새해 안내(틀) | 올해 운세는 <YYYY>년 1월 1일에 바뀌어요. |
| 새해 안내(예시) | 올해 운세는 2027년 1월 1일에 바뀌어요. |
| 홈 화면 추가·즐겨찾기 안내 | 이 주소를 홈 화면에 추가하거나 즐겨찾기에 넣어 두고 다시 찾아오세요. |
| 올해 상세 제목(틀) | <YYYY>년 올해 상세 |
| 올해 상세 제목(예시 1) | 2026년 올해 상세 |
| 결제 확인 문구(틀) | 결제가 확인됐어요. <YYYY>년 올해 상세예요. |
| 결제 확인 문구(예시) | 결제가 확인됐어요. 2026년 올해 상세예요. |
| 사지 않은 해 소개 | 이 결과의 올해에 맞춘 상세가 담겨요. 산 해의 상세는 해가 바뀐 뒤에도 다시 볼 수 있어요. |
| 담긴 것·목차·섹션 제목(자리표시) | 섹션 제목 1 |
| 담긴 것·목차·섹션 제목(자리표시) | 섹션 제목 2 |
| 담긴 것·목차·섹션 제목(자리표시) | 섹션 제목 3 |
| 구매 버튼 | 올해 상세 구매하기 · 1,000원 |
| 목차 머리말 | 목차 |
| 열기 전 안내 문구 | 열어보면 단순 변심으로는 환불할 수 없어요. 열어보기를 누르는 순간 올해 상세 제공이 시작돼요. |
| 누구나 열기 고지 | 이 결과 링크를 가진 사람은 누구나 열 수 있고, 누가 열든 그때부터 단순 변심으로는 환불할 수 없어요. |
| 열어보기 버튼 | 열어보기 |
| 진행 중 표시 | 여는 중… |
| 오류 문구(error) | 올해 상세를 열지 못했어요. 열어보기를 다시 눌러 주세요. |
| 오류 문구(offline) | 인터넷에 연결되어 있지 않아 올해 상세를 열지 못했어요. 연결을 확인하고 열어보기를 다시 눌러 주세요. |
| 섹션 본문(자리표시) | 섹션 본문 문장 1 |
| 섹션 본문(자리표시) | 섹션 본문 문장 2 |
| 섹션 본문(자리표시) | 섹션 본문 문장 3 |
| 지난해 목록 머리말 | 지난해 올해 상세 |
| 지난해 항목(틀) | <YYYY>년 |
| 지난해 항목(예시) | 2026년 |

섹션 제목 자리표시 셋은 ADR-0005 2절 올해 상세와 N절 디자이너 확인 요청대로 `올해의 큰 흐름`·`달마다 흐름`·`올해의 조언`(`YEAR_DEEP_SECTION_TITLES`)으로 채운다.

### 4.2 요소와 Key

| 요소 | UXKEY | 동작 |
|---|---|---|
| 올해 영역 | uxkey:ux.fortune_calendar.03.year_area | 컨테이너. 한국어가 아닌 화면에는 없다 |
| 올해 영역 제목 | uxkey:ux.fortune_calendar.03.year_title | 기준 시각의 KST 연도를 담는다 |
| 올해 운세 | uxkey:ux.fortune_calendar.03.year_fortune | 그해 세운·개인년 문장 |
| 새해 안내 | uxkey:ux.fortune_calendar.03.next_change_notice | 다음 1월 1일 날짜를 담는다 |
| 홈 화면 추가·즐겨찾기 안내 | uxkey:ux.fortune_calendar.03.home_screen_notice | 정적 |
| 올해 상세 자리 | uxkey:ux.fortune_calendar.03.deep_area | 컨테이너. 고른 지난해의 자리도 같은 Key 다 |
| 상세 자리 제목 | uxkey:ux.fortune_calendar.03.deep_title | `<YYYY>년 올해 상세` |
| 결제 확인 문구 | uxkey:ux.fortune_calendar.03.paid_notice | 결제 복귀 요청에만 있다. 산 해를 담는다 |
| 사지 않은 해 소개 | uxkey:ux.fortune_calendar.03.deep_intro | default 에만 있다 |
| 담긴 것 목록 | uxkey:ux.fortune_calendar.03.contents | default 에만 있다. 누를 수 없다 |
| 담긴 것 항목 | uxkey:ux.fortune_calendar.03.contents_item | 섹션마다 하나 |
| 구매 버튼 | uxkey:ux.fortune_calendar.03.buy_button | default 에만 있다. 누르면 UX-fortune-calendar-04 로 간다 |
| 목차 머리말 | uxkey:ux.fortune_calendar.03.toc_heading | 열기 전에만 있다 |
| 목차 목록 | uxkey:ux.fortune_calendar.03.toc | 열기 전에만 있다 |
| 목차 항목 | uxkey:ux.fortune_calendar.03.toc_item | 섹션 제목과 순서·문자열이 같다 |
| 열기 전 안내 문구 | uxkey:ux.fortune_calendar.03.pre_open_notice | 열기 전에만 있다 |
| 누구나 열기 고지 | uxkey:ux.fortune_calendar.03.anyone_opens_notice | 열기 전에만 있다. 열어보기 버튼 바로 앞 |
| 열어보기 버튼 | uxkey:ux.fortune_calendar.03.open_button | 누르면 열어보기 요청 한 번. loading 동안 비활성 |
| 진행 중 표시 | uxkey:ux.fortune_calendar.03.open_progress | loading 에만 있다 |
| 오류 문구 | uxkey:ux.fortune_calendar.03.open_error | error·offline 에만 있다 |
| 섹션 제목 | uxkey:ux.fortune_calendar.03.section_title | opened 에만 있다 |
| 섹션 본문 | uxkey:ux.fortune_calendar.03.section_body | opened 에만 있다. 열기 전 응답에는 없다 |
| 지난해 목록 | uxkey:ux.fortune_calendar.03.past_years | 산 지난해가 있을 때만 있다. 컨테이너 |
| 지난해 목록 머리말 | uxkey:ux.fortune_calendar.03.past_years_heading | 정적 |
| 지난해 항목 | uxkey:ux.fortune_calendar.03.past_year_item | 누르면 그 해를 가리키는 같은 페이지로 간다 |

## 5. UX-fortune-calendar-04 올해 상세 결제 화면

### 5.1 보이는 문구

아래는 한국어(`ko`) 정본이다. 기존 결제 화면의 존댓말(`~습니다`)을 따른다.

| 자리 | 문구 |
|---|---|
| 상품 이름 | 올해 상세 |
| 대상 줄(틀) | 대상: 이 결과 · <YYYY>년 |
| 대상 줄(예시) | 대상: 이 결과 · 2026년 |
| 금액 줄 | 1,000원 · 한 번만 결제 |
| 담긴 것 설명 | 이 결과의 그해 세운과 개인년으로 풀어 쓴 한 해의 상세가 담깁니다. |
| 상품 제공 방법 머리말 | 상품 제공 방법 |
| 상품 제공 방법 | 결제가 확인되면 결과 화면에 올해 상세 목차와 열어보기 버튼이 보입니다. 열어보기를 눌러야 올해 상세가 열리며, 그때 제공이 시작됩니다. 해가 바뀐 뒤에도 산 해의 상세를 다시 볼 수 있고, 새해의 올해 상세는 따로 삽니다. |
| 청약철회 안내 머리말 | 청약철회 안내 |
| 청약철회 안내 | 열어보기를 누르기 전에는 결제가 확인된 날의 다음 날을 1일로 세어 7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지 문의하시면 결제 금액 전액을 환불해 드립니다. 열어보기를 누른 뒤에는 단순 변심으로는 환불할 수 없습니다. |
| 누구나 열기 고지 | 결제가 확인되면 이 결과 링크를 가진 사람은 누구나 어느 브라우저에서나 열어보기를 누를 수 있으며, 누가 열든 그때부터 단순 변심으로는 환불할 수 없습니다. |
| 결제 확인 칸 | 열어보기를 누르면 올해 상세 제공이 시작되며, 그 뒤에는 단순 변심으로는 청약철회(환불)를 할 수 없다는 데 동의합니다. |
| 결제 버튼 | 결제하기 |

### 5.2 요소와 Key

| 요소 | UXKEY | 동작 |
|---|---|---|
| 상품 이름 | uxkey:ux.fortune_calendar.04.product_name | 정적 |
| 대상 줄 | uxkey:ux.fortune_calendar.04.target | 렌더 시각의 KST 연도 |
| 금액 줄 | uxkey:ux.fortune_calendar.04.price | 정적. 1,000원 단건 |
| 담긴 것 설명 | uxkey:ux.fortune_calendar.04.product_description | 정적 |
| 상품 제공 방법 | uxkey:ux.fortune_calendar.04.delivery_method | 정적 |
| 청약철회 안내 | uxkey:ux.fortune_calendar.04.withdrawal_notice | 정적 |
| 누구나 열기 고지 | uxkey:ux.fortune_calendar.04.anyone_opens_notice | 정적. 문서 순서에서 결제 버튼 앞 |
| 결제 확인 칸 체크 | uxkey:ux.fortune_calendar.04.consent_checkbox | 기존 체크 칸 동작 그대로 |
| 결제 확인 칸 문구 | uxkey:ux.fortune_calendar.04.consent_label | 체크 칸을 품는 `label` |
| 결제 버튼 | uxkey:ux.fortune_calendar.04.pay_button | 결제를 시작한 시각의 해를 대상으로 1,000원 단건 결제 요청 한 번. 확인되면 결제 복귀 경로를 거쳐 UX-fortune-calendar-03 |

## 6. UX-fortune-calendar-05 결과 페이지 그룹 자리(그룹 만들기·지금 든 그룹 링크)

### 6.1 보이는 문구

아래는 한국어(`ko`) 정본이다. 결과 페이지의 `~요` 말투를 따른다. `<…>` 는 데이터로 채우는 자리다.

| 자리 | 문구 |
|---|---|
| 제목 | 직장 동료와 궁합 보기 |
| 그룹 링크 머리말 | 내가 든 그룹 |
| 그룹 링크(틀) | <YYYY>년 <M>월 <D>일에 만든 그룹 |
| 그룹 링크(예시 1) | 2026년 10월 14일에 만든 그룹 |
| 그룹 링크(예시 2) | 2026년 10월 2일에 만든 그룹 |
| 그룹 갈래(만든 그룹) | 내가 만든 그룹 |
| 그룹 갈래(들어온 그룹) | 초대받아 들어간 그룹 |
| 소개 | 그룹을 만들어 초대 링크를 보내면 동료가 자기 생년월일을 직접 넣고 들어와요. 나를 포함해 10명까지 함께할 수 있어요. |
| 만들기 버튼 | 그룹 만들기 |
| 진행 중 표시 | 만드는 중… |
| 오류 문구(error) | 그룹을 만들지 못했어요. 그룹 만들기를 다시 눌러 주세요. |
| 오류 문구(offline) | 인터넷에 연결되어 있지 않아 그룹을 만들지 못했어요. 연결을 확인하고 그룹 만들기를 다시 눌러 주세요. |
| 완료 문구 | 그룹을 만들었어요. 초대 링크를 동료에게 보내 주세요. |
| 그룹 주소 이름 | 그룹 주소 |
| 그룹 주소(예시) | https://crossfate.example/ko/group/k3v9q2x7 |
| 초대 링크 이름 | 초대 링크 |
| 초대 링크(예시) | https://crossfate.example/ko/group/k3v9q2x7/join |

### 6.2 요소와 Key

| 요소 | UXKEY | 동작 |
|---|---|---|
| 그룹 자리 | uxkey:ux.fortune_calendar.05.group_area | 컨테이너. 소유 쿠키를 가진 브라우저의 한국어 결과 페이지에만 있다 |
| 제목 | uxkey:ux.fortune_calendar.05.group_title | 정적 |
| 그룹 링크 목록 | uxkey:ux.fortune_calendar.05.group_links | 컨테이너. 지금 든 그룹이 있을 때만 있다 |
| 그룹 링크 머리말 | uxkey:ux.fortune_calendar.05.group_links_heading | 정적 |
| 그룹 링크 | uxkey:ux.fortune_calendar.05.group_link_item | 지금 든 그룹마다 하나. 누르면 그 그룹의 UX-fortune-calendar-07 |
| 그룹 갈래 | uxkey:ux.fortune_calendar.05.group_link_role | 그룹 링크마다 하나. `내가 만든 그룹` 또는 `초대받아 들어간 그룹` |
| 소개 | uxkey:ux.fortune_calendar.05.group_intro | created 밖의 상태에 있다 |
| 만들기 버튼 | uxkey:ux.fortune_calendar.05.create_button | 누르면 만들기 요청 한 번. loading 동안 비활성 |
| 진행 중 표시 | uxkey:ux.fortune_calendar.05.create_progress | loading 에만 있다. 버튼 안 |
| 오류 문구 | uxkey:ux.fortune_calendar.05.create_error | error·offline 에만 있다 |
| 완료 문구 | uxkey:ux.fortune_calendar.05.created_notice | created 에만 있다 |
| 그룹 주소 이름 | uxkey:ux.fortune_calendar.05.group_link_label | created 에만 있다 |
| 그룹 주소 | uxkey:ux.fortune_calendar.05.group_link | created 에만 있다. 누르면 UX-fortune-calendar-07 |
| 초대 링크 이름 | uxkey:ux.fortune_calendar.05.invite_link_label | created 에만 있다 |
| 초대 링크 | uxkey:ux.fortune_calendar.05.invite_link | created 에만 있다. 생년월일을 담지 않는다 |

## 7. UX-fortune-calendar-06 그룹 초대 들어오기 화면

### 7.1 보이는 문구

아래는 한국어(`ko`) 정본이다.

| 자리 | 문구 |
|---|---|
| 제목 | 직장 그룹 궁합 초대 |
| 그룹이 있다는 문구 | 동료가 직장 그룹 궁합에 초대했어요. 내 생년월일을 넣고 들어오면 그룹 동료들과 나 사이의 궁합을 볼 수 있어요. |
| 처음 들어온 기기 안내 | 이미 이 그룹에 들어왔다면 처음 들어온 기기에서 그룹을 열어 주세요. 여기서 다시 들어오면 새 동료로 한 번 더 들어가게 돼요. |
| 생년월일 칸 이름 | 생년월일 |
| 들어오기 버튼 | 그룹에 들어가기 |
| 진행 중 표시 | 들어가는 중… |
| 오류 문구(error) | 그룹에 들어가지 못했어요. 넣은 내용은 그대로 있으니 그룹에 들어가기를 다시 눌러 주세요. |
| 오류 문구(offline) | 인터넷에 연결되어 있지 않아 그룹에 들어가지 못했어요. 연결을 확인하고 그룹에 들어가기를 다시 눌러 주세요. |
| 가득 참 문구 | 이 그룹은 10명이 모두 들어와 더 들어갈 수 없어요. |
| 그룹 없음 문구 | 이 그룹은 없어요. 지워졌거나 주소가 맞지 않아요. |

### 7.2 요소와 Key

| 요소 | UXKEY | 동작 |
|---|---|---|
| 들어오기 화면 | uxkey:ux.fortune_calendar.06.join_area | 컨테이너. 멤버 정보가 없다 |
| 제목 | uxkey:ux.fortune_calendar.06.join_title | 정적 |
| 그룹이 있다는 문구 | uxkey:ux.fortune_calendar.06.group_exists_notice | default·loading·error·offline·full 에 있다 |
| 처음 들어온 기기 안내 | uxkey:ux.fortune_calendar.06.device_notice | 입력 폼이 있는 상태(default·loading·error·offline)에 있다. 입력 폼 앞 |
| 입력 폼 | uxkey:ux.fortune_calendar.06.join_form | 한 사람 분 입력만 있다 |
| 생년월일 칸 | uxkey:ux.fortune_calendar.06.birth_input | 실패해도 값이 남는다 |
| 들어오기 버튼 | uxkey:ux.fortune_calendar.06.join_button | 누르면 들어오기 요청 한 번. loading 동안 비활성. 성공하면 UX-fortune-calendar-07 |
| 진행 중 표시 | uxkey:ux.fortune_calendar.06.join_progress | loading 에만 있다. 버튼 안 |
| 오류 문구 | uxkey:ux.fortune_calendar.06.join_error | error·offline 에만 있다 |
| 가득 참 문구 | uxkey:ux.fortune_calendar.06.full_notice | full 에만 있다 |
| 그룹 없음 문구 | uxkey:ux.fortune_calendar.06.no_group_notice | nogroup 에만 있다 |

## 8. UX-fortune-calendar-07 그룹 페이지

### 8.1 보이는 문구

아래는 한국어(`ko`) 정본이다. `<…>` 는 데이터로 채우는 자리이고 `(예시)`·`(자리표시)` 행은 시안이 쓰는 값이다.

| 자리 | 문구 |
|---|---|
| 제목 | 우리 직장 그룹 |
| 내 표시(틀) | 나: 동료 <N> |
| 내 표시(예시 1) | 나: 동료 1 |
| 내 표시(예시 2) | 나: 동료 2 |
| 간단판 머리말 | 내 기준 동료 궁합 |
| 동료 표시(틀) | 동료 <N> |
| 동료 표시(예시 1) | 동료 1 |
| 동료 표시(예시 2) | 동료 2 |
| 동료 표시(예시 3) | 동료 3 |
| 종합 점수(틀) | 종합 <점수>점 |
| 종합 점수(예시 1) | 종합 78점 |
| 종합 점수(예시 2) | 종합 64점 |
| 그해 한 줄(틀) | <YYYY>년: <문장> |
| 그해 한 줄(예시 1) | 2026년: 서로 일정을 먼저 알려 주면 일이 부드럽게 굴러가요. |
| 그해 한 줄(예시 2) | 2026년: 결정은 빠르게, 마무리는 함께 확인하면 좋아요. |
| 혼자인 그룹 안내 | 지금 그룹에 동료가 없어요. 아래 초대 링크를 보내 동료를 초대해 보세요. |
| 초대 링크 이름 | 초대 링크 |
| 초대 링크(예시) | https://crossfate.example/ko/group/k3v9q2x7/join |
| 그룹 상세 제목 | 내 기준 그룹 상세 |
| 결제 확인 문구(틀) | 결제가 확인됐어요. <YYYY>년 내 기준 그룹 상세예요. |
| 결제 확인 문구(예시) | 결제가 확인됐어요. 2026년 내 기준 그룹 상세예요. |
| 사지 않은 해 소개 | 동료마다 일하는 방식 축별 점수와 풀이, 그해 같이 일하는 요령이 담겨요. 내 기준 상세만 열리고, 산 뒤 들어오는 동료도 더해져요. |
| 담긴 것·목차 1 | 축별 점수 |
| 담긴 것·목차 2 | 축별 풀이 |
| 담긴 것·목차 3 | 같이 일하는 요령 |
| 구매 버튼(틀) | <YYYY>년 그룹 상세 구매하기 · 1,000원 |
| 구매 버튼(예시 1) | 2026년 그룹 상세 구매하기 · 1,000원 |
| 구매 버튼(예시 2) | 2028년 그룹 상세 구매하기 · 1,000원 |
| 목차 머리말 | 목차 |
| 열기 전 안내 문구 | 열어보면 단순 변심으로는 환불할 수 없어요. 열어보기를 누르는 순간 그룹 상세 제공이 시작돼요. |
| 열기 고지 | 내 기준 그룹 상세는 내 결과가 저장된 이 브라우저에서만 열 수 있고, 열면 그때부터 단순 변심으로는 환불할 수 없어요. |
| 열어보기 버튼 | 열어보기 |
| 열어보기 진행 중 | 여는 중… |
| 열어보기 오류(error) | 그룹 상세를 열지 못했어요. 열어보기를 다시 눌러 주세요. |
| 열어보기 오류(offline) | 인터넷에 연결되어 있지 않아 그룹 상세를 열지 못했어요. 연결을 확인하고 열어보기를 다시 눌러 주세요. |
| 축 점수 줄(틀) | <축 이름> · <점수>점 |
| 축 점수 줄(자리표시 1) | 축 이름 1 · 72점 |
| 축 점수 줄(자리표시 2) | 축 이름 2 · 58점 |
| 축별 풀이(자리표시) | 축별 풀이 문장 |
| 요령 부분 머리말(틀) | <YYYY>년 같이 일하는 요령 |
| 요령 부분 머리말(예시 1) | 2026년 같이 일하는 요령 |
| 요령 부분 머리말(예시 2) | 2027년 같이 일하는 요령 |
| 요령 부분 머리말(예시 3) | 2028년 같이 일하는 요령 |
| 요령 부분 소개(틀) | <YYYY>년 같이 일하는 요령은 새로 사면 열려요. 축별 점수와 풀이는 해가 바뀌어도 그대로예요. |
| 요령 부분 소개(예시) | 2028년 같이 일하는 요령은 새로 사면 열려요. 축별 점수와 풀이는 해가 바뀌어도 그대로예요. |
| 같이 일하는 요령(자리표시) | 같이 일하는 요령 문장 |
| 동료가 모두 떠났다는 문구 | 동료가 모두 떠나 보여 줄 궁합이 없어요. 새 동료가 들어오면 여기에 더해져요. |
| 지난해 목록 머리말 | 지난해 같이 일하는 요령 |
| 지난해 항목(틀) | <YYYY>년 |
| 지난해 항목(예시) | 2027년 |
| 나가기 버튼 | 그룹에서 나가기 |
| 그룹 지우기 버튼 | 그룹 지우기 |
| 진행 중(나가기) | 나가는 중… |
| 진행 중(지우기) | 지우는 중… |
| 오류(나가기, error) | 그룹에서 나가지 못했어요. 그룹에서 나가기를 다시 눌러 주세요. |
| 오류(지우기, error) | 그룹을 지우지 못했어요. 그룹 지우기를 다시 눌러 주세요. |
| 오류(나가기, offline) | 인터넷에 연결되어 있지 않아 그룹에서 나가지 못했어요. 연결을 확인하고 그룹에서 나가기를 다시 눌러 주세요. |
| 오류(지우기, offline) | 인터넷에 연결되어 있지 않아 그룹을 지우지 못했어요. 연결을 확인하고 그룹 지우기를 다시 눌러 주세요. |
| 확인 창 제목(나가기) | 그룹에서 나갈까요? |
| 확인 창 제목(지우기) | 그룹을 지울까요? |
| 확인 창 문장(나가기) | 나가면 모든 동료의 화면에서 나와의 궁합이 사라져요. |
| 확인 창 문장(지우기) | 지우면 모든 동료의 화면에서 이 그룹이 사라지고 되돌릴 수 없어요. |
| 확인 창 만든 사람 문장 | 내가 나가도 그룹은 남은 동료끼리 남고, 그 뒤에는 누구도 그룹을 지울 수 없어요. |
| 확인 창 마지막 멤버 문장 | 지금 그룹에 나 혼자라 내가 나가면 그룹이 지워지고, 이 초대 링크로 더는 누구도 들어올 수 없어요. |
| 확인 창 남는 상세 문장(나가기) | 산 그룹 상세는 나간 때의 동료로 내 결과 페이지에 남아요. |
| 확인 창 남는 상세 문장(지우기) | 산 그룹 상세는 지운 때의 동료로 내 결과 페이지에 남아요. |
| 확인 창 확인 버튼(나가기) | 나가기 |
| 확인 창 확인 버튼(지우기) | 지우기 |
| 확인 창 취소 버튼 | 취소 |
| 그룹 없음 문구 | 이 그룹은 없어요. 지워졌거나 주소가 맞지 않아요. |

### 8.2 요소와 Key

| 요소 | UXKEY | 동작 |
|---|---|---|
| 그룹 페이지 | uxkey:ux.fortune_calendar.07.group_page | 컨테이너. 멤버 브라우저에만 |
| 제목 | uxkey:ux.fortune_calendar.07.group_title | 정적 |
| 내 표시 | uxkey:ux.fortune_calendar.07.self_label | 보는 멤버의 동료 번호 |
| 간단판 머리말 | uxkey:ux.fortune_calendar.07.member_list_heading | 정적 |
| 간단판 목록 | uxkey:ux.fortune_calendar.07.member_list | 컨테이너. 나머지 멤버 수만큼 카드. 혼자면 없다 |
| 간단판 카드 | uxkey:ux.fortune_calendar.07.member_card | 나머지 멤버마다 하나. 자기 자신은 없다 |
| 동료 표시 | uxkey:ux.fortune_calendar.07.member_label | 카드 안 |
| 종합 점수 | uxkey:ux.fortune_calendar.07.overall_score | 카드 안. 해가 바뀌어도 같다 |
| 그해 한 줄 | uxkey:ux.fortune_calendar.07.year_line | 카드 안. 기준 시각의 올해 값 |
| 혼자인 그룹 안내 | uxkey:ux.fortune_calendar.07.solo_notice | empty·all-left 에만 있다. 바로 아래 초대 링크 |
| 초대 링크 이름 | uxkey:ux.fortune_calendar.07.invite_link_label | 혼자가 아니면 아래쪽, 혼자면 혼자인 그룹 안내 아래. 한 페이지에 하나 |
| 초대 링크 | uxkey:ux.fortune_calendar.07.invite_link | 생년월일을 담지 않는다. 한 페이지에 하나 |
| 그룹 상세 자리 | uxkey:ux.fortune_calendar.07.deep_area | 컨테이너. 혼자이고 연 해·열기 전 구매가 없으면 없다 |
| 그룹 상세 제목 | uxkey:ux.fortune_calendar.07.deep_title | 정적 |
| 결제 확인 문구 | uxkey:ux.fortune_calendar.07.paid_notice | 결제 복귀 요청에만 있다. 산 해를 담는다 |
| 사지 않은 해 소개 | uxkey:ux.fortune_calendar.07.deep_intro | default 에만 있다 |
| 담긴 것 목록 | uxkey:ux.fortune_calendar.07.contents | default 에만 있다 |
| 담긴 것 항목 | uxkey:ux.fortune_calendar.07.contents_item | 세 개 |
| 구매 버튼 | uxkey:ux.fortune_calendar.07.buy_button | default 의 그룹 상세 자리나 newyear 의 요령 부분에 하나. 멤버 2명 이상일 때만. 누르면 UX-fortune-calendar-08 |
| 목차 머리말 | uxkey:ux.fortune_calendar.07.toc_heading | 열기 전에만 있다 |
| 목차 목록 | uxkey:ux.fortune_calendar.07.toc | 열기 전에만 있다 |
| 목차 항목 | uxkey:ux.fortune_calendar.07.toc_item | 세 개, 요령 부분 안이면 한 개 |
| 열기 전 안내 문구 | uxkey:ux.fortune_calendar.07.pre_open_notice | 열기 전에만 있다 |
| 열기 고지 | uxkey:ux.fortune_calendar.07.open_notice | 열기 전에만 있다. 열어보기 버튼 바로 앞 |
| 열어보기 버튼 | uxkey:ux.fortune_calendar.07.open_button | 누르면 열어보기 요청 한 번. 처리 중 비활성 |
| 열어보기 진행 중 | uxkey:ux.fortune_calendar.07.open_progress | deep-loading 에만 있다 |
| 열어보기 오류 | uxkey:ux.fortune_calendar.07.open_error | deep-error 에만 있다 |
| 상세 동료 카드 | uxkey:ux.fortune_calendar.07.deep_member | 축 부분. 연 해가 있을 때 나머지 멤버마다 하나 |
| 상세 동료 표시 | uxkey:ux.fortune_calendar.07.deep_member_label | 상세 동료 카드 안 |
| 축 점수 줄 | uxkey:ux.fortune_calendar.07.axis_score | 축마다 하나. 연 해가 없는 응답에는 없다 |
| 축별 풀이 | uxkey:ux.fortune_calendar.07.axis_reading | 연 해가 없는 응답에는 없다 |
| 동료가 모두 떠났다는 문구 | uxkey:ux.fortune_calendar.07.all_left_notice | all-left 에만 있다 |
| 요령 부분 | uxkey:ux.fortune_calendar.07.tips_area | 컨테이너. 연 해가 있을 때 지금 해 하나, 고른 지난해 하나 |
| 요령 부분 머리말 | uxkey:ux.fortune_calendar.07.tips_title | `<YYYY>년 같이 일하는 요령` |
| 요령 부분 소개 | uxkey:ux.fortune_calendar.07.tips_intro | newyear 의 지금 해 요령 부분에만 있다 |
| 요령 줄 | uxkey:ux.fortune_calendar.07.tip_member | 컨테이너. 그 해를 연 요령 부분에서 나머지 멤버마다 하나 |
| 요령 줄 동료 표시 | uxkey:ux.fortune_calendar.07.tip_member_label | 요령 줄 안 |
| 같이 일하는 요령 | uxkey:ux.fortune_calendar.07.work_tips | 요령 줄 안. 그 해 구매를 연 응답에만 있다 |
| 지난해 목록 | uxkey:ux.fortune_calendar.07.past_years | 산 지난해가 있을 때만. 컨테이너 |
| 지난해 목록 머리말 | uxkey:ux.fortune_calendar.07.past_years_heading | 정적 |
| 지난해 항목 | uxkey:ux.fortune_calendar.07.past_year_item | 누르면 그 해를 가리키는 같은 페이지 |
| 나가기 버튼 | uxkey:ux.fortune_calendar.07.leave_button | 모든 멤버. 누르면 확인 창 |
| 그룹 지우기 버튼 | uxkey:ux.fortune_calendar.07.delete_button | 멤버로 남은 만든 사람에게만. 누르면 확인 창 |
| 처리 중 표시 | uxkey:ux.fortune_calendar.07.action_progress | loading 에만 있다. 누른 버튼 안 |
| 처리 오류 문구 | uxkey:ux.fortune_calendar.07.action_error | error·offline 에만 있다. 누른 버튼 아래 |
| 확인 창 | uxkey:ux.fortune_calendar.07.confirm_dialog | confirm·confirm-last 에만 있다. `role="dialog"` |
| 확인 창 제목 | uxkey:ux.fortune_calendar.07.confirm_title | 나가기·지우기에 따라 다르다 |
| 확인 창 문장 | uxkey:ux.fortune_calendar.07.confirm_message | 나가기·지우기에 따라 다르다 |
| 확인 창 만든 사람 문장 | uxkey:ux.fortune_calendar.07.confirm_creator_notice | 다른 멤버가 남은 그룹에서 멤버로 남은 만든 사람의 나가기에만 |
| 확인 창 마지막 멤버 문장 | uxkey:ux.fortune_calendar.07.confirm_last_notice | confirm-last 에만 있다. 혼자 남은 멤버의 나가기 |
| 확인 창 남는 상세 문장 | uxkey:ux.fortune_calendar.07.confirm_kept_notice | 이 그룹의 그룹 상세를 산 구매가 있을 때만 |
| 확인 창 확인 버튼 | uxkey:ux.fortune_calendar.07.confirm_ok | 누르면 창이 닫히고 요청 한 번 |
| 확인 창 취소 버튼 | uxkey:ux.fortune_calendar.07.confirm_cancel | 누르면 요청 없이 창이 닫힌다 |
| 그룹 없음 문구 | uxkey:ux.fortune_calendar.07.no_group_notice | nogroup 에만 있다 |

## 9. UX-fortune-calendar-08 그룹 상세 결제 화면

### 9.1 보이는 문구

아래는 한국어(`ko`) 정본이다. 기존 결제 화면의 존댓말(`~습니다`)을 따른다.

| 자리 | 문구 |
|---|---|
| 상품 이름 | 그룹 상세 |
| 대상 줄(틀) | 대상: 이 그룹의 내 기준 · <YYYY>년 |
| 대상 줄(예시) | 대상: 이 그룹의 내 기준 · 2026년 |
| 금액 줄 | 1,000원 · 한 번만 결제 |
| 담긴 것 설명 | 그룹 동료마다 일하는 방식 축별 점수와 풀이, 그해 같이 일하는 요령이 담깁니다. 축별 점수와 풀이는 해가 바뀌어도 같고, 같이 일하는 요령은 산 해의 것만 열립니다. 산 뒤 들어오는 동료도 추가 결제 없이 더해집니다. |
| 상품 제공 방법 머리말 | 상품 제공 방법 |
| 상품 제공 방법 | 결제가 확인되면 그룹 화면에 내 기준 그룹 상세 목차와 열어보기 버튼이 보입니다. 열어보기를 눌러야 그룹 상세가 열리며, 그때 제공이 시작됩니다. 해가 바뀐 뒤에도 산 해의 상세를 다시 볼 수 있습니다. 그룹이 지워지거나 내가 그룹에서 나가도 산 상세는 그때의 동료로 내 결과 화면에서 계속 볼 수 있습니다. |
| 청약철회 안내 머리말 | 청약철회 안내 |
| 청약철회 안내 | 열어보기를 누르기 전에는 결제가 확인된 날의 다음 날을 1일로 세어 7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지 문의하시면 결제 금액 전액을 환불해 드립니다. 열어보기를 누른 뒤에는 단순 변심으로는 환불할 수 없습니다. |
| 열기 고지 | 결제가 확인되면 내 기준 그룹 상세는 내 결과가 저장된 이 브라우저에서만 열 수 있으며, 열면 그때부터 단순 변심으로는 환불할 수 없습니다. 다른 동료에게는 내 기준 상세가 열리지 않습니다. |
| 결제 확인 칸 | 열어보기를 누르면 그룹 상세 제공이 시작되며, 그 뒤에는 단순 변심으로는 청약철회(환불)를 할 수 없다는 데 동의합니다. |
| 결제 버튼 | 결제하기 |

### 9.2 요소와 Key

| 요소 | UXKEY | 동작 |
|---|---|---|
| 상품 이름 | uxkey:ux.fortune_calendar.08.product_name | 정적 |
| 대상 줄 | uxkey:ux.fortune_calendar.08.target | 렌더 시각의 KST 연도 |
| 금액 줄 | uxkey:ux.fortune_calendar.08.price | 정적. 1,000원 단건 |
| 담긴 것 설명 | uxkey:ux.fortune_calendar.08.product_description | 정적 |
| 상품 제공 방법 | uxkey:ux.fortune_calendar.08.delivery_method | 정적 |
| 청약철회 안내 | uxkey:ux.fortune_calendar.08.withdrawal_notice | 정적 |
| 열기 고지 | uxkey:ux.fortune_calendar.08.open_notice | 정적. 문서 순서에서 결제 버튼 앞 |
| 결제 확인 칸 체크 | uxkey:ux.fortune_calendar.08.consent_checkbox | 기존 체크 칸 동작 그대로 |
| 결제 확인 칸 문구 | uxkey:ux.fortune_calendar.08.consent_label | 체크 칸을 품는 `label` |
| 결제 버튼 | uxkey:ux.fortune_calendar.08.pay_button | 결제를 시작한 시각의 해를 대상으로 1,000원 단건 결제 요청 한 번. 확인되면 결제 복귀 경로를 거쳐 UX-fortune-calendar-07(그룹이 있고 내가 멤버일 때) 또는 UX-fortune-calendar-09(그룹이 지워졌거나 내가 나갔을 때) |

## 10. UX-fortune-calendar-09 결과 페이지 남은 그룹 상세 자리

### 10.1 보이는 문구

아래는 한국어(`ko`) 정본이다. 동료 카드의 축 이름·점수·풀이·요령은 데이터라 시안은 UX-fortune-calendar-07 과 같은 자리표시를 쓴다.

| 자리 | 문구 |
|---|---|
| 제목(틀) | <YYYY>년 내 기준 그룹 상세 |
| 제목(예시) | 2027년 내 기준 그룹 상세 |
| 그룹 줄(틀, 지운 그룹) | <YYYY>년 <M>월 <D>일에 만든 그룹 · 지워진 그룹 |
| 그룹 줄(틀, 나온 그룹) | <YYYY>년 <M>월 <D>일에 만든 그룹 · 내가 나온 그룹 |
| 그룹 줄(예시) | 2027년 2월 3일에 만든 그룹 · 지워진 그룹 |
| 까닭 문장(지운 그룹) | 그룹은 지워졌지만 산 그룹 상세는 지운 때의 동료로 여기서 계속 볼 수 있어요. 내 결과가 저장된 이 브라우저에만 보여요. |
| 까닭 문장(나온 그룹) | 그룹에서 나왔지만 산 그룹 상세는 나온 때의 동료로 여기서 계속 볼 수 있어요. 내 결과가 저장된 이 브라우저에만 보여요. |
| 결제 확인 문구(틀) | 결제가 확인됐어요. <YYYY>년 내 기준 그룹 상세예요. |
| 결제 확인 문구(예시) | 결제가 확인됐어요. 2027년 내 기준 그룹 상세예요. |
| 동료 표시(틀) | 동료 <N> |
| 동료 표시(예시 1) | 동료 1 |
| 동료 표시(예시 2) | 동료 3 |
| 축 점수 줄(틀) | <축 이름> · <점수>점 |
| 축 점수 줄(자리표시 1) | 축 이름 1 · 72점 |
| 축 점수 줄(자리표시 2) | 축 이름 2 · 58점 |
| 축별 풀이(자리표시) | 축별 풀이 문장 |
| 같이 일하는 요령(자리표시) | 같이 일하는 요령 문장 |
| 동료가 모두 떠났다는 문구 | 동료가 모두 떠나 보여 줄 궁합이 없어요. |
| 목차 머리말 | 목차 |
| 목차 1 | 축별 점수 |
| 목차 2 | 축별 풀이 |
| 목차 3 | 같이 일하는 요령 |
| 열기 전 안내 문구 | 열어보면 단순 변심으로는 환불할 수 없어요. 열어보기를 누르는 순간 그룹 상세 제공이 시작돼요. |
| 열기 고지 | 내 기준 그룹 상세는 내 결과가 저장된 이 브라우저에서만 열 수 있고, 열면 그때부터 단순 변심으로는 환불할 수 없어요. |
| 열어보기 버튼 | 열어보기 |
| 열어보기 진행 중 | 여는 중… |
| 열어보기 오류(error) | 그룹 상세를 열지 못했어요. 열어보기를 다시 눌러 주세요. |
| 열어보기 오류(offline) | 인터넷에 연결되어 있지 않아 그룹 상세를 열지 못했어요. 연결을 확인하고 열어보기를 다시 눌러 주세요. |

### 10.2 요소와 Key

| 요소 | UXKEY | 동작 |
|---|---|---|
| 남은 상세 판 | uxkey:ux.fortune_calendar.09.kept_area | 컨테이너. 그룹·산 해마다 하나. 소유 쿠키를 가진 브라우저의 한국어 결과 페이지에만 |
| 제목 | uxkey:ux.fortune_calendar.09.kept_title | 산 해를 담는다 |
| 그룹 줄 | uxkey:ux.fortune_calendar.09.kept_group | 그룹을 만든 날짜와 지워진 그룹·내가 나온 그룹 |
| 까닭 문장 | uxkey:ux.fortune_calendar.09.kept_notice | 지운 그룹·나온 그룹에 따라 다르다 |
| 결제 확인 문구 | uxkey:ux.fortune_calendar.09.paid_notice | 결제 복귀 요청에만 있다 |
| 목차 머리말 | uxkey:ux.fortune_calendar.09.toc_heading | locked 에만 있다 |
| 목차 목록 | uxkey:ux.fortune_calendar.09.toc | locked 에만 있다 |
| 목차 항목 | uxkey:ux.fortune_calendar.09.toc_item | 세 개 |
| 열기 전 안내 문구 | uxkey:ux.fortune_calendar.09.pre_open_notice | locked 에만 있다 |
| 열기 고지 | uxkey:ux.fortune_calendar.09.open_notice | locked 에만 있다. 열어보기 버튼 바로 앞 |
| 열어보기 버튼 | uxkey:ux.fortune_calendar.09.open_button | 누르면 열어보기 요청 한 번. 처리 중 비활성 |
| 열어보기 진행 중 | uxkey:ux.fortune_calendar.09.open_progress | loading 에만 있다 |
| 열어보기 오류 | uxkey:ux.fortune_calendar.09.open_error | error·offline 에만 있다 |
| 동료 카드 | uxkey:ux.fortune_calendar.09.deep_member | 연 판에서 동료마다 하나. 결과를 지웠거나 나간 동료는 없다 |
| 동료 표시 | uxkey:ux.fortune_calendar.09.deep_member_label | 그룹 안에서 쓰던 번호 |
| 축 점수 줄 | uxkey:ux.fortune_calendar.09.axis_score | 축마다 하나. 열지 않은 판의 응답에는 없다 |
| 축별 풀이 | uxkey:ux.fortune_calendar.09.axis_reading | 판을 만든 때의 문자열 |
| 같이 일하는 요령 | uxkey:ux.fortune_calendar.09.work_tips | 그 판의 해 값. 판을 만든 때의 문자열 |
| 동료가 모두 떠났다는 문구 | uxkey:ux.fortune_calendar.09.all_left_notice | empty 에만 있다 |

## N. Notes

- 화면 명세 07 의 empty 절은 혼자인 그룹에서 지금 해 구매가 열기 전이면 열기 전 자리를 보인다고 적었으나 ADR-0007 은 그 경우를 `all_left` 로 판정한다(ADR-0007 N절 디자이너 확인 요청). 구현은 ADR 판정을 따르고(TASK-14·16), 다른 자리를 PR 본문에 적는다.
- 03 화면 섹션 제목 자리표시와 결과 화면의 올해 상세 섹션 제목은 `YEAR_DEEP_SECTION_TITLES` 를 쓴다(ADR-0005 N절).
