<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: done
epic-key: type-intro-pages-32
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
decided-by: [ADR-0032, UXDR-0025]
input-docs:
  - .planning/epics/type-intro-pages-32/brief.md
  - .planning/epics/type-intro-pages-32/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-type-intro-pages-32-TASK-0a-7194ea5b4f26
---

# TASK-0a: ADR-0032 6절 새 심볼을 스텁으로 두고 여러 task 가 함께 쓰는 상수·경로 함수·허브 링크는 실제로 채우며, ADR-0032 N절 확인 항목을 Source 에서 확인해 적는다

## 1. 목적

lite 경로(ADR-0028) 진입 웨이브의 첫 task 다. 이 저장소는 인수 시험 경로(`test/acceptance/`·`integration_test/acceptance/`)가 QA 소유라(Product `pipeline.yaml` `owns.qa.source`) 인수 테스트는 이 task 가 아니라 TASK-0d(QA)가 쓴다. 이 task 는 스텁과 공용 값만 둔다.

- 연결되는 brief 능력 (Capability): 한국어 유형 페이지 네 체계 절·예시·FAQ·메타(REQ-type-intro-pages-32-001~004), 허브(005), 홈 허브 링크(006), 이벤트 둘(007·008)의 인터페이스.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 한국어 유형 페이지 바닥의 허브 링크 하나뿐이다(허브는 아직 404). 개발자와 TASK-0d 는 ADR-0032 6절 심볼을 import 해 컴파일할 수 있고, 시험 머리 단언이 견줄 공용 값(Key 상수·체계 값 이름 목록·고정 문구·유형 slug 짝·이벤트 두 줄)이 실제 값으로 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 파일(스텁): `apps/web/server/type-pages/system-values.ts`, `type-profiles.ts`, `type-page-content.ts`, `ux-key.ts`, `apps/web/scripts/content/build-type-profiles.ts`, `apps/web/content/type-pages/type-system-profiles.generated.json`(빈 `types`), `apps/web/content/type-pages/type-pages.ko.ts`, `apps/web/components/type-pages/` 의 일곱 컴포넌트, 허브 라우트 `apps/web/app/[locale]/type/page.tsx`.
  - 실제로 채우는 것(여러 task 의 TC 가 함께 쓰는 값, `plan-qa-07`):
    - `ux-key.ts` 의 `TYPE_INTRO_UX_KEYS`·`TYPE_CTA_UX_KEY`.
    - `system-values.ts` 의 상수 전부(`SYSTEM_ORDER`·`SYSTEM_NAMES_KO`·`SYSTEM_VALUE_IDS`·`SYSTEM_VALUE_LABELS_KO`·`SYSTEM_VALUE_SHORT_KO`)와 `allSystemValueLabelsKo`. 생명수 값 집합은 엔진의 생명수 함수가 낼 수 있는 값 그대로다. `systemValuesOf` 는 스텁이다.
    - `type-profiles.ts` 의 상수(`TYPE_PROFILE_SCAN`·`TYPE_EXAMPLE_SCAN_FIRST`·`LEADING_LIFT_MIN`·`LEADING_VALUE_MAX`·`TYPE_EXAMPLE_MAX`·`TYPE_PROFILES_PATH`).
    - `type-pages.ko.ts` 의 `TYPE_PAGE_UI_COPY_KO` 전부. 값은 `context/TASK-0a.md` 4절(화면 명세 3절 표)과 글자까지 같다. `TYPE_PAGE_COPY_KO` 는 빈 객체다.
    - `type-page-content.ts` 의 `typeKeyForSlug`·`typePageSlug`·`typePagePath`·`typeIndexPath`·`typePageHeading`·`typeTagline`. 나머지 함수는 스텁이다.
    - `TypeIndexLink` 컴포넌트와, 한국어 유형 페이지(`app/[locale]/type/[slug]/page.tsx`)의 다른 유형 링크 절 바로 뒤 `<TypeIndexLink uxKey='ux.type_intro_pages_32.01.hub_link' />` 한 줄. 영어판에는 두지 않는다. 그 밖에 이 파일은 고치지 않는다.
    - `apps/web/lib/analytics/events.ts` 의 두 이벤트(`AnalyticsEventParamMap`·`ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES.type_cta_click.cta_position`, ADR-0032 2.6). 이 집합을 고정해 견주는 비인수 단위 시험(`apps/web/**/__tests__/`)이 있으면 같은 PR 에서 두 이름만 더한다.
    - `PublicPageKind` 합 타입에 `'type_index'` 를 더하고 그 종류로 갈리는 기존 코드(`publicPageHeading` 등)에 갈래를 더한다. 등록표 `listPublicPages()` 에 항목은 아직 넣지 않는다(TASK-2).
  - 비인수 단위 시험 하나: `apps/web/components/type-pages/__tests__/type-index-link.test.tsx`. `TypeIndexLink` 의 `href`·글·`data-ux-key` 와, 한국어 유형 페이지 렌더에 `ux.type_intro_pages_32.01.hub_link` 가 1개·영어 유형 페이지에 0개인지 본다. CIC-0001 에서 돈다.
  - 스텁 꼴: 함수는 타입 기본값(빈 문자열·빈 배열·`null` 반환 컴포넌트)을 돌려준다. 허브 라우트 기본 export 는 모든 언어에서 `notFound()` 다. `build-type-profiles.ts` 는 아직 아무것도 쓰지 않고 종료 0 이다.
