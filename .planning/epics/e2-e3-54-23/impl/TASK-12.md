<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-06
last-reviewed: 2026-11-06
status: draft
epic-key: e2-e3-54-23
task-id: TASK-12
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/tasks/TASK-12.md
related:
  - .planning/epics/e2-e3-54-23/context/TASK-1.md
  - .planning/epics/e2-e3-54-23/context/TASK-2.md
  - .planning/epics/e2-e3-54-23/tasks/TASK-11.md
supersedes: null
superseded-by: null
---

# Impl: TASK-12 TASK-11 을 막은 앞 에픽 렌더 골든을 E2·E3 새 정의로 다시 뽑는다

## 판정 요약

- 만드는 것: TASK-11 PR 가지(`feat/e2-e3-54-23-TASK-11`, 0228c7f4) 위에서 앞 에픽 골든 HTML 20개를 `vitest -u` 로 다시 뽑는다. 시험 코드(단언·TC-ID·비교 범위)는 한 줄도 바꾸지 않는다.
- 지금 판정할 것: 없음. 골든 차이는 유형 이름 앞말과 E2·E3 로 고른 특징 문장(`ux.result_expectation_gap.02.section_sentence`)뿐이다. 올해 운세 요약 줄·6축 점수·구매 본문·마크업 구조는 그대로다(3절 차이 표).
- 남은 위험: 결과 골든은 소유 쿠키 없는 렌더라 TASK-5 가 `timing_block` 마크업을 더하면 다시 red 가 된다(TASK-1 구현 문서 판정 요약과 같은 위험). 그때는 새 시험 수정 task 로 다시 뽑는다. 태스크 2절 목록에는 시험 파일 넷만 적혔고 골든 HTML 파일은 적히지 않았다. 「골든을 다시 뽑는다」 가 목적이라 각 시험의 `__golden__` 파일을 그 시험 몫으로 보고 바꿨다(가정).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- 근거 원문(테스트 계획·ADR 사본):
  - `context/TASK-1.md` 2절 ADR-0026 2.8 둘째 줄: 「2026-09-06 고정에 기대던 fortune-calendar·result-expectation-gap 시험은 2.4 의 시험 상수를 인자로 넘긴다. 유형·문장 단언은 새 정의로 다시 뽑는다. 단언이 보는 AC 의 뜻은 바꾸지 않는다.」 <!-- style-exempt: 원문 인용 -->
  - `context/TASK-1.md` 3절 ADR-0028 7절 CIC-0002: 「… E2·E3 정의 변경으로 result-expectation-gap·fortune-calendar·epic-20261102 인수 시험의 반응 항목 개수·덩어리 수·유형 단언이 깨지면 이 에픽 task PR 이 그 시험을 새 정의에 맞춰 고친다. 고친 시험의 TC-ID 앞머리는 바꾸지 않고 단언이 보는 AC 의 뜻도 바꾸지 않는다(ADR-0026 2.8).」 <!-- style-exempt: 원문 인용 -->
  - `context/TASK-1.md` 4절 테스트 계획 5절 마지막 줄: 「궁합·그룹·OG 이미지의 유형 이름: 이름 글은 새 정의로 바뀔 수 있다.」 <!-- style-exempt: 원문 인용 -->
  - `context/TASK-2.md` 2.8 첫 줄: 「E2·E3 판정이 바뀌어 유형과 고른 문장이 달라진다. … 고르는 규칙을 바꾼 것은 다시 쓰기가 아니라 이 에픽의 정의 변경이다.」 <!-- style-exempt: 원문 인용 -->
- seo-geo-aeo 는 ADR-0028 7절의 에픽 목록(result-expectation-gap·fortune-calendar·epic-20261102)에 이름이 없다. ADR-0026 2.8 의 「유형·문장 단언은 새 정의로 다시 뽑는다」 와 테스트 계획 5절의 유형 이름 줄이 에픽을 가리지 않고 같은 원인(E2·E3 정의 변경)을 다루므로 같은 처리로 봤다(가정).
- 각 골든 시험의 「이 에픽 전 렌더와 같다」 는 렌더 구조와 단계 닫힘·비한국어 숨김이 바뀌지 않았다는 뜻이다. 다른 단언(단계 Key 없음, 두 시각이 같음, 요약 줄 연도, 체계 비교가 접힘 안)은 그대로 두고 통과한다. 골든 글만 새 정의를 따른다.
- 구현 코드는 읽지 않았다. 바뀐 글이 어느 Key 아래인지는 골든 HTML 의 `data-ux-key` 로만 봤다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `test/acceptance/fortune-calendar/__golden__/match-m-fc-x.closed.html`·`result-r-x.closed.html` | 다시 뽑음 | TC-fortune-calendar-025 골든 | `-u` 실행 |
| `test/acceptance/fortune-calendar/__golden__/<로캘>.match.html`·`<로캘>.result.html`(en·ja·zh-hant·zh-hans·th·vi·id·ar, 16개) | 다시 뽑음 | TC-fortune-calendar-050 골든. TC-fortune-calendar-051 이 같은 파일을 읽기만 한다 | `-u` 실행 |
| `test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html`·`private-match.ko.html` | 다시 뽑음 | TC-seo-geo-aeo-010 골든. `private-invite.ko.html` 은 차이가 없어 그대로다 | `-u` 실행 |
| `.planning/epics/e2-e3-54-23/impl/TASK-12.md` | 새로 씀 | 이 문서 | - |

