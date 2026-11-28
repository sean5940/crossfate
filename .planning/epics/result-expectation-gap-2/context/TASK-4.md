# TASK-4 설계 사본 (기존 시험 맞추기 규칙의 새 판)

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-4 가 따르는 규칙의 사본이다. 인용 줄(`> `)은 원문 그대로다. 2026-11-29 S4a 재계획이 썼다.

| 원본(Product) | git_blob |
|---|---|
| epics/result-expectation-gap-2/test-plan.md | f7835ab8a9b1066cc02d4b5cfec8a8048b5a58bc |
| decisions/adr/0054-fortune-first-order-two-column.md | 04a2780e260273dab3d6034d27c7a2a20f1ee946 |
| epics/result-expectation-gap-2/questions.md | a5db54246f324390b6c6959677bbe0a2b755a9b2 |
| epics/result-expectation-gap-2/elicitation-log.md | 039d790efc779f2be2edba8032234a51a348bfa3 |

## 1. 왜 다시 도는가

- TASK-4 워커는 2026-11-29 `needs_human` 으로 멈췄다. 그때 읽은 규칙(`context/TASK-0d.md` 4절, ADR-0054 8bb53b1 판 2.6)은 「앞 에픽 AC 가 유형 먼저를 글로 정한 시험은 고치지 않고 상류 확인 요청으로 올린다」 였다.
- 그 질문이 Q-result-expectation-gap-2-01 로 올라가 답이 났다. S3 가 ADR-0054 2.6 과 테스트 계획 5절을 고쳐 다시 승인했다. 새 규칙은 TC-epic-20261104-001 의 순서 몫을 고치라고 이름으로 정한다. 계획을 바꿀 일이 아니므로 TASK-4 V1 의 멈춤 조건에 걸리지 않는다.
- `context/TASK-0d.md` 4절의 옛 규칙 문장(「고치지 않고 … 상류 확인 요청으로 올린다」)은 이 파일이 대신한다.

## 2. 질문과 답 (원문)

> - Q-result-expectation-gap-2-01 [S3:qa] 앞 에픽 시험 TC-epic-20261104-001(`integration_test/acceptance/epic-20261104/task5-result.test.ts` 161-170행 문서 순서 목록, 227-233행 조립 덩어리 목록)은 AC-epic-20261104-001 원문 「머리, 유형 덩어리, 올해 운세 요약, 결제 안내 카드…」 대로 유형 먼저를 단언한다. … 이 시험을 어떻게 닫나? (추천: 이 에픽 PRD N절 「순서 충돌」(A-result-expectation-gap-2-07)이 문서 순서를 요약 먼저로 이미 정했으므로 AC-result-expectation-gap-2-001 이 AC-epic-20261104-001 의 순서 문장을 대신한다고 테스트 계획에 적는다. 테스트 계획 「고치는 기존 시험」 목록에 TC-epic-20261104-001 의 순서 몫을 더해 두 목록을 `RESULT_BODY_CHILD_ORDER` 를 import 해 쓰는 꼴로 고치게 한다. 나머지 단언(여덟 요소 개수·`03.guide_card` 가 `paid_slot` 안·`next_actions`·`delete_result` 가 `result_body` 밖·다른 브라우저 순서)은 그대로 둔다 / …)

> 2026-11-29T01:27:11+09:00 | Q-result-expectation-gap-2-01 | answer | auto | 선조치(사람 답 없이 300초 경과): … 질문에 추천안이나 기본값이 적혀 있으면 그것을 고르고 …

질문의 가운데 줄임(…)은 이 사본이 줄였다. 고른 것은 추천안이다.

## 3. ADR-0054 2.6 (04a2780e 판, 원문 발췌)

