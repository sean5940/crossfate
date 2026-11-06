<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-06
last-reviewed: 2026-11-06
status: draft
epic-key: e2-e3-54-23
task-id: TASK-13
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/tasks/TASK-13.md
related:
  - .planning/epics/e2-e3-54-23/context/TASK-3.md
  - .planning/epics/e2-e3-54-23/context/TASK-1.md
  - .planning/epics/e2-e3-54-23/tasks/TASK-3.md
  - .planning/epics/e2-e3-54-23/impl/TASK-12.md
supersedes: null
superseded-by: null
---

# Impl: TASK-13 TASK-3 을 막은 앞 에픽 렌더 골든을 다시 쓴 E3 문장으로 다시 뽑는다

## 판정 요약

- 만드는 것: TASK-3 PR 가지(`feat/e2-e3-54-23-TASK-3`, cabd3e70) 위에서 앞 에픽 골든 HTML 2개(`result-r-x.closed.html`·`en.result.html`)를 `vitest -u` 로 다시 뽑는다. 시험 코드(단언·TC-ID·비교 범위)는 한 줄도 바꾸지 않는다.
- 지금 판정할 것: 없음. 골든 차이는 E3 음수 부호로 고른 특징 문장 두 개(ko·en 같은 자리)뿐이다. 유형 이름·올해 운세 요약 줄·마크업 구조는 그대로다(3절 차이 표).
- 남은 위험: 결과 골든은 소유 쿠키 없는 렌더라 뒤 task 가 결과 본문 마크업을 더하면 다시 red 가 된다(TASK-12 와 같은 위험). 태스크 2절 목록에는 시험 파일 셋만 적혔고 골든 HTML 파일은 적히지 않았다. 「-u 로 다시 뽑는다」 가 목적이라 각 시험의 `__golden__` 파일을 그 시험 몫으로 보고 바꿨다(TASK-12 와 같은 가정).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- 근거 원문(테스트 계획·ADR 사본):
  - `context/TASK-3.md` 2절 ADR-0026 2.5 둘째 줄: 「E2·E3 의 나머지 특징 문장(`packages/narrate/src/profile.ts:196-205` 자리)은 2.2·2.3 의 뜻으로 다시 쓴다. E2 는 구간마다 하나, E3 는 부호마다 하나다.」 <!-- style-exempt: 원문 인용 -->
  - `context/TASK-3.md` 2절 끝 요지: 「E3 는 「피는 흐름의 꼴」 이고 양수는 「갈수록 넓어지는 흐름」, 음수는 「일찍 다진 것을 지키는 흐름」 이다.」 <!-- style-exempt: 원문 인용 -->
  - `context/TASK-1.md` 19줄 ADR-0026 2.8: 「2026-09-06 고정에 기대던 fortune-calendar·result-expectation-gap 시험은 2.4 의 시험 상수를 인자로 넘긴다. 유형·문장 단언은 새 정의로 다시 뽑는다. 단언이 보는 AC 의 뜻은 바꾸지 않는다.」 <!-- style-exempt: 원문 인용 -->
  - `context/TASK-1.md` 25줄 ADR-0028 7절 CIC-0002: 「… E2·E3 정의 변경으로 result-expectation-gap·fortune-calendar·epic-20261102 인수 시험의 반응 항목 개수·덩어리 수·유형 단언이 깨지면 이 에픽 task PR 이 그 시험을 새 정의에 맞춰 고친다. 고친 시험의 TC-ID 앞머리는 바꾸지 않고 단언이 보는 AC 의 뜻도 바꾸지 않는다(ADR-0026 2.8).」 <!-- style-exempt: 원문 인용 -->
- 원 task 명세 `tasks/TASK-3.md` 2절이 E2·E3 특징 문장을 ko·en 에서 다시 쓰라고 하고 위 계획 원문도 같은 새 동작을 말한다. 계획과 원 task 명세가 어긋나지 않는다.
- 각 골든 시험의 「이 에픽 전 렌더와 같다」 는 렌더 구조와 단계 닫힘·비한국어 숨김이 바뀌지 않았다는 뜻이다. 다른 단언은 그대로 두고 통과한다. 골든 글만 새 문장을 따른다.
- 구현 코드는 읽지 않았다. 바뀐 글이 어느 Key 아래인지는 골든 HTML 의 `data-ux-key` 로만 봤다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `test/acceptance/fortune-calendar/__golden__/result-r-x.closed.html` | 다시 뽑음 | TC-fortune-calendar-025 골든 | `-u` 실행 |
| `test/acceptance/fortune-calendar/__golden__/en.result.html` | 다시 뽑음 | TC-fortune-calendar-050 골든. TC-fortune-calendar-051 이 같은 파일을 읽기만 한다 | `-u` 실행 |
| `.planning/epics/e2-e3-54-23/impl/TASK-13.md` | 새로 씀 | 이 문서 | - |

