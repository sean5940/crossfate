<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-21
last-reviewed: 2026-11-21
status: draft
epic-key: epic-20261116-i3
task-id: TASK-0a
input-docs:
  - .planning/epics/epic-20261116-i3/brief.md
  - .planning/epics/epic-20261116-i3/tasks/TASK-0a.md
  - .planning/epics/epic-20261116-i3/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0049 확인 항목을 답하고 스텁·시험 도움·acceptance-diff.md 를 두며 회귀 기준 파일을 B 기준으로 다시 뽑는다

## 판정 요약

**멈춤 조건 판정(task V5, 계획 시점).** (1) 해당 없음: 유형 페이지 문장은 공용 목록과 같은 자료이고 순번도 맞다(계획 답 1). (2) 해당 없음으로 본다: 위치 수는 앞 증분 값 ko 420·en 420이고 문장 자료 파일이 그 뒤 안 바뀌었다. 이 환경에서는 스크립트를 못 돌려 batch 1 이 다시 센다. (3)·(4)는 코드 읽기로 판정할 수 없다. batch 1 첫 단계가 판정하고 걸리면 batch 1 커밋만 남기고 멈춘다. 그래서 batch 계획을 아래에 썼다.

- 만드는 것: 사용자에게 보이는 변화 없이 다음을 둔다. (1) 기준 파일 새 칸 `sourceCommit`·`typePageMeta`와 `diffTypePageMeta`. (2) 덤프 스크립트가 유형 페이지 메타를 뽑는 새 파일. (3) 표 머리만 있는 `acceptance-diff.md`와 행 검증 시험. (4) B 에서 고정 Node 판으로 다시 뽑은 기준 파일. (5) 스텁 셋(`reaction-keys.ts`·`ux-key.ts` 의 21개 요소·`calc_start`). 확인 항목 1~8 의 답은 1절(계획 답)과 6절(실행 뒤 확인 줄)에 둔다.
- 지금 판정할 것(task·ADR 과 다르게 가는 결정 포함):
  - batch 수: 오케스트레이터 지시는 둘(새 파일과 스텁)이다. batch 는 파일 5개를 넘기지 않아야 해서 commit 7개로 나눴다. 순서는 그대로다. 앞 단계 batch 1~5 는 운영 파일을 안 건드리고 기준을 뽑는다. 뒤 단계 batch 6~7 이 스텁을 둔다. 원문: 위임 지시, `skills/impl-plan/SKILL.md` 절차 4의 3. 앞 증분이 같은 방식으로 9개로 나눴다.
  - 비인수 단위 시험의 자리: `calc_start params are empty` 는 batch 6, `adr-0049-exports.test.ts` 는 batch 7 이다. 심볼이 그 batch 에서 생겨서다. 나머지 셋은 batch 2·4·5 다.
  - `OWN_EPIC_DIR`(`apps/web/test-support/subtype-regression.ts` 50행)을 `epic-20261116-i2` 에서 `epic-20261116-i3` 로 바꾼다. task V3 가 「이 에픽 디렉터리 밖 인수 시험 파일 전부」를 해시에 담으라고 해서다. 바꾸면 i2 인수 시험이 해시 칸에 들어온다. 원문: task 4절 V3.
  - `sourceCommit` 은 `baseCommit` 과 같은 40자 sha 다. `baseCommit` 은 지우지 않는다. 앞 증분 인수 시험(`test/acceptance/epic-20261116-i2/regression.test.ts` 93행)이 읽는다. `context/TASK-0a.md` 2절은 `sourceCommit` 을 「뽑은 B 의 커밋 해시」 로만 적었다.
  - `RegressionRenderer.typePageMeta` 는 선택 메서드다. 필수로 두면 QA 소유 렌더러(`integration_test/acceptance/epic-20261116/support/regression-after.ts`)에 그 메서드가 없어 앞 증분 인수 시험 여럿이 한꺼번에 red 가 된다. 덤프 스크립트가 메서드를 합성해 넣고 인수 시험 렌더러는 TASK-0d 가 필요할 때 고친다.
  - 가드 허용 목록(`isGuardExempt`)은 넓히지 않는다. 메타 뽑는 코드는 새 파일 `subtype-type-page-meta.ts` 에 둔다.
  - `typePageMeta.path` 는 `localePath(locale, "/type/" + toSlug(유형 이름))` 다. 라우트 메타 함수가 주소를 안 내고 `context/TASK-0a.md` 2절도 출처를 안 적어 이렇게 정했다.
  - `type-page-fix-targets-record.test.ts` 의 기록 경로를 i2 에서 i3 파일로 옮긴다. i2 기록은 시점 박제라 둔다.
- 남은 위험: 확인 8개·commit 7개·기준 뽑기를 한 세션(3600초)에 다 못 끝낼 수 있다(확인 6 만 약 10분). 못 끝내면 batch 단위로 끊어 `needs_human` 으로 보고한다. 공유 그림 sha256 은 Linux CI 와 달라 TASK-3 이 기준 해시를 바꿀 수 있다(계획 답 8). 새 기준으로 앞 증분 인수 시험이 red 가 될 수 있다(5절 리스크 3). `acceptance-diff.md` 경로가 QA 쓰기 범위 밖이면 TASK-0d 가 `foreign_owned` 로 막힌다(task N절).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 확인 6 에서 앞 증분의 「알려진 기준 red 여섯」 밖 red 가 나올 때의 처리. 프로젝트 메모리에 「open-to-unlock brief 대조 시험 2건이 base 부터 red」 라는 기록이 있다. 그 두 건이 red 이면 task V5 (4) 문구대로는 멈춰야 한다 | 오케스트레이터 | 그 두 건이 red 목록의 전부이면 멈추지 않고 `pre-red` 후보로 올려 이어 가는지, 문자 그대로 멈추는지 정한다. 정하지 않으면 워커는 문자 그대로 멈춘다 |

## 1. 가정·전제

