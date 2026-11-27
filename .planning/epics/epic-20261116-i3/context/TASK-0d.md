<!-- template: task-context/v1.0 -->
# TASK-0d 설계 사본 (테스트 계획 TC 열, 공통 규칙, 기존 시험 고치기)

S4b 워커는 Product 를 읽지 못한다. 정본은 Product 이고 아래 해시와 다르면 낡은 것이다.

## 1. 원본

- `epics/epic-20261116-i3/test-plan.md` / git_blob `0a4aa2f547a7cee7991914bf80b570a107ed59` (1·2·4·5·N절 발췌. 2026-11-27 판은 TC-005 에서 CIC-0001 Node 판 단언을 뺐다)
- `decisions/adr/0049-close-i2-carryover.md` / git_blob `3fac932d380c60fd71ae4da38b93ae85b1ab2642` (2.6·6절·7절. 앞 판 28b6cbe 와 결정 본문이 같다)
- 코드 앵커: TC-ID 를 테스트 이름 문자열 앞머리에 둔다(`it('TC-epic-20261116-i3-001 …', …)`). 테스트 태그에 두지 않는다. 시험 경로는 `test/acceptance/epic-20261116-i3/`(golden·widget)와 `integration_test/acceptance/epic-20261116-i3/`(integration)다. golden·integration 파일은 `// @vitest-environment node`, widget 파일은 `// @vitest-environment jsdom` 을 머리에 둔다.

## 2. TC 원문 (전제와 동작. 관측 결과는 TC 별 요약)

공통 규칙(3절)을 먼저 읽는다. 기준 `before = readSubtypeRegressionBase()` 는 TASK-0a 가 이 증분 B 에서 다시 뽑은 기준 파일이다. 심볼 이름은 ADR-0049·0045·0039 6절의 것이고 TASK-0a 가 B 에서 확인한 이름이 다르면 `impl/TASK-0a.md` 를 따른다.

### TC-epic-20261116-i3-001 유형 페이지 32장(ko·en)의 성격·재물운 문장에 겹침이 0이고 나눌 수 없는 대유형 결과가 그 문장을 따르며 고친 문장이 세부형 문장과 같지 않다
verifies: AC-epic-20261116-i3-001; oracle: integration

- 전제: 머리 단언은 (1) `before.typePageSentences` 가 로캘 둘·`TYPE_KEYS` 32 키 전부를 담고 칸마다 성격·재물 문장 목록이 비어 있지 않다, (2) `normalizeSentenceForOverlap(' 돈이, 모여요. ', 'ko') === normalizeSentenceForOverlap('돈이 모여요', 'ko')` 이고 영어도 같은 꼴이다, (3) 거짓 통과 방지: 시험 자체 함수 `overlapGroups(lists)` 에 `before` 의 한 유형 문장 하나를 다른 유형 문장 하나로 바꾼 사본을 넣으면 묶음이 1 늘어난다. 한 장 안 두 절 문장 하나를 같게 만든 사본, 한 절 안 두 자리를 같게 만든 사본도 각각 1 늘어난다, (4) 겹침 수는 단언하지 않는다. `before` 의 로캘별 겹침 묶음 수·위치 수를 실패하지 않는 진단 줄로 시험 출력에 싣는다.
- 동작: 로캘마다 유형 32개의 `/type/<slug>` 페이지를 ADR-0032 유형 페이지 시험 진입점으로 서버 렌더하고 `typePageUxKey('personality_section')`·`typePageUxKey('wealth_section')` Key 요소를 읽는다(페이지마다 정확히 1개씩). `typePageSentences(typeKey, section, locale)` 를 읽는다. (가) 로캘마다 두 절 문장 64위치를 정규화해 같은 값의 위치쌍을 센다. (나) `typePageOverlaps()`. (다) `before` 에서 겹쳤던 묶음마다 TYPE_KEYS 순 → 절 순 → 목록 자리 순의 첫 위치를 찾아 지금 판과 견준다. (라) F 의 `undivided` 결과(ko·en)의 성격·재물 구획 문장 가운데 `isTypeSentenceSource` 가 참인 문장을 `typeSentenceIndexOf` 로 같은 순번 `typePageSentences` 문장과 견준다. (마) 지금 판의 `typePageSentences` 전부를 정규화해 모든 세부형 문장 묶음의 정규화 문장 집합과 견준다. (바) 한국어 `TYPE_PAGE_FIXES` 위치 문장(`diffTypePageFixes(before, after)` 가 낸 달라진 위치)을 `listKoreanResultSentences()` 의 문체 검사(`findStyleViolations`)와 해요체 검사에 넣는다.
- 관측 결과: `context/TASK-3.md` 4절과 같다. 실패 메시지에 로캘·겹친 정규화 문장·두 위치(유형 키·절·자리)와 달라진 위치 경로를 싣는다.