시험 파일 넷(`golden-closed-phase.test.tsx`·`golden-non-korean.test.tsx`·`non-korean-hidden.test.ts`·`golden-private.test.ts`)은 바꾸지 않았다.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 앞 에픽 렌더 골든 20개를 E2·E3 새 정의로 다시 뽑음 | 2절 골든 20개 + 이 문서 | 대상 시험 넷 단독 실행, 게이트 래퍼 |

골든 차이(단어 단위 `git diff --word-diff`):

| 골든 | 바뀐 글 | 자리(`data-ux-key`) |
|---|---|---|
| 궁합 골든(ko closed·8개 로캘) | 두 사람 유형 이름 앞말(ko 「알쏭달쏭한」 → 「그때그때 다른」, en 「Double」 → 「Layered」 등) | 유형 카드 이름 |
| 결과 골든(ko closed·8개 로캘·seo private-result) | 유형 이름 앞말, E2·E3 로 고른 특징 문장 2~3개가 새 정의의 문장으로 바뀌고 문장 하나가 빠짐 | `ux.result_expectation_gap.02.section_sentence` |
| seo private-match | 유형 이름 앞말 | 유형 카드 이름 |

올해 운세 요약 줄(`fortune_summary_line`)·마크업 구조·클래스·주소는 차이가 없다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | 바꾼 골든마다 따른 계획 원문 줄을 1절과 6절에 적는다 | 1절 원문 인용 넷, PR 본문 확인 기록 |
| V2 | 1 | integration | 게이트 래퍼 `--only` 로 대상 시험 넷 실행 | 6절 결과 줄 |
| V3 | 1 | static | `git diff --name-only origin/feat/e2-e3-54-23-TASK-11...HEAD` | 2절 골든과 이 문서만 나온다 |

## 5. 리스크·트레이드오프

- 골든을 통째로 다시 뽑아 렌더의 다른 회귀까지 묻힐 수 있다. 단어 단위 차이를 모두 훑어 유형 이름 앞말과 특징 문장 밖의 차이가 없음을 확인했다(3절 표).
- 결과 페이지의 고른 특징 문장 수가 하나 줄었다. 고르는 규칙이 바뀐 결과이고 ADR-0026 2.8 이 「다시 쓰기가 아니라 정의 변경」 으로 다룬다. 문장 개수 판정은 TASK-11 의 문장 고르기 골든(`selection-base.json`)이 맡는다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · 골든마다 따른 원문: 유형 이름 앞말은 ADR-0026 2.8 둘째 줄 「유형·문장 단언은 새 정의로 다시 뽑는다」 와 테스트 계획 5절 「궁합·그룹·OG 이미지의 유형 이름: 이름 글은 새 정의로 바뀔 수 있다」, 특징 문장은 ADR-0026 2.8 첫 줄 「E2·E3 판정이 바뀌어 유형과 고른 문장이 달라진다」 와 ADR-0028 7절 CIC-0002 「E2·E3 정의 변경으로 … 유형 단언이 깨지면 이 에픽 task PR 이 그 시험을 새 정의에 맞춰 고친다」(사본 `context/TASK-1.md` 2·3·4절, `context/TASK-2.md` 2.8). V2 충족 · 다시 뽑기 전 같은 네 시험이 TASK-11 가지 0228c7f4 에서 모두 red(골든 불일치 3, TC-051 「골든과 다르다」 32건). `corepack pnpm exec vitest run -u <골든 시험 셋>` 으로 스냅숏 20개 갱신 뒤 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/e2-e3-54-23-TASK-11 --only <네 시험>` → `GATE_PARTIAL_RESULT=green checks=1 sha=0228c7f4 files=4`. 전체 게이트는 PR 본문 확인 기록에 적는다. V3 충족 · 변경 경로가 골든 20개와 이 문서뿐 | skip(골든 HTML 만 바꿈) | 확인함 · 다시 뽑기 전 같은 가지에서 네 시험이 red 였다(위 V2) | 테스트: 새 시험 없음. 다시 뽑은 골든의 시험 `test/acceptance/fortune-calendar/golden-closed-phase.test.tsx`(TC-fortune-calendar-025, 결함 종류: 렌더 골든 기대값), `test/acceptance/fortune-calendar/golden-non-korean.test.tsx`(TC-fortune-calendar-050, 결함 종류: 렌더 골든 기대값), `integration_test/acceptance/fortune-calendar/non-korean-hidden.test.ts`(TC-fortune-calendar-051, 위 골든을 읽기만 함), `test/acceptance/seo-geo-aeo/golden-private.test.ts`(TC-seo-geo-aeo-010, 결함 종류: 렌더 골든 기대값)<br>테스트 이름: 바꾸지 않음(TC-ID 앞머리 유지)<br>케이스 판단: 시험 코드를 바꾸지 않아 덮는 경우도 그대로다<br>주석 문체: 주석을 더하지 않음 |

## N. Notes

- 구현 흐름의 impl-plan·impl-worker subagent 를 띄우지 않았다. 바꾸는 것이 `vitest -u` 가 쓰는 골든 파일뿐이라 메인이 직접 돌리고 차이를 훑었다.
