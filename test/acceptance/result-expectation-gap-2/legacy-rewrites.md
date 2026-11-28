# 기존 인수 시험 맞추기 목록 (result-expectation-gap-2 TASK-0d)

TASK-2 가 결과 본문 순서와 두 단 판정을 바꿔도 뜻이 같은 기존 인수 시험이 green 으로 남게 미리 고친 목록이다(ADR-0054 2.6).
출발점은 TASK-0a 확인 7 목록이다. 그 가운데 인수 시험 경로(`test/acceptance`·`integration_test/acceptance`)만 이 task 몫이다. `apps/web` 아래 단위 시험은 엔지니어 소유라 여기 적지 않는다.

판정 규칙(S4a 첫 판): 시험 이름·주석·`describe` 글이 앞 에픽 AC 의 「유형 먼저」·「열람 결과는 한 단」 을 문장으로 박았으면 고치지 않고 상류 확인으로 올렸다. 주석이 순서의 근거로 앞 에픽 AC 가 아니라 `RESULT_BODY_CHILD_ORDER` 상수만 들면 상수에서 기대값을 읽게 고쳤다.

판정 규칙(2026-11-29 새 판, TASK-4): Q-result-expectation-gap-2-01 답으로 ADR-0054 2.6 과 테스트 계획 5절이 바뀌었다. AC-epic-20261104-001 의 순서 몫은 AC-result-expectation-gap-2-001 이 대신한다. 그래서 첫 판에서 상류 확인으로 올린 행도 순서 몫만 `RESULT_BODY_CHILD_ORDER` import 꼴로 고쳤다. 고친 주석은 근거를 AC-result-expectation-gap-2-001 로 적고 시험 이름은 바꾸지 않았다. 순서 몫 밖 단언은 그대로 두었다.

