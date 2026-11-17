# context/TASK-1 — 워커가 읽는 설계 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-1(출처 줄·묶음 렌더)이 따르는 ADR·UXDR·화면 명세·TC 를 옮긴 사본이다. 6절 시그니처 전문은 `context/TASK-0a.md` 6절, 고정 문구는 같은 파일 7절이다.

| 원본(Product) | git blob |
|---|---|
| decisions/adr/0040-literature-source-audit.md | 7365fecac4ff221cfe2e8c607ad6843b67383ed2 |
| decisions/uxdr/0032-source-note-in-evidence.md | e8552bcb7eb2831335f4e1d7aa304f0165f6106f |
| decisions/uxdr/0026-fixed-judgment-copy-in-place.md | 7b238bca3de846efbd5d55ddf276e4d406afdf9d |
| epics/epic-20261115-i2/ux/screens/UX-epic-20261115-i2-01.md | 9e457a00ea5a331e5718fa59400b6b4ed6d78e9f |
| epics/epic-20261115-i2/ux/screens/UX-epic-20261115-i2-02.md | 290524251245eb5605cfb3ce350eb6f8968edc0a |
| epics/epic-20261115-i2/ux/keys.md | 78dac8c5726cc06bdbcf1ba6ae1f72f94e67cebb |
| epics/epic-20261115-i2/test-plan.md | 759ea19966f0968b159eaadfd594a08985ee88e3 |

## 1. ADR-0040 2.7·2.8 (사본)

2.7 결과 화면: 판정 문장 묶음과 근거 보기 출처 줄

- 결과 읽기는 지금처럼 열 때마다 저장된 출생 입력으로 다시 만든다(ADR-0016). 그래서 바꾸기 전에 만든 결과도 바뀐 판정의 문장과 출처 줄을 보이고 반응 항목은 지금 규칙(`pickReactionItems`, 앞 3~4개) 그대로 고른다. 유료 열람본의 열람 스냅숏(ADR-0005)은 바꾸지 않는다.
- 판정 문장 묶음 셋은 ADR-0033 2.6 의 장치(`sentenceGroupRuns`, `SectionSentences` 가 `<div data-ux-key=… class="contents">` 로 감쌈) 그대로이고 Key 만 이 에픽 Key(`ux.epic_20261115_i2.01.personality_traits`·`wealth_text`·`business_text`)로 단다. 1증분 TASK-2 가 기한에 빠져 묶음이 코드에 없다. 재물·사업 묶음은 1증분 `fieldItemOf`(판정 값이 행 `values` 에 들 때만) 그대로 고른다.
- 출처 줄:
  - 서버가 근거 보기 본문을 만들 때 `sourceNotesFor(sentences, options)` 가 그 근거 보기가 다루는 문장들의 범위 안 판정마다 출처 줄 모델 하나를 낸다. 순서는 성격 설명 → 직업 → 재물 구획, 구획 안에서는 그 판정의 첫 문장 순서다. 같은 판정은 한 근거 보기에 한 번만 낸다. 한 판정의 문장이 두 구획에 나오고 근거 보기가 구획마다 있으면 두 근거 보기 각각에 낸다.
  - 근거 보기 단위(판정마다·구획마다·화면에 하나)는 대조 task 가 Source 에서 확인해 적는다. `sourceNotesFor` 는 그 근거 보기가 다루는 문장 목록을 받으므로 어느 단위든 같은 함수를 쓴다. 근거 보기가 판정 하나만 다루고 그 판정 이름을 이미 보이면 `showJudgmentName: false` 로 부른다.
  - 근거 보기 본문 끝에 `SourceNote` 서버 컴포넌트를 출처 줄마다 붙인다. 마크업: 바깥 요소 `data-ux-key="ux.epic_20261115_i2.01.source_note"` 와 `data-audit-system="<행 열쇠>"`, 안에 판정 이름(`source_judgment`), 문헌이면 라벨(Key 없음)·문헌 이름(`source_title`)·규칙 요지(`source_gist`), 출처 없음이면 자체 해석 문장(`self_interpretation`). 모양(구분선·크기·굵기·간격)은 UX-epic-20261115-i2-01 1-2절과 DESIGN.md 토큰이다.
  - 라벨(「따른 문헌」·「Source」)과 자체 해석 문장은 지금 결과 화면 고정 문구가 있는 앱 i18n 문구 파일에 두고 글은 UX-epic-20261115-i2-01 3절 그대로다(이 계획에서는 TASK-0a 가 이미 두었다). 판정 이름·문헌 이름·요지는 대조표에서 읽는다.
  - 출처 줄은 처음 렌더 HTML 에 담기고 근거 보기가 접힌 동안 함께 숨는다(UXDR-0015). 펼침은 서버를 부르지 않고 새 이벤트를 보내지 않는다.
  - 범위 밖 판정의 근거 보기에는 출처 줄을 붙이지 않는다. 기둥 행도 붙이지 않는다.
