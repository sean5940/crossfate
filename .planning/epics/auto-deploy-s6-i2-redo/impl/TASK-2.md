<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-02
last-reviewed: 2026-12-02
status: draft
epic-key: auto-deploy-s6-i2-redo
task-id: TASK-2
input-docs:
  - .planning/epics/auto-deploy-s6-i2-redo/brief.md
  - .planning/epics/auto-deploy-s6-i2-redo/tasks/TASK-2.md
  - .planning/epics/auto-deploy-s6-i2-redo/context/TASK-2.md
  - .planning/epics/auto-deploy-s6-i2-redo/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 Cloudflare 어댑터 권한 확인·배포 목록과 CLI 의 --epic·--env·--record 새 칸

## 판정 요약

- 만드는 것: `cloudflare-target.ts` 에 `checkPermissions`·`permissionsFromPolicies`·`deploymentHistory` 를 채우고 `cli.ts` 가 `--epic`·`--env` 를 받아 실제 git·GA4·미리보기 D1 id 의존과 `--record` 새 칸을 잇는다.
- 지금 판정할 것:
  - 권한 그룹 이름은 ADR 가정 이름 「Workers Scripts Write」·「D1 Write」 를 그대로 썼다. TASK-0a 확인 (나)가 이름을 확인하지 못했다(기본 갈래, ADR-0058 2.6). 이름이 다르면 정책 판정이 거짓으로 떨어져 사전 점검이 멈춘다.
  - 정책 판정의 자원 조건: 키가 `com.cloudflare.api.account.<계정 id>` 나 `com.cloudflare.api.account.*` 이고 값이 `"*"` 인 정책만 센다. 거부(`deny`) 정책이 같은 그룹을 막으면 거짓이다. ADR 은 「이 계정 자원에 붙어 있으면」 만 적었다.
  - 행동 확인으로 내려가는 조건: ADR 은 「정책 조회가 403 이면」 이다. 구현은 403 말고도 정책을 못 읽은 모든 경우(검증 실패·네트워크 실패·5xx)에 행동 확인으로 내려간다. 행동 확인은 미리보기 자원에만 닿고 판정이 서지 않으면 `unknown` 에 둘 다 거짓이라 더 위험해지지 않는다.
  - 행동 확인 두 갈래:
    - Workers 는 미리보기 Worker(`<productionWorker>-<previewEnv>`, 지금 `crossfate-preview`)의 `script-settings` 를 GET 한 값 그대로 PATCH 한다. 배포를 만들지 않는 API 를 골랐다.
    - D1 은 `wrangler d1 execute <d1.preview> --env <previewEnv> --remote` 로 `_release_doctor` 표에 한 줄을 쓰고 지운다. 미리보기 D1 이름이 운영 D1 이름과 같으면 부르지 않는다.
    - 각 갈래는 성공이면 참, 401·403·인증 오류 출력이면 거짓, 그 밖은 판정 없음이다. 둘 다 판정 없음이면 `unknown` 이다.
  - 배포 목록은 `wrangler deployments list --json`(TASK-0a 확인 (다))을 읽는다. 배열과 `{ deployments }` 꼴을 모두 받는다. `created_on` 기준 최근 것부터 정렬하고 배포마다 트래픽이 가장 큰 버전의 꼬리표를 `versions view` 로 읽는다. 읽지 못하면 빈 목록이다(기본 갈래, ADR-0058 2.7).
  - `createdAt` 은 wrangler 가 준 글을 그대로 둔다(`2026-11-30T01:02:03.000000Z` 꼴, 끝이 `Z`). 기존 `activeDeployment` 시험이 이 원문을 고정해 둬서 고치지 않았다.
  - 측정 sender 의 환경은 `.env.production` 위에 프로세스 환경을 얹은 것이다. 측정 ID `GA4_MEASUREMENT_ID` 가 `.env.production` 에만 있기 때문이다. API secret 은 프로세스 환경에서만 온다.
  - `doctor`·`run` 이 `dev`·`promote` 와 같은 의존 생성 함수(`realDeps`, 시험은 `stageDeps`)를 쓰게 바꿨다. `migrate` 는 그대로 target 하나만 만든다.
  - `checkPermissions` 는 `CLOUDFLARE_API_TOKEN` 과 `CLOUDFLARE_ACCOUNT_ID` 가 모두 있어야 판정한다. wrangler OAuth 로그인만 한 사람의 `release:doctor` 는 TASK-1 이 권한 항목을 채운 뒤 종료 코드 2 로 멈춘다. 무인 S6 는 토큰을 쓰고 모자라면 시작하지 않는 쪽이라 이렇게 뒀다.
  - D1 행동 확인은 `_release_doctor` 표를 남기고 행만 지운다. 미리보기 D1 에만 있다. 다음 확인이 `create table if not exists` 로 같은 표를 다시 쓴다.
  - 권한 확인 API 요청 하나에 10초 시간 제한을 걸었다. 만료는 판정 없음으로 떨어진다.
  - 미리보기 D1 id 는 `env.preview.d1_databases` 에서 `database_name` 이 `config.d1.preview` 인 항목을 고르고 없으면 첫 항목이다.
  - `--epic`·`--env` 는 공용 옵션이라 `doctor`·`migrate`·`dev` 는 값을 받고도 쓰지 않는다. 사용법 줄은 `run`·`promote` 에만 적었다.
  - `--env` 가 두 값 밖이면 `run` 은 종료 코드 1(기존 인자 오류와 같다)로 끝난다. `promote` 는 다른 인자 오류처럼 `changed: none` 기록을 쓰고 1 로 끝난다. `promote` 기록 파일에는 새 칸을 더하지 않았다(ADR 6절의 `--record` 새 칸은 `run` 기록이다).
