# context TASK-7 — GA4 이벤트 셋, 그 TC 원문

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-7 이 따르는 설계·테스트 계획 원문의 사본이다. 원문과 다르면 원문이 이긴다. 시그니처는 `context/TASK-0a.md` 3절, 공통 규칙(GA4 대역·관찰자 대역·반응 요청·결제 흐름)은 `context/TASK-0d.md` 2절이다.

## 1. 출처

| 원본 경로(Product) | git_blob | 이 파일의 절 |
|---|---|---|
| decisions/adr/0027-timing-item-entry-and-events.md | 8c9a86e02f236571d0d9486fa04e54364810c118 | 2절(2.5·2.6) |
| decisions/adr/0028-deployment.md | c055008a5bfd799f957a75ca85f2c4ef3fb88594 | 2절 끝(7절 전제 일부) |
| epics/e2-e3-54-23/test-plan.md | bbb47d0e45bc7446051ce56c30ad11b9bd556756 | 3절(TC 원문) |

2026-11-10 S4a 다섯 번째 재계획(Q-e2-e3-54-23-08·09 답)에서 세 해시를 새 판으로 고쳤다. 2절 발췌는 새 판과 글자가 같다. 3절은 TC-028 동작 (4) 와 TC-029 동작 끝 줄에 「결과를 만든 브라우저 문맥. 성별 있는 P1 이라 판매 자리가 있다」 가 더해진 것만 다르고 그 두 줄을 새 원문으로 바꿨다. TC-018 과 나머지 TC 발췌는 글자가 같다. 새 판의 진입 쪽 공통 규칙(「판매 자리가 없는 렌더」, 「진입 글의 금액」)은 `context/TASK-23.md` 2절이다.

2026-11-10 S4a 재계획(Q-e2-e3-54-23-04·05·06·07 답)에서 세 해시를 새 판으로 고쳤다. 2절 발췌(ADR-0027 2.5·2.6, ADR-0028 7절 두 줄)는 새 판과 글자가 같다. 3절의 TC-018·028·029·030 을 새 원문으로 바꿨다(018·028·029 는 판매 자리 기준 관측, 030 은 device_manual 에서 `baseline: green` widget). 진입 쪽 공통 규칙(`BUY_BUTTON`, 「판매 자리와 판매 갈래」, 구매 상태)은 `context/TASK-20.md` 2절이다. 나머지 TC 발췌는 글자가 같다.

2026-11-06 두 번째 재계획(Q-e2-e3-54-23-02 답 「조건 낮추기」)에서 ADR-0028·테스트 계획 해시를 새 판으로 고쳤다. 그 판의 변경(유형 분포 배포 전제·기록 줄)은 이 파일의 발췌에 닿지 않는다. ADR-0027 은 바뀌지 않았다.

2026-11-06 S4a 재계획에서 새 판으로 고쳤다. 이 파일의 발췌는 새 판과 글자가 같다. 새 판 ADR-0027 2.7(필수 칸, `ReactionListProps.timingItem?`·`afterTiming?` 은 선택 칸)은 `context/TASK-5.md` 5절에 있다.

## 2. ADR-0027 2.5·2.6 (원문)

### 2.5 이벤트(REQ-e2-e3-54-23-015~022)

