# TASK-27·25 설계 사본 — TC-result-expectation-gap-035 의 Q-result-expectation-gap-39 뒤 판

2026-11-25 Q-result-expectation-gap-40 뒤 판(PRD 재승인)에서 TC-035 글이 다시 바뀌었다. 지금 따르는 원문은 아래 6절이고 3절·4절·5절의 TC-035 줄은 앞 판 기록이다. `offer-area.test.ts`(TC-global-launch-023)에 닿는 5절 마지막 줄은 그대로 선다.

이 파일은 2026-11-25 S4a 재진입에서 둔 사본이다. TASK-27(QA 시험 수정, TASK-25 PR 가지 위)과 TASK-25(엔지니어, `tested-by` TC-035)가 따른다. 워커는 Product 를 읽지 못하므로 여기 옮겼다. TC-result-expectation-gap-035 에 한해 이 파일이 `context/TASK-23.md` 4절·`context/TASK-22.md` 2절·`context/TASK-0b.md` 2절 사본을 이긴다. TC-result-expectation-gap-036 과 폭 배치 줄은 `context/TASK-23.md` 그대로다(새 판 테스트 계획에서 글이 같다).

## 1. 입력 sha256 (입력 매니페스트 created 2026-11-25T11:45:29+0900)

| Product 경로 | git blob | sha256 |
|---|---|---|
| epics/result-expectation-gap/test-plan.md | 3b8c5df2663fa70bfd1003158f09018cbe278379 | 331e7751859fd1bada46c4eb1b25b638d18c0f6682a9c26656ac456aa823ed2c |
| epics/result-expectation-gap/questions.md | 967971422254a1419707d6991565c5e8decceeb1 | 96e2dba3b35414e3667724b673e74c6c906240012631201f8ba34161fe7ddc1b |
| epics/result-expectation-gap/elicitation-log.md | eb4953cc6256a571796af3847917e71b5b4db1db | 4e81b20e5efc3e97edbece264d4fc50b884e1016fed5c65d9ec9258bc070f44c |
| decisions/adr/0016-result-page-assembly.md | 4ad1000ec765255dff41e79a4b7a64abc7e891de | 244a56d03a889df5f265f100abe3ee59f055021269241a6a0e6e50a3f29e67c1 |

앞 판(`context/TASK-23.md` 1절)의 테스트 계획 blob 은 `ed3fc3b…` 다. ADR-0016·0020, UXDR-0043, PRD, 화면 명세는 같다. 바뀐 곳은 테스트 계획뿐이다: 1절 「main 을 받아들인 뒤의 epic root」 줄 신설, TC-003 의 관측 결과 끝과 「처음 펼침이 든 판」 줄, TC-035 (3)·(4)·대조·기준값, 5절 epic-20261104 줄, N절 22·23.

## 2. 질문과 답 원문

questions.md:

> Q-result-expectation-gap-39 [S3:qa] 처음 화면에서 접지 않고 보이는 덩어리 수 시험(TC-result-expectation-gap-035, 상한 5)이 지금 에픽 코드에서 6 으로 실패한다. main 을 합치며 들어온 다른 에픽의 것 둘이 더해졌기 때문이다: 처음부터 펼친 성격 설명 구획 1 과 페이지 끝 궁합 버튼 바로 아래 한 줄 안내(「링크를 보내면 상대는 생년월일만 넣으면 돼요 · 궁합 풀이 1,000원」) 1 이고 결과 본문 덩어리 4 와 합쳐 6 이다. 상한 5 는 그대로 두고 TC-035 의 세는 법을 어떻게 맞추나? (추천: 버튼 바로 아래에 붙은 한 줄 안내는 이미 세지 않는 조작 요소에 딸린 글로 보고 세지 않는다. 처음 펼친 성격 설명은 본문 덩어리로 계속 세어 6 이 5 가 된다 / 한 줄 안내도 본문 덩어리로 계속 센다. 이 답은 상한이나 화면을 바꿔야 해서 요구사항 문서 개정이 먼저다)

답(elicitation-log 40행): 사람 답이 아니라 선조치다(사람 답 없이 300초 경과). 고른 가정은 추천안이다. 테스트 계획 N절 22 가 그 가정과 「사람이 배포 뒤 확인할 것」 둘을 적었다.