- 남은 위험:
  - 대역 시험은 실제 권한 API 응답 꼴·`script-settings` PATCH 가 받는 본문·배포 목록 출력을 보지 못한다. 첫 실제 실행의 `deploy_doctor` 줄과 TC-016 서명이 본다.
  - `doctor` 가 다섯 항목을 모두 보는 것은 TASK-1 이 `checkDeployCredentials` 를 채운 뒤다. 이 task 는 실제 의존(권한 확인·미리보기 D1 id)을 넘기는 데까지다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 (Cloudflare 어댑터) | V1 충족 · `corepack pnpm test apps/web/scripts/release/__tests__/cloudflare-i2.test.ts` 13건 통과, 건너뜀 0. 구현 전 스텁 위에서 8건 red 를 먼저 봤다. 리뷰 뒤 정렬 시험 1건을 더했다 | 영향은 `cloudflare-target.ts` 한 파일. `createCloudflareReleaseTarget` 을 부르는 곳은 `cli.ts` 뿐이고 `fetch` 칸은 선택이라 기존 호출이 그대로 컴파일된다 | 스텁 위 red 가 곧 red-first 다(8 failed / 4 passed) | 테스트: apps/web/scripts/release/__tests__/cloudflare-i2.test.ts<br>테스트 이름: 동작을 한국어 문장으로(정책 넷·조회 경로 둘·행동 확인 둘·실패·자격 없음·운영 이름 겹침·목록 셋)<br>케이스 판단: task V1 의 네 단언을 빠짐없이 옮기고 거부 정책·계정 소유 토큰·`{ deployments }` 꼴·명령 throw 를 더했다<br>주석 문체: 한국어 통제 문장 |