- 근거 보기 본문 모델을 통째로 견주는 기존 시험이 있으면 출처 줄 칸을 넣는 task 가 같은 커밋에서 기존 칸만 견주는 꼴(`toMatchObject`)로 고치고 기대값은 바꾸지 않는다.

2.8 이벤트, 결제 화면 진입점, 반환 타입

- 이벤트 코드는 바꾸지 않는다. `trait_feedback` 은 ADR-0027 대로 반응 저장·값 바꾸기 응답(`saved`)을 받은 뒤 `{ axis: traitAxisOfSource(source), value }` 로 한 번 나가고, `result_view`·`checkout_view`·`purchase_button_click` 도 ADR-0024·0027 그대로다.
- AC-epic-20261115-i2-008 시험의 결제 화면 진입점은 1증분 TASK-0d 가 쓴 `checkoutPageElement`(route 본문과 같은 요소)다.
- HTTP 응답(반응 API·결제·동의)은 바뀌지 않는다. 반환 타입에 더하는 필수 칸이 없다. `FoldedSectionModel` 문장 갈래의 `groupRuns` 와 근거 보기 모델의 `sourceNotes` 는 선택 칸이고 해당 없는 자리에는 넣지 않는다.

## 2. UXDR-0032·UXDR-0026 결정과 UX-epic-20261115-i2-01 1-1·1-2절 (사본)

UXDR-0032 결정: 판정의 출처는 지금 근거 보기 접힘 안에만, 범위 안 판정 하나에 출처 줄 하나로 밝힌다. 출처 줄은 위쪽 line 구분선 아래 글 줄들(판정 이름 → 「따른 문헌」 라벨 → 문헌 이름 → 규칙 요지, 또는 판정 이름 → 자체 해석 문장)이고 상자·배지·아이콘·색으로 문헌 판정과 자체 해석 판정을 가르지 않는다.

- 근거 보기의 위치·제목·접힘 꼴·지금 근거 글은 바꾸지 않는다. 출처 줄은 그 판정(또는 그 구획) 근거 글 끝에 붙는다.
- 글자 위계: 판정 이름 14px 700 text, 라벨 13px muted, 문헌 이름 16px 600 text, 규칙 요지와 자체 해석 문장 16px 400 text.
- 한국어 판 문헌 이름은 서명을 『』 로 묶고 장·절이나 쪽을 잇는다. 영어 판은 대조표 영어 칸의 서명을 그대로 쓴다.
- 출처 표기는 근거 보기 밖(구획 본문 문장 옆, 반응 항목, 유형 덩어리, 공유 그림, 유형 페이지, 결제 화면)에 두지 않는다.

UXDR-0026 결정: 고친 판정의 문장은 결과 화면에서 지금 그 문장이 있는 자리에 글만 바꿔 넣고, 판정이 바뀌었다는 안내를 두지 않으며, 시험이 찾을 손잡이로 모양 없는 묶음 요소 셋만 더한다. 묶음은 테두리·바탕·여백을 더하지 않는다. 안의 문장 요소는 기존 Key 를 그대로 단다(요소 하나에 Key 하나).

