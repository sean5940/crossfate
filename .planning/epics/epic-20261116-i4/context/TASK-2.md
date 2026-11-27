<!-- 워커용 설계 사본. 정본은 아래 원본이고 이 파일은 S4a 가 옮긴 것이다 -->
# TASK-2 설계 사본 (ADR-0053 2.1 문장 규칙·2.2, UXDR-0049, TC-002·006·008·009)

## 1. 원본

| 원본(Product) | git_blob |
|---|---|
| `decisions/adr/0053-close-i3-carryover-and-ship.md` | 68394f1fe0940570124877f0c7b5a9e320207e53 |
| `decisions/uxdr/0049-type-page-five-section-dedupe.md` | 49151142456f074cbefa581020f577b8a0c55bda |
| `epics/epic-20261116-i4/test-plan.md` | 2acec075a6769b94fe77149907db7833c1014f62 |
| `epics/epic-20261116-i4/ux/keys.md` | 86a6de13aa45eb7c167c3913cd064b2f545f7cdb |

6절 시그니처와 2.1·2.3 원문은 `context/TASK-0a.md` 2·3절이다.

## 2. ADR-0053 원문(이 task 가 따르는 부분)

### 2.1 새 문장 조건

> - 새 문장 조건(ADR-0045 2.4 그대로): 해요체, 고치는 자리 문장과 비슷한 길이, 단정 낱말(「반드시」·「틀림없이」·「확실히」)과 건강·돈·관계 결과 약속 금지, 같은 유형·절의 뜻을 잇되 다른 어느 문장(유형 페이지 문장·세부형 문장)과도 정규화가 같지 않음. 한국어 문장은 ADR-0019 `listKoreanResultSentences()` 출처에 든 `TYPE_PAGE_FIXES` 로 문체 검사와 해요체 검사를 받는다. 영어 문장은 같은 겹침 게이트를 받는다.
> - 문장 양: 이 세션은 세지 못했다. TASK-0a 가 B 에서 `typePageFixTargets('ko')`·`('en')` 의 위치 수와 절 분포를 센다. S4a 계획은 문장 task 를 로캘 × 대유형 묶음으로 나눠(한 task 에 위치 40 안팎을 넘기지 않는다는 목표, 추론) 다른 task 와 병행하게 둔다.

S4a 덧붙임: lite 묶음 상한(게이트 밖 task 다섯) 때문에 로캘마다 task 하나로 묶었다(INDEX N절). 이 task 는 한국어 위치 전부다.

### 2.2 나눌 수 없는 대유형 결과와 shared_sentences

> - 따름: 결과 조립의 읽기 단계 함수 `followTypePageSentences(reading, typeKey)` 가 나눌 수 없는 대유형(`SUBTYPE_SPEC[typeKey] === null`)이면 표에 든 구획의 공용 문장을 `typePageSentences(typeKey, 대응 절, 로캘)[typeSentenceIndexOf(source, 절)]` 로 바꾼다. 출처·순서·문장 수는 그대로다. 나눌 수 있는 대유형이면 그대로 돌려준다. 문장 하나를 바꾸는 저수준 순수 함수는 i3 TASK-1 이 머지한 `applyTypePageSentences(shared, locale, typeKey, section, fixes)` 꼴을 그대로 쓰고 `section` 타입만 `TypePageSection` 으로 넓힌다. 결과 공용 문장 목록과 유형 페이지 원천이 같은 자료·같은 순번이 아니면 TASK-0a 가 멈추고 N절 상류 확인 요청 「유형 페이지 원천이 화면과 다를 때」 를 연다.
> - 묶음: 결과 화면 구획 본문이 나눌 수 없는 대유형일 때 공용 문장이 이어진 줄마다 `<div data-ux-key="ux.epic_20261116_i4.02.shared_sentences" className="contents">` 하나로 감싼다. 안의 줄은 지금 `section_sentence` Key 를 그대로 단다. 모양·여백·글·순서가 바뀌지 않는다. 이어진 구간은 순수 함수 `sharedSentenceRuns(sentences)` 가 낸다. 나눌 수 있는 대유형 결과에는 묶음이 없다.
> - 반응 항목: 나눌 수 없는 대유형 결과의 반응 항목이 고친 위치 문장이면 항목 키·개수·순서는 그대로이고 글만 새 문장이다.

S4a 덧붙임:

