# TASK-28 설계 사본 — TC-result-expectation-gap-003 의 2026-11-25 판(처음 접힘은 AC 글대로 판정한다)

이 파일은 2026-11-25 S4a 재진입에서 둔 사본이다. TASK-28(QA, `authors` TC-003)이 따른다. 워커는 Product 를 읽지 못하므로 여기 옮겼다. TC-result-expectation-gap-003 에 한해 이 파일이 `context/TASK-22.md`·`context/TASK-0b.md` 의 사본을 이긴다.

## 1. 입력 sha256 (입력 매니페스트 created 2026-11-25T11:45:29+0900)

| Product 경로 | git blob | sha256 |
|---|---|---|
| epics/result-expectation-gap/test-plan.md | 3b8c5df2663fa70bfd1003158f09018cbe278379 | 331e7751859fd1bada46c4eb1b25b638d18c0f6682a9c26656ac456aa823ed2c |
| epics/result-expectation-gap/prd.md | b22ff1b16271617b06ee420cae6ea5add86d2fef | ad35f32d28d541ae52543e06699eaae730399b98e2791482bb660012cbb19e16 |
| decisions/adr/0016-result-page-assembly.md | 4ad1000ec765255dff41e79a4b7a64abc7e891de | 244a56d03a889df5f265f100abe3ee59f055021269241a6a0e6e50a3f29e67c1 |

## 2. 테스트 계획 원문 — TC-result-expectation-gap-003 전체

### TC-result-expectation-gap-003 처음 렌더에서 나머지 구획은 제목만 보이고 본문은 숨어 있다
verifies: AC-result-expectation-gap-003, AC-result-expectation-gap-023; oracle: integration

- 전제: `R_MAIN`, 사지 않음. 로캘 `ko`·`en`, 창작자 문맥과 다른 브라우저 문맥 (가).
- 동작: 결과 페이지를 렌더한다. 그 결과 읽기에서 아래 「기대 구획 목록」 규칙으로 기대 제목 목록(성격 설명 제목 + 나머지 구획 제목)을 만든다.
- 관측 결과: `02.section_toggle` 텍스트 목록이 기대 제목 목록과 같은 원소를 같은 개수로 담고 첫째가 그 로캘 `personalityTitle` 이다(둘째부터의 차례는 AC 가 정하지 않아 원소로 견준다). 모든 `02.section_toggle` 이 `button` 이고 `aria-expanded="false"` 이며 `aria-controls` 가 가리키는 id 의 요소가 `02.section_body` 다. 모든 `02.section_body` 에 `hidden` 이 있고 모든 `02.section_sentence` 가 숨은 `02.section_body` 안에 있다. 읽기의 문장 구획마다 그 문장 글이 그 구획 `section_body` 안에 모두 있다(본문은 처음 HTML 에 담긴다). 성격 설명 본문은 창작자 문맥이면 특징 문장 앞 n 개(반응 항목 수)를 뺀 나머지와 `others` 이고, 다른 브라우저 문맥이면 특징 문장 전부와 `others` 이며 둘 다 원래 순서다. `01.fortune_summary`·`01.paid_slot`·`01.type_block`·`03.reaction_list` 와 그 조상에는 `hidden` 이 없다. `en` 렌더도 같다(AC-result-expectation-gap-023 의 접힘). 성격 설명 `02.section_body` 도 처음 렌더에서 숨어 있다. 성격 설명은 AC-result-expectation-gap-003 의 「나머지 구획」 이다(PRD N절 「성격 설명 가운데 반응 항목이 아닌 나머지 글은 접힌다(REQ-003)」, ADR-0016 2절 「접힘 구현」 의 처음은 모두 접힘). 판을 가르는 조건은 없다. 네 경우(로캘 둘 × 문맥 둘) 모두 `hidden` 이 없는 `02.section_body` 수가 0 이고 `aria-expanded="true"` 인 `02.section_toggle` 수가 0 이다.
- 처음 펼침이 든 판(1절 「main 을 받아들인 뒤의 epic root」): epic root 가 받아들인 main 에 다른 에픽의 처음 펼침(ADR-0029 2.2, 구획이 3개 이상이면 성격 설명 하나)이 들어 있으면 그 렌더는 위 단언과 맞서고 이 TC 는 red 다. AC-result-expectation-gap-003 을 어긴 렌더이기 때문이다. 이 TC 는 성격 설명 한 구획을 「모두 숨음」 단언에서 빼지 않고, 그 구획의 `aria-expanded="true"` 를 받지 않으며, `skip`·`todo` 나 판을 가르는 분기로 green 을 만들지 않는다. 처음 펼침을 받으려면 AC-result-expectation-gap-003 의 CR 이 먼저 승인돼야 하고 그 뒤 이 TC 를 새 AC 글에 맞춰 S3 에서 다시 쓴다(N절 23 상류 확인 요청). epic-20261104 가 ADR-0029 2.9 로 이 줄을 고치는 것도 그 CR 승인 뒤다(5절). TC-result-expectation-gap-035 의 (4) 가 펼친 본문을 덩어리로 세는 것은 NFR-result-expectation-gap-04 의 셈이고 이 TC 의 판정을 바꾸지 않는다.
- 빈 구획(Q-result-expectation-gap-31 답대로 [log:32]): `withReading` 으로 `R_MAIN` 의 문장 구획 하나(`R_EMPTY_SECTION`, 그 id 와 제목을 적어 둔다)의 `sentences` 를 빈 목록으로 바꾼 변형을 렌더한다. 그 제목의 `02.section_toggle` 이 0개이고 빈 `02.section_body`(`02.section_sentence` 도 다른 자식도 없는 것)가 0개다. 나머지 `02.section_toggle` 텍스트는 원래 읽기의 렌더에서 그 구획 제목 하나만 뺀 것과 같은 원소·개수다. `kind: 'custom'` 구획은 빠지지 않는다. `READINGS` 전부의 렌더에서도 `02.section_sentence` 가 0개인 문장 구획 본문이 없다.
- 기대 구획 목록(Q-result-expectation-gap-35 답대로 [log:36], ADR-0016 2절 「기존 인수 시험 맞추기」): 위 단언의 기대 제목 목록은 그 픽스처 결과 읽기에서 문장이 1개 이상인 문장 구획과 `custom` 구획으로 만든다. 모든 결과에 같은 고정 목록을 적지 않는다. 그래서 성별을 넣지 않은 입력처럼 대운 구획이 만들어지지 않는 결과에 그 구획을 요구하지 않는다. `READINGS` 에 성별 없는 입력이 있으면 그 결과의 `02.section_toggle` 텍스트에 대운 구획 제목이 0건이고 렌더가 오류 없이 끝나는지 본다. 없으면 `withReading` 으로 `R_MAIN` 의 대운 구획 `sentences` 를 빈 목록으로 바꾼 변형이 이 경우를 대신한다(위 빈 구획 단언과 같은 규칙이다).

