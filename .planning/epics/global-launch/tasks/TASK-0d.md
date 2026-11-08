<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-29
last-reviewed: 2026-10-29
status: done
epic-key: global-launch
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: low
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/context/TASK-0b.md
  - .planning/epics/global-launch/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-global-launch-TASK-0d-78e9159f82f8
---

# TASK-0d: global-launch TC 가 함께 쓸 독립 나라 표·셈 도우미 머리 단언·픽스처·환경 값 도우미를 QA 경로 지원 모듈에 두고 이 저장소에서 서는지 확인한다

## 1. 목적

- 연결되는 brief 능력 (Capability): 테스트 계획 1절 공통 규칙과 4절 실행 환경(원문 사본 `context/TASK-0b.md` 2절). 테스트 계획이 integration 층을 배정해 두는 테스트 실행 환경 task 다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: TASK-0b 가 TC 마다 같은 표·픽스처·도우미를 다시 만들지 않고 가져다 쓴다. 그 환경(`server-only` 대체, `vi.stubEnv` 되돌리기, `TZ`, JSDOM, `sqliteD1()` 에 이관 더하기)이 이 저장소에서 실제로 서는지 TC 를 쓰기 전에 확인된다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `integration_test/acceptance/global-launch/support/` 와 `test/acceptance/global-launch/support/`(파일 이름에 `.test.` 가 없는 지원 모듈).
    - 독립 나라 표: EU 27개(AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE), `GB`, 딸린 지역 10곳(GI IM JE GG AX RE GP MQ GF YT)을 PRD 용어집 순서로 적은 상수. 구현 상수를 import 하지 않는다(테스트 계획 1절 나라 코드 표).
    - 셈 도우미 머리 단언 모음: `payButtonCount` 손 조각(`ux.open_to_unlock.04.pay_button` 하나, `ux.global_launch.02.buy_button` 하나, 다른 Key 둘)에서 2·빈 조각에서 0, `hangulCount` 세 값, `isLocaleEnabled('en')` 이 true 인지. TC 파일이 `beforeAll` 에서 부른다.
    - 스위치 켬 도우미: `vi.mock` 으로 `isGlobalLaunchEnabled` 를 true 로, `server-only` 를 빈 모듈로 바꾸는 설정 조각과 `vi.stubEnv`·`vi.unstubAllEnvs()` 짝.
    - 픽스처: 기준 시각 C(`2026-11-02T10:00:00+09:00`)와 고정 `Clock`, 테스트 계획 TC 의 생년월일(`1990-05-17`·`08:30`, `1992-11-03`), 호출을 세는 `PaymentCanceller`·`PaymentWindowOpener` 대역(풀지 않은 Promise·차례 응답), `startCalls` 카운터, 결제 미확인 구매 시나리오(테스트 계획 1절 결제 미확인 구매 픽스처 순서) 만들기.
    - `sqliteD1()` 감싸기에 이 에픽 이관(`apps/web/migrations/` 의 다음 번호 `_purchase_currency_channel.sql`)을 더 적용하는 도우미. 파일이 아직 없으면 적용할 것이 없다고 보고 그대로 돌아간다(스텁 단계에서 칸 단언이 assertion 으로 실패하게 한다). open-to-unlock 지원 모듈의 `sqliteD1()` 을 import 해 쓴다.
    - 리포트·궁합 유료 항목 원천 대체: `locale` 인자가 `'en'` 이면 영어 픽스처(한글 0), 아니면 한국어 픽스처를 내는 원천(테스트 계획 TC-global-launch-016). open-to-unlock 의 원천 대체 픽스처를 넓혀 쓴다.
    - HTML 문자열을 `JSDOM` 으로 읽어 Key 로 요소를 찾는 도우미와 `data-ux-key` 값 집합 뽑기(TC-global-launch-045).
  - 환경 확인 테스트 `integration_test/acceptance/global-launch/env.test.ts`(node)와 `test/acceptance/global-launch/env.test.tsx`(jsdom)에 `env:` 로 시작하는 테스트. TC-ID 를 쓰지 않는다.
- 명시적 제외 (non-goals): TC 본문(TASK-0b), `vitest.config.ts` 나 다른 공유 설정 파일(테스트 계획 4절), `package.json` 의존성, `apps/web/**`, open-to-unlock 지원 모듈 고침.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): CIC-0001 이 인수 테스트 경로를 돌리지 않는 것, open-to-unlock 인수 테스트와 `env:` 테스트가 green 인 것.

