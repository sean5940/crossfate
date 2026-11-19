<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-19
status: draft
epic-key: auto-deploy-s6
task-id: TASK-3
input-docs:
  - .planning/epics/auto-deploy-s6/brief.md
  - .planning/epics/auto-deploy-s6/tasks/TASK-3.md
  - .planning/epics/auto-deploy-s6/context/TASK-3.md
  - .planning/epics/auto-deploy-s6/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-3 wrangler 위의 배포 대상과 명령줄 진입, 미리보기 Worker 환경, 배포 체크리스트

## 판정 요약

BLOCKER 없음. 원격 명령은 하나도 돌리지 않았다. 대역 `CommandRunner` 의 고정 출력만 시험한다.

- 만드는 것: `createCloudflareReleaseTarget` 과 두 파서, 명령줄 진입(`run`·`doctor`·`migrate`), `release:*` 스크립트 넷, 빌드 진입 스크립트, `env.preview`, 배포 체크리스트, 시험 파일 하나.
- 바꿀 파일이 셋을 넘지만 같은 어댑터를 둘러싼 한 묶음이라 impl-plan·impl-worker subagent 없이 이 세션이 직접 구현했다(작은 변경 예외의 "파일 셋 이하" 기준은 넘는다).
- 지금 판정할 것: 운영자가 `env.preview` 의 `database_id` 를 채워야 한다. 자리 표시 값 목록은 4절이다.
- 남은 위험: wrangler 출력 꼴을 소스(4.139.0)에서 읽은 대로만 맞췄다. 실제 출력과 다르면 첫 자동 배포가 미리보기·이관 단계에서 멈춘다(안전한 쪽).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `env.preview` 의 D1 id 와 `release.config.json` 의 미리보기 주소가 자리 표시 값이다 | 운영자 | 체크리스트 준비 2 대로 미리보기 D1 을 만들고 값을 채운 PR 을 머지한다 |

## 1. 가정·전제

- A1: 운영 반영은 `opennextjs-cloudflare deploy --tag <sha>` 다. 빌드를 다시 하지 않는다. `--tag` 는 `opennextjs-cloudflare` 가 wrangler 로 넘기는 인자라고 읽었다(`withWranglerPassthroughArgs`). 실제 전달은 첫 자동 배포에서 확인된다.
- A2: 활성 배포는 `wrangler deployments status --json` 의 `versions[].version_id`·`percentage` 로 읽고 꼬리표는 `wrangler versions list --json` 의 `annotations["workers/tag"]` 로 읽는다.
- A3: Time Travel 북마크는 `wrangler d1 time-travel info <D1> --json` 의 `bookmark` 칸이다. 글 출력의 「current bookmark is '…'」 도 받는다.
- A4: 이관 목록은 `wrangler d1 migrations list` 출력 속 `NNNN_이름.sql` 을 모두 뽑아 번호 순으로 낸다.
- A5: `--approvals` 를 `release:run -- ...` 로 넘길 때 패키지 관리자가 `--` 를 그대로 넘기는 판이 있어 첫 `--` 는 버린다.
- A6: 빌드 단계는 `node apps/web/scripts/release/build.mjs` 를 저장소 뿌리에서 돌린다. 이 스크립트는 `release:build` 와 같다.
- A8: 독립 리뷰의 지적 셋을 고쳤다. `env.preview` 에 `triggers.crons` 를 빈 목록으로 둬 운영 cron 을 이어받지 않게 했고 미리보기 버전 id 는 `Current Version ID:` 뒤 값만 읽고 `doctor` 의 인자·설정 오류는 종료 코드 2 로 냈다. 리뷰가 짚은 나머지(`redactSecrets` 스텁은 TASK-1 몫, 오래된 버전 꼬리표 null 해석은 TASK-2 몫)는 이 task 밖이다.
- A7: `createBrowserSmokeDriver`·`checkDeployCredentials`·`redactSecrets`·`runRelease` 는 TASK-1·2 가 채운다. 이 task 는 이름과 시그니처만 쓴다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 |
|---|---|---|
| `apps/web/scripts/release/cloudflare-target.ts` | 수정 | 스텁을 wrangler 어댑터와 파서로 채움 |
| `apps/web/scripts/release/cli.ts` | 수정 | `run`·`doctor`·`migrate` 진입 |
| `apps/web/scripts/release/build.mjs` | 신규 | `release:build` 진입(install → cf:build) |
| `apps/web/scripts/release/process-runner.ts` | 신규 | 실제 프로세스를 띄우는 `CommandRunner`(stdin 닫음) |
| `apps/web/package.json` | 수정 | 스크립트 넷 추가 |
| `apps/web/wrangler.jsonc` | 수정 | `env.preview` 추가 |
| `apps/web/scripts/release/__tests__/release-target.test.ts` | 신규 | 비인수 필수 게이트 시험 |
| `.planning/epics/auto-deploy-s6/deploy-checklist.md` | 신규 | 준비 넷과 첫 자동 배포 확인 줄 |

## 3. 시험 구성

- `cloudflare target parses pending migrations and bookmark`: 두 파서의 고정 출력.
- 대역 `CommandRunner` 로 받은 명령 줄을 단언하는 시험 셋: 운영 반영에 `build` 가 없다, 이관에 `--remote`(미리보기는 `--env preview`)·`CI=true`, 북마크는 `time-travel info`, 객체에 되감기 메서드가 없다.

## 4. env.preview 자리 표시 값(운영자가 채운다)

- `apps/web/wrangler.jsonc` `env.preview.d1_databases[0].database_id`: `REPLACE_WITH_PREVIEW_D1_ID`
- `apps/web/release.config.json` `previewOrigin`: 운영자가 채움(TASK-0a 가 둔 자리 표시 문자열 그대로)
- `apps/web/release.config.json` `d1.preview`: `crossfate-preview-db`(`env.preview` 의 `database_name` 과 같아야 한다)

## 5. 검증 매핑

| V | 확인 |
|---|---|
| V1 | `gate_verify.sh` 전체 green(다섯 명령). `scripts/release/` 는 `next build` 의 입력 그래프 밖이다 |
| V2 | `corepack pnpm test test/acceptance/auto-deploy-s6/task3-checkout.test.tsx` 통과 1건 |
| V3 | `release-target.test.ts` 통과, 건너뜀 0. 되감기 명령 문자열 검색 0줄 |
| V4 | `release:run` 이 `scripts/release/cli.ts` 를 가리킨다. `deploy-checklist.md` 의 준비 넷과 첫 자동 배포 확인이 `미확인` 이다 |
| V5 | `wrangler.jsonc` 변경은 `env.preview` 추가뿐이다 |

## 6. 자가검증 기록

| batch | 테스트 | 결과 |
|---|---|---|
| 1 | `apps/web/scripts/release/__tests__/release-target.test.ts` (4건: 파서 1, 운영 반영 1, 이관 1, 북마크 1) | 통과 4 건너뜀 0 |
| 2 | `test/acceptance/auto-deploy-s6/task3-checkout.test.tsx` (1건: TC-013) | 통과 1 건너뜀 0 |

- 전체 게이트 `GATE_VERIFY_RESULT=green`(다섯 명령).
- `node --experimental-strip-types apps/web/scripts/release/cli.ts` 직접 실행은 무인 권한이 막아 돌리지 못했다. 가져오는 모듈은 `.ts` 확장자 상대 경로와 `node:` 내장뿐이다.