## 3. 테스트 계획 원문 — TC-result-expectation-gap-035 전체

### TC-result-expectation-gap-035 처음 렌더에서 접힘 밖 덩어리가 모든 언어 판·구매 상태·브라우저 문맥에서 5개 이하다
verifies: NFR-result-expectation-gap-04, AC-result-expectation-gap-026; oracle: integration

- 측정 방법: 결과 `R_MAIN` 을 세 구매 상태(사지 않음·열기 전·연 구매) × 로캘 `ko`·`en` × 창작자 문맥·다른 브라우저 문맥 (가) 열두 경우마다 메모리 저장소를 새로 seed 해 렌더한다. 출생 시각 없음 안내가 덩어리 수를 바꾸지 않는지 보려고 `R_MAIN` 에 `birthTimeKnown: false` 를 준 변형(`withReading`)으로 사지 않음 × `ko` × 두 문맥 두 경우를 더한다(Q-result-expectation-gap-32 답). 경우마다 넷을 센다.
  - (1) `01.result_body` 의 직계 자식 가운데 `data-ux-key` 가 `RESULT_BODY_CHUNK_ELEMENTS` 에 드는 요소 수(빈 덩어리 요소가 없으므로 예외 없이 센다, ADR-0016 2절 접힘 밖 덩어리 세기).
  - (2) `01.result_body` 직계 자식 가운데 그 이름들과 `02.section_list` 밖의 요소 수.
  - (3) `01.result_body` 밖에 보이는 본문 덩어리 수. 페이지 본문(`main`) 안에서 `01.result_body` 의 조상도 자손도 아니고 숨은 조상이 없는 `p`·`li`·`blockquote`·`article` 가운데 글이 모두 `a`·`button`·`label` 안에 있지 않은 것을 모아, 그 요소가 든 덩어리 단위로 묶은 묶음 수다. 덩어리 단위는 폭 1024 이상 배치의 틀(ADR-0016 2절, UXDR-0043)이 `main` 안에 `data-result-part` 요소 셋(`header`·`body`·`page_end`)을 두므로 `data-result-part` 요소가 있는 영역에서는 `header`·`page_end` 요소 각각과 `body` 요소 안에서 `01.result_body` 의 형제인 직계 자식 각각이고, 그 요소 밖 영역은 `main` 직계 자식 각각이다(틀 요소 자체는 글이 없어 묶음으로 세지 않는다). 덩어리마다 1개로 센다는 NFR-result-expectation-gap-04 의 세는 법을 AC-result-expectation-gap-026 의 「그 밖에 접힘 밖에 보이는 본문 덩어리」 에 쓴다. 제목(`h1`·`h2`)과 조작만 있는 요소(머리줄의 공유 같은 조작, 페이지 끝 결과 지우기, ADR-0016 2절 「결과 본문 밖」)는 문단이 아니라 세지 않는다. 조작 요소 바로 아래에 붙은 한 줄 안내도 그 조작 요소에 딸린 글로 보고 세지 않는다(Q-result-expectation-gap-39 답대로 [log:40], 그 질문의 추천안). 빼는 조건은 둘을 모두 채우는 것이다. (ㄱ) 위에서 모은 요소 가운데 `p` 이고 자손에 `br`·`p`·`li` 가 없다(한 줄). (ㄴ) 그 `p` 의 바로 앞 요소 형제가 조작 요소다. 조작 요소는 `a`·`button` 이거나, `a`·`button` 을 하나 이상 담고 글이 모두 `a`·`button`·`label` 안에 있는 요소다. 같은 조작 요소 뒤에 `p` 가 둘 이어지면 둘째는 바로 앞 형제가 조작 요소가 아니라 빼지 않는다. 조작 요소 앞이나 떨어진 자리의 글, `li`·`blockquote`·`article` 은 빼지 않는다. 뺀 요소는 경우마다 `딸린 안내(세지 않음): <글>` 한 줄로 출력하고 경우마다 1개 이하여야 한다. 지금 epic root 에서 이 조건에 드는 것은 페이지 끝 궁합 버튼 아래 안내 하나다(Q-result-expectation-gap-39 질문). 둘 이상이면 새 요소가 든 것이라 조건을 넓히지 않고 red 로 둔다. 그 안내의 마크업이 (ㄱ)·(ㄴ) 에 들지 않아 빠지지 않으면 시험에서 조건을 넓히거나 `skip` 하지 않고 이 계획을 S3 에서 다시 고친다. 세는 일은 DOM 뿌리 하나를 받아 (3) 의 묶음 수와 뺀 요소 목록을 내는 테스트 파일 안 함수 하나로 한다(아래 대조가 같은 함수를 쓴다).
  - (4) 숨은 조상이 없는(처음 렌더에서 펼친) `02.section_body` 수. 펼친 구획 본문은 접힘 밖에 보이는 본문 덩어리라 하나씩 센다(Q-result-expectation-gap-39 답대로 [log:40]: 처음 펼친 성격 설명은 본문 덩어리로 계속 센다). 이 수는 세기만 하고 값을 따로 단언하지 않는다. AC-result-expectation-gap-003 대로면 0 이다. 0 이 아닌 렌더가 맞는지는 이 TC 가 아니라 TC-result-expectation-gap-003 이 판정한다(그 TC 는 red 다).
  - 덩어리 수 n 은 (1) + (2) + (3) + (4) 이고 `접힘 밖 덩어리: <n> (<경우>)` 한 줄로 출력한다. 접힌 구획의 제목(`02.section_toggle`)은 세지 않는다. 먼저 `RESULT_BODY_CHUNK_ELEMENTS` 가 `01.fortune_summary`·`01.paid_slot`·`01.type_block`·`03.reaction_list`·`TIMING_BLOCK` 다섯 이름인지 본다(ADR-0016 6절 주석, ADR-0027 2.3 이 `TIMING_BLOCK` 을 더했다). 대조로 연 구매 경우의 `01.paid_slot` 안 `li`·`p` 수가 1 이상인지 본다(덩어리 안 줄 수가 개수를 바꾸지 않는다는 세는 법이 실제 많은 줄에서 돈다는 확인). 딸린 안내 조건이 본문을 삼키지 않는지 보는 대조로 (3) 의 세는 함수를 시험이 만든 마크업 넷에 돌린다. `main` 안 `data-result-part="page_end"` 요소 하나에 (a) `button` 과 그 바로 뒤 `p` 하나 → 묶음 0·뺀 요소 1, (b) `p` 하나만 → 묶음 1·뺀 요소 0, (c) `button` 과 그 뒤 `p` 둘 → 묶음 1·뺀 요소 1(둘째 `p` 를 센다), (d) `button` 과 그 바로 뒤 `br` 이 든 `p` 하나 → 묶음 1·뺀 요소 0 이다.
