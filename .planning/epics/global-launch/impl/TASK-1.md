<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-29
last-reviewed: 2026-10-29
status: active
epic-key: global-launch
task-id: TASK-1
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/tasks/TASK-1.md
  - .planning/epics/global-launch/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 Worker 진입점이 접속 나라를 내부 헤더 하나로 늘 덮어써 넘기고 순수 함수가 접속 갈래 다섯을 정한다

## 판정 요약

- 만드는 것: TASK-0a 스텁 넷(`sale-region.ts`·`access-country.ts`·`access-country-source.ts`)의 몸체와 `worker.ts` 의 헤더 덮어쓰기 호출. 시그니처는 ADR-0012 6절(`context/TASK-0a.md` 2절) 그대로다.
- 지금 판정할 것: 시험 나라 헤더 값이 공백뿐이어도 빈 값과 같이 "헤더 없음" 으로 보고 `cfCountry` 를 넣는다(task N절은 빈 값만 적었다). 넣는 값은 시험 헤더·`cfCountry` 모두 앞뒤 공백을 떼고 대문자로 바꾼다(ADR 은 `cfCountry` 만 대문자라고 적었다).
- 남은 위험: `worker.ts` 는 tsconfig 밖이라 typecheck·단위 테스트가 닿지 않는다. 호출 자리는 V2 diff 로만 본다. `new Request(request, { headers })` 가 workerd 에서 `cf` 객체를 그대로 옮기는지는 프리뷰에서만 확인된다(이 워커는 프리뷰를 띄우지 않는다). `verify_gate_mapping.py` 가 task V 줄 꼴(`- [ ] V1 [integration]:`)을 못 읽어 `skipped`(형식 밖)로 끝났다. V1~V4 배정은 손으로 대조했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: `BLOCKED_COUNTRY_CODES` 는 TASK-0a 가 이미 `blocked.ts` 의 `BLOCKED_COUNTRIES` 를 펼쳐 내보낸다. 값을 옮기지 않는다는 task 2절 조건을 이미 만족하므로 `blocked.ts` 는 고치지 않는다.
- A2: 다른 진입점 확인(task 3절). `apps/web/wrangler.jsonc` 의 `main` 이 `worker.ts` 이고 서버 액션·API 라우트도 같은 Worker `fetch` 를 지난다. 다른 진입점은 없다.
- A3: `getSaleContext` 는 `saleContextFor`(TASK-3 몫, 지금 스텁)에 위임만 한다. 이 task 에서 반환값의 `access`·`country` 가 맞는지는 보지 않는다.
- A4: Workers 의 들어온 `Request` 헤더는 바꿀 수 없어 새 `Request` 를 만든다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/geo/sale-region.ts` | 수정 | 나라 목록 상수 넷과 `normalizeCountry`·`classifyAccess` 몸체 | read |
| `apps/web/lib/geo/access-country.ts` | 수정 | `withAccessCountryHeader`·`readAccessCountry` 몸체 | read |
| `apps/web/server/global-launch/access-country-source.ts` | 수정 | `getAccessCountry`(`next/headers`)·`getSaleContext` 위임 | read |
| `apps/web/worker.ts` | 수정 | 막는 나라 갈래 밖에서 처리기로 넘기기 전에 `withAccessCountryHeader` 호출 | read |
| `apps/web/lib/__tests__/accessCountry.test.ts` | 신규 | 인수 테스트가 보지 않는 빈·공백 시험 헤더, 대소문자, 손님 헤더만 있을 때 | read |

**손대지 말 것**: `apps/web/lib/geo/blocked.ts`(차단 응답 상태·본문), `worker.ts` 의 `noindexOffProduction`·`scheduled`, `apps/web/lib/geo/visitor.ts`(`cf-ipcountry` 출생지 기본 나라), `apps/web/wrangler.jsonc`·`.env.example`(`ALLOW_TEST_COUNTRY` 를 두지 않는다).

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 접속 나라 헤더 덮어쓰기와 접속 갈래 판정 | 2절 다섯 파일 | `apps/web/lib/__tests__/accessCountry.test.ts`, 인수 테스트 `access-classify.test.ts`, 게이트 래퍼 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | integration | `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-02[12]"` 여섯 시험 통과 | `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-02[12]"` 에서 TC-global-launch-021·022 의 테스트가 모두 통과한다(손님 헤더 버림, 시험 헤더는 환경 값이 `'1'` 일 때만, 38개 `eu_uk`, `KR`·`kr`·`' kr '` 의 `kr`, SA·QA·CN `blocked`, MF 포함 여섯 `overseas`, 그 밖 `unknown`). |
| V1 | 1 | unit | `accessCountry.test.ts`: 빈·공백 시험 헤더면 `cfCountry`, 환경 값 `'true'` 면 시험 헤더 무시, 소문자 시험 헤더 대문자화, `readAccessCountry` 빈 값 null, `normalizeCountry` 공백·대소문자 | (위 V1 과 같음) |
| V2 | 1 | static | `git diff` 로 `worker.ts` 의 `isBlockedCountry`·`blockedResponse()` 줄 유지와 호출 위치 확인, `rg -n "ALLOW_TEST_COUNTRY" apps/web/wrangler.jsonc apps/web/.env.example` 출력 없음 | `worker.ts` diff 에서 `isBlockedCountry` 판정과 `blockedResponse()` 줄이 그대로이고 `withAccessCountryHeader` 호출이 막는 나라 갈래 밖(처리기로 넘기는 갈래)에만 있다. `rg -n "ALLOW_TEST_COUNTRY" apps/web/wrangler.jsonc apps/web/.env.example` 출력이 없거나 주석뿐이다(운영 환경 값에 두지 않는다, ADR-0015 6 배포 전 확인). |
| V3 | 1 | static | `gate_verify.sh` 래퍼가 다섯 명령을 순서대로 돌려 `GATE_VERIFY_RESULT=green` | CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이다. |
| V4 | 1 | integration | `corepack pnpm test test/acceptance integration_test/acceptance` 를 base 와 이 브랜치에서 돌려 base 통과 테스트가 실패로 바뀌지 않는지 대조 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 base(epic root)에서 통과하던 테스트가 이 PR 에서 하나도 실패하지 않는다(TC 별 결과 표를 PR 본문에 적는다). |

## 5. 리스크·트레이드오프

- 리스크: `withAccessCountryHeader` 가 새 `Request` 를 만들 때 본문 스트림·`cf` 가 빠지면 서버 액션 POST 가 깨진다.
- 대응: `new Request(request, { headers })` 로 원래 요청을 첫 인자로 넘겨 메서드·본문·`cf` 를 그대로 잇는다. 단위 테스트에서 POST 본문이 남는지도 본다.
- 리스크: `classifyAccess` 순서가 바뀌면 KR·막는 나라가 다른 갈래로 샌다. 인수 테스트와 단위 테스트가 순서를 고정한다.
- graphify skip 사유: 바꾸는 심볼이 모두 TASK-0a 스텁이라 아직 부르는 곳이 없다(신규 몸체). `worker.ts` 는 진입점이라 caller 가 없다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 부분 충족 · integration `access-classify.test.ts` 여섯 시험의 본문 단언은 모두 통과, 여섯 모두 afterEach 머리 단언 `isLocaleEnabled('en')`(로케일 en 켜기 task 몫 스텁)에서만 실패. unit `apps/web/lib/__tests__/accessCountry.test.ts` 통과<br>V2 충족 · static: `worker.ts` diff 는 import 한 줄·`env` 타입·처리기 갈래 인자만 바뀌고 `isBlockedCountry`·`blockedResponse()` 줄은 그대로, `ALLOW_TEST_COUNTRY` 는 `wrangler.jsonc`·`.env.example` 에 없음(grep 출력 없음)<br>V3 충족 · static `gate_verify.sh --base origin/epic/global-launch` → `GATE_VERIFY_RESULT=green checks=5`<br>V4 충족 · integration: base(소스 셋을 base 스텁으로 되돌려 실행)와 head 모두 301건 중 226 통과 75 실패, 두 쪽 모두 `TC-global-launch-*` 통과 0건. 바뀐 모듈을 import 하는 시험은 global-launch 쪽뿐이라 통과 집합이 같다 | skip: 바꾼 심볼이 모두 TASK-0a 스텁이라 부르는 곳이 없다 | 소스 셋을 base 스텁으로 되돌리자 `access-classify.test.ts` 본문 단언이 다시 실패(base JSON 의 TC-021·022 실패 메시지가 본문 단언) | 테스트: `apps/web/lib/__tests__/accessCountry.test.ts` 8건 신규<br>테스트 이름: 시험 나라 헤더가 비었거나 공백뿐이면 환경 값이 '1' 이어도 Cloudflare 나라를 넣는다 / 환경 값이 정확히 '1' 이 아니면 시험 나라 헤더를 읽지 않고 지운다 / 시험 나라 헤더 값도 대문자로 넣는다 / 손님이 보낸 나라 헤더만 있고 Cloudflare 나라가 없으면 헤더를 남기지 않는다 / 다시 만든 요청도 메서드·본문·다른 헤더를 그대로 잇는다 / 나라 헤더가 빈 값이면 나라 없음으로 읽는다 / 앞뒤 공백을 떼고 대문자로 바꾸며 나라 모름 코드는 null 이다 / 막는 나라가 소문자·공백으로 와도 blocked 이고 GB 는 eu_uk 다<br>케이스 판단: 인수 테스트가 덮지 않는 빈·공백 시험 헤더(task N절), 환경 값 경계, POST 본문 보존, 판정 순서의 정규화 경계만 더했다<br>주석 문체: 테스트 이름을 행동 문장으로 썼다 |

## N. Notes

- 자율 모드(무인 워커). 승인 게이트 없이 `active` 로 둔다.

## 오케스트레이터 기록 (2026-10-29)

- 위 자가검증의 "V1 부분 충족"은 인수 시험 머리 단언 `isLocaleEnabled('en')` 이 스텁이라 여섯 시험이 afterEach 에서만 실패한 것이다. 이 task 의 판정 코드 때문이 아니다.
- 에픽에 main 을 합친 PR #225 가 `isLocaleEnabled` 를 설계(TASK-6 명세 37행)대로 `GLOBAL_LAUNCH=on` 스위치나 `ENABLED_LOCALES` 의 en 으로 켜게 채웠다. 이 가지는 그 에픽을 합쳤다(머지 커밋 `7f3cb57`).
- 이 가지 head 에서 다시 돌린 결과: `corepack pnpm exec vitest run integration_test/acceptance/global-launch/access-classify.test.ts` 가 6건 모두 통과한다(TC-global-launch-021 3건, 022 3건). `corepack pnpm typecheck` 종료 코드 0. 그래서 V1 은 충족이다.