## 3. 테스트 계획 1절 원문 — 「main 을 받아들인 뒤의 epic root」

> main 을 받아들인 뒤의 epic root(Q-result-expectation-gap-39, 2026-11-25): 그 질문의 전제대로 epic root 가 main 을 합치며 다른 에픽의 것 둘이 결과 화면에 들었다. 하나는 처음부터 펼친 성격 설명 구획(ADR-0029 2.2 의 처음 펼침. ADR-0016 1절 제약이 적은 「구획이 3개 이상이면 성격 설명 하나를 처음부터 펼친 채로」)이고, 하나는 페이지 끝 궁합 버튼 바로 아래 한 줄 안내다. 이 에픽은 둘을 되돌리지 않는다(ADR-0016 2절 「ADR-0029 와의 관계」: 그 판의 순서·처음 펼침·자리 안 모양을 되돌리지 않는다). 그래서 위 「기준 코드」 의 「main 에도 epic root 에도 없고」 는 이 병합 전의 사실이다. 코드를 되돌리지 않는다는 것과 시험이 무엇으로 판정하는가는 다른 일이다. 이 계획의 TC 는 승인된 AC 글로 판정한다. AC 가 글자로 정한 것(AC-result-expectation-gap-001 의 순서, AC-result-expectation-gap-003 의 처음 접힘)과 맞서는 렌더에서는 그 TC 가 red 이고, 이 계획은 그 판을 받으려고 TC 의 단언을 풀지 않는다. 그 판을 받는 길은 그 AC 의 CR 승인뿐이고 CR 이 승인되면 TC 를 새 AC 글에 맞춰 S3 에서 다시 쓴다(N절 23 상류 확인 요청). ADR-0029 2.9 가 epic-20261104 몫으로 둔 「이 에픽 시험 줄 고치기」 도 같은 순서를 따른다. AC 의 뜻이 그대로인 줄(예: 결제 진입 요소의 Key 꼴)은 그 에픽이 고칠 수 있고, AC 글과 맞서게 되는 줄(순서·처음 접힘)은 CR 승인 뒤에만 고친다. 이 계획이 Q-result-expectation-gap-39 로 직접 맞춘 것은 접힘 밖 덩어리 세는 법(TC-result-expectation-gap-035) 하나다. 그 TC 는 펼친 본문을 빠짐없이 세어 n ≤ 5 만 판정하고, 처음 펼침 자체가 맞는지는 TC-result-expectation-gap-003 이 AC-result-expectation-gap-003 대로 판정한다. 그래서 처음 펼침이 든 epic root 에서는 TC-result-expectation-gap-035 가 green 이어도 TC-result-expectation-gap-003 은 red 다.

