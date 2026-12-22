<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: local-expressions
task-id: TASK-0a
input-docs:
  - .planning/epics/local-expressions/brief.md
  - .planning/epics/local-expressions/tasks/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a 언어 고르기 규칙·비콘·표현 자료 인터페이스 스텁과 확인 기록

## 판정 요약

- 만드는 것: ADR-0074 6절의 공개 이름 전부를 스텁으로 둔다. 상수는 ADR 값이고 함수는 아무것도 판정하지 않는다. 운영 화면과 진입 응답은 바뀌지 않는다.
- 지금 판정할 것: 테스트 계획의 기준 주소 가운데 여섯이 지금 404 다. 같은 언어의 200 화면 여섯으로 바꿔 적었다(아래 주소 표).
- 남은 위험: `[locale]` 이 바뀌면 루트 레이아웃이 다시 마운트된다. 비콘도 함께 다시 마운트되므로 앞 경로를 컴포넌트 상태에 두면 언어 바꿈을 놓친다. TASK-1 이 이 값을 읽는다.
- 남은 위험: `browser_lang` 거르기는 모든 문자열을 통과시킨다. 보내는 코드가 아직 없어 지금은 나가는 값이 없다. TASK-1 이 이벤트를 보내기 전에 규칙을 좁히고 거절 시험을 더한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2·V3: `adr-0074-exports.test.ts` 통과. V1·V4·V6: 커밋 전 게이트와 diff 로 확인. V5: 아래 확인 표 | 새 파일뿐이라 호출 관계 변화 없음. `events.ts` 는 이벤트 칸만 더함 | 구현 전에 돌려 모듈 없음으로 실패함을 봤다. 첫 전체 게이트는 허용 값 표를 견주는 기존 시험 한 건으로 실패했고 기대값에 새 이벤트 셋을 더했다 | 테스트: `apps/web/test-support/__tests__/adr-0074-exports.test.ts`, `apps/web/lib/analytics/__tests__/events-epic-20261104.test.ts`<br>테스트 이름: 「시그니처가 6절과 같다」, 「쿠키·켤 언어·헤더 칸을 줘도 응답이 지금과 같다」, 「스텁은 인수 시험을 거짓으로 통과시키지 않는다」<br>케이스 판단: 상수 값, 이름 전부, 타입, 스텁 세 단언, 도우미의 기존 동작 유지, 시드의 공개 시험 값 둘을 본다<br>주석 문체: 이유와 제약만 적었다 |

## N. Notes

### 확인 표

기준 응답은 소스를 바꾸기 전 커밋 `b6d26f61` 에서 쟀다. 임시 시험이 `resultAppServer()`(`ENABLED_LOCALES=ko,en`, `GLOBAL_LAUNCH=on`, `next dev`)에 `fetch(주소, { redirect: "manual" })` 를 보냈다. 같은 시험이 `decideEntry` 도 불렀다. 언어 헤더와 쿠키는 넣지 않았다. 임시 시험은 지웠다. Worker 를 띄워 잰 값은 아니다.