### TC-epic-20261116-i3-002 바꾸기 전에 다른 문장과 겹치지 않던 유형 페이지 문장은 글까지 그대로이고 겹침 묶음마다 첫 위치가 남으며 문장 목록 길이가 같다
verifies: AC-epic-20261116-i3-001; oracle: golden; baseline: green

- 전제: TC-001 의 `overlapGroups` 와 같은 자체 함수·같은 머리 단언 두 줄.
- 동작: 로캘·유형·절·자리마다 `before.typePageSentences` 문장과 지금 판 `typePageSentences(typeKey, section, locale)` 문장을 견준다. `overlapGroups(before)` 로 겹치지 않던 위치와 겹침 묶음의 첫 위치를 가른다. `diffTypePageFixes(before, after)` 를 부른다.
- 관측 결과: `context/TASK-2.md` 4절과 같다.

### TC-epic-20261116-i3-003 바꾸기 전과 같아야 하는 결과·궁합·공유 그림·유형 이름·유형 페이지 메타와 두 절 밖 본문·반응 항목이 같고 기준 시각을 바꿔도 유형 키·세부형 코드 변화가 0이며 소축 ID 19개·유형 키 32개가 그대로다
verifies: AC-epic-20261116-i3-002; oracle: golden; baseline: green

- 전제: `sample = syntheticSample604()`, `sampleNoGender` 는 같은 표본에서 성별을 지운 것이다. 머리 단언: (가) `before.personal` 이 `subtypeKindFixtures()` 의 id 전부를 `ko`·`en` 로 담고 칸마다 `typeName` 이 비어 있지 않으며 `otherSections` 에 구획이 하나 이상, `subtypeSections` 에 성격·재물 문장이 비어 있지 않고 `reactionItems` 의 키·글·순서가 있으며 `shareImageSha256` 이 64자 소문자 16진수다. (나) `before.compat` 이 `SUBTYPE_REGRESSION_PAIRS` 의 id 전부를 `ko`·`en` 로 담고 짝 가운데 대유형이 다른 짝과 대유형이 같고 세부형이 다른 짝이 각각 하나 이상이다. (다) `before.typePages` 가 `TYPE_KEYS` 32 키 전부를 `ko`·`en` 로 담는다. `before.subAxisIds` 가 중복 없이 19개, `before.typeKeys` 가 중복 없이 32개다. `before.sourceCommit` 이 비어 있지 않은 40자 16진수다. (라) `before.typePageMeta` 가 `ko`·`en` 둘 모두 `TYPE_KEYS` 32 키 전부를 담고 칸마다 `path`·`title`·`description` 이 비어 있지 않다. (마) 거짓 통과 방지: `before` 사본에서 한 칸씩만 바꾼 사본(개인 `otherSections` 글 하나, `typeName` 하나, `shareImageSha256` 하나, 궁합 `bodyText` 하나, 나눌 수 있는 대유형 픽스처의 `subtypeSections` 문장 글 하나, `undivided` 픽스처의 `reactionItems` 키 하나, 같은 칸 글의 비고정 위치가 아닌 한 글자, `typePageMeta` 의 `title` 하나, `subAxisIds` 에서 하나 뺀 것, `typeKeys` 의 두 자리를 맞바꾼 것)과 `before` 를 견주면 각각 빈 목록이 아니다. 견주는 함수는 `diffOutsideSubtype`·`diffUndivided`·`diffUnchangedReactions`·`diffTypePageMeta` 와 시험 도움 `diffDividedSections(before, after, fixtures)`·`typePageBodyOutsideSections(locale, typeKey)` 다(B 에 없으면 TASK-0a 가 더한다).
- 동작: `after = currentSubtypeRegression()`(`before.referenceTime` 으로 같은 값). 위 diff 함수들과 `typePageBodyOutsideSections` 를 로캘·유형마다 견준다. 유형 페이지의 주소·제목·설명 메타를 `diffTypePageMeta(before, after)` 로 견준다. `countSubtypeChanges(sample, BOUNDARY_REFERENCE_TIMES)`·`countSubtypeChanges(sampleNoGender, …)` 와 같은 둘로 `countTypeChanges` 를 부른다. `coverage = typeKeyCoverage(sample)` 와 `typeCoveragePasses(coverage)`. 표본 앞 20명마다 `computeAxes(input)` 와 `subtypeSnapshot(input, 'ko', R0)` 를 두 번씩 부른다. 지금 판의 `SUB_AXIS_IDS`·`TYPE_KEYS` 를 읽는다.
- 관측 결과: `context/TASK-2.md` 4절과 같다. `currentSubtypeRegression()` 은 파일마다 한 번만 부른다.

