# TASK-32 설계 사본 — TC-result-expectation-gap-035 (3) 의 서비스 이름 줄 빼는 조건 (ㄷ)

이 파일은 2026-11-27 S4a 재진입(UXDR-0048 서비스 이름 줄 뒤)에서 둔 사본이다. TASK-32(QA, `authors` TC-035)가 따르고 TASK-33(엔지니어)이 2.1·2.3 을 함께 읽는다. 워커는 Product 를 읽지 못하므로 여기 옮겼다. TC-result-expectation-gap-035 에 한해 이 파일이 `context/TASK-27.md` 6절의 사본을 이긴다. 앞 판과 달라진 것은 (3) 끝의 조건 (ㄷ), 대조 마크업 (e)~(j), 기준값 (3) 줄의 「서비스 이름 줄 하나」 뿐이다.

## 1. 입력 sha256 (입력 매니페스트 created 2026-11-27T01:08:00+0900)

| Product 경로 | git blob | sha256 |
|---|---|---|
| epics/result-expectation-gap/test-plan.md | f149c9802df54b2002bd3bb45431e3a4e1d0911b | 279c3212c7d77018d99082e4a7d15772128aa396a5fcc469d5b61668c3d4f785 |
| decisions/adr/0016-result-page-assembly.md | bd101e60ea1c87f17301045e57350a1cb0c3baf9 | 2b33448823d3ced71330cb2ed39301604a005dc26e10ce18cb4d29e551f330a7 |
| decisions/uxdr/0048-service-name-line.md | df904bc28f2259df4d3aa052188f8bbe30f44b0f | e65e619916cf30ee20e905a909c11dd1fe0ea0107310150936f3f693fa62ee78 |

앞 판(`context/TASK-29.md` 1절)의 테스트 계획 blob 은 `4afad8a…`, ADR-0016 은 `0eb2a33…` 다. PRD 는 `96510b0…` 그대로다.

## 2. 테스트 계획 원문

### 2.1 1절 「서비스 이름 줄」

> - 서비스 이름 줄(UXDR-0048, ADR-0016 2절 「서비스 이름 줄」, 2026-11-27): 결과 페이지와 불러오는 중 표시의 머리 칸(`data-result-part="header"`) 맨 앞에 서비스 이름 글자를 담은 `p` 하나(`ResultServiceNameLine`)가 놓인다. 링크·버튼·제목이 아니고 Key 가 없다. 글자는 `getResultServiceName(locale)` 이 정하고 ko 는 「교차운세」 이며 그 함수가 null 을 내는 로캘(코드에 영어 판 이름이 없을 때의 `en`)에는 줄이 없다. PRD 에 이 줄의 AC 가 없어 이 계획은 줄의 있음·모양·자리를 TC 로 보지 않는다. 그 몫은 ADR-0016 2절 「시험」 의 비인수 단위 시험 셋(TC-ID 없음, 필수 게이트)과 S5 화면 검토다. 이 계획이 하는 일은 줄이 있어도 기존 TC 의 판정이 흔들리지 않게 하는 것뿐이다. 줄은 `01.result_body` 밖이라 `01.result_body` 의 직계 자식·첫 요소 자식을 보는 단언(TC-result-expectation-gap-001·006·007·036)은 그대로 서고, 결과 본문 밖 `p` 를 세는 TC-result-expectation-gap-035 의 (3) 만 이 줄을 빼는 조건 (ㄷ) 을 둔다. 그 조건은 줄의 자리와 꼴(머리 칸 맨 앞의 한 줄 `p`)로 찾고 새 심볼 `getResultServiceName`·`ResultServiceNameLine` 을 부르지 않는다. 이름 글자를 판정에 쓰지 않으므로 이 조건은 AC 가 없는 글자를 단언하지 않고, 줄이 아직 없는 지금 epic root 코드에서도 같은 값을 낸다(TC-result-expectation-gap-035 의 `baseline: green` 이 그대로 선다). TC-result-expectation-gap-023 의 불러오는 중 렌더에도 이 줄이 있을 수 있고 그 TC 의 금지 목록(유형 이름·그림·성격 설명)에 걸리지 않는다.