- A1: 기준 커밋 B 는 실행 시점의 `git merge-base HEAD epic/epic-20261116-i3` 40자 sha 다. 계획 시점 값은 `9b92f77671d0083e414ef3817edd89b7f912c988` 이고 `HEAD` 와 같다. 다르면 실행 시점 값을 쓴다.
- A2: 고정 Node 판은 `.nvmrc` 의 `22.23.4` 다. 계획 시점 `node --version` 이 `v22.23.4` 였다. 워커 머신 판이 다르면 `BLOCK_REASON=needs_human` 으로 멈추고 사유에 지금 판을 적는다.
- A3: 가드는 `git diff --name-only --diff-filter=MDR <B> -- apps packages` 로 기존 파일의 수정·삭제·이름 바꿈을 센다(`dump-subtype-regression.ts` 73행). 새 파일과 `isGuardExempt` 경로(덤프 스크립트·그 시험·`apps/web/test-support/` 아래 전부)는 세지 않는다. batch 1~5 는 새 파일과 이 허용 경로만 고친다. `subtype-plain-renderer.ts` 는 허용 경로가 아니라 고치지 않는다. batch 6 의 운영 파일 수정부터 가드가 종료 1 이 된다. 순서를 바꾸면 기준을 못 뽑는다.
- A3-1: `--base-commit` 인자는 40자 sha 검사와 가드 비교 기준이고 기준 파일 `baseCommit` 으로 들어간다. 새 칸 `sourceCommit` 도 같은 값이다. `buildSubtypeRegression(renderer, baseCommit)` 가 둘을 함께 채운다. `currentSubtypeRegression` 은 둘 다 `"HEAD"` 다. 견주는 함수는 두 칸을 보지 않는다.
- A4: `typePageMeta` 값은 라우트 메타 함수 `generateMetadata`(`apps/web/app/[locale]/type/[slug]/page.tsx` 77행)의 `title`·`description` 이다. 한국어·영어가 같은 함수를 쓴다. 영어 로캘 켜기와 저장소 대역은 `plainNodeRenderer` 가 이미 갖춘다(`subtype-plain-renderer.ts` 66~96행). 새 파일은 그 뒤에 불려야 한다.
- A5: 확인 6 은 B 상태에서 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=json --outputFile=/tmp/i3-acceptance-b.json` 으로 돌린다. 앞 증분은 365파일에 약 600초가 걸렸다. 래퍼 `--only` 는 파일만 받아 디렉터리를 못 넘긴다.
- A6: 확인 1·2·7 의 셈은 커밋하지 않는 임시 시험 파일(`apps/web/test-support/__tests__/tmp-adr0049-confirm.test.ts`)로 얻고 끝나면 지운다. 계획 시점에는 이 환경이 스크립트 실행을 거부해 셈을 못 돌렸다. 아래 숫자는 앞 증분 기록(`epic-20261116-i2/impl/TASK-0a.md` 6절)과 코드 읽기 근거다.
- A7: qmd MCP 가 연결 실패 상태라 Read·Grep 으로 탐색했다(출처 `read`). `.planning/graphify-out/graph.json` 이 없어 graphify 는 skip 한다.

**계획 답(확인 항목 1~8과 시험 작성 task 용).** 실행 뒤 확정 값은 6절 `- 확인 N:` 줄에 적는다. 아래는 코드를 읽어 낸 답이다.

- 계획 답 1: `typePageSentences`(`packages/narrate/src/subtypes/type-page-fixes.ts` 82행)·`TYPE_PAGE_FIXES`(33행)·`typePageFixTargets`(51행)·`typePageOverlaps`(119행)는 B 에 있고 `TYPE_PAGE_FIXES_KO`·`_EN` 은 `{}` 다(각 파일 8행). `applyTypePageSentences` 는 B 에 없다(비공개 `applyFixes` 70행뿐). 위치 수는 앞 증분 기록이 ko 420·en 420, 겹침 묶음 로캘마다 28이다. `packages/narrate` 는 그 뒤 새 파일 넷과 `index.ts` 한 줄만 바뀌어(`git diff d2c5aaec..HEAD`) 같은 값이 나올 것이다. 유형 페이지는 `domainCopy(영역, side, locale)` 를 그리고(`page.tsx` 118~121·196~216행) `sharedTypeSentences` 는 같은 `domainCopy` 에서 `[headline, copy, ...points]` 를 낸다(`subtype-sentences.ts` 64~75행). 쪽을 가르는 규칙도 같다(영역 A 는 첫 칸 「발산」, B 는 둘째 칸 「순환」, `page.tsx` 99~105행). 개인 결과의 대유형 판정 문장은 headline slot 0·copy slot 1(`sentence-sources.ts` 60~61행)·points slot 2+i(`packages/narrate/src/profile.ts` 283행)이고 `typeSentenceIndexOf` 가 slot 을 그대로 낸다(`apps/web/server/result-view/subtypes.ts` 90행). 그래서 같은 목록·같은 순번이다. 중요한 사실: 라우트와 개인 결과 모두 지금 `typePageSentences`·`TYPE_PAGE_FIXES` 를 읽지 않는다(운영 코드 호출 0, Grep). 잇는 일은 TASK-2·3 몫이다.
- 계획 답 2: `selectReactionItemsFor` 는 스텁이 아니고 앞 증분 규칙이 들어 있다(`apps/web/server/result-view/reaction-items.ts` 45~63행). 반응 API 는 고정 `'ko'` 읽기(`handle-reaction.ts` 84행)로 `reactionItemKeysOf` 를 불러 항목을 확인한다(86행, 정의 `timing-item.ts` 17~22행). 읽기는 `getResultReadingSource().reading` 이 만든다(`result-reading-source.ts` 73~85행). API 쪽 키 판정에는 요청 언어가 안 들어가고 `now` 는 올해 한 줄에만 흐른다. 화면은 요청 언어 읽기로 `selectReactionItemsFor` 를 부른다(`assemble.ts` 176행). 운영 호출처는 `assemble.ts` 176행과 `timing-item.ts` 19행이다. 시험 도움 호출처는 `fixed-judgment-screen.ts` 89행·`subtype-screen.ts` 102행·`subtype-regression.ts` 409행이다. `pickReactionItems` 는 `apps/web/scripts/ops/subtype-reach.ts` 66행만 쓴다. 화면 읽기와 `'ko'` 읽기의 키 목록이 같은지는 batch 1 임시 시험이 센다.
- 계획 답 3: `birthPageElement`(`apps/web/components/start-intent/birth-flow.ts` 32행)는 `app/[locale]/birth/page.tsx` 의 `BirthPage`(`"use client"` 없는 async 서버 컴포넌트)를 await 해 `withI18nProvider` 로 감싼다. 폼은 클라이언트 컴포넌트 `apps/web/components/BirthForm.tsx`(1행)가 그린다. 서버 페이지는 `getConsent`(`apps/web/lib/analytics/consent-client.ts` 21행, window 가 없으면 null)를 못 쓴다. 쓸 수 있는 클라이언트 자리는 `BirthForm` 안이거나 `TrackOnMount`(`apps/web/components/analytics/TrackOnMount.tsx`)와 같은 모양의 새 클라이언트 표지다. `trackEvent`(`apps/web/lib/analytics/client.ts` 98행)가 동의와 허용 목록을 안에서 거른다.
- 계획 답 4: 메타 생성 함수는 `generateMetadata`(`apps/web/app/[locale]/type/[slug]/page.tsx` 77~97행) 하나이고 영어 `/en/type/<slug>` 도 같은 함수다. 영어 판에 없는 요소는 `isKo` 가 아닐 때 그리지 않는 것들이다: `page_title` Key(163행), `type_page_view`(183행), `cta_top`·`cta_bottom`(`type_cta_click`), `systems_*`, `example_*`, `faq_*`, `cta_systems`, `hub_link`(270행). 이 19개가 `TYPE_INTRO_UX_KEYS`(`apps/web/server/type-pages/ux-key.ts`)다. 새 요소 `personality_section`·`wealth_section` 은 B 의 `apps` 어디에도 없다(Grep 0건). 화면 명세 UX-epic-20261116-i3-01 이 「앞 증분 Key 가 이미 있다」 고 적은 것과 다르다. 이 task 는 요소만 더하고 값은 TASK-1 이 정한다.
- 계획 답 5: 고정 Node 판 파일은 `.nvmrc`(`22.23.4`)다. `.github/workflows/ci.yml` 38~41행과 73~76행의 두 job `actions/setup-node` 가 `node-version-file: .nvmrc` 를 가리킨다.
- 계획 답 6: 계획 단계에서는 돌리지 않았다. batch 1 첫 단계에서 A5 명령으로 돌린다.
- 계획 답 7: 셈 방법은 batch 1 지시 0-3 에 있다. 604명 표본은 `syntheticSample604()`(`apps/web/test-support/timing-sample.ts` 40행)다. 앞 증분 값은 `subtype-trait` 290·`axis-only` 311·`undivided` 3이고 나눌 수 없는 대유형 결과 중 반응 항목이 고칠 문장인 수는 0 이었다. B 는 그 뒤 반응 규칙이 바뀌었으니 다시 센다.
- 계획 답 8: 쓰되 가르는 데는 안 쓴다. `test/acceptance/epic-20261116-i2/node-pin-and-share-hash.test.ts` 85~90행이 `platform`·`arch` 를 메시지와 「비어 있지 않음」 단언에만 쓴다. 해시 견줌(103~114행)은 둘이 달라도 그대로 돈다. darwin 기준과 Linux CI 가 다르면 그 시험이 red 가 된다. 이 task 는 해시를 안 바꾸고 TASK-3 이 CI 값으로 바꾼다.
- 시험 작성 task 용 답: `birthPageElement(locale: AppLocale, searchParams?: Record<string, string>): Promise<JSX.Element>` 다(`birth-flow.ts` 32~37행). 동의를 고르는 함수는 `setConsent("granted" | "denied")`(`consent-client.ts` 31행)이고 읽기는 `getConsent()` 다. 시험 대역 `installGtagProbe({ consent: "granted" })`(`apps/web/lib/analytics/__tests__/gtag-probe.ts` 43행)는 `window.gtag` 로 들어온 호출을 모두 기록한다(67~72행). 그러나 앱이 `page_view` 를 보내는 곳이 없다(`send_page_view: false` 설정뿐, `AnalyticsLoader.tsx` 48행). 그래서 `page_view` 는 기록되지 않는다. `buildResultReading` 의 `locale` 타입은 `AppLocale` 이다(`result-reading.ts` 236행). `zz` 를 넘기면 `getMessages`(`i18n/messages.ts` 89~91행)와 `pack`(`packages/narrate/src/packs.ts` 256~258행)은 한국어로 물러난다. 나머지 호출(`buildProfile` 등)은 읽지 않았다. batch 1 임시 시험이 `zz` 한 번을 불러 확정한다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/test-support/subtype-regression.ts` | 수정 | 새 칸 `sourceCommit`·`typePageMeta`, `diffTypePageMeta`, 렌더러 선택 메서드 `typePageMeta`, `OWN_EPIC_DIR` 를 i3 로 | read |
| `apps/web/test-support/__tests__/subtype-regression.test.ts` | 수정 | `diffTypePageMeta` 거짓 통과 시험 추가. 해시 범위 시험(333·357행)의 이 에픽 경로를 i3 로 바꾸고 i2 가 들어옴을 단언 | read |
| `apps/web/test-support/__tests__/subtype-fixtures.test.ts` | 수정 | `BASE_COMMIT`(23행)을 새 B 로, 새 칸 단언과 `type page meta in baseline` 시험 추가, 67행의 i2 제외 단언을 i3 로 | read |
| `apps/web/test-support/__tests__/type-page-fix-targets-record.test.ts` | 수정 | 읽는 기록 경로(15행)를 i3 `impl/type-page-fix-targets.json` 으로 | read |
| `apps/web/test-support/acceptance-diff.ts` | 신규 | `acceptance-diff.md` 표 파서와 행 검증(갈래 셋·`pre-red` 증거). TASK-0d 가 행을 더한 뒤 같은 검증을 쓴다 | read |
| `apps/web/test-support/__tests__/acceptance-diff-list.test.ts` | 신규 | `acceptance diff list rows are valid` | read |
| `apps/web/test-support/__tests__/adr-0049-exports.test.ts` | 신규 | ADR-0049 6절 심볼 export 줄 시험(선례 `adr-0045-exports.test.ts`) | read |
| `apps/web/test-support/__fixtures__/subtype-regression-base.json` | 수정(다시 뽑기) | B 에서 고정 Node 판으로 뽑은 새 기준 | read |
| `apps/web/scripts/dump-subtype-regression.ts` | 수정 | 렌더러에 메타 메서드를 합성해 `buildBase`·`checkPaths` 에 넘김. `--check` 에 `diffTypePageMeta` 추가. 머리 주석·USAGE | read |
| `apps/web/scripts/ops/subtype-type-page-meta.ts` | 신규 | `withTypePageMeta(renderer)`: `generateMetadata` 로 ko·en × 32 유형 메타를 뽑는다. 순수 부분 `typePageMetaEntry` 는 시험 가능 | read |
| `apps/web/scripts/ops/__tests__/subtype-type-page-meta.test.ts` | 신규 | `typePageMetaEntry` 시험(문자열 아님·빈 문자열이면 던짐) | read |
| `apps/web/scripts/ops/__tests__/dump-subtype-regression.test.ts` | 수정 | `emptyBase`(32~45행)에 새 필수 칸 `sourceCommit`·`typePageMeta` | read |
| `.planning/epics/epic-20261116-i3/acceptance-diff.md` | 신규 | 표 머리 줄만 있는 새 파일(ADR-0049 2.6). 행은 TASK-0d 가 더한다 | read |
| `.planning/epics/epic-20261116-i3/impl/type-page-fix-targets.json` | 신규 | ko·en 고칠 위치. 앞 증분 같은 이름 파일을 B 에서 다시 센 값 | read |
| `apps/web/server/result-view/reaction-keys.ts` | 신규(스텁) | `REACTION_KEY_LOCALE`·`reactionKeysOfResult`(null)·`reactionItemsForLocale`(`selectReactionItemsFor(localized.personality)`) | read |
| `apps/web/server/type-pages/ux-key.ts` | 수정(스텁) | `TYPE_PAGE_UX_ELEMENTS` 21개·`TypePageUxElement`·`typePageUxKey`(빈 문자열). `TYPE_INTRO_UX_KEYS`·`TYPE_CTA_UX_KEY` 는 그대로 | read |
| `apps/web/lib/analytics/events.ts` | 수정 | `AnalyticsEventParamMap.calc_start`, `ANALYTICS_EVENT_PARAMS.calc_start` 빈 목록 | read |
| `apps/web/lib/analytics/__tests__/events-calc-start.test.ts` | 신규 | `calc_start params are empty` | read |