시험 파일 셋(`golden-closed-phase.test.tsx`·`golden-non-korean.test.tsx`·`non-korean-hidden.test.ts`)은 바꾸지 않았다. 다른 로캘 골든과 궁합 골든은 `-u` 뒤에도 차이가 없었다.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 앞 에픽 결과 골든 2개를 다시 쓴 E3 문장으로 다시 뽑음 | 2절 골든 2개 + 이 문서 | 대상 시험 셋 래퍼 `--only`, 전체 게이트 래퍼 |

골든 차이(단어 단위 `git diff --word-diff`):

| 골든 | 옛 글 | 새 글 | 자리(`data-ux-key`) |
|---|---|---|---|
| `result-r-x.closed.html`(ko) | 「실력을 쌓고 돈을 모으기 좋은 시기예요.」 「무리해서 넓히면 다음 몇 년이 버거워져요.」 | 「한번 자리 잡은 일과 사람을 오래 곁에 두고 깊이 가꿔요.」 「이것저것 벌이기보다 가진 것을 단단히 하는 쪽이 결과가 좋아요.」 | `ux.result_expectation_gap.02.section_sentence` |
| `en.result.html` | "It's a good stretch for growing your skills and your savings." "Push to expand now … next few years will feel heavy." | "Once a job or a person settles in, you keep them close and deepen the bond." "Strengthening what you already have works out better than starting many things." | `ux.result_expectation_gap.02.section_sentence` |

옛 글은 「시기」·「now」·「다음 몇 년」 같은 현재 국면 뜻이고 새 글은 ADR-0026 2.3 의 E3 음수 뜻(일찍 다진 것을 지킨다)이다. 문장 수는 그대로다. 유형 이름·올해 운세 요약 줄(`fortune_summary_line`)·마크업 구조·클래스·주소는 차이가 없다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | 바꾼 골든마다 따른 계획 원문 줄을 1절과 6절에 적는다 | 1절 원문 인용 넷, PR 본문 확인 기록 |
| V2 | 1 | integration | 게이트 래퍼 `--only` 로 대상 시험 셋 실행 | 6절 결과 줄 |
| V3 | 1 | static | `git diff --name-only origin/feat/e2-e3-54-23-TASK-3...HEAD` | 2절 골든과 이 문서만 나온다 |

## 5. 리스크·트레이드오프

- 골든을 통째로 다시 뽑아 렌더의 다른 회귀까지 묻힐 수 있다. 단어 단위 차이를 모두 훑어 E3 음수 문장 두 개 밖의 차이가 없음을 확인했다(3절 표).

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · 골든마다 따른 원문: 새 문장은 ADR-0026 2.5 「E2·E3 의 나머지 특징 문장은 2.2·2.3 의 뜻으로 다시 쓴다. … E3 는 부호마다 하나다」 와 2.3 요지 「음수는 일찍 다진 것을 지키는 흐름」(사본 `context/TASK-3.md` 2절), 골든 다시 뽑기는 ADR-0026 2.8 「유형·문장 단언은 새 정의로 다시 뽑는다」 와 ADR-0028 7절 CIC-0002 「E2·E3 정의 변경으로 … 깨지면 이 에픽 task PR 이 그 시험을 새 정의에 맞춰 고친다」(사본 `context/TASK-1.md` 19·25줄). V2 충족 · 다시 뽑기 전 같은 시험 셋이 TASK-3 가지 cabd3e70 에서 red(TC-025·TC-050 골든 불일치, TC-051 은 같은 en 골든과 다름). `corepack pnpm exec vitest run -u test/acceptance/fortune-calendar/golden-closed-phase.test.tsx test/acceptance/fortune-calendar/golden-non-korean.test.tsx` 로 스냅숏 2개 갱신 뒤 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/e2-e3-54-23-TASK-3 --only <세 시험>` → `GATE_PARTIAL_RESULT=green checks=1 sha=cabd3e70 files=3`. 전체 게이트는 PR 본문 확인 기록에 적는다. V3 충족 · 변경 경로가 골든 2개와 이 문서뿐 | skip(골든 HTML 만 바꿈) | 확인함 · 다시 뽑기 전 같은 가지에서 세 시험이 red 였다(위 V2) | 테스트: 새 시험 없음. 다시 뽑은 골든의 시험 `test/acceptance/fortune-calendar/golden-closed-phase.test.tsx`(TC-fortune-calendar-025, 결함 종류: 렌더 골든 기대값), `test/acceptance/fortune-calendar/golden-non-korean.test.tsx`(TC-fortune-calendar-050, 결함 종류: 렌더 골든 기대값), `integration_test/acceptance/fortune-calendar/non-korean-hidden.test.ts`(TC-fortune-calendar-051, 위 en 골든을 읽기만 함)<br>테스트 이름: 바꾸지 않음(TC-ID 앞머리 유지)<br>케이스 판단: 시험 코드를 바꾸지 않아 덮는 경우도 그대로다<br>주석 문체: 주석을 더하지 않음 |

## N. Notes

- 구현 흐름의 impl-plan·impl-worker subagent 를 띄우지 않았다. 바꾸는 것이 `vitest -u` 가 쓰는 골든 파일뿐이라 메인이 직접 돌리고 차이를 훑었다(TASK-12 선례).