### 2.2 TC-result-expectation-gap-035 전체

### TC-result-expectation-gap-035 처음 렌더에서 접힘 밖 덩어리가 모든 언어 판·구매 상태·브라우저 문맥에서 5개 이하다
verifies: NFR-result-expectation-gap-04, AC-result-expectation-gap-026; oracle: integration; baseline: green

- 측정 방법: 결과 `R_OPEN`(1절 「처음 펼침 픽스처」, 성격 설명이 처음부터 펼쳐지는 결과)을 세 구매 상태(사지 않음·열기 전·연 구매) × 로캘 `ko`·`en` × 창작자 문맥·다른 브라우저 문맥 (가) 열두 경우마다 메모리 저장소를 새로 seed 해 렌더한다. 출생 시각 없음 안내가 덩어리 수를 바꾸지 않는지 보려고 `R_OPEN` 에 `birthTimeKnown: false` 를 준 변형(`withReading`)으로 사지 않음 × `ko` × 두 문맥 두 경우를 더한다(Q-result-expectation-gap-32 답). 모두 접힌 채 여는 갈래도 세려고 `R_TWO_SECTIONS` 로 사지 않음 × `ko` × 두 문맥 두 경우를 더한다. 모두 열여섯 경우다. 경우마다 넷을 센다.
  - (1) `01.result_body` 의 직계 자식 가운데 `data-ux-key` 가 `RESULT_BODY_CHUNK_ELEMENTS` 에 드는 요소 수(빈 덩어리 요소가 없으므로 예외 없이 센다, ADR-0016 2절 접힘 밖 덩어리 세기).
  - (2) `01.result_body` 직계 자식 가운데 그 이름들과 `02.section_list` 밖의 요소 수.
  - (3) `01.result_body` 밖에 보이는 본문 덩어리 수. 페이지 본문(`main`) 안에서 `01.result_body` 의 조상도 자손도 아니고 숨은 조상이 없는 `p`·`li`·`blockquote`·`article` 가운데 글이 모두 `a`·`button`·`label` 안에 있지 않은 것을 모아, 그 요소가 든 덩어리 단위로 묶은 묶음 수다. 덩어리 단위는 폭 1024 이상 배치의 틀(ADR-0016 2절, UXDR-0043)이 `main` 안에 `data-result-part` 요소 셋(`header`·`body`·`page_end`)을 두므로 `data-result-part` 요소가 있는 영역에서는 `header`·`page_end` 요소 각각과 `body` 요소 안에서 `01.result_body` 의 형제인 직계 자식 각각이고, 그 요소 밖 영역은 `main` 직계 자식 각각이다(틀 요소 자체는 글이 없어 묶음으로 세지 않는다). 덩어리마다 1개로 센다는 NFR-result-expectation-gap-04 의 세는 법을 AC-result-expectation-gap-026 의 「그 밖에 접힘 밖에 보이는 본문 덩어리」 에 쓴다. 제목(`h1`·`h2`)과 조작만 있는 요소(머리줄의 공유 같은 조작, 페이지 끝 결과 지우기, ADR-0016 2절 「결과 본문 밖」)는 문단이 아니라 세지 않는다. 조작 요소 바로 아래에 붙은 한 줄 안내도 그 조작 요소에 딸린 글로 보고 세지 않는다(Q-result-expectation-gap-39 답대로 [log:40], 그 질문의 추천안). 빼는 조건은 둘을 모두 채우는 것이다. (ㄱ) 위에서 모은 요소 가운데 `p` 이고 자손에 `br`·`p`·`li` 가 없다(한 줄). (ㄴ) 그 `p` 의 바로 앞 요소 형제가 조작 요소다. 조작 요소는 `a`·`button` 이거나, `a`·`button` 을 하나 이상 담고 글이 모두 `a`·`button`·`label` 안에 있는 요소다. 같은 조작 요소 뒤에 `p` 가 둘 이어지면 둘째는 바로 앞 형제가 조작 요소가 아니라 빼지 않는다. 조작 요소 앞이나 떨어진 자리의 글, `li`·`blockquote`·`article` 은 빼지 않는다. 뺀 요소는 경우마다 `딸린 안내(세지 않음): <글>` 한 줄로 출력하고 경우마다 1개 이하여야 한다. 지금 epic root 에서 이 조건에 드는 것은 페이지 끝 궁합 버튼 아래 안내 하나다(Q-result-expectation-gap-39 질문). 둘 이상이면 새 요소가 든 것이라 조건을 넓히지 않고 red 로 둔다. 그 안내의 마크업이 (ㄱ)·(ㄴ) 에 들지 않아 빠지지 않으면 시험에서 조건을 넓히거나 `skip` 하지 않고 이 계획을 S3 에서 다시 고친다. (ㄷ) 서비스 이름 줄(UXDR-0048, ADR-0016 2절 「서비스 이름 줄」 「세기」, 1절 「서비스 이름 줄」)도 이름 한 줄이라 본문 덩어리로 세지 않는다. 빼는 조건은 넷을 모두 채우는 것이다. 위에서 모은 요소 가운데 `p` 이고 자손에 `br`·`p`·`li` 가 없다(한 줄). `data-result-part="header"` 요소 안에 있다. 자신과 머리 칸 안 조상에 `data-ux-key` 가 없다. 머리 칸 안에서 문서 순서로 그보다 앞에 `p`·`h1`~`h6`·`li` 가 없다(머리 칸 맨 앞 글). 머리 칸마다 이 조건에 드는 `p` 는 많아야 하나이고 그 뒤의 `p` 는 조건을 채우지 않으므로 센다. 뺀 요소는 경우마다 `서비스 이름 줄(세지 않음): <글>` 한 줄로 출력한다. 글자가 무엇인지는 판정하지 않는다(AC 가 없다). 지금 epic root 코드에 이 줄이 없으면 뺀 요소가 0개이고 그것도 통과다. 세는 일은 DOM 뿌리 하나를 받아 (3) 의 묶음 수와 뺀 요소 목록을 내는 테스트 파일 안 함수 하나로 한다(아래 대조가 같은 함수를 쓴다).
  - (4) 자신과 조상에 `hidden` 이 없는(처음 렌더에서 펼친) `02.section_body` 수. 펼친 구획 본문은 접힘 밖에 보이는 본문 덩어리라 문장 수와 상관없이 구획마다 하나로 센다(AC-result-expectation-gap-026 의 「처음부터 펼친 성격 설명 구획의 본문」, Q-result-expectation-gap-39 답대로 [log:40], ADR-0016 2절 「접힘 밖 덩어리 세기」 (나)). TC-result-expectation-gap-003 의 펼친 구획 수 o 와 같은 세는 법이다. 값은 아래 기준값이 경우마다 정한다. 접힌 구획의 제목과 묶음 소제목은 세지 않는다.
  - 덩어리 수 n 은 (1) + (2) + (3) + (4) 이고 `접힘 밖 덩어리: <n> (<경우>)` 한 줄로 출력한다. 접힌 구획의 제목(`02.section_toggle`)은 세지 않는다. 먼저 `RESULT_BODY_CHUNK_ELEMENTS` 가 `01.fortune_summary`·`01.paid_slot`·`01.type_block`·`03.reaction_list`·`TIMING_BLOCK` 다섯 이름인지 본다(ADR-0016 6절 주석, ADR-0027 2.3 이 `TIMING_BLOCK` 을 더했다). 대조로 연 구매 경우의 `01.paid_slot` 안 `li`·`p` 수가 1 이상인지 본다(덩어리 안 줄 수가 개수를 바꾸지 않는다는 세는 법이 실제 많은 줄에서 돈다는 확인). 딸린 안내 조건이 본문을 삼키지 않는지 보는 대조로 (3) 의 세는 함수를 시험이 만든 마크업 넷에 돌린다. `main` 안 `data-result-part="page_end"` 요소 하나에 (a) `button` 과 그 바로 뒤 `p` 하나 → 묶음 0·뺀 요소 1, (b) `p` 하나만 → 묶음 1·뺀 요소 0, (c) `button` 과 그 뒤 `p` 둘 → 묶음 1·뺀 요소 1(둘째 `p` 를 센다), (d) `button` 과 그 바로 뒤 `br` 이 든 `p` 하나 → 묶음 1·뺀 요소 0 이다. 서비스 이름 줄 조건 (ㄷ) 이 본문을 삼키지 않는지 보는 대조로 `main` 안 `data-result-part="header"` 요소 하나에 (e) `p` 하나와 그 뒤 `h1` → 묶음 0·뺀 요소 1, (f) `h1` 과 그 뒤 `p` 하나 → 묶음 1·뺀 요소 0, (g) `p` 둘 → 묶음 1·뺀 요소 1(둘째 `p` 를 센다), (h) `data-ux-key` 가 붙은 `p` 하나 → 묶음 1·뺀 요소 0, (i) `br` 이 든 `p` 하나 → 묶음 1·뺀 요소 0 이다. 같은 `p` 하나를 `data-result-part="page_end"` 요소에 둔 (j) 는 묶음 1·뺀 요소 0 이다(머리 칸 밖은 빼지 않는다).
