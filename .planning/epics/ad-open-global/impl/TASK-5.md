---
doc-type: impl
epic-key: ad-open-global
task-id: TASK-5
created: 2026-11-18
status: done
---

# Impl: TASK-5 jsdom 결과 시드에 시각과 성별을 넣는다(시험 수정)

## 판정 요약

- 지금 판정할 것: 없음. 테스트 계획을 바꾸지 않고 시험 지원 파일의 시드 값만 채웠다.
- 작은 변경 예외: 바꾼 파일이 시험 지원 파일 하나와 이 문서뿐이라 impl-plan·impl-worker subagent 없이 워커 세션이 직접 고쳤다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- 원 task: TASK-3(PR #659). 이 worktree 는 `origin/feat/ad-open-global-TASK-3`(c86c0cd8)에서 잘랐고 PR base 도 그 가지다.
- 결제 화면(luck-deep)은 성별 없는 결과를 결과 화면으로 돌려보낸다(`impl/TASK-0d.md` 41줄 「결제 화면(luck-deep)이 성별 없는 결과를 결과 화면으로 돌려보내서 시드에 성별·시각을 넣는다」, node 루트 시드는 이미 그렇게 한다). 구현 코드는 읽지 않았다.
- 넣은 값은 node 루트 `integration_test/acceptance/ad-open-global/support/helpers.ts` 의 시드와 같다(본인 `08:30`·`female`). 궁합의 둘째 결과는 같은 파일의 상대(`PARTNER`)처럼 `male` 로 두었다. 개인정보 대조 글(`PII`)의 생년월일·이름은 그대로다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 |
|---|---|---|
| `test/acceptance/ad-open-global/support/subjects.ts` | 수정 | `seedSubject` 가 만드는 결과 입력에 `time`·`gender` 를 넣는다 |
| `.planning/epics/ad-open-global/impl/TASK-5.md` | 신규 | 이 문서 |

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | jsdom 결과 시드에 시각과 성별을 넣는다 | 위 두 파일 | 게이트 래퍼 `--only` 로 jsdom 인수 시험 네 파일 green, 전체 게이트 green |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 |
|---|---|---|---|
| V1 | 1 | static | 바꾼 줄마다 따른 계획 원문 줄을 6절에 적는다 |
| V2 | 1 | integration | 게이트 래퍼로 `task3-offer.test.tsx` 3건 통과 |
| V3 | 1 | static | `git diff --stat origin/feat/ad-open-global-TASK-3` 가 두 파일뿐 |

## 5. 리스크·트레이드오프

- 같은 시드를 쓰는 jsdom 시험(`task2-panel`·`task2-events`·`env`)도 함께 돌려 green 인 것을 봤다. 시드 결과에 칸이 늘었을 뿐 아이디·생년월일·이름은 그대로라 그 시험의 기대값에 닿지 않는다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1·V2·V3 | 쓰지 않음(시험 지원 파일 하나) | 시각·성별을 Edit 로 임시로 뺀 같은 명령에서 (1) 이 `TC-002 (1) luck-deep 결제 화면 주소 pay 렌더가 던지지 않는지 Error: NEXT_REDIRECT: expected false to be true` 로 red(1 failed, 2 passed). 되돌린 뒤 green | `test/acceptance/ad-open-global/task3-offer.test.tsx` TC-ad-open-global-002 (1)·(2)·(3) |

- V1 바꾼 줄과 따른 계획 원문:
  - `input: { date: …, time: "08:30", gender }` (`seedSubject` 의 `reading`) — `context/TASK-0d.md` 34줄 「결과 시드: `seedSubject({ product, birth, name, place, locale })` 는 앞 에픽 시험이 결과·궁합을 만드는 길 … 로 개인 결과(luck-deep)나 궁합 결과(match-deep)를 하나 만들고 ID 를 낸다」와 `context/TASK-3.md` 76줄 「같은 네 경우를 `mode: 'pay'` 로도 렌더해」·77줄 「결제 모드로 렌더한 같은 네 화면의 `bodyText` 에는 `PRICE_RE` 일치가 1개 이상이다」. 결제 모드 결제 화면이 그려지려면 시드 결과가 앞 에픽이 만드는 결과처럼 성별을 가져야 한다.
  - `SeededReading.input` 타입에 `time`·`gender` 를 더했다 — 위 줄을 받치는 타입이다.
  - 단언·기대값은 한 줄도 바꾸지 않았다.
- V2: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/ad-open-global-TASK-3 --only test/acceptance/ad-open-global/task3-offer.test.tsx` → `GATE_PARTIAL_RESULT=green checks=1`. 같은 래퍼에 jsdom 인수 시험 네 파일(`env`·`task2-events`·`task2-panel`·`task3-offer`)을 `--only` 로 주어 → `GATE_PARTIAL_RESULT=green checks=1 files=4`. 전체 게이트 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/ad-open-global-TASK-3` → `GATE_VERIFY_RESULT=green checks=5`. 골든은 이 에픽에 없다.
- V3: 변경 파일은 2절 두 파일뿐이다.

## N. Notes

- 원 task 의 V 판정은 TASK-3 의 다시 돈 검증이 한다.