- 이름과 허용 매개변수. ADR-0024 의 `AnalyticsEventParamMap` 에 셋을 더한다: `result_view → { type_key: TypeKey; type_changed: 'true' | 'false' }`, `result_section_view → { section: 'timing' }`, `trait_feedback → { axis: TraitAxis; value: 'yes' | 'no' }`. 허용 값은 `type_key` 는 `TYPE_KEYS`(32), `type_changed` 는 `true`·`false`, `section` 은 `timing`, `axis` 는 `TRAIT_AXES`, `value` 는 `yes`·`no` 다. 값이 셋 밖이면 ADR-0024 대로 보내지 않는다. 출생 입력은 타입에 칸이 없고 허용 값 셋 밖이라 실릴 수 없다(AC-e2-e3-54-23-024). `ANALYTICS_EVENT_PARAMS` 의 값 타입은 키 여럿을 받도록 `readonly string[]` 으로 넓힌다. 기존 넷의 허용 키는 그대로다(REQ-e2-e3-54-23-022).
- `trait_feedback` 의 `axis`. 항목 출처의 판정이 소축이면 그 소축 ID, 시기 항목은 `E2` 다. 성격 특징 문장이 소축이 아닌 판정(유형 전체 판정 등)에서 나왔으면 `type` 이다. 대응은 `traitAxisOfSource(source)` 하나가 정하고 `TRAIT_AXES = [...SUB_AXIS_IDS, 'type']` 이다. TASK-0a 가 기존 특징 문장의 `system` 값과 소축 대응표를 N절에 적는다.
- 보내는 자리.
  - `result_view`: 결과 페이지 서버 렌더가 `<ResultViewTracker typeKey={reading.typeKey} />`(클라이언트 컴포넌트)를 결과 본문 안에 둔다. 마운트마다 한 번 `trackEvent('result_view', { type_key, type_changed })` 이고 `type_key` 는 화면에 보인 유형과 같은 값이다(AC-e2-e3-54-23-019). 창작자·다른 브라우저 모두다.
  - `type_changed`(MET-e2-e3-54-23-03): `ResultViewTracker` 가 `typeChangeFlag` 로 브라우저 안에서 정한다. `localStorage` 키 `cf.resultTypeSeen` 에 결과 경로(로캘 앞머리를 뗀 `/result/<id>`)별로 `{ typeKey, kstYear }` 를 둔다. 기록이 있고 기록의 `kstYear` 가 지금 브라우저 시각의 `kstYear`(ADR-0026 `kstYear`)보다 작으며 `typeKey` 가 다르면 `'true'`, 그 밖은 `'false'` 다. 견준 뒤 지금 값으로 기록을 덮는다. 기록은 최근 200 경로만 남긴다. 결과 경로·앞서 본 유형 키·연도는 매개변수로 보내지 않는다. 동의가 `granted` 일 때만 기록을 읽고 쓰며, 고르기 전이면 허용 순간에 견주고, 거부·미선택이면 기록을 남기지 않고 이벤트도 나가지 않는다. 저장소를 쓸 수 없으면(사생활 모드 등) `'false'` 로 보내고 화면 동작은 같다(REQ-e2-e3-54-23-021). 「같은 결과 링크의 해 경계 앞뒤 유형 키 비교」 를 결과 아이디를 보내지 않고 재려는 장치다(ADR-0024 의 결과 아이디 지우기를 지킨다).
  - `result_section_view`: 시기 특징 문장 요소(`timing_item_text` 또는 `timing_text`)를 `TrackOnFirstView` 가 감싼다. `IntersectionObserver` 의 `threshold: 0.5` 로 처음 절반 이상 보일 때 `trackEvent` 한 번이고 그 컴포넌트 인스턴스(페이지 보기) 동안 다시 보내지 않는다(UXDR-0021 부연, AC-e2-e3-54-23-020). `IntersectionObserver` 가 없는 브라우저에서는 보내지 않는다. 화면 동작은 그대로다.
  - `trait_feedback`: `ReactionList` 가 저장·값 바꾸기 응답(`status: 'saved'`)을 받은 뒤 `trackEvent('trait_feedback', { axis, value })` 한 번이다. 성격 특징 항목과 시기 항목 모두다. 지우기 성공과 실패(서버 오류·오프라인)에는 보내지 않는다(AC-e2-e3-54-23-021, UX-e2-e3-54-23-02 default).
  - `checkout_view`·`purchase_button_click`: ADR-0024 그대로다. 이 에픽이 바꾸지 않는다.
