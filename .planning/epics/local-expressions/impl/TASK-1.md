<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: local-expressions
task-id: TASK-1
input-docs:
  - .planning/epics/local-expressions/brief.md
  - .planning/epics/local-expressions/tasks/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 뿌리 요청 언어 판정, 고른 언어 쿠키, 측정 신호와 비콘

## 판정 요약

- 만드는 것: Worker 진입 판정이 뿌리 요청을 열린 언어로 307 보낸다. 언어 주소를 문서로 열면 고른 언어 쿠키 `cf_locale` 을 쓴다. 비콘이 언어 신호를 GA4 이벤트 셋으로 보낸다.
- 지금 판정할 것: 아래 표의 세 가지다. 첫 줄이 사용자에게 보이는 동작이다.
- 시험 도우미 `localeRouteResponseForTest` 는 판정을 프로세스 안에서 하고 화면은 시험용 개발 서버에서 받는다. `worker.ts` 는 빌드 산출물을 import 해 시험이 부를 수 없다.
- 신호 meta 는 `HTMLRewriter` 가 있으면 그것으로 넣는다. 없으면 본문의 `</head>` 앞에 같은 줄을 넣는다.
- 비콘은 앞 경로를 모듈 변수에 둔다. 언어가 바뀌면 루트 레이아웃이 다시 마운트되기 때문이다(`impl/TASK-0a.md` 확인 표 8번).
- 뿌리의 RSC·미리 받기 요청은 문서 요청과 같은 곳으로 307 하고 조각을 붙이지 않는다. 뿌리 밖의 같은 요청은 지금처럼 이동 없이 넘긴다.
- HTML 은 모두 Worker 를 지난다(확인 표 4번). 그래서 설정을 더하지 않았다. x-default 는 접두어 없는 주소 그대로다.
- 남은 위험: `Accept-Language: *` 만 보내는 봇은 `/en` 으로 간다. ADR-0074 2.1·2.2 문장대로다. 전에는 한국어 200 이었다.
- 남은 위험: Next 라우터가 지운 조각을 되살리면 새로고침 때 `locale_auto_route` 가 한 번 더 세질 수 있다. 추정이며 브라우저로 확인하지 않았다.
- 남은 위험: 한국어 전용 그룹 화면이 `/ko` 로 돌려보내면 고르지 않은 `locale_switch` 가 세질 수 있다. 리뷰 지적이며 재현하지 않았다.
- 남은 위험: `HTMLRewriter` 길은 가짜 전역으로만 시험했다. workerd 에서는 돌리지 않았다.
- 남은 위험: TC-004 는 개발 서버 HTML 의 대체 언어 링크를 본다. 운영 빌드 HTML 과 다를 수 있다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 쿠키가 `en` 이면 `/omikuji`·`/omikuji/s/<id>`·`/omikuji/result/<day>/<n>`·`/type` 이 `/en/...` 로 가서 404 다. 네 화면은 영어판이 없다. 전에는 영어 브라우저만 그랬다. 이제 `/en` 을 한 번 연 한국어 브라우저도 그렇다. `/ko` 주소를 다시 열거나 1년이 지나야 풀린다 | ADR-0074 2.4 와 TC-local-expressions-002 | 영어 화면이 나온 뒤 운영에 내거나 ADR 을 고쳐 한국어 전용 화면을 이동에서 뺀다. TC-002 가 `/en/omikuji` 307 을 기대해 코드는 ADR 대로 뒀다 |
| V6 의 `release:build` 를 못 돌렸다. `GA4_MEASUREMENT_ID` 가 비어 있어 멈춘다. 대신 `cf:build` 는 성공했다 | 측정 아이디가 있는 배포 환경 | `corepack pnpm --filter @crossfate/web release:build` 를 한 번 돌린다 |
| V6 의 두 정적 검사가 0건이 아니다. 검색 검사 10건, 화면 검사 5건이다 | task V6 문장 | 「epic root 보다 늘지 않음」 으로 읽어도 되는지 정한다. 근거는 Notes 에 있다 |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1: 게이트 green. V2: TC-001·002·003·004·013 통과. V4: `entry-routing.test.ts` 의 035·036·041 통과, 나머지 실패 6건은 cut base 와 같음. V5: 요청 가르기와 rsc·미리 받기의 null 을 단언 | `decideEntry` 를 부르는 곳은 `decideEntryWithRelay` 와 시험 도우미다. `decideEntryWithRelay` 는 `worker.ts` 만 부른다 | `decideEntryWithRelay` 가 새 칸을 버리게 되돌리니 새 시험 2건 실패, 되살리니 통과 | 테스트와 잡는 결함: `apps/web/i18n/__tests__/locale-route.test.ts` 언어 짝짓기·요청 가르기·이동 주소가 틀림<br>`apps/web/lib/__tests__/entryGate.test.ts` 쿠키와 신호가 Worker 응답까지 못 가거나 조각 요청에 쿠키가 붙음<br>`apps/web/test-support/__tests__/adr-0074-exports.test.ts` 정한 공개 이름이 빠짐<br>테스트 이름: `rankedLanguages orders by q then header order`, `parseLocalePref ignores closed and unknown values`, `classifyRequest treats router prefetch, rsc and browser prerender as non-document`, `resolveLocaleRoute writes no cookie and no signal for rsc and prefetch requests`, `넘긴 요청의 응답에 쿠키와 언어 신호를 더한다` 묶음<br>케이스 판단: 닫힌 언어·쿼리 보존·꺼진 스위치는 인수 시험이 안 보는 경계라 단위로 더했다<br>주석 문체: 이유와 제약만 적었다 |
| 2 | V3: TC-009·010·011·012·014 통과. V6: `cf:build` 성공, `release:build` 미실행 | `LocaleSignalBeacon` 은 루트 레이아웃 한 곳이 그린다 | 구현 전 스텁에서 새 시험이 실패하는 것을 확인 | 테스트와 잡는 결함: `apps/web/components/analytics/__tests__/locale-signal-beacon.test.ts` 화면 안 언어 이동을 놓치거나 이벤트 매개변수가 틀림<br>테스트 이름: `clientLocaleTransition writes cookie and signals switch only when the open locale segment changes`, `신호 셋을 이벤트 이름과 매개변수로 옮긴다`, `browser_lang 은 영문 소문자 2~3자나 und 만 보낸다`<br>케이스 판단: 마운트와 동의 갈래는 인수 시험이 봐서 단위로 겹치지 않았다<br>주석 문체: 이유와 제약만 적었다 |