UX-epic-20261115-i2-01 1-1절 묶음:

| 손잡이 | 놓이는 곳 | 담는 것 |
|---|---|---|
| 성격 특징 묶음 `personality_traits` | 성격 설명 구획 본문 안 | 성격 판정(소축·유형)이 낸 특징 문장 가운데 그 문맥에서 구획 본문에 보이는 것 |
| 재물 문장 묶음 `wealth_text` | 재물 항목 문장이 지금 보이는 구획 본문 안 | 재물 판정 값에 매인 문장 |
| 사업 문장 묶음 `business_text` | 사업 항목 문장이 지금 보이는 구획 본문 안 | 사업 판정 값에 매인 문장 |

- 묶음은 그 문장이 지금 있는 자리에서 문장들을 감쌀 뿐 문장을 옮기지 않는다. 한 판정이 재물과 사업을 함께 말하면 그 문장은 `wealth_text` 하나에만 넣는다. 사업만 말하는 문장이 없는 결과에는 `business_text` 가 없다. 구획 본문이 처음 렌더에 담기고 접힌 동안 `hidden` 인 지금 규칙(UXDR-0015)을 묶음도 따른다.
- 성격 특징 묶음은 결과를 만든 브라우저에서 반응 항목으로 옮긴 앞 3~4개를 뺀 나머지, 다른 브라우저는 전부를 담는다. 나머지가 0문장이라 구획이 빠지면 없다.

UX-epic-20261115-i2-01 1-2절 출처 줄:

- 출처 줄은 범위 안 판정 하나에 하나다. 화면에 근거 보기가 하나면(예: 「어떤 계산으로 나온 결과인가요」 구획): 그 근거 글 끝에 성격 설명 → 직업 → 재물 구획 순, 구획 안에서는 문장 순서로 쌓는다.
- 출처 줄의 모양: 위쪽 line 1px 구분선과 12px 띄움 아래에 세로로 쌓은 글 줄들이다. 상자·테두리·바탕·배지·아이콘·왼쪽 색 줄을 두지 않는다. 줄 사이 4px.
  1. 판정 이름 `source_judgment`: 본문 서체 14px 700 text. 대조표 판정 이름 칸(한국어 `name`, 영어 `nameEn`).
  2. 문헌 출처가 있는 판정: 라벨 「따른 문헌」(13px muted, Key 없음) → 문헌 이름 `source_title`(16px 600 text) → 규칙 요지 `source_gist`(16px 400 text).
  3. 출처를 정하지 못한 판정: 라벨·문헌 이름·요지 대신 자체 해석 문장 `self_interpretation`(16px 400 text) 한 줄.
- 문헌을 따른 판정과 자체 해석 판정은 색이 아니라 글로 가른다. 같은 글자색·같은 크기다(DESIGN.md 화면 규칙 9). gold·split 글자와 불투명도를 쓰지 않는다.
- 각 출처 줄은 화면에 보이지 않는 판정 열쇠 속성 `data-audit-system` 을 단다.
- 영어 판은 라벨 「Source」, 자체 해석 문장은 영어 문구다.

UX-epic-20261115-i2-02: luck-deep 결제 화면은 바꾸지 않는다. 출처 줄은 이 화면에 없다. 기존 Key `ux.epic_20261104.04.product_name`·`ux.epic_20261104.04.price`·`ux.open_to_unlock.04.pay_button` 그대로다.

## 3. TC 원문 (테스트 계획 2절 사본)

공통 규칙(Key·결과 화면 문맥·GA4 대역·반응 요청)은 `context/TASK-0d.md` 2절이다.

### TC-epic-20261115-i2-001 범위 안 판정마다 근거 보기에 문헌 이름이나 자체 해석 문장이 보이고 범위 밖·기둥 판정에는 출처 줄이 없다
verifies: AC-epic-20261115-i2-001; oracle: integration