- B 의 결과 쪽 따름은 `apps/web/server/result-view/subtype-reading.ts` 26~41행이 성격·재물 두 절만 한다. `isTypeSentenceSource`·`typeSentenceIndexOf` 는 `apps/web/server/result-view/subtypes.ts` 78·90행이다. 다섯 절 공용 문장 판정이 두 함수에 없으면 확인 2 의 결론대로 넓히되 나눌 수 있는 대유형 결과 출력은 바꾸지 않는다.
- 스텁 자리(ADR-0053 6절 S3 재개 판, TASK-0a PR #888 이 둔 곳): `followTypePageSentences`·`RESULT_SECTION_TYPE_PAGE_SECTION` 은 `apps/web/server/result-view/follow-type-page.ts` 다(narrate 에 두면 의존 방향을 어긴다). `SHARED_SENTENCES_UX_KEY`·`sharedSentenceRuns` 는 `apps/web/components/result-layout/shared-sentences.tsx` 다. 구획 본문 컴포넌트는 같은 폴더 `SectionSentences.tsx` 이고 `section_sentence` 줄은 15~21행 `sentence()` 가 그린다(확인 10).
- 대응표 값(확인 2): `{ personality_features: "personality", domain_c: "love", domain_d: "career", domain_b: "wealth", domain_e: "flow" }`. 604명 표본의 나눌 수 없는 대유형 결과(ko·en 각 3명) 공용 문장 62개가 유형 페이지 같은 절 원천 같은 순번과 같다. 반응 항목이 고칠 위치 문장인 결과는 0명이다(확인 3).
- 회귀 견줌 넓히기(ADR-0053 2.3 「`diffUndivided` 는 2.2 의 대응표 구획에서 고친 위치만 새 글로 본다」, 6절 `diffUndivided` 주석): TASK-0a 는 하지 않았다(`impl/TASK-0a.md` 판정 6·미결 사안 1). 결과 따름이 `otherSections.domain_c·d·e` 글을 바꾸면 `dump-subtype-regression.ts --check-all` 과 `diffUndivided` 가 걸린다. 그래서 이 task 가 `apps/web/test-support/subtype-regression.ts` 의 `diffUndivided`(필요하면 `diffOutsideSubtype`)를 대응표 구획 다섯으로 넓힌다. ADR N절이 「S4a 가 문장 task 와 묶는다」 고 적었다.

### 2.3 견줌(원문 두 줄)

> - 응답 타입에 필수 칸을 더하지 않는다. 새로 생기는 것은 새 심볼(`TypePageSection`·`typePageBaseSentences`·`followTypePageSentences`·`sharedSentenceRuns`·`RESULT_SECTION_TYPE_PAGE_SECTION`·`diffTypePageUxKeys`)과 기준 파일 칸뿐이다. 결과 읽기를 통째로 견주는 기존 시험이 이 때문에 깨지지 않는다(design-engineer-03). 결과 화면 DOM 에 묶음 요소가 하나 늘어 HTML 을 통째로 견주는 기존 시험이 있으면 2.5 의 목록에 AC-001 갈래로 올린다.
> - 지표 이벤트 코드는 바꾸지 않는다(2.6·analytics-spec).

S4a 덧붙임: 목록 행은 QA 소유라 이 task 가 쓰지 않는다. 그런 시험이 깨지면 2절 범위의 「렌더 스냅숏」 규칙을 따른다.

## 3. UXDR-0049 결정(원문)

> **결정**: 두 화면의 꼴·구획·고정 문구·Key 는 그대로 두고 유형 페이지 다섯 절에서 다른 문장과 같은 문장만 다시 쓰며, 나눌 수 없는 대유형 결과에서는 공용 문장 줄을 모양 없는 묶음 `ux.epic_20261116_i4.02.shared_sentences` 로 지금 자리에서 감싼다.
>
> - 겹친 쌍에서 한쪽만 바꿔도 되고 겹치지 않던 문장은 바꾸지 않는다. 새 문장은 지금 해요체와 길이를 따르고 단정 낱말을 쓰지 않는다.
> - 유형 페이지에는 새 Key 를 달지 않는다.
> - 묶음은 나눌 수 없는 대유형 결과에만 있고 글·여백·모양을 더하지 않는다. 묶음 안 줄은 지금 `section_sentence` Key 를 그대로 단다.
> - 세부형 이름·배지·안내는 여전히 두지 않는다(UXDR-0031).

레지스트리 행(keys.md): `uxkey:ux.epic_20261116_i4.02.shared_sentences` — 공용 문장이 보이는 구획마다 하나이고 공용 문장이 떨어져 있으면 이어진 줄마다 하나다. 나눌 수 있는 대유형의 결과에는 없다.

## 4. TC 원문(tested-by)

TC-002·006·008·009 원문은 `context/TASK-0d.md` 2절의 같은 제목 절과 바이트가 같다. 아래에 관측 결과만 다시 옮긴다(전제·동작은 그 절).

### TC-epic-20261116-i4-002 (golden, baseline green)
verifies: AC-epic-20261116-i4-002; oracle: golden; baseline: green

- diff 가 모두 빈 목록이다. 곧 32장(ko·en)의 주소·제목·설명 메타와 렌더한 `data-ux-key` 목록(나온 순서), 결과의 유형 이름, 궁합 결과 화면 본문, 나눌 수 있는 대유형 개인 결과의 모든 절 문장(글·출처), 모든 결과의 반응 항목 키·개수·순서, 나눌 수 있는 대유형 결과의 반응 항목 글이 기준과 같다.
- 나눌 수 없는 대유형 결과에서 `before` 와 글이 다른 문장은 모두 `isTypeSentenceSource` 가 참이고 그 유형 `typePageSentences(typeKey, s, locale)` 의 어느 절 문장과 같다(AC-001 이 다루는 문장 밖은 같다). 반응 항목 글도 같은 조건에서만 다를 수 있다.
- 공유 그림: `shareImageEnvMatches(readShareImageBaseline(), currentShareImageEnv())` 가 참이면 결과·궁합 견본마다 해시가 같다. 거짓이면 이 줄만 「환경이 기준과 다름」 사유를 출력하고 넘어간다.
- 네 변화 호출의 `changed` 가 모두 빈 목록이다. `coverage.withGender`·`coverage.combined` 가 `TYPE_KEYS` 와 같은 32 집합이고 `typeCoveragePasses(coverage)` 가 true 다. 같은 입력·같은 기준 시각의 두 계산이 깊은 비교로 같다.
- `SUB_AXIS_IDS`·`TYPE_KEYS` 가 `before.subAxisIds`·`before.typeKeys` 와 순서까지 같다(더하거나 빠진 것 0개).

### TC-epic-20261116-i4-006 (widget, baseline green)
verifies: AC-epic-20261116-i4-006; oracle: widget; observes: EVT-epic-20261116-i4-01, EVT-epic-20261116-i4-02, EVT-epic-20261116-i4-03, EVT-epic-20261116-i4-04, EVT-epic-20261116-i4-05, EVT-epic-20261116-i4-06; baseline: green

- (가)~(라) 동의 문맥에서 `type_page_view`·`calc_start`·`result_view`·`trait_feedback`·`checkout_view`·`purchase_button_click` 이 각각 정확히 1건이고 이 순서로 나온다. (나)의 `href` 경로가 입력 화면 경로다.
- 이벤트마다 사용자 정의 매개변수 키 집합이 `before.analyticsEventParams[이벤트]` 집합과 같다. 곧 `type_page_view` 는 `type_key`, `calc_start` 는 키 0개, `result_view` 는 `type_key`·`type_changed`, `trait_feedback` 은 `axis`·`value`·`variant`(값 `value === 'yes'`, `variant === i.variant`), `checkout_view`·`purchase_button_click` 은 `product`(값 `luck-deep`)다. `opener` 가 1번 불렸다.
- (마) 거부 문맥에서 여섯 이벤트가 모두 0건이고 반응 저장 요청은 성공한다.
- 모든 문맥의 모든 이벤트 매개변수 값 가운데 `p` 의 생년월일·성별·출생 시각·출생지와 같은 것과 결과 아이디가 든 것이 0개다.

### TC-epic-20261116-i4-008 (golden, baseline green)
verifies: AC-epic-20261116-i4-001; oracle: golden; baseline: green

- 겹치지 않던 위치와 겹침 묶음의 첫 위치의 지금 문장이 `before` 와 글까지 같다.
- 로캘·유형·절 칸이 하나도 빠지거나 더해지지 않았고 절마다 문장 목록 길이가 `before` 와 같다.
- `diffTypePageFixes` 가 낸 달라진 위치가 모두 「겹침 묶음의 첫 위치가 아닌 위치」 이거나 「나눌 수 없는 대유형 문장 가운데 B 에서 세부형 문장과 같던 위치」 다.

### TC-epic-20261116-i4-009 (integration)
verifies: AC-epic-20261116-i4-005; oracle: integration

- 관측 결과: 네 장의 `h1` 이 각 유형 이름이다. 다섯 절 문장이 `typePageSentences` 와 정규화가 같다. 매·제비 두 장의 네 절 문장 가운데 정규화가 같은 쌍이 0개다. 실패 메시지에 유형·절·겹친 문장을 싣는다. 이 TC 는 AC-005 의 운영 주소 확인을 대신하지 않는다(그 몫은 TC-005).

S4a 덧붙임: TC-009 는 한국어 네 장만 본다. 그래서 이 task(한국어 문장)에서 green 이 된다.
