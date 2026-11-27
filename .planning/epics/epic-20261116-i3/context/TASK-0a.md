<!-- template: task-context/v1.0 -->
# TASK-0a 설계 사본 (ADR-0049 발췌)

S4b 워커는 Product 를 읽지 못한다. 정본은 Product 이고 아래 해시와 다르면 낡은 것이다.

- 원본: `decisions/adr/0049-close-i2-carryover.md` / git_blob `28b6cbe7a44032df357ac6e98f2977a81fb69b5e` (1절·2.1·2.5·2.6·6절·N절 발췌)
- 원본: `epics/epic-20261116-i3/test-plan.md` / git_blob `6fd46a6958b7fa4912c089d597563dd7ceceba56` (N절 「ADR 이 적지 않은 것」)

## 1. 기준 커밋 B

B 는 이 증분 변경이 들어가기 직전 Source 기본 가지(epic root `epic/epic-20261116-i3` 가 main 에서 갈라진 점)의 커밋이다. 앞 증분(i2) 변경은 B 안에 있다. 그래서 앞 증분 기준 파일은 이 증분의 「바꾸기 전」 이 아니다. B 를 `git merge-base HEAD epic/epic-20261116-i3` 로 확인해 40자 sha 를 기준 파일 `sourceCommit` 에 적는다. TASK-0a 가 첫 task 라 epic root 에는 이 에픽 코드가 아직 없다. 계획 시점 Source 에서 확인한 사실: `packages/narrate/src/subtypes/type-page-fixes.ts` 에 `typePageFixTargets`·`typePageOverlaps` 가 있고 `type-page-fixes-ko.ts`·`-en.ts` 의 기록은 비어 있다. `apps/web/test-support/subtype-regression.ts` 에 `PINNED_NODE_VERSION`·`changedAcceptanceTests` 가 있다. `selectReactionItemsFor` 는 `reaction-items.ts` 에 있고 `assemble.ts`·`timing-item.ts` 가 부른다. 유형 페이지 Key 도우미는 `apps/web/server/type-pages/ux-key.ts`(ADR 6절의 `apps/web/components/type-pages/ux-key.ts` 가 아니다)에 `TYPE_INTRO_UX_KEYS`·`TYPE_CTA_UX_KEY` 만 있다. 출생 정보 입력 화면 시험 진입점은 `apps/web/components/start-intent/birth-flow.ts` 의 `birthPageElement(locale, searchParams?)` 이고 페이지는 `apps/web/app/[locale]/birth/page.tsx`, `getConsent` 는 `apps/web/lib/analytics/consent-client.ts`, `trackEvent` 는 `apps/web/lib/analytics/client.ts`, `TrackOnMount` 는 `apps/web/components/analytics/TrackOnMount.tsx` 다. 반응 API 의 항목 확인은 `apps/web/server/reactions/handle-reaction.ts` 86행 `reactionItemKeysOf(reading)`(`timing-item.ts`)이다. CIC-0002 는 `.nvmrc`(22.23.4)를 가리킨다(`.github/workflows/ci.yml`).

## 2. 이 task 가 두는 것 (ADR-0049 6절 가운데 시험 도움·스텁)

「새로」 만 이 task 의 일이다. 이미 B 에 있는 것은 시그니처만 대조한다.

