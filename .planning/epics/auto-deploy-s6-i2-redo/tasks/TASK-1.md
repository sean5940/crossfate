<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-01
last-reviewed: 2026-12-01
status: dropped
epic-key: auto-deploy-s6-i2-redo
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-auto-deploy-s6-i2-redo-001, REQ-auto-deploy-s6-i2-redo-002, REQ-auto-deploy-s6-i2-redo-003, REQ-auto-deploy-s6-i2-redo-004, REQ-auto-deploy-s6-i2-redo-005, REQ-auto-deploy-s6-i2-redo-006, REQ-auto-deploy-s6-i2-redo-007]
tested-by: [TC-auto-deploy-s6-i2-redo-001, TC-auto-deploy-s6-i2-redo-002, TC-auto-deploy-s6-i2-redo-003, TC-auto-deploy-s6-i2-redo-004, TC-auto-deploy-s6-i2-redo-005, TC-auto-deploy-s6-i2-redo-006, TC-auto-deploy-s6-i2-redo-007, TC-auto-deploy-s6-i2-redo-009, TC-auto-deploy-s6-i2-redo-010, TC-auto-deploy-s6-i2-redo-011, TC-auto-deploy-s6-i2-redo-012, TC-auto-deploy-s6-i2-redo-013, TC-auto-deploy-s6-i2-redo-014, TC-auto-deploy-s6-i2-redo-015]
decided-by: [ADR-0058]
input-docs:
  - .planning/epics/auto-deploy-s6-i2-redo/brief.md
  - .planning/epics/auto-deploy-s6-i2-redo/context/TASK-1.md
  - .planning/epics/auto-deploy-s6-i2-redo/context/TASK-0a.md
  - .planning/epics/auto-deploy-s6-i2-redo/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 실행기 부품(측정 보내기·병합 찾기·지우는 이관 판별·사전 점검 다섯 항목·감시 시간 제한)을 채우고 배포 차례 끝에 finishRelease 를 이어 실린 병합마다 기록과 리포트 줄을 낸다

## 1. 목적

메모리 대역으로 도는 배포 실행기 안쪽을 이 증분 설계대로 채운다. 부품 모듈을 채우고, `runRelease` 와 관문 길의 운영 반영(`runPromoteStage`)이 어느 꼴로 끝나든 `finishRelease` 를 한 번 부르게 한다. 그래서 한 번의 운영 반영에 실린 에픽 병합마다 자기 기록과 리포트 줄이 생긴다. 이 에픽의 자동 인수 TC 열넷이 모두 green 이 되는 task 다.

- 연결되는 brief 능력 (Capability):
  - REQ-auto-deploy-s6-i2-redo-001: 함께 실린 병합·날짜 조건 기록.
  - REQ-002·003: 이관 순서, 실패 시 운영 그대로, 지우는 이관 표시.
  - REQ-004: 스모크 실패 시 운영 그대로.
  - REQ-005: 감시 되돌림, 되돌릴 판 찾기, 감시 시간 제한.
  - REQ-006: 사전 점검 다섯 항목 판정.
  - REQ-007: 기록 둘이 hypothesis 이름으로 보내기 쪽에 넘어간다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자는 `--record` 파일의 `epics[].report` 에서 에픽마다 시각·승인 수·함께 실림·날짜 조건·지우는 이관·측정 기록 보냄 줄을 읽는다. 실제 git·Cloudflare·GA4 에 잇는 일은 TASK-2 다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 모두 `apps/web/scripts/release/` 아래다. 절 번호는 `context/TASK-1.md` 다.
  - `measurement.ts`: `toOutcome`·`buildMeasurementPayload`·`createGa4MeasurementSender`(4절). `env=production` 만 보내고 비밀·측정 ID 가 없으면 보내지 않으며 throw 하지 않는다. 사유는 `redactSecrets` 를 거친다.
  - `git-log.ts`: `parseEpicFromMergeSubject`·`parseReleaseCondition`·`createGitLog`(1·2절). `createGitLog` 는 main 첫 부모 줄의 병합 커밋을 `git log`·`git show` 로 읽는다.
  - `migration-kind.ts`: `isDestructiveMigration`(3절).
  - `doctor.ts`: `checkDeployCredentials` 다섯 항목·`formatDoctor` 의 `warn` 줄·`isPlaceholder`(5절).
  - `watch.ts`: `WATCH_REQUEST_TIMEOUT_MS = 10_000` 과 요청 시간 제한(6절). TASK-0a 확인 (마)가 감시 결과 경로를 바꾸라고 했으면 `WATCH_PATHS` 를 고친다.
  - `finish.ts`: `finishRelease`·`renderEpicReport`(1·2·4절).
  - `run.ts`(3·6·7절):
    - 끝에 `finishRelease` 를 한 번 부르고 `epics`·`migrationEvent`·`measurement` 를 채운다.
    - 미적용 이관 SQL 을 `deps.readMigrationSql` 로 읽어 `isDestructiveMigration` 에 넘긴다.
    - `readEnvProduction()` 직접 호출을 `deps.readEnvFile()` 로 바꾼다.
    - 운영 반영 뒤 꼬리표 확인과 「운영 / 확인」 값을 넘긴다.
    - 다시 돌다 상한을 넘으면 `deploymentHistory()` 로 되돌릴 판을 찾는다.
  - `promote-stage.ts`(와 필요하면 `stages.ts`·공유 `migrateCore`): 관문 길 운영 반영 끝에 같은 `finishRelease` 를 잇는다(8절).
  - 비인수 필수 게이트 시험 새 파일 둘: `__tests__/release-i2.test.ts`(V3, ADR-0058 6절 `it` 다섯), `__tests__/finish-promote.test.ts`(V4).