- 기준값: 열네 경우 모두 덩어리 수 n ≤ 5 이다. (1) 은 `ko` 세 구매 상태와 `en` 열기 전·연 구매에서 창작자 문맥 4(요약·자리·유형·반응 묶음), 다른 브라우저 문맥 4(요약·자리·유형·`TIMING_BLOCK`)다(판매가 닫힌 `en` 에서도 산 결과는 자리가 있다, UXDR-0020. 다른 브라우저 문맥의 시기 특징 덩어리는 ADR-0027 2.3). `en` 사지 않음은 `01.paid_slot` 이 없어 두 문맥 모두 3 이고 `data-empty` 속성을 가진 요소가 0개다. 모든 경우 (2) = 0 이다. (4) 는 값을 따로 정하지 않고 n 에 넣는다. AC-result-expectation-gap-003 대로면 0 이고, 펼친 본문이 있으면 그 수만큼 n 이 는다(어느 구획이 펼쳐졌는지와 펼쳐도 되는지는 이 TC 가 보지 않고 TC-result-expectation-gap-003 이 본다). (3) 은 값을 따로 정하지 않고 n 에 넣는다(결과 본문 밖에 본문 문단을 두지 않는다는 ADR-0016 2절 「결과 본문 밖」 대로면 0 이지만, epic root 의 다른 에픽 요소가 밖에 덩어리를 두면 그것도 접힘 밖 덩어리로 세어 n ≤ 5 를 판정한다. 빼는 것은 측정 방법 (3) 의 딸린 안내 하나뿐이다). 처음 펼침이 든 epic root 에서 `ko` 사지 않음 창작자 문맥은 (1) 4 + (2) 0 + (3) 0 + (4) 1 로 n = 5 다. Q-result-expectation-gap-39 질문이 적은 6 에서 궁합 버튼 아래 안내 1 이 빠진 값이고 상한과 같아 여유가 0 이다. 그 판에서 접힘 밖에 본문 덩어리가 하나라도 더 들면 red 다. 이 n = 5 는 이 TC 의 셈일 뿐이고 그 판이 통과라는 뜻이 아니다. 같은 렌더에서 TC-result-expectation-gap-003 은 red 다(AC-result-expectation-gap-003). 출생 시각 없음 변형의 (1)~(4) 는 같은 문맥의 `ko` 사지 않음 경우와 같다(`01.birth_time_notice` 는 `01.fortune_summary` 안이라 (3) 에 들지 않는다). (4) 가 1 이상인 렌더는 TC-result-expectation-gap-003 이 red 다. 그래도 n ≤ 5 판정은 (4) 를 넣고 따로 한다. (1)~(4) 와 n 은 `data-result-layout` 이 `split` 이든 `single` 이든 같은 값이다(두 단 배치가 덩어리를 더하거나 빼지 않는다는 것은 TC-result-expectation-gap-036 이 같은 경우로 따로 본다).

