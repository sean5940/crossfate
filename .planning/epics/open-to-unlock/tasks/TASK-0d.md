<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-10
last-reviewed: 2026-10-12
status: todo
epic-key: open-to-unlock
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: low
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 인수 테스트가 함께 쓸 실행 환경 확인과 픽스처·지원 모듈을 QA 경로 안에 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): 테스트 계획 1절 공통 규칙과 4절 실행 환경. 테스트 계획이 integration 층을 배정해 두는 테스트 실행 환경 task 다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: TASK-0b 가 TC 마다 같은 픽스처·금지 목록·모듈 대체·시각 기준을 다시 만들지 않고 가져다 쓴다. jsdom·node 두 환경과 `server-only` 대체, UTC 시간대, 기존 시험 대역 `sqliteD1()` 과 `julianday` 비교가 이 저장소에서 실제로 도는지 TC 를 쓰기 전에 확인된다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `integration_test/acceptance/open-to-unlock/support/` 와 `test/acceptance/open-to-unlock/support/`(파일 이름에 `.test.` 가 없는 지원 모듈): 픽스처 `ReportContent`(luck-deep 섹션 셋, match-deep 섹션 넷, 섹션마다 서로 다른 문장 둘 이상, 섹션 수가 다른 subjectId 를 상품마다 셋), 본문 문장 금지 목록 만들기(10자 이상 조각, 원문 문자열과 HTML 텍스트 양쪽 검색), 기준 시각 C(`2026-11-02T10:00:00+09:00`)와 시간 더하기 도우미, `PurchaseRecord` 시드 만들기, `PurchaseTimes` 행 만들기(배포 시각 D 앞뒤 행을 함께 만든다), `fetch` 바꿔 끼우기(지연·reject·`openReport` 응답) 도우미, 호출을 세는 `PaymentCanceller` 스텁, 언제나 허용·거부하는 `ReportAccess` 스텁, 기존 `sqliteD1()` 의 `prepare` 감싸기(쓰기 문장 기록 포함)와 `purchases` 행 직접 넣기(`product_id`·`settled`·`paid_at` 원문 문자열 지정), 임시 디렉터리 파일 저장소 만들기.
  - 환경 확인 테스트 `integration_test/acceptance/open-to-unlock/env.test.ts`(node)와 `test/acceptance/open-to-unlock/env.test.tsx`(jsdom). 테스트 이름은 `env:` 로 시작하고 TC-ID 를 쓰지 않는다.
- 명시적 제외 (non-goals): TC 본문(TASK-0b), `vitest.config.ts` 나 다른 공유 설정 파일(테스트 계획 4절·N절 7), `package.json` 의존성(TASK-0a 가 더한다), `apps/web/**`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): CIC-0001 필수 체크가 인수 테스트 경로를 돌리지 않는 것.

## 3. 의존성

- 선행 task: TASK-0a(지원 모듈이 스텁의 타입 `ReportContent`·`PurchaseRecord`·`PurchaseTimes`·`PaymentCanceller`·`ReportAccess` 를 import 하고, 테스트 의존성 `jsdom`·`@testing-library/react`·`server-only` 와 기존 `apps/web/lib/__tests__/sqliteD1.ts` 를 쓴다)
- 외부 자원·결정: Product `pipeline.yaml` 의 QA 소스 쓰기 범위가 `dart_test.yaml`·`flutter_test_config.dart` 를 담고 있어 nextjs 와 맞지 않는다(테스트 계획 N절 7). 이 task 는 `test/acceptance/**`·`integration_test/acceptance/**` 안에서만 쓴다.

## 4. 검증 기준

- [ ] V1 [integration·widget]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 `env:` 테스트가 모두 통과한다. 확인하는 것: (a) node 파일에서 `process.env.TZ = 'UTC'` 뒤 `new Date(2026, 0, 1).getTimezoneOffset()` 이 0, (b) `vi.mock('server-only', () => ({}))` 뒤 `apps/web/server/open-step/report-content.ts` 를 import 할 수 있다, (c) `vi.mock` 으로 `apps/web/server/open-step/report-content-source` 를 지원 모듈의 픽스처 원천으로 대체한 뒤 그 모듈을 import 하면 `getReportContentSource().report('luck-deep', <픽스처 subjectId>)` 가 픽스처 `ReportContent` 를, 없는 subjectId 에는 null 을 돌려준다, (d) jsdom 파일에서 `@testing-library/react` 로 `<div data-ux-key="x" />` 를 렌더하고 `[data-ux-key="x"]` 로 찾는다, (e) 기존 `sqliteD1()` 로 migrations 를 적용한 표에서 `update … where … returning` 한 문장이 바뀐 행을 돌려주고, `julianday('2026-12-02T09:30:00+09:00') < julianday('2026-12-02T01:00:00Z')` 가 참이다(TC-open-to-unlock-042 (6) 의 전제).
- [ ] V2 [integration]: 지원 모듈 확인 테스트(`env:` 접두)가 픽스처의 섹션 수(luck-deep 3·match-deep 4), 섹션마다 문장 둘 이상, 금지 목록의 모든 조각이 10자 이상이며 비어 있지 않음, 섹션 제목이 금지 목록에 들지 않음, 기준 시각 C 의 `toISOString()` 이 `2026-11-02T01:00:00.000Z` 임을 단언하고 통과한다.
- [ ] V3 [static]: `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose`(CIC-0001 의 테스트 명령)의 실행 파일 목록에 이 task 가 더한 파일이 0개이고 종료 코드 0 이다.
- [ ] V4 [static]: `git diff --name-only main` 이 `test/acceptance/**`·`integration_test/acceptance/**` 밖의 경로를 담지 않는다.

## N. Notes

- 이 task 는 nextjs 스택에서 테스트 실행 환경 파일(`dart_test.yaml`·`flutter_test_config.dart`)에 해당하는 공유 설정을 두지 않는다. 테스트 계획이 환경을 파일 머리 주석·`vi.mock`·`process.env.TZ` 로 정했기 때문이다. 대신 그 환경이 이 저장소에서 실제로 서는지와 공통 픽스처를 이 task 가 맡는다.
- V1 (e) 는 운영 D1 과 같은 SQLite 방언으로 `returning` 과 `julianday` 가 도는지만 본다. 파일 구현과의 판정 일치는 TASK-1 이 본다.
- 2026-10-12 재계획: 테스트 계획 새 판이 TC-open-to-unlock-042 에 상품 밖 행 (f) 와 오프셋 꼴 `paid_at` 행 (g) 를, TC-025·026·031·033 에 배포 시각 D 앞뒤 행을 넣어 지원 모듈에 `purchases` 행 직접 넣기와 `PurchaseTimes` 행 만들기를 더하고 V1 (e) 에 `julianday` 확인을 더했다.
