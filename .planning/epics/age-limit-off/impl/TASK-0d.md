<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-15
last-reviewed: 2026-11-15
status: draft
epic-key: age-limit-off
task-id: TASK-0d
input-docs:
  - .planning/epics/age-limit-off/brief.md
  - .planning/epics/age-limit-off/tasks/TASK-0d.md
  - .planning/epics/age-limit-off/context/TASK-0d.md
  - .planning/epics/age-limit-off/context/TASK-0a.md
  - .planning/epics/age-limit-off/context/TASK-1.md
  - .planning/epics/age-limit-off/context/TASK-2.md
  - .planning/epics/age-limit-off/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 인수 테스트 일곱·골든 셋·env 시험·epic-20261102 골든 TC 준비 줄

## 판정 요약

- 만드는 것: 인수 시험 일곱(TC-001~007)과 env 시험 둘, 원천 커밋(`bf5ee444`)에서 뽑은 골든 셋과 그 추출 스크립트, 제출 세계 도우미(`support/world.ts`·`world-db.ts`·`text.ts`), epic-20261102 TC-018·040 의 나이 문장 준비 줄이다. `apps/`·`scripts/` 는 바꾸지 않는다(QA 소유 경로만).
- 지금 판정할 것:
  1. 테스트 계획과 다르게 간 곳 셋. (가) TC-002·003 은 폼 컴포넌트에 `minAge` 를 직접 넘기지 않고 운영 개인 결과 입력 페이지(서버 컴포넌트)를 그린다. 페이지가 `minAgeFor(locale, getAgeGateConfig())` 를 넘기게 되므로 같은 값이고 TASK-1 전 props 시그니처에 기대지 않는다(task N절 남은 위험이 권한 길). (나) TC-001 의 「그룹 페이지에 그 참여자가 보인다」 는 그룹 페이지가 읽는 그룹 저장소의 멤버 목록으로 본다(그룹 페이지 렌더는 fortune-calendar 대역 묶음이 따로 있어 이 TC 범위에서 무겁다). (다) 문장 나누기는 `.`·`?`·`!` 뒤 공백을 요구하지 않는다. 렌더한 `textContent` 는 블록 요소 사이 공백이 없어 「…주세요.만 14세…」 처럼 붙기 때문이다(TC-004 동의 문장 판정과 epic-20261102 준비 줄).
  2. epic-20261102 준비 줄은 context 3절의 (ㄱ)(ㄴ)(ㄷ) 에 둘을 더했다(리뷰 반영). (라) 조항 번호만 담은 조각(「3.」)을 두 쪽에서 뺀다. TASK-2 가 처리방침의 「3. 만 14세 미만 아동」 조항을 조항째 지우고 뒤 번호를 당기면(ADR-0036 2.5) 이것이 없을 때 「4.」→「3.」 차이로 TC-040 이 빨개진다. 대가로 두 TC 가 약관 조항 번호를 더는 견주지 않는다. (마) 영어는 `LEGAL_AGE_CLAUSE_EN` 과 같은 조각이 아니라 그 글을 담은 조각을 뺀다. 소제목이 공백 없이 붙어 한 조각이 되는 경우 때문이다. 둘 다 사람이 상류 확인 3 에 다른 답을 주면 바뀔 수 있다.
  3. year-deep 결제 화면(TC-007)은 지금도 본문에 `MINOR_CANCEL_NOTICE_KO` 글이 한 번 있다(Key 없는 자리). TASK-2 가 새 `p` 를 더하면 본문 등장이 둘이 되어 「같은 말이 두 번 나오지 않는다」 단언이 빨개질 수 있다. TASK-2 가 기존 자리에 Key 를 달지 새 요소로 바꿀지 정한다.
- 남은 위험: 위 2·3. TC-005 의 이동 경로 검사는 제출이 돌려준 경로를 jsdom 주소로 두는 방식이라 실제 브라우저 이동은 연기 시험 몫이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| year-deep 결제 화면 안내 중복 | TASK-2 워커 | 기존 안내 자리에 Key 를 달지, 새 `p` 를 더하고 기존 글을 뺄지 정한다 |

## 1. 가정·전제