## 4. 테스트 계획 N절 22·23 요지(TC-035 에 닿는 줄)

- 22: (3) 에 딸린 안내를 빼는 조건 (ㄱ)·(ㄴ) 을 구조로만 정했다(한 줄 `p`, 바로 앞 요소 형제가 조작 요소). 글자나 클래스 이름에 기대지 않는다. 뺀 요소는 출력하고 경우마다 1개 이하로 묶었다. 마크업 대조 넷을 더했다. 기준값 n ≤ 5 와 경우 수(열넷), (1)·(2) 기대값은 그대로다. 질문이 적은 6 은 (1) 4 + (3) 1 + (4) 1 이었고 이 판에서 (3) 이 0 이 되어 5 다.
- 23: (4) 는 「값을 단언하지 않고 세어 n 에 넣는다」 다(22 의 「0 이나 1, 1 이면 성격 설명 구획」 단언을 거뒀다). 어느 구획이 펼쳐져도 되는지는 TC-result-expectation-gap-003 이 본다. 두 TC 는 다른 AC 를 본다. 처음 펼침이 든 렌더에서 TC-035 는 green(n = 5), TC-003 은 red 인 것이 AC 대로의 결과다.

## 5. S4a 가 Source 에서 본 것 (작업 트리 `epic/result-expectation-gap`, 머지 #820 뒤, 2026-11-25)

- `integration_test/acceptance/result-expectation-gap/page-chunks.test.ts` 가 TC-035 하나를 담는다. `chunkUnitOf(element, main, body)` 가 (3) 의 덩어리 단위 두 갈래(틀 있음·없음)를 이미 고른다(TASK-24). 지금 판에 없는 것은 넷이다.
  - 딸린 안내를 빼는 조건 (ㄱ)·(ㄴ) 과 `딸린 안내(세지 않음): <글>` 출력, 경우마다 1개 이하 단언.
  - DOM 뿌리 하나를 받아 (3) 의 묶음 수와 뺀 요소 목록을 내는 테스트 파일 안 함수 하나. 지금은 `runCase` 안에 세는 줄이 흩어져 있다.
  - 마크업 대조 넷 (a)~(d).
  - (4) 의 값 단언 걷기. 지금 174행 `expect(openBodies, …).toBe(sectionCount >= 3 ? 1 : 0)` 과 그 위 「CR 대기」 주석은 새 판 글과 다르다. 세기만 하고 n 에 넣는다.