- 동의. 다섯 모두 ADR-0024 의 `trackEvent` 를 거쳐 동의가 `granted` 일 때만 나간다. 고르기 전 이벤트는 그 페이지 줄에 들었다가 허용하면 나가고 거부하면 버려진다. 동의 전에 나야 하는 지표는 없다(세 지표 모두 허용한 세션으로 센다).
- 실패 삼키기(REQ-e2-e3-54-23-021). `trackEvent` 는 throw 하지 않는다(ADR-0024). 반응 저장 성공 콜백에서 표시를 먼저 바꾼 뒤 이벤트를 부른다. 진입은 이벤트를 기다리지 않는 이동이다. 그래서 GA4 스크립트와 수집 요청이 막혀도 결과·반응 표시·결제 화면 진입이 같다(AC-e2-e3-54-23-025).
- 태그 하나(AC-e2-e3-54-23-026). 이 에픽은 gtag 스크립트를 더하지 않는다. 루트 레이아웃의 `AnalyticsLoader` 하나뿐이다.
- 페이지 주소. ADR-0024 대로 결과 아이디를 지운 주소를 보낸다. 이 에픽은 결과 아이디나 그것에서 만든 값을 매개변수로 보내지 않는다. 그래서 hypothesis MET-e2-e3-54-23-03 이 쓰려던 「페이지 경로로 결과 링크 가르기」 는 GA4 에서 되지 않고, 위 `type_changed` 가 같은 비교를 브라우저 안에서 한다. 이 측정 방법 변경은 N절 상류 확인 요청에 올린다.

### 2.6 GA4 속성 설정

운영자가 사용자 정의 측정기준 `type_key`·`type_changed`·`section`·`axis`·`value` 를 이벤트 범위로 더한다. 주요 이벤트는 ADR-0024 의 둘(`home_card_click`·`purchase_button_click`) 그대로다. `purchase_button_click` 이 North Star MET-e2-e3-54-23-01 을 함께 재는 전환 이벤트다(analytics-spec).

ADR-0028 7절 「이 에픽이 지킬 전제」 가운데 이 task 에 닿는 줄(원문):

- GA4 는 CI 에서 네트워크로 부르지 않는다. `GA4_MEASUREMENT_ID` 는 두 job 환경에 넣지 않는다. 그래서 `measurementIdFromEnv` 가 null 이고 CI 빌드는 gtag.js 를 부르지 않는 빌드다(ADR-0024). 이벤트 AC(AC-e2-e3-54-23-019~026)의 TC 는 ADR-0025 7절과 같이 시험 안에서 꼴이 맞는 가짜 측정 ID 를 넘기고 `installGtagProbe` 로 수집 요청(`/g/collect`)과 gtag.js 요청을 가로채거나 막아 센다. 측정 ID 가 null 이면 gtag.js 를 부르지 않아 「태그 1개」(AC-e2-e3-54-23-026)와 「GA4 를 막아도 동작」(AC-e2-e3-54-23-025)이 아무것도 보지 않고 통과하므로 그 TC 도 가짜 측정 ID 를 넘긴 판에서 본다. 동의는 시험 안에서 허용 쿠키를 넣어 만든다.
- 브라우저 기능. `result_section_view`(AC-e2-e3-54-23-020)는 `IntersectionObserver`, `type_changed` 는 `localStorage` 를 쓴다(ADR-0027 2.5). 두 job 에 브라우저 설치 단계를 더하지 않는다. 그 TC 는 기존 인수 시험이 쓰는 렌더 환경에서 시험 안 대역(관찰자 대역으로 화면 진입·이탈을 흉내, 주입한 `TypeSeenStore`)으로 본다. 테스트 계획이 실제 브라우저를 요구해 지금 job 에 없는 설치 단계가 필요하면 S4a 가 사람 대기로 올리고 이 ADR 7절을 고친다.

## 3. TC 원문 (테스트 계획 2절)

### TC-e2-e3-54-23-018 두 진입이 같은 결제 구획으로 가고 그 구획이 그려지면 checkout_view 가 1건 나간다
verifies: AC-e2-e3-54-23-022; oracle: widget; observes: EVT-e2-e3-54-23-03