- A1: 원천 커밋은 `git merge-base origin/main origin/epic/age-limit-off` = `bf5ee4443f35ec68ce1816fbc0e92e5e3a72edac` 다. 이 커밋과 epic root(`52f3bddd`)의 앱 코드 차이는 TASK-0a 새 파일 13개뿐이다(`git diff --stat bf5ee444 origin/epic/age-limit-off -- apps packages`).
- A2: 세 제출 경로는 `AGE_GATE_CHECKPOINTS` 세 항목(`submitReading`·`submitMatch`·`parseJoinInput`)을 지나는 운영 서버 함수를 그대로 부른다. 그룹 참여는 route handler 가 부르는 `joinGroup` 에 결과 만들기만 운영 `getResultCreator()` 로 둔 deps 를 넘긴다. `createMatchForTest` 는 입력 검증을 거치지 않아 쓰지 않았다.
- A3: `LEGACY_UNDER_AGE_TEST_FILES` 는 `impl/TASK-0a.md` 확인 (바) 대로 `apps/web/lib/__tests__/parse.test.ts` 하나다.
- A4: 골든 (나) 의 개인 경로 반환값은 `submitBirthForm` 이 거절이면 던지므로 그 안에서 부르는 `submitReading` 의 반환값이다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 |
|---|---|---|
| `integration_test/acceptance/age-limit-off/support/world.ts` | 신규 | 픽스처·세 제출 경로·행 수(원천 커밋 심볼만 import) |
| `integration_test/acceptance/age-limit-off/support/world-db.ts` | 신규 | `@/lib/db`·`next/headers`·구매 저장소 대체 값(대체 공장 순환 대기를 피하려고 나눔) |
| `integration_test/acceptance/age-limit-off/support/text.ts` | 신규 | 글 접기·문장·등장 수·문서 순서 |
| `integration_test/acceptance/age-limit-off/__golden__/*` | 신규 | 골든 셋, 추출 스크립트 둘, `golden-write.ts`, 추출 설정 |
| `integration_test/acceptance/age-limit-off/{env,task1-gate,task2-legal,task2-tally,task2-checkout}.test.ts`, `task1-revert.test.tsx` | 신규 | env·TC-001·004·006·007·003 |
| `test/acceptance/age-limit-off/{env,task1-en-form,task1-ga4}.test.tsx` | 신규 | env·TC-002·005 |
| `test/acceptance/epic-20261102/golden-unchanged.test.tsx`·`golden-changed.test.tsx` | 수정 | 준비 줄(나이 문장을 빼는 함수와 그 호출). `expect` 줄·골든 무변경 |

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 |
|---|---|---|
| 1 | 제출 세계 도우미·env 시험·골든 셋 | `support/*`, `__golden__/*`, 두 env 시험 |
| 2 | TC 일곱 | 시험 파일 일곱 |
| 3 | epic-20261102 준비 줄 | 두 시험 파일 |
| 4 | 구현 문서 | 이 문서 |

## 4. 검증 매핑