- 전제: 머리 단언: (가) `IN_SCOPE_SYSTEMS` 가 `inScopeSystems(JUDGMENT_AUDIT)` 와 같고 성격 행과 재물·사업 행이 각각 하나 이상이다. (나) 범위 안 행마다 `source` 와 `codeRule` 이 null 이 아니고, 출처 칸이 빈 행이 0개다: `literature` 면 `title`·`locator`·`gist` 의 `ko`·`en` 과 `edition` 이 빈 글이 아니고 `title.ko` 가 『 와 』 를 담으며, `none` 이면 `reason` 이 빈 글이 아니다. (다) 기둥 행의 `source` 가 null 이다. (라) 범위 안 행마다 `fixtureShowingSystem(system)` 이 null 이 아니다(null 이면 그 판정의 문장이 나오는 픽스처가 없다는 뜻이라 실패). 로캘 `ko`·`en`.
- 동작: 범위 안 행마다 그 픽스처 입력으로 새 결과를 만들고 로캘마다 `observeSourceNotes({ resultId, locale, creator: false })` 를 부른다. 같은 결과를 결과를 만든 브라우저 문맥(`creator: true`)으로도 한 번 부른다.
- 관측 결과: 범위 안 행마다 그 결과의 관측 가운데 `system` 이 그 행 열쇠인 출처 줄이 하나 이상이다. 그 줄은 `literature` 행이면 `title` 이 그 로캘 `source.title` 글을 담고 `gist` 가 그 로캘 `source.gist` 글을 담으며 `selfInterpretation` 이 null 이다. `none` 행이면 `selfInterpretation` 이 `ko` 에서 「교차운세 자체 해석」, `en` 에서 「Crossfate's own interpretation」 을 담고 `title`·`gist` 가 null 이다. `judgmentName` 이 null 이 아니면 `ko` 는 그 행 `name`, `en` 은 `nameEn` 과 같다. 문헌 이름도 자체 해석 문장도 없는 범위 안 판정이 0개다. 모든 관측에서 `system` 이 `IN_SCOPE_SYSTEMS` 밖이거나 기둥 행 열쇠인 출처 줄이 0개다. 두 브라우저 문맥의 출처 줄 목록이 같다.

### TC-epic-20261115-i2-007 대상 판정의 반응 항목에서 맞다를 저장하면 trait_feedback 이 대상 판정 축 값으로 1건 나가고 출생 입력 값이 없다
verifies: AC-epic-20261115-i2-007; oracle: widget; observes: EVT-epic-20261115-i2-01; baseline: green

- 전제: GA4 대역(동의 허용). 머리 단언: `TARGET_TRAIT_AXES` 가 비어 있지 않고 `TRAIT_AXES` 의 부분집합이며 `E2`·`E3` 를 담지 않고, `TARGET_SYSTEMS` 가운데 성격 행의 축(`subAxis` 가 있으면 그 ID, 없으면 `'type'`)을 `TRAIT_AXES` 순서로 늘어놓은 목록과 같다. L 의 결과마다 그 출생 입력(`seedLegacyResults` 반환값)으로 `pickReactionItems(buildResultReading(input, 'ko', R0))` 를 부르고 항목마다 `traitAxisOfSource(source)` 를 낸다. 축이 `TARGET_TRAIT_AXES` 안인 항목이 있는 첫 결과 r 과 그 항목 i(글과 축)를 고른다. 없으면 실패하고 메시지에 「대상 판정 축의 반응 항목이 든 픽스처가 없다(ADR-0040 2.8·N절, hypothesis 3절)」 를 싣는다.
- 동작: 결과를 만든 브라우저 문맥에서 `resultPageElement` 로 r 의 `ko` 결과 화면을 렌더하고, `ux.result_expectation_gap.03.reaction_text` 글이 i 의 글인 항목의 `reaction_yes` 를 누른 뒤 그 항목의 `reaction_saved` 가 보일 때까지 기다린다.
- 관측 결과: `trait_feedback` 이벤트가 정확히 1건이고 `axis` 가 i 의 축이며 `TARGET_TRAIT_AXES` 안이고 `value` 가 `yes` 다. 사용자 정의 매개변수 키가 정확히 `axis`·`value` 다. 모든 이벤트의 매개변수 값 가운데 r 의 생년월일(`YYYY-MM-DD`·`YYYYMMDD` 꼴)·성별 값·출생 시각(`HH:mm`)·출생지·결과 아이디와 같은 값이 0개다.