5절 epic-20261104 줄 가운데 TC-003 에 닿는 문장:

> 처음 접힘(TC-result-expectation-gap-003)은 풀지 않았다. 그 판에서 TC-result-expectation-gap-003 은 AC-result-expectation-gap-003 대로 red 이고, 이 에픽 시험 파일의 처음 접힘 줄이 CR 없이 풀려 있으면 그 줄은 이 계획과 어긋난 것이라 TC-result-expectation-gap-003 의 판정은 이 계획 글로 한다.

## 4. 테스트 계획 N절 23 요지

- 엔지니어 렌즈 차단 지적(TC-003 이 「모두 숨음」 과 「성격 설명 하나까지 펼침 허용」 을 함께 두어 AC-003(must)을 어긴 렌더에서 pass 였다)을 받아 허용 줄을 걷었다. 성격 설명 본문도 처음 렌더에서 숨는다는 단언을 조건 없이 두고 `hidden` 없는 `02.section_body` 0·`aria-expanded="true"` 인 `02.section_toggle` 0 을 수로 적었다.
- 이 고침으로 지금 epic root 에서 TC-003 은 red 다. 상류 확인 요청(처음 화면에서 성격 설명 구획을 펼친 채로 둘 것인가, 선택지 (a) AC·REQ-003 을 CR 로 고침 / (b) 코드를 접히게 맞춤 / (c) 이 에픽 화면에서만 접음)에 답이 나기 전에는 S5 에서 AC-result-expectation-gap-003 이 pass 가 아니다. 이것은 시험이 아니라 AC 와 코드의 차이다.

## 5. S4a 가 Source 에서 본 것 (작업 트리 `epic/result-expectation-gap`, 머지 #820 뒤, 2026-11-25)

- TC-003 은 `integration_test/acceptance/result-expectation-gap/page-order.test.ts` 198행 `it` 하나다. 같은 파일에 TC-001 이 있다.
- 그 `it` 안에 epic-20261104 가 「CR 대기」 주석과 함께 푼 줄이 있다(242~246행 `expectedOpenIds`, 253행 `isOpenAt`, 266행 `처음 펼친 구획 비율` `toBeLessThan(0.5)`, 275행 `aria-expanded` 를 `isOpenAt(index) ? "true" : "false"` 로, 280행 본문 `hidden` 을 `!isOpenAt(index)` 로, 285행 문장 숨김을 `!isOpenAt(index)` 로). 이 줄들이 새 판 글(모두 접힘, 조건 없음)과 다르다.
- 같은 `it` 의 다른 줄은 새 판 글과 맞서지 않는다: `assembleUnpurchased` 의 ADR-0029 판 입력 꼴(컴파일에 필요하다), 묶음 차례 `shownOrder`, 구획 제목 원소·개수, 첫 구획 제목, `aria-controls` 대상, 기대 구획 목록, 문장 글이 본문 안, 성격 설명 본문 문장, 접힘 밖 요소의 `hidden` 없음, 빈 구획 변형. 구획 제목 차례 단언(264행)은 계획이 요구하지 않는 덧단언이지만 처음 접힘과 무관하다.
- `test/acceptance/epic-20261104/__golden__/prior-acceptance-inventory.json` 이 `page-order.test.ts` 의 TC-ID 둘·`total: 2`·`skipped: 0` 을 적어 두고 `integration_test/acceptance/epic-20261104/prior-acceptance.test.ts` 가 읽는다. `it` 수·이름·skip 을 바꾸지 않으면 그 대조는 그대로다.

## N. Notes

- TASK-28 은 TC-003 을 red 로 끝낸다. green 으로 만드는 task 는 이 계획에 없다. 상류 확인 요청의 답이 먼저다(INDEX N절 2026-11-25 줄).
