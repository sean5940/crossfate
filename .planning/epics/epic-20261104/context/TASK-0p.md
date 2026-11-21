# context TASK-0p — 인수 테스트 작성 규칙과 TC 원문 자리 (TASK-5 몫 TC 열여섯)

S4b 워커는 Product 저장소를 읽지 못한다. TC 원문은 아래 표의 context 파일에 테스트 계획 글 그대로 실려 있다. 공통 규칙·실행 환경·화면 문구는 `context/TASK-0d.md` 2~4절, 작성 규칙은 `context/TASK-0b.md` 4절과 같다.

## 1. 출처

| 원본 경로(Product) | git_blob | 실린 곳 |
|---|---|---|
| epics/epic-20261104/test-plan.md | fcd8339cee9c2c12686aed6b3f89f6073308257b | TC-001·002·004~011·013·014·028·029·040·042 원문 `context/TASK-5.md` 6절, 1절·4절 `context/TASK-0d.md` |
| decisions/adr/0029-result-order-checkout-page-legal-edition-events.md | 487c1d343dd347867330c068c4050929a8a78813 | 6절 시그니처 `context/TASK-0a.md` 2절 |

## 2. 이 task 가 쓰는 TC 와 파일 (INDEX 3절 「TC 와 파일 배치」 와 같다)

| 파일 | 환경 | TC | tested-by task | 파일 머리 문구 단언 |
|---|---|---|---|---|
| `integration_test/acceptance/epic-20261104/task5-result.test.ts` | node | 001·002·004·006·008·013 | TASK-5 | `assertResultCopy` |
| `integration_test/acceptance/epic-20261104/task5-entry.test.ts` | node | 009·010·011·014·028 | TASK-5 | `assertResultCopy`, `assertGuideCardCopy` |
| `test/acceptance/epic-20261104/task5-result-widget.test.tsx` | jsdom | 005·007·040 | TASK-5 | `assertResultCopy`, GA4 대역 머리 단언 |
| `test/acceptance/epic-20261104/task5-match-share.test.tsx` | jsdom | 029·042 | TASK-5 | GA4 대역 머리 단언 |

TC-014 의 골든 `sales-off.json` 은 TASK-0q 가 뽑는다. 이 task 의 TC-014 는 그 파일을 읽고, 아직 없으면 파일 없음으로 실패한다. 그것은 assertion 실패로 보지 않으므로 TASK-0q 가 먼저 머지되지 않았으면 TC-014 의 골든 읽기를 `it` 안에서 하고 `existsSync` 가 거짓이면 `expect(existsSync(path)).toBe(true)` 로 실패하게 쓴다.

## 3. 작성 규칙 덧붙임

- TC-005 는 테스트 계획이 `@testing-library/user-event` 를 적었지만 lockfile 에 없다. TASK-0d 의 `fireEvent` 도우미(click·Enter·focus)로 같은 동작을 낸다.
- TC-010·011 의 `observeGuideEntryForTest`, TC-004 의 `screenTextForTest`, TC-028·029 의 `lockedMatchPageElement` 는 TASK-0a 스텁이라 빈 값을 낸다. 그 빈 값에서 assertion 으로 실패해야 한다.