- 같은 파일의 그대로 둘 것: 열네 경우, `MAX_CHUNKS = 5`, (1) 기대값(`en` 사지 않음 3, 그 밖 4), (2) = 0, `[data-empty]` 0, 덩어리 Key 다섯 이름 확인, 연 구매 `paid_slot` 안 `li`·`p` 수 대조, 출생 시각 없음 변형이 같은 문맥 일반 경우와 같다는 단언, `it` 이름과 `it` 하나.
- 페이지 끝 궁합 버튼 아래 안내의 실제 마크업이 (ㄱ)·(ㄴ) 에 드는지는 이 세션이 렌더해 보지 못했다. TASK-27 워커가 TASK-25 가지 위 렌더로 본다. 들지 않으면 조건을 넓히지 않고 멈춘다(위 3절 (3) 끝).
- `integration_test/acceptance/global-launch/offer-area.test.ts` 의 TC-global-launch-023 은 `it` 둘(무료 결과 구획·무료 궁합 구획이 DE·GB·JE·US 에서 글자 그대로 같다)이다. TASK-25 구현 위에서 유료 안내 자리가 없는 나라의 결과가 `single` 이 되어 `data-result-layout` 값과 `result_body`·`paid_slot` 의 격자 클래스가 나라마다 달라진다. 이것은 `context/TASK-23.md` 2절 「기존 인수 시험 맞추기」 폭 줄이 받아들인 마크업 바깥 변화다. 그 TC 가 보는 뜻(무료 결과 글이 나라와 상관없이 같다)은 그대로 두고, 견주기 전에 그 속성과 `split` 에서만 더해지는 클래스 토큰만 뗀다. 다른 속성·글·요소는 떼지 않는다.

## 6. 2026-11-25 Q-result-expectation-gap-40 뒤 판 — TC-result-expectation-gap-035 전체 원문(이 절이 3절·4절·5절을 이긴다)

입력 매니페스트 created 2026-11-25T13:35:52+0900. PRD 가 Q-result-expectation-gap-40 답(선조치)으로 재승인되어 처음 펼침이 AC 가 됐고 테스트 계획이 TC-035 를 다시 썼다. 3절은 앞 판(Q-39 뒤)이고 이제 따르지 않는다.

| Product 경로 | git blob | sha256 |
|---|---|---|
| epics/result-expectation-gap/test-plan.md | 4afad8a1316573adc84cdbfc415f5fb1e8bd5b7d | c71fb9e05beb24ab17a5f61a966d154996804a83d196b44b1d45c2efad08bfef |
| epics/result-expectation-gap/prd.md | 96510b0cce6b56bdc3b41186760cc6ef738905d3 | 5f827bb83616a89c6d284568cec66bcb30212625e3df7c39c2d7490ce0173548 |
| decisions/adr/0016-result-page-assembly.md | 0eb2a33e2006ceb68f4d030b106bdd4fa6995921 | 9a8da3b2c7cb7164a9ee9d93dc05fa7dbb14446c8edf64a4ef005af73593d930 |

### 6.1 TC 원문

### TC-result-expectation-gap-035 처음 렌더에서 접힘 밖 덩어리가 모든 언어 판·구매 상태·브라우저 문맥에서 5개 이하다
verifies: NFR-result-expectation-gap-04, AC-result-expectation-gap-026; oracle: integration; baseline: green