### TC-epic-20261116-i3-004 유형 페이지 32장(ko·en)의 화면 Key 문자열이 typePageUxKey 한 함수의 출력과 같고 그 함수의 출력이 앞 에픽 레지스트리 값과 같다
verifies: AC-epic-20261116-i3-002; oracle: integration

- 전제: 앞 에픽 두 레지스트리 파일(Product `epics/type-intro-pages-32/ux/keys.md`·`epics/epic-20261116-i2/ux/keys.md`)의 UXKEY 값(`uxkey:` 를 뗀 값) 가운데 접두가 `ux.type_intro_pages_32.01.`·`ux.epic_20261116_i2.02.` 인 것이 집합 `REG` 다. Product 저장소는 이 시험과 워커가 읽지도 고치지도 못한다. `REG` 는 3절 끝 「REG 값」 21개를 시험 안 상수로 적는다. Product 레지스트리·화면 명세를 고치지 않는다(2026-11-23 `scope_violation`). 머리 단언: `REG` 가 비어 있지 않고 `TYPE_PAGE_UX_ELEMENTS` 가 21개이고 중복이 없다. 거짓 통과 방지: 서버 렌더 결과의 `data-ux-key` 값 하나를 바꾼 사본의 집합은 아래 대조에서 어긋난다.
- 동작: (가) 요소마다 `typePageUxKey(element)`. (나) 로캘마다 유형 32개의 유형 페이지를 서버 렌더해 `[data-ux-key]` 값 집합을 모은다. (다) `apps/web/components/type-pages/`·`apps/web/server/type-pages/`·`apps/web/app/[locale]/type/` 소스 파일의 글을 훑어 `ux.type_intro_pages_32.01.`·`ux.epic_20261116_i2.02.` 로 시작하는 문자열 리터럴이 `ux-key.ts` 밖에 있는지 센다.
- 관측 결과: `context/TASK-1.md` 3절과 같다.

### TC-epic-20261116-i3-005 기준 파일이 고정 Node 판 22.23.4 에서 뽑혀 판·운영체제를 적었고 CI 인수 job 이 같은 판을 쓰며 Linux 실행기에서는 공유 그림 응답 해시를 늘 견준다
verifies: AC-epic-20261116-i3-003; oracle: golden; baseline: green

