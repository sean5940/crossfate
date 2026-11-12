<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-12
last-reviewed: 2026-11-12
status: active
epic-key: e2-e3-54-23
task-id: TASK-7
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/tasks/TASK-7.md
  - .planning/epics/e2-e3-54-23/context/TASK-7.md
  - .planning/epics/e2-e3-54-23/context/TASK-0a.md
  - .planning/epics/e2-e3-54-23/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-7 GA4 이벤트 셋(result_view·result_section_view·trait_feedback)을 trackEvent 한 길에 이름과 허용 매개변수만 더해 보내고 type_changed 를 브라우저 안 견주기로 정하며 반응 저장 성공 뒤에만 trait_feedback 을 낸다

## 판정 요약

- 만드는 것: 보이지 않는 추적 코드만 채운다. TASK-0a 스텁인 `type-change.ts`(해 경계 견주기)·`ResultViewTracker.tsx`·`TrackOnFirstView.tsx` 의 몸체를 쓴다. `events.ts` 의 새 매개변수 다섯 키 허용 값과 여러 키를 받는 `sanitizeEventParams` 를 채운다. `ReactionItem.tsx` 는 저장 응답을 받아 화면을 바꾼 다음 `trait_feedback` 을 한 번 낸다. 결과 페이지·`ResultBody`·`TimingBlock` 의 배치는 TASK-17·24 가 이미 끝내서 건드리지 않는다. 영향 파일 11개(수정 7 신규 시험 4)에 batch 5개다.
- 지금 판정할 것:
  - 발송 자리가 ADR·TASK 문구와 다르다. 저장 응답(`saved`)을 받는 코드는 자식인 `ReactionItem.tsx` 의 `onPress` 라서 거기서 `trackEvent` 를 부른다. `ReactionList.tsx` 는 `axis` 를 자식에 넘기기만 한다. 원문은 TASK-7 2절 「`ReactionList.tsx`: 응답 `status: 'saved'` 를 받아…」 와 context/TASK-7.md 2.5 「`trait_feedback`: `ReactionList` 가 저장·값 바꾸기 응답을 받은 뒤」 이다.
  - `ReactionListItem.axis` 를 ADR 6절(필수)과 달리 선택 칸으로 둔다. 앞 에픽 시험과 `reaction-item-timing.test.tsx` 가 `axis` 없이 그린다. 현재 코드 주석에도 같은 이유가 적혀 있다. `axis` 가 없으면 `trait_feedback` 을 내지 않는다. 결과 페이지는 `ResultBody.tsx` 가 늘 `axis` 를 넘기므로 운영 경로는 영향이 없다.
  - brief 문구와 다르게 가는 곳이 둘이다. 첫째로 brief 5.1 default 줄은 `result_view`(`type_key`) 만 적었다. ADR 2.5 와 TASK-7 은 `type_changed` 를 더했으므로 둘을 보낸다. 둘째로 brief 5.2 default 줄은 `trait_feedback.axis` 를 「그 항목 판정의 소축 E2 또는 E3」 라고 적었다. ADR 2.5 는 시기 항목만 `E2` 고정이고 성격 특징 항목은 `traitAxisOfSource` 가 낸 소축 ID 나 `type` 이다. ADR·TASK·TC-026 을 따른다.
  - `result_view` 는 동의가 `granted` 가 된 뒤에만 낸다. 고르기 전에는 `trackEvent` 줄에 넣지 않고 `subscribeConsent` 로 기다렸다가 허용 순간에 저장소를 읽고 한 번 보낸다. 거부로 시작해 같은 페이지 보기 중에 나중에 허용하면 그때 한 번 보낸다. ADR 은 이 전이를 정하지 않아 「동의가 granted 일 때만」 이라는 문장을 시점 기준으로 읽었다.
  - `sanitizeEventParams` 를 「허용 키 전부가 허용 값 안일 때만 통과 하나라도 밖이면 보내지 않음」 으로 일반화한다. 지금 코드는 `ANALYTICS_EVENT_PARAMS[name][0]` 첫 키 하나만 본다. 기존 넷은 키가 하나라 결과가 같다.
  - `type_changed` 저장소 읽기가 null(사용 불가나 파싱 실패)이어도 쓰기는 시도한다. 사생활 모드에서는 쓰기가 조용히 실패하고 손상된 기록은 새 값으로 덮인다. ADR 이 정하지 않은 부분이라 가장 관습적인 쪽을 골랐다.
- 남은 위험:
  - `events.ts` 는 모든 페이지 클라이언트 번들에 실린다. 여기서 `TYPE_KEYS`·`kstYear`·`TRAIT_AXES` 를 값으로 import 하면 `@crossfate/axes` 루트(엔진과 규칙 포함)가 클라이언트 번들에 들어올 수 있다. ADR 이 허용 값을 이 상수로 못 박아서 따른다. `corepack pnpm build` 통과와 번들 크기 확인이 필요하다(5절 리스크 1).
  - TC-018 이 출력하는 「따라가지 않은 렌더의 `checkout_view` 수」 를 PR 본문에 옮겨야 한다. 0 이 아니면 ADR-0027 N절 조건부 상류 확인 요청 셋째의 근거가 된다. 이 수는 이 task 의 구현으로 바뀌지 않고 TASK-24 결과 그대로 나온다.
  - 계획 단계라 시험을 돌리지 못했다. 인수 시험 TC-022·023·025·026·028·029 가 스텁에서 몇 개나 이미 green 인지는 batch 5 끝에서 처음 확인된다.
  - `verify_gate_mapping.py e2-e3-54-23 TASK-7` 가 `GATE_MAPPING=skipped` 를 냈다(사유: task 파일 「검증 기준」 의 `V1 [widget]:` 꼴을 읽지 못하는 형식 밖 판정). 판정을 하지 않은 것이라 통과로 세지 않고 4절이 V1~V5 를 모두 담았는지와 게이트 칸이 다섯 값뿐인지를 손으로 확인했다.
  - 실제 브라우저의 `IntersectionObserver` 는 관찰을 시작한 직후 첫 콜백을 한 번 보낸다. 시험 대역은 `fire` 때만 부른다. 둘 다 「`isIntersecting` 이면서 비율이 문턱 이상」 이라는 같은 조건으로 처리해 맞춘다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1. TASK-0a 스텁이 이미 있다. 확인한 현재 상태는 이렇다. `type-change.ts` 는 `resultPathKey` 가 빈 문자열 `typeChangeFlag` 가 `'false'` `localStorageTypeSeenStore` 가 읽기 null 인 스텁이다. `ResultViewTracker` 는 `null` 만 낸다. `TrackOnFirstView` 는 자식만 그대로 낸다. `events.ts` 의 `AnalyticsEventParamMap`·`ANALYTICS_EVENT_PARAMS` 는 새 셋이 이미 있다. `ANALYTICS_PARAM_VALUES` 의 `type_key`·`type_changed`·`section`·`axis`·`value` 만 빈 배열이다. 이 task 는 새 이벤트 이름과 타입을 만들지 않고 값과 몸체를 채운다.