- 측정 방법: 결과 `R_OPEN`(1절 「처음 펼침 픽스처」, 성격 설명이 처음부터 펼쳐지는 결과)을 세 구매 상태(사지 않음·열기 전·연 구매) × 로캘 `ko`·`en` × 창작자 문맥·다른 브라우저 문맥 (가) 열두 경우마다 메모리 저장소를 새로 seed 해 렌더한다. 출생 시각 없음 안내가 덩어리 수를 바꾸지 않는지 보려고 `R_OPEN` 에 `birthTimeKnown: false` 를 준 변형(`withReading`)으로 사지 않음 × `ko` × 두 문맥 두 경우를 더한다(Q-result-expectation-gap-32 답). 모두 접힌 채 여는 갈래도 세려고 `R_TWO_SECTIONS` 로 사지 않음 × `ko` × 두 문맥 두 경우를 더한다. 모두 열여섯 경우다. 경우마다 넷을 센다.
  - (1) `01.result_body` 의 직계 자식 가운데 `data-ux-key` 가 `RESULT_BODY_CHUNK_ELEMENTS` 에 드는 요소 수(빈 덩어리 요소가 없으므로 예외 없이 센다, ADR-0016 2절 접힘 밖 덩어리 세기).
  - (2) `01.result_body` 직계 자식 가운데 그 이름들과 `02.section_list` 밖의 요소 수.
  - (3) `01.result_body` 밖에 보이는 본문 덩어리 수. 페이지 본문(`main`) 안에서 `01.result_body` 의 조상도 자손도 아니고 숨은 조상이 없는 `p`·`li`·`blockquote`·`article` 가운데 글이 모두 `a`·`button`·`label` 안에 있지 않은 것을 모아, 그 요소가 든 덩어리 단위로 묶은 묶음 수다. 덩어리 단위는 폭 1024 이상 배치의 틀(ADR-0016 2절, UXDR-0043)이 `main` 안에 `data-result-part` 요소 셋(`header`·`body`·`page_end`)을 두므로 `data-result-part` 요소가 있는 영역에서는 `header`·`page_end` 요소 각각과 `body` 요소 안에서 `01.result_body` 의 형제인 직계 자식 각각이고, 그 요소 밖 영역은 `main` 직계 자식 각각이다(틀 요소 자체는 글이 없어 묶음으로 세지 않는다). 덩어리마다 1개로 센다는 NFR-result-expectation-gap-04 의 세는 법을 AC-result-expectation-gap-026 의 「그 밖에 접힘 밖에 보이는 본문 덩어리」 에 쓴다. 제목(`h1`·`h2`)과 조작만 있는 요소(머리줄의 공유 같은 조작, 페이지 끝 결과 지우기, ADR-0016 2절 「결과 본문 밖」)는 문단이 아니라 세지 않는다. 조작 요소 바로 아래에 붙은 한 줄 안내도 그 조작 요소에 딸린 글로 보고 세지 않는다(Q-result-expectation-gap-39 답대로 [log:40], 그 질문의 추천안). 빼는 조건은 둘을 모두 채우는 것이다. (ㄱ) 위에서 모은 요소 가운데 `p` 이고 자손에 `br`·`p`·`li` 가 없다(한 줄). (ㄴ) 그 `p` 의 바로 앞 요소 형제가 조작 요소다. 조작 요소는 `a`·`button` 이거나, `a`·`button` 을 하나 이상 담고 글이 모두 `a`·`button`·`label` 안에 있는 요소다. 같은 조작 요소 뒤에 `p` 가 둘 이어지면 둘째는 바로 앞 형제가 조작 요소가 아니라 빼지 않는다. 조작 요소 앞이나 떨어진 자리의 글, `li`·`blockquote`·`article` 은 빼지 않는다. 뺀 요소는 경우마다 `딸린 안내(세지 않음): <글>` 한 줄로 출력하고 경우마다 1개 이하여야 한다. 지금 epic root 에서 이 조건에 드는 것은 페이지 끝 궁합 버튼 아래 안내 하나다(Q-result-expectation-gap-39 질문). 둘 이상이면 새 요소가 든 것이라 조건을 넓히지 않고 red 로 둔다. 그 안내의 마크업이 (ㄱ)·(ㄴ) 에 들지 않아 빠지지 않으면 시험에서 조건을 넓히거나 `skip` 하지 않고 이 계획을 S3 에서 다시 고친다. 세는 일은 DOM 뿌리 하나를 받아 (3) 의 묶음 수와 뺀 요소 목록을 내는 테스트 파일 안 함수 하나로 한다(아래 대조가 같은 함수를 쓴다).
  - (4) 자신과 조상에 `hidden` 이 없는(처음 렌더에서 펼친) `02.section_body` 수. 펼친 구획 본문은 접힘 밖에 보이는 본문 덩어리라 문장 수와 상관없이 구획마다 하나로 센다(AC-result-expectation-gap-026 의 「처음부터 펼친 성격 설명 구획의 본문」, Q-result-expectation-gap-39 답대로 [log:40], ADR-0016 2절 「접힘 밖 덩어리 세기」 (나)). TC-result-expectation-gap-003 의 펼친 구획 수 o 와 같은 세는 법이다. 값은 아래 기준값이 경우마다 정한다. 접힌 구획의 제목과 묶음 소제목은 세지 않는다.
  - 덩어리 수 n 은 (1) + (2) + (3) + (4) 이고 `접힘 밖 덩어리: <n> (<경우>)` 한 줄로 출력한다. 접힌 구획의 제목(`02.section_toggle`)은 세지 않는다. 먼저 `RESULT_BODY_CHUNK_ELEMENTS` 가 `01.fortune_summary`·`01.paid_slot`·`01.type_block`·`03.reaction_list`·`TIMING_BLOCK` 다섯 이름인지 본다(ADR-0016 6절 주석, ADR-0027 2.3 이 `TIMING_BLOCK` 을 더했다). 대조로 연 구매 경우의 `01.paid_slot` 안 `li`·`p` 수가 1 이상인지 본다(덩어리 안 줄 수가 개수를 바꾸지 않는다는 세는 법이 실제 많은 줄에서 돈다는 확인). 딸린 안내 조건이 본문을 삼키지 않는지 보는 대조로 (3) 의 세는 함수를 시험이 만든 마크업 넷에 돌린다. `main` 안 `data-result-part="page_end"` 요소 하나에 (a) `button` 과 그 바로 뒤 `p` 하나 → 묶음 0·뺀 요소 1, (b) `p` 하나만 → 묶음 1·뺀 요소 0, (c) `button` 과 그 뒤 `p` 둘 → 묶음 1·뺀 요소 1(둘째 `p` 를 센다), (d) `button` 과 그 바로 뒤 `br` 이 든 `p` 하나 → 묶음 1·뺀 요소 0 이다.
