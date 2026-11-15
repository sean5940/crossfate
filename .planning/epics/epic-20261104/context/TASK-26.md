# context TASK-26 — TC-001 원문(2026-11-14 S3 재실행 판)과 Key `03.delete_result`

S4b 워커는 Product 저장소를 읽지 못한다. 아래는 2026-11-14 S3 재실행(이번 실행) 판의 원문 사본이다.

## 1. 출처

| 원본 경로(Product) | git_blob | 실린 곳 |
|---|---|---|
| epics/epic-20261104/test-plan.md | 8678c26fef9a4fd605d68406290b666935713d71 | TC-001(아래 2절), 1절 Key 표기의 `DELETE_KEY` 문장(아래 3절), N절 16 첫 줄(아래 3절) |
| epics/epic-20261104/ux/keys.md | b42aace737f22457d8c106326c79afc60dcc1a9f | `03.delete_result` 행(아래 4절) |
| epics/epic-20261104/ux/screens/UX-epic-20261104-03.md | 5af5dcf08005b0e2e3ede180412c4a95c62669d1 | 3절 문구 「이 결과 지우기」(아래 4절) |

## 2. TC 원문

### TC-epic-20261104-001 사지 않은 결과 화면의 덩어리가 새 순서이고 다른 브라우저에서도 순서가 같다
verifies: AC-epic-20261104-001; oracle: integration

- 전제: 판매가 열린 `ko`. 성별이 있는 P1·P2 결과(사지 않음). 각 결과를 결과를 만든 브라우저와 다른 브라우저 문맥으로 `resultPageElement('ko', id)` 렌더. 성별 없이 만든 P3 결과는 유료 안내 자리를 어떻게 둘지 상류 확인 요청(N절 14)의 답을 기다리므로 아래 「P3」 줄로만 본다.
- 동작: 페이지 HTML 에서 `03.result_title`, `ux.result_expectation_gap.01.type_block`, `ux.result_expectation_gap.01.fortune_summary`, `03.guide_card`, 첫 `03.section_group_heading`, `ux.result_expectation_gap.03.reaction_list`(만든 브라우저) 또는 `ux.e2_e3_54_23.01.timing_block`(다른 브라우저), `03.next_actions`, `03.delete_result` 요소를 찾아 문서 순서(`compareDocumentPosition`)를 읽는다. `result_body` 의 직계 자식 Key 목록을 읽는다. `assembleResultBody` 를 같은 입력의 `isCreator` 참·거짓으로 불러 본문 순서 칸을 읽는다.
- 관측 결과: 만든 브라우저에서 여덟 요소가 모두 1개씩 있고 문서 순서가 머리 → 유형 덩어리 → 운세 요약 → 결제 안내 카드 → 첫 묶음 소제목 → 반응 묶음 → 다음 행동 → 지우기다. `03.guide_card` 는 `paid_slot` 안에 있다. `result_body` 직계 자식 Key 목록이 `RESULT_BODY_CHILD_ORDER` 의 순서를 따른다(`paid_slot` 다음이 `section_list`). 다른 브라우저 렌더에서 보이는 요소끼리(반응 묶음 자리는 시기 특징 덩어리)의 순서가 만든 브라우저 순서에서 빠진 것만 뺀 순서와 같다. 거짓 통과를 막으려고 `03.next_actions` 와 `03.delete_result` 가 `result_body` 밖에 있는지 먼저 단언한다. 만든 브라우저에서 `03.delete_result` 는 `03.next_actions` 안에 있지 않고 그 뒤이며, 그 글이 화면 명세 3절 「이 결과 지우기」 다.
- P3: P3 결과를 같은 두 문맥으로 렌더해 `03.guide_card`·`paid_slot` 을 뺀 여섯 요소의 문서 순서가 위 순서에서 그 둘만 뺀 순서와 같은지 본다. 답이 나기 전에는 P3 의 `paid_slot` 안(안내 카드가 있는지 없는지)을 단언하지 않는다. 답이 나면 이 줄을 N절 14 의 선택지별 꼴로 바꾸고 S3 승인을 다시 받는다.

## 3. 테스트 계획 1절·N절 16

1절 Key 표기 끝 문장: 「「이 결과 지우기」 는 이 에픽 레지스트리의 `03.delete_result` 이고 상수 `DELETE_KEY` 의 값이 이것이다(N절 16).」 (`03.` 은 `ux.epic_20261104.03.` 의 줄임이다.)

N절 16 첫 줄: 「디자이너가 N절 2 의 요청대로 레지스트리와 UX-epic-20261104-03 3·4절에 `ux.epic_20261104.03.delete_result`(기존 「이 결과 지우기」 요소에 처음 다는 Key, 글 「이 결과 지우기」, 결과 본문 밖·다음 행동 뒤 맨 끝, 보이는 조건과 동작은 지금 그대로)를 더하고 그 자리를 추가 상태 creator-end 로 그렸다. ADR-0029 2.1·6절 주석이 같은 Key 를 담았다. 1절 Key 표기의 `DELETE_KEY` 를 이 값으로 정하고 TC-epic-20261104-001 이 그 Key 로 찾게 했다. 같은 TC 의 거짓 통과 방지에 지우기 요소가 `result_body` 밖이고 `next_actions` 안이 아니며 글이 명세 3절과 같은지를 더했다. AC-epic-20261104-001 이 이미 「이 결과 지우기」 를 순서 끝에 두어 새 TC 는 두지 않았다. 지우기 요소의 꼴(주 버튼 꼴 아님)은 AC 가 정하지 않아 단언하지 않는다(AC-epic-20261104-008 은 다음 행동 덩어리 안만 본다).」

## 4. Key 레지스트리 행과 화면 명세 문구

| UXKEY | UX | 설명 |
|---|---|---|
| uxkey:ux.epic_20261104.03.delete_result | UX-epic-20261104-03 | 페이지 끝 「이 결과 지우기」 조작. 결과 본문 밖, 다음 행동 덩어리 뒤 맨 끝이다. 보이는 조건과 지우는 동작은 지금 그대로다 |

레지스트리의 이 에픽 Key 는 쉰셋이다(화면 02·03·04·05·06·07 순서로 6·12·7·2·11·15).

UX-epic-20261104-03 3절 문구 표: 「결과 지우기 | 이 결과 지우기」.

## 5. S4a 가 본 Source 값(epic root, 2026-11-15)

- `integration_test/acceptance/epic-20261104/support/keys.ts` 147줄 `DELETE_KEY: string | null = null`, 150~153줄 `allKeyValues()` 는 null 이 아니면 `DELETE_KEY` 를 끝에 더한다. `EPIC_KEY_NAMES` 는 쉰둘이다.
- `integration_test/acceptance/epic-20261104/env.test.ts` 95줄 화면별 `[6, 11, 7, 2, 11, 15]`, 101줄 52, 115줄 77, 120~123줄 null 단언.
- `integration_test/acceptance/epic-20261104/task5-result.test.ts` 118~124줄 `deleteElements`, 151~153줄 `deleteReading.summary` 사전 import, 177줄 지우기 자리, 195~198줄 P3 `guide_card`·`sticky_buy_bar` 0개 단언(테스트 계획 P3 줄과 다르다).
- 지우기 요소는 `apps/web/components/DeleteReading.tsx` 의 `details > summary` 이고 결과 화면 `page.tsx` 449줄에서 만든 브라우저에만 그린다. 궁합 화면도 같은 컴포넌트를 쓴다. Key 는 TASK-27 이 결과 화면의 `summary` 에 단다.