| 번호 | 항목 | 본 값 | 근거 |
|---|---|---|---|
| 1 | 진입 판정 자리 | `worker.ts` 가 `decideEntryWithRelay` 를 부르고 그 안의 `decideEntry` 가 `entryRedirectLocation` 을 불러 307 을 낸다. `worker.ts` 는 tsconfig 밖이라 시험이 부르지 못한다. meta 함수는 `lib/geo/locale-signal-meta.ts` 에 뒀다 | `apps/web/worker.ts:34`, `apps/web/lib/geo/entry-gate.ts:65`, `apps/web/tsconfig.json` 의 `exclude` |
| 2 | 헤더·쿠키 없는 `/` | 진입 판정은 통과(`forward`)다. 응답은 200, `Location` 없음, `<html lang="ko">` | 위 측정 |
| 2a | `/ja` | 진입 판정은 통과다. 응답은 404, `Location` 없음 | 위 측정 |
| 2b | `/ja/omikuji` | 진입 판정은 통과다. 응답은 404, `Location` 없음 | 위 측정 |
| 3 | 기존 언어 쿠키 | `NEXT_LOCALE`·`cf_locale` 0건이라 `cf_locale` 을 그대로 쓴다 | 바꾸기 전 `apps/web` 에서 두 낱말 검색 |
| 4 | HTML 이 Worker 를 지나는가 | 지난다. `main` 이 `worker.ts` 이고 `run_worker_first` 가 없다. `.open-next/assets` 에 있는 정적 파일만 Worker 앞에서 나간다. 설정으로 본 값이고 배포본에서 재지 않았다 | `apps/web/wrangler.jsonc`, `apps/web/open-next.config.ts` |
| 5 | 뽑기 모듈과 항목 키 | 모듈은 `apps/web/server/omikuji/` 다. 항목은 `wish`·`waiting`·`lost`·`travel`·`business`·`study`·`love`·`health` 여덟이다. 다툼·이사 키는 없다 | `apps/web/server/omikuji/draw.ts`, `apps/web/content/omikuji/slips.ko.ts:50` |
| 6 | 새 기능 키 | `iljin`·`taekil` 은 엔진의 모듈 이름으로 있고 ADR 키와 같다. 만세력 모듈은 `manse` 라는 이름으로 있다. 이것은 계산 폴더 이름이고 기능을 가리키는 키 목록은 코드에 없다. `tojeong`·`samjae`·`manseryeok` 은 0건이다. ADR 키 다섯을 그대로 뒀다 | `packages/engines/src/iljin/daily.ts`, `packages/engines/src/taekil/pick.ts`, `packages/engines/src/manse/table.ts`, `apps/web`·`packages/engines/src` 검색 |
| 7 | 글자로 견주는 기존 시험 | 진입 응답은 두 파일이다. 앞 파일은 TASK-0d, 뒤 파일은 TASK-1 이 고친다. 이벤트 쪽은 한 파일이 이벤트별 허용 값 표 전체를 견준다. 그 기대값에 새 이벤트 셋을 더했다 | `integration_test/acceptance/global-launch/entry-routing.test.ts`, `apps/web/lib/__tests__/entryGate.test.ts:20`, 같은 파일 32행, `apps/web/lib/analytics/__tests__/events-epic-20261104.test.ts:128` |
| 8 | 루트 레이아웃 | `app/[locale]/layout.tsx` 하나다. 라우터로 `/en` 에서 `/ko` 로 가면 문서를 새로 받지 않는 클라이언트 이동이다. 이때 `html`·`body`·`footer` 요소가 새로 만들어졌다. `/ko/guides` 에서 `/ko/type` 으로 가면 세 요소가 그대로였다. `window` 값은 두 경우 모두 남았다 | `apps/web/app/[locale]/layout.tsx:65`, Playwright 로 요소에 표지를 달고 `window.next.router.push` 를 부른 측정 |
| 8a | 언어를 오가는 링크 | 잰 화면 셋(`/en`, `/ko/guides`, `/en/guides`)에 다른 언어로 가는 링크가 없다. 하단 링크는 같은 언어 안에서만 움직인다 | 같은 측정의 링크 목록, `apps/web/components/SiteFooter.tsx:19` |
| 8c | 비콘을 둘 자리 | ADR 이 적은 `AnalyticsProvider` 는 코드에 없다. 같은 일을 하는 `ConsentProvider` 가 루트 레이아웃에서 화면을 감싼다 | `apps/web/app/[locale]/layout.tsx:79` |
| 8b | Next 헤더 이름 | `rsc`·`next-router-state-tree`·`next-router-prefetch` 와 쿼리 `_rsc` 가 ADR 2.3 의 가르기와 같다. ADR 에 없는 `next-router-segment-prefetch` 가 더 있다. 화면 안 이동 요청은 `rsc`·`next-router-state-tree`·`next-url`·`_rsc` 를 실었다 | `apps/web/node_modules/next/dist/client/components/app-router-headers.js`, 같은 측정의 요청 기록 |

### 기준 주소 열넷

`_N/A_` 가 아닌 대체 주소는 같은 언어의 200 화면이다. 바꾼 뒤 한국어 일곱과 영어 다섯이 모두 200 이다. 근거는 모두 위 측정이다.

| 테스트 계획 주소 | 상태 | 대체 주소 | 대체 주소 상태 |
|---|---|---|---|
| `/ko` | 200 | _N/A_ | _N/A_ |
| `/en` | 200 | _N/A_ | _N/A_ |
| `/ko/omikuji` | 200 | _N/A_ | _N/A_ |
| `/ko/guides` | 404 | `/ko/birth` | 200 |
| `/en/guides` | 404 | `/en/birth` | 200 |
| `/ko/type` | 200 | _N/A_ | _N/A_ |
| `/en/type` | 404 | `/en/legal/terms` | 200 |
| `/ko/system/western` | 200 | _N/A_ | _N/A_ |
| `/en/system/western` | 200 | _N/A_ | _N/A_ |
| `/ko/saju` | 404 | `/ko/system/saju` | 200 |
| `/en/saju` | 404 | `/en/system/saju` | 200 |
| `/ko/compatibility` | 404 | `/ko/legal/terms` | 200 |
| `/ja` | 404 | _N/A_ | _N/A_ |
| `/ja/omikuji` | 404 | _N/A_ | _N/A_ |

- `/ko/guides`·`/en/guides` 는 색인 스위치(`isIndexingReleased`)가 꺼져 404 다(`apps/web/app/[locale]/guides/page.tsx:30`). 운영 빌드는 스위치를 켜므로 값이 다를 수 있다.
- `/en/type` 은 한국어 전용 화면이라 404 다(`apps/web/app/[locale]/type/page.tsx:20`).
- `saju`·`compatibility` 는 화면 파일이 없다.

### 경로를 다르게 둔 곳

- 뽑기 옮김 함수는 ADR 의 `apps/web/src/omikuji/` 대신 `apps/web/server/omikuji/localized-draw.ts` 에 뒀다.
- 시드 도우미는 ADR 의 `apps/web/test/support/` 대신 `apps/web/test-support/request-key-seed.ts` 에 뒀다.
- 이름은 ADR 과 같다.
