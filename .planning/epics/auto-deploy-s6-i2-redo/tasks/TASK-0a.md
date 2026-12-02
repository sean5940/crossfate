<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-01
last-reviewed: 2026-12-01
status: done
epic-key: auto-deploy-s6-i2-redo
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
decided-by: [ADR-0058]
input-docs:
  - .planning/epics/auto-deploy-s6-i2-redo/brief.md
  - .planning/epics/auto-deploy-s6-i2-redo/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-auto-deploy-s6-i2-redo-TASK-0a-f25c28deb481
---

# TASK-0a: ADR-0058 6절의 새 심볼과 바뀐 심볼을 스텁으로 두고 여러 task 가 함께 쓰는 상수와 시험 세계는 실제로 채우며 ADR N절 확인 항목을 적는다

## 1. 목적

진입 웨이브의 첫 task 다. 인수 시험 경로(`test/acceptance/`)가 이 저장소에서 QA 소유라 인수 테스트는 TASK-0d 가 쓴다(INDEX N절). 이 task 는 인터페이스를 더하고 시험 세계를 넓힌다. 실행기의 지금 동작은 바꾸지 않는다.

- 연결되는 brief 능력 (Capability): REQ-auto-deploy-s6-i2-redo-001~007 의 인터페이스(ADR-0058 6절)와 ADR N절 「TASK-0a 확인 항목」.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. TASK-0d 와 구현 task 셋이 6절 심볼을 import 해 컴파일할 수 있다. 시험 머리 단언이 견줄 상수와 시험 세계(`createReleaseTestWorld` 의 새 옵션·`collector`)가 실제로 있다. Cloudflare 권한 이름·배포 목록 명령·병합 제목 꼴의 확인 결과가 기록으로 남는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 심볼별 상태(실제·스텁)와 채울 task 는 `context/TASK-0a.md` 3절 표가 정본이다. 시그니처 원문은 같은 파일 2절이다.
  - `apps/web/scripts/release/`: `types.ts`·`doctor.ts`·`redact.ts`·`watch.ts`·`run.ts`·`stages.ts`·`promote-stage.ts`·`dev-stage.ts`·`cloudflare-target.ts`·`cli.ts`(새 deps 칸만), 새 파일 `git-log.ts`·`migration-kind.ts`·`measurement.ts`·`finish.ts`·`browser-smoke-driver.ts`.
  - 실제로 채운다(`plan-qa-07`: 여러 task 의 TC 가 함께 쓰는 값): `MEASUREMENT_CLIENT_ID`·`MEASUREMENT_SECRET_ENV`·`HYPOTHESIS_PARAMS`, `SECRET_ENV_NAMES`(둘), `RELEASE_CONDITION_PATH`, `CredentialName` 다섯, `DeploymentInfo.createdAt`.
  - `createBrowserSmokeDriver` 를 `browser-smoke-driver.ts` 로 옮기고 importer 넷(`context/TASK-0a.md` 5절)을 고친다. 동작은 그대로다.
  - 시험 진입점 `apps/web/test-support/release.ts`(필요하면 `release-fakes.ts`): 6절 `ReleaseWorldOptions` 새 칸 여섯, `FakeMeasurementCollector`, `ReleaseTestWorld.collector`, `input()` 새 기본값을 **실제로 구현한다**. 동작 세부는 `context/TASK-0a.md` 3절 「시험 세계 실제 동작」 이다.
  - 비인수 필수 게이트 시험 새 파일 `apps/web/scripts/release/__tests__/release-world-i2.test.ts`(V2). 기존 `__tests__/` 시험이 `SECRET_ENV_NAMES` 를 한 값으로 견주면 둘로 고친다.
- 명시적 제외 (non-goals):
  - 인수 테스트(TASK-0d, QA 소유 경로). `__tests__/release-i2.test.ts`(TASK-1).
  - 스텁 함수의 동작(TASK-1·2). `runRelease`·`runPromoteStage` 의 차례는 그대로 둔다.
  - `ultra.config.json`·CI workflow·`apps/web/release.config.json`·`wrangler.jsonc` 의 자리 표시 값(ADR-0058 2.9 준비 2, 사람 몫).
  - 원격(Cloudflare API·wrangler 원격 명령·운영 D1)을 부르는 명령 전부.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): CIC-0001 다섯 명령, `scripts/smoke-lib.test.mjs`(연기 테스트), 기존 `apps/web/scripts/release/__tests__/` 시험, `apps/web/package.json` 의 `release:*` 스크립트(`node --experimental-strip-types` 로 돈다. 상대 import 에 `.ts`, enum·매개변수 속성·`@/` 별칭 금지).

## 3. 의존성

