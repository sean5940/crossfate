# context TASK-0q — 인수 테스트 작성 규칙과 TC 원문 자리 (TASK-3·4·6 몫 TC 열하나, 골든 둘, 앞 에픽 인수 시험 맞춤)

S4b 워커는 Product 저장소를 읽지 못한다. TC 원문은 아래 표의 context 파일에 테스트 계획 글 그대로 실려 있다. 공통 규칙·골든 파일 규칙·실행 환경·화면 문구는 `context/TASK-0d.md` 2~4절, 작성 규칙과 골든 출처 커밋 찾기는 `context/TASK-0b.md` 3·4절과 같다.

## 1. 출처

| 원본 경로(Product) | git_blob | 실린 곳 |
|---|---|---|
| epics/epic-20261104/test-plan.md | fcd8339cee9c2c12686aed6b3f89f6073308257b | TC-036·037 원문 `context/TASK-3.md` 5절, TC-032·033·035 원문 `context/TASK-4.md` 4절, TC-030·031·043~046 원문 `context/TASK-6.md` 8절, 5절 회귀 보존 `context/TASK-5.md` 7절·`context/TASK-1.md` 7절·`context/TASK-2.md` 5절, N절 3 `context/TASK-5.md` 8절 |
| decisions/adr/0029-result-order-checkout-page-legal-edition-events.md | 487c1d343dd347867330c068c4050929a8a78813 | 2.9 「다른 에픽 시험 맞추기」 `context/TASK-4.md` 2절 |
| decisions/adr/0030-deployment.md | b86b43e33b64b9013115ae9d4d6d4a44ae14bb65 | 7절 「이 job 에서 덮는 것」(아래 4절) |
| epics/epic-20261104/venture/inputs/copy.md | 493dfb30421438c01d6c9953b38588bbdf84b1ee | 3절 「같이 고쳐야 할 테스트」 `context/TASK-4.md` 3절 |

## 2. 이 task 가 쓰는 TC 와 파일 (INDEX 3절 「TC 와 파일 배치」 와 같다)

| 파일 | 환경 | TC | tested-by task | 파일 머리 문구 단언 |
|---|---|---|---|---|
| `integration_test/acceptance/epic-20261104/task3-pastel.test.ts` | node | 036·037 | TASK-3 | 없음 |
| `integration_test/acceptance/epic-20261104/task4-copy.test.ts` | node | 032·035 | TASK-4 | 없음 |
| `test/acceptance/epic-20261104/task4-selection-golden.test.ts` | node | 033(`baseline: green`) | TASK-4 | 없음(골든 머리 칸만) |
| `integration_test/acceptance/epic-20261104/task6-copy-all.test.ts` | node | 030·031 | TASK-6 | `assertLegalCopy`, `assertInviteCopy` |
| `integration_test/acceptance/epic-20261104/task6-loading.test.ts` | node | 046 | TASK-6 | 없음(로딩 문구는 TC 몸체에서 본다) |
| `test/acceptance/epic-20261104/task6-events.test.tsx` | jsdom | 043·044·045 | TASK-6 | GA4 대역 머리 단언, `assertResultCopy`·`assertGuideCardCopy` |

골든 둘: `test/acceptance/epic-20261104/__golden__/sales-off.json`(TC-014 가 읽는다, TASK-0p 가 쓴 TC)과 `selection-base.before.json`(TC-033). 규칙은 `context/TASK-0d.md` 2절 「골든 파일」 이다.

## 3. 앞 에픽 인수 시험 맞춤 (이 task 의 둘째 몫)

ADR-0029 2.9 「다른 에픽 시험 맞추기」 와 테스트 계획 5절은 앞 에픽 인수 시험이 이 에픽이 바꾸는 문장·순서·Key 를 글자 그대로 단언하면 고치라고 정했다. 인수 시험 경로는 QA 소유라 엔지니어 task 가 고칠 수 없다. 그래서 진입 웨이브에서 이 task 가 아래 꼴로 먼저 고친다.

- 바꿀 수 있는 것(지금 판과 새 판 모두에서 green 인 꼴): 문장을 글자 그대로 적은 기대값을 운영 상수 import(`getCheckoutLegalMessages(locale, product, now)`·`RECEIPT_WITHDRAWAL_KO`·문구 사전 키)로 바꾸기, 결제 화면 렌더에 `now` 넘기기, 대상 파일 목록은 `context/TASK-4.md` 3절 「같이 고쳐야 할 테스트」 의 인수 시험 셋과 TASK-0a 대응표의 「깨지는 다른 에픽 인수 시험」 목록이다. 단언이 보는 AC 의 뜻·TC-ID 앞머리·기대 값의 출처(어느 키인가)는 바꾸지 않는다.
- 바꾸지 않는 것: 테스트 계획 N절 3 의 CR 이 필요한 단언 넷(AC-result-expectation-gap-001·003·007, AC-epic-20261102-015 를 보는 줄)은 CR 승인 전에는 고치지 않는다. 순서·Key 가 바뀌어 지금 판과 새 판에서 함께 green 일 수 없는 단언(옛 Key `paid_checkout_entry`, e2-e3-54-23 의 `timing_block` 자리, 통째 비교 등)은 이 task 에서 고치지 않고 PR 본문 표에 「구현 뒤 고침」 으로 적는다. 그 줄은 구현 task 머지 뒤 하네스의 시험 수정 경로(`needs_test_fix`)가 고치고 S5 에서 TC-034 가 본다.

## 4. ADR-0030 7절 CIC-0002 「이 에픽에서 덮는 것」 (원문 발췌)

「이 에픽 자동 TC 는 `test/acceptance/`·`integration_test/acceptance/` 아래(하위 디렉터리는 테스트 계획 4절이 정한다)에 있어야 이 job 에서 돌고 CIC-0001 에서 빠진다. 경로에 `acceptance` 디렉터리가 없는 곳에 둔 TC 는 CIC-0001 에서 돌아 red 일 때 task PR 을 모두 막는다. 같은 job 이 앞 에픽들(epic-20261102·result-expectation-gap·fortune-calendar·open-to-unlock·e2-e3-54-23)의 인수 테스트도 함께 돌린다. 이 에픽 변경으로 그 시험의 문장·순서·Key 단언이 깨지면 이 에픽 task PR 이 운영 상수를 import 하는 꼴로 고친다(ADR-0029 2.9). 고친 시험의 TC-ID 앞머리와 단언이 보는 AC 의 뜻은 바꾸지 않는다. AC-epic-20261104-032 의 「앞 에픽 인수 시험 묶음 실패 0」 은 이 job 의 리포트(또는 같은 커밋의 로컬 실행)로 본다.」
