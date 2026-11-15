# TASK-0d 설계 사본 (scripts-smoke-mjs-db)

TASK-0d 는 인수 테스트 TC 아홉을 쓰고 그 시험이 기대는 실행 환경을 확인한다. 인용 줄(`> `)은 원문 그대로다. 테스트 계획 1절 공통 규칙과 TC 원문 아홉(4.1·4.3), 6절 시그니처(2.3), S4a 가 Source 에서 본 값(3절)은 같은 디렉터리 [TASK-0a.md](./TASK-0a.md) 에 있고 TC 를 쓰기 전에 그 파일 4절 전부를 읽는다. 결과 표 이름과 결과 저장 메서드 이름은 TASK-0a 의 구현 문서 `.planning/epics/scripts-smoke-mjs-db/impl/TASK-0a.md` 대응표를 따른다.

| 출처(Product 경로) | git blob |
|---|---|
| epics/scripts-smoke-mjs-db/test-plan.md | 51e6444e3343ebe3697c11cc65504d41cf2ad02f |
| decisions/adr/0031-smoke-test-markers.md | 262413e7d4656c0cd3669abef97b51504aa48c01 |

## 1. 시험 대역 batch 의 트랜잭션 성질(테스트 계획 N절)

> - TC-scripts-smoke-mjs-db-001 의 drop 대조는 시험 대역 `sqliteD1()` 의 `batch` 가 한 트랜잭션이라는 전제에 기댄다(운영 D1 은 문서로 확인됨, ADR-0031 2.1). 대역이 트랜잭션이 아니라 대조가 결과 행을 남기면 구현이 아니라 대역 문제일 수 있으니 TASK-0b 가 먼저 대역 성질을 확인하고 N절에 적는다. 이 단언을 `skip` 으로 넘기지 않는다.

lite 라 TASK-0b 가 없어 이 확인과 인수 테스트 작성을 QA task TASK-0d 가 맡는다. 대역은 `apps/web/lib/__tests__/sqliteD1.ts`(엔지니어 소유)다. 대역이 트랜잭션이 아니면 TASK-0d 는 대역을 고치지 않고 멈춘다(`spec_gap`, 고칠 몫은 엔지니어 task 다).

## 2. CLI 프로세스의 playwright 전제(테스트 계획 4절, ADR-0031 7절)

> TC-scripts-smoke-mjs-db-004 의 CLI 프로세스는 `process.execPath` 로 띄우고 작업 디렉터리는 저장소 뿌리다. 대상 막기가 브라우저 띄우기 앞이라 브라우저 실행 파일은 필요 없지만 모듈 머리의 playwright import 는 풀려야 한다. CIC-0002 의 `pnpm install` 이 playwright 패키지를 설치한다는 전제(ADR-0031 7절)에 기대고 `playwright install` 은 돌리지 않는다.

S4a 가 본 값: 루트 `package.json` devDependencies `playwright ^1.63.0`. `scripts/smoke.mjs` 12행이 `import { chromium } from "playwright"`, 149~152행이 `parseSmokeArgs` 인자 오류를 `process.exit(2)` 로 끝낸다(브라우저를 띄우기 전).

## 3. 시험 루트와 환경 머리(테스트 계획 4절)

> - 테스트 루트: integration TC(001~008)는 `integration_test/acceptance/scripts-smoke-mjs-db/`, widget TC(009)는 `test/acceptance/scripts-smoke-mjs-db/` 에 둔다. … 경로에 `acceptance` 가 들어 ADR-0031 7절 CIC-0002(`corepack pnpm test test/acceptance integration_test/acceptance`)에서 돌고 CIC-0001(`--exclude '**/acceptance/**'`)에서 빠진다.
> - 실행기: vitest. integration TC 파일은 머리에 `// @vitest-environment node`, widget TC 파일은 `// @vitest-environment jsdom` 을 둔다. 공유 설정 파일 없이 테스트 파일 안에서 정한다.

## 4. TC 와 구현 task 짝

| TC | oracle | green 으로 만드는 task |
|---|---|---|
| TC-scripts-smoke-mjs-db-001·002 | integration | TASK-1 |
| TC-scripts-smoke-mjs-db-003·004 | integration | TASK-1 |
| TC-scripts-smoke-mjs-db-005·006 | integration | TASK-2 |
| TC-scripts-smoke-mjs-db-007·008 | integration | TASK-2 |
| TC-scripts-smoke-mjs-db-009 | widget, `baseline: green` | 처음부터 green(TASK-1 이 깨지 않는다) |

TC-006 의 요약 줄은 TASK-0a 가 몸체까지 지은 `formatSmokeRunSummary` 로 만든다. 그래서 TC-006 이 TASK-1 에 기대지 않는다.
