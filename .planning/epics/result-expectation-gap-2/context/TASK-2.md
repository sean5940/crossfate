# TASK-2 설계 사본 (ADR-0054 2.1~2.3·2.7·6절)

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-2 가 따르는 ADR 절의 사본이다. 인용 줄(`> `)은 원문 그대로다. TC 원문은 `context/TASK-0d.md` 2절(TC-001·002·003·004·005·007·009)이다. 화면 명세와 UXDR 원문은 `brief.md` 4절이다. 시그니처 6절 원문은 `context/TASK-0a.md` 5절이다(그 파일의 「[TASK-2]」 표지가 이 task 몫이다).

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0054-fortune-first-order-two-column.md | 8bb53b1fafcaea8aa0849dce6200638466105bd7 |
| epics/result-expectation-gap-2/test-plan.md | 022665cb17063ea8f8393480c5e6fe7b128140ce |
| epics/result-expectation-gap-2/ux/screens/UX-result-expectation-gap-2-01.md | dcda5c6d85295a391298ba5b2c46c8e40d788bbd |
| epics/result-expectation-gap-2/ux/screens/UX-result-expectation-gap-2-02.md | 5662af91c725dae6deeeb6aae14d184de38698d4 |
| epics/result-expectation-gap-2/analytics-spec.md | a8e8d481c0559af4d45facb211e4b060b9aebee7 |

## 1. ADR-0054 2.1 결과 본문 순서 (원문)

> - 직계 자식 순서. ADR-0029 2.1 의 번호 목록을 이 순서로 바꾼다: 1 `fortune_summary` → 2 `paid_slot` → 3 `type_block` → 4 `section_list` → 5 `reaction_list`(결과를 만든 브라우저) 또는 `ux.e2_e3_54_23.01.timing_block`(다른 브라우저). 상수 `RESULT_BODY_CHILD_ORDER`(ADR-0029 6절 자리)가 이 순서의 정본이고 `assembleResultBody` 와 `ResultBody` 가 이 상수 순서로 자식을 낸다. 다섯 요소의 안 모양·Key·조건(`paidSlotContent`·`timing_block` 갈래·반응 항목)은 ADR-0029 2.1·ADR-0027 2.3 그대로다.
> - 유료 안내 자리가 없는 결과(ADR-0029 `paidSlotContent` 가 null, 판매가 꺼진 판의 사지 않은 결과 가운데 자리째 빼는 경우)는 `fortune_summary` 다음 형제가 `type_block` 이다.
> - ADR-0016 의 상류 확인 요청 「결과 본문 순서」 는 이 에픽 spec(REQ-001)으로 닫혔다. ADR-0016 6절 `ResultBody` 주석의 「어느 쪽이 정본인지는 그 답이 정한다」 는 이 ADR 의 순서가 정본이라는 뜻으로 읽는다.
> - 머리 칸(서비스 이름 줄, ADR-0029 `ResultHeader` 의 `h1`)과 다음 행동·지우기는 결과 본문 밖이고 자리를 바꾸지 않는다.
> - 접힌 구획 묶음·처음 펼침(성격 설명 하나)·`result_section_open` 은 ADR-0029 2.2·ADR-0016 「처음 펼침」 그대로다.
> - 고정 구매 막대(`StickyBuyBar`)의 보이고 숨는 규칙은 바꾸지 않는다. 안내 카드가 위로 올라와 막대가 더 일찍 나타날 수 있다(UXDR-0050 Negative).

## 2. ADR-0054 2.2 폭 1024 이상 두 단 (원문)