- 기준값: 열여섯 경우 모두 덩어리 수 n ≤ 5 이다. 넷의 값은 아래와 같다.
  - (1) 은 `ko` 세 구매 상태와 `en` 열기 전·연 구매에서 창작자 문맥 4(요약·자리·유형·반응 묶음), 다른 브라우저 문맥 4(요약·자리·유형·`TIMING_BLOCK`)다(판매가 닫힌 `en` 에서도 산 결과는 자리가 있다, UXDR-0020. 다른 브라우저 문맥의 시기 특징 덩어리는 ADR-0027 2.3). `en` 사지 않음은 `01.paid_slot` 이 없어 두 문맥 모두 3 이고 `data-empty` 속성을 가진 요소가 0개다. `R_TWO_SECTIONS` 와 출생 시각 없음 변형의 (1) 은 같은 문맥의 `ko` 사지 않음 경우와 같다.
  - (2) 는 모든 경우 0 이다.
  - (3) 은 값을 따로 정하지 않고 n 에 넣는다. 결과 본문 밖에 본문 문단을 두지 않는다는 ADR-0016 2절 「결과 본문 밖」 대로면 0 이다. epic root 의 다른 에픽 요소가 밖에 본문 덩어리를 두면 그것도 접힘 밖 덩어리로 세어 n ≤ 5 를 판정한다. 빼는 것은 측정 방법 (3) 의 딸린 안내 하나와 서비스 이름 줄 하나뿐이다.
  - (4) 는 `R_OPEN` 의 열두 경우와 출생 시각 없음 변형 두 경우에서 1 이고 그 `02.section_body` 를 가리키는 `02.section_toggle` 의 텍스트가 그 로캘 `personalityTitle` 이다(펼친 것은 성격 설명 한 구획). `R_TWO_SECTIONS` 두 경우에서 0 이다. (4) 가 2 이상인 렌더는 n 과 상관없이 red 다(AC-result-expectation-gap-003 이 펼칠 수 있는 구획을 하나로 정했다).
  - 그래서 (3) 이 0 일 때 n 은 `R_OPEN` 의 `ko` 여섯 경우와 `en` 열기 전·연 구매 네 경우, 출생 시각 없음 변형 두 경우에서 4 + 1 = 5, `en` 사지 않음 두 경우에서 3 + 1 = 4, `R_TWO_SECTIONS` 두 경우에서 4 + 0 = 4 다. 가장 많은 경우가 상한과 같은 5 라 여유가 0 이고, 그 경우에 접힘 밖 본문 덩어리가 하나라도 더 들면((3) 이 1 이상이거나 (1)·(2) 가 늘면) red 다. Q-result-expectation-gap-39 질문이 적은 6 은 (1) 4 + (3) 1 + (4) 1 이었고 궁합 버튼 아래 딸린 안내를 세지 않아 5 다.
  - 출생 시각 없음 변형의 (1)~(4) 는 같은 문맥의 `R_OPEN` `ko` 사지 않음 경우와 같다(`01.birth_time_notice` 는 `01.fortune_summary` 안이라 (3) 에 들지 않는다). (1)~(4) 와 n 은 `data-result-layout` 이 `split` 이든 `single` 이든 같은 값이다(두 단 배치가 덩어리를 더하거나 빼지 않는다는 것은 TC-result-expectation-gap-036 이 같은 경우로 따로 본다).