- 기준값: 열여섯 경우 모두 덩어리 수 n ≤ 5 이다. 넷의 값은 아래와 같다.
  - (1) 은 `ko` 세 구매 상태와 `en` 열기 전·연 구매에서 창작자 문맥 4(요약·자리·유형·반응 묶음), 다른 브라우저 문맥 4(요약·자리·유형·`TIMING_BLOCK`)다(판매가 닫힌 `en` 에서도 산 결과는 자리가 있다, UXDR-0020. 다른 브라우저 문맥의 시기 특징 덩어리는 ADR-0027 2.3). `en` 사지 않음은 `01.paid_slot` 이 없어 두 문맥 모두 3 이고 `data-empty` 속성을 가진 요소가 0개다. `R_TWO_SECTIONS` 와 출생 시각 없음 변형의 (1) 은 같은 문맥의 `ko` 사지 않음 경우와 같다.
  - (2) 는 모든 경우 0 이다.
  - (3) 은 값을 따로 정하지 않고 n 에 넣는다. 결과 본문 밖에 본문 문단을 두지 않는다는 ADR-0016 2절 「결과 본문 밖」 대로면 0 이다. epic root 의 다른 에픽 요소가 밖에 본문 덩어리를 두면 그것도 접힘 밖 덩어리로 세어 n ≤ 5 를 판정한다. 빼는 것은 측정 방법 (3) 의 딸린 안내 하나뿐이다.
  - (4) 는 `R_OPEN` 의 열두 경우와 출생 시각 없음 변형 두 경우에서 1 이고 그 `02.section_body` 를 가리키는 `02.section_toggle` 의 텍스트가 그 로캘 `personalityTitle` 이다(펼친 것은 성격 설명 한 구획). `R_TWO_SECTIONS` 두 경우에서 0 이다. (4) 가 2 이상인 렌더는 n 과 상관없이 red 다(AC-result-expectation-gap-003 이 펼칠 수 있는 구획을 하나로 정했다).
  - 그래서 (3) 이 0 일 때 n 은 `R_OPEN` 의 `ko` 여섯 경우와 `en` 열기 전·연 구매 네 경우, 출생 시각 없음 변형 두 경우에서 4 + 1 = 5, `en` 사지 않음 두 경우에서 3 + 1 = 4, `R_TWO_SECTIONS` 두 경우에서 4 + 0 = 4 다. 가장 많은 경우가 상한과 같은 5 라 여유가 0 이고, 그 경우에 접힘 밖 본문 덩어리가 하나라도 더 들면((3) 이 1 이상이거나 (1)·(2) 가 늘면) red 다. Q-result-expectation-gap-39 질문이 적은 6 은 (1) 4 + (3) 1 + (4) 1 이었고 궁합 버튼 아래 딸린 안내를 세지 않아 5 다.
  - 출생 시각 없음 변형의 (1)~(4) 는 같은 문맥의 `R_OPEN` `ko` 사지 않음 경우와 같다(`01.birth_time_notice` 는 `01.fortune_summary` 안이라 (3) 에 들지 않는다). (1)~(4) 와 n 은 `data-result-layout` 이 `split` 이든 `single` 이든 같은 값이다(두 단 배치가 덩어리를 더하거나 빼지 않는다는 것은 TC-result-expectation-gap-036 이 같은 경우로 따로 본다).