```text
apps/web/test-support/subtype-regression.ts   // 기존 파일에 더한다
  export interface SubtypeRegressionBase { /* 기존 칸(nodeVersion·platform·arch·typePageSentences·acceptanceTestSha256 포함) */
    sourceCommit: string   // 뽑은 B 의 커밋 해시
    typePageMeta: Readonly<Record<NarrateLocale, Readonly<Record<TypeKey, { path: string; title: string; description: string }>>>>
  }
  export function diffTypePageMeta(before: SubtypeRegressionBase, after: SubtypeRegressionBase): readonly string[]   // 로캘·유형마다 path·title·description 이 다른 곳. 같으면 빈 목록
  // typePageMeta 값은 B 에서 유형 페이지 라우트가 쓰는 메타 생성 함수(ADR-0032)의 출력이다. 이 증분은 메타를 바꾸지 않는다

apps/web/scripts/dump-subtype-regression.ts   // 바뀌는 것만
  // typePageMeta·sourceCommit 을 더해 쓴다. 실행 중 Node 판이 PINNED_NODE_VERSION 과 다르면 아무것도 쓰지 않고 종료 1. B 의 worktree 에서 돌린다

.planning/epics/epic-20261116-i3/acceptance-diff.md   // Source. 머리 줄만 있는 표로 둔다. 표 머리: 시험 파일 | 시험 이름 | B 와 달라진 기대값 | 갈래(i3-001·i3-002·pre-red) | 증거(pre-red 만)

// 스텁(batch 2). 시험이 컴파일되고 TC 가 assertion 으로 red 이게 한다. 실제는 TASK-1 이 채운다
apps/web/server/result-view/reaction-keys.ts   // import 'server-only'
  export const REACTION_KEY_LOCALE: 'ko'
  export function reactionKeysOfResult(source: ResultReadingSource, resultId: string): Promise<readonly string[] | null>   // 스텁: null
  export function reactionItemsForLocale(canonical: ResultReading, localized: ResultReading): readonly ReactionItem[]      // 스텁: selectReactionItemsFor(localized.personality)

apps/web/server/type-pages/ux-key.ts   // 기존 TYPE_INTRO_UX_KEYS·TYPE_CTA_UX_KEY 는 지우지 않는다
  export const TYPE_PAGE_UX_ELEMENTS: readonly [
    'page_title', 'cta_top', 'systems_section', 'systems_heading', 'system_item', 'system_name', 'system_value', 'system_body',
    'cta_systems', 'example_section', 'example_heading', 'example_item', 'faq_section', 'faq_heading', 'faq_item', 'faq_question',
    'faq_answer', 'cta_bottom', 'hub_link', 'personality_section', 'wealth_section',
  ]
  export type TypePageUxElement = (typeof TYPE_PAGE_UX_ELEMENTS)[number]
  export function typePageUxKey(element: TypePageUxElement): string   // 스텁: ''. TASK-1 이 실제로

apps/web/lib/analytics/events.ts
  // AnalyticsEventParamMap 에 calc_start: Record<never, never>. ANALYTICS_EVENT_PARAMS.calc_start 는 빈 목록
  // sanitizeEventParams('calc_start', {}) 는 {} 를 낸다(null 이 아니다). 어떤 매개변수가 있어도 허용 목록에 없어 버린다. 보내는 코드는 두지 않는다
```

필수 게이트 시험(비인수, CIC-0001 안, 이름이 곧 시험 이름): `calc_start params are empty`, `type page meta in baseline`(기준 파일에 `typePageMeta` 가 32 유형·두 로캘 모두 있고 path·title·description 이 비어 있지 않음), `acceptance diff list rows are valid`(`acceptance-diff.md` 의 행마다 갈래가 셋 안이고 `pre-red` 행에 증거가 있음). 나머지 둘(`reaction keys are language independent`·`type page ux keys match registry`)은 TASK-1 이 쓴다.

## 3. 기준 파일 다시 뽑기 (ADR-0049 2.5)

- 기준 파일 `apps/web/test-support/__fixtures__/subtype-regression-base.json` 을 이 증분의 B 에서 다시 뽑아 같은 경로로 바꿔 쓴다. 뽑는 값은 앞 증분과 같고 더하는 칸이 둘이다: `typePageMeta` 와 `sourceCommit`.
- `dump-subtype-regression` 은 B 의 worktree 에서 돌린다. 실행 중 Node 판이 `PINNED_NODE_VERSION`(22.23.4) 과 다르면 아무것도 쓰지 않고 종료 1 이다. 파일에 `nodeVersion`·`platform`·`arch` 를 적는다. 앞 증분 기준은 darwin·arm64·Node 22.23.4 에서 뽑혔다.
- 공유 그림 해시: 새 기준을 darwin 에서 뽑은 뒤 CIC-0002(Linux, 고정 판)가 공유 그림 인수 시험을 돌린다. 같으면 바꿀 것이 없고 다르면 TASK-3 이 기준 해시를 CI 값으로 바꾼다. 이 task 는 해시를 바꾸지 않는다.
- 순서를 지킨다: 새 파일·시험 도움·덤프 스크립트만 고친 상태에서 뽑고 그 뒤에 운영 파일 스텁을 더한다(앞 증분 TASK-0a N절과 같다).