| Task 검증 | 명령 | 결과 |
|---|---|---|
| V1 | `corepack pnpm test test/acceptance/age-limit-off integration_test/acceptance/age-limit-off` | TC 일곱 실패·전부 `AssertionError`, env 12건 통과·건너뜀 0 |
| V2 | 같은 명령의 TC 별 첫 실패 단언 | 일곱이 모두 다른 단언(6절 표) |
| V3 | 원천 커밋 worktree 에서 추출 두 번, `git add` 뒤 2차 추출 `git diff --stat` 빈 출력, 작업 worktree 골든과 `git diff --no-index --stat` 빈 출력 | 바이트 같음 |
| V4 | `corepack pnpm test test/acceptance/epic-20261102` | 20파일 117건 통과 |
| V5 | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/age-limit-off` | `GATE_VERIFY_RESULT=green checks=5` |

## 5. 리스크·트레이드오프

- 판정 요약 2·3.
- 탐침: TC 마다 머리·본문의 스텁 의존 단언을 임시로 끄거나 어른 생년월일로 바꿔 나머지 흐름(렌더·제출·자식 vitest·GA4 대역)이 던지지 않고 끝까지 도는지 확인하고 되돌렸다(6절).
- graphify skip: 시험 파일만 더하고 운영 export 를 고치지 않았다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V3 충족: 원천 커밋 worktree(`.worktrees/wt-age-limit-off-TASK-0d-base`, HEAD `bf5ee444`)에서 `corepack pnpm exec vitest run --config integration_test/acceptance/age-limit-off/__golden__/vitest.extract.config.ts` 두 번, 1차 결과를 `git add` 한 뒤 2차 `git diff --stat` 빈 출력. 작업 worktree 골든과 `git diff --no-index --stat` 빈 출력. `under-age-before.json` (나) 반환값 넷은 `ok:false` 셋과 `status:"error"` 하나로 결과 아이디가 없다. env 12건 통과 | skip: 시험 파일만 | env 시험은 환경 확인이라 해당 없음. 자식 vitest 를 부모 `VITEST*` 환경으로 띄우면 멈추는 것을 확인하고 환경에서 뺐다 | 테스트: integration_test/acceptance/age-limit-off/env.test.ts ← V1 — 케이스 8개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (환경 확인)<br>테스트: test/acceptance/age-limit-off/env.test.tsx ← V1 — 케이스 4개 / 환경 확인<br>테스트 이름: `env:` 앞머리 12개<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1·V2 충족. TC 별 첫 실패 단언: 001 `개인 경로 네 제출`(B0·B13k·BT 거절), 002 `minAgeFor('en', getAgeGateConfig())` null≠13, 003 `ko 그 요소가 01.under_age_notice 요소다` null, 004 `ko terms 나이 낱말 등장 수` 4≠0, 005 `child 흐름 제출이 결과를 낸다`(만 14세 미만 거절), 006 `결제 시작 행은 …` []≠두 행, 007 `periodCheckoutMinorNotice('year-deep')` null(TASK-2 몫 머리 단언, INDEX 허용) | skip: 시험 파일만 | 탐침(커밋 안 함): 001 은 제출을 어른·B14 로 바꾸자 일곱 화면 렌더를 지나 `birthDateInputBounds` 스텁 단언에서 멈춤. 002 는 B30 폼 제출이 결과 1건·결과 화면 렌더까지 돌고 B12e 거절에서 `01.under_age_notice 요소 수` 0≠1 로 멈춤. 003 은 Key·`underAgeNoticeText` 단언을 끄자 자식 vitest 통과 뒤 `en off 에서 B10` 에서 멈춤, B10 을 B30 으로 바꾸자 전부 통과. 005 는 아이 흐름을 어른 생년월일로 바꾸자 전부 통과(result_view 1·purchase_button_click 1). 007 은 머리 단언을 끄자 luck-deep·year-deep 화면이 렌더되고 `03.minor_cancel_notice` 0≠1 로 멈춤. 006 은 픽스처 구매 행(c2 luck-deep, a1 year-deep) 확인이 통과한 뒤 본문에서 멈춤 | 테스트: integration_test/acceptance/age-limit-off/task1-gate.test.ts ← V1 TC-001 — 케이스 1개 / 경계값 1(만 0·13·14세, 시험일)<br>테스트: test/acceptance/age-limit-off/task1-en-form.test.tsx ← V1 TC-002 — 케이스 1개 / 경계값 1·단위 변환 1(KST 00:30)<br>테스트: integration_test/acceptance/age-limit-off/task1-revert.test.tsx ← V1 TC-003 — 케이스 1개 / 판정 순서 1(스위치 14·off·14 대조)<br>테스트: integration_test/acceptance/age-limit-off/task2-legal.test.ts ← V1 TC-004 — 케이스 1개 / 화면 동작 1<br>테스트: test/acceptance/age-limit-off/task1-ga4.test.tsx ← V1 TC-005 — 케이스 1개 / 화면 동작 1<br>테스트: integration_test/acceptance/age-limit-off/task2-tally.test.ts ← V1 TC-006 — 케이스 1개 / 경계값 1(생일 당일 00:30 KST)·null 빈값 1(잴 수 없음)<br>테스트: integration_test/acceptance/age-limit-off/task2-checkout.test.ts ← V1 TC-007 — 케이스 1개 / 화면 동작 1<br>테스트 이름: 앞머리 TC-ID 7개<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V4 충족: `corepack pnpm test test/acceptance/epic-20261102` 20파일 117건 통과. `git diff origin/epic/age-limit-off -- test/acceptance/epic-20261102` 의 `expect(` 줄 변경 0, `__golden__/` 변경 0. `git diff --stat origin/epic/age-limit-off -- apps scripts` 빈 출력 | skip: 시험 파일만 | 준비 줄이 나이 문장이 없는 지금 판에서 견줌을 바꾸지 않는지가 확인 대상이라(지운 조각이 없으면 원래 글과 같다) green 이 근거다 | 테스트: test/acceptance/epic-20261102/golden-unchanged.test.tsx ← V4 — 기존 케이스, 준비 줄만<br>테스트: test/acceptance/epic-20261102/golden-changed.test.tsx ← V4 — 기존 케이스, 준비 줄만<br>주석 문체: 직역·의인화·자리 0건 |
| 리뷰 반영 | 자율 리뷰(code-reviewer) 소견 반영: 준비 줄 (라)(마), 시험 아홉 파일 `hookTimeout` 120초, TC-003 폼 제출 뒤 행 수 단언 추가, TC-005 `JSON.stringify(undefined)` 방어와 기록 없음 `throw`, TC-001 날짜 칸 분기 주석. 다시 돈 `corepack pnpm test test/acceptance/epic-20261102 test/acceptance/age-limit-off integration_test/acceptance/age-limit-off` JSON 리포트: 전체 136·통과 129·실패 7·건너뜀 0, 실패 일곱 모두 `AssertionError` 이고 첫 실패 단언은 batch 2 와 같다 | skip: 시험 파일만 | 해당 없음 | 테스트: 위 파일 그대로(케이스 수 변화 없음)<br>주석 문체: 직역·의인화·자리 0건 |
| 전체 | V5 충족: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/age-limit-off` → `GATE_VERIFY_RESULT=green checks=5` | - | - | - |

## N. Notes

- 남긴 임시 worktree: `.worktrees/wt-age-limit-off-TASK-0d-base`(원천 커밋 `bf5ee444` detached, 추출 파일 복사본과 골든이 추적 안 된 채 있고 골든 셋은 인덱스에 올라가 있다). 워커 권한으로 지우지 못한다.