### 2.3 5절 「서비스 이름 줄」 줄

> - 서비스 이름 줄(UXDR-0048, ADR-0016 2절 「서비스 이름 줄」 「시험」): 머리 칸 맨 앞에 `p` 하나가 더해진다. 결과 페이지 머리나 `result_body` 앞 첫 요소·첫 글자를 단언하는 기존 시험(이 에픽·epic-20261104·fortune-calendar·seo-geo-aeo)이 이 줄 때문에 red 가 되면 이 에픽 task 가 그 단언의 뜻(그 요소가 있는가·순서)을 바꾸지 않고 서비스 이름 줄을 건너뛰어 보게만 고친다. 고칠 목록은 TASK-0a 가 ADR-0016 N절에 적는다. 이 에픽 TC 가운데 그런 단언은 없다(TC-result-expectation-gap-001·006·007·036 은 `01.result_body` 안을 보고 TC-result-expectation-gap-036 의 `data-result-part` 단언은 요소 수·차례만 본다). TC-result-expectation-gap-035 의 (3) 은 조건 (ㄷ) 으로 이 줄을 세지 않는다. ADR-0016 이 적은 비인수 단위 시험 셋은 TC 가 아니고 TC-ID 를 달지 않는다.

### 2.4 N절 25 가운데 이 task 에 닿는 줄

