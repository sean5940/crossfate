<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-02
last-reviewed: 2026-12-02
status: done
epic-key: auto-deploy-s6-i2-redo
task-id: TASK-1
input-docs:
  - .planning/epics/auto-deploy-s6-i2-redo/tasks/TASK-1.md
  - .planning/epics/auto-deploy-s6-i2-redo/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 배포 끝맺음·측정 기록·사전 점검·감시 시간 제한 채우기

## 판정 요약

- 만드는 것: 스텁이던 배포 실행기 여섯 곳을 채운다. 끝맺음(`finishRelease`·`renderEpicReport`), GA4 측정 보내기, 에픽 병합 찾기, 지우거나 고치는 이관 판별, 사전 점검 다섯 항목과 경고, 감시 요청 시간 제한이다. `runRelease` 와 관문 길 `runPromoteStage` 가 차례 끝에서 끝맺음을 한 번씩 부른다.
- 지금 판정할 것: 없다. 아래 기본 갈래는 task 와 context 가 정한 쪽을 그대로 골랐다.
- 남은 위험: 실제 cli 의 감시 probe 는 상태 코드만 준다. 그래서 운영 실행의 「운영 / 확인」 줄은 `확인 안 함` 으로 나온다. 본문을 읽는 probe(`WatchProbe.read`)는 cli 를 맡은 다음 task 가 넣는다.
- 남은 위험: cli 가 `previewDatabaseId` 를 null 로 넘긴다. 그래서 실제 실행은 사전 점검 「미리보기 설정」 에서 멈춘다. 멈추는 쪽이라 안전하고 cli 를 맡은 다음 task 와 준비 2 가 값을 채운다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

고른 기본 갈래와 구현 결정:

