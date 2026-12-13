<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-02
last-reviewed: 2026-12-02
status: draft
epic-key: epic-20261104-i2-redo
task-id: TASK-3
input-docs:
  - .planning/epics/epic-20261104-i2-redo/brief.md
  - .planning/epics/epic-20261104-i2-redo/tasks/TASK-3.md
  - .planning/epics/epic-20261104-i2-redo/context/TASK-3.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-3 앞 에픽 인수 시험과 낡은 결과 골든·TC-010 판정을 두 번째로 고친 테스트 계획 5절대로 맞춘다

## 판정 요약

- 만드는 것: 앞 에픽 인수 시험의 카카오 갈래(TC-029·042, TC-epic-20261115-2-002·003), TC-027 골든 한 항목, TC-045 두 번째 입력, TC-010 판정을 고친다. 결과 골든 `private-result.ko.html` 을 다시 뽑아 TC-seo-geo-aeo-010 을 green 으로 만든다.
- 어느 길을 썼나(task N절 PR #976 기본 갈래): 재계획 판이라 새 브랜치 `feat/epic-20261104-i2-redo-TASK-3-r2` 를 epic root `fe26b636` 에서 잘랐다. 옛 판 head `4bc19e8a`(PR #976) 의 시험 고침을 Edit 로 옮겼다. `git diff --stat origin/feat/epic-20261104-i2-redo-TASK-3 -- test integration_test` 가 옮긴 뒤 빈 출력이었다. 옛 판에는 `private-invite.ko.html` 변경이 없었다.
- TC-027 골든 길: 옛 판과 같다. 추출기 `writeGolden` 이 원천 커밋(7eb59099) 밖에서는 던져서 TC-027 시험이 화면에서 읽은 관측 값(`shown`)을 옮겼다. 값은 `role: alert`, `message_key: ui.invite.submitStoreError`, `own_key: ux.epic_20261104_i2_redo.03.submit_error`, `crashed: false` 다. 제출 버튼 바로 위 자리는 이 에픽 TC-009 가 지키고 V2 실행에서 passed 다.
- 결과 골든 받아들이는 조건(V7):
  - cut base `f1de4ec1` 판: `git worktree add --detach .worktrees/wt-epic-20261104-i2-redo-TASK-3-r2-base f1de4ec1` 뒤 그 안에서 `corepack pnpm install --frozen-lockfile --prefer-offline` 과 `corepack pnpm test test/acceptance/seo-geo-aeo/golden-private.test.ts -u` 를 돌렸다. `sha256sum test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html` → `dcf300324f4ee1cca90f597dc571a5151ad1cf5b353da5f18b0e7e43fc0af081`.
  - 이 task head 판: 같은 `-u` 명령을 이 worktree 에서 돌렸다. `sha256sum` → `dcf300324f4ee1cca90f597dc571a5151ad1cf5b353da5f18b0e7e43fc0af081`.
  - 커밋한 파일(`eff5fe96`, blob `1400524a`)도 같은 값이다. base worktree 에서 `git diff --stat eff5fe96 -- <세 골든>` 이 빈 출력이었다.
  - `shasum -a 256` 은 이 세션 권한에서 막혀 `sha256sum` 으로 쟀다. 같은 SHA-256 이다.
  - `-u` 뒤 두 판 모두 `private-invite.ko.html`·`private-match.ko.html` 은 바뀌지 않았다(`git status --short` 에 결과 골든 하나뿐).
  - 결과 골든 차이는 PR #913 의 `result_expectation_gap_2.01.result_layout`·`service_name_line` Key, `result-split-body`·`result-split-slot` 클래스, `useId` 값 `_R_99_` 다. 이 에픽 출처가 없다.
- V1 실행에서 `REQUIRED_TCS` 밖 실패한 앞 에픽 시험(4건, 고치지 않음):
  - `integration_test/acceptance/epic-20261104/prior-acceptance.test.ts` :: TC-epic-20261104-034. 기준선(`impl/TASK-0d.md` 「앞 에픽 기준선」 실패 1)에 있던 실패다.
  - `test/acceptance/epic-20261104/task6-events.test.tsx` :: TC-epic-20261104-044 세 건. 기준선에는 없었다(기준선은 TASK-1 머지 전 판). 고정물 `createLockedMatch` 가 이미 낸 P2 를 같은 초대에 다시 내서 ADR-0060 2.2 의 3.3 대로 기존 궁합으로 가고 `invite_submit` 이 나가지 않는다. 이 task 의 변경(TC-045 상수와 두 번째 제출 한 줄)은 TC-044 경로를 지나지 않는다. task 범위 밖이다.
- TC-010 실행의 처리 안 된 오류: vitest 가 `[vitest-worker]: Timeout calling "onTaskUpdate"` 를 한 건 세어 종료 코드가 1 이다. 시험 자체는 passed 이고 건너뜀 0 이다. `support/child-run.ts` 의 `spawnSync` 가 자식 실행 내내(약 6분) 워커 이벤트 루프를 막아 생긴다. 그 파일은 이 task 범위(V3) 밖이라 고치지 않았다. 사람 확인 대상이다.
- 다르게 간 결정: 옛 판과 같다. `support/golden.ts` 카카오 항목은 base 를 중복 없이 견준다(카카오 호출이 카드 링크 두 칸이 됨, ADR-0060 2.1). TC-029 연 궁합 렌더 뒤에 `flush()` 한 번을 더했다(카카오 버튼이 SDK 준비 effect 뒤에 그려짐).
- 남은 위험: TC-027·045 고침과 결과 골든 다시 뽑기는 Q-epic-20261104-i2-redo-01·02 선조치 답에 기댄다. 배포 뒤 사람이 확인한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-epic-20261104-044 가 TASK-1 뒤 red | 사람(테스트 계획 5절 소유자) | TC-045 처럼 두 번째 제출 입력을 P2′ 로 바꿀지 정한다. `REQUIRED_TCS` 밖이라 TC-010 판정은 막지 않는다 |
| TC-010 실행에 vitest `onTaskUpdate` 시간 초과 오류 한 건 | 사람(TASK-0d 시험 실행 환경 소유자) | `support/child-run.ts` 를 비동기 실행으로 바꿀지 정한다. 시험 판정은 passed 다 |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 커밋 `5e9eb3ae`(시험 고침), `eff5fe96`(결과 골든) | V1 충족: TC-010 단독 실행에서 passed, 건너뜀 0, REQUIRED_TCS 아홉 passed(vitest 처리 안 된 오류 1건은 판정 요약). V2: 이 에픽 인수 시험 16건 가운데 15건 passed. 첫 실행의 TC-010 은 장비 부하로 자식 `spawnSync` 가 시간 제한에 걸려 failed 였고 단독 재실행에서 passed. V3 충족: 바뀐 파일이 범위 경로 안뿐이고 `__golden__/` 아래는 `form-errors.json`·`private-result.ko.html` 둘이다. 초대·궁합 골든 diff 없음. V4 충족: `task2-forms-golden.test.tsx`·`task2-invite-events.test.tsx` diff 없음. `form-errors.json` 은 `invite_guest.store_fail.client` 안만 바뀜. V5 충족: 지운 줄은 두 번째 제출 `fillForm` 한 줄, 더한 줄은 P2′ 상수와 그 입력. V6 충족: 지운 단언은 `expect(failed …)`·`numFailedTests` 두 줄. V7 충족: 판정 요약의 sha256 둘이 같다. | 시험 코드만 바꿔 실행하지 않음 | 시험을 고치는 task 라 해당 없음. 옛 판이 고치기 전 같은 시험이 red 인 것을 봤다(TC-027·029·042·045, TC-epic-20261115-2-002·003, TC-seo-geo-aeo-010) | 테스트: 새 시험 없음, 기존 인수 시험 기대값 고침<br>고친 시험 파일: `test/acceptance/epic-20261104/task5-match-share.test.tsx`(기대값 결함), `test/acceptance/epic-20261104/task6-events.test.tsx`(입력 결함), `test/acceptance/epic-20261115-2/share-match-box.test.tsx`(기대값 결함), `test/acceptance/epic-20261115-2/share-result-box.test.tsx`(기대값 결함), `integration_test/acceptance/epic-20261104-i2-redo/tc-010-prior-acceptance.test.ts`(판정 범위 결함), `test/acceptance/seo-geo-aeo/golden-private.test.ts`(골든 `private-result.ko.html` 만 다시 뽑음, 시험 코드는 그대로)<br>테스트 이름: 바꾸지 않음<br>케이스 판단: 카카오 갈래만 표지 없는 주소로, 복사·기기 공유 표지 단언은 그대로<br>주석 문체: 고친 줄마다 근거 ADR 절을 한 줄로 적음 |

결정 기록:

- 실행한 명령과 결과
  - `corepack pnpm test test/acceptance/seo-geo-aeo/golden-private.test.ts -u`(head): 1 passed, Snapshots 1 updated. 바뀐 파일은 `private-result.ko.html` 하나.
  - 같은 명령(cut base `f1de4ec1` worktree): 1 passed, Snapshots 1 updated. 바뀐 파일은 `private-result.ko.html` 하나.
  - `corepack pnpm test test/acceptance/epic-20261104-i2-redo integration_test/acceptance/epic-20261104-i2-redo`: 15 passed, 1 failed(TC-010, `spawnSync corepack ETIMEDOUT`).
  - `corepack pnpm test integration_test/acceptance/epic-20261104-i2-redo/tc-010-prior-acceptance.test.ts`: 1 passed(356971ms), Errors 1(`onTaskUpdate` 시간 초과).

## N. Notes

- 고친 덩어리와 근거(context/TASK-3.md 3절 줄, 출처)
  - `task5-match-share.test.tsx` 카카오 대역 자리에 시험 키(`withKakaoKeyForTest(KAKAO_TEST_JS_KEY)`): 3절 TC-029·042 줄, ADR-0060 2.1 의 4.
  - `task5-match-share.test.tsx` TC-029 카카오 주소 기대값을 표지 없는 `matchShareUrl`: 3절 TC-029 줄, ADR-0060 2.1 의 4.
  - `share-match-box.test.tsx`·`support/expect-tag.ts` 카카오 항목 「카드 링크 두 칸이 표지 없는 `matchShareUrl`」: 3절 TC-003 줄, ADR-0060 2.1 의 4.
  - `support/golden.ts` 카카오 항목 base 중복 없이 견주기: 3절 TC-003 줄, ADR-0060 2.1 의 4. 사람 확인 대상.
  - `share-result-box.test.tsx` 키 없는 그림에서만 이름 집합 대조, 카카오 갈래는 표지 없는 결과 주소: 3절 TC-002 줄, ADR-0060 2.1 의 4.
  - `form-errors.json` `invite_guest.store_fail.client`: 3절 TC-027 줄, ADR-0060 2.2 의 6. 사람 확인 대상.
  - `task6-events.test.tsx` TC-045 두 번째 입력 P2′: 3절 TC-045 줄, ADR-0060 2.2 의 3.3.
  - `tc-010-prior-acceptance.test.ts` 본 단언 두 줄 걷고 밖 실패 출력: 2절 TC-010 관측 결과와 N절 11.
  - `private-result.ko.html`: 3절 seo-geo-aeo TC-010 줄, PR #913. 사람 확인 대상.
- 남은 임시 worktree: `.worktrees/wt-epic-20261104-i2-redo-TASK-3-r2-base`(골든 수정이 남아 `--force` 없이 못 지움).