- 전제: 픽스처 P1·P3 으로 결과 둘 rA·rB 를 만든다. luck-deep 구매 기록 없음, 로캘 `ko`, 판매 열림. 판매 갈래 둘: 국내 판매 `KR` 과 국내 밖 판매 `FOREIGN_SALE_COUNTRY`(1절 「판매 자리와 판매 갈래」, 그 머리 단언). GA4 대역.
- 동작: (결과, 나라)마다 GA4 대역을 다시 놓고 진입을 따라가지 않은 채 `resultPageElement({ locale: 'ko', country, salesOpen: true, store, id: resultId })` 만 렌더해 난 이벤트를 모은다. 다시 GA4 대역을 놓고 `obs = followLuckDeepEntryForTest({ locale: 'ko', resultId, country, salesOpen: true })` 를 부른다.
- 관측 결과: (결과, 나라)마다 `obs.entryHref === obs.saleSpotHref` 다. 국내 밖 판매 갈래에서는 `obs.entryHref === obs.buyButtonHref` 도 참이다(유료 안내 자리 구매 버튼이 판매 자리다). 국내 판매 갈래에서는 결과 본문의 결제 구획이나 성별 고르기가 판매 자리이고 `obs.buyButtonHref` 가 null 이다(Q-e2-e3-54-23-06). 시기 특징 뒤 진입과 결과 화면의 기존 판매 자리가 같은 앵커 주소로 가므로 어느 진입으로 열어도 같은 결제 구획의 같은 이벤트다(ADR-0027 2.4). 국내 판매 갈래에서 `obs.anchor` 가 `checkout_section` 인 결과가 하나 이상 있다(먼저 단언). 그 결과마다 따라간 뒤 이벤트 가운데 `checkout_view` 가 정확히 1건이고 사용자 정의 매개변수가 정확히 `{ product: 'luck-deep' }` 이며, `obs.checkout.productId` 가 `'luck-deep'`, `obs.checkout.targetId` 가 그 결과 아이디다(rA 진입이 rB 를 열지 않는다). `obs.anchor` 가 `checkout_section` 이 아닌 결과는 결제 구획이 아직 그려지지 않아 `checkout_view` 가 0건이다. 따라가는 동안 `checkout_view`·`result_view`·`result_section_view` 밖 이벤트 이름이 0건이다(진입을 누르는 것만으로 새 이벤트가 생기지 않는다). 따라가지 않은 렌더에서 난 `checkout_view` 수는 테스트 출력에 한 줄 남긴다. 기준이 아니다(그 수가 0 이 아니면 결과 페이지 안 결제 구획이 열릴 때가 아니라 페이지가 열릴 때 난다는 뜻이라 ADR-0027 N절 조건부 상류 확인 요청의 근거가 된다).

### TC-e2-e3-54-23-022 결과 보기 추적은 마운트마다 result_view 를 유형 키와 함께 1건 보낸다
verifies: AC-e2-e3-54-23-019; oracle: widget; observes: EVT-e2-e3-54-23-01

- 전제: GA4 대역. 유형 키 K = `TYPE_KEYS[0]`. 메모리 `TypeSeenStore` 대역(빈 기록). `now` 는 `() => new Date('2026-11-10T12:00:00+09:00')`. jsdom 주소 `https://crossfate.app/result/r-1`.
- 동작: `<ResultViewTracker typeKey={K} store={store} now={now} />` 를 렌더한다. 같은 props 로 다시 렌더한다. 언마운트하고 새로 마운트한다.
- 관측 결과: 첫 렌더 뒤 `result_view` 가 정확히 1건이고 사용자 정의 매개변수가 정확히 `{ type_key: K, type_changed: 'false' }` 다. 다시 렌더해도 1건 그대로다. 새로 마운트하면 2건이 된다(새 페이지 보기). 이벤트 매개변수 어디에도 `r-1` 이 없다.

### TC-e2-e3-54-23-023 type_changed 는 같은 결과 경로를 앞선 KST 해에 다른 유형으로 본 때만 true 다
verifies: AC-e2-e3-54-23-019, AC-e2-e3-54-23-024; oracle: widget; observes: EVT-e2-e3-54-23-01

