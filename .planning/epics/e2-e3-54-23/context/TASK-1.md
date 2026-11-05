# context TASK-1 — 앞 에픽 인수 시험 정비의 근거 원문

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-1 이 따르는 설계·테스트 계획 원문의 사본이다. 원문과 다르면 원문이 이긴다.

## 1. 출처

| 원본 경로(Product) | git_blob | 이 파일의 절 |
|---|---|---|
| decisions/adr/0026-birth-only-timing-axes.md | 96a5adf37a2481369868d4bc2abb7d1681d0e09a | 2절(2.8) |
| decisions/adr/0028-deployment.md | 200556daf12d198976e617b71e270fc961d56cc3 | 3절(7절 일부) |
| epics/e2-e3-54-23/test-plan.md | 1eb0bddbdbb082b4b7bc7a0fd77a380360edbb65 | 4절(5절 일부) |

## 2. ADR-0026 2.8 다른 에픽 골든과 시험 (원문)

- ADR-0019 `selection-base.json`(문장 고르기 골든)은 E2·E3 판정이 바뀌어 유형과 고른 문장이 달라진다. 이 에픽 task 가 이 에픽 변경 뒤 커밋에서 `dump-selection` 으로 다시 뽑고 그 커밋을 `baseCommit` 으로 적는다. 다시 쓰기 가드의 뜻(다시 쓰기는 고른 문장의 개수·순서를 바꾸지 않는다)은 그대로다. 고르는 규칙을 바꾼 것은 다시 쓰기가 아니라 이 에픽의 정의 변경이다.
- 2026-09-06 고정에 기대던 fortune-calendar·result-expectation-gap 시험은 2.4 의 시험 상수를 인자로 넘긴다. 유형·문장 단언은 새 정의로 다시 뽑는다. 단언이 보는 AC 의 뜻은 바꾸지 않는다. 고친 파일 목록을 TASK-0a 가 N절에 적는다.

## 3. ADR-0028 7절 가운데 이 task 에 닿는 줄 (원문)

CIC-0002 「이 에픽에서 덮는 것」 끝 부분:

> 같은 job 이 앞 에픽들의 인수 테스트도 함께 돌린다. 이 에픽의 결과 화면 변경(반응 묶음 끝 시기 항목, 유형 다음 `timing_block`, `RESULT_BODY_CHUNK_ELEMENTS` 하나 더함)과 E2·E3 정의 변경으로 result-expectation-gap·fortune-calendar·epic-20261102 인수 시험의 반응 항목 개수·덩어리 수·유형 단언이 깨지면 이 에픽 task PR 이 그 시험을 새 정의에 맞춰 고친다. 고친 시험의 TC-ID 앞머리는 바꾸지 않고 단언이 보는 AC 의 뜻도 바꾸지 않는다(ADR-0026 2.8).

「이 에픽이 지킬 전제」 의 바꾸기 전 픽스처 줄:

> - 바꾸기 전 판과 견주는 시험은 저장소 안 픽스처만 읽는다. AC-e2-e3-54-23-006(출생 시각 기본 처리)·007(소축 ID·유형 키 목록)·011(올해 운세 문장·운세 달력 칸)·018(옛 결과 행 덤프 `LEGACY_RESULT_FIXTURES_PATH`)이 말하는 「바꾸기 전 커밋」 은 epic root 가 갈라진 main 커밋이고, 그 커밋에서 뽑은 값을 정의 변경 PR 보다 앞선 PR 에서 픽스처로 커밋한다. CI 의 checkout 은 얕은 이력이라 시험이 다른 커밋을 checkout 하거나 git 을 부르지 않는다. 픽스처의 출처 커밋은 S4b 리뷰와 2절 배포 전 확인 6이 본다.

## 4. 테스트 계획 5절 가운데 이 task 에 닿는 줄 (원문)

- result-expectation-gap 반응 항목 시험: `03.reaction_item` 은 계속 성격 특징 3~4개만 가리킨다(keys.md N절). 개수 시험(AC-result-expectation-gap-008)과 문장 고르기 순서 시험은 단언을 바꾸지 않는다. 고른 문장 자체가 E2·E3 를 빼서 달라지면 기대값만 새 정의로 다시 뽑고 TC-ID 앞머리와 단언이 보는 AC 의 뜻은 그대로 둔다(ADR-0026 2.8). 반응 API 의 `unknown_item` 시험은 시기 항목 키 밖에서 그대로 서야 한다.
- result-expectation-gap 접힘 밖 덩어리 수(NFR-result-expectation-gap-04, 5개 이하): 다른 브라우저 문맥은 `01.timing_block` 하나가 늘어 넷이다. 덩어리 목록 상수(`RESULT_BODY_CHUNK_ELEMENTS`)를 읽는 시험은 새 Key 하나가 더해진 목록으로 기대값을 맞추고 상한 단언은 바꾸지 않는다.
- fortune-calendar 시험과 2026-09-06 고정에 기대던 단위·인수 시험: 기준 시각을 인자로 넘겨 같은 기대값으로 통과해야 한다(TC-e2-e3-54-23-010·012).
- 궁합·그룹·OG 이미지의 유형 이름: 이름 글은 새 정의로 바뀔 수 있다. 그 시험이 유형 이름 글자를 기대값으로 박았으면 `typeName(...)` 에서 읽는 기대값으로 옮기고 단언이 보는 AC 의 뜻은 바꾸지 않는다.

## 5. S4a 가 로컬에서 본 값

- `integration_test/acceptance/fortune-calendar/support/b27-reading-source.ts:26` 이 `COMPUTE_ALL_REFERENCE_NOW_ISO`·`computeAll` 을 `packages/engines/src/index` 에서 import 하고 59행에서 `computeAll({ date: birth }, new Date(COMPUTE_ALL_REFERENCE_NOW_ISO))` 를 부른다.
- `integration_test/acceptance/result-expectation-gap/page-render.ts:50` 은 `SAVED_AT = "2026-09-06T00:00:00.000Z"` 문자 상수라 상수 삭제와 무관하다.
- `test/acceptance/**` 에는 `2026-09-06`·`COMPUTE_ALL_REFERENCE_NOW_ISO` 가 없다.
