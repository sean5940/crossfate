# TASK-3 설계 사본 (TC-006 원문)

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-3 이 쓰는 TC 원문과 ADR 절의 사본이다. 인용 줄(`> `)은 원문 그대로다. 공통 규칙(Key·픽스처·구매 상태·브라우저 문맥·언어 문맥)은 `context/TASK-0d.md` 1절이다.

| 원본(Product) | git_blob |
|---|---|
| epics/result-expectation-gap-2/test-plan.md | f7835ab8a9b1066cc02d4b5cfec8a8048b5a58bc |
| decisions/adr/0054-fortune-first-order-two-column.md | 04a2780e260273dab3d6034d27c7a2a20f1ee946 |

2026-11-29 S4a 재계획 반복 2 에서 TASK-3 을 `dropped` 로 두고 TC-006 작성을 TASK-4(TASK-2 PR 가지 위 QA 시험 수정)로 옮겼다. 이 파일은 이제 TASK-4 가 읽는다. 아래 「TASK-3」 은 TC-006 을 쓰는 task 로 읽는다. 2절의 「TASK-2 머지 뒤」 는 「TASK-2 의 순서 변경이 든 가지 위」 로 읽는다.

2026-11-29 S4a 재계획이 위 두 해시를 새 판으로 바꿨다. TC-006 원문과 ADR-0054 2.4 는 옛 판(테스트 계획 022665c, ADR 8bb53b1)과 글자가 같다. 새로 맡은 기존 시험 고치기 규칙은 `context/TASK-4.md` 3·4절이다.

## 1. TC-006 원문

> ### TC-result-expectation-gap-2-006 사지 않음·산 뒤 열기 전·연 뒤 결과를 언어 판과 문맥마다 처음 렌더하면 접힘 밖에 보이는 본문 덩어리가 5개 이하다
> verifies: AC-result-expectation-gap-2-006; oracle: integration; baseline: green
>
> - 전제: P1 결과의 세 구매 상태(`ko` 는 판매가 켜진 판, `en` 은 지금 판 그대로) × 언어 판 `ko`·`en` × 문맥 둘 = 렌더 열둘. 덩어리 셈은 ADR-0054 6절 `countFoldedOutChunks(root)` 하나로 한다(결과 본문 안만 센다, ADR-0054 2.4). 머리 단언(거짓 통과 방지, 손으로 만든 HTML 조각):
>   - 직계 자식 여섯(`section_list` 제외)인 `result_body` 조각에 6을 낸다.
>   - `section_list` 안 `hidden` 이 없는 `section_body` 하나와 `hidden` 이 있는 둘을 담은 조각에서 열린 하나만 센다.
>   - `result_body` 밖에 서비스 이름 줄·`h1`·버튼 아래 한 줄 안내를 둔 조각에서 그것들을 세지 않는다. 접힌 구획 제목(`section_toggle`)과 묶음 소제목도 세지 않는다.
>   - `result_body` 가 없거나 둘인 조각에서 throw 한다.
> - 동작: 렌더마다 jsdom 으로 읽어 `countFoldedOutChunks(document)` 를 부른다.
> - 관측 결과:
>   - 렌더마다 낸 목록 길이가 5 이하다.
>   - 목록 첫 항목의 `key` 가 `fortune_summary` 다(셈이 결과 본문을 봤다).
>   - 실패 메시지에 렌더별 목록(`key`·`kind`)을 싣는다. 6 이상인 렌더가 나오면 화면을 줄이지 않는다(ADR-0054 2.4 상류 확인 요청 「결과 본문 안 덩어리가 여섯」).

## 2. 이 TC 를 TASK-2 뒤 QA task 가 쓰는 까닭 (S4a)

- 테스트 계획은 TC-006 에 `baseline: green` 을 달았다. 그런데 관측 결과 둘째 줄 「목록 첫 항목의 `key` 가 `fortune_summary`」 는 결과 본문 직계 자식 순서에 기댄다. TASK-2 가 순서를 바꾸기 전(`RESULT_BODY_CHILD_ORDER` 첫째가 `type_block`)에는 첫 항목이 `type_block` 이라 이 줄이 실패한다.
- 진입 웨이브에서 쓰면 `baseline: green` TC 가 red 로 서서 작성 task 검증이 멈춘다. 그래서 이 TC 는 TASK-2 가 epic root 에 머지된 뒤 이 QA task 가 쓴다. 그때는 순서가 바뀌어 작성 직후 green 이다. TC 글과 단언은 그대로 옮긴다.
- 테스트 계획 글의 어긋남은 INDEX N절 「상류 결함」 에 적었다.

## 3. ADR-0054 2.4 접힘 밖 덩어리 셈 (원문)

> - 세는 범위는 `result_body` 안이다. (가) 직계 자식 가운데 `section_list` 를 뺀 것(`RESULT_BODY_CHUNK_ELEMENTS`, ADR-0016·0027 그대로) + (나) `section_list` 안에서 `hidden` 이 없는 `section_body`. 서비스 이름 줄·`h1`·접힌 구획 제목·묶음 소제목·다음 행동 덩어리·버튼 바로 아래 한 줄 안내·지우기는 결과 본문 밖이거나 제목이라 세지 않는다.
> - 이 셈은 시험 도우미 `countFoldedOutChunks(root)`(6절) 하나가 한다. 그 도우미가 낸 목록을 AC-006 TC 가 렌더마다 5 이하인지 본다. 운영 코드에는 셈 함수를 두지 않는다(ADR-0016 그대로).
> - 가장 많은 경우(유료 안내 자리 있음, 성격 설명 펼침)가 다섯이라 여유가 0 이다. 결과 본문 안에 새 덩어리를 더하는 변경은 이 ADR 과 PRD 를 먼저 고친다.

## 4. 파일 자리 (테스트 계획 4절)

- `test/acceptance/result-expectation-gap-2/folded-out-chunks.test.ts`(`// @vitest-environment node`). 테스트 이름 앞머리에 `TC-result-expectation-gap-2-006` 을 둔다.
- 셈은 `apps/web/test-support/folded-out-chunks.ts` 의 `countFoldedOutChunks` 를 import 해 쓴다(TASK-0a 가 실제로 두었다). 렌더 도움은 TASK-0d 가 둔 `test/acceptance/result-expectation-gap-2/support/` 를 읽기만 하고 고치지 않는다. 필요한 도움이 없으면 이 파일 안에 둔다.