> - 확인하지 못한 것: 이 트랙은 Source 를 읽지 않는다. ADR-0029 의 머리(`ResultHeader`)가 `h1` 앞에 `p` 를 두는지 모른다. 두면 서비스 이름 줄이 없는 지금 코드에서 그 `p` 가 조건 (ㄷ) 에 들어 빠지고, 줄이 든 뒤에는 그 `p` 가 다시 세어진다. 시험은 뺀 요소의 글을 출력하므로 S4b 리뷰가 그 줄을 보고 TASK-0a 의 머리 칸 요소 목록(ADR-0016 N절 확인 항목 (1))과 견준다. 어긋나면 조건을 넓히지 않고 이 계획을 S3 에서 고친다.

## 3. S4a 가 Source 에서 본 것 (epic root 작업 트리, HEAD `6482d2b1`)

| 확인 항목 | 본 것 |
|---|---|
| ADR-0016 N절 확인 (1): 머리 칸 요소 | `apps/web/app/[locale]/result/[id]/page.tsx` 는 `main` 맨 앞에 `ResultHeader` 하나를 둔다. `ResultHeader`(`apps/web/components/result-layout/ResultHeader.tsx`)는 `header.mb-7 > h1[data-ux-key=ux.epic_20261104.03.result_title]` 뿐이고 `h1` 앞에도 뒤에도 `p` 가 없다. 공유 조작(`ShareBar`)은 머리가 아니라 페이지 끝 `NextActions` 안이다. 결과 페이지에 서비스 이름을 보이는 요소는 없다. 그래서 2.4 의 걱정(머리의 다른 `p` 가 (ㄷ) 에 드는 일)은 지금 코드에 없다 |
| `data-result-part` 틀 | epic root 의 `page.tsx` 는 아직 `ResultPageFrame` 을 쓰지 않는다(`main.max-w-2xl` 한 열). 틀은 TASK-25 가 PR #826 가지에서 짓고 있다. TASK-25 가 머지되면 `ResultHeader` 가 `data-result-part="header"` 안에 들어간다 |
| `page-chunks.test.ts`(TC-035 시험 파일) | epic root 판은 TASK-27 앞 판이다(`딸린 안내` 조건이 없다). TASK-27(done)이 TASK-25 가지에서 2026-11-25 판 글로 고쳤고 그 고침은 TASK-25 가 epic root 에 머지될 때 함께 들어온다 |