- 전제: 유형 키 K1 = `TYPE_KEYS[0]`, K2 = `TYPE_KEYS[1]`. 경로 키 `p = resultPathKey('/result/abc')`. 메모리 `TypeSeenStore` 대역(읽기·쓰기 호출을 센다). GA4 대역.
- 동작: `typeChangeFlag` 를 차례로 부른다: (1) 빈 기록, K1, now `2026-12-31T23:59:59+09:00` (2) 이어서 K1, now `2027-01-01T00:00:00+09:00` (3) 기록을 `{ [p]: { typeKey: K1, kstYear: 2026 } }` 로 두고 K2, now `2026-12-31T15:00:00Z` (4) 기록 `{ K1, 2027 }`, K2, now `2027-03-01T00:00:00+09:00` (5) 기록 `{ K1, 2028 }`, K2, now `2027-03-01T00:00:00+09:00` (6) `read` 가 null 을 내는 저장소 (7) `write` 가 throw 하는 저장소. 따로 경로 201개를 차례로 넣는다. `resultPathKey` 를 `/en/result/abc`·`/result/abc`·`/result/abc?x=1` 로 부른다. `ResultViewTracker` 를 GA4 대역 동의 `denied` 로 렌더하고, 동의를 고르기 전 상태로 렌더한 뒤 허용으로 바꾼다.
- 관측 결과: (1) `'false'`, 기록이 `{ K1, 2026 }` 이 된다. (2) `'false'`. (3) `'true'`(UTC 15:00 이 KST 2027 이다), 기록이 `{ K2, 2027 }` 이 된다. (4) `'false'`(같은 해). (5) `'false'`(시계가 뒤로 갔다). (6)·(7) `'false'` 이고 throw 하지 않는다. 경로 201개 뒤 기록이 `TYPE_SEEN_MAX_ENTRIES`(200)개이고 처음 넣은 경로가 빠졌다. `resultPathKey` 셋이 모두 `/result/abc` 다. `TYPE_SEEN_STORAGE_KEY` 가 `cf.resultTypeSeen` 이다. 동의 `denied` 렌더는 `result_view` 0건이고 저장소 읽기·쓰기 0번이다. 고르기 전 렌더는 허용 전까지 저장소를 쓰지 않고, 허용 뒤 `result_view` 가 정확히 1건이다. 어느 이벤트 매개변수에도 결과 경로·`abc`·앞서 본 유형 키·연도가 없다.

### TC-e2-e3-54-23-025 시기 특징 문장이 처음 절반 이상 보일 때만 result_section_view 가 1건 나간다
verifies: AC-e2-e3-54-23-020; oracle: widget; observes: EVT-e2-e3-54-23-02

- 전제: GA4 대역. 관찰자 대역. `<TrackOnFirstView event="result_section_view" params={{ section: 'timing' }}><p data-ux-key="ux.e2_e3_54_23.01.timing_text">…</p></TrackOnFirstView>` 를 렌더한다.
- 동작: (1) 렌더 직후 (2) `fire(isIntersecting: false, 0)` (3) `fire(true, 0.3)` (4) `fire(true, 0.6)` (5) `fire(false, 0)` 뒤 `fire(true, 0.9)` 순서로 대역을 움직인다. 언마운트하고 새로 마운트한 뒤 `fire(true, 1)` 을 한다. 따로 `window.IntersectionObserver` 를 지운 상태로 렌더한다.
- 관측 결과: 관찰자가 `threshold` 0.5 로 만들어져 그 문장 요소(또는 그것을 감싼 요소)를 관찰한다. (1)~(3) 까지 `result_section_view` 0건, (4) 뒤 1건이고 매개변수가 정확히 `{ section: 'timing' }`, (5) 뒤에도 1건이다. 새 마운트 뒤 2건이다. 관찰자가 없는 렌더는 throw 하지 않고 문장이 보이며 이벤트 0건이다.

