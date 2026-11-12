<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-06
last-reviewed: 2026-11-06
status: draft
epic-key: e2-e3-54-23
task-id: TASK-1
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/tasks/TASK-1.md
related:
  - .planning/epics/e2-e3-54-23/context/TASK-1.md
supersedes: null
superseded-by: null
---

# Impl: TASK-1 앞 에픽 인수 시험을 정의 변경 앞뒤 모두 green 인 꼴로 고친다

## 판정 요약

- 만드는 것: 앞 에픽 인수 시험 다섯 파일을 고친다. 엔진의 고정 기준 시각 상수 import 를 같은 값의 문자 상수로 바꾼다. 덩어리 Key 목록·직계 자식 순서·덩어리 수 기대값은 `RESULT_BODY_CHUNK_ELEMENTS` 에 시기 특징 덩어리(`ux.e2_e3_54_23.01.timing_block`)가 들었는지를 읽어 정한다. `assembleResultBody` 호출 넷에는 `luckDeepEntryShown` 을 넘기고 손으로 만든 결과 읽기에는 `timing`·`typeKey` 를 채운다.
- 지금 판정할 것: 덩어리 상수 머리 단언(`head-checks.ts`)의 「덩어리 Key 수 4」 를 「앞 에픽 넷을 그 순서로 담고 그 밖은 e2-e3-54-23 이 더한 Key 뿐이며 합쳐 5개 이하」 로 바꿨다. 상한 단언(NFR-result-expectation-gap-04)은 그대로이고 정확히 넷이라는 단언만 풀었다(테스트 계획 5절 둘째 줄 「새 Key 하나가 더해진 목록으로 기대값을 맞추고 상한 단언은 바꾸지 않는다」).
- 남은 위험: 기대값을 운영 함수로 옮길 수 없는 골든 비교 셋(fortune-calendar `golden-closed-phase`·`golden-non-korean`·`non-korean-hidden`)은 E2·E3 정의와 유형 이름이 바뀌면 깨진다. 골든 파일에 유형 이름·그림·E2 특징 문장이 글자로 들어 있다. 이 task 에서는 고치지 않았다(task N절 「남은 위험」). 문장 고르기 골든 시험(`selection-golden.test.ts`)은 `apps/web` 의 `selection-base.json` 과 견주므로 그 골든을 다시 뽑는 엔지니어 task(ADR-0026 2.8)가 함께 맞춘다. 게이트 배정 검사(`verify_gate_mapping.py`)는 task 의 V 줄(`- [ ] V1 [static]:` 꼴)을 읽지 못해 `skipped` 였다. 4절 배정은 손으로 확인했다(V1~V5 다섯 행, 게이트 값은 static·integration 뿐).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| fortune-calendar 골든 HTML 18개(`result-r-x.closed.html`·`match-m-fc-x.closed.html`·비한국어 로캘 16개)가 E2·E3 정의 변경(TASK-2)·유형 이름 변경(TASK-3) 뒤 red 가 된다. 결과 골든 9개는 소유 쿠키 없는 다른 브라우저 렌더라 TASK-5 가 `timing_block` 마크업을 더할 때도 따로 red 가 된다 | QA·PO(INDEX N절 상류 확인 요청 3) | TASK-5 머지 뒤 QA 시험 수정 task 로 골든을 다시 뽑거나 그 에픽 테스트 계획 CR 로 비교 범위를 정한다 |
| `TC-epic-20261102-040` 이 base 부터 red 다(처리방침 「마지막 개정 2026-11-06」 과 골든의 「2026년 11월 6일부터 바뀝니다」 차이) | epic-20261102 QA | 날짜에 묶인 골든이라 이 에픽 변경과 무관하다. 그 에픽에서 따로 본다 |

## 1. 가정·전제