| 2 (CLI) | V2 충족 · `corepack pnpm test apps/web/scripts/release/__tests__/cli-i2.test.ts` 11건 통과, 건너뜀 0. 구현 전 5건 red 를 먼저 봤다. 리뷰 뒤 사전 점검 의존 전달·DB 이름 고르기 시험 2건을 더했다<br>V3 충족 · 아래 Notes 「인수 시험 전후」. 새 실패 0건<br>V5 · 아래 Notes 「게이트」 | `cli.ts` 를 import 하는 시험은 `release-cli.test.ts`·`cli-i2.test.ts` 둘이다. 둘 다 통과한다 | 스텁 위 red 5건(`--epic`·`--env` 전달, `--record` 새 칸, `previewDatabaseIdFromWrangler`) | 테스트: apps/web/scripts/release/__tests__/cli-i2.test.ts<br>테스트 이름: 동작을 한국어 문장으로<br>케이스 판단: V2 의 넷(전달·기본값, staging 종료 코드, 앞 칸 셋 보존과 새 칸, doctor 다섯 항목 문법)에 비밀 가림과 `wrangler.jsonc` 읽기를 더했다. 실행기 본체 `runRelease`·`runPromoteStage` 만 `vi.mock` 으로 바꿨다<br>주석 문체: 한국어 통제 문장 |

## N. Notes

### 인수 시험 전후 (V3, 2026-12-02)

- 명령: `corepack pnpm test test/acceptance/auto-deploy-s6 test/acceptance/auto-deploy-s6-i2-redo --reporter=json`
- base(`origin/epic/auto-deploy-s6-i2-redo` 882367b0, detach worktree): 73건 가운데 통과 60, 실패 13.
- head: 73건 가운데 통과 60, 실패 13.
- 실패 13건의 testcase 이름 집합이 base 와 같다. 모두 TASK-1 몫 TC(001~007·009~014)다. 이 PR 이 새로 깨뜨린 것은 0건이다.
- 인수 시험은 `createCloudflareReleaseTarget`·CLI 를 부르지 않는다(테스트 계획 4절).

### 자율 리뷰 반영 (2026-12-02)

- 고침: doctor 시험이 다섯 항목 문법만 봐서 의존 전달을 잡지 못했다. `doctorDeps` 에 넘어간 `previewDatabaseId` 와 권한 확인 결과를 단언하는 시험을 더했다. 다섯 항목 전부의 단언은 TASK-1 이 `checkDeployCredentials` 를 채운 뒤에 선다.
- 고침: 배포 목록 정렬 시험이 이미 정렬된 입력만 써서 단순 뒤집기도 통과했다. 섞인 순서·시각 없음·같은 시각 경우를 더했다.
- 고침: 권한 확인 API 요청에 10초 시간 제한을 걸었다.
- 고침: 미리보기 D1 id 를 DB 이름으로 고르게 했다.
- 고치지 않음(판정 요약에 적음): OAuth 로그인만으로는 권한 판정이 서지 않는 것, `_release_doctor` 표가 남는 것, 공용 옵션 `--epic`·`--env` 를 다른 하위 명령이 무시하는 것.
- 고치지 않음: `deploymentHistory` 가 배포마다 `versions view` 를 차례로 부른다. 이 목록을 읽어 되돌릴 판을 고르는 코드는 TASK-1 몫이라 거기서 개수를 맞춘다.

### 확인한 권한 그룹 이름·배포 목록 출력 꼴 (V4)

- 권한 그룹 이름: 무인 세션이라 Cloudflare 문서와 실제 토큰을 보지 못했다. TASK-0a 답과 같이 미확인이다. ADR 가정 이름을 `PERMISSION_GROUP_NAMES` 상수 한 곳에 뒀다.
- API 경로: TASK-0a 답과 같다(`/user/tokens/verify` → `/user/tokens/{id}`, 계정 소유 토큰은 `/accounts/{id}/tokens/…`). 행동 확인은 `/accounts/{id}/workers/scripts/{미리보기 Worker}/script-settings` 를 더 쓴다. 이 경로는 TASK-0a 답에 없던 것이다.
- 배포 목록: TASK-0a 답과 같다(`wrangler deployments list --json`, 항목 `{ id, created_on, versions: [{ version_id, percentage }] }`, 오래된 것부터).