### TC-e2-e3-54-23-026 반응 저장이 끝나면 trait_feedback 이 1건 나가고 실패·지우기에는 나가지 않는다
verifies: AC-e2-e3-54-23-021; oracle: widget; observes: EVT-e2-e3-54-23-05

- 전제: 픽스처 P1(성격 특징 항목 가운데 `traitAxisOfSource` 가 `SUB_AXIS_IDS` 안의 `E2`·`E3` 밖 소축인 항목이 있는지 먼저 단언한다. 없으면 P3·P5·P6 가운데 있는 첫 픽스처를 쓴다). 그 결과로 `reading = buildResultReading(input, 'ko', R0)` 를 만들고 `items` 는 `pickReactionItems(reading)` 를 `{ itemKey, text, axis: traitAxisOfSource(source) }` 로 옮긴 것, `timingItem` 은 `{ itemKey: timingItemKey(band), text: reading.timing.text, axis: 'E2' }` 다. 반응 요청 대역(1절). GA4 대역. 버튼 상태 변화와 이벤트를 한 배열에 차례로 기록한다.
- 동작: `ReactionList` 를 렌더하고 (1) `02.timing_yes` 를 누른다 (2) 소축 항목의 아니다 버튼을 누른다 (3) `02.timing_no` 를 누른다(값 바꾸기) (4) `02.timing_no` 를 다시 누른다(지우기) (5) 저장소 오류로 바꾸고 `02.timing_yes` 를 누른다 (6) 오프라인으로 바꾸고 `02.timing_yes` 를 누른다. 단계마다 진행 표시가 사라질 때까지 기다린다.
- 관측 결과: (1) 뒤 `trait_feedback` 이 1건이고 매개변수가 정확히 `{ axis: 'E2', value: 'yes' }` 이며, 기록에서 `02.timing_yes` 의 `aria-pressed="true"` 가 이벤트보다 앞이다. (2) 뒤 새 1건이 `{ axis: <그 항목 소축>, value: 'no' }` 이고 그 소축이 `E2`·`E3` 가 아니며 `TRAIT_AXES` 안에 있다. (3) 뒤 새 1건이 `{ axis: 'E2', value: 'no' }` 다. (4) 뒤 지우기 응답(`cleared`)을 받았고 새 이벤트가 0건이다. (5) 뒤 `02.timing_error` 가 보이고 새 이벤트 0건이다. (6) 뒤 `02.timing_error` 가 오프라인 문구이고 새 이벤트 0건이다. 모든 이벤트의 `axis` 가 `ANALYTICS_PARAM_VALUES.axis` 안, `value` 가 `yes`·`no` 다.

### TC-e2-e3-54-23-027 luck-deep 구매 버튼을 누르면 purchase_button_click 이 1건 나간다
verifies: AC-e2-e3-54-23-023; oracle: widget; observes: EVT-e2-e3-54-23-04; baseline: green

- 전제: 1절 「결제 흐름」 진입점, 상품 `luck-deep`. GA4 대역.
- 동작: 결제 화면을 렌더하고 동의 칸을 채운 뒤 결제 버튼을 한 번 누른다.
- 관측 결과: `purchase_button_click` 이 정확히 1건이고 사용자 정의 매개변수가 정확히 `{ product: 'luck-deep' }` 다. 그 이벤트 기록이 `opener.open` 호출보다 앞이다(epic-20261102 와 같은 동작).

### TC-e2-e3-54-23-028 결과 보기부터 구매 버튼까지 보낸 이벤트 매개변수에 출생 입력과 결과 아이디가 없다
verifies: AC-e2-e3-54-23-024; oracle: widget