- 전제: `PINNED_NODE_VERSION`(저장소 고정 판 파일에서 읽은 값). 머리 단언: 고정 판 파일이 존재하고 줄바꿈·앞 `v` 를 정리한 내용이 `PINNED_NODE_VERSION` 과 같다. `before.shareImageSha256` 칸을 담는 픽스처가 1개 이상이고 `before.compat` 의 짝도 공유 그림 해시를 담는다.
- 동작: (가) `PINNED_NODE_VERSION`·`before.nodeVersion`·`before.platform`·`before.arch`·`process.versions.node`·`process.platform` 을 읽는다. (나) `.github/workflows/ci.yml` 의 job `cic-0002-acceptance` 단계에서 `actions/setup-node` 단계를 찾아 `node-version-file` 또는 `node-version` 을 읽는다(YAML 을 파싱하지 않고 그 job 블록의 글을 훑는다). CIC-0001 job 의 Node 판은 단언하지 않는다(테스트 계획 0a4aa2f 판). (다) F 의 결과 공유 그림과 `SUBTYPE_REGRESSION_PAIRS` 의 궁합 공유 그림 응답 바이트의 sha256 을 지금 판에서 다시 만든다(`currentSubtypeRegression()` 의 해시 칸).
- 관측 결과: `context/TASK-3.md` 4절과 같다.

### TC-epic-20261116-i3-006 기존 인수 시험의 기대값이 바뀐 곳이 목록에 모두 있고 목록의 행마다 갈래가 셋 안이며 pre-red 행에 증거가 있다
verifies: AC-epic-20261116-i3-004; oracle: integration; baseline: green

- 전제: `before.acceptanceTestSha256`(B 에서 뽑은 기준 파일의 칸. `test/acceptance/**`·`integration_test/acceptance/**` 의 `*.test.ts`·`*.test.tsx` 파일 경로 → 원본 바이트 sha256, 이 에픽 디렉터리 `epic-20261116-i3` 아래 파일은 뺀다). 목록 파일 `.planning/epics/epic-20261116-i3/acceptance-diff.md`: 표 머리 `시험 파일 | 시험 이름 | B 와 달라진 기대값 | 갈래 | 증거`. 머리 단언: `changedAcceptanceTests(baseHashes, currentHashes)` 가 거짓 통과하지 않는다(`before.acceptanceTestSha256` 의 한 경로를 다른 해시로 바꾼 사본·한 경로를 지운 사본·새 경로를 더한 사본을 각각 견주면 그 경로 하나가 나온다). 목록 파일이 있고 표 머리가 위 다섯 칸이다.
- 동작: 지금 저장소의 같은 범위 파일 해시를 읽는다. `changedAcceptanceTests(before.acceptanceTestSha256, current)` 를 부르고 목록 파일의 표를 읽는다. 행의 `시험 파일` 이 가리키는 파일 본문을 읽어 갈래 확인용 글을 찾는다.
- 관측 결과: `context/TASK-3.md` 4절과 같다.

### TC-epic-20261116-i3-007 604명 표본의 결과마다 화면이 고른 반응 항목 키로 맞다를 보내면 한국어·영어·켜지지 않은 언어 문맥에서 모두 저장되고 고르지 않은 키는 unknown_item 이며 두 키 집합이 같다
verifies: AC-epic-20261116-i3-005; oracle: integration

- 전제: `sample = syntheticSample604()`. 결과마다 `createResult` 로 `sqliteD1()` 에 넣는다(아이디 `s-<순번>`). 머리 단언: 표본 길이 604·id 서로 다름. `REACTION_KEY_LOCALE === 'ko'`. `reactionKeysOfResult.length` 가 2 이하. 거짓 통과 방지: 기록하는 대역 `source`(`reading(resultId, locale)` 호출의 locale 인자를 모은다)로 `reactionKeysOfResult(source, id)` 를 부르면 기록된 locale 이 모두 `'ko'` 다. `enabledLocales()` 를 `['ko']`·`['ko','en']`·`['ko','en','xx']` 로 바꿔 부르며 세 번 되풀이해도 결과 키 목록과 기록된 locale 이 같다.
- 동작: 세 문맥 `ko`·`en`·`zz`(켜지지 않은 언어 코드)를 만든다. 문맥은 (i) 화면 읽기의 locale 인자(`buildResultReading(input, locale, R0)`. `zz` 를 받지 못하면 `ko` 읽기 사본에서 `locale` 칸만 `'zz'` 로 바꿔 넘긴다), (ii) 반응 요청의 `Accept-Language` 헤더·언어 쿠키다. 결과마다 (가) 화면 항목 `reactionItemsForLocale(canonical, localized)` 를 세 문맥에서 만든다. (나) `reactionKeysOfResult(source, id)` 로 시기 항목 키를 뺀 키 집합을 낸다. (다) 문맥마다 `screenItems` 키 전부에 `value: 'yes'` 저장 요청을 결과를 만든 브라우저 쿠키로 `handleReactionRequest` 에 보낸다. (라) 고르지 않은 키 셋(다른 결과의 키, `ITEM_KEY_PATTERN` 에 안 맞는 키)을 세 문맥 모두에서 보낸다. 저장된 행은 `ReactionStore.listReactionRows()` 로 읽는다.
- 관측 결과: `context/TASK-1.md` 3절과 같다. 표본의 고르지 않은 키로 쓸 다른 결과가 없으면 건너뛰지 않고 실패한다.

