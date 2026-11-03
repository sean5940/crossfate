<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-10
last-reviewed: 2026-10-13
status: done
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
evidence: verify-open-to-unlock-TASK-0d-24a76fd4aa13-r1
---

# TASK-0d: 새 TC 가 함께 쓸 궁합 유료 항목 픽스처·두 세션·문구 패턴·시간대 도우미를 QA 경로의 지원 모듈에 더하고 환경을 확인한다

## 1. 목적

- 연결되는 brief 능력 (Capability): 테스트 계획 1절 공통 규칙(2026-10-13 판)과 4절 실행 환경. 테스트 계획이 integration 층을 배정해 두는 테스트 실행 환경 task 다. 첫 판 지원 모듈은 main 에 있다(N절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: TASK-0b 가 새 TC 와 관측이 바뀐 TC 에서 궁합 유료 항목 픽스처·금지 목록, 세션 P·O, `PAYER_ONLY_PATTERNS`·`LEGAL_TIMING_PATTERNS`·`PAYMENT_TIMING_PATTERNS` 와 약관 문장 나누기, 시간대 바꾸기, HTML 을 DOM 으로 읽기를 다시 만들지 않고 가져다 쓴다. 그 도우미가 이 저장소에서 실제로 서는지 TC 를 쓰기 전에 확인된다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `integration_test/acceptance/open-to-unlock/support/` 와 `test/acceptance/open-to-unlock/support/`(파일 이름에 `.test.` 가 없는 지원 모듈)에 더한다.
    - 궁합 유료 항목 픽스처: match-deep subjectId 마다 `{ score: 87, cards: [{ kind: 'strength', text }, { kind: 'friction', text }], advice }`. 카드·조언 문장은 서로 다르고 10자 이상이며 리포트 픽스처 어디에도 없다. `vi.mock` 으로 `apps/web/server/open-step/match-paid-items-source` 를 대체하는 원천과 궁합 유료 항목 금지 목록(카드·조언 문장, `score` 틀에 87 을 넣은 문자열) 만들기.
    - 리포트 픽스처의 제목·섹션 제목에 `getMatchPaidItemsLabels('ko')` 의 `strength`·`friction`·`adviceHeading` 값과 `score` 틀의 `{score}` 앞 글자가 들지 않는지 보는 전제 도우미.
    - 세션 P·O: 세션 O 는 쿠키·헤더가 빈 `Request` 와 `next/headers` 대체 값, 세션 P 는 TASK-0a PR 대응표가 적은 소유 쿠키(이름·시험용 값)를 `cookie` 헤더와 `cookies()` 대체 값에 담는다. 두 세션 렌더의 `report_area` HTML 을 뽑아 견주는 도우미.
    - 문구 패턴 상수 `PAYER_ONLY_PATTERNS`·`LEGAL_TIMING_PATTERNS`·`PAYMENT_TIMING_PATTERNS`(테스트 계획 1절 원문 그대로)와 블록 요소(`p`·`li`·`dd`·`td`·`h1`~`h6`)의 텍스트를 마침표 뒤에서 나누는 약관 문장 나누기.
    - HTML 문자열을 `jsdom` 의 `JSDOM` 으로 읽어 Key 로 요소를 찾는 도우미(TC-open-to-unlock-046·048), 렌더 결과 전체의 `textContent` 와 `title`·`aria-label`·`placeholder` 속성 값을 모으는 도우미(TC-open-to-unlock-050·052·062·063).
    - `process.env.TZ` 를 바꾸고 되돌리는 도우미(TC-open-to-unlock-044), `MutationObserver` 로 문서 변화를 기록하는 도우미(TC-open-to-unlock-049).
  - 환경 확인 테스트 `integration_test/acceptance/open-to-unlock/env.test.ts`(node)와 `test/acceptance/open-to-unlock/env.test.tsx`(jsdom)에 `env:` 로 시작하는 테스트를 더한다. TC-ID 를 쓰지 않는다.
- 명시적 제외 (non-goals): TC 본문(TASK-0b), `vitest.config.ts` 나 다른 공유 설정 파일(테스트 계획 4절·N절 7), `package.json` 의존성, `apps/web/**`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): CIC-0001 필수 체크가 인수 테스트 경로를 돌리지 않는 것, 첫 판 지원 모듈을 쓰는 지금의 TC 와 `env:` 테스트가 green 인 것.

## 3. 의존성