- A1: 앞 에픽 인수 시험에서 기대값을 운영 함수로 읽는 단언(`buildResultReading`·`pickReactionItems`·`reading.typeBlock.name`)은 정의 변경 뒤에도 서므로 고치지 않는다. Explore 탐색이 여섯 디렉토리에서 유형 이름·유형 키·특징 문장·itemKey 를 글자로 박은 단언 0건을 확인했다(골든 파일 비교는 아래 A3).
- A2: 시기 특징 덩어리 Key 는 brief 5절 레지스트리의 `ux.e2_e3_54_23.01.timing_block` 이다. 다른 브라우저 문맥에서만 유형 덩어리 바로 다음 형제로 오고 결과를 만든 브라우저에는 없다(brief 115·151행).
- A3: 골든 비교는 기대값을 함수로 옮길 수 없다. 골든을 지금 다시 뽑으면 지금 판과 같아 의미가 없고 TASK-2·3 뒤에는 다시 뽑아야 한다. 그래서 고치지 않고 판정 요약 미결 사안으로 올린다.
- A4: `assembleResultBody` 를 부르는 시험의 문맥은 모두 사지 않은 결과다. ko 는 판매가 열려 있고 en 은 닫혀 있다(기존 `paidSlotShown: locale === "ko"` 주석). 그래서 `luckDeepEntryShown` 은 TC-003 루프에서 `locale === "ko"`, ko 만 도는 나머지 셋에서 `true` 다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `integration_test/acceptance/fortune-calendar/support/b27-reading-source.ts` | 수정 | `COMPUTE_ALL_REFERENCE_NOW_ISO` import 를 같은 값 문자 상수로(고정 기준 시각 상수 갈래) | read |
| `integration_test/acceptance/result-expectation-gap/head-checks.ts` | 수정 | 덩어리 Key 수 4 고정을 상수 읽기 꼴로, 뒤 에픽 Key 상수 export(덩어리 목록 갈래) | read |
| `integration_test/acceptance/result-expectation-gap/page-chunks.test.ts` | 수정 | 덩어리 Key 넷 목록·문맥별 덩어리 수를 상수 읽기 꼴로(덩어리 목록 갈래) | read |
| `integration_test/acceptance/result-expectation-gap/page-order.test.ts` | 수정 | TC-001 직계 자식 순서를 상수 읽기 꼴로(덩어리 목록 갈래), `assembleResultBody` 넷에 `luckDeepEntryShown`(필수 칸 갈래) | read |
| `integration_test/acceptance/result-expectation-gap/env.test.ts` | 수정 | `stubReading` 에 `timing`·`typeKey`(필수 칸 갈래) | read |

**손대지 말 것**: 이 에픽 인수 시험(`**/acceptance/e2-e3-54-23/**`), `packages/**`·`apps/web/**`(`selection-base.json` 포함), 앞 에픽 골든 파일(`test/acceptance/fortune-calendar/__golden__/**`), `vitest.config.ts`.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 앞 에픽 인수 시험 다섯 파일 고침 | 2절 다섯 파일 + 이 문서 | 고친 범위 단독 실행, CIC-0002 전체 실행 base·head 대조, 게이트 래퍼 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | 인수 시험 두 경로에서 `COMPUTE_ALL_REFERENCE_NOW_ISO` 검색 0줄 | `rg -n "COMPUTE_ALL_REFERENCE_NOW_ISO" test/acceptance integration_test/acceptance` 가 0줄이다. <!-- style-exempt: 원문 인용 --> |
| V2 | 1 | integration | `corepack pnpm test test/acceptance integration_test/acceptance` 를 base·head 에서 JSON 리포트로 돌려 실패 집합을 testcase 이름으로 견준다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 테스트 명령)를 base(epic root)와 이 PR 에서 돌려 result-expectation-gap·fortune-calendar·epic-20261102 인수 시험의 통과 수가 같고 실패가 0 이다. 이 에픽 TC 의 통과·실패 집합이 base 와 같다. 두 실행의 요약 표가 PR 본문에 있다. <!-- style-exempt: 원문 인용 --> |
| V3 | 1 | static | 찾은 명령과 출력, 고친 시험 표를 PR 본문에 싣는다 | PR 본문에 고친 시험마다 파일·테스트 이름(TC-ID)·고치기 전 단언·고친 단언·고친 까닭(2절 네 갈래 가운데 무엇인지) 표가 있다. 찾은 명령과 출력도 함께 있다. <!-- style-exempt: 원문 인용 --> |
| V4 | 1 | static | `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 와 게이트 래퍼의 typecheck | `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 2절 영향 디렉터리와 이 task 의 구현 문서 밖의 경로를 내지 않는다. `corepack pnpm typecheck` 가 종료 코드 0 이다. <!-- style-exempt: 원문 인용 --> |
| V5 | 1 | static | `assembleResultBody(` 호출과 손으로 만든 결과 읽기의 줄별 대조 | `assembleResultBody` 호출마다 `luckDeepEntryShown` 이 명시돼 있고 손으로 만든 결과 읽기마다 `timing` 과 `typeKey` 가 있다. 두 명령의 출력과 줄별 대조 표가 PR 본문에 있다. <!-- style-exempt: 원문 인용 --> |

