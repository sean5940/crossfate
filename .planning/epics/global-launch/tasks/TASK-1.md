<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-29
last-reviewed: 2026-10-29
status: done
epic-key: global-launch
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-global-launch-010, REQ-global-launch-011, REQ-global-launch-014, REQ-global-launch-020]
tested-by: [TC-global-launch-021, TC-global-launch-022]
decided-by: [ADR-0012]
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-global-launch-TASK-1-8f271e0aabf0
---

# TASK-1: Worker 진입점이 접속 나라를 내부 헤더 하나로 늘 덮어써 넘기고 순수 함수가 접속 갈래 다섯을 정한다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0012 2절 「나라 헤더」·「접속 갈래」와 6절 `sale-region.ts`·`access-country.ts`·`access-country-source.ts`(원문 `context/TASK-0a.md` 2절). REQ-global-launch-010·011·014·020 의 판정 바탕.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 서버 코드가 `getAccessCountry()`·`classifyAccess()` 로 접속 갈래(`blocked`·`eu_uk`·`kr`·`overseas`·`unknown`)를 얻는다. 손님이 보낸 같은 이름 헤더로 나라를 바꿀 수 없고 시험 나라 헤더는 `ALLOW_TEST_COUNTRY === '1'` 일 때만 읽힌다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/lib/geo/sale-region.ts`: 나라 목록 상수 다섯(EU 27개 순서, 딸린 지역 10곳 순서, 둘과 `GB` 를 이은 38개, `['XX', 'T1']`, 기존 `blocked.ts` 값을 다시 내보내는 `BLOCKED_COUNTRY_CODES`), `normalizeCountry`, `classifyAccess`(2절 순서 1~5).
  - `apps/web/lib/geo/access-country.ts`: `withAccessCountryHeader`·`readAccessCountry`.
  - `apps/web/worker.ts`: 막는 나라 판정 뒤, OpenNext 처리기로 넘기기 전에 `withAccessCountryHeader(request, request.cf?.country, env)` 를 부른다. 막는 나라 응답과 `noindexOffProduction` 은 그대로다.
  - `apps/web/server/global-launch/access-country-source.ts`: `getAccessCountry`(`next/headers` 의 `headers()` 에서 `readAccessCountry`). `getSaleContext` 는 TASK-3 이 `saleContextFor` 를 채운 뒤에 의미가 있지만 몸체(한 줄 위임)는 이 task 가 쓴다.
  - 기존 `apps/web/lib/geo/blocked.ts` 의 SA·QA·CN 목록은 값을 옮기지 않고 export 만 더한다.
- 명시적 제외 (non-goals): 판매 제안·결제 시작(TASK-3), 첫 진입 언어 이동(TASK-6, 같은 `worker.ts` 에 뒤에 붙는다), 화면. `lib/geo/visitor.ts` 의 `cf-ipcountry` 읽기(출생지 기본 나라)는 바꾸지 않는다. `wrangler.jsonc` 에 `ALLOW_TEST_COUNTRY` 를 두지 않는다.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): SA·QA·CN 차단 응답(상태·본문), 개발 서버·미리보기 주소의 색인 막기 헤더, 매일 도는 보관 기간 정리(`scheduled`), 출생지 기본 나라.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: Next.js 가 이 Worker 진입점 밖의 다른 진입점으로도 서빙되면(ADR-0012 3절 리스크 둘째 행) 그 진입점에도 같은 덮어쓰기를 두고 PR 본문에 적는다. TASK-0a 대응표에 다른 진입점이 없다고 적혀 있으면 이 줄은 해당 없다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-02[12]"` 에서 TC-global-launch-021·022 의 테스트가 모두 통과한다(손님 헤더 버림, 시험 헤더는 환경 값이 `'1'` 일 때만, 38개 `eu_uk`, `KR`·`kr`·`' kr '` 의 `kr`, SA·QA·CN `blocked`, MF 포함 여섯 `overseas`, 그 밖 `unknown`).
- [ ] V2 [static]: `worker.ts` diff 에서 `isBlockedCountry` 판정과 `blockedResponse()` 줄이 그대로이고 `withAccessCountryHeader` 호출이 막는 나라 갈래 밖(처리기로 넘기는 갈래)에만 있다. `rg -n "ALLOW_TEST_COUNTRY" apps/web/wrangler.jsonc apps/web/.env.example` 출력이 없거나 주석뿐이다(운영 환경 값에 두지 않는다, ADR-0015 6 배포 전 확인).
- [ ] V3 [static]: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이다.
- [ ] V4 [integration·widget]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 base(epic root)에서 통과하던 테스트가 이 PR 에서 하나도 실패하지 않는다(TC 별 결과 표를 PR 본문에 적는다).

## N. Notes

- 시험 나라 헤더가 빈 값이면 `ALLOW_TEST_COUNTRY` 가 `'1'` 이어도 헤더가 없는 것으로 보고 `cfCountry` 를 넣는다(INDEX N절 상류 확인 요청 3). 테스트 계획은 이 경우를 시험하지 않는다.
- `normalizeCountry` 는 `'USA'`·`'1A'` 같은 두 글자 영문이 아닌 값을 null 로 본다(TC-global-launch-022). 딸린 지역 목록 밖의 지역(MF 등)은 넣지 않는다(PRD N절 Q-global-launch-15).

### blocked 사유 (2026-10-29)

멈춘 이유: 이 task 의 TC 실행 수가 진입 웨이브에서 얼린 TC 별 테스트 수(잠금 기록 tc_counts)와 다르거나 skip 이 있거나 red 다 (`tc_mismatch`)
재개 조건: TC 이름 앞머리·skip·실패를 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #223 · head 6855def · tests: {"assigned": ["TC-global-launch-021", "TC-global-launch-022"], "counts": {"TC-global-launch-021": {"run": 3, "skipped": 0}, "TC-global-launch-022": {"run": 3, "skipped": 0}}, "expected": {"TC-global-launch-021": 3, "TC-global-launch-022": 3}, "load_errors": [], "mismatch": [], "mode": "tc", "red": ["TC-global-launch-021", "TC-global-launch-022"], "signed": []} · 검증: sdlc_task_verify (2026-10-29)

### blocked 사유 (2026-10-29)

멈춘 이유: 독립 검토의 차단 finding 이 반증에서 살아남았다 (`review_block`)
재개 조건: 원장 task_verify_blocked 행과 판정 캐시의 차단을 고친 커밋을 올린 뒤 todo 로 되돌린다
근거: PR #223 · head 7f3cb57 · review: {"cached": false, "fallback": "same_runtime", "independence": "process-only", "manifest_sha": "c93eb5a2ee7a578f9791af149b317d161cfcb9325d906076c41799a62dad7700", "ok": false, "producer": "claude", "producer_source": "actual", "reason": "review_block", "risk": "high", "runtime": "claude", "slots": ["review/build/s1"], "survivors": [], "verdict": "impossible"} · 검증: sdlc_task_verify (2026-10-29)
