# context TASK-0b — 인수 테스트 작성 규칙과 TC 원문 자리 (TASK-1·2 몫 TC 열다섯, 골든 넷)

S4b 워커는 Product 저장소를 읽지 못한다. TC 원문은 아래 표의 context 파일에 테스트 계획 글 그대로 실려 있다. 공통 규칙·골든 파일 규칙·실행 환경·화면 문구는 `context/TASK-0d.md` 2~4절이다.

## 1. 출처

| 원본 경로(Product) | git_blob | 실린 곳 |
|---|---|---|
| epics/epic-20261104/test-plan.md | fcd8339cee9c2c12686aed6b3f89f6073308257b | TC-012·015~021 원문 `context/TASK-1.md` 6절, TC-022~027·041 원문 `context/TASK-2.md` 4절, 1절·4절 `context/TASK-0d.md` |
| decisions/adr/0029-result-order-checkout-page-legal-edition-events.md | 487c1d343dd347867330c068c4050929a8a78813 | 6절 시그니처 `context/TASK-0a.md` 2절 |

## 2. 이 task 가 쓰는 TC 와 파일 (INDEX 3절 「TC 와 파일 배치」 와 같다)

| 파일 | 환경 | TC | tested-by task | 파일 머리 문구 단언 |
|---|---|---|---|---|
| `integration_test/acceptance/epic-20261104/task1-checkout.test.ts` | node | 015·016·017·018·019 | TASK-1 | `assertLegalCopy` |
| `test/acceptance/epic-20261104/task1-sticky-buy-bar.test.tsx` | jsdom | 012 | TASK-1 | `assertGuideCardCopy` |
| `test/acceptance/epic-20261104/task1-checkout-golden.test.tsx` | jsdom | 020·021(`baseline: green`) | TASK-1 | 없음(골든 머리 칸만) |
| `integration_test/acceptance/epic-20261104/task2-forms.test.ts` | node | 022·023·024·025 | TASK-2 | `assertInviteCopy` |
| `test/acceptance/epic-20261104/task2-forms-golden.test.tsx` | jsdom | 026·027(`baseline: green`) | TASK-2 | 없음(골든 머리 칸만) |
| `test/acceptance/epic-20261104/task2-invite-events.test.tsx` | jsdom | 041 | TASK-2 | `assertInviteCopy`, GA4 대역 머리 단언 |

## 3. 골든 넷 (이 task 가 뽑는다)

`context/TASK-0d.md` 2절 「골든 파일」 의 `CHECKOUT_REQUEST_BASELINE_PATH`(파일 `checkout-request.json`)·`checkout-status.json`·`FORM_FIELD_BASELINE_PATH`(파일 `form-fields.json`)·`form-errors.json` 이다. 경로 상수는 TASK-0a 가 정했다. 출처 커밋은 epic root 가 갈라진 main 커밋이다. 무인 워커는 `git merge-base` 를 부를 수 없으므로 `git log --first-parent --format=%H origin/epic/epic-20261104` 를 위에서부터 읽어 `git log origin/main --format=%H` 출력에도 있는 첫 sha 를 쓴다. 진입 웨이브 동안 epic root 에는 TASK-0a(동작을 바꾸지 않는 스텁)만 더해지므로 값은 지금 worktree 에서 뽑아도 그 커밋 값과 같다. 그 sha 를 파일 머리 `source_commit` 에, 뽑은 명령을 `extracted_by` 에 적는다. 뽑는 코드는 그 커밋에 이미 있는 심볼만 쓴다(TASK-0a 가 더한 `submitCheckoutForTest`·`submitBirthFormForTest`·`submitInviteFormForTest` 는 「지금 경로 그대로」 라 그 커밋의 동작과 같은 값을 낸다. 그래도 뽑은 값이 그 커밋 렌더와 같은지 PR 본문에 대조를 적는다).

## 4. 인수 테스트 작성 규칙 (S4a 정리)

- TC-ID 를 테스트 이름 문자열 앞머리에 둔다. 한 TC 에 `it` 이 여럿이면 모두 같은 앞머리다.
- 파일 머리 공통 단언은 그 파일 tested-by task 와 그 선행 task 가 채우는 값만 견준다(`plan-qa-07`). 위 표 「파일 머리 문구 단언」 칸 밖의 운영 상수를 머리에서 견주지 않는다.
- 각 TC 는 TASK-0a 스텁 위에서 컴파일되고 assertion 으로 실패한다(red-first). 예외는 `baseline: green` TC(020·021·026·027)뿐이고 그 넷은 green 이어도 된다.
- `@testing-library/user-event` 는 lockfile 에 없다. TASK-0d 의 `fireEvent` 도우미를 쓴다.
