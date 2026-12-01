<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-01
last-reviewed: 2026-12-01
status: done
epic-key: auto-deploy-s6-i2-redo
task-id: TASK-0a
input-docs:
  - .planning/epics/auto-deploy-s6-i2-redo/tasks/TASK-0a.md
  - .planning/epics/auto-deploy-s6-i2-redo/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0058 6절 심볼 스텁과 시험 세계 채우기

## 판정 요약

- 만드는 것: ADR-0058 6절의 새 심볼과 바뀐 심볼을 모두 export 한다. 상수·타입·시험 세계는 실제 값으로 채운다. 나머지는 던지지 않는 스텁이다.
- 지금 판정할 것: `createCloudflareReleaseTarget` 의 `fetch` 옵션을 ADR 은 필수로 적었다. 이 task 는 선택 옵션으로 두었다. 필수로 두면 이 task 가 손대지 않기로 한 `cli.ts` 의 다른 호출처까지 바꿔야 해서다. TASK-2 가 실제 동작을 채울 때 필수로 올릴지 정한다.
- 남은 위험: 인수 시험 TC-auto-deploy-s6-011 은 `DoctorResult` 에 `warnings` 칸이 생겨 `toEqual({ ok, missing })` 이 깨진다. TASK-0d 가 고칠 몫이고 CIC-0002 는 머지 기준이 아니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| Cloudflare 권한 그룹 이름(「Workers Scripts Write」·「D1 Write」) | TASK-2 | 공개 문서나 실제 토큰 정책 응답으로 이름을 확인한다 |

다르게 간 점:

- `createBrowserSmokeDriver` 를 import 하던 곳은 `cli.ts` 하나뿐이었다. context 5절은 넷이라 했지만 `run.ts`·`dev-stage.ts`·`release-fakes.ts` 는 타입만 `preview-smoke.ts` 에서 가져온다.
- `cli.ts` 의 `previewDatabaseId` 는 null 로 두었다. 실제 값을 읽는 일은 TASK-2 몫이다.
- `runRelease` 는 아직 `readEnvProduction()` 을 직접 쓴다. `deps.readEnvFile` 로 옮기는 일은 TASK-1 몫이다.
- 시험 세계 `collector.snapshot` 의 기준 시각은 이벤트의 `live_at` 이다. `live_at` 이 `none` 이면 대역이 이벤트를 받은 시각을 쓴다. 창은 두 끝을 포함한다.
- 시험 세계 `listEpicMerges` 는 `merges` 를 주지 않으면 병합 하나를 지어 준다. 커밋은 `to`, 에픽은 `auto-deploy-s6-i2-redo`, `mergeCommitAt` 은 마지막으로 만든 `input()` 값이다. `from` 위치와 지금 운영 판 커밋 위치 가운데 뒤의 것 다음부터 `to` 까지를 준다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · `gate_verify.sh --base origin/epic/auto-deploy-s6-i2-redo` green, 인수 시험 경로 diff 없음<br>V2 충족 · unit `release-world-i2.test.ts`<br>V3 충족 · typecheck green, `createBrowserSmokeDriver` 정의는 `browser-smoke-driver.ts` 하나<br>V4 충족 · 아래 Notes 와 PR 본문 | 해당 없음(심볼 추가와 파일 옮기기) | 시험을 먼저 써서 red 를 본 뒤 시험 세계를 채웠다 | 테스트: `apps/web/scripts/release/__tests__/release-world-i2.test.ts`(새 파일), `release-world.test.ts`·`release-stages.test.ts`·`release-target.test.ts`(바뀐 타입에 맞춤)<br>테스트 이름: 시험 세계 기본값·병합 목록·측정 대역·권한과 꼬리표·이관 SQL 을 단언<br>케이스 판단: 기존 시험은 `createdAt` 칸이 늘어 `toEqual` 값만 고쳤고 후보 판 둘은 `toMatchObject` 로 바꿨다<br>주석 문체: 한국어 통제 문장 |

## N. Notes

context 6절 확인 항목의 답이다.

- (가) 같다. 진입점은 `promote-stage.ts` 의 `runPromoteStage(input: PromoteStageInput, deps: StageDeps): Promise<PromoteStageResult>` 이다. `finishRelease` 는 그 안의 `finish()` 함수 끝에 잇는다.
- (나) 확인 못함(일부). 무인 실행에서 웹 문서를 볼 길이 없어 권한 그룹 이름 「Workers Scripts Write」·「D1 Write」 는 확인하지 못했다. 설치된 wrangler 4.x 소스에서 본 경로는 토큰 확인 `/user/tokens/verify`, 권한 그룹 `/accounts/{account_id}/tokens/permission_groups`·`/accounts/{account_id}/iam/permission_groups`, 계정 소유 토큰 `/accounts/{account_id}/tokens/...` 다. 미리보기 설정은 지금 코드가 이미 `/accounts/{account}/workers/workers/{worker}` 의 `subdomain.previews_enabled` 를 읽는다.
- (다) `wrangler deployments list --json` 은 최근 배포 10개를 낸다. 출력은 API `/accounts/{id}/workers/scripts/{name}/deployments` 의 `deployments` 배열이고 각 항목은 `{ id, created_on, versions: [{ version_id, percentage }] }` 다. wrangler 가 `created_on` 으로 오래된 것부터 정렬하므로 `deploymentHistory` 는 뒤집어야 한다. 꼬리표는 배포가 아니라 버전 annotations `workers/tag` 에 붙으니 `versions view` 로 읽는다. 운영 판에 실제로 붙어 있는지는 원격 없이 확인 못함이다.
- (라) `git log --merges --first-parent origin/main -20` 의 제목은 모두 `Merge pull request #N from sean5940/<가지>` 꼴이다. `Merge branch 'epic/…'` 꼴은 없다. 다만 `epic/` 가 아닌 가지(`fix/`·`ci/`·`feat/`·`sdlc/`)의 병합이 섞여 있다.
- (마) 닿는다. `apps/web/wrangler.jsonc` 운영 설정의 `routes` 가 `crossfate.app`·`www.crossfate.app` 을 `custom_domain` 으로 묶는다. `/result/[id]` 페이지는 `getReading(id)` 로 저장소(운영은 D1)를 읽고 없으면 `notFound()` 를 낸다.
- (바) `task2-run.test.ts` 의 `activeDeployment()` `toEqual(before)` 는 `createdAt` 이 판마다 고정이라 깨지지 않는다. TC-auto-deploy-s6-011 의 `toEqual({ ok, missing })` 는 `warnings` 칸 때문에 red 가 된다. TC-auto-deploy-s6-001 의 「기록 줄이 `log` 마지막 줄」 단언과 함께 TASK-0d 가 고친다.