> ADR-0016 「폭 1024 이상 배치」 의 틀(`ResultPageFrame`)·값(`RESULT_LAYOUT_WIDTHS`: 틀 1000·640, 칸 640·320, 단 사이 40, 좌우 여백 32)·분기점 `RESULT_WIDE_BREAKPOINT_PX = 1024`·`data-result-layout`·`data-result-part` 속성은 그대로 쓴다. 바뀌는 것은 셋이다.
>
> - 판정. `resultBodyLayout(state)` 가 `'offer'`·`'pre_open'`·`'opened'` → `'split'`, `null` → `'single'` 을 낸다. ADR-0016 의 「`opened` 는 한 단」 을 이 판이 없앤다(UXDR-0050 부연). 판정은 화면 폭을 읽지 않고 구매 상태·언어 판·브라우저 문맥이 같으면 값이 같다.
> - 칸 자리. CSS `order`·`flex-direction: *-reverse`·`grid-auto-flow: dense` 로 보이는 순서를 바꾸지 않는다. `split` 이고 폭 1024 이상이면 `result_body` 는 두 칸 격자(`minmax(0, 2fr)` `minmax(0, 1fr)`, 단 사이 40)이고 `paid_slot` 은 오른쪽 칸 첫 줄에서 시작해 왼쪽 자식이 차지하는 줄 전부와 남는 높이를 받는 마지막 줄에 걸친다. 나머지 직계 자식은 모두 왼쪽 칸이다. 걸치는 줄 수는 왼쪽 자식 수로 정해지므로 `resultBodyGridRows(leftCount)`(6절)가 `grid-template-rows` 값을 내고 `result_body` 의 인라인 사용자 정의 속성 `--result-rows` 로 넘긴다(색이 아니라 `raw_color` 와 무관하다). 문서 순서가 이미 운세 요약 → 유료 안내 자리 → 유형이라 탭·스크린 리더 순서가 보이는 순서(왼쪽 위 → 오른쪽 위 → 왼쪽 아래)와 같다. 옛 TASK-25 가 `paid_slot` 을 DOM 셋째 자식에서 오른쪽 칸으로 끌어올리던 자리 지정은 그대로 두어도 되고 새 순서에서 같은 결과다. 클래스 이름 `result-split-body`·`result-split-slot`(옛 TASK-27 PR #853 이 나라 비교 시험에서 떼는 이름)은 바꾸지 않는다.
> - 첫 줄 맞춤. 왼쪽 단 첫 자식이 `fortune_summary` 라 오른쪽 단 윗끝이 운세 요약 윗끝과 같다(AC-004 「세로 범위가 겹친다」). 오른쪽 자리는 따라다니지 않는다(UXDR-0050 대안 C).
> - 폭 1024 미만은 한 단이고 DOM 순서 그대로다. 어느 폭에서도 칸 안 요소는 `min-width: 0` 이고 가로로 넘치지 않는다(AC-004 끝 문장).
> - 불러오는 중 표시는 응답 전이라 `single` 틀이다(ADR-0016 그대로, UX-result-expectation-gap-2-02 1절).

## 3. ADR-0054 2.3 서비스 이름 줄과 Key

원문은 `context/TASK-0a.md` 2절이다. TASK-0a 가 `getResultServiceName` 값과 `ux-key-2.ts` 상수를 실제로, `ResultServiceNameLine`·`ResultPageFrame` 의 `uxKey` 칸을 스텁으로 두었다. 이 task 가 줄을 실제로 그리고 결과 페이지와 `loading.tsx` 머리 칸 맨 앞에 둔다. 「하나뿐」 규칙과 사이트 공용 머리줄 처리는 TASK-0a 확인 2 의 답(`impl/TASK-0a.md`)을 따른다.

## 4. ADR-0054 2.7 지표 이벤트 (원문 일부)

> - 이벤트: `result_view`·`result_section_open`·`checkout_view`·`purchase_button_click` 의 시점·매개변수·동의 규칙은 ADR-0024·0027·0029 그대로다. 이 증분은 이벤트 코드를 고치지 않는다. 순서를 바꿔도 `result_view` 를 내는 `TrackOnMount` 와 `FoldedSectionList` 의 펼침 처리, 결제 화면의 `TrackOnMount`·`openCheckoutWithTracking` 은 자리가 바뀌지 않는다. 측정 ID 는 `GA4_MEASUREMENT_ID` 환경 값으로 빌드 때 받고 코드에 적지 않는다. 동의 전에는 GA4 를 불러오지 않고 어떤 이벤트도 보내지 않는다(동의 배너 `[data-sdlc-consent=accept]`, ADR-0024 2.1·2.2·2.4). 인수 시험은 ADR-0053 의 `installGtagProbe` 로 동의·거부 두 문맥을 본다.
> - 검색 노출: 홈·유형 해설은 Next.js 서버 렌더라 본문이 HTML 에 있다(ADR-0032). 메타·Open Graph·schema.org·sitemap·robots·llms.txt 는 기존 앱 코드가 만들고 이 증분이 바꾸지 않는다(PRD 5절). 개인 결과 화면과 불러오는 중 표시는 지금처럼 색인하지 않는다. 운영 주소가 박히는 산출물은 S6 가 넘기는 `SDLC_SITE_URL` 을 읽는 기존 빌드를 쓴다.

## 5. ADR-0054 N절 구현 순서 (원문)

> - S4a 계획에 남기는 것: 첫 task(TASK-0a)가 main 을 들인 뒤 아래 확인을 하고 멈출 사유가 있으면 멈춘다. 구현 순서: (가) `RESULT_BODY_CHILD_ORDER` 와 조립, (나) `resultBodyLayout`·격자 줄, (다) 서비스 이름 줄과 Key 셋, (라) 골든 다시 뽑기(B worktree), (마) 기존 시험 맞추기(2.6), (바) CIC-0002 브라우저 단계.

S4a 배정: (가)(나)(다)는 TASK-2, (라)는 TASK-0a, (마)는 TASK-0d, (바)는 TASK-1 이다.

## 6. TC 와 이 task

| TC | 작성 task | 이 task 뒤 기대 |
|---|---|---|
| TC-001 결과 본문 직계 자식 순서 | TASK-0d | red → green |
| TC-002 운세 요약 다음 안내 카드·결제 화면 진입 | TASK-0d | green 유지(baseline) |
| TC-003 유료 안내 자리 안쪽 마크업 골든 | TASK-0d | green 유지(baseline). `paid_slot` 안쪽을 바꾸지 않는다 |
| TC-004 네 폭 두 단·한 단·넘침 | TASK-0d | red → green |
| TC-005 서비스 이름 줄 하나·불러오는 중 | TASK-0d | red → green |
| TC-007 이벤트 넷·동의 두 문맥 | TASK-0d | green 유지(baseline) |
| TC-009 폭 375·1280 위쪽 끝 | TASK-0d | red → green |
| TC-006 접힘 밖 덩어리 | TASK-3(이 task 뒤) | 이 task 의 tested-by 가 아니다. 다만 결과 본문 안 덩어리를 늘리지 않는다 |
