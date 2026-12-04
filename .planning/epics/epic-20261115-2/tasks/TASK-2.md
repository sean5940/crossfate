<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: done
epic-key: epic-20261115-2
task-id: TASK-2
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-epic-20261115-2-002, REQ-epic-20261115-2-003, REQ-epic-20261115-2-004, REQ-epic-20261115-2-005]
tested-by: [TC-epic-20261115-2-008, TC-epic-20261115-2-009, TC-epic-20261115-2-010, TC-epic-20261115-2-011, TC-epic-20261115-2-012, TC-epic-20261115-2-013, TC-epic-20261115-2-014, TC-scripts-smoke-mjs-db-003]
decided-by: [ADR-0034]
input-docs:
  - .planning/epics/epic-20261115-2/brief.md
  - .planning/epics/epic-20261115-2/context/TASK-2.md
  - .planning/epics/epic-20261115-2/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261115-2-TASK-2-e72c298ac882
---

# TASK-2: Worker 가 외부 문서 요청마다 착지 한 건을 Analytics Engine 에 쓰고 연기 테스트가 착지 제외 표지를 실으며 보고 스크립트와 배포 체크리스트를 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-epic-20261115-2-002~005(AC-epic-20261115-2-002~008), ADR-0034 2.2~2.6(`context/TASK-2.md`), EVT-epic-20261115-2-01(`landing`).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영 Worker 가 응답을 바꾸거나 기다리지 않고 외부 문서 요청마다 일곱 칸 데이터 포인트를 `crossfate_landing` 에 쓴다. 연기 테스트 요청은 세지지 않는다. 운영자가 `traffic-report --from --to [--post]` 로 주별 출처 표와 게시처별 7일 착지 수를 보고, 배포 체크리스트대로 기준선·미리보기 확인·게시를 한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 착지 판정·분류: `apps/web/lib/traffic/landing-classify.ts`(지원 언어는 `packages/narrate` 의 `LOCALES`), `apps/web/server/landing/decide.ts`, `apps/web/server/landing/landing-fetch.ts` 몸체.
  - 운영 호스트 판정: `apps/web/lib/hostPolicy.ts` 에 판정 함수 export 를 더한다(`noindexOffProduction` 의 동작과 운영 호스트 둘은 그대로). `withLanding` 의 기본 `isLandingHost` 가 그것을 쓴다.
  - Worker 진입점: `apps/web/worker.ts` 30행 `handler.fetch` 를 `withLanding` 으로 감싼다. 막는 나라 응답(`decision.kind === "respond"`)·`noindexOffProduction`·`scheduled` 는 그대로다. Worker env 타입(`EntryGateEnv` 쪽)에 `LANDING?`·`LANDING_MODE?` 를 더한다.
  - 바인딩: `apps/web/wrangler.jsonc` 맨 위 묶음에 `"analytics_engine_datasets": [{ "binding": "LANDING", "dataset": "crossfate_landing" }]`. `env.dev` 에는 더하지 않는다(운영 호스트가 아니라 쓰지 않는다).
  - 연기 테스트: `scripts/smoke-lib.mjs` 의 `landingSkipHeaders`·`smokeContextOptions`·`newSmokeContext` 몸체, `smokeBrowserContextOptions(token, runId)` 가 `smokeContextOptions(smokeMarkerHeaders(token, runId))` 와 같은 값을 내게 한다. `stripSmokeHeadersForOrigin` 이 다른 origin 요청에서 `x-crossfate-smoke` 도 뺀다. `scripts/smoke.mjs` 의 `newMarkedContext` 가 `newSmokeContext` 로 문맥을 만들고(`.newContext(` 직접 호출 0), `fetchGlobal` 이 `landingSkipHeaders()` 를 싣는다. 인자·단계·출력은 그대로다.
  - 보고 스크립트: `apps/web/server/metrics/traffic-report.ts` 몸체, `apps/web/scripts/ops/traffic-report.ts` 진입점(기존 ops 꼴). `runTrafficReport` 는 넘긴 `env` 만 읽는다.
  - 배포 체크리스트: `.planning/epics/epic-20261115-2/deploy-checklist.md`(ADR 2.6 항목, `context/TASK-2.md` 5절).
  - 비인수 단위 시험 고침: `scripts/smoke-lib.test.mjs` 323·324행(`smokeBrowserContextOptions` 기대값에 `x-crossfate-smoke: '1'`), `scripts/smoke-marker-wiring.test.mjs` 38~42행(문맥은 `newSmokeContext` 한 길로 만든다는 단언으로). 뜻은 그대로다. 새 단위 시험은 `apps/web/server/landing/__tests__/`·`apps/web/lib/traffic/__tests__/`·`apps/web/server/metrics/__tests__/` 에 둘 수 있다.