### TC-epic-20261116-i3-008 동의한 상태에서 입력 화면을 열면 calc_start 가 열 때마다 1건 나가고 동의하지 않았거나 고르기 전이면 0건이며 나중에 한 동의로 거꾸로 나가지 않고 출생 입력은 실리지 않는다
verifies: AC-epic-20261116-i3-006; oracle: widget; observes: EVT-epic-20261116-i3-02

- 전제: GA4 대역(동의 허용). 출생 정보 입력 화면 시험 진입점 `birthPageElement`(`apps/web/components/start-intent/birth-flow.ts`, 인자 `(locale, searchParams?)`)와 유형 페이지 시험 진입점(ADR-0032). 픽스처 입력 `p` 한 건(생년월일·성별·출생 시각·출생지·닉네임이 모두 채워진 것, 값은 시험 안에 적는다). 머리 단언: 입력 화면을 렌더하면 `ux.epic_20261116_i3.03.calc_start_mark` 요소가 정확히 1개이고 글자가 비어 있으며 `hidden` 이다. `sanitizeEventParams('calc_start', {})` 가 `{}` 이고 null 이 아니다. `sanitizeEventParams('calc_start', { birth: '1990-01-01', gender: 'F', time: '10:30', place: '서울', nickname: 'n' })` 가 `{}` 다. `ANALYTICS_EVENT_PARAMS.calc_start` 가 빈 목록이다. 거짓 통과 방지: 대역이 `result_section_view` 를 1건 기록하는 것을 먼저 본다(`trackEvent('result_section_view', { section: 'timing' })`).
- 동작: (가) 유형 페이지를 렌더해 `cta_top`·`cta_systems`·`cta_bottom` 의 `href` 경로를 읽고 이벤트 목록에서 `calc_start` 수를 센다. 이어서 같은 대역을 두고 입력 화면을 렌더하고 이벤트 목록(`page_view`·`type_page_view`·`calc_start` 순서와 수)을 읽는다. (나) 입력 화면을 닫고 다시 열기를 두 번 더 되풀이한다(`React.StrictMode` 로 감싼 렌더 한 번 포함). (다) 생년월일 칸에 글을 쓰고 잘못된 날짜로 제출을 눌러 오류가 표시되게 한 뒤 호출을 센다. (라) 대역을 다시 놓고 `consent: 'denied'` 로 입력 화면을 렌더한다. (마) 대역을 다시 놓고 `consent: 'unset'` 으로 렌더하고 호출을 센 뒤 동의 허용 저장 함수(`consent-client`, 이름은 `impl/TASK-0a.md`)로 허용을 고르고 대기 시간 뒤 호출을 다시 센다. (바) 입력 화면이 이미 열린 채 `denied` 에서 허용으로 바뀌는 경우도 (마)와 같은 시험으로 센다.
- 관측 결과: `context/TASK-1.md` 3절과 같다.

### TC-epic-20261116-i3-009 결과 화면·결제 화면·반응 저장·구매 버튼 이벤트가 지금 정의대로 각각 나가고 동의하지 않으면 나가지 않는다
verifies: AC-epic-20261116-i3-004; oracle: widget; observes: EVT-epic-20261116-i3-01, EVT-epic-20261116-i3-04, EVT-epic-20261116-i3-05, EVT-epic-20261116-i3-06; baseline: green