- SQL 키워드 대소문자를 가리지 않는다. SQL 을 읽지 못한 이관은 고치기로 센다(context 3절).
- 감시 시간 제한은 `watchProduction` 이 요청마다 `Promise.race` 로 건다. 선택 dep `timer?(ms)` 를 주면 그것이 시간 제한이고 없으면 `setTimeout` 을 쓰고 끝나면 지운다. 시험이 실제 10초를 기다리지 않게 하려는 꼴이다.
- `release:dev`(`runDevStage`)는 기록을 내지 않는다. 운영 반영 단계만 끝맺음을 부른다(context 8절).
- `session_id` 는 끝난 시각의 초에 기록 순번(0부터)을 더한다. 에픽 기록 다음에 이관 기록 순서다.
- 본문을 읽지 못하는 probe 면 `rootCheck` 가 null 이고 「운영 / 확인」 은 `확인 안 함` 이다.
- 실린 병합은 운영 반영 **앞**에서 받아 둔다. `before` 를 읽은 바로 뒤에 `listEpicMerges(before.commit, to)` 를 부르고 그 목록을 돌려주는 `GitLog` 를 끝맺음에 넘긴다(`prefetchMerges`). 끝맺음 때는 운영 활성 판이 이미 바뀌어 있어서다. 사전 점검에서 멈추면 원래 `git` 에 `from` null 로 묻는다.
- `timestamp_micros` 는 `live_at` 이고 운영에 서지 못한 기록은 보내는 지금이다. 기록에 끝난 시각 칸이 따로 없어서다.
- 운영 반영 뒤 `activeDeployment()` 를 한 번 더 읽는다. 활성 판이 `promote` 가 돌려준 판과 다르면 「운영 반영」 에서 멈추고 꼬리표가 null 이면 「버전 꼬리표: 없음」 만 적는다. 이 읽기가 실패하면 로그 한 줄을 남기고 감시로 간다. 운영은 이미 새 판일 수 있어 감시와 되돌림을 건너뛰지 않으려는 것이다.
- 끝맺음은 안에서 무엇이 던져도 빈 기록과 보내지 못한 사유로 끝난다. GA4 요청에는 10초 시간 제한(`AbortSignal.timeout`)을 건다. 수집 서버가 멈춰도 기록 줄과 종료 코드가 나오게 하려는 것이다.
- 같은 병합 커밋으로 다시 돌다 상한을 넘으면 `deploymentHistory()`(최근 것부터)에서 꼬리표가 이번 병합 커밋이 아니고 지금 판도 아닌 첫 판으로 돌아간다. 없으면 `rollback_failed`(종료 코드 4)다.
- 빌드 값은 `readEnvFile()` 위에 셸의 빈 글 아닌 값을 얹는다. 파일을 읽지 못하면 「빌드」 에서 멈춘다.
- 시험 세계 `DEFAULT_ENV_FILE` 에 `GA4_MEASUREMENT_ID` 를 더했다. 저장소 `.env.production` 에 있는 값이다. 셸 env 를 비우고 부르는 앞 증분 TC-auto-deploy-s6-007 대조가 예전에는 실제 파일을 읽어 통과했다. 이제는 세계의 파일 대역을 읽으므로 그 값이 있어야 한다. `test/acceptance/**` 는 고치지 않았다.
- 사전 점검이 쓰기 권한(`checkPermissions`)을 읽게 되어 개발 단계 시험(`release-stages.test.ts` AC1)의 포트 목록에 그 이름을 더했다. 읽기만 하는 포트다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · integration `test/acceptance/auto-deploy-s6-i2-redo`(TC 001~007·009~015 통과)<br>V2 충족 · integration `test/acceptance/auto-deploy-s6` 전부 통과, 이 PR 로 생긴 새 실패 0<br>V3 충족 · unit `apps/web/scripts/release/__tests__/release-i2.test.ts`<br>V4 충족 · unit `apps/web/scripts/release/__tests__/finish-promote.test.ts`<br>V5 충족 · `git diff --stat origin/epic/auto-deploy-s6-i2-redo -- test integration_test` 빈 출력 | 쓰지 않음. 바꾼 심볼이 `apps/web/scripts/release/` 한 디렉토리 안이고 호출 자리(run·promote-stage·cli)를 직접 읽었다 | 스텁 상태에서 새 시험을 따로 돌려 red 를 찍지는 않았다. 스텁은 빈 목록·`미구현` 사유를 돌려줘 새 단언이 설 수 없는 꼴이었다 | 테스트: release·test-support·두 인수 디렉토리 72파일 692건 통과(2026-12-02)<br>테스트 이름: ADR-0058 6절 `it` 다섯을 이름 그대로 두었다. V4 넷은 동작을 문장으로 적었다<br>케이스 판단: 재실행 되돌림은 성공(앞 판 있음)과 실패(이번 커밋 판뿐) 둘을 함께 본다. 빌드 값은 값 빠짐과 파일 읽기 실패 둘을 본다<br>주석 문체: 통제 문장, 연결어미 뒤 쉼표 없음 |

## N. Notes

- 이 task 가 앞 증분 인수 시험 기대값을 고쳐야 하는 경우는 없었다. QA 후속도 없다.
- 리뷰 1회차에서 고친 것: GA4 보내기 시간 제한, 운영 반영 뒤 판 비교를 `promote` 가 돌려준 판으로 바꿈, 그 읽기 실패 처리, 끝맺음 예외 감싸기, 빈 `--epic` 을 이관 이벤트에 싣지 않음. 앞의 둘을 지키는 시험 두 건을 `finish-promote.test.ts` 에 더했다.
- cli 를 맡는 다음 task 로 넘길 것: (1) 보내는 쪽이 `process.env` 만 봐서 셸에 `GA4_MEASUREMENT_ID` 가 없으면 `.env.production` 에 값이 있어도 못 보낸다. (2) probe 에 `read` 가 없어 「운영 / 확인」 이 늘 `확인 안 함` 이다. (3) `previewDatabaseId` null 과 `checkPermissions` 스텁 때문에 실제 실행이 사전 점검에서 멈춘다. (4) 실린 병합 찾기의 git 실패가 로그 없이 빈 목록이 된다.
- 같은 병합 커밋 재실행은 운영 반영 끝 시각이 없어 `live_at`·`elapsed_seconds` 가 `none` 이다. ADR-0058 2.2 의 「두 번째 기록은 on_time=no」 와는 맞는다(`onTime` 이 운영 반영 끝 시각 없음을 `no` 로 본다).