## 3. 의존성

- 선행 task: TASK-0a(지원 모듈이 `PurchaseRecord`·`PaymentWindowOpener`·`PaidPayment`·`Clock`·`AppLocale` 등의 타입을 import 한다)
- 외부 자원·결정: Product `pipeline.yaml` 의 QA 쓰기 범위 이름(`dart_test.yaml`·`flutter_test_config.dart`)이 nextjs 와 맞지 않는 것은 open-to-unlock 때와 같다. 이 task 는 `test/acceptance/**`·`integration_test/acceptance/**` 안에서만 쓴다.

## 4. 검증 기준

- [ ] V1 [integration·widget]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 `env:` 테스트가 모두 통과한다. 확인하는 것: (a) `vi.mock('server-only', () => ({}))` 뒤 `apps/web/server/global-launch/access-country-source` 를 import 할 수 있다, (b) `vi.stubEnv('GLOBAL_LAUNCH', 'on')` 뒤 `process.env.GLOBAL_LAUNCH` 가 `'on'` 이고 `vi.unstubAllEnvs()` 뒤 원래 값이다, (c) node 파일에서 `new JSDOM(html).window.document` 로 `[data-ux-key="x"]` 를 찾는다, (d) `process.env.TZ = 'UTC'` 뒤 `new Date('2026-10-01T14:00:00+09:00').getUTCHours()` 가 5 다, (e) jsdom 파일에서 `@testing-library/react` 로 버튼을 렌더하고 누름 이벤트가 처리된다.
- [ ] V2 [integration]: 지원 모듈 확인 테스트(`env:` 접두)가 독립 나라 표의 개수(27·1·10, 합 38)와 중복 0, 첫·끝 원소(`AT`·`SE`, `GI`·`YT`), 이관 도우미가 이관 파일이 없을 때 예외 없이 끝나는 것, 영어 원천 픽스처의 모든 문자열에 한글이 0 인 것을 단언하고 통과한다.
- [ ] V3 [static]: `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose`(CIC-0001 의 테스트 명령)의 실행 파일 목록에 이 task 가 더한 파일이 0개이고 종료 코드 0 이다.
- [ ] V4 [static]: `git diff --name-only origin/epic/global-launch...HEAD` 가 `test/acceptance/global-launch/**`·`integration_test/acceptance/global-launch/**` 와 이 task 의 구현 문서 밖의 경로를 담지 않는다.

## N. Notes

- nextjs 스택에는 `dart_test.yaml`·`flutter_test_config.dart` 에 해당하는 공유 설정을 두지 않는다. 테스트 계획 4절이 환경을 파일 머리 주석·`vi.mock`·`vi.stubEnv`·`process.env.TZ` 로 정했기 때문이다. 대신 그 환경이 서는지와 공통 픽스처를 이 task 가 맡는다(open-to-unlock TASK-0d 와 같은 읽기).
- 셈 도우미 머리 단언은 TASK-0a 스텁에서 실패한다(도우미가 0 을 낸다). 그래서 V1·V2 의 `env:` 테스트에는 넣지 않고 TC 파일이 부르는 함수로만 둔다. `env:` 테스트가 스텁에서 green 이어야 V1 이 선다.

### blocked 사유 (2026-10-29)

멈춘 이유: PR 이 이 task 역할의 소유 범위 밖이나 다른 역할 소유 경로를 바꿨다(또는 세션이 메인 체크아웃·상태를 바꿨다) (`scope_violation`)
재개 조건: 범위 밖 변경을 PR 에서 빼거나 소유 역할의 task 로 옮긴 뒤 todo 로 되돌린다
근거: PR #220 · head 6bbcb51 · scope: {"git_only": [], "own": [".planning/epics/global-launch/impl/TASK-0d.md"], "partial": false, "paths": 67, "role": "qa", "violations": [{"kind": "outside_owned", "path": ".planning/epics/global-launch/impl/TASK-0a.md", "repo": "source"}, {"kind": "outside_owned", "path": "apps/web/app/actions.ts", "repo": "source"}, {"kind": "outside_owned", "path": "apps/web/components/global-launch/CheckoutPayFlo… · 검증: sdlc_task_verify (2026-10-29)