### TC-epic-20261115-i2-008 바꾸기 전 결과의 한국어 결과 화면과 luck-deep 결제 화면을 열면 result_view 와 checkout_view 가 각 1건 나간다
verifies: AC-epic-20261115-i2-008; oracle: widget; observes: EVT-epic-20261115-i2-02, EVT-epic-20261115-i2-03; baseline: green

- 전제: GA4 대역(동의 허용). L 의 첫 결과 r. 결과를 만든 브라우저 문맥.
- 동작: `resultPageElement` 로 r 의 `ko` 결과 화면을 렌더한다. `ux.epic_20261104.03.guide_button` 의 `href` 를 읽는다. 같은 결과 아이디로 결제 화면을 `checkoutPageElement`(route 본문과 같은 요소)로 `product` luck-deep·로캘 `ko`·국가 `KR`·메모리 구매 저장소·결제창 여는 호출을 기록하는 대역을 넘겨 렌더한다. 계획 진입점 `checkoutFlowScreenElement` 는 쓰지 않는다.
- 관측 결과: `guide_button` 이 1개이고 `href` 의 경로가 `/result/<r>/checkout` 으로 끝난다. 결제 화면의 `ux.epic_20261104.04.product_name` 이 보인다. 이벤트가 `result_view` 1건과 `checkout_view` 1건이고 그 순서다. `result_view` 의 사용자 정의 매개변수 키가 `type_key`·`type_changed` 이고 `checkout_view` 는 `product` 하나이며 값이 `luck-deep` 이다.

### TC-epic-20261115-i2-009 luck-deep 결제 화면에서 구매 버튼을 누르면 purchase_button_click 이 1건 나간다
verifies: AC-epic-20261115-i2-008; oracle: widget; observes: EVT-epic-20261115-i2-04; baseline: green

- 전제: TC-epic-20261115-i2-008 과 같은 문맥과 결제 화면 렌더. GA4 대역(동의 허용).
- 동작: 결제 화면의 동의 칸을 확인하고 `ux.open_to_unlock.04.pay_button` 을 한 번 누른다.
- 관측 결과: `purchase_button_click` 이 1건이고 사용자 정의 매개변수가 `product` 하나이며 값이 `luck-deep` 이다. 결제창 대역이 1번 불렸다. 결제 완료는 보지 않는다.

## 4. S4a 가 Source 에서 본 화면 자리 (2026-11-18)

- 근거 보기: `apps/web/app/[locale]/result/[id]/page.tsx` 의 `customSectionBodies.cross_compare`(접힌 구획 `cross_compare`, 제목 `ui.result.howSummary`). 본문은 `howBody` 글, `BirthPlaceRow`, `systemSummaries(readings, locale)` 줄들이다. 화면에 근거 보기가 하나라 이 본문 끝에 출처 줄을 쌓고 `showJudgmentName: true` 로 부른다.
- 구획 본문: `apps/web/components/result-layout/ResultBody.tsx` 가 `FoldedSectionModel` 의 `sentences` 를 인라인으로 `section_sentence` `<p>` 로 그린다. 별도 구획 본문 컴포넌트가 없다(1증분 확인 A11).
- 조립: `apps/web/server/result-view/assemble.ts` 의 `assembleResultBody` 가 성격 구획(`personality_features`)을 `reading.personality.features.slice(items.length)` 와 `others` 로, 나머지 구획을 `reading.sections` 로 만든다. 문장 출처(`ReadingSentence.source`)는 `sentences` 를 글로 바꿀 때 버려지므로 `groupRuns` 와 `sourceNotes` 는 그 전에 계산한다.
- 직업 구획 id `domain_d`, 재물 구획 id `domain_b`(`result-reading.ts` `DOMAIN_SECTION_IDS`).
