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

# Impl: TASK-3 앞 에픽 인수 시험과 TC-010 판정을 고친 테스트 계획 5절대로 맞춘다

## 판정 요약

- 만드는 것: 앞 에픽 인수 시험 넷(TC-029·042, TC-epic-20261115-2-002·003)의 카카오 갈래, TC-027 골든 한 항목, TC-045 두 번째 입력, TC-010 판정을 테스트 계획 5절과 TC-010 관측 결과대로 고친다.
- 지금 판정할 것: V1 이 실패로 끝났다. `REQUIRED_TCS` 아홉 가운데 여덟은 passed 이고 TC-seo-geo-aeo-010 하나가 failed 다.
  - 원인은 초대 골든이 아니라 결과 골든 `private-result.ko.html` 이다. `-u` 로 다시 뽑으면 초대·궁합 골든은 그대로이고 결과 골든만 바뀐다.
  - 바뀐 내용은 result-expectation-gap-2 에픽(PR #913)의 결과 화면 배치다. `result_layout`·`service_name_line` 머리, `data-result-part` 세 칸, 유형 블록 위치, `useId` 값이 바뀌었다. 이 에픽의 의도가 아니다.
  - task 기본 갈래대로 결과 골든은 커밋하지 않았다(근거 테스트 계획 5절 「궁합·결과 페이지 골든은 그대로다」, TASK-1 V4). 사람이 결과 골든을 다시 뽑을지 정해야 TC-010 이 green 이 된다.
- 다르게 간 결정:
  - TC-027 골든은 추출기 대신 TC-027 시험이 화면에서 읽은 관측 값(`shown`)을 옮겼다. 추출기의 `writeGolden` 이 원천 커밋(7eb59099) 밖에서는 던진다.
  - TC-epic-20261115-2-003 의 골든 `urls` 대조는 「base 대조라 그대로」가 아니었다. ADR-0060 2.1 이 카카오 호출을 `sendScrap`(링크 하나)에서 `sendDefault` 카드(링크 두 칸)로 바꿔 base 목록이 `[주소]` 대 `[주소, 주소]` 로 갈렸다. 골든 파일은 V3 가 막아 고치지 않고 `support/golden.ts` 의 카카오 항목만 base 를 중복 없이 견주게 바꿨다.
  - TC-029 의 연 궁합 렌더 뒤에 `flush()` 한 번을 더했다. 카카오 버튼은 SDK 준비 effect 뒤에 그려진다. 기대값은 그대로다.
  - TC-010 의 `REQUIRED_TCS` 밖 실패 출력은 REQUIRED 단언보다 앞에 둔다. 단언이 실패해도 목록이 보이게 하려는 것이다.
- V1 실행에서 `REQUIRED_TCS` 밖 실패한 앞 에픽 시험(4건):
  - `integration_test/acceptance/epic-20261104/prior-acceptance.test.ts` :: TC-epic-20261104-034. 기준선(`impl/TASK-0d.md` 「앞 에픽 기준선」 실패 1)에 있던 실패다.
  - `test/acceptance/epic-20261104/task6-events.test.tsx` :: TC-epic-20261104-044 세 건. 기준선에는 없었다. 기준선은 TASK-1 머지 전 판이다. 원인은 TC-045 와 같다. 고정물 `createLockedMatch` 가 이미 낸 P2 를 같은 초대에 다시 내서 ADR-0060 2.2 의 3.3 이 기존 궁합으로 보내고 `invite_submit` 이 나가지 않는다. 이 task 의 변경(TC-045 상수와 두 번째 제출 한 줄)은 TC-044 경로를 지나지 않는다. task 범위 밖이라 고치지 않았다.
- 남은 위험: TC-027·045 고침은 Q-epic-20261104-i2-redo-01 선조치 답에 기댄다. 배포 뒤 사람이 확인한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-seo-geo-aeo-010 결과 골든이 result-expectation-gap-2 배치로 어긋남 | 사람(테스트 계획 5절 소유자) | 결과 골든을 지금 배치로 다시 뽑을지 정한다. 정하면 `corepack pnpm test test/acceptance/seo-geo-aeo/golden-private.test.ts -u` 결과의 `private-result.ko.html` 만 커밋한다 |
| TC-epic-20261104-044 가 TASK-1 뒤 red | 사람(테스트 계획 5절 소유자) | TC-045 처럼 두 번째 제출 입력을 P2′ 로 바꿀지 정한다. `REQUIRED_TCS` 밖이라 TC-010 판정은 막지 않는다 |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 (커밋 하나) | V1 미충족: TC-010 failed, `REQUIRED_TCS` 여덟 passed·TC-seo-geo-aeo-010 failed(결과 골든, 위 판정 요약). V2 미충족: 같은 TC-010 하나만 failed, 나머지 이 에픽 인수 시험 15건 passed·건너뜀 0. V3 충족: 바뀐 파일이 task 범위 경로 안뿐이고 `__golden__/` 아래는 `form-errors.json` 하나다(`private-invite.ko.html` 은 `-u` 로 다시 뽑아도 바뀌지 않았다). V4 충족: `task2-forms-golden.test.tsx`·`task2-invite-events.test.tsx` diff 없음, `form-errors.json` 은 `invite_guest.store_fail.client` 안만 바뀜, 값이 `role: alert`·`message_key: ui.invite.submitStoreError`·`own_key: ux.epic_20261104_i2_redo.03.submit_error`. 자리(제출 버튼 바로 앞, 같은 폼)는 이 에픽 TC-009 가 지키고 V2 실행에서 passed. V5 충족: 지운 줄은 두 번째 제출 `fillForm` 한 줄, 더한 줄은 P2′ 상수와 그 입력. V6 충족: 지운 단언은 `expect(failed …)`·`numFailedTests` 두 줄. V8 충족: `gate_verify.sh` green(task 모드, checks=4). | 시험 코드만 바꿔 실행하지 않음 | 시험을 고치는 task 라 해당 없음. 고치기 전 같은 시험이 red 인 것을 먼저 봤다(세션 첫 실행: TC-027·029·042·045, TC-epic-20261115-2-002·003, TC-seo-geo-aeo-010 failed) | 테스트: 새 시험 없음, 기존 인수 시험 기대값 고침<br>고친 시험 파일: `test/acceptance/epic-20261104/task5-match-share.test.tsx`(기대값 결함), `test/acceptance/epic-20261104/task6-events.test.tsx`(입력 결함), `test/acceptance/epic-20261115-2/share-match-box.test.tsx`(기대값 결함), `test/acceptance/epic-20261115-2/share-result-box.test.tsx`(기대값 결함), `integration_test/acceptance/epic-20261104-i2-redo/tc-010-prior-acceptance.test.ts`(판정 범위 결함)<br>테스트 이름: 바꾸지 않음<br>케이스 판단: 카카오 갈래만 표지 없는 주소로, 복사·기기 공유 표지 단언은 그대로<br>주석 문체: 고친 줄마다 근거 ADR 절을 한 줄로 적음 |

결정 기록:

- 실행한 명령과 결과
  - `corepack pnpm exec vitest run test/acceptance/epic-20261104/task5-match-share.test.tsx`: 2 passed.
  - `corepack pnpm exec vitest run test/acceptance/epic-20261115-2/`: 12 파일 43 passed.
  - `corepack pnpm exec vitest run test/acceptance/epic-20261104/task2-forms-golden.test.tsx`: 17 passed.
  - `corepack pnpm exec vitest run test/acceptance/epic-20261104/task6-events.test.tsx -t TC-epic-20261104-045`: 1 passed.
  - `corepack pnpm test test/acceptance/seo-geo-aeo/golden-private.test.ts -u`: `private-result.ko.html` 만 바뀜. 커밋하지 않고 되돌렸다(`git diff --stat` 빈 출력 확인).
  - `corepack pnpm test test/acceptance/epic-20261104-i2-redo integration_test/acceptance/epic-20261104-i2-redo`: 15 passed, 1 failed(TC-010).
  - `corepack pnpm test integration_test/acceptance/epic-20261104-i2-redo/tc-010-prior-acceptance.test.ts`: failed. `{ 'TC-seo-geo-aeo-010': 'failed' }`.
  - `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261104-i2-redo`: `GATE_VERIFY_RESULT=green checks=4`.

## N. Notes

- 고친 덩어리와 근거(context/TASK-3.md 3절 줄, 출처)
  - `task5-match-share.test.tsx` 카카오 대역 자리에 시험 키(`withKakaoKeyForTest(KAKAO_TEST_JS_KEY)`): 3절 TC-029·042 줄, ADR-0060 2.3.
  - `task5-match-share.test.tsx` TC-029 카카오 주소 기대값을 표지 없는 `matchShareUrl`: 3절 TC-029 줄, ADR-0060 2.1 의 4.
  - `share-match-box.test.tsx`·`support/expect-tag.ts` 카카오 항목 「카드 링크 두 칸이 표지 없는 `matchShareUrl`」: 3절 TC-003 줄, ADR-0060 2.1 의 4.
  - `support/golden.ts` 카카오 항목 base 중복 없이 견주기: 3절 TC-003 줄의 「골든 urls 대조는 base 대조라 그대로다」를 지키려는 것. ADR-0060 2.1(카드 링크 두 칸) 출처. 사람 확인 대상.
  - `share-result-box.test.tsx` 키 없는 그림에서만 이름 집합 대조, 카카오 갈래는 표지 없는 결과 주소: 3절 TC-002 줄, ADR-0060 2.1 의 4.
  - `form-errors.json` `invite_guest.store_fail.client`: 3절 TC-027 줄, ADR-0060 2.2 의 6. 사람 확인 대상.
  - `task6-events.test.tsx` TC-045 두 번째 입력 P2′: 3절 TC-045 줄, ADR-0060 2.2 의 3.3.
  - `tc-010-prior-acceptance.test.ts` 본 단언 두 줄 걷고 밖 실패 출력: 2절 TC-010 관측 결과와 N절 11.