- 명시적 제외 (non-goals): 인수 시험 파일(QA 소유. TC-scripts-smoke-mjs-db-003 기대값은 TASK-0d 가 고쳤다). 공유 표지(TASK-1). GA4·동의 배너. 새 CI job·workflow. 운영 배포·바인딩 적용·게시·기준선 기록(사람). `LANDING_MODE` 를 `wrangler.jsonc` `vars` 로 박기(`keep_vars` 주석대로 대시보드 값).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 모든 페이지 응답(상태·헤더·본문, noindex 헤더), 막는 나라 안내, 예약 정리 작업, 연기 테스트의 결과 표지(ADR-0031) 동작과 다른 origin 헤더 빼기, `scripts/smoke-lib.test.mjs` 의 다른 단언, `apps/web/lib/__tests__/hostPolicy.test.ts`, 기존 ops 스크립트.

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브의 스텁·시험 도움 모듈·인수 테스트가 epic root 에 있어야 한다)
- 외부 자원·결정: 없음. 실제 Analytics Engine·Cloudflare API 는 부르지 않는다(시험은 대역·127.0.0.1 시험 서버).

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/epic-20261115-2 -t "TC-epic-20261115-2-0(08|09|10)"` 에서 TC-008·009·010 이 통과한다(외부 문서 요청만 1건씩 4건, 거른 까닭, 일곱 칸 `blobs`·`indexes`·`doubles`, 금지 문자열 없음, 쓰기가 던져도 같은 응답 객체와 `landing_write_failed` 한 줄).
- [ ] V2 [integration]: `corepack pnpm test integration_test/acceptance/epic-20261115-2 -t "TC-epic-20261115-2-011"` 에서 TC-011 이 통과한다(출처 열 경우·경로 묶음·로케일·utm 다듬기·`refHostOf`).
- [ ] V3 [integration]: `corepack pnpm test integration_test/acceptance/epic-20261115-2 -t "TC-epic-20261115-2-01[23]"` 에서 TC-012·013 이 통과한다(가중 주별 표 17.9·50.0·25.0, 출처 나눔, 자격 없으면 요청 0·종료 코드 0 아님, 게시 창 `[게시, +7일)`, 잘못된 `--post` 셋이 `TrafficArgsError`). 이 실행에서 시험 서버 밖 주소로 나간 요청이 없다.
- [ ] V4 [integration]: `corepack pnpm test integration_test/acceptance/epic-20261115-2 integration_test/acceptance/scripts-smoke-mjs-db` 에서 TC-014 와 TC-scripts-smoke-mjs-db-003 이 통과하고 scripts-smoke-mjs-db 의 다른 TC 결과가 epic root 와 같다. Grep `\.newContext\s*\(` 를 `scripts/smoke.mjs` 에 돌린 결과가 0 줄이고 `newSmokeContext(` 가 1 줄 이상이다.
- [ ] V5 [static]: `apps/web/wrangler.jsonc` 에 `analytics_engine_datasets` 묶음(`LANDING`·`crossfate_landing`)이 맨 위 한 곳에 있고, Grep `withLanding` 이 `apps/web/worker.ts` 에서 `handler.fetch` 를 감싼 한 곳을 찾는다. CIC-0001 명령 다섯(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 모두 종료 코드 0 이다. 고친 `scripts/smoke-lib.test.mjs`·`scripts/smoke-marker-wiring.test.mjs` 의 시험 수가 epic root 와 같다.
- [ ] V6 [static]: `.planning/epics/epic-20261115-2/deploy-checklist.md` 에 `context/TASK-2.md` 5절 항목(배포 전 넷, 배포, 1주차, 2주차 게시 셋과 글·표지 링크, 판정 기간 중 매주 보고, 조기 중단 셋, 롤백, 실패 관측, 운영 요청 `cf` 칸 확인)이 상태·확인 시각·근거 칸과 함께 있고 상태는 모두 「미확인」 이다. `git diff --name-only origin/epic/epic-20261115-2...HEAD` 가 2절 대상 경로·새 단위 시험·`.planning/epics/epic-20261115-2/impl/TASK-2.md` 밖 경로를 담지 않는다(`integration_test/**`·`test/acceptance/**`·`apps/web/components/**`·`.github/**` 없음).

## N. Notes

- stack_references: ~/.ai-config/references/infra/cloudflare-workers.md
- `newSmokeContext(browser, extra)` 는 헤더만 받는다. 지금 `newMarkedContext` 는 `{ locale: 'ko-KR' }` 같은 문맥 인자도 넘긴다(`scripts/smoke.mjs` 108행). 그 인자는 Accept-Language 로 한국어 경로를 받으려는 것이라 `extra` 에 `accept-language` 헤더로 옮기는 길이 6절 시그니처 안이다. 그 길로 연기 테스트 단계 결과가 달라지면(예: 페이지 안 `navigator.language` 에 기댄 단계) 시그니처를 넓히지 말고 `spec_gap` 으로 멈춘다.
- `decideEntryWithRelay` 가 `decision.request` 를 바꾸면 `withLanding` 이 보는 URL 이 공개 경로와 다를 수 있다. `pathGroupOf` 는 `/ko` 를 떼므로 한국어 rewrite 는 값이 같다. 다른 바뀜이 있으면 TASK-0a 대응표를 보고 원래 `request` 로 분류한다.
- 막는 나라 안내 응답(Next 를 거치지 않는다)은 감싸지 않아 착지로 세지 않는다. 판정 대상(한국 위주 유입)에서 벗어난 요청이라 받아들인다.
- 남은 위험: 운영 요청의 `cf.botManagement` 가 비어 있으면 확인 봇 거르기가 User-Agent 목록뿐이다. 배포 체크리스트 항목과 조기 중단 (다)가 본다.