- 선행 task: TASK-0a(지원 모듈이 `MatchPaidItems`·`MatchPaidItemsLabels`·`getMatchPaidItemsLabels`·`OPEN_STEP_PURCHASE_COLUMNS` 타입·심볼을 import 하고, 세션 P 쿠키 이름·시험용 값을 TASK-0a PR 대응표에서 읽는다)
- 외부 자원·결정: Product `pipeline.yaml` 의 QA 소스 쓰기 범위가 `dart_test.yaml`·`flutter_test_config.dart` 를 담고 있어 nextjs 와 맞지 않는다(테스트 계획 N절 7). 이 task 는 `test/acceptance/**`·`integration_test/acceptance/**` 안에서만 쓴다.

## 4. 검증 기준

- [ ] V1 [integration·widget]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 `env:` 테스트가 모두 통과한다. 새로 확인하는 것: (a) `vi.mock` 으로 `match-paid-items-source` 를 픽스처 원천으로 대체한 뒤 `getMatchPaidItemsSource().items(<픽스처 subjectId>)` 가 픽스처를, 없는 subjectId 에 null 을 돌려준다, (b) 세션 O 의 `Request` 에 `cookie` 헤더가 없고 세션 P 의 `Request` 에 TASK-0a 가 적은 쿠키 이름이 있으며 `next/headers` 대체가 두 세션에서 다른 `cookies()` 값을 낸다, (c) node 파일에서 `new JSDOM(html).window.document` 로 `[data-ux-key="x"]` 를 찾는다, (d) TZ 도우미로 `'America/Los_Angeles'` 로 바꾸면 `new Date(2026, 0, 1).getTimezoneOffset()` 이 0 이 아니고 되돌리면 0 이다, (e) jsdom 파일에서 `MutationObserver` 기록 도우미가 요소 하나를 더한 변화를 한 건 기록한다.
- [ ] V2 [integration]: 지원 모듈 확인 테스트(`env:` 접두)가 궁합 유료 항목 픽스처의 카드 둘·문장 10자 이상·리포트 픽스처 문장과 겹치지 않음, 금지 목록에 `score` 틀에 87 을 넣은 문자열이 듦, 세 패턴 상수가 테스트 계획 1절 원문과 같음(`PAYER_ONLY_PATTERNS` 넷·`LEGAL_TIMING_PATTERNS` 셋·`PAYMENT_TIMING_PATTERNS` 셋), 약관 문장 나누기가 `<p>가. 나.</p><h2>다</h2>` 에서 조각 셋을 냄을 단언하고 통과한다.
- [ ] V3 [static]: `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose`(CIC-0001 의 테스트 명령)의 실행 파일 목록에 이 task 가 더하거나 고친 파일이 0개이고 종료 코드 0 이다.
- [ ] V4 [static]: `git diff --name-only main` 이 `test/acceptance/**`·`integration_test/acceptance/**` 밖의 경로를 담지 않는다. 첫 판 `env:` 테스트가 이름 그대로 남아 통과한다.

## N. Notes

- 이 task 는 nextjs 스택에서 테스트 실행 환경 파일(`dart_test.yaml`·`flutter_test_config.dart`)에 해당하는 공유 설정을 두지 않는다. 테스트 계획이 환경을 파일 머리 주석·`vi.mock`·`process.env.TZ` 로 정했기 때문이다. 대신 그 환경이 이 저장소에서 실제로 서는지와 공통 픽스처를 이 task 가 맡는다.
- 세션 P 쿠키를 TASK-0a 가 적지 못했으면(테스트 계획 N절 15) 기존 결제 흐름 테스트(`apps/web/lib/__tests__/**`)가 쓰는 소유 쿠키를 그대로 옮기고 PR 본문에 그 출처 줄을 적는다.
- 2026-10-13 재계획: 이 task 는 첫 판에서 done 이었다(evidence `verify-open-to-unlock-TASK-0d-dcd84213c34b`). 테스트 계획 새 판이 공통 규칙에 궁합 유료 항목 픽스처·두 세션·`PAYER_ONLY_PATTERNS`·약관 때 패턴을 더해 진입 웨이브를 다시 연다. 첫 판 범위(리포트 픽스처, 본문 금지 목록, 기준 시각 C, `PurchaseRecord`·`PurchaseTimes` 시드, `fetch` 대체, `PaymentCanceller`·`ReportAccess` 스텁, `sqliteD1()` 감싸기, 임시 파일 저장소)는 그대로 쓴다.