> - 순서를 단언하는 기존 시험(TC-result-expectation-gap-001·036 의 순서 단언, TC-epic-20261104-001 의 순서 몫, TC-epic-20261104-034 의 순서 몫, `page-order.test.ts`)은 새 `RESULT_BODY_CHILD_ORDER` 로 고친다. 기대 순서를 시험에 다시 적지 않고 상수를 import 해 쓴다.
> - 앞 에픽 AC 의 유형 먼저 문장(Q-result-expectation-gap-2-01 답대로). AC-epic-20261104-001 원문 「머리, 유형 덩어리, 올해 운세 요약, 결제 안내 카드…」 의 순서 몫은 이 에픽 AC-result-expectation-gap-2-001 이 대신한다. 근거는 이 에픽 PRD N절 「순서 충돌」(A-result-expectation-gap-2-07)이 문서 순서를 요약 먼저로 이미 정한 것이다. 앞 에픽 PRD 는 CR 로 고치지 않는다. 그 AC 를 근거로 유형 먼저를 단언하던 시험은 그대로 두지 않고 순서 몫만 상수 import 꼴로 고친다.
>   - TC-epic-20261104-001(`integration_test/acceptance/epic-20261104/task5-result.test.ts`): 문서 순서 목록(161-170행 근처)과 조립 덩어리 목록(227-233행 근처) 두 곳을 `RESULT_BODY_CHILD_ORDER` 를 import 해 만든 목록으로 바꾼다. 여덟 요소 개수, `ux.epic_20261104.03.guide_card` 가 `paid_slot` 안, `next_actions`·`delete_result` 가 `result_body` 밖, 다른 브라우저 문맥의 순서(`timing_block` 갈래)는 그대로 둔다.
>   - 같은 AC 를 근거로 든 나머지 순서 단언(TASK-0d PR #906 이 멈춘 `page-order.test.ts` 의 TC-result-expectation-gap-001, TC-result-expectation-gap-036 의 순서 줄, TC-epic-20261104-034 의 순서 몫)도 같은 규칙으로 순서 몫만 고친다. 답이 정한 근거(이 에픽 AC-001 이 앞 에픽 순서 문장을 대신한다)가 이 셋에도 그대로라 따로 묻지 않는다.
>   - 고친 시험의 주석은 근거를 AC-epic-20261104-001 대신 AC-result-expectation-gap-2-001 로 적는다. 시험 이름의 TC-ID 앞머리는 바꾸지 않는다(그 TC 의 나머지 단언은 앞 에픽 AC 를 그대로 본다).
>   - 이 답은 사람 답 없이 300초가 지나 고른 선조치다. 배포 뒤 사람이 확인할 것으로 남긴다(N절). 사람이 CR 쪽을 고르면 시험 코드는 같고 앞 에픽 PRD 문장만 바뀐다.

## 4. 테스트 계획 5절 (f7835ab8 판, 원문 발췌)

> - 고치는 기존 시험(순서 몫). 순서를 단언하는 기존 시험은 기대 순서를 시험에 다시 적지 않고 새 `RESULT_BODY_CHILD_ORDER` 를 import 해 만든 목록으로 고친다(ADR-0054 2.6). 목록:
>   - TC-epic-20261104-001(`integration_test/acceptance/epic-20261104/task5-result.test.ts`): 문서 순서 목록(161-170행 근처)과 조립 덩어리 목록(227-233행 근처) 두 곳. 여덟 요소 개수, `ux.epic_20261104.03.guide_card` 가 `paid_slot` 안, `next_actions`·`delete_result` 가 `result_body` 밖, 다른 브라우저 문맥의 순서(`timing_block` 갈래)는 그대로 둔다.
>   - TC-epic-20261104-034 의 순서 몫.
>   - TC-result-expectation-gap-001(`page-order.test.ts`, 옛 TASK-0d PR #906 이 멈춘 곳).
>   - TC-result-expectation-gap-036 의 순서 줄. 같은 TC 의 「열람 결과는 한 단」 기대값은 `resultBodyLayout('opened')` 를 import 해 낸 값(`split`)으로 고친다(ADR-0054 2.2·2.6, AC-result-expectation-gap-2-004).
> - 앞 에픽 AC 의 유형 먼저 문장(Q-result-expectation-gap-2-01 답대로). … 그래서 위 목록의 시험은 상류 확인 요청으로 올리지 않고 순서 몫만 고친다. 고친 시험의 주석은 근거를 AC-result-expectation-gap-2-001 로 적고 시험 이름의 TC-ID 앞머리는 바꾸지 않는다(그 TC 의 나머지 단언은 앞 에픽 AC 를 그대로 본다). 순서 몫 밖의 단언을 지어 맞추지 않는다.

## 5. 이 task 의 몫 (S4a 재계획 반복 2)

- 2026-11-29 반복 2 에서 옛 TASK-3 의 일을 이 task 에 합쳤다(TASK-3 은 `dropped`, lite 묶음 상한). 반복 1 판의 「나머지는 TASK-2 머지 뒤 TASK-3 이 한다」 는 이 절이 대신한다.
- TASK-4 는 4절 목록 넷을 모두 고친다. TC-epic-20261104-001 의 순서 몫 두 곳, page-order TC-result-expectation-gap-001, TC-036 순서 줄과 열람 한 단 기대값, TC-034 순서 몫(그 파일에 순서 단언이 따로 있을 때만)이다. `legacy-rewrites.md` 의 「고치지 않음(상류 확인)」 행도 고친 내용으로 바꾼다.
- TC-result-expectation-gap-2-006 도 이 task 가 새로 쓴다. 원문과 파일 자리는 `context/TASK-3.md` 1·3·4절이다. 이 task 의 가지는 이미 새 순서라 그 TC 가 작성 직후 green 이다.
- 고친 목록은 `RESULT_BODY_CHILD_ORDER` 를 import 해 만든다. 이 task 의 가지(TASK-2 PR 가지)에서 그 상수는 `fortune_summary` → `paid_slot` → `type_block` 순서다. 그 렌더에 없는 요소(유료 안내 자리가 없는 렌더의 `paid_slot`, 문맥에 따른 `reaction_list`·`timing_block`)는 상수 목록에서 걸러 낸다. 머리·다음 행동·지우기처럼 결과 본문 밖 요소의 자리는 지금 시험 그대로 둔다.
- 상수 import 자리는 TASK-0a 확인 5 의 답(`impl/TASK-0a.md`)이다.