## N. Notes

### cut base 부터 실패하는 앞 에픽 시험

cut base `6ecca6f7` 를 받은 별도 worktree 와 견줬다. 이 가지의 실패 파일은 모두 cut base 에서도 실패한다.

- `integration_test/acceptance/global-launch`: `eximbay-settle`·`report-slot-en`·`unconfirmed-report` 의 6건
- `test/acceptance/global-launch/open-report-en.test.tsx`
- `test/acceptance/epic-20261102` 의 `consent-banner`·`consent-withdraw`·`ga4-failure`

### 정적 검사

- `aic-ui-lint` 5건은 cut base 와 목록이 같다. `globals.css` 넷과 `pastel-tokens.ts` 하나다.
- `aic-seo-static` 10건은 `.open-next` 에 미리 그린 HTML 이 없어 난다. 모든 화면이 동적 렌더다.
- 앞 에픽 구현 문서 셋이 epic root 에서 같은 10건을 적었다(예: `.planning/epics/result-expectation-gap-2/impl/TASK-2.md`). 이번 cut base 의 빌드와는 견주지 않았다.

### 그 밖

- `cf:build` 뒤 같은 폴더에서 게이트를 돌리면 단위 시험이 빨갛다. `.open-next` 에 복사된 시험 파일까지 돌기 때문이다. 빌드 산출물이 없는 worktree 에서 돌린다.
- 시험이 `next dev` 를 띄우면 `apps/web/tsconfig.json` 이 저절로 바뀐다. 이 변경은 커밋하지 않는다.