### 6.2 픽스처 원문(테스트 계획 1절 「처음 펼침 픽스처」 가운데 이 TC 가 쓰는 것)

> - 처음 펼침 픽스처(ADR-0016 2절 「기존 인수 시험 맞추기」 의 「처음 펼침 시험」): `R_OPEN` 은 `READINGS` 를 `R_MAIN` 부터 목록 순서로 훑어 아래 셋을 모두 채우는 첫 결과다. (ㄱ) `pickReactionItems(personality.features)` 가 3개 이상이다. (ㄴ) 창작자 문맥에서도 성격 설명 구획이 남는다(특징 문장 수가 반응 항목 수 n 보다 많거나 `personality.others` 가 1개 이상). (ㄷ) 성격 설명을 뺀 구획(`sections` 가운데 문장이 1개 이상인 문장 구획과 `custom` 구획)이 3개 이상이다. `R_MAIN` 이 셋을 채우면 `R_OPEN` 은 `R_MAIN` 이다. 채우는 결과가 `READINGS` 에 하나도 없으면 시험에서 조건을 풀지 않고 red 로 두고 이 계획을 S3 에서 고친다. 변형 넷은 `withReading` 으로 `R_OPEN` 에서 만든다.
>   - `R_TWO_SECTIONS`: `sections` 를 문장이 1개 이상인 문장 구획 앞 하나만 남긴다(구획 목록 2개).

### 6.3 앞 판(3절·5절)과 달라진 것

- 픽스처가 `R_MAIN` 에서 `R_OPEN` 으로 바뀌고 모두 접힘 갈래 두 경우(`R_TWO_SECTIONS`, 사지 않음 × `ko` × 두 문맥)가 더해져 열넷이 열여섯이 됐다. 출생 시각 없음 변형도 `R_OPEN` 바탕이다.
- (4) 를 「세기만 한다」 에서 경우마다 정한 값으로 단언한다. `R_OPEN` 열두 경우와 출생 시각 없음 두 경우는 1 이고 그 구획 제목이 그 로캘 `personalityTitle`, `R_TWO_SECTIONS` 두 경우는 0, 2 이상이면 n 과 상관없이 red 다. 지금 174행의 `sectionCount >= 3 ? 1 : 0`(렌더를 보고 갈래를 고르는 줄)과 그 위 「CR 대기」 주석은 걷고 픽스처로 정한 값을 쓴다.
- (1)·(2)·(3), 딸린 안내를 빼는 조건 (ㄱ)·(ㄴ), 마크업 대조 넷 (a)~(d), 상한 n ≤ 5, `it` 이름과 수는 앞 판 그대로다. 링크 줄에 `baseline: green` 이 붙었다.
- `R_OPEN`·`R_TWO_SECTIONS` 는 `page-chunks.test.ts` 파일 안 도우미로 둔다. `page-order.test.ts` 의 같은 픽스처는 TASK-29 가 epic root 에서 따로 둔다(가지가 달라 한 지원 모듈을 함께 쓰지 못한다). 두 파일이 같은 (ㄱ)·(ㄴ)·(ㄷ) 로 같은 결과를 고른다.

## N. Notes

- TASK-27 은 하네스가 만든 시험 수정 task 다. 2026-11-25 `needs_human` 으로 멈춘 까닭(계획 원문대로 세어도 6)은 테스트 계획 새 판이 풀었다. 그래서 새 task 를 두지 않고 같은 task·같은 가지로 잇는다.
- TC-003 의 처음 접힘 단언은 이 파일 범위가 아니다. `context/TASK-28.md` 와 TASK-28 이 맡는다.