## 4. 확인 항목 (ADR-0049 N절 TASK-0a 확인 항목. 답을 `impl/TASK-0a.md` 에 한 줄씩 적는다)

1. B 에서 `typePageSentences`·`TYPE_PAGE_FIXES`·`typePageFixTargets`·`applyTypePageSentences`·`typePageOverlaps` 가 이미 있는지와 `typePageFixTargets('ko')`·`('en')` 의 위치 수·겹침 묶음 수. 유형 페이지 문장이 `sharedTypeSentences` 와 같은 목록·같은 순서인지, 나눌 수 없는 대유형 개인 결과의 대유형 판정 자리 문장이 그 목록의 같은 순번인지(하나라도 아니면 멈추고 상류 확인 요청 「유형 페이지 문장이 공용 목록과 다를 때」).
2. B 에서 `selectReactionItemsFor` 가 스텁인지 앞 증분 규칙이 들어갔는지. 반응 API 가 항목 확인에 쓰는 함수와 `'ko'` 읽기를 어디서 만드는지, 요청 언어·환경 값이 키 판정에 들어가는 곳이 있는지, 화면 반응 항목을 고르는 호출처 전부.
3. 출생 정보 입력 화면 컴포넌트(`birthPageElement` 가 그리는 것)의 파일과 그 안의 서버·클라이언트 경계. 지금 `getConsent` 를 쓸 수 있는 클라이언트 컴포넌트 자리.
4. 유형 페이지 라우트의 메타 생성 함수 이름과 영어 유형 페이지 주소(`/en/type/<slug>`)가 같은 함수에서 나오는지. 영어 판에 없는 요소(`type_page_view` 등)와 Key 별 목록.
5. 저장소 고정 Node 판 파일 이름과 CIC-0002 의 `actions/setup-node` 가 그것을 가리키는지(계획 시점 `.nvmrc` 를 가리킨다).
6. 기본 가지(B)에서 기존 인수 시험 전체를 고정 Node 판으로 돌린 red 목록. 앞 증분이 정한 「알려진 기준 red 여섯」(`result-expectation-gap/page-chunks.test.ts`·`epic-20261104/prior-acceptance.test.ts`·`epic-20261115-i2/legacy-result-screen.test.ts`·`epic-20261115-i2/personality-judgments.test.ts`·`epic-20261115-i2/wealth-business-judgments.test.ts`·`epic-20261115-i2/trait-feedback.test.tsx`)과 앞 에픽 시험 둘(`TC-epic-20261116-006`·`TC-epic-20261116-002`)의 현재 상태.
7. 604명 표본의 갈래별 결과 수와 나눌 수 없는 대유형 결과 가운데 반응 항목이 고칠 문장(`TYPE_PAGE_FIXES` 위치)인 수. 1 이상이면 ADR-0049 N절 상류 확인 요청 「나눌 수 없는 대유형 반응 항목의 글」 이 열린다(task V5 (3)).
8. 앞 증분의 공유 그림 해시 견줌 시험이 platform·arch 를 이미 쓰는지.
- 시험 작성 task 용 답도 함께 적는다(테스트 계획 N절): `birthPageElement` 의 인자 꼴, 동의 허용을 고르는 `consent-client` 함수 이름, GA4 대역(`installGtagProbe`)이 `page_view` 를 기록하는지, `buildResultReading` 이 `zz` 같은 켜지지 않은 언어 코드를 받는지.

## 5. ADR-0049 2.6 의 이 task 에 관련된 줄

- 기대값이 B 와 달라지는 시험은 (1) 유형 페이지·나눌 수 없는 대유형 개인 결과의 `TYPE_PAGE_FIXES` 위치 문장 글, (2) 기준 파일의 새 칸·새 판뿐이다. (3) 새 B 에서 이미 red 인 시험은 고치지 않고 목록에만 적는다(갈래 `pre-red`, 증거 필수).
- TASK-0a 는 B 에서 기존 인수 시험 전체를 고정 Node 판으로 돌려 red 목록을 `impl/TASK-0a.md` 에 적고 이 증분이 만들지 않은 red 가 있으면 `pre-red` 후보로 올린다. 이 증분이 같은 기준 파일을 다시 뽑아 만드는 red 는 `i3-002` 로 올리고 TASK-0d 가 고친다.