- 전제: 픽스처 P1(생년월일 `1990-05-17`, 성별 남, 출생 시각 `08:30`, 출생지 서울). 그 결과 아이디 rid. GA4 대역. 관찰자 대역. 반응 요청 대역.
- 동작: 차례로 (1) `ResultViewTracker`(`reading.typeKey`) 렌더 (2) 시기 특징 문장을 감싼 `TrackOnFirstView` 에 `fire(true, 1)` (3) `ReactionList` 에서 `02.timing_yes` 저장 (4) `followLuckDeepEntryForTest({ locale: 'ko', resultId: rid, country: 'KR' })`(결과를 만든 브라우저 문맥. 성별 있는 P1 이라 판매 자리가 있다) (5) 결제 흐름 진입점을 렌더하고 결제 버튼을 누른다. 가로챈 이벤트 모두의 매개변수(기본 칸 포함)와 `window.dataLayer` 항목을 모은다.
- 관측 결과: `result_view`·`result_section_view`·`trait_feedback`·`checkout_view`·`purchase_button_click` 이 모두 1건 이상 있다(먼저 단언). 이벤트마다 사용자 정의 매개변수 키가 `ANALYTICS_EVENT_PARAMS[이름]` 안에 있고 값이 `ANALYTICS_PARAM_VALUES` 의 그 키 허용 값 안에 있다. 모은 값 가운데 다음과 같은 값이 0개다: `1990-05-17`·`19900517`·`1990.05.17`·`1990/05/17`·`08:30`·`0830`·`male`·`남`·`남성`·`M`·`Seoul`·`서울`·rid. 길이 4 이상인 그 값(`1990-05-17`·`19900517`·`1990.05.17`·`1990/05/17`·`08:30`·`0830`·`male`·`Seoul`·rid)을 담은 값도 0개다(`page_location`·`page_referrer` 포함).

### TC-e2-e3-54-23-029 GA4 를 막아도 결과·반응 저장·진입이 동작하고 오류가 없다
verifies: AC-e2-e3-54-23-025; oracle: widget

- 전제: 픽스처 P1 결과. 분석 동의 허용 쿠키, 측정 ID `G-TEST1234`. GA4 를 막는다: `window.gtag` 가 throw 하는 함수, `window.dataLayer.push` 가 throw, 주소에 `googletagmanager.com`·`google-analytics.com` 이 든 `fetch`·`navigator.sendBeacon`·`Image.src`·`script` 삽입이 실패하게 대역을 둔다. `console.error` 와 `window` 의 `error`·`unhandledrejection` 이벤트, 프로세스의 `unhandledRejection` 을 센다. 반응 요청 대역(1절).
- 동작: 같은 jsdom 에서 `resultPageElement('ko', rid)` 를 `react-dom/server` 로 렌더해 텍스트를 읽는다. `ResultViewTracker`, 시기 특징을 감싼 `TrackOnFirstView`(`fire(true, 1)`), `ReactionList` 를 렌더하고 `02.timing_yes` 를 누른다. 결과를 만든 브라우저 문맥에서 `obs = followLuckDeepEntryForTest({ locale: 'ko', resultId: rid, country: 'KR' })` 를 부른다(성별 있는 P1 이라 판매 자리가 있다).
- 관측 결과: 서버 렌더 텍스트에 시기 특징 문장과 `TYPE_NAME_KEY` 요소가 있다. 누른 뒤 `02.timing_saved` 가 보이고 `02.timing_yes` 가 `aria-pressed="true"` 다. `02.timing_error` 와 `role="alert"` 요소가 0개다. 진입은 `obs.entryCount` 1, `obs.entryHref === obs.saleSpotHref`, `obs.saleSpot` 이 null 이 아니며 `obs.targetFound` 가 null 이 아니면 true 이고, `obs.checkout` 이 null 이 아니면 `checkoutOpened` true·`productId` `'luck-deep'`·`error` null 이다. `console.error` 호출·`error`·`unhandledrejection`·`unhandledRejection` 이 모두 0이다.

### TC-e2-e3-54-23-030 GA4 스크립트를 불러오지 못해도 동의 문맥 안 결과 화면 요소가 동작하고 오류가 없다
verifies: AC-e2-e3-54-23-025; oracle: widget; baseline: green

