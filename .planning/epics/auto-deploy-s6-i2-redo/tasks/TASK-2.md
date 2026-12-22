<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-01
last-reviewed: 2026-12-01
status: done
epic-key: auto-deploy-s6-i2-redo
task-id: TASK-2
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-auto-deploy-s6-i2-redo-001, REQ-auto-deploy-s6-i2-redo-006, REQ-auto-deploy-s6-i2-redo-007, REQ-auto-deploy-s6-i2-redo-008]
tested-by: [TC-auto-deploy-s6-i2-redo-008, TC-auto-deploy-s6-i2-redo-016]
decided-by: [ADR-0058]
input-docs:
  - .planning/epics/auto-deploy-s6-i2-redo/brief.md
  - .planning/epics/auto-deploy-s6-i2-redo/context/TASK-2.md
  - .planning/epics/auto-deploy-s6-i2-redo/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-auto-deploy-s6-i2-redo-TASK-2-982ff07a44eb
---

# TASK-2: Cloudflare 어댑터에 권한 확인과 배포 목록을 채우고 CLI 가 --epic·--env 를 받아 실제 git·GA4 의존과 --record 새 칸을 잇는다

## 1. 목적

실행기를 실제 자원에 잇는 바깥 층이다. 인수 시험은 메모리 대역만 쓴다(테스트 계획 4절). 그래서 이 task 는 고정 출력 대역을 쓴 비인수 시험으로 확인한다. 실제 동작은 배포 뒤 사람이 TC-008·016 으로 본다.

- 연결되는 brief 능력 (Capability):
  - REQ-auto-deploy-s6-i2-redo-006: 배포 자격의 Workers·D1 쓰기 권한 확인.
  - REQ-001: 실제 git 에서 실린 병합 찾기, `--epic`.
  - REQ-007: 실제 GA4 보내기, `--env`, `--record` 새 칸.
  - REQ-008: target none 에픽이 옮겨 온 뒤 실린 병합으로 기록되는 길.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자·하네스가 `release:run`·`release:promote` 에 `--epic <key>`·`--env production|test` 를 넘기고 `--record` 파일에서 `epics`·`migrationEvent`·`measurement` 를 읽는다. `release:doctor` 가 다섯 항목을 본다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 모두 `apps/web/scripts/release/` 아래다. 절 번호는 `context/TASK-2.md` 다.
  - `cloudflare-target.ts`(2·3절):
    - `createCloudflareReleaseTarget` 의 `fetch` 옵션.
    - `checkPermissions`: 토큰 정책 → 403 이면 미리보기 자원 행동 확인 → 아니면 false.
    - `permissionsFromPolicies`, `deploymentHistory`, `activeDeployment` 의 `createdAt`.
  - `cli.ts`(1·6절):
    - `run`·`promote` 의 `--epic`·`--env`.
    - 실제 deps: `createGitLog`·`createGa4MeasurementSender`·`readMigrationSql`·`readEnvFile`·`previewDatabaseId`.
    - `--record` 새 칸, `doctor` 다섯 항목.
  - 비인수 필수 게이트 시험 새 파일 `__tests__/cloudflare-i2.test.ts`(V1)·`__tests__/cli-i2.test.ts`(V2).
- 명시적 제외 (non-goals):
  - `run.ts`·`finish.ts`·`promote-stage.ts`·`measurement.ts`·`git-log.ts`·`doctor.ts` 의 동작(TASK-1).
  - Product release.json 27개 바꾸기와 하네스 S6·S7 고치기(ADR-0058 N절 하네스 쪽 일 1~5, 사람·허브 세션 몫).
  - `release.config.json`·`wrangler.jsonc` 의 미리보기 자리 표시 값 채우기(ADR-0058 2.9 준비 2).
  - 원격 Cloudflare·GA4·운영 D1 을 부르는 명령 전부(시험은 대역만).
  - 인수 시험 경로(`test/`, QA 소유).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정):
  - `--record` 파일의 앞 칸(`deployed`·`migration`·`report`). 하네스 S6 가 읽는다.
  - 기존 CLI 인자와 종료 코드. ADR-0043 비인수 시험 넷. `release:build`·`release:dev`·`release:promote` 스크립트.

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지). TASK-1 과 영향 파일이 겹치지 않아 동시에 돈다. `cli.ts` 가 `createGitLog`·`createGa4MeasurementSender` 를 import 하지만 TASK-0a 가 그 심볼을 export 해 두어 컴파일된다. V 는 그 함수의 동작에 기대지 않는다.
- 외부 자원·결정: ADR-0058 2.1·2.6·2.7·2.9(`context/TASK-2.md`). TASK-0a 확인 답 (나)(권한 그룹 이름·API 경로), (다)(배포 목록 명령·출력 꼴).

