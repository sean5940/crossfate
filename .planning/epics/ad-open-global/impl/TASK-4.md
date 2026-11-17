---
doc-type: impl
epic-key: ad-open-global
task-id: TASK-4
created: 2026-11-18
status: done
---

# Impl: TASK-4 TC-ad-open-global-009 (4) 에서 영어 언어를 켠다(시험 수정)

## 판정 요약

- 지금 판정할 것: 없음. 테스트 계획을 바꾸지 않고 시험 안 환경 설정만 더했다.
- 작은 변경 예외: 바꾼 파일이 시험 하나와 이 문서뿐이라 impl-plan·impl-worker subagent 없이 워커 세션이 직접 고쳤다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- 원 task: TASK-2(PR #656). 이 worktree 는 `origin/feat/ad-open-global-TASK-2`(4f0d1055)에서 잘랐고 PR base 도 그 가지다.
- 광고 요청 처리기는 켜진 언어만 받는다(`impl/TASK-0a.md` 26줄: `ENABLED_LOCALES` 에 en 이 없으면 en 요청은 400 `invalid_input`, en 으로 처리기를 부르는 시험은 `ENABLED_LOCALES=ko,en` 을 켠다). 구현 코드는 읽지 않았다.
- (5) 의 영어 단계는 GA4 요청 0 만 단언하고 지금도 통과해 손대지 않았다(task 2절 목록은 (4) 뿐이다).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 |
|---|---|---|
| `test/acceptance/ad-open-global/task2-events.test.tsx` | 수정 | (4) 머리에서 `vi.stubEnv("ENABLED_LOCALES", "ko,en")`, `afterEach` 에서 `vi.unstubAllEnvs()` |
| `.planning/epics/ad-open-global/impl/TASK-4.md` | 신규 | 이 문서 |

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | TC-009 (4) 에서 영어 언어를 켠다 | 위 두 파일 | 게이트 래퍼 `--only` 로 대상 시험 green, 전체 게이트 green |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 |
|---|---|---|---|
| V1 | 1 | static | 바꾼 줄마다 따른 계획 원문 줄을 6절에 적는다 |
| V2 | 1 | integration | 게이트 래퍼로 `task2-events.test.tsx` 4건 통과 |
| V3 | 1 | static | `git diff --stat origin/feat/ad-open-global-TASK-2` 가 두 파일뿐 |

## 5. 리스크·트레이드오프

- `vi.unstubAllEnvs()` 를 `afterEach` 맨 앞에 둬 다른 시험으로 en 켜짐이 새지 않게 했다. 테스트 계획 4절 「환경 값」은 `ENABLED_LOCALES` 를 CI job 환경에 넣지 말라고 했을 뿐 시험 안에서 켜는 것은 막지 않는다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1·V2·V3 | 쓰지 않음(시험 한 파일) | 고치기 전 같은 명령에서 (4) 가 `TC-009 (4) 광고 없음 뒤 reward_ad_unavailable 수: expected [] to have a length of 1 but got +0` 로 red(1 failed, 3 passed) | `test/acceptance/ad-open-global/task2-events.test.tsx` TC-ad-open-global-009 (4) |

- V1 바꾼 줄과 따른 계획 원문:
  - `vi.stubEnv("ENABLED_LOCALES", "ko,en")` ((4) 머리) — `context/TASK-2.md` 95줄 「(4) `RewardUnlockScreen`(match-deep, `locale: 'en'`, 드라이버 `'no_fill'`)을 렌더하고 … `02.watch_button` 을 누르고 `02.retry_button` 을 누른다」와 96줄 「(4) … `reward_ad_unavailable` 1건 `{ product: 'match-deep', locale: 'en', reason: 'no_fill' }`」. 영어 요청이 서버에서 받아져야 이 관측이 선다. 켜는 자리는 `context/TASK-0d.md` 62줄 「환경 값: … `ENABLED_LOCALES` … 를 CI job 환경에 넣지 않는다」에 맞춰 시험 안으로 했다.
  - `vi.unstubAllEnvs()` (`afterEach`) — 같은 62줄. 시험 밖으로 환경 값이 새지 않게 되돌린다.
  - 단언·기대값은 한 줄도 바꾸지 않았다.
- V2: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/ad-open-global-TASK-2 --only test/acceptance/ad-open-global/task2-events.test.tsx` → `GATE_PARTIAL_RESULT=green checks=1`. 전체 게이트 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/ad-open-global-TASK-2` → `GATE_VERIFY_RESULT=green checks=5`. 골든은 이 에픽에 없다.
- V3: 변경 파일은 2절 두 파일뿐이다.

## N. Notes

- 원 task 의 V 판정은 TASK-2 의 다시 돈 검증이 한다.