## 5. 리스크·트레이드오프

- 리스크: 정의 변경 뒤 green 은 이 task 에서 실제로 돌려 볼 수 없다(TASK-2·3·5 코드가 아직 없다). 덩어리 상수에 Key 만 더하는 탐침은 렌더가 그 덩어리를 그리지 않아 의미가 없다.
- 대응: 기대값을 상수·운영 함수에서 읽게 해 상수가 바뀌면 기대값이 따라가게 했다. 뒤 확인은 TASK-2·3·5 의 V(앞 에픽 인수 시험 회귀 없음)가 한다(task N절).
- 리스크: `head-checks.ts` 의 덩어리 수 단언이 「정확히 넷」 에서 「앞 에픽 넷 + 허용된 뒤 에픽 Key, 5개 이하」 로 넓어졌다. 허용 Key 밖의 덩어리가 끼면 여전히 red 다.
- graphify skip 사유: 고친 파일이 모두 인수 시험 경로라 공용 export 심볼 수정이 없다. `head-checks.ts` 에 더한 export 셋은 신규이고 같은 디렉토리 두 파일만 쓴다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static Grep 0줄. V2 충족 · integration base 915건 중 실패 30, head 실패 29. 이 에픽 TC 실패 28건 집합이 같다. 앞 에픽 실패는 base·head 모두 `TC-epic-20261102-040` 하나(base 부터 red, 처리방침 개정일 문구). `TC-seo-geo-aeo-011` 은 base 에서 5,026ms 시간 초과로 실패하고 head 에서 통과(간헐). V3·V5 충족 · PR 본문 표. V4 충족 · 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=5`(typecheck 포함) | skip(인수 시험 경로만 고침) | 해당 없음 · 새 판정 코드를 쓰지 않고 기존 시험 기대값 출처만 바꿨다. 고친 단언은 base 에서도 green 이어야 하는 것이 V2 다 | 테스트: 새 시험 없음. 고친 시험 파일 `integration_test/acceptance/result-expectation-gap/page-order.test.ts`(TC-001·003, 결함 종류: 화면 동작 판정 기대값 출처), `integration_test/acceptance/result-expectation-gap/page-chunks.test.ts`(TC-035, 결함 종류: 경계값 상한 유지·기대 덩어리 수 출처), `integration_test/acceptance/result-expectation-gap/env.test.ts`(`env:` 21건, 결함 종류: null 빈값·필수 칸 채움), 지원 모듈 `head-checks.ts`·`fortune-calendar/support/b27-reading-source.ts`(TC-088 등이 씀)<br>테스트 이름: 바꾸지 않음(TC-ID 앞머리 유지)<br>케이스 판단: 덩어리 상수에 시기 덩어리가 없을 때(지금)는 실행으로, 있을 때는 상수 읽기 분기로 덮는다<br>주석 문체: 새 주석은 행위자와 까닭을 적은 평서문 |

## N. Notes

- 탐색: 여섯 디렉토리에서 유형 이름·유형 키·특징 문장·itemKey 를 글자로 박은 단언은 0건이었다. 깨질 후보는 골든 비교 넷(판정 요약 남은 위험)이다. 반응 묶음의 「마지막 자식」 같은 배치 단언도 0건이다. 반응 항목 수 시험은 이미 `03.reaction_item` Key 요소만 센다(`page-content.test.ts:192`, `page-creator-only.test.ts:137`).
- `env.test.ts` 의 `variant` 통째 비교(179행)는 기대값이 같은 `base` 를 펼쳐 만들어 새 칸이 양쪽에 같이 들어간다. 그래서 `toMatchObject` 로 바꾸지 않았다.