**손대지 말 것**: 모든 결과 문장과 결과 화면 HTML. 반응 항목과 항목 키. `computeAxes`. `SUB_AXIS_IDS`·`TYPE_KEYS`(순서 포함). 유형 페이지 문장·메타와 `apps/web/app`·`apps/web/components`·`packages`. `apps/web/server/results/__fixtures__/selection-base.json`. `selectReactionItemsFor`·`typePageFixTargets`·`typePageSentences`·`typePageOverlaps`·`PINNED_NODE_VERSION`·`changedAcceptanceTests`·`acceptanceTestSha256` 의 시그니처. `isGuardExempt` 허용 목록. `subtype-plain-renderer.ts`·`subtype-render-hook.mjs`. 인수 시험 경로 `test/acceptance/`·`integration_test/acceptance/`(QA 소유)·`.github/workflows/ci.yml`·`ultra.config.json`. CIC-0001 다섯 명령.

## 3. Commit 로드맵

앞 단계(batch 1~5)는 `apps`·`packages` 의 기존 운영 파일을 안 고친다. batch 5 가 기준을 뽑은 뒤에만 뒤 단계(batch 6~7)로 간다. 게이트 한 줄: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261116-i3`. batch 시험만 볼 때는 같은 줄에 `--only <시험 파일>` 을 붙인다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 확인 실행과 고칠 위치 기록 | `.planning/epics/epic-20261116-i3/impl/type-page-fix-targets.json`, `apps/web/test-support/__tests__/type-page-fix-targets-record.test.ts`, `.planning/epics/epic-20261116-i3/impl/TASK-0a.md`(6절 확인 줄) | `--only apps/web/test-support/__tests__/type-page-fix-targets-record.test.ts` 와 `grep -c '^- 확인 [1-8]:' .planning/epics/epic-20261116-i3/impl/TASK-0a.md` 가 8 |
| 2 | 기준 새 칸·메타 대조·해시 범위 | `apps/web/test-support/subtype-regression.ts`, `apps/web/test-support/__tests__/subtype-regression.test.ts`, `apps/web/scripts/ops/__tests__/dump-subtype-regression.test.ts` | `--only apps/web/test-support/__tests__/subtype-regression.test.ts` 와 `--only apps/web/scripts/ops/__tests__/dump-subtype-regression.test.ts`. 전체 게이트의 typecheck 도 green 이어야 한다(`emptyBase` 가 같은 commit 에 든다) |
| 3 | 덤프 스크립트의 메타 뽑기 | `apps/web/scripts/dump-subtype-regression.ts`, `apps/web/scripts/ops/subtype-type-page-meta.ts`, `apps/web/scripts/ops/__tests__/subtype-type-page-meta.test.ts` | `--only apps/web/scripts/ops/__tests__/subtype-type-page-meta.test.ts` 와 `--only apps/web/scripts/ops/__tests__/dump-subtype-regression.test.ts` |
| 4 | acceptance-diff.md 와 행 검증 | `.planning/epics/epic-20261116-i3/acceptance-diff.md`, `apps/web/test-support/acceptance-diff.ts`, `apps/web/test-support/__tests__/acceptance-diff-list.test.ts` | `--only apps/web/test-support/__tests__/acceptance-diff-list.test.ts` |
| 5 | B 기준 파일 다시 뽑기 | `apps/web/test-support/__fixtures__/subtype-regression-base.json`, `apps/web/test-support/__tests__/subtype-fixtures.test.ts` | 아래 「batch 5 절차」 |
| 6 | `calc_start` 이벤트 이름과 허용 목록 | `apps/web/lib/analytics/events.ts`, `apps/web/lib/analytics/__tests__/events-calc-start.test.ts` | `--only apps/web/lib/analytics/__tests__/events-calc-start.test.ts` 와 기존 `events*.test.ts`·`age-signal.test.ts` |
| 7 | 반응 키·유형 페이지 Key 스텁과 export 시험 | `apps/web/server/result-view/reaction-keys.ts`, `apps/web/server/type-pages/ux-key.ts`, `apps/web/test-support/__tests__/adr-0049-exports.test.ts` | `--only apps/web/test-support/__tests__/adr-0049-exports.test.ts` 뒤 전체 게이트 한 줄. 이어서 V3·V4 의 integration 확인 |

결함 종류: batch 2 는 경계값·null 빈값, 3 은 null 빈값, 4 는 판정 순서·경계값(갈래·증거 규칙), 5 는 null 빈값(칸 존재), 6 은 경계값(허용 목록 밖 매개변수)을 쓴다. 시험 파일은 모두 「포함 파일」 에 있다.

**batch 1 지시(순서 고정)**
- 0-1. `node --version` 이 `v22.23.4` 인지 본다. 아니면 `BLOCK_REASON=needs_human` 으로 멈춘다.
- 0-2. 아무것도 고치지 않은 상태에서 A5 명령으로 확인 6 을 돌려 red 파일·시험 이름 목록을 6절 `- 확인 6:` 줄에 적는다. 앞 증분 「알려진 기준 red 여섯」(`result-expectation-gap/page-chunks`·`epic-20261104/prior-acceptance`·`epic-20261115-i2/legacy-result-screen`·`personality-judgments`·`wealth-business-judgments`·`trait-feedback` 시험)과 앞 에픽 시험 둘(`TC-epic-20261116-006`·`TC-epic-20261116-002`)의 지금 상태를 함께 적는다. 여섯 밖 red 는 미결 사안의 판정을 따르고 판정이 없으면 task V5 (4)로 멈춘다.
- 0-3. 임시 시험(A6)으로 센다. (가) `typePageFixTargets('ko')`·`('en')` 위치 수와 `typePageOverlaps()` 의 로캘별 `page`·`subtype` 쌍 수. (나) 604명 표본을 `buildResultReading(input, 로캘, REGRESSION_REFERENCE_TIME)` 로 읽고 `subtypeKindOfFeatures(isDividedType(typeKey), reading.personality.features)`(`subtype-reading.ts` 80행)로 갈래별 수를 센다. (다) `undivided` 결과마다 `selectReactionItemsFor(reading.personality)` 항목 중 `isTypeSentenceItemKey(itemKey, "personality")` 이고 `(typeKey, "personality", slot)` 이 `typePageFixTargets(로캘)` 에 든 수(확인 7). (라) 같은 결과의 ko 읽기와 en 읽기에서 `reactionItemKeysOf` 키 목록이 같은 결과 수. (마) `buildResultReading(input, "zz" as never, …)` 가 던지는지. (바) 기준 파일 `typePages` 한국어 본문 32개에서 `typePageSentences` 목록 64개가 `[headline, copy, ...points]` 순서로 나오는지.
- 0-4. 멈춤 판정: (2) 위치 수가 두 로캘 모두 0, (3) 위 (다)가 1 이상이면 임시 시험 파일을 지우고 6절 확인 줄만 적어 batch 1 을 커밋한 뒤 `BLOCK_REASON=spec_gap` 으로 멈춘다. 이 경우 `type-page-fix-targets.json` 과 record 시험 수정은 커밋하지 않는다. 위치 수가 ko 420·en 420 과 크게 다르면(앞 증분 기록) 사유에 적는다.
- 0-5. 안 걸리면 `JSON.stringify({ ko, en }, null, 2)` 에 줄바꿈 하나를 붙여 `impl/type-page-fix-targets.json` 에 쓴다(항목은 `{ typeKey, section, index }`, 앞 증분 파일과 같은 꼴). `type-page-fix-targets-record.test.ts` 의 `RECORD_PATH` 를 이 파일로 바꾼다. 6절에 `- 확인 1:`~`- 확인 8:` 여덟 줄을 적는다. 임시 시험 파일을 지우고 커밋한다.

**batch 2 지시**
- `SubtypeRegressionBase` 에 필수 칸 `sourceCommit: string` 과 `typePageMeta`(ADR 6절 꼴)를 더한다. 항목 꼴 `{ path, title, description }` 은 `TypePageMetaEntry` 로 export 한다.
- `RegressionRenderer` 에 선택 메서드 `typePageMeta?(typeKey, locale): Promise<TypePageMetaEntry>` 를 더한다. `buildSubtypeRegression` 은 메서드가 있으면 ko·en × `TYPE_KEYS` 를 채우고 없으면 `{ ko: {}, en: {} }` 를 담는다. `sourceCommit` 은 `baseCommit` 인자와 같다.
- `diffTypePageMeta(before, after)` 는 ko·en × `TYPE_KEYS` 순으로 다른 칸의 경로 `typePageMeta.<로캘>.<유형>.<칸>` 을 낸다. 한쪽에만 있는 유형은 `typePageMeta.<로캘>.<유형>` 이다. 같으면 빈 목록이다. `diffOutsideSubtype` 는 새 칸을 견주지 않는다.
- `OWN_EPIC_DIR` 를 `epic-20261116-i3` 로 바꾸고 주석(112행)을 맞춘다.
- 시험: (가) `path`·`title`·`description` 한 칸씩 바꾼 사본이 빈 목록이 아니다(거짓 통과). (나) 같은 사본은 빈 목록. (다) 한쪽에만 있는 유형 칸이 경로로 나온다. (라) 해시 범위는 i3 를 빼고 i2 를 담는다. (마) 메서드를 준·안 준 렌더러의 `typePageMeta` 꼴. `emptyBase` 에는 `sourceCommit: baseCommit`·`typePageMeta: { ko: {}, en: {} }` 를 더한다.

**batch 3 지시**
- `subtype-type-page-meta.ts` 는 `withTypePageMeta(renderer): Promise<RegressionRenderer>` 를 낸다. `renderer` 에 메서드 `typePageMeta` 를 얹은 새 객체다. 그 메서드는 `generateMetadata({ params: Promise.resolve({ locale, slug: toSlug(이름) }) })` 를 불러 `typePageMetaEntry(metadata, path)` 로 값을 만든다. 이름은 `typeNames(locale)[typeKey].name`, `path` 는 `localePath(locale, "/type/" + slug)` 다. 모듈은 함수 안에서 동적 import 한다(hook 이 걸린 뒤에 읽혀야 한다. `subtype-plain-renderer.ts` 108~114행 방식).
- `typePageMetaEntry(metadata, path)` 는 `title`·`description` 이 비어 있지 않은 문자열이 아니면 던진다.
- `dump-subtype-regression.ts` 는 `buildBase`·`checkPaths` 에서 `plainNodeRenderer(...)` 결과를 `withTypePageMeta` 로 감싸고 `checkPaths` 에 `diffTypePageMeta` 를 더한다. 머리 주석과 `USAGE` 를 맞춘다. Node 판 가드와 `isGuardExempt` 는 그대로다.
- 시험: `typePageMetaEntry` 가 정상 값을 담고 빈 제목·빈 설명·문자열 아닌 제목에서 던진다.

**batch 4 지시**
- `acceptance-diff.md` 에는 frontmatter 없이 제목 한 줄과 설명 한 줄, 표 머리 `| 시험 파일 | 시험 이름 | B 와 달라진 기대값 | 갈래(i3-001·i3-002·pre-red) | 증거(pre-red 만) |` 와 구분선만 둔다. 행은 두지 않는다.
- `acceptance-diff.ts` 는 `parseAcceptanceDiffRows(markdown)`(표 머리를 못 찾으면 던짐)와 `invalidAcceptanceDiffRows(rows)`(갈래가 셋 밖이거나 `pre-red` 행에 증거가 비어 있는 행)를 낸다.
- 시험 이름은 `acceptance diff list rows are valid` 다. 실제 파일을 읽어 표 머리가 있고 잘못된 행이 0 임을 단언한다(행이 없어도 머리 단언은 선다). 행 규칙은 손 자료로 따로 시험한다: 셋 밖 갈래, `pre-red` 증거 없음, `pre-red` 증거 있음, `i3-001` 증거 없음(허용).

**batch 5 절차**(워커 머신에서 `node --version` 이 `v22.23.4`)
1. `B=$(git merge-base HEAD epic/epic-20261116-i3)` 를 구한다. batch 1~4 가 든 작업 사본에서 `node apps/web/scripts/dump-subtype-regression.ts --base-commit "$B" --out apps/web/test-support/__fixtures__/subtype-regression-base.json` 을 돌린다.
2. 같은 명령을 `--out <임시 디렉터리>/base.json` 으로 한 번 더 돌려 `git diff --no-index --stat` 로 두 파일이 같은지 본다.
3. `subtype-fixtures.test.ts` 를 고친다. `BASE_COMMIT` 을 `$B` 값으로 바꾸고 단언을 더한다: `sourceCommit` 이 `$B` 와 같다. `nodeVersion` 이 `PINNED_NODE_VERSION`. `acceptanceTestSha256` 에 `epic-20261116-i2` 경로가 있고 `i3` 경로는 없다. 시험 이름 `type page meta in baseline`: ko·en 모두 유형 키 32개이고 `path`·`title`·`description` 이 비어 있지 않다.
4. 뽑은 `platform`·`arch`·Node 판을 6절에 적는다.
5. 운영 파일 한 줄(`apps/web/lib/typeSlug.ts` 주석)을 바꾼 채 같은 명령을 `--out` 임시 경로로 돌려 종료 1 과 그 파일 이름을 본 뒤 되돌린다. 다른 Node 판은 `dump-subtype-regression.test.ts` 의 기존 Node 판 시험이 맡는다. `--check-all` 이 종료 0 인지도 본다.

**batch 6·7 지시**
- batch 6: `AnalyticsEventParamMap` 에 `calc_start: Record<never, never>` 를, `ANALYTICS_EVENT_PARAMS` 에 `calc_start: []` 를 더한다. 보내는 코드는 두지 않는다. 시험 `calc_start params are empty`: `sanitizeEventParams("calc_start", {})` 가 `{}` 이고(`null` 이 아니다) 어떤 매개변수를 넣어도(`as never`) 결과에 담기지 않는다. `ANALYTICS_EVENT_PARAMS.calc_start` 가 빈 목록이다.
- batch 7: `reaction-keys.ts` 는 첫 줄 `import "server-only"` 이고 `REACTION_KEY_LOCALE = "ko" as const`, `reactionKeysOfResult(source, resultId)`(스텁 `Promise.resolve(null)`), `reactionItemsForLocale(canonical, localized)`(스텁 `selectReactionItemsFor(localized.personality)`)를 낸다. `ux-key.ts` 는 `TYPE_PAGE_UX_ELEMENTS`(task 목록 21개 순서 그대로, `as const`)·`TypePageUxElement`·`typePageUxKey`(스텁 `""`)를 더한다. `adr-0049-exports.test.ts` 는 `adr-0045-exports.test.ts` 와 같은 표 꼴(파일 → 이름·상태)로 ADR-0049 6절 심볼의 export 줄을 본다. 상태는 `실제`·`스텁`·`타입`·`기존`(B 에 이미 있는 심볼, 시그니처 대조)이다. `TYPE_PAGE_UX_ELEMENTS` 가 21개이고 중복이 없으며 앞 19개가 `TYPE_INTRO_UX_KEYS` 의 요소 순서와 같음도 단언한다. 소스 글만 읽고 `server-only` 를 가져오지 않는다.
- batch 7 뒤: 게이트 한 줄과 V3·V4 integration 확인을 한다. PR 본문에 심볼마다 상태(실제·스텁·B 에 이미 있음)를 한 줄씩 적는다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 7 | unit | 게이트 한 줄의 test 단계(`corepack pnpm test --exclude '**/acceptance/**'`)가 green 이다 | V1: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 CI 필수 체크에서 빼는 명령이다(lite, `plan-infra-07`). `git diff --stat epic/epic-20261116-i3 -- test/acceptance integration_test/acceptance .github` 출력이 비어 있다. |
| V1 | 7 | static | 같은 래퍼의 install·typecheck·lint·build 단계가 green 이다. `git diff --stat epic/epic-20261116-i3 -- test/acceptance integration_test/acceptance .github` 출력이 비어 있다 | V1 문구는 위 행과 같다 |
| V2 | 2 | unit | `subtype-regression.test.ts`: `diffTypePageMeta` 가 `path`·`title`·`description` 한 칸씩 바꾼 사본에서 빈 목록이 아니다. 같은 사본은 빈 목록. 해시 범위가 i3 만 뺀다 | V2: `corepack pnpm test apps/web/test-support/__tests__ apps/web/lib/analytics apps/web/server/result-view apps/web/server/type-pages` 가 통과하고 건너뜀이 0 이며 2절 「비인수 단위 시험」 이 모두 돈다. ADR-0049 6절 심볼이 모두 export 된다(`adr-0049-exports.test.ts`). PR 본문에 심볼마다 상태(실제·스텁·B 에 이미 있음)를 한 줄씩 적는다. |
| V2 | 3 | unit | `subtype-type-page-meta.test.ts`: `typePageMetaEntry` 가 빈 제목·빈 설명·문자열 아닌 제목에서 던진다 | V2 문구는 위 행과 같다 |
| V2 | 4 | unit | `acceptance-diff-list.test.ts` 의 `acceptance diff list rows are valid`: 행이 없어도 표 머리 단언이 서고 갈래·증거 규칙이 손 자료에서 선다 | V2 문구는 위 행과 같다 |
| V2 | 5 | unit | `subtype-fixtures.test.ts` 의 `type page meta in baseline`: ko·en × 32 유형의 `path`·`title`·`description` 이 비어 있지 않다 | V2 문구는 위 행과 같다 |
| V2 | 6 | unit | `events-calc-start.test.ts` 의 `calc_start params are empty`: `sanitizeEventParams("calc_start", {})` 가 `{}` | V2 문구는 위 행과 같다 |
| V2 | 7 | unit | `adr-0049-exports.test.ts`: 6절 심볼마다 export 줄이 있다. `TYPE_PAGE_UX_ELEMENTS` 21개 | V2 문구는 위 행과 같다 |
| V3 | 2 | unit | `subtype-regression.test.ts`: 인수 시험 해시 범위가 `epic-20261116-i3` 경로만 빼고 `epic-20261116-i2` 경로를 담는다. 해시가 실제 파일 바이트와 같다 | V3: 기준 파일을 B 에서 고정 Node 판으로 뽑았다. `node --version` 이 `v22.23.4` 인 환경에서 `node apps/web/scripts/dump-subtype-regression.ts` 를 두 번 돌려(두 번째는 임시 디렉터리) 출력이 같다. 파일의 `sourceCommit` 이 B 의 40자 sha(`git merge-base HEAD epic/epic-20261116-i3` 로 확인)이고 `nodeVersion` 이 `22.23.4`, `platform`·`arch` 가 비어 있지 않으며 `typePageMeta`(ko·en × 32 유형, `path`·`title`·`description` 비어 있지 않음)·`acceptanceTestSha256`(이 에픽 디렉터리 밖 인수 시험 파일 전부)가 있다. Node 판이 다른 환경에서 같은 명령이 아무것도 쓰지 않고 종료 1 이다. 운영 파일 한 줄을 바꾼 작업 사본에서 같은 명령이 종료 1 로 멈춘다(확인 뒤 되돌린다). |
| V3 | 5 | integration | 실제 CLI 를 두 번 돌려 차이 0. 파일에서 `sourceCommit`·`nodeVersion`·`platform`·`arch`·`typePageMeta`·`acceptanceTestSha256` 을 확인한다. 운영 파일 한 줄을 바꾼 사본에서 종료 1 과 그 파일 이름. 다른 Node 판은 `dump-subtype-regression.test.ts` 의 기존 Node 판 시험(unit)으로 갈음하고 6절에 적는다 | V3 문구는 위 행과 같다 |
| V3 | 7 | integration | batch 7 이 운영 파일을 바꾼 뒤 같은 명령을 `--out` 임시 경로로 돌려 종료 1 이고 바뀐 운영 파일 이름을 낸다 | V3 문구는 위 행과 같다 |
| V4 | 7 | integration | `node apps/web/scripts/dump-subtype-regression.ts --check-all` 이 종료 0 이다. `diffTypePageMeta` 를 포함해 차이 0 | V4: 스텁을 더한 뒤에도 바뀐 것이 없다. `node apps/web/scripts/dump-subtype-regression.ts --check-all` 이 종료 0 이다(차이 0개). `corepack pnpm test apps/web/server/results` 가 `selection-base.json` 을 고치지 않고 통과한다. `git diff --stat epic/epic-20261116-i3 -- packages apps/web/components apps/web/app` 출력이 비어 있다. |
| V4 | 7 | unit | `corepack pnpm test apps/web/server/results` 가 통과하고 `git status` 에서 `selection-base.json` 이 바뀌지 않는다 | V4 문구는 위 행과 같다 |
| V4 | 7 | static | `git diff --stat epic/epic-20261116-i3 -- packages apps/web/components apps/web/app` 출력이 비어 있다 | V4 문구는 위 행과 같다 |
| V5 | 1 | static | `grep -c '^- 확인 [1-8]:' .planning/epics/epic-20261116-i3/impl/TASK-0a.md` 가 8 이다. `type-page-fix-targets.json` 의 `ko`·`en` 이 배열이다. 멈춤 조건 (1)~(4)와 Node 판 조건에 걸렸는지를 6절에 적었다 | V5: 확인 기록(`impl/TASK-0a.md`·PR 본문)에 `context/TASK-0a.md` 4절 확인 항목 1~8 의 답이 한 줄씩 있다. 아래 가운데 하나라도 맞으면 batch 1 커밋과 확인 기록만 남기고 그 뒤 batch 를 시작하지 않은 채 `BLOCK_REASON=spec_gap` 으로 멈추며 사유에 그 항목과 셈 값을 적는다: (1) 유형 페이지 문장이 공용 목록과 다른 자료이거나 순번이 맞지 않음, (2) `typePageFixTargets` 가 두 로캘 모두 0 개(ADR-0049 2.1 「위치 수 0」, TC-001 에 `baseline: green` 을 달 CR 이 필요), (3) 확인 항목 7 의 나눌 수 없는 대유형 결과 가운데 반응 항목이 고칠 문장인 수가 1 이상(ADR-0049 N절 상류 확인 요청 「나눌 수 없는 대유형 반응 항목의 글」), (4) 기본 가지(B)의 기존 인수 시험에 이 증분이 만들지 않은 red 가 있음(목록. 앞 증분 `impl/TASK-0a.md` 의 「알려진 기준 red 여섯」은 B 에서 같은 사유로 red 이면 뺀다). 워커 머신 Node 가 22.23.4 가 아니라 기준을 못 뽑으면 `BLOCK_REASON=needs_human` 으로 멈추고 사유에 지금 Node 판을 적는다. |
| V5 | 1 | unit | `type-page-fix-targets-record.test.ts`: 기록의 `ko`·`en` 이 `typePageFixTargets('ko')`·`('en')` 과 같은 순서·같은 값이다 | V5 문구는 위 행과 같다 |

## 5. 리스크·트레이드오프

- 리스크 1(순서): 기준을 뽑기 전에 운영 파일을 고치면 가드가 종료 1 이라 기준을 못 뽑는다. 대응: batch 6 이후만 `apps`·`packages` 의 기존 운영 파일을 건드린다. batch 5 에서 기준을 못 뽑으면 batch 6 을 시작하지 않는다.
- 리스크 2(가드): 메타 렌더러를 기존 `subtype-plain-renderer.ts` 에 더하면 허용 경로 밖이라 가드가 막는다. 대응: 새 파일에 두고 덤프 스크립트가 감싼다. 허용 목록은 넓히지 않는다. 렌더 코드가 두 파일에 나뉘는 것이 단점이다.
- 리스크 3(앞 증분 인수 시험): 새 기준은 B 의 반응 규칙(앞 증분 TASK-1 이 바꾼 `reactionItems`)·i2 해시·새 칸을 담는다. 앞 증분 인수 시험 일부가 red 가 될 수 있다. 대응: 새 기준 뒤 인수 시험을 다시 돌려 `i3-002`(이 증분이 기준 파일을 다시 뽑아 만든 red) 목록을 6절에 적는다. 고치는 것은 TASK-0d 다.
- 리스크 4(공유 그림 해시): `platform`·`arch`·Node 판이 같을 때만 같다(계획 답 8). 대응: 뽑은 환경을 6절에 적는다. 이 task 는 해시를 안 바꾼다.
- 리스크 5(`path` 정의): 라우트 메타 함수가 주소를 안 내서 `localePath` 로 정했다. 같은 규칙으로 뽑은 두 판끼리만 견주고 주소 규칙이 바뀌면 `diffTypePageMeta` 가 잡는다.
- 리스크 6(세션 시간): 확인 6 이 약 10분이다. 대응: batch 1~5 가 우선이다. 모자라면 끝난 batch 까지 커밋하고 `needs_human` 으로 보고한다.
- 공용 심볼 fan-in(graphify skip: graph.json 없음. Grep 으로 셌다). `ANALYTICS_EVENT_PARAMS` 를 읽는 파일은 운영 코드 `events.ts` 1곳, 단위 시험 5곳, 인수 시험 17곳이다. 모두 일부 이벤트 키만 견주고 전체 목록을 세지 않아 `calc_start` 를 더해도 깨지지 않는다. `ux-key.ts` 는 값을 더하기만 한다. `subtype-regression.ts` 의 사용처는 덤프 스크립트·단위 시험 넷·`adr-0039-exports.test.ts`·인수 시험(`epic-20261116*` 두 경로)이다. 새 인자는 선택이라 호환되고 새 필수 칸은 `emptyBase`(batch 2 에서 고침)만 영향이 있다.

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
| 1 | V5 충족 · static `grep -c '^- 확인 [1-8]:' .planning/epics/epic-20261116-i3/impl/TASK-0a.md` 8 줄, `type-page-fix-targets.json` 의 ko·en 이 배열이고 각 420개, 멈춤 조건 (1)(2)(3) 해당 없음·(4) 는 알려진 여섯 밖 red 8건이라 아래 확인 6 에 적고 메인 판단으로 넘김<br>V5 충족 · unit `apps/web/test-support/__tests__/type-page-fix-targets-record.test.ts` (`--only` 래퍼 `GATE_PARTIAL_RESULT=green`) | skip: graph.json 없음. export 심볼 변경 없음(기록 파일과 시험의 읽는 경로만 바꿈) | 기록 첫 항목 `index` 를 0 에서 99 로 바꾸고 같은 시험을 돌리니 `GATE_PARTIAL_RESULT=red`(ko 케이스 실패)였다. 되돌린 뒤 green | 테스트: `apps/web/test-support/__tests__/type-page-fix-targets-record.test.ts` ← V5 — 새 케이스 없음. 기존 케이스 2개(ko·en)가 읽는 기록 경로만 i3 파일로 바꿨다<br>테스트 이름: 제목 1개(`%s 기록은 비어 있지 않고 typePageFixTargets 와 같은 순서·같은 값이다`) 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개(로캘 ko·en), 모두 V5 대응, 케이스는 늘리지 않음<br>주석 문체: 직역·의인화·자리 0건(이 batch 가 주석·시험 이름을 새로 쓰지 않았다) |
| 2 | V2·V3 일부 충족 · unit `apps/web/test-support/__tests__/subtype-regression.test.ts`·`apps/web/scripts/ops/__tests__/dump-subtype-regression.test.ts` (`--only` 래퍼 `GATE_PARTIAL_RESULT=green`)<br>전체 게이트는 미통과: `corepack pnpm test --exclude '**/acceptance/**'` 단계가 두 번 모두 40분 한도 안에 끝나지 않아 typecheck 단계까지 가지 못했다. 그래서 `emptyBase` 새 칸이 typecheck 를 통과하는지는 아직 확인하지 못했다 | skip: graph.json 없음. export 심볼 변경: `SubtypeRegressionBase` 에 필수 칸 둘, `RegressionRenderer` 에 선택 메서드 하나 추가(Grep 으로 센 사용처는 5절 공용 심볼 fan-in 과 같다) | `META_FIELDS` 에서 `description` 을 빼고 `OWN_EPIC_DIR` 을 i2 로 되돌린 채 같은 시험을 돌리니 `GATE_PARTIAL_RESULT=red`(3건 실패)였다. 되돌린 뒤 green | 테스트: `apps/web/test-support/__tests__/subtype-regression.test.ts` ← V2·V3 — 케이스 8개(새로 쓴 것 6개와 바꾼 2개) / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 5·화면 동작 0<br>테스트 이름: 제목 8개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 충족 · unit `apps/web/scripts/ops/__tests__/subtype-type-page-meta.test.ts`·`dump-subtype-regression.test.ts` (`--only` 래퍼 `GATE_PARTIAL_RESULT=green`) | skip: graph.json 없음. 새 export `withTypePageMeta`·`typePageMetaEntry` 는 덤프 스크립트만 쓴다 | `typePageMetaEntry` 의 빈 제목 검사를 빼고 같은 시험을 돌리니 `GATE_PARTIAL_RESULT=red`(빈 제목 케이스 실패)였다. 되돌린 뒤 green | 테스트: `apps/web/scripts/ops/__tests__/subtype-type-page-meta.test.ts` ← V2 — 케이스 5개(정상·빈 제목·빈 설명·문자열 아닌 제목·설명 없음)<br>케이스 판단: 던지는 경우 넷과 정상 하나, 모두 V2 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V2 충족 · unit `apps/web/test-support/__tests__/acceptance-diff-list.test.ts` (`--only` 래퍼 `GATE_PARTIAL_RESULT=green`) | skip: graph.json 없음. 새 파일만 둔다 | `invalidAcceptanceDiffRows` 의 pre-red 증거 규칙을 `false` 로 바꾸고 같은 시험을 돌리니 `GATE_PARTIAL_RESULT=red`(증거 없는 pre-red 케이스 실패)였다. 되돌린 뒤 green | 테스트: `apps/web/test-support/__tests__/acceptance-diff-list.test.ts` ← V2 — 케이스 8개(실제 파일 `acceptance diff list rows are valid` 포함)<br>케이스 판단: 갈래 셋 밖·pre-red 증거 없음·있음·i3-001 증거 없음을 손 자료로 본다<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V2·V3 충족 · unit `apps/web/test-support/__tests__/subtype-fixtures.test.ts` (`--only` 래퍼 `GATE_PARTIAL_RESULT=green`), integration 덤프 CLI 두 번 실행 결과 동일·가드 종료 1·`--check-all` 종료 0 (아래 진행 상태) | skip: graph.json 없음. export 심볼 변경 없음(기준 파일과 시험만 바꿈) | 새 단언 「앞 증분(i2) 인수 시험 경로를 담는다」 를 i3 로 바꿔 같은 시험을 돌리니 `GATE_PARTIAL_RESULT=red`(1건 실패)였다. 되돌린 뒤 green | 테스트: `apps/web/test-support/__tests__/subtype-fixtures.test.ts` ← V2·V3 — 새 케이스 2개(`인수 시험 해시 칸이 앞 증분(i2) 인수 시험 경로를 담는다`·`type page meta in baseline`)와 바꾼 단언 3개(`BASE_COMMIT`·`sourceCommit`·i3 경로 제외)<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V2·V3 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V2 충족 · unit `apps/web/lib/analytics/__tests__/events-calc-start.test.ts`와 기존 `events.test.ts`·`events-ad-open-global.test.ts`·`events-epic-20261104.test.ts`·`events-omikuji-i2.test.ts`·`age-signal.test.ts` (`--only` 래퍼 `GATE_PARTIAL_RESULT=green`). 작은 변경 예외(파일 둘)라 이 세션이 직접 구현했다 | skip: graph.json 없음. `ANALYTICS_EVENT_PARAMS` fan-in 은 5절과 같고 전체 목록을 세는 시험이 없어 영향 없음을 기존 시험 green 으로 확인했다 | `ANALYTICS_EVENT_PARAMS.calc_start` 를 `["layout"]` 으로 바꾸고 같은 시험을 돌리니 `GATE_PARTIAL_RESULT=red`(3건 실패)였다. 되돌린 뒤 green | 테스트: `apps/web/lib/analytics/__tests__/events-calc-start.test.ts` ← V2 — 케이스 3개(빈 허용 목록·빈 입력은 빈 객체·여분 매개변수는 버림) / 경계값 1·null 빈값 2<br>테스트 이름: `calc_start params are empty` 접두를 세 케이스에 달았다<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V2 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V1·V2·V3·V4 충족 · unit `apps/web/test-support/__tests__/adr-0049-exports.test.ts` (`--only` 래퍼 `GATE_PARTIAL_RESULT=green`)와 지정 묶음 `corepack pnpm test apps/web/server/results apps/web/test-support/__tests__ apps/web/lib/analytics apps/web/server/result-view apps/web/server/type-pages` 64파일 821건 통과·건너뜀 0<br>전체 게이트 `GATE_VERIFY_RESULT=green`(install·test·typecheck·lint·build)<br>integration: 운영 파일을 바꾼 뒤 덤프 CLI 가 종료 1 과 `apps/web/lib/analytics/events.ts`·`apps/web/server/type-pages/ux-key.ts` 를 냈고 `--check-all` 은 「기준과 다른 경로가 없다.」 로 종료 0<br>static: `git diff --stat origin/epic/epic-20261116-i3 -- packages apps/web/components apps/web/app test/acceptance integration_test/acceptance .github` 출력이 비어 있다. 작은 변경 예외(파일 셋)라 이 세션이 직접 구현했다 | skip: graph.json 없음. 새 export 는 `reaction-keys.ts` 셋·`ux-key.ts` 셋이고 운영 호출처가 없다(스텁) | `TYPE_PAGE_UX_ELEMENTS` 에서 `wealth_section` 을 빼고 같은 시험을 돌리니 `GATE_PARTIAL_RESULT=red`(2건 실패)였다. 되돌린 뒤 green | 테스트: `apps/web/test-support/__tests__/adr-0049-exports.test.ts` ← V2 — 케이스 9개(표 파일 5개 + 겹침 없음·표 상태 칸·21개·앞 19개 순서) / 경계값 1·판정 순서 1·null 빈값 1<br>케이스 판단: 심볼 표는 export 줄을 본다. 요소 목록은 21개·중복 없음·앞 19개가 `TYPE_INTRO_UX_KEYS` 순서와 같음을 본다<br>주석 문체: 직역·의인화·자리 0건 |

- 진행 상태(batch 5 완료, 2026-11-22 재개 세션): 부하 약 11 에서 `node apps/web/scripts/dump-subtype-regression.ts --base-commit 9b92f77671d0083e414ef3817edd89b7f912c988 --out apps/web/test-support/__fixtures__/subtype-regression-base.json` 이 글꼴 내려받기 실패 없이 끝났다(개인 61·궁합 4짝·유형 페이지 32). 같은 명령을 `--out apps/web/.data/i3-base2.json`(gitignore 경로)으로 한 번 더 돌려 `git diff --no-index --stat` 출력이 비었다(두 파일 동일). 뽑은 환경: `sourceCommit` = `baseCommit` = `9b92f77671d0083e414ef3817edd89b7f912c988`(`git merge-base HEAD origin/epic/epic-20261116-i3` 와 같다), `nodeVersion` 22.23.4, `platform` darwin, `arch` arm64. `apps/web/lib/typeSlug.ts` 주석 한 줄을 바꾼 채 같은 명령을 돌리니 종료 1 과 `apps/web/lib/typeSlug.ts` 파일 이름을 냈고 되돌린 뒤 `git status` 에 그 파일이 없다. `--check-all` 은 「기준과 다른 경로가 없다.」 로 종료 0 이다. 다른 Node 판은 `dump-subtype-regression.test.ts` 의 기존 Node 판 시험이 맡는다. 아래 문단은 앞 워커가 batch 5 를 못 끝냈을 때의 기록이다.
- (앞 워커 기록) batch 2~4 를 커밋했다(30f6b933·866f006e·b39b3658). batch 5 의 기준 파일 다시 뽑기는 끝내지 못했다. `node apps/web/scripts/dump-subtype-regression.ts --base-commit 9b92f77671d0083e414ef3817edd89b7f912c988 --out apps/web/test-support/__fixtures__/subtype-regression-base.json` 이 40분 한도 안에 끝나지 않고 종료됐다. 출력에 공유 그림이 쓰는 구글 글꼴을 내려받지 못한 오류(`Failed to load dynamic font ... fetch failed`, `ECONNRESET`)가 있다. 기준 파일은 쓰이지 않았다(작업트리 깨끗). 네트워크가 없는 환경에서 뽑은 공유 그림 해시는 글꼴 대체본이 섞여 기준으로 믿을 수 없다. 전체 게이트(`gate_verify.sh` 인자 없음)는 앞 워커가 test 단계에서 40분 안에 끝내지 못했고 이 세션은 돌리지 못했다. batch 2 의 typecheck 는 전체 게이트에서만 확인된다. 이어 갈 때: 네트워크가 되는 환경에서 batch 5 절차를 돌리고 batch 6·7 을 한다. batch 5 가 끝나기 전에 운영 파일을 고치면 가드가 종료 1 이 된다.

- 확인 1: B 에 `typePageSentences`(`packages/narrate/src/subtypes/type-page-fixes.ts` 82행)·`TYPE_PAGE_FIXES`(33행)·`typePageFixTargets`(51행)·`typePageOverlaps`(119행)가 있고 `applyTypePageSentences` 는 없다(비공개 `applyFixes` 70행뿐). 임시 시험으로 센 위치 수는 ko 420·en 420, 정규화 뒤 같은 문장이 둘 이상인 겹침 묶음은 로캘마다 28, `typePageOverlaps` 쌍은 로캘마다 `page` 3360·`subtype` 0 이다. 기준 파일 `typePages` 한국어 본문 32개 모두에서 `typePageSentences` 목록(유형마다 성격 7·재물 7, 합 448문장, 64개 목록)이 `[headline, copy, ...points]` 순서로 성격 뒤 재물 순서로 나왔다(32/32). 개인 결과 쪽은 `typeSentenceIndexOf`(`apps/web/server/result-view/subtypes.ts` 90행)가 대유형 판정 문장의 slot 을 그대로 낸다. 멈춤 조건 (1)·(2) 해당 없음. 1절 계획 답 1 과 같다.
- 확인 2: `selectReactionItemsFor` 는 스텁이 아니고 앞 증분 규칙이 들어 있다(`apps/web/server/result-view/reaction-items.ts` 45~63행). 반응 API 는 `handle-reaction.ts` 84행에서 고정 `'ko'` 로 읽어 86행 `reactionItemKeysOf(reading)`(`timing-item.ts` 17~22행)로 항목을 확인한다. 요청 언어·환경 값은 키 판정에 들어가지 않는다. 화면 호출처는 `assemble.ts` 176행(`isCreator` 일 때)이고 `timing-item.ts` 19행이 API 쪽 호출처다. 시험 도움 호출처는 `fixed-judgment-screen.ts` 89행·`subtype-screen.ts` 102행·`subtype-regression.ts` 409행이고 `pickReactionItems` 는 `apps/web/scripts/ops/subtype-reach.ts` 66행만 쓴다. 604명 표본 전부에서 ko 읽기와 en 읽기의 `reactionItemKeysOf` 키 목록이 같았다(604/604, 다른 결과 0). 1절 계획 답 2 와 같다.
- 확인 3: 출생 정보 입력 화면은 `apps/web/app/[locale]/birth/page.tsx`(31행 `BirthPage`, `"use client"` 없는 async 서버 컴포넌트)가 `apps/web/components/BirthForm.tsx`(1행 `"use client"`)를 그린다. `getConsent`(`apps/web/lib/analytics/consent-client.ts` 21행)를 쓸 수 있는 클라이언트 자리는 `BirthForm` 안이거나 `TrackOnMount`(`apps/web/components/analytics/TrackOnMount.tsx`)와 같은 모양의 새 클라이언트 컴포넌트다. 서버 페이지에서는 못 쓴다. 1절 계획 답 3 과 같다.
- 확인 4: 메타 생성 함수는 `apps/web/app/[locale]/type/[slug]/page.tsx` 77행 `generateMetadata` 하나이고 영어 `/en/type/<slug>` 도 같은 함수다. 영어 판에 없는 요소는 `isKo`(125행)가 참일 때만 그리는 것들이다: `page_title`(163행)·`type_page_view`(183행)·`cta_top`·`cta_bottom`·`systems_*`·`example_*`·`faq_*`·`cta_systems`·`hub_link`. `personality_section`·`wealth_section` 은 B 의 `apps/web` 어디에도 없다(`personality_section|wealth_section` Grep 0건). 1절 계획 답 4 와 같다.
- 확인 5: 고정 Node 판 파일은 루트 `.nvmrc`(`22.23.4`)이고 `.github/workflows/ci.yml` 41행·76행의 두 `actions/setup-node` 가 `node-version-file: .nvmrc` 를 가리킨다. 이 머신 `node --version` 은 `v22.23.4` 다. 1절 계획 답 5 와 같다.
- 확인 6: B 에서 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=json --outputFile=/tmp/i3-acceptance-b.json` 을 아무것도 고치지 않은 상태로 돌렸다. 시험 1863건 중 통과 1849·red 14건(red 파일 14개, 건너뜀 0). 알려진 여섯은 모두 같은 파일에서 red 이고 앞 에픽 시험 둘(`TC-epic-20261116-006`·`TC-epic-20261116-002`)은 통과다. 알려진 여섯 red: `integration_test/acceptance/result-expectation-gap/page-chunks.test.ts`(TC-result-expectation-gap-035, 사지 않음 ko 창작자 접힘 밖 덩어리 6개>5)·`integration_test/acceptance/epic-20261104/prior-acceptance.test.ts`(TC-epic-20261104-034)·`integration_test/acceptance/epic-20261115-i2/legacy-result-screen.test.ts`(TC-epic-20261115-i2-004, 대상 판정 0개)·`test/acceptance/epic-20261115-i2/personality-judgments.test.ts`(TC-epic-20261115-i2-002)·`test/acceptance/epic-20261115-i2/wealth-business-judgments.test.ts`(TC-epic-20261115-i2-003)·`test/acceptance/epic-20261115-i2/trait-feedback.test.tsx`(TC-epic-20261115-i2-007). 알려진 여섯 밖 red 8건(task V5 (4) 문구대로면 멈춤 후보, 위임 지시에 따라 계속 진행하고 메인이 멈출지 정한다): (a) `integration_test/acceptance/epic-20261116-i2/changed-expectations.test.ts` TC-epic-20261116-i2-008(바뀐 경로 집합이 목록 파일 path 집합과 다름, 목록 밖에서 바뀐 경로 39개) (b) `integration_test/acceptance/epic-20261116-i2/type-page-overlap.test.ts` TC-epic-20261116-i2-005(`typePageUxKey` 가 `server/type-pages/ux-key.ts` 에 없음 등, 묶음별 어긋남 uxKey 1·pageElements 128·overlapPairs 56·overlapsFn 6720·oneKept 56) (c)~(h) `test/acceptance/epic-20261119/` 의 `tc-001-calm-source.test.ts`·`tc-002-keys-render.test.tsx`·`tc-014-share-events.test.tsx`·`tc-015-saju-cta.test.tsx`·`tc-016-event-privacy.test.tsx`·`tc-017-hyung-result.test.tsx`(TC-epic-20261119-001·002·014·015·016·017, 뽑기 화면 Key·`data-calm` 표시·본편 길 링크가 B 에 없음). (a)(b) 는 앞 증분 시험이고 (b) 는 이 task 의 스텁(`typePageUxKey`)이 생기면 일부가 바뀔 수 있다. 프로젝트 메모리의 「open-to-unlock brief 대조 시험 2건 red」 는 이번 실행에서 red 가 아니다(open-to-unlock 시험 전부 통과).
- 확인 7: 604명 표본 갈래별 결과 수는 `subtype-trait` 290·`axis-only` 311·`undivided` 3(합 604, 앞 증분 값과 같다). `undivided` 결과 3명의 반응 항목 가운데 `isTypeSentenceItemKey(itemKey, "personality")` 인 것이 0개이고 `typePageFixTargets` 위치인 것도 0(ko·en 모두)이다. 그래서 ADR-0049 N절 상류 확인 요청 「나눌 수 없는 대유형 반응 항목의 글」 은 열리지 않고 멈춤 조건 (3) 해당 없음이다. 1절 계획 답 7 의 앞 증분 값과 같다.
- 확인 8: 쓰되 가르는 데 안 쓴다. `test/acceptance/epic-20261116-i2/node-pin-and-share-hash.test.ts` 85행이 `platform`·`arch` 를 메시지 `detail` 에 넣고 88·89행이 비어 있지 않음만 단언한다. 해시 견줌은 둘이 달라도 그대로 돈다. 1절 계획 답 8 과 같다.
- 시험 작성 task 용 답: `birthPageElement(locale: AppLocale, searchParams?: Record<string, string>): Promise<JSX.Element>`(`apps/web/components/start-intent/birth-flow.ts` 32~37행)다. 동의를 고르는 함수는 `setConsent("granted" | "denied")`(`consent-client.ts` 31행)이고 읽기는 `getConsent()` 다. 대역 `installGtagProbe({ consent: "granted" })`(`apps/web/lib/analytics/__tests__/gtag-probe.ts` 43행)는 `window.gtag` 호출을 모두 기록하지만 앱이 `page_view` 를 보내는 곳이 없어(`send_page_view: false` 설정만 있다, `AnalyticsLoader.tsx` 48행) `page_view` 는 기록되지 않는다. `buildResultReading(input, "zz" as never, REGRESSION_REFERENCE_TIME)` 는 던지지 않고 한국어로 물러난다(`locale: "zz"`, 유형 이름 `새벽의 제비`, 실측).
- 인수 시험 재실행(batch 7 뒤): `corepack pnpm test test/acceptance integration_test/acceptance --reporter=json` 이 1863건 중 통과 1848·red 15건이다. 확인 6 의 B 기준 red 14건과 이름이 모두 같고 하나가 더 있다. 새 red 는 `integration_test/acceptance/epic-20261116-i2/reaction-slot.test.ts` 의 TC-epic-20261116-i2-001 하나다(갈래 `i3-002`). 기준 파일을 B 에서 다시 뽑아 `before` 반응 항목이 이미 B 값(앞 증분 규칙 적용 뒤)이 됐다. 시험의 「axis-only 결과의 after 가 before 와 마지막 자리만 다르다」 단언(`afterAxisOnly`)은 46곳에서 before 와 after 가 같아 어긋난다(픽스처 axis-only 23명 × ko·en). 다른 묶음의 어긋남은 0이다. 이 시험은 QA 소유 경로라 고치지 않았다. `acceptance-diff.md` 행은 TASK-0d 가 더한다(5절 리스크 3). 이 task 의 스텁(`typePageUxKey`·`reactionKeysOfResult`)이 새로 만든 red 는 없다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`(이 task 는 화면을 안 바꿔 읽을 절이 없다).
- 새 화면·뷰가 없어 컨테이너 대안 검토는 해당 없다.
- 스텁이 TC 를 red 로 둔다: `reactionKeysOfResult` 는 null, `typePageUxKey` 는 빈 문자열이라 TC-004·007 이 assertion 으로 red 다. `calc_start` 는 이벤트 이름·허용 목록만 있어 TC-008 이 red 다. 이 task 시점에 TC-004·007·008 이 green 이면 스텁이 아니라 실제가 된 것이다. 시험을 고치지 말고 `BLOCK_REASON=spec_gap` 으로 멈춘다(task N절).
- 계획 시점에 알아낸 상류 불일치(이 task 가 고치지 않는다). (가) ADR-0049 N절 확인 1 이 말한 `applyTypePageSentences` 는 B 에 없고 이 task 의 6절 심볼 목록에도 없다. TASK-2·3 이 만들 이름인지 오케스트레이터가 확인한다. (나) 화면 명세 UX-epic-20261116-i3-01 이 「앞 증분 Key `ux.epic_20261116_i2.02.personality_section` 이 이미 있다」 고 적었으나 B 의 `apps` 에는 없다(계획 답 4). TASK-1 이 네임스페이스를 정한다. (다) 라우트와 개인 결과가 `TYPE_PAGE_FIXES` 를 읽지 않는다(계획 답 1). 문장을 고쳐도 화면에 안 닿으니 TASK-2·3 이 잇는 batch 를 둔다.
- 앞 증분 impl 문서(`epic-20261116-i2/impl/TASK-0a.md`)는 위임 지시가 허용해 선례로 읽었다. 값은 B 코드로 다시 확인했다.
