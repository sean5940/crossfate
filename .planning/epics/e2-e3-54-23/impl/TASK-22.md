<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-10
last-reviewed: 2026-11-10
status: draft
epic-key: e2-e3-54-23
task-id: TASK-22
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/tasks/TASK-22.md
  - .planning/epics/e2-e3-54-23/context/TASK-22.md
  - .planning/epics/e2-e3-54-23/context/TASK-19.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-22 진입 금액 심볼과 진입 관측 칸 둘을 스텁으로 둔다

## 판정 요약

**CR/blocked 판정: 해당 없음. 이 task 는 진행할 수 있다.**

- 만드는 것
  - `apps/web/components/result-layout/timing-messages.ts`: `luckDeepEntryPriceLabel(offer: Extract<SaleOffer, { kind: "sell" }>, locale: AppLocale): string` 을 더했다. 스텁은 빈 글을 낸다. `SaleOffer` 는 `apps/web/server/global-launch/sale-offer.ts` 에서 `import type` 으로만 읽는다.
  - `apps/web/test-support/luck-deep-entry-flow.ts`: `LuckDeepEntryObservation` 에 필수 칸 `entryPriceLabel: string | null`·`salePriceLabel: string | null` 을 더하고 `followLuckDeepEntryForTest` 스텁 반환에 둘 다 `null` 을 넣었다.
- 지금 판정할 것: 없음. `sale-offer.ts` 에는 `server-only` 표지가 없고 타입만 읽어 번들에 들어가지 않는다. task 3절의 `spec_gap` 조건(타입을 읽을 수 없는 Source 사정)은 나오지 않았다.
- 손대지 않은 것: `luckDeepEntryLabel`·`getTimingMessages`·두 상수 스텁, 옛 선택 칸(`entry?`·`opened?`·`product?`·`subjectId?`)과 `CheckoutScreenObservation`.
- 남은 위험: 없음.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- A1: 쓰지 않는 인자는 같은 파일의 기존 스텁처럼 `void` 로 받는다(task 2절).
- A2: 관측 객체를 통째로 견주는 인수 시험은 없다. V3 로 base 와 PR 의 통과·실패 표가 같은지 본다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/components/result-layout/timing-messages.ts` | 수정 | 진입 금액 스텁 | ADR-0027 6절 |
| `apps/web/test-support/luck-deep-entry-flow.ts` | 수정 | 관측 칸 둘 | ADR-0027 6절 |

**손대지 말 것**: 인수 시험 경로, 결과 페이지, `assemble.ts`, `LuckDeepEntry`, `luck-deep-checkout-href.ts`.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 진입 금액 심볼과 관측 칸 스텁 | 위 두 파일, 이 문서 | V1~V4 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | 래퍼 전체 게이트 | 다섯 명령 모두 종료 코드 0 |
| V2 | 1 | static | task V2 의 `rg` 두 줄 | 함수 한 줄, 칸 이름마다 두 줄 |
| V3 | 1 | integration | base 와 PR 인수 시험 JSON 리포트를 시험 이름으로 견줌 | 두 표가 같다 |
| V4 | 1 | static | `git diff --name-only origin/epic/e2-e3-54-23...HEAD` | 허용 경로뿐 |

## 5. 리스크·트레이드오프

- 스텁이라 동작이 없다. TASK-23 의 새 판 TC-017 은 `salePriceLabel` 이 `null` 이라 금액 머리 단언에서 assertion 으로 실패하고 TASK-24 가 몸체를 채운다.
- `timing-messages.ts` 가 서버 디렉터리 모듈의 타입을 읽게 됐다. `import type` 이라 런타임 의존은 생기지 않는다(빌드 green).

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static 래퍼 전체 게이트 `GATE_VERIFY_RESULT=green`(첫 회차)<br>V2 충족 · static `luckDeepEntryPriceLabel` 33번 줄, `entryPriceLabel` 32·66번 줄, `salePriceLabel` 34·67번 줄<br>V3 충족 · integration base(epic root `bbf4e22e`, 별도 detached worktree)와 PR 모두 921건 중 910 통과·11 실패, 실패 testcase 이름 열한 개가 같다<br>V4 충족 · static 허용 경로 셋뿐 | 새 export 는 호출자 0(TASK-23·24 가 처음 쓴다). 관측 꼴에 필수 칸이 늘었으나 이 꼴을 만드는 곳은 스텁 반환 하나라 타입 검사가 통과했다 | 해당 없음 · 스텁 꼴만 더해 동작을 바꾸지 않았다 | 테스트: 새로 쓴 시험 없음(스텁 task)<br>주석 문체: 직역·의인화 0건 |

### V3 인수 시험 실패 목록 (base·PR 같음)

- TASK-6 luck-deep 진입 TC-e2-e3-54-23-017 두 건, TC-e2-e3-54-23-019
- TASK-7 결과 흐름 TC-e2-e3-54-23-018, 028, 029
- TASK-7 이벤트 컴포넌트 TC-e2-e3-54-23-022, 023, 025, 026
- TC-epic-20261102-040 ko 처리방침 골든

## N. Notes