- 전제: 분석 동의 허용. 루트 레이아웃과 같은 감쌈 `renderWithConsent(element, { locale: 'ko', initialConsent: 'granted' })`(TC-e2-e3-54-23-031 과 같다), 측정 ID `G-TEST1234`. 픽스처 P1 결과 rid 와 `reading = buildResultReading(input, 'ko', R0)`. GA4 대역을 놓지 않는다(실제 `AnalyticsLoader` 경로를 본다). 관찰자 대역과 반응 요청 대역(1절). `console.error` 와 `window` 의 `error`·`unhandledrejection` 이벤트, 프로세스의 `unhandledRejection` 을 센다.
- 동작: 감쌈 안에 `ResultViewTracker`(`reading.typeKey`), 시기 특징 문장을 감싼 `TrackOnFirstView`, `ReactionList`(TC-e2-e3-54-23-026 과 같은 `items`·`timingItem`)를 함께 렌더한다. `src` 가 `https://www.googletagmanager.com/gtag/js` 로 시작하는 `script` 요소를 찾아 `error` 이벤트를 보낸다(스크립트를 불러오지 못했다). 그 뒤 관찰자 대역을 `fire(true, 1)` 로 움직이고 `02.timing_yes` 를 누른다. 언마운트한다.
- 관측 결과: 그 `script` 요소가 정확히 1개 있었다(불러오기를 실제로 시도했다, 먼저 단언). 오류 이벤트 뒤에도 시기 특징 문장이 보이고, 누른 뒤 `02.timing_saved` 가 보이며 `02.timing_yes` 가 `aria-pressed="true"` 다. `02.timing_error` 와 `role="alert"` 요소가 0개다. `console.error` 호출·`error`·`unhandledrejection`·`unhandledRejection` 이 모두 0이다. 요청 차단 뒤 동작(TC-e2-e3-54-23-029)과 나눠 스크립트 불러오기 실패만 본다. 앞 판의 실제 브라우저 서명 TC 를 바꾼 것이다(N절 14).

### TC-e2-e3-54-23-031 결과 페이지와 결제 화면마다 GA4 태그가 하나다
verifies: AC-e2-e3-54-23-026; oracle: widget; baseline: green

- 전제: 분석 동의 허용. 루트 레이아웃과 같은 감쌈(epic-20261102 테스트 계획 1절 「동의 문맥」 의 `renderWithConsent(element, { locale: 'ko', initialConsent: 'granted' })`, 측정 ID `G-TEST1234`). 픽스처 P1 결과.
- 동작: `resultPageElement('ko', rid)`(두 문맥)와 `checkoutScreenElement({ product: 'luck-deep', subjectId: rid, locale: 'ko', phase: 'idle' })` 를 각각 감싸 렌더한다. 따로 같은 페이지 요소를 감싸지 않고 `react-dom/server` 로 렌더한다.
- 관측 결과: 감싼 렌더마다 `src` 가 `https://www.googletagmanager.com/gtag/js` 로 시작하는 `script` 요소가 정확히 1개다. 감싸지 않은 렌더 HTML 에 `googletagmanager.com` 과 `gtag(` 가 0번 나온다(페이지가 태그를 따로 더하지 않는다).

### TC-e2-e3-54-23-032 결제 화면을 한 번 열고 구매 버튼을 한 번 누르면 두 이벤트가 각 1건이고 epic-20261102 정의와 같다
verifies: AC-e2-e3-54-23-026; oracle: widget; baseline: green

- 전제: 1절 「결제 흐름」 진입점, 상품 `luck-deep`. GA4 대역.
- 동작: 결제 화면을 한 번 렌더하고 동의 칸을 채운 뒤 결제 버튼을 한 번 누른다.
- 관측 결과: 이벤트 이름별 수가 `checkout_view` 1, `purchase_button_click` 1 이다. 두 이벤트의 사용자 정의 매개변수 키가 정확히 `product` 하나이고 값이 `luck-deep` 이다(epic-20261102 analytics-spec EVT-epic-20261102-03·04 의 이름·매개변수). 그 밖의 이벤트 이름이 0건이다.