- 명시적 제외 (non-goals): 인수 테스트와 env 시험, 시험 상수(`FUN_NOTICE_KO`·`HOME_TEST_FILES`·`HOME_TEST_BLOBS`), 앞 에픽 인수 시험과 골든 맞추기(모두 TASK-0d, QA 소유 경로). 네 체계 값 계산·프로필 생성·문장 쓰기·유형 페이지 순서 바꾸기·FAQ·메타·이벤트 보내기(TASK-1), 허브 화면·등록표 항목·홈 링크(TASK-2). `ultra.config.json`·CI workflow 는 고치지 않는다.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 영어 유형 페이지, 유형 slug 와 경로, 기존 `typePagePath(locale, slug)`(`apps/web/server/result-view/assemble.ts`, 이름만 같은 다른 모듈이다), CIC-0001 다섯 명령, `listPublicPages()` 의 지금 항목과 순서.

## 3. 의존성

- 선행 task: 없다.
- 외부 자원·결정: ADR-0032 6절과 N절 「TASK-0a 확인」 목록. 확인한 값은 PR 본문과 `impl/TASK-0a.md` 에 적는다(이 task 는 Product ADR 을 쓰지 못한다). 확인 항목과 S4a 가 이미 본 값은 `context/TASK-0a.md` 5절이다. TASK-0d 가 이 기록을 읽어 시험 상수를 맞춘다.

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 CI 필수 체크에서 빼는 명령이다(lite, `plan-infra-07`). 이 PR 은 `test/acceptance/`·`integration_test/acceptance/` 아래 파일을 바꾸지 않는다(`git diff --stat epic/type-intro-pages-32 -- test/acceptance integration_test/acceptance` 출력이 비어 있다).
- [ ] V2: `corepack pnpm test apps/web/components/type-pages` 에서 `type-index-link.test.tsx` 가 통과하고 건너뜀이 0 이다. 그 시험은 `TypeIndexLink` 의 `href` 가 `/type`, 글이 `32가지 유형 모두 보기` 이고, 한국어 유형 페이지 렌더에 `ux.type_intro_pages_32.01.hub_link` 가 1개, 영어 유형 페이지에 0개인지 단언한다.
- [ ] V3: ADR-0032 6절 새 심볼이 모두 그 경로에서 export 된다. `corepack pnpm typecheck` 가 green 이고 PR 본문에 6절 심볼 목록과 각 상태(실제 값·스텁)를 한 줄씩 적는다.
- [ ] V4: 공용 값이 원문과 같다. `TYPE_PAGE_UI_COPY_KO` 의 각 칸이 `context/TASK-0a.md` 4절 표와 글자까지 같고, `allSystemValueLabelsKo('saju')`·`('thai')` 가 ADR-0032 2.1 표의 10·7 이름이며, `TYPE_KEYS` 32개가 모두 `typePageSlug` → `typeKeyForSlug` 로 되돌아온다. V2 의 단위 시험 파일 안에 이 세 단언을 함께 둔다.
- [ ] V5: `impl/TASK-0a.md` 와 PR 본문에 ADR-0032 N절 확인 항목 전부의 답이 한 줄씩 있다. 그 가운데 (가) 네 체계 값(일간·태양 별자리·생명수·요일)이 각각 유형 판정 입력에 드는지와 근거 줄, (나) 홈 시험(epic-20261102·epic-20261104)에 링크 수·HTML 전체·Tab 횟수 단언이 있는지와 그 파일 목록, (다) `computeAxes` 한 번의 시간과 6만 5천여 입력 훑기 예상 시간, (라) 서양 별자리 열두 이름의 실제 표기(`사수자리`·`궁수자리`), (마) 한국어 레이아웃 `title.template` 자리와 재미용 고지가 렌더되는 범위가 있다. (가)에서 들지 않는 체계가 있거나 (나)에서 대조 밖 자리가 없으면 `BLOCK_REASON=spec_gap` 으로 멈춘다(ADR-0032 2.1·2.7).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`
- lite 규칙(TASK-0a 가 인수 테스트를 함께 쓴다)과 이 저장소의 소유 규칙이 어긋나 인수 테스트를 TASK-0d 로 옮겼다(S4a 반복 1 findings, `task_path_foreign`). 이 task 의 `authors` 는 비었다.
- 허브 링크를 이 task 가 유형 페이지에 두는 까닭: TC-005 를 가진 TASK-2 가 유형 페이지 파일을 고치지 않고도 green 이 되게 하려는 것이다(TASK-1 과 TASK-2 를 나란히 돌린다). 이 줄 때문에 seo-geo-aeo 의 한국어 유형 본문 골든 32개가 바뀌고 TASK-0d 가 다시 뽑는다.
- 남은 위험: 이 task 머지와 TASK-0d 머지 사이에 seo-geo-aeo 한국어 유형 본문 골든이 CIC-0002(비필수)에서 red 다.
