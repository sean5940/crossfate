<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-03
last-reviewed: 2026-11-03
status: draft
epic-key: result-expectation-gap
task-id: TASK-16
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/tasks/TASK-16.md
related:
  - .planning/epics/result-expectation-gap/tasks/TASK-5.md
supersedes: null
superseded-by: null
---

# Impl: TASK-16 결과 페이지 새 배치로 깨진 다른 에픽 인수 시험의 위치 단언만 새 배치에 맞춘다

## 판정 요약

- 만드는 것: TASK-5 머지(`02494c75`, PR #320) 뒤 새로 깨진 다른 에픽 인수 시험은 `TC-global-launch-023` 의 결과 쪽 `it` 하나뿐이다. 새 배치가 유료 안내 자리(`ux.global_launch.02.offer_area`)를 `ux.result_expectation_gap.01.paid_slot` 에 싸서 무료 결과 구획(`ux.global_launch.02.free_result`) 안 운세 요약 바로 뒤에 둔다. 안내 자리는 나라마다 다르게 그리는 것이 맞다(DE·GB 결제 불가 안내, US·JE 가격·버튼). 그래서 무료 결과 구획 HTML 비교가 두 가지로 갈렸다. 비교 전에 구획 사본에서 안내 자리를 걷어 내도록 바꾼다.
- 지금 판정할 것: 없음. 고친 단언은 문서 안 위치(무엇이 무엇 안에 있나) 하나이고 Key·문구·시험 이름은 그대로다.
- 고치지 않은 것: 기준 커밋(TASK-5 머지 첫 부모 `16ebefee`)에서 이미 red 이던 다른 에픽 시험은 task 2절 제외 항목이라 손대지 않았다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- A1: 원인은 렌더 HTML 로만 확인했다(QA 규칙상 구현 코드를 읽지 않는다). 임시 탐침 시험으로 DE·US 결과 페이지의 `02.free_result` 안 Key 목록을 뽑았다. 두 나라의 차이는 `02.offer_area` 안쪽(DE `eu_unavailable_notice`, US `offer_price`·`buy_button`)뿐이었다. 탐침은 커밋하지 않고 지웠다.
- A2: TC-023 이 보는 AC 는 「무료 결과는 접속 나라와 상관없이 같다」 이다. 유료 안내 자리는 무료 결과가 아니고 나라별 차이는 024·025 가 따로 단언한다. 그 자리를 뺀 나머지가 같다는 단언은 AC 의 뜻을 바꾸지 않는다.
- A3: 걷어 내는 기준은 global-launch Key(`02.offer_area`) 하나로 둔다. 이 에픽 Key(`01.paid_slot`)를 다른 에픽 시험에 들이지 않는다. 빈 `01.paid_slot` 감싸개는 나라와 상관없이 같아서 비교에 남아도 된다.
- A4: 새 배치 전에는 안내 자리가 무료 결과 구획 밖에 있어 걷어 낼 것이 없다. 같은 시험이 옛 배치에서도 같은 판정을 낸다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 |
|---|---|---|
| `integration_test/acceptance/global-launch/offer-area.test.ts` | 수정 | TC-023 결과 쪽 비교에서 `02.offer_area` 를 걷어 낸 무료 결과 구획을 쓴다 |
| `.planning/epics/result-expectation-gap/impl/TASK-16.md` | 새로 씀 | 이 문서 |

손대지 말 것: `apps/web/**`·`packages/**`·CI·공유 설정, `**/result-expectation-gap/**` 인수 시험, fortune-calendar 시험의 `process.env.ENABLED_LOCALES` 대입 줄.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | TC-global-launch-023 무료 결과 구획 비교에서 안내 자리를 뺀다 | `offer-area.test.ts`, 이 문서 | offer-area 5건 green, 인수 시험 전체 비교, 게이트 래퍼 green |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 |
|---|---|---|---|
| V1 | 1 | integration | `16ebefee` 와 PR head 에서 `corepack pnpm test test/acceptance integration_test/acceptance` 를 돌려 기준에서 green 이던 이 에픽 밖 시험이 head 에서 모두 green |
| V2 | 1 | static | PR 본문 표(파일·시험 이름·전후 줄·AC·근거) |
| V3 | 1 | static | diff 경로가 `integration_test/acceptance/global-launch/offer-area.test.ts` 와 이 문서뿐, `it(` 이름 변경 0, `.skip/.todo/.only` 새 줄 0, `ENABLED_LOCALES` 대입 줄 변경 0 |
| V4 | 1 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/result-expectation-gap` green |

## 5. 리스크·트레이드오프

- 안내 자리 안에 나라와 상관없어야 할 무료 내용이 들어가면 이 시험은 그 차이를 보지 못한다. 지금 안내 자리 안 Key 는 제목·가격·버튼·결제 불가 안내뿐이라 무료 결과가 아니다.
- 공용 심볼 변경 없음. 도우미는 시험 파일 안 지역 함수다. graphify skip.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · integration(PR 본문 확인 기록의 두 실행 실패 목록). V3 충족 · static. V4 충족 · 게이트 래퍼 green | skip: 시험 파일 지역 함수만 | 고치기 전 head 에서 `한 결과를 네 나라에서 연 무료 결과 구획의 종류 수: expected 2 to be 1` 로 red 였다 | - 테스트: integration_test/acceptance/global-launch/offer-area.test.ts ← V1 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1<br>- 테스트 이름: 제목 5개 대조, 바뀐 것 없음<br>- 케이스 판단: 결과 쪽 `it` 하나의 비교 대상만 바꿨다. offer-area 5건 통과<br>- 주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- ADR-0016 N절 「다른 에픽 화면 자리」 답이 (b)·(c) 로 오면 fortune-calendar 시험을 다시 본다. 지금 그 시험들은 기준 커밋에서 이미 red 라 이 판에서는 건드리지 않았다.