- 선행 task: 없다.
- 외부 자원·결정: ADR-0058 2.1·6절·N절 「TASK-0a 확인 항목」(`context/TASK-0a.md` 1·2·6절). 확인한 값은 `impl/TASK-0a.md` 와 PR 본문에 적는다. 이 task 는 Product ADR 을 고치지 못한다. 확인이 ADR 가정과 다르면 진행하고 다른 점을 「판정 요약」 에 적는다(ADR-0058 2.6 「TASK-0a 가 … 맞춘다」).

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 다섯 명령은 `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 다. 둘째 명령이 인수 테스트를 CI 필수 체크에서 빼는 명령이다(vitest 꼴의 `--exclude-tags acceptance`, `plan-infra-07`). 이 PR 은 인수 시험 경로를 바꾸지 않는다: `git diff --stat epic/auto-deploy-s6-i2-redo -- test/acceptance integration_test/acceptance` 출력이 비어 있다.
- [ ] V2 [unit]: `corepack pnpm test apps/web/scripts/release/__tests__/release-world-i2.test.ts` 가 통과하고 건너뜀이 0 이다. 그 파일이 다음을 단언한다.
  - 상수: `MEASUREMENT_CLIENT_ID` `release-runner.crossfate`, `MEASUREMENT_SECRET_ENV` `GA4_MP_API_SECRET`, `HYPOTHESIS_PARAMS` 두 목록이 6절 주석 글자 그대로, `SECRET_ENV_NAMES` `['CLOUDFLARE_API_TOKEN', 'GA4_MP_API_SECRET']`, `RELEASE_CONDITION_PATH` 가 6절 글자.
  - `createReleaseTestWorld()` 기본: `input()` 이 `epic` `auto-deploy-s6-i2-redo`·`env` `test`·`mergeCommit` `merge` 다. `target.checkPermissions()` 가 둘 다 true, `deps.previewDatabaseId` 가 자리 표시 꼴(빈 값·`TODO`·`<…>`·`REPLACE`)이 아니다. `deps.readEnvFile()` 이 `NEXT_PUBLIC_SITE_URL` 을 담는다.
  - `merges` 둘(`merge-1`·`merge-2`)을 준 세계: `deps.git.listEpicMerges('before', 'merge-2')` 가 둘을 오래된 것부터 준다. `target.promote` 로 `merge-1` 판을 운영에 세운 뒤 `listEpicMerges(activeDeployment().commit, 'merge-2')` 는 `merge-2` 하나만 준다.
  - `collector`: `send` 로 받은 이벤트를 `events()` 가 넣은 순서로 돌려주고 네트워크를 부르지 않는다. `snapshot({ start, end })` 가 창 밖 이벤트를 세지 않는다.
  - `permissions: { d1Write: false }` 면 `checkPermissions().d1Write` 가 false, `tagApplied: false` 면 `promote` 뒤 `activeDeployment().commit` 이 null, `deploymentHistory()` 가 최근 것부터 준다.
- [ ] V3: ADR-0058 6절이 적은 심볼이 모두 그 경로에서 export 된다. `corepack pnpm typecheck` 가 green 이다. PR 본문에 `context/TASK-0a.md` 3절 표 차례로 심볼과 상태(실제·스텁)를 한 줄씩 적는다. 스텁이 던지지 않는다. `rg -n "createBrowserSmokeDriver" apps/web/scripts/release apps/web/test-support` 에서 정의가 `browser-smoke-driver.ts` 하나뿐이다.
- [ ] V4: `impl/TASK-0a.md` 와 PR 본문에 `context/TASK-0a.md` 6절 확인 항목 (가)~(바) 각각의 답이 한 줄씩 있다. 원격 없이 볼 수 없는 항목은 「확인 못함」 과 막힌 까닭을 적은 줄이면 충족이다.

## N. Notes

- stack_references: `~/.ai-config/references/infra/cloudflare-workers.md`, `~/.ai-config/references/infra/firebase-gcp.md`, `~/.ai-config/references/infra/integrations.md`
- 이 task 의 `authors` 는 비었다. 인수 테스트는 TASK-0d(QA)가 쓴다(INDEX N절).
- 이 task 가 `DoctorResult` 에 `warnings` 칸을 더하면 앞 증분 인수 TC-auto-deploy-s6-011(`toEqual({ ok, missing })`)이 TASK-0d 가 머지될 때까지 red 다. 그 시험은 CIC-0002(비필수)에서만 돌아 이 PR 의 머지를 막지 않는다. TASK-0d 가 그 단언을 고친다(`context/TASK-0d.md` 4절).
- `WATCH_REQUEST_TIMEOUT_MS` 는 스텁 값 0 으로 둔다. 감시 동작은 바꾸지 않는다(TASK-1 이 10_000 과 시간 제한 동작을 함께 채운다).
- 남은 위험: Cloudflare 권한 그룹 이름과 배포 목록 출력 꼴을 원격 없이 문서로만 맞춘다. 첫 실제 실행의 `deploy_doctor` 줄과 TC-016 이 확인한다.