- A2. 배치 연결은 TASK-17·24 가 끝냈다. `page.tsx` 455행이 `<ResultViewTracker typeKey={reading.typeKey} />` 를 `free_result` 래퍼 안에 둔다. `ResultBody.tsx` 는 `ReactionList` 에 성격 항목 `axis: traitAxisOfSource(item.source)` 와 `timingItem.axis`(E2)를 넘긴다. `TimingBlock.tsx` 와 `ReactionItem.tsx`(timing variant)는 이미 `<TrackOnFirstView event="result_section_view" params={{ section: "timing" }}>` 로 문장을 감싼다. 이 task 는 그 호출을 바꾸지 않는다.
- A3. `trackEvent`(`apps/web/lib/analytics/client.ts`)의 동의·측정 ID·실패 삼키기 동작을 그대로 쓴다. `prepare()` 는 동의가 `null` 이면 줄에 넣고 `granted` 면 보내며 `denied` 면 줄을 비운다. 새 이벤트도 이 길 하나만 탄다. 이 파일은 고치지 않는다.
- A4. 동의 상태는 `getConsent()`·`subscribeConsent()`(`consent-client.ts`)로 읽는다. `useAnalyticsConsent()` 컨텍스트는 쓰지 않는다. 인수 시험 TC-022·023·028 은 `ConsentProvider` 없이 컴포넌트만 렌더하고 쿠키와 동의 이벤트(`installGtagProbe`)로 동의를 만들기 때문이다.
- A5. 보이는 화면은 바뀌지 않는다. `TrackOnFirstView` 는 자식 요소에 `ref` 를 합쳐 달고(React 19 요소 `props.ref`) 감싸는 DOM 요소를 만들지 않는다. 래퍼 `div` 를 넣으면 「바로 다음 요소」 단언(테스트 계획 1절)이 깨진다. 컨테이너 대안(라우트·모달·바텀시트)은 새 화면이 없어 해당하지 않는다.
- A6. 시험 주입 인자는 ADR 6절 그대로다. `ResultViewTracker` 는 `store`·`now` 를 받고 `TrackOnFirstView` 는 `threshold` 를 받는다. 기본 저장소는 effect 안에서 `localStorageTypeSeenStore()` 로 만든다. 렌더 중에는 `window` 를 읽지 않는다(서버 렌더 안전).
- A7. 새 코드의 주석과 식별자에 `gtag(` 와 `googletagmanager` 문자열을 쓰지 않는다. V4 의 `rg` 는 `AnalyticsLoader.tsx`·`client.ts` 밖 0줄을 요구한다.
- A8. `kstYear` 는 `@crossfate/axes` 에서 가져온다(ADR-0026 6절. 엔진 구현을 다시 내보낸 것). `events.ts` 가 이미 `@crossfate/axes` 를 값으로 가져오므로 같은 의존을 한 번 더 늘리지 않는다.
- A9. `type_changed` 와 `value` 는 문자열 `'true'|'false'`·`'yes'|'no'` 다. `ReactionValue` 가 `yes|no` 라 그대로 넘긴다. `TypeKey` 는 `string` 별칭이라 타입이 허용 값을 막지 못한다. `ANALYTICS_PARAM_VALUES.type_key` 포함 검사가 유일한 방어선이다.
- A10. 시기 항목 `axis` 는 TASK-17 의 `traitAxisOfSource` 가 이미 `E2` 로 정한다(`timing-item.ts`). 새 판정을 만들지 않는다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/analytics/events.ts` | 수정 | `ANALYTICS_PARAM_VALUES` 의 `type_key`=`TYPE_KEYS`/`type_changed`=`['true','false']`/`section`=`['timing']`/`axis`=`TRAIT_AXES`/`value`=`['yes','no']` 를 채운다. `sanitizeEventParams` 를 허용 키 전부 검사로 바꾼다. 새 셋의 이름·타입·허용 키는 이미 있어 손대지 않는다 | read, qmd |
| `apps/web/lib/analytics/__tests__/events.test.ts` | 수정 | 다중 키 통과와 한 키라도 허용 밖이면 null 과 기존 넷 결과 불변 케이스를 더한다(판정 순서·null 빈값 계열) | read, qmd |
| `apps/web/lib/analytics/type-change.ts` | 수정 | `resultPathKey`·`typeChangeFlag`·`localStorageTypeSeenStore` 몸체. 상수 둘과 타입은 이미 ADR 값이다 | read |
| `apps/web/lib/analytics/__tests__/type-change.test.ts` | 신규 | 해 경계 일곱 경우·200개 상한·경로 키·저장소 실패 단위 시험(경계값·null 빈값). 디렉터리 실재 확인함 | read |
| `apps/web/components/analytics/ResultViewTracker.tsx` | 수정 | 마운트마다 한 번 동의 `granted` 뒤에만 `typeChangeFlag` 와 `trackEvent('result_view', …)` | read |
| `apps/web/components/analytics/__tests__/result-view-tracker.test.tsx` | 신규 | 동의 세 상태·재렌더·재마운트·StrictMode 중복 방지 시험(화면 동작 판정). 디렉터리 실재 확인함 | read |
| `apps/web/components/analytics/TrackOnFirstView.tsx` | 수정 | `IntersectionObserver` 문턱 0.5 로 처음 보일 때 한 번. 관찰자가 없으면 보내지 않음. 자식에 `ref` 합쳐 달기 | read |
| `apps/web/components/analytics/__tests__/track-on-first-view.test.tsx` | 신규 | 문턱 비율·인스턴스당 한 번·관찰자 없음·자식 `ref` 보존 시험 | read |
| `apps/web/components/reactions/ReactionItem.tsx` | 수정 | `axis?: TraitAxis` prop 추가. 저장 응답을 화면에 반영한 뒤 effect 에서 `trackEvent('trait_feedback', …)` 한 번. `cleared`·실패에는 보내지 않음 | read, qmd |
| `apps/web/components/reactions/ReactionList.tsx` | 수정 | 성격 항목과 시기 항목의 `axis` 를 `ReactionItem` 으로 넘긴다. `axis` 를 아직 읽지 않는다는 주석을 고친다 | read, qmd |
| `apps/web/components/reactions/__tests__/reaction-item-trait-feedback.test.tsx` | 신규 | 저장·값 바꾸기·지우기·서버 오류·오프라인·`axis` 없음에서 이벤트 수와 순서 시험 | read |

**손대지 말 것**
- `apps/web/lib/analytics/client.ts`·`consent-client.ts`·`consent.ts`·`measurement-id.ts` 와 `apps/web/components/analytics/AnalyticsLoader.tsx`·`ConsentProvider.tsx`·`ConsentBanner.tsx`·`TrackOnMount.tsx`. 동의·태그·실패 삼키기는 epic-20261102 그대로다(TASK 2절 non-goals). 태그는 `AnalyticsLoader` 하나다.
- `checkout_view`·`purchase_button_click` 의 자리와 매개변수 그리고 `ANALYTICS_EVENT_PARAMS` 기존 넷의 허용 키.
- `apps/web/app/[locale]/result/[id]/page.tsx`·`apps/web/components/result-layout/ResultBody.tsx`·`TimingBlock.tsx`·`apps/web/server/result-view/timing-item.ts`·`apps/web/components/reactions/reaction-state.ts`(리듀서 불변)·`apps/web/test-support/luck-deep-entry-flow.ts`. 이미 연결되어 있다.
- `test/acceptance/**` 와 `integration_test/acceptance/**`. QA 소유라 고치지 않는다(V5 가 diff 로 확인한다).
- 처리방침 글과 GA4 속성 설정(운영자 몫 TASK-8 체크리스트).

## 3. Commit 로드맵

의존은 이렇다. batch 3 은 1·2 가 batch 5 는 1 이 먼저 끝나 있어야 한다. 표 순서대로 커밋한다. 모든 batch 끝에 `corepack pnpm typecheck` 와 해당 시험 파일을 돌린다. 화면 파일(`.tsx`)을 바꾸는 batch 는 3·4·5 다. 셋 다 DOM 구조·Key·클래스를 바꾸지 않는다(추적 컴포넌트는 `null` 을 내고 감싸는 요소가 없으며 마크업이 그대로다).

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 새 이벤트 매개변수 허용 값과 여러 키 검사 | `apps/web/lib/analytics/events.ts` `apps/web/lib/analytics/__tests__/events.test.ts` | `corepack pnpm test apps/web/lib/analytics` 로 기존 케이스 통과와 새 케이스(두 키 모두 허용이면 두 키 객체 / 하나만 밖이면 null / 기존 넷 불변)를 확인한다. 이어서 `corepack pnpm build` 로 번들 오류를 본다. 새 시험: `events.test.ts` 에 케이스 추가 |
| 2 | type_changed 브라우저 안 견주기 | `apps/web/lib/analytics/type-change.ts` `apps/web/lib/analytics/__tests__/type-change.test.ts` | `corepack pnpm test apps/web/lib/analytics`. 새 시험 파일: `type-change.test.ts` |
| 3 | result_view 추적 컴포넌트 (화면 파일 보이는 변화 없음) | `apps/web/components/analytics/ResultViewTracker.tsx` `apps/web/components/analytics/__tests__/result-view-tracker.test.tsx` | `corepack pnpm test apps/web/components/analytics` 와 `corepack pnpm test test/acceptance/e2-e3-54-23/task7-events.test.tsx -t "TC-e2-e3-54-23-02[23]"`. 새 시험 파일: `result-view-tracker.test.tsx` |
| 4 | result_section_view 처음 보임 추적 (화면 파일 보이는 변화 없음) | `apps/web/components/analytics/TrackOnFirstView.tsx` `apps/web/components/analytics/__tests__/track-on-first-view.test.tsx` | `corepack pnpm test apps/web/components/analytics` 와 `corepack pnpm test test/acceptance/e2-e3-54-23/task7-events.test.tsx -t "TC-e2-e3-54-23-025"`. 새 시험 파일: `track-on-first-view.test.tsx` |
| 5 | trait_feedback 저장 성공 뒤 발송 (화면 파일 보이는 변화 없음) | `apps/web/components/reactions/ReactionItem.tsx` `apps/web/components/reactions/ReactionList.tsx` `apps/web/components/reactions/__tests__/reaction-item-trait-feedback.test.tsx` | `corepack pnpm test apps/web/components/reactions` 다음 `corepack pnpm test test/acceptance/e2-e3-54-23` 전체와 `corepack pnpm test test/acceptance integration_test/acceptance`. 마지막에 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/e2-e3-54-23`. 새 시험 파일: `reaction-item-trait-feedback.test.tsx` |

batch 별 구현 요점은 아래와 같다.

1. **batch 1** `events.ts`
   - `ANALYTICS_PARAM_VALUES` 를 A1 의 값으로 채운다. `type_key: TYPE_KEYS`(`@crossfate/axes`)와 `axis: TRAIT_AXES`(`@/server/result-view/timing-item`)를 값으로 import 한다. 읽는 쪽은 `readonly string[]` 로 다룬다.
   - `sanitizeEventParams` 는 `const keys: readonly string[] = ANALYTICS_EVENT_PARAMS[name]` 으로 키 목록을 얻는다. 모든 키가 `typeof value === "string"` 이고 `(ANALYTICS_PARAM_VALUES as Record<string, readonly string[]>)[key]` 에 들어 있는지 본다. 하나라도 아니면 개발 모드에서 키 이름을 담은 경고를 찍고 `null` 을 낸다. 통과하면 허용 키만 담은 새 객체를 낸다. `{}` 입력은 기존처럼 `null` 이다.
2. **batch 2** `type-change.ts`
   - `resultPathKey(pathname)` 는 `?`·`#` 뒤를 자르고 첫 조각이 `SUPPORTED_LOCALES`(`@/i18n/config`)에 있으면 떼어 `/result/<id>` 꼴로 낸다. `/en/result/abc` `/result/abc` `/result/abc?x=1` 모두 `/result/abc` 가 되어야 한다.
   - `typeChangeFlag` 는 저장소 `read()` 를 try/catch 로 감싼다. null 이나 throw 는 모두 빈 기록 `{}` 로 본다. 기록이 있고 `record.kstYear < kstYear(now)` 이며 `record.typeKey !== typeKey` 일 때만 `'true'` 다. 그다음 같은 경로 키를 지우고 `{ typeKey, kstYear: kstYear(now) }` 로 다시 넣어 가장 최근 순서로 둔다. 항목이 200개를 넘으면 앞에서부터 지운 객체를 `write()` 로 쓴다. `write()` 도 try/catch 이고 어떤 경우에도 던지지 않는다.
   - `localStorageTypeSeenStore()` 의 `read` 는 `window.localStorage.getItem(TYPE_SEEN_STORAGE_KEY)` 를 `JSON.parse` 한다. 객체이고 각 값이 `{ typeKey: string, kstYear: number }` 인 항목만 남겨 낸다. 접근 예외 파싱 예외 객체 아님은 모두 null 이다. `write` 는 `setItem(JSON.stringify(...))` 를 try/catch 로 감싼다.
3. **batch 3** `ResultViewTracker.tsx`
   - `useEffect(…, [])` 안에서만 동작하고 `fired` ref 로 인스턴스당 한 번을 지킨다(StrictMode 가 effect 를 두 번 돌려도 한 번). `typeKey`·`store`·`now` 는 ref 로 최신 값을 읽는다.
   - `run()` 은 `typeChangeFlag({ pathKey: resultPathKey(window.location.pathname), typeKey, now: (now ?? (() => new Date()))(), store: store ?? localStorageTypeSeenStore() })` 로 플래그를 구한다. 그다음 `trackEvent('result_view', { type_key: typeKey, type_changed: flag })` 를 부른다. 본문 전체를 try/catch 로 감싸 GA4 문제가 화면에 새지 않게 한다.
   - 시작할 때 `getConsent()` 가 `granted` 면 즉시 `run()` 한다. `null` 이나 `denied` 면 `subscribeConsent` 로 `granted` 신호를 기다렸다가 `run()` 한다. cleanup 에서 구독을 푼다. 거부와 미선택 동안은 저장소를 읽지도 쓰지도 않는다.
4. **batch 4** `TrackOnFirstView.tsx`
   - 자식 요소를 `cloneElement` 로 복제하면서 합친 콜백 `ref` 를 단다. 자식의 기존 `ref` 도 함께 부른다. 노드는 내부 ref 에 둔다.
   - `useEffect` 는 `typeof window.IntersectionObserver === "undefined"` 이거나 노드가 없으면 아무것도 하지 않는다. 있으면 `new IntersectionObserver(callback, { threshold })` 로 노드를 관찰한다(`threshold` 기본 `TIMING_VIEW_THRESHOLD` 0.5). 콜백은 `entry.isIntersecting && entry.intersectionRatio >= threshold` 인 첫 순간에 `trackEvent(event, params)` 를 부르고 `sent` ref 를 세운 뒤 `disconnect()` 한다. TC-025 의 비율 0.3 은 보내지 않고 0.6 은 보낸다. `event` 와 `params` 는 ref 로 읽어 effect 재실행을 피한다. cleanup 은 `disconnect()` 다.
5. **batch 5** `ReactionItem.tsx`·`ReactionList.tsx`
   - `ReactionItemProps` 에 `axis?: TraitAxis`(type import)를 더한다. `onPress` 에서 `result` 가 `yes|no` 이면 `pendingFeedback` ref 에 값을 담고 `dispatch({ type: "saved", value: result })` 를 부른다. `cleared`·`undefined`(서버 오류)·네트워크 실패에는 ref 를 건드리지 않는다.
   - `useEffect(() => { const value = pendingFeedback.current; if (value === null) return; pendingFeedback.current = null; if (props.axis !== undefined) trackEvent('trait_feedback', { axis: props.axis, value }); }, [state, props.axis])` 로 보낸다. 상태 갱신이 커밋된 뒤에 effect 가 돌기 때문에 `aria-pressed="true"` 가 먼저 DOM 에 반영되어 있다(TC-026 (1) 의 「이벤트보다 앞」). `dispatch` 직후 같은 틱에서 부르면 React 배치 때문에 DOM 이 아직 안 바뀐다.
   - `ReactionList.tsx` 는 성격 항목에 `axis={item.axis}` 를 시기 항목에 `axis={props.timingItem.axis}` 를 넘긴다. 나머지 마크업·Key·클래스는 그대로다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | unit | `events.test.ts`: `result_view` 두 키 모두 허용이면 두 키 객체 / 한 키만 허용 밖이면 null / 기존 넷 결과 불변 | `corepack pnpm test test/acceptance/e2-e3-54-23` 에서 TC-e2-e3-54-23-022(마운트마다 `result_view` 1건, 다시 렌더 그대로, 새 마운트 2건, 경로 없음)·023(`typeChangeFlag` 일곱 경우, 200개 상한, `resultPathKey` 셋, 동의 `denied` 0건·저장소 0번, 고르기 전 → 허용 뒤 1건)·025(문턱 0.5, 0.3 에서 0건·0.6 에서 1건·다시 들어와도 1건, 새 마운트 2건, 관찰자 없으면 0건)의 테스트가 모두 통과한다. <!-- style-exempt: task V 원문 인용 --> |
| V1 | 2 | unit | `type-change.test.ts`: KST 해 경계(2026-12-31 23:59:59 와 2027-01-01 00:00)·시계 역행·읽기 null·쓰기 throw·경로 201개 뒤 200개 | 같은 V1 문구 |
| V1 | 3 | widget | `task7-events.test.tsx` TC-022·TC-023(동의 `denied` / 고르기 전 → 허용 / 해가 바뀐 허용 문맥의 `{type_key, type_changed: 'true'}`)과 `result-view-tracker.test.tsx`(StrictMode 에서 1건) | 같은 V1 문구 |
| V1 | 4 | widget | `task7-events.test.tsx` TC-025(관찰자 대역 `fire` 0.3 → 0.6 → 재진입 / 새 마운트 / 관찰자 삭제)와 `track-on-first-view.test.tsx` | 같은 V1 문구 |
| V2 | 5 | widget | `task7-events.test.tsx` TC-026(저장 `{axis:'E2',value:'yes'}` / 소축 `no` / 값 바꾸기 / 지우기 / 저장소 오류 / 오프라인 / `aria-pressed` 가 이벤트보다 앞)과 `reaction-item-trait-feedback.test.tsx` | 같은 실행에서 TC-e2-e3-54-23-026(저장 `{ axis: 'E2', value: 'yes' }`, 다른 소축 `no`, 값 바꾸기, 지우기·저장소 오류·오프라인 0건, `aria-pressed="true"` 가 이벤트보다 앞)·018(국내 판매·국내 밖 판매 두 갈래에서 진입 `href` 가 판매 자리 앵커 주소와 같고, 결제 구획으로 가는 결과마다 따라간 뒤 `checkout_view` 정확히 1건 `{ product: 'luck-deep' }`, 그 밖 새 이벤트 이름 0)·028(이벤트 다섯 모두 있고 매개변수에 출생 입력·결과 아이디 0)·029(GA4 를 막아도 결과·저장됨·진입 동작, 오류 0)의 테스트가 모두 통과한다. TC-018 이 출력하는 「따라가지 않은 렌더의 `checkout_view` 수」 를 PR 본문에 옮긴다(0 이 아니면 ADR-0027 N절 조건부 상류 확인 요청 셋째의 근거, INDEX N절). <!-- style-exempt: task V 원문 인용 --> |
| V2 | 5 | widget | `task7-result-flow.test.tsx` TC-018·028·029(`followLuckDeepEntryForTest` 를 결과를 만든 브라우저 문맥에서 호출). 이벤트 다섯이 모두 나가고 매개변수 키와 값이 `ANALYTICS_EVENT_PARAMS`·`ANALYTICS_PARAM_VALUES` 안이며 GA4 통로를 막아도 오류 0 | 같은 V2 문구 |
| V3 | 5 | widget | `task7-baseline-green.test.tsx` TC-027·031·032 와 `task7-ga4-script-failure.test.tsx` TC-030 이 batch 1~5 뒤에도 통과(epic-20261102 이벤트 넷 정의 불변 / 태그 1개) | 같은 실행에서 `baseline: green` TC-e2-e3-54-23-027·030·031·032(구매 버튼 `purchase_button_click` 1건, GA4 스크립트 불러오기 실패에도 결과 화면 요소 동작·오류 0, 태그 1개, 두 이벤트 각 1건이 epic-20261102 정의와 같음)의 테스트가 여전히 통과한다. <!-- style-exempt: task V 원문 인용 --> |
| V4 | 5 | static | CIC-0001 다섯 명령(`corepack pnpm install` `test` `typecheck` `lint` `build`)을 `gate_verify.sh` 로 순서대로 실행한다. `rg -n "googletagmanager\|gtag\(" apps/web --glob '!**/__tests__/**' --glob '!**/test-support/**'` 결과가 `AnalyticsLoader.tsx`·`client.ts` 밖 0줄 | CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이다. `rg -n "googletagmanager|gtag\(" apps/web --glob '!**/__tests__/**' --glob '!**/test-support/**'` 의 결과가 `apps/web/components/analytics/AnalyticsLoader.tsx` 와 `apps/web/lib/analytics/client.ts` 밖에서 0줄이다. <!-- style-exempt: task V 원문 인용 --> |
| V5 | 5 | integration | `corepack pnpm test test/acceptance integration_test/acceptance` 전체 실행. base(epic root)에서 통과하던 시험이 실패하지 않는지 대조한다(두 루트의 widget·golden 파일 포함). memory 에 적힌 base 적색 2건(open-to-unlock brief 대조)은 회귀로 세지 않는다 | `corepack pnpm test test/acceptance integration_test/acceptance` 에서 base(epic root)에서 통과하던 테스트가 하나도 실패하지 않고, `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 `test/acceptance/**`·`integration_test/acceptance/**` 를 담지 않는다. <!-- style-exempt: task V 원문 인용 --> |
| V5 | 5 | static | `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 출력에 `test/acceptance/` 나 `integration_test/acceptance/` 로 시작하는 경로가 0줄 | 같은 V5 문구 |

## 5. 리스크·트레이드오프

- 리스크 1 (번들 크기와 경계): `events.ts` 가 `TYPE_KEYS`·`kstYear`(`@crossfate/axes` 루트)와 `TRAIT_AXES`(`timing-item.ts`)를 값으로 import 한다. axes 루트는 엔진·규칙·타이밍 판정을 import 한다(`packages/axes/src/index.ts` 9~25행). `package.json` 의 `exports` 가 `.` 하나라 하위 경로 import 도 막혀 있다. `events.ts` 는 `client.ts` 와 `AnalyticsLoader`(루트 레이아웃)를 거쳐 모든 페이지 클라이언트 번들에 실린다.
  - 대응: batch 1 직후 `corepack pnpm build` 가 서버 전용 모듈 오류 없이 통과하는지 본다. 첫 화면 클라이언트 JS 크기를 batch 1 전후로 비교해 PR 본문에 적는다. 비교하지 못하면 판정 요약 「남은 위험」 으로 남긴다.
  - 크기가 크게 늘면 허용 값만 가진 얇은 모듈로 분리하는 대안이 있다. 이는 ADR 6절 변경이라 이 task 에서 하지 않고 사람에게 올린다.
- 리스크 2 (`TraitAxis` 의 `'type'`): `TRAIT_AXES` 에 `type`(유형 전체 판정 문장)이 들어 있어 `axis=type` 이벤트가 난다. TC-026 은 소축과 `E2` 만 단언하므로 충돌이 없다. GA4 측정기준 해석은 TASK-8 체크리스트 몫이다.
- 리스크 3 (이벤트 시점): 상태 갱신 직후 같은 틱에서 `trackEvent` 를 부르면 `aria-pressed` 순서 단언이 깨진다. 대응은 batch 5 의 effect 방식이다. StrictMode 에서 effect 가 두 번 돌아도 `pendingFeedback` 값을 읽고 바로 비우므로 이벤트는 한 번이다.
- 리스크 4 (해 경계 비교): `kstYear(now)` 는 브라우저 시계 기준이다(시험은 `now` 를 주입한다). 시계가 뒤로 가면 `'false'` 가 나온다. 다른 브라우저의 같은 링크는 잡지 못한다(TASK-7 N절 첫 줄 ADR-0027 3절 Negative).
- 리스크 5 (실패 삼키기): TC-029 는 `window.gtag` 와 `dataLayer.push` 가 던지는 환경이다. `trackEvent` 가 try/catch 로 삼키지만 `ResultViewTracker` 의 `typeChangeFlag` 와 구독 부분도 try/catch 로 감싸 오류 0 을 지킨다.
- 공용 심볼 fan-in: graphify skip 사유는 이 worktree 에 `graphify-out/graph.json` 과 `.planning/graphify-out/graph.json` 이 없어 `graphify explain` 이 `graph file not found` 로 끝났고 MCP 는 worktree 에서 막혀 있기 때문이다. 대체 근거는 qmd lex 와 단일 파일 Grep 이다.
  - `sanitizeEventParams` 의 호출은 `client.ts` 의 `prepare()` 하나이고 시험이 `events.test.ts` 에서 부른다.
  - `ANALYTICS_PARAM_VALUES` 는 `events.ts` 안과 `task7-events`·`task7-result-flow` 시험이 읽는다. `ga4-privacy.test.tsx` 는 `ANALYTICS_EVENT_PARAMS` 기존 넷의 키만 본다.
  - `ReactionItem` 의 사용처는 `ReactionList.tsx` 하나이고 `ReactionList` 는 `ResultBody.tsx` 하나다. caller 가 모두 5 이하이고 `axis`·`store`·`now` 가 선택 칸이라 호환성 전략은 「선택 prop 추가」 로 충분하다.
  - caller 0 오판 대조로 `ReactionItem` 에 같은 질의를 돌려 `ReactionList.tsx` 와 `reaction-item-timing.test.tsx` 가 나오는 것을 확인했다.
- 트레이드오프: `TrackOnFirstView` 가 래퍼 없이 `ref` 를 자식에 합쳐 다는 방식은 자식이 `ref` 를 받는 호스트 요소여야 한다(현재 호출 둘 다 `<p>`). 컴포넌트를 자식으로 넘기는 호출이 생기면 관찰이 안 된다. `track-on-first-view.test.tsx` 에서 자식 `ref` 가 유지되는 것을 확인하고 호스트 요소 전제를 주석으로 남긴다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족(batch 1 몫) · unit `apps/web/lib/analytics/__tests__/events.test.ts` (두 키 모두 허용이면 두 키 객체 / 한 키만 밖이면 null / 기존 케이스 불변) 래퍼 `--only` green, 전체 게이트 `GATE_VERIFY_RESULT=green` (install·test·typecheck·lint·build). 인수 시험 TC-022·023·025 는 batch 3·4 이후 몫이라 이 batch 에서 돌리지 않음 | skip: 이 worktree 에 graph.json 이 없고 graphify MCP 가 worktree 에서 막혀 있음. 대체로 `client.ts` 단일 파일 Grep 에서 `sanitizeEventParams` 호출 1곳(`prepare()`)을 확인. 시그니처 불변이고 `ANALYTICS_PARAM_VALUES` 는 빈 배열이던 다섯 키 값만 채움 | `sanitizeEventParams` 를 첫 키만 검사하도록 `keys.slice(0, 1)` 로 임시 변이 → 래퍼 `--only` red(3건 실패: 둘째 키 밖 null / 반응 이벤트 두 키 / 두 키 객체), 되돌린 뒤 green | - 테스트: `apps/web/lib/analytics/__tests__/events.test.ts` ← V1 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 3·화면 동작 0 (둘째 키 밖 null·첫 키 밖 null = 판정 순서, 허용 두 키 통과·반응 이벤트 통과·시기 문단 통과 = 허용 값 채움의 null 빈값 대응)<br>- 테스트 이름: 제목 5개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족(batch 2 몫) · unit `apps/web/lib/analytics/__tests__/type-change.test.ts` (KST 해 경계 2026-12-31 23:59:59 와 2027-01-01 0시·시계 역행·읽기 null·읽기 throw·쓰기 throw·경로 201개 뒤 200개) 래퍼 `--only` green, 전체 게이트 `GATE_VERIFY_RESULT=green` (install·test·typecheck·lint·build). 인수 시험 TC-023 은 `ResultViewTracker` 몸체가 있는 batch 3 이후 몫이라 이 batch 에서 돌리지 않음 | skip: 이 worktree 에 graph.json 이 없고 graphify MCP 가 worktree 에서 막혀 있음. `type-change.ts` 의 export 시그니처(`resultPathKey`·`typeChangeFlag`·`localStorageTypeSeenStore`·상수·타입)는 스텁 그대로이고 몸체만 채움. 사용처는 batch 3 의 `ResultViewTracker` 와 인수 시험뿐 | 해 비교를 `previous.kstYear < year` 에서 `<=` 로 임시 변이 → 래퍼 `--only` red(1건 실패: 2026-12-31 23:59:59 에 false 여야 하는데 true), 되돌린 뒤 green | - 테스트: `apps/web/lib/analytics/__tests__/type-change.test.ts` ← V1 — 케이스 18개 / 경계값 5·단위 변환 3·판정 순서 1·null 빈값 9·화면 동작 0 (경계값: 해 경계 직후 true·직전 false·같은 유형·시계 역행·201번째 경로. 단위 변환: 경로 키 로캘 앞머리·쿼리와 해시·저장 JSON 왕복. 판정 순서: 다시 본 경로가 최신 순서로 옮겨져 잘림에서 남음. null 빈값: 읽기 null·읽기 throw·쓰기 throw·기록 없음·깨진 JSON·객체 아님·항목 모양 틀림·읽기 접근 막힘·쓰기 접근 막힘)<br>- 테스트 이름: 제목 18개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 18개 = 케이스 18개, 모두 V·결함 종류 대응<br>- 모킹: `Storage.prototype.getItem` ← V1, `Storage.prototype.setItem` ← V1 (시험마다 하나씩만 대체. 합계 상한 안)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족(batch 3 몫) · widget `test/acceptance/e2-e3-54-23/task7-events.test.tsx` TC-022·TC-023 통과(래퍼 `--only` 로 4건 중 2건 통과, 실패 2건은 batch 4·5 몫 TC-025·026) · widget `apps/web/components/analytics/__tests__/result-view-tracker.test.tsx` 통과(StrictMode 1건 / 거부 뒤 허용 1건). 전체 게이트 `GATE_VERIFY_RESULT=green` (install·test·typecheck·lint·build) | skip: 이 worktree 에 graph.json 이 없고 graphify MCP 가 worktree 에서 막혀 있음. `ResultViewTracker` 의 export 이름과 props(`typeKey`·`store?`·`now?`)는 스텁 그대로이고 몸체만 채움. 사용처는 `page.tsx` 와 인수 시험 | 변이 둘을 함께 넣고 래퍼 `--only` red(2건 실패): `fired` 확인 줄을 지우면 StrictMode 에서 2건, 시작할 때 `denied` 면 구독 없이 끝내게 바꾸면 허용 뒤 0건. 되돌린 뒤 인수 시험 TC-022·023 과 새 시험 green | - 테스트: `apps/web/components/analytics/__tests__/result-view-tracker.test.tsx` ← V1 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 1 (StrictMode 효과 두 번 실행에도 1건 = 화면 동작, 거부로 시작해 허용으로 바뀌면 그때 1건 = 판정 순서)<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응. 동의 세 상태·재렌더·재마운트는 인수 시험 TC-022·023 이 이미 단언해 같은 케이스를 두지 않음. `test-conventions.md` 「쓰지 않는 것」의 분석 이벤트 항목과 겹치지만 4절 매핑이 이 파일에 widget 게이트를 배정해 따름<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 충족(batch 4 몫) · widget `test/acceptance/e2-e3-54-23/task7-events.test.tsx` TC-025 통과(래퍼 `--only` 로 4건 중 3건 통과: TC-022·023·025. 실패 1건은 batch 5 몫 TC-026) · widget `apps/web/components/analytics/__tests__/track-on-first-view.test.tsx` 2건 통과. 전체 게이트 `GATE_VERIFY_RESULT=green` (install·test·typecheck·lint·build). 참고로 `task7-result-flow.test.tsx` 를 함께 돌려 보니 TC-029 는 이 batch 로 green 이 됐고 TC-028 은 `trait_feedback` 만 남았다(batch 5 몫). TC-018 은 네 갈래 모두 `checkout_view 0건` 으로 red 이고 `TrackOnFirstView` 를 스텁 동작으로 되돌려도 red 라 이 batch 와 무관하다 | skip: 이 worktree 에 graph.json 이 없고 graphify MCP 가 worktree 에서 막혀 있음. `TrackOnFirstView` 의 export 이름·props·`TIMING_VIEW_THRESHOLD` 는 스텁 그대로이고 몸체만 채움. 사용처는 `TimingBlock.tsx`·`ReactionItem.tsx`(timing variant) 둘이고 둘 다 자식으로 `<p>` 호스트 요소를 넘겨 ref 합치기가 닿음 | 변이 셋. (1) 자식 ref 연결을 빈 함수로 바꾸면 새 시험 2건 red. (2) 콜백 ref 떼어 낼 때 null 을 넘기지 않게 바꾸면 콜백 시험 1건만 red. (3) 비율 문턱 검사를 지우면 TC-025 red. 모두 되돌린 뒤 green | - 테스트: `apps/web/components/analytics/__tests__/track-on-first-view.test.tsx` ← V1 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 1 (ref 객체가 그려진 문단을 받음 = 화면 동작, 콜백 ref 가 붙을 때 요소·빠질 때 null 을 받음 = null 빈값)<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응. 문턱 비율·인스턴스당 한 번·새 마운트·관찰자 없음은 인수 시험 TC-025 가 이미 단언해 같은 케이스를 두지 않음. 남긴 둘은 TC-025 가 닿지 않는 자식의 기존 ref 보존이고 변이 (1)(2)를 TC-025 는 잡지 못함<br>- 주석 문체: 직역·의인화·자리 0건 |
| 5 | V2 미충족 · widget `test/acceptance/e2-e3-54-23/task7-events.test.tsx` TC-026 통과, `task7-result-flow.test.tsx` TC-028·029 통과, TC-018 red(KR·US × rA·rB 네 갈래 모두 `checkout_view 0건`), widget `apps/web/components/reactions/__tests__/reaction-item-trait-feedback.test.tsx` 2건 통과. TC-018 원인은 이 task 밖이다. `followLuckDeepEntryForTest`(`apps/web/test-support/luck-deep-entry-flow.ts`)가 요소 트리를 훑고 결제 화면을 `renderToReadableStream` 으로만 그려 DOM 에 마운트하지 않아서 `SaleCheckoutForm` 의 `TrackOnMount`(effect) 가 돌지 않는다. 같은 파일 TC-028 이 마운트한 결제 화면의 `checkout_view {product:'luck-deep'}` 를 통과시켜 batch 1 의 `sanitizeEventParams` 는 원인이 아니다 · V3 충족 · widget `task7-baseline-green.test.tsx` TC-027·031·032 와 `task7-ga4-script-failure.test.tsx` TC-030 통과 · V4 충족 · static 래퍼 전체 `GATE_VERIFY_RESULT=green checks=5 sha=70159073` (install·test·typecheck·lint·build), `googletagmanager\|gtag\(` 검색은 `apps/web` 시험·지원 폴더 밖에서 `client.ts`·`AnalyticsLoader.tsx` 두 파일뿐 · V5 static 충족(`git diff --name-only origin/epic/e2-e3-54-23` 에 인수 시험 경로 0줄), V5 integration 은 메인 몫이라 이 batch 에서 돌리지 않음 | skip: 이 worktree 에 graph.json 이 없고 graphify MCP 가 worktree 에서 막혀 있음. `ReactionItemProps` 에 선택 칸 `axis?` 를 더함(필수 칸·시그니처 불변). 대체로 `apps/web/components` 단일 Grep 에서 `<ReactionItem` 사용처는 `ReactionList.tsx` 하나와 시험 둘 | 변이 둘. (1) `axis` 가 없을 때 `"type"` 으로 채워 보내게 바꾸면 새 시험의 「소축을 받지 않은 항목」 1건 red(기대 0건, 실제 1건). (2) 효과 대신 `dispatch` 직후 같은 틱에서 보내게 바꾸면 TC-026 이 「(1) 이벤트가 나간 순간 02.timing_yes 가 눌린 상태가 아니었다」 로 red. 둘 다 되돌린 뒤 green | - 테스트: `apps/web/components/reactions/__tests__/reaction-item-trait-feedback.test.tsx` ← V2 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 1 (StrictMode 로 그린 항목에서 저장하면 그 소축과 값으로 1건 = 화면 동작, 소축을 받지 않은 항목은 0건 = null 빈값)<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응. 저장·값 바꾸기·지우기·서버 오류·오프라인·순서는 인수 시험 TC-026 이 이미 단언해 두지 않음. StrictMode 케이스는 `axis` 없음 0건의 양성 대조이고 이 파일에서 변이 (2)는 잡지 못함. `test-conventions.md` 「쓰지 않는 것」의 분석 이벤트 항목과 겹치지만 4절 매핑이 이 파일에 widget 게이트를 배정해 따름<br>- 주석 문체: 직역·의인화·자리 0건 (`ReactionItem.tsx` 의 「아래 효과가 꺼내 보내고 비운다」 를 「아래 효과에서 꺼내 보낸다」 로 고침) |
| 5 후속 | V2 충족 · widget `test/acceptance/e2-e3-54-23/task7-result-flow.test.tsx` TC-018 통과(KR·US × rA·rB 네 갈래 모두 결제 구획이 그려질 때 `checkout_view {product:'luck-deep'}` 1건, 그 밖 허용 밖 이벤트 0), TC-028·029 통과. 래퍼 `--only` 로 같이 돌린 `task7-events`·`task7-baseline-green`·`task7-ga4-script-failure`·`integration_test/acceptance/e2-e3-54-23/task6-luck-deep-entry.test.ts`(이 함수를 쓰는 node 환경 시험) 도 통과해 `GATE_PARTIAL_RESULT=green`. 고치기 전 HEAD db91a4cd 기준은 TC-018 만 red(`checkout_view 0건` 네 갈래)였다. 원인은 `followLuckDeepEntryForTest`(`apps/web/test-support/luck-deep-entry-flow.ts`)가 ADR-0027 6절의 「그 구획이 그려질 때 checkout_view 1건」 관측을 요소 트리 훑기로만 해 결제 구획을 문서에 올리지 않은 것이다. 이제 앵커가 `checkout_section` 이고 문서가 있으면 트리에서 찾은 `Paywall` 만 같은 트리의 `I18nProvider` 에 끼워 `@testing-library/react` 로 그렸다가 뗀다(`Paywall` 은 `SaleCheckoutForm` 의 `TrackOnMount` 를 품은 `CheckoutForm` 을 그린다). 전체 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=db91a4cd` (install·test·typecheck·lint·build) | skip: 이 worktree 에 graph.json 이 없고 graphify MCP 가 worktree 에서 막혀 있음. 바꾼 것은 시험 지원 파일 안의 비공개 헬퍼 추가와 호출 한 줄이고 export 시그니처(`followLuckDeepEntryForTest`·`LuckDeepEntryObservation`)는 불변. 사용처는 단일 디렉터리 Grep 으로 `task7-result-flow.test.tsx` 와 `task6-luck-deep-entry.test.ts`·`render-in-context.ts` 뿐 | 고치기 전 HEAD 에서 TC-018 이 같은 값으로 red 였고 고친 뒤 green(호출 한 줄이 있고 없고의 차이). 걸러내는 경고 필터는 없을 때 TC-029 가 `console.error 2번` 으로 red 였고 필터를 넣은 뒤 green | - 테스트: 미작성 — 시험 지원 파일(`apps/web/test-support/`) 안의 관측 보강이고 판정이 아니다. 이 함수의 새 동작은 인수 시험 TC-018 이 그 함수를 직접 불러 단언한다(`checkout_view` 1건). 같은 함수를 단위 시험하려면 서버 렌더·저장소·판매 문맥 대역이 셋 이상 필요해 모킹 상한(3)에 걸린다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 후속 | V1 충족(batch 4 몫) · 결함: HEAD 8c4d4fdf 에서 서버 컴포넌트 `TimingBlock` 이 만든 `<p>` 가 클라이언트 쪽 서버 렌더에서 풀리지 않은 요소(props 없음)로 와 `TrackOnFirstView` 가 `child.props.ref` 에서 던졌고 결과 화면 서버 렌더가 실패했다(`Switched to client rendering ... reading 'ref'`). 고친 것: 새 클라이언트 컴포넌트 `TimingSentence.tsx` 가 문장 `<p>` 를 만들어 감싸고 `TimingBlock` 은 `text` 만 넘긴다. `TrackOnFirstView` 는 `isValidElement` 가 아닌 자식을 그대로 그리고 관찰하지 않는다. widget `apps/web/components/analytics/__tests__/track-on-first-view.test.tsx`·`apps/web/components/result-layout/__tests__/TimingBlock.test.tsx` 와 인수 시험 `task7-events`·`task7-result-flow`·`task7-ga4-script-failure`·`task5-timing-block`·`task6-luck-deep-entry`·`task5-result-view`·`seo-geo-aeo/private-release`·`paid-block`, 골든 `test/acceptance/seo-geo-aeo/golden-private`·`golden-body-text`·`result-expectation-gap/paid-slot-golden`, `ResultBody.test.tsx` 를 래퍼 `--only` 로 돌려 `GATE_PARTIAL_RESULT=green`. 마크업 불변은 고치기 전 `renderToStaticMarkup(TimingBlock)` 출력을 임시 단언으로 박아 고친 뒤 같은 글자인지 보고 지웠다. `web_shot.py /result/synthtask7a` 세 장 모두 console 0 `WEB_SHOT_RESULT=ok shots=3`. 전체 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=8c4d4fdf` | skip: 이 worktree 에 graph.json 이 없고 graphify MCP 가 worktree 에서 막혀 있음. export 이름·props(`TrackOnFirstView`·`TimingBlock`)는 불변이고 `TimingSentence` 는 새 export. 사용처는 단일 디렉터리 Grep 으로 `TimingBlock` 이 `test-support`·`result-layout/__tests__`·`global-launch/__tests__` 에 0건 | 변이 둘을 함께 넣어 래퍼 `--only` red(2건): (1) `TrackOnFirstView` 의 `isValidElement` 검사를 빼고 옛 `child.props.ref` 읽기로 되돌리면 풀리지 않은 자식 서버 렌더 시험이 던져 red. (2) `TimingSentence` 에서 `TrackOnFirstView` 감싸기를 빼면 `TimingBlock` 시험이 관찰 대상 0개로 red. 되돌린 뒤 green | - 테스트: `apps/web/components/analytics/__tests__/track-on-first-view.test.tsx` ← V1 — 케이스 1개 더함 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0 (props 없는 자식 = null 빈값)<br>- 테스트: `apps/web/components/result-layout/__tests__/TimingBlock.test.tsx` ← V1 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1 (시기 블록의 관찰 대상이 문장 요소 = 화면 동작)<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응. 마크업 대조는 렌더 결과 자체 단언이라 남기지 않고 임시로만 썼다. 인수 시험 TC-025 는 시험 안에서 만든 `<p>` 를 넘겨 `TimingBlock` 의 감싸기를 보지 못해 둘째 케이스를 남겼다<br>- 모킹: `IntersectionObserver` 대역 1개(`TimingBlock.test.tsx`)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 마감 | V5 충족 · integration `corepack pnpm test test/acceptance integration_test/acceptance` 를 head(bce0e70e)와 cut base(547ccd9f, 비교용 worktree)에서 따로 돌려 JSON 리포트의 실패 testcase 이름으로 견줬다. 둘 다 920건이다. base 는 8건 red(TC-e2-e3-54-23-018·022·023·025·026·028·029 와 TC-epic-20261102-040), head 는 1건 red(TC-epic-20261102-040, base 부터 같은 이름으로 red)다. head 에서만 red 인 시험은 없다. `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 에 인수 시험 경로 0줄 · V2 의 TC-018 출력: `TC-018 KR rA 진입을 따라가지 않은 렌더의 checkout_view 1건` `TC-018 KR rB … 1건` `TC-018 US rA … 1건` `TC-018 US rB … 1건`(0 이 아니다. 결제 구획이 결과 페이지와 함께 그려져 페이지가 열릴 때 나간다) · V4: `googletagmanager`·`gtag(` 는 시험·지원 폴더 밖에서 `client.ts` 1줄 `AnalyticsLoader.tsx` 3줄뿐 · 5절 리스크 1(번들 크기): `corepack pnpm build` 뒤 `du -sk apps/web/.next/static/chunks` 가 head(bce0e70e)와 cut base 모두 2048 이다. 1KB 단위 합계라 그보다 작은 차이는 이 값으로 보이지 않는다 · 리뷰(cut base 기준) 차단 0건. 확인필요 가운데 사람이 정할 것 둘은 PR 「먼저 볼 곳」 에 올린다: 동의를 거둘 때 `cf.resultTypeSeen` 기록을 지우지 않는 것(`consent-client.ts` 는 이 task 가 고치지 않는 파일이다)과 거부로 시작해 허용으로 바꾼 페이지 보기에서 `result_view` 만 나가는 것 | 해당 없음(메인이 한 대조) | 해당 없음 | - 테스트: 미작성 — 대조 기록 행이다 |

## N. Notes

- 착수 지점: 547ccd9f

- 탐색 기록: 이 worktree 의 qmd `codebase` 색인은 일부 질의(`ReactionList`·`ResultViewTracker` 어휘)에서 0건을 냈다. 호출 관계는 `page.tsx`·`ResultBody.tsx`·`TimingBlock.tsx`·`ReactionItem.tsx` 를 단일 파일로 Read 와 Grep 해서 확인했다.
- 인수 시험이 기대하는 모양은 시험 파일에서 직접 확인했다. `ResultViewTracker` 는 `typeKey`·`store`·`now` 를 받는다. `TrackOnFirstView` 는 `event`·`params` 와 자식 `<p data-ux-key=…>` 를 받고 관찰자 `threshold` 0.5 로 자식 또는 그것을 감싼 요소를 관찰해야 한다. `ReactionList` 는 `resultId`·`items`·`saved`·`messages`·`timingItem` 을 받고 이벤트 매개변수는 `{axis, value}` 다. ADR 시그니처와 어긋난 곳은 판정 요약의 발송 자리와 `axis` 선택 칸 둘뿐이다.
- `followLuckDeepEntryForTest` 의 입력과 반환 꼴은 ADR 6절(`entry` 입력 `CheckoutScreenObservation` 반환)과 시험·구현(`{ locale, resultId, country, salesOpen }` 입력 `LuckDeepEntryObservation` 반환)이 다르다. TASK-24 가 시험 꼴로 맞춘 것이라 이 task 에서 고치지 않는다.
- PR 본문에 TC-018 의 「진입을 따라가지 않은 렌더의 checkout_view N건」 출력 줄(국내·국외 두 갈래 × rA·rB 네 줄)을 옮긴다.
- 인수 시험의 base 적색 2건(memory: open-to-unlock brief 대조 시험)은 V5 회귀로 세지 않는다.