- 명시적 제외 (non-goals):
  - `cloudflare-target.ts`·`cli.ts`(TASK-2). 실제 Cloudflare 권한 조회와 배포 목록.
  - 인수 시험 경로(`test/`, QA 소유)와 Product release.json.
  - 결제 화면·브라우저 `trackEvent`(ADR-0024, 바꾸지 않는다).
  - 실행기 차례·종료 코드·포트 바꾸기(ADR-0058 2절 「그대로 둔다」).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정):
  - 앞 증분 인수 시험 `test/acceptance/auto-deploy-s6/`(TASK-0d 가 고친 TC-auto-deploy-s6-001·011 포함, TC-auto-deploy-s6-010 감시).
  - `--record` 파일의 앞 칸(`deployed`·`migration`·`report`). ADR-0043 비인수 시험 넷. `scripts/smoke-lib.test.mjs`.
  - `WATCH_MIN_ERRORS` 판정(이미 맞게 돈다).
  - 운영 D1 을 되감지 않는 것과 북마크 없이 `applyMigrations` 를 부르는 길이 없는 것(ADR-0058 2.4).
  - 운영 번들(`corepack pnpm build`)에 `scripts/release/` 가 들지 않는다.

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지). TASK-2 와 영향 파일이 겹치지 않아 동시에 돈다.
- 외부 자원·결정:
  - ADR-0058 2.2~2.8(`context/TASK-1.md`).
  - TASK-0a 확인 답(`impl/TASK-0a.md`): (가) 관문 진입점, (다) 꼬리표, (라) 병합 제목 꼴, (마) 감시 경로.
  - 원격 GA4·Cloudflare 는 부르지 않는다(`fetch`·`CommandRunner` 대역으로만 시험).

## 4. 검증 기준

- [ ] V1 [integration·widget]: `corepack pnpm test test/acceptance/auto-deploy-s6-i2-redo` 에서 실패 0, 건너뜀 0 이다. 자동 TC 열넷이 모두 통과한다. 파일별로는 다음과 같다.
  - `modules.test.ts`: TC-009·011·012·013·014.
  - `run.test.ts`: TC-001~007.
  - `finish.test.ts`: TC-010.
  - `checkout.test.tsx`: TC-015(baseline green 유지).
  - env 시험(`env:` 앞머리)도 통과한다.
- [ ] V2: `corepack pnpm test test/acceptance/auto-deploy-s6` 에서 TC-auto-deploy-s6-001·010·011 이 통과한다. 이 PR 전후 그 디렉토리의 실패 목록을 PR 본문에 견주고 새 실패가 0개다. 0개가 아니면 남은 실패마다 TC·단언 줄이 구현 문서 「판정 요약」 과 PR 본문 「QA 후속」 에 있다(`context/TASK-1.md` 9절).
- [ ] V3 [unit]: `corepack pnpm test apps/web/scripts/release/__tests__/release-i2.test.ts` 에서 ADR-0058 6절 `it` 다섯이 그 이름 그대로 통과하고 건너뜀이 0 이다. `createGitLog` 시험은 `CommandRunner` 대역에 두 가지를 넣어 `listEpicMerges` 결과의 순서·`notBefore` 를 본다.
  - 병합 제목 꼴 둘: `Merge pull request #N from <owner>/epic/<key>`, `Merge branch 'epic/<key>'`.
  - 날짜 조건 파일이 있는 경우와 없는 경우.