- 전제: GA4 대역(동의 허용). `fixtures = await subtypeKindFixtures()` 의 첫 입력으로 만든 결과 `r`(`createResult` 로 `sqliteD1()` 에 넣는다). 결과를 만든 브라우저 문맥(C). 머리 단언: `fixtures` 가 1개 이상이고 `observeSubtypeScreen({ resultId, locale: 'ko', creator: true })` 의 `reactionItems` 가 1개 이상이다. 그 첫 항목 `i`(키·글·`variant`).
- 동작: (가) `resultPageElement` 로 `r` 의 `ko` 결과 화면을 렌더하고 `ux.epic_20261104.03.guide_button` 의 `href` 를 읽는다. `reaction_text` 글이 `i` 의 글인 항목의 `reaction_yes` 를 누르고 그 항목의 `reaction_saved` 가 보일 때까지 기다린다. (나) 그 주소의 결제 화면을 `checkoutPageElement`(앞 증분 시험이 쓴 인자 꼴 그대로)로 렌더한다. `opener` 는 호출만 기록하고 결제창을 열지 않는 대역이다. 결제 화면의 동의 칸을 확인하고 `ux.open_to_unlock.04.pay_button` 을 한 번 누른다. (다) 대역을 `consent: 'denied'` 로 바꿔 (가)의 결과 화면 렌더와 맞다 누르기만 되풀이한다.
- 관측 결과: `context/TASK-3.md` 4절과 같다.

### TC-epic-20261116-i3-010 한국어 유형 페이지를 열면 type_page_view 가 type_key 와 함께 1건 나가고 영어 유형 페이지와 동의하지 않은 문맥에서는 0건이다
verifies: AC-epic-20261116-i3-004; oracle: widget; observes: EVT-epic-20261116-i3-03; baseline: green

- 전제: GA4 대역(동의 허용). ADR-0032 유형 페이지 시험 진입점. `TYPE_KEYS` 의 첫 유형 `t` 와 그 `/type/<slug>`. 머리 단언: `TYPE_KEYS` 가 32개다. 같은 대역으로 `result_section_view` 1건을 먼저 본다.
- 동작: (가) 한국어 유형 페이지를 렌더하고 이벤트 목록을 읽는다. (나) 다른 유형 한 장을 새로 렌더하고(대역은 비운다) 이벤트를 읽는다. (다) 영어 유형 페이지(`/en/type/<slug>`)를 렌더한다. (라) `consent: 'denied'` 와 `consent: 'unset'` 에서 한국어 유형 페이지를 렌더한다.
- 관측 결과: `context/TASK-3.md` 4절과 같다.

## 3. 공통 규칙 (테스트 계획 1절)