## 4. 검증 기준

- [ ] V1 [unit]: `corepack pnpm test apps/web/scripts/release/__tests__/cloudflare-i2.test.ts` 가 통과하고 건너뜀이 0 이다. 그 파일이 `fetch`·`CommandRunner` 대역으로 다음을 단언한다.
  - `permissionsFromPolicies` 의 결과가 네 정책에서 차례로 이렇다. 두 권한이 모두 붙은 정책은 `{true,true}`, 하나만 붙은 정책은 한쪽만 true, 다른 계정 자원에 붙은 정책은 `{false,false}`, 형식이 틀린 값은 `{false,false}` 다.
  - `checkPermissions()` 가 정책 응답이면 `method` `token_policy`, 정책 조회가 403 이면 `probe`, 모두 실패하면 `unknown` 에 둘 다 false 다. throw 하지 않는다.
  - 대역이 받은 모든 요청 주소와 명령 인자에 `config.d1.production` 값이 없다(행동 확인이 미리보기 자원에만 닿는다). 토큰 값은 `Authorization` 헤더에만 있고 주소·오류 사유에 없다.
  - `deploymentHistory()` 가 고정 출력에서 최근 것부터 `DeploymentInfo`(`createdAt` 포함)를 주고 읽지 못하는 출력이면 `[]` 다.
- [ ] V2 [unit]: `corepack pnpm test apps/web/scripts/release/__tests__/cli-i2.test.ts` 가 통과하고 건너뜀이 0 이다. 그 파일이 넷을 단언한다.
  - `run`·`promote` 가 `--epic k`·`--env test` 를 입력에 넘긴다. `--env` 기본이 `production` 이다.
  - `--env staging` 은 기존 인자 오류와 같은 종료 코드다.
  - `--record` 파일이 앞 칸 셋을 그대로 두고 `epics`·`migrationEvent`·`measurement` 를 더한다.
  - `doctor` 출력이 `deploy_doctor` 다섯 항목 규칙을 따른다.
- [ ] V3: `corepack pnpm test test/acceptance/auto-deploy-s6 test/acceptance/auto-deploy-s6-i2-redo` 에서 이 PR 전후 실패 목록을 PR 본문에 견주고 새 실패가 0개다.
- [ ] V4: PR 본문 「Product·하네스 쪽 남은 일」 절에 다섯이 한 줄씩 있다.
  - ADR-0058 N절 하네스 쪽 일 1~5.
  - 2.9 첫 실행 전 준비 1~4.
  - AC-008 이 상류 확인 요청 2 의 답을 기다린다는 것.
  - TC-008·016 이 배포 뒤 서명을 기다린다는 것.
  - 확인한 권한 그룹 이름·배포 목록 출력 꼴(TASK-0a 답과 다르면 그 차이).
- [ ] V5: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). `git diff --stat epic/auto-deploy-s6-i2-redo -- test integration_test apps/web/release.config.json apps/web/wrangler.jsonc` 출력이 비어 있다.

## N. Notes

- stack_references: `~/.ai-config/references/infra/cloudflare-workers.md`, `~/.ai-config/references/infra/firebase-gcp.md`, `~/.ai-config/references/infra/integrations.md`
- 기본 갈래(멈추지 않는다. 구현 문서 「판정 요약」 에 적는다):
  - 권한 그룹 이름을 확인하지 못했으면 ADR 가정 이름을 쓴다(ADR-0058 2.6).
  - 배포 목록 출력을 읽지 못하면 `[]` 를 준다(ADR-0058 2.7, 되돌릴 판 없음 → `rollback_failed`).
- TC-008·016 은 device_manual·post_deploy 라 이 task 의 자동 검증이 아니다. S5 는 배포 뒤로 넘기고 배포 뒤 사람이 서명한다(테스트 계획 N절).
- AC-008(Product release.json 27개)은 Source 워커가 채울 수 없다. ADR-0058 N절 상류 확인 요청 2 의 답과 하네스 쪽 일 5 에 달렸다(INDEX N절 사람 대기).
- 남은 위험: 행동 확인은 미리보기 D1·Worker 가 있어야 선다. 준비 2 전에는 사전 점검 5번(미리보기 설정)이 먼저 멈춘다.