- [ ] V4 [unit]: `corepack pnpm test apps/web/scripts/release/__tests__/finish-promote.test.ts` 가 통과하고 건너뜀이 0 이다. 그 파일이 넷을 단언한다.
  - 시험 세계에서 `runPromoteStage` 를 끝까지 돌리면 `finishRelease` 가 꼭 한 번 불리고 결과 `epics` 가 빈 목록이 아니다.
  - `readEnvFile` 이 `NEXT_PUBLIC_SITE_URL` 을 빼면 실패 단계가 「빌드」 다.
  - `tagApplied: false` 면 에픽 리포트에 `- 버전 꼬리표: 없음` 줄이 있다.
  - 같은 병합 커밋으로 다시 돌다 상한을 넘으면 `deploymentHistory()` 의 앞 판으로 돌아가고 종료 코드가 3 이다.
- [ ] V5: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). `git diff --stat epic/auto-deploy-s6-i2-redo -- test integration_test` 출력이 비어 있다.

## N. Notes

- stack_references: `~/.ai-config/references/infra/cloudflare-workers.md`, `~/.ai-config/references/infra/firebase-gcp.md`, `~/.ai-config/references/infra/integrations.md`
- 기본 갈래(멈추지 않는다. 구현 문서 「판정 요약」 에 적는다):
  - SQL 키워드 대소문자는 가리지 않는다. SQL 을 읽지 못한 이관은 「고치기」 로 센다(ADR-0058 2.4).
  - 감시 시간 제한의 주입 꼴은 이 task 가 고른다(ADR-0058 2.7).
  - `release:dev` 는 기록을 내지 않는다(ADR-0058 2.2, `context/TASK-1.md` 8절).
  - `session_id` 는 끝난 시각의 초에 기록 순번을 더한다(ADR-0058 2.5).
  - `/` 본문을 읽을 수 없는 probe 면 「운영 / 확인」 값을 `확인 안 함` 으로 쓴다(ADR-0058 2.7).
- 부품과 차례를 한 task 에 묶은 까닭: 차례 TC(001~007·010)가 부품 심볼에 기대 둘을 나누면 한 줄로 이어질 뿐 동시에 돌지 않는다. 어림잡은 제품 코드는 900줄 안팎이라 한 세션에 들어간다(INDEX N절).
- 비인수 시험 다섯을 한 파일에 두는 것은 ADR-0058 6절이 한 파일로 적었기 때문이다.
- risk high 까닭: 운영 반영·이관 차례를 끝맺는 코드를 고친다. 차례 자체는 바꾸지 않고 끝에 덧붙인다.
- 남은 위험:
  - Measurement Protocol 응답은 몸통이 잘못돼도 2xx 다. 실제로 GA4 가 받았는지는 TC-016(배포 뒤)과 ADR-0058 N절 하네스 쪽 일 3 이 본다.
  - 운영 반영 관문(ADR-0058 N절 상류 확인 요청 1)이 이관 판을 사람 승인 뒤에 내면 그 병합의 `on_time` 은 `no` 다. 실행기 코드는 답과 상관없이 같다(`approvals` 는 하네스가 넘긴다).

### 시간 상자로 뺌 (2026-12-02)

사유: timebox. 증분 기한 2026-12-02T05:59:21+09:00 에 이 task 가 끝나지 않아 하네스가 계획에서 뺐다(dropped)
다음 증분으로 미룬 AC: AC-auto-deploy-s6-i2-redo-001, AC-auto-deploy-s6-i2-redo-002, AC-auto-deploy-s6-i2-redo-003, AC-auto-deploy-s6-i2-redo-004, AC-auto-deploy-s6-i2-redo-005, AC-auto-deploy-s6-i2-redo-006, AC-auto-deploy-s6-i2-redo-007