- Key: 이 에픽 Key 는 `ux.epic_20261116_i3.03.calc_start_mark` 하나이고 TC-008 만 쓴다. 유형 페이지 Key 는 `ux.type_intro_pages_32.01.*`·`ux.epic_20261116_i2.02.*` 이고 TC-001·002·003 은 요소를 `typePageUxKey(...)` 로 찾는다. 결과 화면의 기존 Key: 반응 항목 묶음 `ux.result_expectation_gap.03.reaction_list`, 항목 `…03.reaction_item`, 글 `…03.reaction_text`, 맞다 `…03.reaction_yes`, 아니다 `…03.reaction_no`, 저장됨 `…03.reaction_saved`, 결제 진입 `ux.epic_20261104.03.guide_button`, 결제 화면 상품 이름 `ux.epic_20261104.04.product_name`, 결제 버튼 `ux.open_to_unlock.04.pay_button`.
- 나눌 수 있는 대유형: 표본을 쓰는 TC 는 `syntheticSample604()` 에서 `computeAxes(input).typeKey` 로 유형별 인원을 직접 세어 2명 이상이면 「나눌 수 있는 대유형」, 1명이면 「나눌 수 없는 대유형」 으로 가른다. 픽스처만 쓰는 TC 는 `isDividedType` 으로 가른다. 유형·인원 수를 기대값으로 박지 않는다.
- 갈래: 표본을 쓰는 TC 는 결과 읽기의 `personality.features` 를 직접 훑어 출처 `system` 이 `SUBTYPE_SYSTEM` 인 문장이 있으면 `subtype-trait`, 없고 나눌 수 있는 대유형이면 `axis-only`, 나눌 수 없는 대유형이면 `undivided` 로 가른다. 각 갈래 수를 기대값으로 박지 않는다.
- 겹침: 로캘마다 32 유형 곱하기 두 절의 문장 위치를 모두 모아 `normalizeSentenceForOverlap(문장, 로캘)` 이 같은 두 위치를 겹침으로 센다. 다른 유형 사이·한 장의 두 절 사이·한 절 안 모두 센다. 시험이 자체 함수 `overlapGroups(lists)` 로 센다(구현의 `typePageFixTargets` 를 믿지 않는다).
- 세부형 문장: 출처 `system` 이 `SUBTYPE_SYSTEM` 인 문장이고 묶음은 `SUBTYPE_SENTENCES` 다. 코드·문장 값을 손으로 적지 않고 상수·함수에서 읽는다.
- 지원 언어 판: `ko`·`en`. `en` 화면이 필요한 TC 는 `enabledLocales()` 가 `['ko', 'en']` 을 내게 모듈 대체하고 끝에서 되돌린다.
- 기준 시각: `R0 = new Date('2026-11-17T00:00:00+09:00')`. 기준 시각을 받는 함수에는 늘 인자로 넘긴다. 테스트는 `TZ` 를 정하지 않는다.
- 결과 화면 문맥: `resultPageElement({ locale, country: 'KR', salesOpen: true, store: createMemoryPurchaseStore([]), id })`. 「결과를 만든 브라우저(C)」 는 `request-cookie` 모듈 대체로 `readRequestCookieHeader()` 가 `creatorCookieHeader([id])` 를 내게 한 문맥, 「다른 브라우저(S)」 는 null. 저장소는 `sqliteD1()`. `server-only` 는 `vi.mock('server-only', () => ({}))`.
- 픽스처 결과 F: `fixtures = await subtypeKindFixtures()` 의 입력마다 `createResult` 로 `sqliteD1()` 에 넣는다. 결과 아이디는 `fx-<inputId>`.
- GA4 대역: `resetAnalyticsForTest()` 뒤 `installGtagProbe({ consent: 'granted', measurementId: 'G-TEST1234', callbackDelayMs: 0 })` 를 놓고 끝에서 `restore()` 한다. 대역이 늘 0건을 내 거짓 통과하지 않게 파일 머리에서 `trackEvent('result_section_view', { section: 'timing' })` 를 한 번 불러 1건인지 먼저 단언하고 대역을 다시 놓는다. `calls` 가운데 `command === 'event'` 를 이벤트로 센다. GA4 기본 칸(`page_location`·`page_referrer`·`page_title`·`event_callback`·`event_timeout`·`transport_type`)을 뺀 키가 사용자 정의 매개변수다.
- 반응 요청: `POST /api/result-reactions` 를 `handleReactionRequest` 로 넘긴다(저장소 `sqliteD1()`, 쿠키 `creatorCookieHeader([id])`). widget TC 는 전역 `fetch` 를 그 대역으로 바꾼다.
- 개인 정보 대조: 「출생 입력 값」 은 그 입력의 생년월일(`YYYY-MM-DD`·`YYYYMMDD`)·성별 값·출생 시각(`HH:mm`)·출생지와 결과 아이디다.
- 실패 메시지: 목록이 비어 TC 를 세울 수 없을 때는 건너뛰지 않고 실패하며 메시지에 그 사실과 입력 id 를 싣는다. 표본에 나눌 수 없는 대유형이 하나도 없을 때만 `undivided` 갈래 줄이 지나간다.
- 시험 시간: vitest 기본 제한을 넘으면 그 파일 안에서 시간 제한을 정하고 job 명령은 바꾸지 않는다. 환경 값 `GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`TZ` 를 job 환경에 넣지 않는다. 외부 호출(GA4·결제 대행사·운영 D1)은 하지 않는다.
- REG 값(ADR-0049 2.4 의 요소 21개에 접두를 붙인 것): `ux.type_intro_pages_32.01.` 뒤에 `page_title`·`cta_top`·`systems_section`·`systems_heading`·`system_item`·`system_name`·`system_value`·`system_body`·`cta_systems`·`example_section`·`example_heading`·`example_item`·`faq_section`·`faq_heading`·`faq_item`·`faq_question`·`faq_answer`·`cta_bottom`·`hub_link` 19개, `ux.epic_20261116_i2.02.` 뒤에 `personality_section`·`wealth_section` 2개.
- 영어 판에 없는 요소(TASK-0a 확인 4): `page_title`·`cta_top`·`cta_bottom`·`systems_*`·`example_*`·`faq_*`·`cta_systems`·`hub_link`. 영어 판에도 있어야 하는 요소는 `personality_section`·`wealth_section` 이다. 두 요소는 B 에 없고 TASK-1 이 단다.

## 4. 기존 인수 시험 고치기 규칙 (ADR-0049 2.6 · 테스트 계획 5절)

- 기대값이 바뀌는 곳은 이 증분이 바꾸는 곳뿐이다: (1) 유형 페이지·나눌 수 없는 대유형 개인 결과의 `TYPE_PAGE_FIXES` 위치 문장 글, (2) 기준 파일의 새 칸·새 판(`sourceCommit`·`typePageMeta`). (3) 새 B 에서 이미 red 인 시험은 고치지 않고 목록에만 `pre-red` 로 적는다(증거 필수).
- 앞 증분 시험(i2 TC-005 유형 페이지 겹침 0, TC-007 공유 그림 해시)이 이 증분 TC-001·005 와 겹치는 지점은 앞 증분 시험을 새 기준 파일 판으로 고치는 수정으로 풀고 값을 지어 맞추지 않는다.
- `ANALYTICS_EVENT_PARAMS`·`AnalyticsEventParamMap` 을 통째로 견주는 시험은 `calc_start` 한 칸만 더해 견주게 고친다(기존 칸 기대값은 그대로).
- 반응 항목 시험(result-expectation-gap·e2-e3-54-23·epic-20261104·epic-20261115·epic-20261116·epic-20261116-i2): 항목 수(3~4)와 묶음 모양·문구 단언은 바꾸지 않고 green 이어야 한다. 항목 키·개수·순서가 이 증분에서 바뀌는 곳은 없다.
- 궁합·그룹·올해·이번 주 운세·공유 그림·결제·동의 시험: 기대값을 고치지 않고 green 이어야 한다. 고쳐야 하면 멈춘다.
- 고친 시험마다 PR 본문에 `acceptance-diff.md` 행 꼴로 한 줄을 적는다. 목록 파일은 엔지니어 소유라 이 task 가 쓰지 않고 TASK-3 이 옮긴다. 갈래가 셋 안에 들지 않으면 이 증분 밖 기대값 변경이라 멈추고 `discoveries` 에 적는다.
- 이 task 시점에 고칠 기존 시험: `integration_test/acceptance/epic-20261116-i2/reaction-slot.test.ts` 의 TC-epic-20261116-i2-001(`impl/TASK-0a.md` 6절 「인수 시험 재실행」). 새 기준 파일의 `before` 반응 항목이 앞 증분 규칙을 이미 담아 「axis-only 결과의 after 가 before 와 마지막 자리만 다르다」 단언이 46곳에서 어긋난다. 새 기준 파일 판으로 고치고 값을 지어 맞추지 않는다. 갈래는 `i3-002` 다.
- B red 14건(`impl/TASK-0a.md` 6절 확인 6)은 고치지 않는다. TASK-3 이 `pre-red` 행으로 올린다.
- 파일 머리 공통 단언은 그 파일의 TC 를 가진 task 와 TASK-0a 가 채운 값만 견준다(`plan-qa-07`). 새 문장·`typePageUxKey` 출력처럼 뒤 task 가 채울 값을 baseline TC 파일의 머리 단언에 두지 않는다. 「없으면 실패」 전제는 `throw` 가 아니라 `expect` 단언으로 쓴다.