| 시험 파일 | 시험 이름 | 바꾼 단언 | 근거 |
|---|---|---|---|
| `integration_test/acceptance/result-expectation-gap/wide-layout.test.ts` | TC-result-expectation-gap-036 폭 1024 이상 배치 판정은 구매 상태 하나에서 정해지고 결과 본문의 직계 자식 수·순서는 단 수와 상관없이 같다 | (가)·(나) 두 단·한 단 기대값을 `resultBodyLayout` 으로 계산한다. 직계 자식 불변 비교의 한 단 짝을 「연 구매」 고정에서 「판정이 한 단인 경우」 로 바꾸고 자리를 뺀 Key 차례로 견준다. 오른쪽 단·격자 클래스를 연 구매와의 토큰 차 대신 `RESULT_SPLIT_SLOT_CLASS`·`RESULT_SPLIT_BODY_CLASS` 상수로 읽는다 | ADR-0054 2.6 「열람 결과는 한 단 기대값」(시험 이름의 뜻이 「구매 상태가 같으면 배치가 같다」), ADR-0054 2.2 |
| `integration_test/acceptance/result-expectation-gap/wide-layout.test.ts` | TC-result-expectation-gap-036 (같은 시험의 틀 Key 줄) | 「틀 뿌리와 `data-result-part` 요소에 `ux.` Key 0개」 에서 틀 뿌리의 `RESULT_LAYOUT_UX_KEY` 하나만 허용한다 | ADR-0054 2.3(배치 틀 Key), 2.6 「통째 마크업 단언은 단언하던 요소만」 |
| `integration_test/acceptance/result-expectation-gap/wide-layout.test.ts` | TC-result-expectation-gap-036 (같은 시험의 순서 줄: 결과 본문 첫 자식, 운세 요약과 유료 안내 자리의 앞 형제) | 첫 자식 `type_block` 고정과 「운세 요약이 첫 자식 바로 뒤」·「유료 안내 자리가 운세 요약 바로 뒤」 를 `RESULT_BODY_CHILD_ORDER` 에서 그 렌더에 없는 유료 안내 자리를 걸러 낸 차례의 첫 칸·앞 칸으로 바꾼다. 머리 주석의 AC-epic-20261104-001 근거를 뺀다. 「열람 결과는 한 단」 기대값은 위 행대로 이미 `resultBodyLayout('opened')` 에서 읽는다 | AC-result-expectation-gap-2-001, ADR-0054 2.6(04a2780e 판) 「TC-result-expectation-gap-036 의 순서 줄」, 테스트 계획 5절 |
| `integration_test/acceptance/result-expectation-gap/page-order.test.ts` | TC-result-expectation-gap-001 결과 본문 첫 덩어리가 운세 요약이고 유형 이름·성격 설명은 유료 안내 자리 뒤에 온다 | 첫 자식·직계 자식 목록·운세 요약의 다음 형제 기대값을 `RESULT_BODY_CHILD_ORDER` 에서 그 렌더에 없는 요소(판매가 닫힌 en 의 유료 안내 자리, 문맥에 따른 반응 묶음·시기 특징 덩어리)를 걸러 낸 목록으로 바꾼다. 유형 블록·이름·그림이 운세 요약·유료 안내 자리 앞인지는 상수 안 자리로 정한다. 「CR 대기」 주석 셋을 뺀다. 성격 설명이 운세 요약·유료 안내 자리 뒤라는 단언은 그대로다 | AC-result-expectation-gap-2-001, ADR-0054 2.6(04a2780e 판), 테스트 계획 5절 |
| `integration_test/acceptance/epic-20261104/task5-result.test.ts` | TC-epic-20261104-001 사지 않은 결과 화면의 덩어리가 새 순서이고 다른 브라우저에서도 순서가 같다 | 문서 순서 목록의 결과 본문 몫(유형 덩어리·운세 요약·안내 카드·묶음 소제목·반응 묶음 자리)을 `RESULT_BODY_CHILD_ORDER` 차례로 만든다. 조립 덩어리 목록은 모델로 있는지만 보고 차례는 상수에서 읽는다. 여덟 요소 개수, `guide_card` 가 `paid_slot` 안, `next_actions`·`delete_result` 가 `result_body` 밖, 다른 브라우저 `timing_block` 갈래는 그대로다 | AC-result-expectation-gap-2-001, ADR-0054 2.6(04a2780e 판) 「TC-epic-20261104-001」, 테스트 계획 5절 |
| `integration_test/acceptance/result-expectation-gap/page-paid-slot.test.ts` | TC-result-expectation-gap-006 사지 않은 결과에서 운세 요약 바로 뒤 접힘 밖에 유료 안내와 결제 화면 진입이 있다 | 판매가 닫힌 en 화면에서 운세 요약의 다음 형제 기대값을 `02.section_list` 고정에서 `RESULT_BODY_CHILD_ORDER` 의 운세 요약 다음 칸(유료 안내 자리 건너뜀)으로 바꾼다 | ADR-0054 2.6 「순서를 단언하는 기존 시험」(주석의 근거가 ADR-0029 2.1 상수뿐) |
| `integration_test/acceptance/result-expectation-gap/page-chunks.test.ts` | TC-result-expectation-gap-035 처음 렌더에서 접힘 밖 덩어리가 모든 언어 판·구매 상태·브라우저 문맥에서 5개 이하다 | 합계를 (1)+(2)+(3)+(4) 에서 `countFoldedOutChunks` 값(결과 본문 안만)으로 바꾼다. 그 값이 (1)+(2)+(4) 와 같은지 함께 본다. (3) 결과 본문 밖 묶음 수는 기록만 한다 | ADR-0054 2.6 「TC-result-expectation-gap-035 의 (3)」, ADR-0054 2.4 |
| `integration_test/acceptance/global-launch/offer-area.test.ts` | TC-global-launch-023 같은 생년월일의 무료 결과 구획은 DE·GB·JE·US 에서 글자 그대로 같다 | 떼는 두 단 클래스 이름을 글자에서 `RESULT_SPLIT_BODY_CLASS`·`RESULT_SPLIT_SLOT_CLASS` 상수로 바꾼다. `data-result-layout` 만 떼고 이 에픽 `data-ux-key` 는 떼지 않는다(동작 같음) | ADR-0054 2.6 「TC-global-launch-023」 |
| `integration_test/acceptance/epic-20261104/prior-acceptance.test.ts` | TC-epic-20261104-034 앞 에픽 인수 시험 묶음·smoke·결과 문장 골든 시험이 새 판에서 실패 0 이고 골든의 TC 를 모두 통과한다 | 고칠 줄 없음(순서 단언이 파일 안에 따로 없다) | AC-result-expectation-gap-2-001, ADR-0054 2.6(04a2780e 판) 「TC-epic-20261104-034 의 순서 몫」. 이 시험의 순서 몫은 앞 에픽 시험 묶음(위 page-order TC-001 포함)을 자식 실행으로 다시 돌리는 것뿐이라 page-order 행을 고친 것으로 닫는다. epic root 에서 이미 red(`impl/baseline-red.json`) |

고칠 필요가 없다고 본 것(확인 7 목록 가운데 인수 시험 경로):

- `integration_test/acceptance/result-expectation-gap/page-order.test.ts` TC-result-expectation-gap-003(접힘 처음 상태): 순서·두 단을 단언하지 않는다.
- `test/acceptance/result-expectation-gap/paid-slot-golden.test.ts` TC-result-expectation-gap-008: 유료 안내 자리 안쪽 마크업만 견준다. 두 단 클래스는 자리 요소 자신에 붙어 안쪽 마크업에 들지 않는다.
