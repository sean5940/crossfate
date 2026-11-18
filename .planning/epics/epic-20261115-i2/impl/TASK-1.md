<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: epic-20261115-i2
task-id: TASK-1
input-docs:
  - .planning/epics/epic-20261115-i2/brief.md
  - .planning/epics/epic-20261115-i2/tasks/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 근거 보기 끝에 범위 안 판정마다 출처 줄을 붙이고 구획 본문의 범위 안 판정 문장을 모양 없는 묶음 셋으로 감싼다

## 판정 요약

- 만드는 것: (1) `sourceNotesFor` 를 채워 범위 안 판정마다 출처 줄 모델을 낸다. (2) 결과 화면 근거 보기(`cross_compare`) 본문 끝에 `SourceNote` 서버 컴포넌트로 출처 줄을 붙인다. (3) `sentenceGroupRuns` 를 채우고 구획 본문이 성격 특징·재물·사업 문장 구간을 `<div data-ux-key=… className="contents">` 로 감싼다. 화면 batch 는 3(묶음)과 5(출처 줄)이다. 판정 규칙·문장·대조표는 고치지 않는다.
- 지금 판정할 것:
  1. task V2 와 다르게 가는 사실이 있다. V2 는 TC-007 통과를 요구하지만 이 증분은 대상 판정 0개(TASK-0a 결정 ADR-0040 N절)라 `TARGET_TRAIT_AXES` 가 빈 목록이다. TC-007 은 머리 단언에서 실패한다(`test/acceptance/epic-20261115-i2/trait-feedback.test.tsx` 71~74행 TASK-0d 판정 요약 결정 (3)). 이 task 는 `packages/` 를 못 고치므로 TC-007 을 green 으로 만들 수 없다. 워커는 V2 를 「TC-008·009 통과 TC-007 은 base 와 같은 머리 단언 실패(회귀 아님)」 로 읽는다.
  2. 스펙이 침묵한 상태 하나를 기본값으로 정했다. ko·en 밖 로캘(ja·th 등)에서는 출처 줄을 내지 않는다. 라벨·자체 해석 문장·대조표 영어 칸이 ko·en 뿐이고 UX-01 명세도 ko·en 상태까지만 있다.
  3. 인수 골든(`__golden__/*.html`)은 이 PR 로 깨진다. 다시 뽑을지는 Product `pipeline.yaml` 의 `owns.qa.snapshots` glob 이 정하는데 워커는 그 파일을 못 읽는다. task N절 규칙을 그대로 따른다(5절 R5).
- 남은 위험: 골든 재생성 권한 불명(R5). `sentenceGroupRuns` 의 성격 특징 구간 정의를 UX-01 1-1절 문장으로만 옮겼다(R2). `literature` 갈래 출처 줄은 지금 데이터에 행이 0개라 인수 시험이 못 돈다(단위 시험이 합성 행으로 받는다 R3).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 이 task 는 「대상 판정 0개」 상태에서 일한다(TASK-0a). 범위 안 15행(`axis:A1`~`A4`·`domain:A`·`axis:B1`~`B4`·`domain:B`·`axis:D1`~`D4`·`domain:D`)이 모두 `source.kind: 'none'` 이라 출처 줄은 전부 자체 해석 갈래로 나온다. 코드는 `literature` 갈래도 구현한다(대조표가 나중에 채워지면 그대로 선다).
- A2: 근거 보기 단위 결론. TASK-0a 확인 기록(`impl/TASK-0a.md` 4절 「근거 보기 단위」)은 S4a 와 같게 결과 화면의 근거 보기를 접힌 구획 `cross_compare` 하나로 적었다. 다른 단위는 적지 않았다. 컴포넌트 이름은 `SourceNote` 이고 모델 칸은 `FoldedSectionModel` 의 `custom` 갈래 `sourceNotes?` 다(TASK-0a 가 이미 더했다). 그래서 `sourceNotesFor` 는 화면당 한 번 부르고 `showJudgmentName: true` 다. 구획마다 근거 보기가 없어 구획별 호출은 없다.
- A3: 출처 줄에 쓸 문장 목록(ADR-0040 2.7 의 「그 근거 보기가 다루는 문장들」). `ReadingSentence.source` 를 글로 바꾸며 버리는 지점은 `assemble.ts` 의 `assembleResultBody` 다(성격 구획은 129~132행 나머지 구획은 142행의 `.map((s) => s.text)`). 출처 줄은 그 map 앞의 `reading` 에서 계산한다. `sourceNotesFor` 에 넘기는 목록은 아래 순서로 이은 평평한 배열이다.
  1. 성격 설명: `[...reading.personality.features, ...reading.personality.others]` 전부. 반응 항목으로 옮긴 앞 3~4개를 빼지 않는다. 뺀 목록을 쓰면 만든 브라우저와 다른 브라우저의 출처 줄이 달라져 TC-001 「두 브라우저 문맥 목록이 같다」 가 깨진다.
  2. 직업: `reading.sections` 에서 `id === "domain_d"` 이고 `kind === "sentences"` 인 구획의 `sentences`.
  3. 재물: 같은 방식으로 `id === "domain_b"`.

  이 순서가 곧 「성격 설명 → 직업 → 재물 구획 구획 안 첫 문장 순」이다. 함수가 구획을 모르므로 호출 쪽이 이은 순서가 구획 순서다. 함수는 입력 순서의 첫 등장 순으로 판정마다 한 번만 낸다. ADR 6절 시그니처의 `options.sectionOrder` 는 타입에 남기고 쓰지 않는다(`ReadingSentence` 에 구획 id 가 없다). 다른 구획(`cautions` 의 `axis:B1_split` 등)은 넘기지 않는다. 소축·영역 문장은 `packages/narrate/src/profile.ts` 269~284행(`items = verdicts.filter(v => v.axis.domain === d.id)`)이 영역별로 뽑아 A 는 성격 구획에 D 는 직업 구획에 B 는 재물 구획에만 나온다.
- A4: 기존 Key 함수(코드에서 확인). `fixedJudgmentUxKey(element: FixedJudgmentGroup): string` 은 `ux.epic_20261115_i2.01.<element>` 를 낸다. `sourceNoteUxKey(element: SourceNoteElement): string` 과 `AUDIT_SYSTEM_ATTR = "data-audit-system"` 도 같은 파일 `apps/web/components/result-layout/ux-key.ts` 에 있다. 재물·사업 고르기는 `fieldItemOf(source: SentenceSource, audit = JUDGMENT_AUDIT): "wealth" | "business" | null` 이다(`apps/web/server/result-view/fixed-judgments.ts` 판정 값이 행 `values` 에 들 때만 값을 낸다). `FixedJudgmentGroup = "personality_traits" | "wealth_text" | "business_text"` 는 assemble.ts 에 있다. 대응은 wealth → `wealth_text` business → `business_text` 다. 한 문장은 출처가 하나라 `fieldItemOf` 도 하나만 낸다. 재물과 사업을 함께 말하는 문장도 행 영역이 wealth 하나라 `wealth_text` 하나에만 든다.
- A5: `sentenceGroupRuns(sentences, { personalityFeatureCount })` 규칙. 문장마다 묶음 하나나 없음을 정한다. (가) 위치가 `personalityFeatureCount` 미만이면 `personality_traits` 다(성격 설명 구획 앞쪽 특징 문장. 개수는 `reading.personality.features.length - items.length`). (나) 아니면 `fieldItemOf(source)` 결과를 위 대응으로 옮긴다. (다) 묶음이 같고 이웃한 문장을 `[start, end)` 연속 구간 하나로 합친다. 묶음 없는 문장이 끼면 구간이 갈린다. 호출은 성격 구획 `{ personalityFeatureCount: features.length - items.length }` 와 그 밖 구획 `{ personalityFeatureCount: 0 }` 다. 결과가 비면 구획 모델에 `groupRuns` 키를 넣지 않는다(「묶음 없는 구획에는 넣지 않는다」).
- A6: `sourceNotesFor` 의 범위 안 판정은 `auditRowOf(auditSystemOf(source) audit)` 가 null 이 아니고 `area !== "pillars"` 이고 `source !== null` 인 행이다(`inScopeSystems` 와 같은 뜻). 세 번째 인자 뒤에 선택 인자 `audit = JUDGMENT_AUDIT` 를 더한다(`fieldItemOf` 와 같은 꼴). ADR 6절 시그니처와 호환되고 단위 시험이 합성 `literature` 행을 넣을 수 있다.
- A7: 출처 줄 모델 값. `literature` 는 `title` 을 `${source.title[locale]} ${source.locator[locale]}` 로 낸다(서명과 장·절을 공백으로 잇는다. 인수 시험은 `title` 이 `source.title[locale]` 글을 포함하는지만 본다). `gist` 는 `source.gist[locale]` 이다. `judgmentName` 은 `showJudgmentName` 이 참이면 ko `row.name` en `row.nameEn` 이고 거짓이면 null 이다. 라벨과 자체 해석 문장은 모델에 넣지 않는다. `SourceNote` 가 `apps/web/i18n/epic-20261104-result.json` 의 `ko|en.sourceNote.label`·`selfInterpretation` 을 읽는다(TASK-0a 가 둠 글은 UX-01 3절 그대로).
- A8: 새 화면 컨테이너 대안 판단은 해당 없음이다. 새 라우트·모달·시트가 없고 기존 접힌 구획 `cross_compare` 본문 안에 줄을 더한다(UXDR-0032 「근거 보기의 위치·제목·접힘 꼴은 바꾸지 않는다」).

**TC-001 이 실제로 보는 것** (`integration_test/acceptance/epic-20261115-i2/source-notes.test.ts` 와 도움 `apps/web/test-support/source-note-screen.ts` 의 `observeSourceNotes` 를 읽어 확인했다)

- 렌더: `resultPageElement(locale resultId)` 를 `renderToReadableStream` 으로 서버 렌더하고 `stream.allReady` 뒤 HTML 문자열을 jsdom 으로 연다. 클라이언트 실행이 없으므로 처음 렌더 HTML 에 출처 줄이 있어야 한다. 접힌 근거 보기는 `FoldedSectionList` 가 본문을 `hidden` 속성만 붙여 DOM 에 남긴다. 그래서 `hidden` 본문 안이어도 읽힌다. 클라이언트에서만 그리면 red 다(UXDR-0015).
- 읽는 것: `[data-ux-key="ux.epic_20261115_i2.01.source_note"]` 요소마다 `data-audit-system` 속성(행 열쇠 예 `axis:A1`)과 그 요소 안 `querySelector` 로 찾은 `source_judgment`·`source_title`·`source_gist`·`self_interpretation` Key 요소의 `textContent.trim()` 이다. 요소가 없으면 null 이다.
- 단언(범위 안 행마다 `fixtureShowingSystem(system)` 픽스처로 시험 D1 에 새 결과를 넣고 로캘 `ko`·`en` 다른 브라우저 `creator: false` 로 읽는다):
  - 그 행 열쇠인 출처 줄이 하나 이상 있어야 한다. 없으면 「그 판정의 출처 줄이 없다」 이고 지금 15행 × ko·en = 30건 실패다(TASK-0d 자가검증 기록).
  - `none` 행은 `self_interpretation` 글이 ko 에서 「교차운세 자체 해석」 en 에서 「Crossfate's own interpretation」 을 포함해야 한다. `source_title`·`source_gist` Key 요소는 없어야 한다(둘 null). 그래서 자체 해석 갈래에 제목·요지 요소를 두면 안 된다. 라벨 `<p>` 는 Key 가 없어 관측에 안 잡히지만 자체 해석 갈래에는 라벨도 두지 않는다.
  - `literature` 행은 `source_title` 이 `source.title[locale]` 을 `source_gist` 가 `source.gist[locale]` 을 포함해야 한다. `self_interpretation` 요소는 없어야 한다.
  - `source_judgment` 요소가 있으면 글이 ko `row.name` en `row.nameEn` 과 정확히 같아야 한다. 이 화면은 `showJudgmentName: true` 라 늘 있다.
  - `data-audit-system` 이 `IN_SCOPE_SYSTEMS` 밖이거나 기둥 행 열쇠인 출처 줄은 0개여야 한다.
  - 같은 결과를 `ko`·`creator: true` 로 읽은 관측 목록(객체 전체 `JSON.stringify`)이 `ko`·`creator: false` 와 같아야 한다. 문서 순서까지 같아야 하므로 모델이 브라우저에 무관해야 한다(A3).
- 로캘별 값. ko 는 라벨 「따른 문헌」 자체 해석 「이 풀이는 이름 있는 명리 문헌에서 규칙을 찾지 못해 교차운세 자체 해석을 따랐어요.」 판정 이름 `name`(예 「획득 경로」)이다. en 은 라벨 「Source」 자체 해석 「We couldn't find a rule for this reading in a named saju text, so it follows Crossfate's own interpretation.」 판정 이름 `nameEn`(예 「Way of earning」)이다. en 판은 `englishConfigModule` 대체로 열려 `reading.locale === "en"` 이다.
- 이 TC 는 묶음 Key 를 보지 않는다. 묶음은 TC-004 몫(TASK-2)이다. 이 task 의 묶음은 단위·위젯 시험과 V3 로 받는다.

**모양(UX-01 1-2절을 DESIGN.md 토큰과 프로젝트 Tailwind 클래스로 옮긴 안)**

토큰은 `apps/web/app/globals.css` `@theme` 의 `--color-text`·`--color-muted`·`--color-line` 이다. 기존 컴포넌트가 `text-[var(--color-muted)]` 꼴로 쓴다. 상자·테두리(위 선 하나만 예외)·배지·아이콘·색 구분·gold·split·불투명도를 쓰지 않는다. `ui_lint.py` 가 잡는 raw hex·`rgb(`·`...`·영문 대문자 라벨을 코드에 쓰지 않는다.

| 요소 | Key | 클래스 | 근거 |
|---|---|---|---|
| 바깥 | `source_note` + `data-audit-system` | `space-y-1 border-t border-[var(--color-line)] pt-3` | 위 1px line 과 12px 띄움(`pt-3`) 줄 사이 4px(`space-y-1`). 위쪽 간격은 부모 본문의 `space-y-2` 가 낸다 |
| 판정 이름 | `source_judgment` | `text-sm font-bold text-[var(--color-text)]` | 14px 700 text |
| 라벨 | 없음 | `text-[13px] text-[var(--color-muted)]` | 13px muted(같은 본문의 `howBody` 가 쓰는 값) |
| 문헌 이름 | `source_title` | `text-base font-semibold break-words text-[var(--color-text)]` | 16px 600 text |
| 규칙 요지 | `source_gist` | `text-base font-normal text-[var(--color-text)]` | 16px 400 text |
| 자체 해석 | `self_interpretation` | `text-base font-normal text-[var(--color-text)]` | 16px 400 text 요지와 같은 크기·색 |

각 줄은 `<p>` 이고 바깥은 `<div>` 다. 라벨 `<p>` 에는 `data-ux-key` 를 달지 않는다.

**묶음 감싸기와 간격 주의**

- Key 와 꼴은 `<div data-ux-key={fixedJudgmentUxKey(run.group)} className="contents">` 다. 안의 `<p data-ux-key={resultUxKey("02" "section_sentence")}>` 는 그대로 둔다(요소 하나에 Key 하나).
- 기존 컨테이너 `space-y-2 pb-4` 는 `display: contents` 자식에게 간격을 주지 못한다. margin 이 박스 없는 요소에 안 걸리고 안쪽 `<p>` 는 컨테이너의 직계 자식이 아니다. 그래서 묶음 구간이 있는 구획만 컨테이너를 `flex flex-col gap-2 pb-4` 로 바꾼다(`gap-2` 는 8px 로 `space-y-2` 와 같고 contents 자식의 안쪽 문장이 flex 항목이 된다). 묶음이 없는 구획은 `space-y-2 pb-4` 그대로라 HTML 이 바뀌지 않는다.
- 이 추출 컴포넌트가 ADR 6절의 `SectionSentences` 다(`apps/web/components/result-layout/SectionSentences.tsx` 신규 훅 없음).

**렌더 골든 위험 경로**(경로만 찾았다 돌리지 않았다). 결과 화면 전체 HTML 을 `toMatchFileSnapshot` 으로 견주는 시험과 골든은 아래와 같다.

- `test/acceptance/fortune-calendar/golden-closed-phase.test.tsx` → `test/acceptance/fortune-calendar/__golden__/result-r-x.closed.html` (TC-fortune-calendar-025).
- `test/acceptance/fortune-calendar/golden-non-korean.test.tsx` → `__golden__/{en·ja·zh-hant·zh-hans·th·vi·id·ar}.result.html` (TC-fortune-calendar-050 이고 051 은 같은 파일을 읽는다).
- `test/acceptance/seo-geo-aeo/golden-private.test.ts` → `__golden__/private-result.ko.html` (TC-seo-geo-aeo-010).
- 영향 없다고 본 것: `test/acceptance/result-expectation-gap/paid-slot-golden.test.ts`(`01.paid_slot` 자식 조각만 견줌) `selection-golden.test.ts`(문장 JSON) `seo-geo-aeo/golden-body-text.test.ts`(결과 화면 텍스트 골든 없음).
- 근거: 성격·재물·직업 구획 본문에 묶음 `div` 와 컨테이너 클래스가 더해진다. en 골든에는 근거 보기 출처 줄도 더해진다. ko·en 밖 로캘 골든은 묶음만 깨진다(출처 줄 없음). 엔지니어가 다시 뽑은 같은 골든을 QA 소유 때문에 되돌린 이력이 있다(git `3fa59260`).

## 2. 영향 파일

기존 경로는 모두 Read 로 실재를 확인했다. 신규 4개는 만들 경로다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/result-view/source-notes.ts` | 수정 | `sourceNotesFor` 를 채운다(스텁 → 구현 선택 인자 `audit` 추가) | read |
| `apps/web/server/result-view/assemble.ts` | 수정 | `sentenceGroupRuns` 구현 `FoldedSectionModel` 문장 갈래의 `groupRuns?` 조립에서 구획별 `groupRuns` 계산 `cross_compare` 의 `sourceNotes` 계산 | read |
| `apps/web/components/result-layout/SectionSentences.tsx` | 신규 | `ResultBody` 인라인 문장 목록을 뽑고 묶음 `div` 를 감싼다(ADR 6절 `SectionSentences`) | read |
| `apps/web/components/result-layout/ResultBody.tsx` | 수정 | 인라인 `<div className="space-y-2 pb-4">…` 를 `SectionSentences` 호출로 바꾼다 | qmd, read |
| `apps/web/components/result-layout/SourceNote.tsx` | 수정 | 스텁(`null`)을 출처 줄 렌더로 채운다 | read |
| `apps/web/app/[locale]/result/[id]/page.tsx` | 수정 | `customSectionBodies.cross_compare` 끝에 모델의 `sourceNotes` 로 `SourceNote` 를 붙인다 | qmd, read |
| `apps/web/server/result-view/__tests__/assemble.test.ts` | 수정 | 86행 `toEqual` 을 `toMatchObject` 로 전환(기대값 그대로) 후 `groupRuns`·`sourceNotes` 연결 시험을 더한다 | read |
| `apps/web/server/result-view/__tests__/source-notes.test.ts` | 신규 | `sourceNotesFor` 순서·중복·범위 밖 제외·이름 노출 단위 시험 | read |
| `apps/web/server/result-view/__tests__/sentence-group-runs.test.ts` | 신규 | `sentenceGroupRuns` 구간 경계와 `fieldItemOf` 재물·사업 구간 단위 시험 | read |
| `apps/web/components/result-layout/__tests__/ResultBody.test.tsx` | 수정 | 묶음 `div` 렌더·문장 순서·`hidden` 보존·묶음 없을 때 컨테이너 불변 시험을 더한다 | read |
| `apps/web/components/result-layout/__tests__/SourceNote.test.tsx` | 신규 | 자체 해석·문헌·이름 숨김·en 라벨의 마크업 시험 | read |
| `apps/web/test-support/__tests__/adr-0033-exports.test.ts` | 수정 | 표의 `sentenceGroupRuns` 상태 글자 「스텁」을 「실제」로 바꾼다(export 줄 검사는 그대로) | read |
| `apps/web/test-support/__tests__/adr-0040-exports.test.ts` | 수정 | 표의 `sourceNotesFor`·`SourceNote` 상태 글자 「스텁」을 「실제」로 바꾼다 | read |

**손대지 말 것**: `packages/**`(대조표·판정·문장). `apps/web/lib/analytics/**`. `apps/web/test-support/__fixtures__/**`(V3 의 diff 가 비어야 한다). `apps/web/server/result-view/fixed-judgments.ts`·`apps/web/components/result-layout/ux-key.ts`·`apps/web/i18n/epic-20261104-result.json`(TASK-0a 가 채운 값을 읽기만 한다). `apps/web/server/result-view/section-groups.ts`(`{ ...section }` 전개라 `groupRuns` 가 그대로 지나간다). `apps/web/components/result-layout/FoldedSectionList.tsx`. `reaction-items.ts`·`pickReactionItems`·`RESULT_BODY_CHILD_ORDER`·`result-reading.ts`. 인수 시험과 `source-note-screen.ts`(QA 소유). 골든 파일(R5 규칙 밖에서는 건드리지 않는다). `cross_compare` 의 `howBody`·`BirthPlaceRow`·`systemSummaries` 줄.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 출처 줄 모델 `sourceNotesFor` | `apps/web/server/result-view/source-notes.ts` `apps/web/server/result-view/__tests__/source-notes.test.ts` | 판정 순서와 null 빈값이 걸린 batch 라 새 시험 `source-notes.test.ts` 를 쓴다. 첫 등장 순·같은 판정 1회·범위 밖(`axis:E2` 등)과 기둥 합성 행 제외·`showJudgmentName` 거짓이면 이름 null·ko `name` 과 en `nameEn`·합성 `literature` 행의 `title`·`gist` ko·en·빈 입력을 단언한다. `corepack pnpm test apps/web/server/result-view/__tests__/source-notes.test.ts` |
| 2 | 묶음 모델 `sentenceGroupRuns` 와 `groupRuns` 칸 | `apps/web/server/result-view/assemble.ts` `apps/web/server/result-view/__tests__/assemble.test.ts` `apps/web/server/result-view/__tests__/sentence-group-runs.test.ts` `apps/web/test-support/__tests__/adr-0033-exports.test.ts` | 경계값과 판정 순서 batch 라 새 시험 `sentence-group-runs.test.ts` 를 쓴다. `personalityFeatureCount` 0·중간·문장 수 초과 경계. 성격 구간 `[0 N)`. `fieldItemOf` 재물·사업 구간. 묶음 없는 문장이 구간을 가름. 한 문장이 한 구간에만 듦. `axis:B1_split`(행 값 밖)은 묶지 않음. 빈 결과. `assemble.test.ts` 는 86행 `toEqual` 을 `toMatchObject` 로 바꾸고(기대값 그대로) `groupRuns` 연결 시험을 더한다(만든 브라우저 6특징이면 `[{personality_traits 0 2}]` 다른 브라우저면 `[0 6)` 남은 특징 0이면 키 없음). 단위 시험 두 파일과 adr-0033 시험을 돌린다 |
| 3 | [화면] 구획 본문 묶음 `div` | `apps/web/components/result-layout/SectionSentences.tsx` `apps/web/components/result-layout/ResultBody.tsx` `apps/web/components/result-layout/__tests__/ResultBody.test.tsx` | 화면 동작 판정(조건부 렌더) batch 라 `ResultBody.test.tsx` 에 더한다. `groupRuns` 가 있는 문장 구획에서 묶음 Key `div`(class `contents`)가 있고 안에 해당 `section_sentence` 만 순서대로 든다. 묶음 밖 문장 순서·글·`section_body` 의 `hidden` 은 그대로다. 같은 묶음 구간이 둘이면 `div` 둘이다. `groupRuns` 없는 구획은 `div` 가 없고 컨테이너 class 가 `space-y-2 pb-4` 다. 이 batch 부터 결과 화면 HTML 에 묶음이 보인다 |
| 4 | 근거 보기 모델 `sourceNotes` 연결 | `apps/web/server/result-view/assemble.ts` `apps/web/server/result-view/__tests__/assemble.test.ts` | 판정 순서와 null 빈값 batch 라 `assemble.test.ts` 에 더한다. `cross_compare` 에만 `sourceNotes` 가 붙고 성격 → `domain_d` → `domain_b` 순이다. 만든 브라우저와 다른 브라우저(`isCreator` 두 값)의 결과가 같다. `reading.locale` 이 `ja` 면 키가 없다. 범위 안 문장이 없으면 키가 없다. 다른 custom 구획은 그대로다. `corepack pnpm test apps/web/server/result-view` |
| 5 | [화면] 근거 보기 출처 줄 | `apps/web/components/result-layout/SourceNote.tsx` `apps/web/components/result-layout/__tests__/SourceNote.test.tsx` `apps/web/app/[locale]/result/[id]/page.tsx` `apps/web/test-support/__tests__/adr-0040-exports.test.ts` | 화면 동작 판정 batch 라 새 시험 `SourceNote.test.tsx` 를 쓴다. 자체 해석 갈래(바깥 Key 와 `data-audit-system`·`source_judgment`·`self_interpretation` 이 있고 `source_title`·`source_gist`·라벨은 없다). 문헌 갈래(라벨 「따른 문헌」·`source_title`·`source_gist` 가 있고 라벨 요소에 Key 가 없고 `self_interpretation` 이 없다). `judgmentName` null 이면 `source_judgment` 가 없다. en 라벨 「Source」와 영어 자체 해석. 클래스 위계(14px 700·13px muted·16px 600·16px 400). `corepack pnpm test integration_test/acceptance/epic-20261115-i2/source-notes.test.ts` 로 TC-001 green 을 본다. 이 batch 부터 출처 줄이 보인다 |

batch 크기는 파일 수 2·4·3·2·4 이고 줄 수는 각 200 안쪽으로 본다(가장 큰 것은 batch 2 의 시험 두 파일). 넘으면 시험 파일을 따로 커밋으로 가른다. 위젯 신설(`SectionSentences`·`SourceNote`)과 그 배치는 같은 batch 에 있다(3과 5).

## 4. 검증 매핑

게이트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261115-i2` 래퍼로만 돈다. 개별 명령으로 직접 돌린 결과를 게이트 결과로 적지 않는다. 아래 `corepack pnpm test …` 명령은 batch 중간 확인용이다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 5 | integration | `corepack pnpm test integration_test/acceptance/epic-20261115-i2/source-notes.test.ts`. 머리 (가)~(라)와 Key 단언은 이미 통과하고 본문 관측의 ko·en 30건이 풀린다. 15행 모두 자체 해석이라 `self_interpretation` 에 「교차운세 자체 해석」·「Crossfate's own interpretation」 이 있고 `judgmentName` 이 ko `name` 과 en `nameEn` 이다. 범위 밖 출처 줄은 0개이고 두 브라우저 목록이 같다 | `corepack pnpm test integration_test/acceptance/epic-20261115-i2/source-notes.test.ts` 에서 TC-epic-20261115-i2-001 이 통과한다(범위 안 판정마다 ko·en 출처 줄이 있고 범위 밖·기둥 출처 줄이 0개이며 두 브라우저 문맥이 같다). |
| V2 | 5 | widget | `corepack pnpm test test/acceptance/epic-20261115-i2/trait-feedback.test.tsx test/acceptance/epic-20261115-i2/checkout-view.test.tsx test/acceptance/epic-20261115-i2/purchase-click.test.tsx`. TC-008(`result_view`·`checkout_view` 각 1건과 `guide_button` href)과 TC-009(`purchase_button_click`)은 이 task 전후로 green 이다. TC-007 은 대상 판정 0개라 머리 단언(`TARGET_TRAIT_AXES` 비어 있음)에서 base 와 같은 메시지로 실패하고 이 task 가 풀 수 없다(판정 요약 1) | `corepack pnpm test test/acceptance/epic-20261115-i2/trait-feedback.test.tsx test/acceptance/epic-20261115-i2/checkout-view.test.tsx test/acceptance/epic-20261115-i2/purchase-click.test.tsx` 에서 TC-epic-20261115-i2-007·008·009 가 통과한다(`baseline: green` 보존). |
| V3 | 1·2·3·4·5 | unit | `corepack pnpm test apps/web/server/result-view apps/web/components/result-layout` 가 통과하고 건너뜀이 0 이다. 안에서 `source-notes.test.ts`(순서·중복 없음·범위 밖 제외)와 `sentence-group-runs.test.ts`(성격 특징 구간·`fieldItemOf` 재물·사업 구간)가 돈다. `ResultBody.test.tsx`·`SourceNote.test.tsx`·`assemble.test.ts` 가 렌더·연결 쪽을 받는다 | `corepack pnpm test apps/web/server/result-view apps/web/components/result-layout` 가 통과하고 건너뜀이 0 이다. 그 안에 `sourceNotesFor`(순서·중복 없음·범위 밖 제외)와 `sentenceGroupRuns`(성격 특징 구간·`fieldItemOf` 재물·사업 구간) 단위 시험이 돈다. `git diff --stat epic/epic-20261115-i2 -- packages apps/web/lib/analytics apps/web/test-support/__fixtures__` 출력이 비어 있다(판정·대조표·이벤트·기준을 고치지 않는다). |
| V3 | 5 | static | `git diff --stat epic/epic-20261115-i2 -- packages apps/web/lib/analytics apps/web/test-support/__fixtures__` 출력이 빈 것을 PR 직전에 확인한다(V3 가 이름 붙인 명령 그대로) | V3 위 문구의 마지막 문장 |
| V4 | 5 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261115-i2` 가 다섯 명령(install·test·typecheck·lint·build) green 이다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력에 바꾼 `.tsx`(`SourceNote.tsx`·`SectionSentences.tsx`·`ResultBody.tsx`·`page.tsx`)의 줄이 없다. 이 네 파일이 base 에서 이미 낸 줄이 있으면 base 출력과 견줘 이 PR 이 더한 줄이 0 인 것을 PR 본문에 적는다(`__tests__` 는 스캔 제외) | CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력에 이 PR 이 바꾼 `.tsx` 파일의 줄이 없다. |
| V5 | 5 | integration | `corepack pnpm test test/acceptance integration_test/acceptance` 를 돌려 base(`origin/epic/epic-20261115-i2`) 실패 목록과 견준다. 이 에픽 밖 실패는 파일·시험 이름별로 PR 본문에 적는다. 렌더 스냅숏(2절 골든 목록)이면 5절 R5 대로 하고 스냅숏이 아닌 시험 본문 실패면 고치지 않고 목록을 적어 `BLOCK_REASON=needs_test_fix` 로 끝낸다 | 앞 에픽 인수 시험(`corepack pnpm test test/acceptance integration_test/acceptance`)을 돌려 이 에픽 밖 실패를 PR 본문에 파일·시험 이름별로 적는다. 렌더 스냅숏(`__golden__/*.html`·`*.txt`)이면 N절 「렌더 스냅숏」 대로 하고 스냅숏이 아닌 시험 본문 실패면 고치지 않고 목록을 적어 `BLOCK_REASON=needs_test_fix` 로 끝낸다. |

## 5. 리스크·트레이드오프

- R1 fan-in(graphify skip 사유: 이 worktree 에 `.planning/graphify-out/graph.json` 이 없다. 대신 Grep 으로 확인했다). `assembleResultBody` 운영 caller 는 `apps/web/app/[locale]/result/[id]/page.tsx` 하나다. 시험 caller 는 `assemble.test.ts` 외 인수 시험 여럿이다(`integration_test/acceptance/epic-20261104/task5-result.test.ts`·`integration_test/acceptance/result-expectation-gap/page-order.test.ts`·`test/acceptance/ad-open-global/task2-panel.test.tsx`). `FoldedSectionModel` 은 `assemble.ts` 와 `section-groups.ts` 만 쓴다. `ResultBody` 운영 caller 는 page 하나다. 이 변경은 반환 타입에 선택 칸(`groupRuns?`·`sourceNotes?`)만 더하고 `sectionGroups` 가 `{ ...section }` 을 전개해 값을 그대로 넘긴다. caller 가 5 이하라 batch 분할이나 호환 전략이 따로 필요 없다. `sourceNotesFor` 와 `SourceNote` 는 이 task 전에 운영 caller 가 없었다.
- R2 `personality_traits` 정의. UX-01 1-1절 「성격 판정이 낸 특징 문장 가운데 그 문맥에서 구획 본문에 보이는 것」 을 「성격 구획의 앞쪽 특징 문장 `[0 personalityFeatureCount)`」 로 옮겼다. `others` 의 영역 제목줄·설명·갈림 덧붙임은 특징이 아니라 묶지 않는다. 대응은 단위 시험이 경계를 고정하는 것이다. TC-002·004 가 TASK-2 에서 처음 돌 때 이 정의 어긋남을 먼저 의심한다.
- R3 `literature` 갈래는 지금 대조표 행이 0개라 인수 시험이 못 돌린다. 대응은 합성 행(`audit` 선택 인자에 실제 행을 복제하고 `source` 만 바꾼 것)으로 `source-notes.test.ts` 와 `SourceNote.test.tsx` 가 받는 것이다.
- R4 컨테이너 클래스 변경(`space-y-2` → `flex flex-col gap-2`). 묶음 구간이 있는 구획만 바뀌고 간격 8px 은 같다. 대응은 `ResultBody.test.tsx` 가 두 갈래를 고정하는 것이다. 브라우저 모양은 `/result/<id>` 를 375·1280 에서 열어 문장 간격이 변하지 않았는지 사람이 보는 보조 확인이다(게이트로 세지 않는다).
- R5 앞 에픽 렌더 골든(1절 「렌더 골든 위험 경로」 10개 파일)이 묶음 `div`·클래스·en 출처 줄로 깨진다(결정적). 재생성은 Product `pipeline.yaml` 의 `owns.qa.snapshots` glob 이 그 파일을 포함할 때만 이 PR 이 한다(ADR-0054 task N절). 워커는 그 파일을 못 읽는다. 규칙은 둘이다. (a) 하네스가 워커 기동 프롬프트나 PR 검증 결과(`foreign_owned`)로 glob 포함을 알려 주면 해당 시험 파일을 `vitest -u` 로 다시 뽑고 시험 코드는 그대로 둔다. (b) 알리지 않았거나 포함하지 않으면 골든을 고치지 않고 깨진 파일·시험 이름 목록을 PR 본문에 적어 `BLOCK_REASON=needs_test_fix` 로 끝낸다. 되돌려진 선례(`3fa59260`)가 있어 (b) 를 기본으로 본다.
- R6 인수 경로는 typecheck·lint 범위 밖이다. 이 task 는 인수 시험을 안 고치므로 영향이 없다.
- R7 출처 줄은 처음 렌더 HTML 에 들어가야 한다(UXDR-0015). `SourceNote` 에 `"use client"`·`useEffect`·상태를 쓰지 않는다. `page.tsx` 가 서버에서 JSX 로 만들어 `customSectionBodies.cross_compare` 에 넣는다(기존 본문과 같은 경로).
- R8 영어 문헌 제목의 모양은 대조표 데이터 몫이다. 모델은 `source.title[locale]` 을 그대로 쓴다.

## 6. 자가검증 기록

(batch 마다 아래에 적는다)

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V3 일부 충족(batch 1 몫) · unit `apps/web/server/result-view/__tests__/source-notes.test.ts` 8건 green(`gate_verify.sh --only`, `GATE_PARTIAL_RESULT=green`). V1·V2·V4·V5 는 batch 5 몫이라 이 batch 에서 안 돌렸다. 전체 게이트는 batch 2 끝에서 한 번 돈다 | skip: 이 worktree 에 `.planning/graphify-out/graph.json` 이 없다(get_neighbors 가 graph.json not found). Grep 대신 확인: `sourceNotesFor` 는 선택 4번째 인자만 더했고 기존 3인자 호출은 그대로 맞는다. 운영 caller 0, 참조 파일은 `adr-0040-exports.test.ts`(export 줄 검사)뿐이다 | 판별자: `if (seen.has(system)) continue;` 를 지워 같은 판정 중복 제거를 끔 → 「A1·B1·A1·D 영역 순」 시험이 `axis:A1` 이 두 번 나와 red(`GATE_PARTIAL_RESULT=red`). 되돌린 뒤 green | 테스트: `apps/web/server/result-view/__tests__/source-notes.test.ts` ← V3 — 케이스 8개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 7·화면 동작 0 (자체 해석·문헌 값 선택·이름 null 포함)<br>테스트 이름: 제목 8개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V·결함 종류 대응(빈 입력·범위 밖 제외는 null 빈값 종류로 셌다)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V3 일부 충족(batch 2 몫) · unit `apps/web/server/result-view/__tests__/sentence-group-runs.test.ts` 9건과 `apps/web/server/result-view/__tests__/assemble.test.ts`·`apps/web/test-support/__tests__/adr-0033-exports.test.ts` green(`--only` 세 파일 `GATE_PARTIAL_RESULT=green`). 전체 게이트 `GATE_VERIFY_RESULT=green checks=5`(install·test·typecheck·lint·build). V1·V2·V4(ui_lint)·V5 는 batch 5 몫이라 안 돌렸다 | `FoldedSectionModel` 에 선택 칸 `groupRuns?` 를 더하고 `sentenceGroupRuns` 가 스텁에서 실제 구현으로 바뀌었다(시그니처 불변). graphify skip: 이 worktree 에 `.planning/graphify-out/graph.json` 이 없다. Grep 확인: 두 심볼은 `assemble.ts`·`section-groups.ts`(타입만, `{ ...section }` 전개)·시험 세 파일에서만 쓰인다. 운영 caller 는 `assembleResultBody` 안쪽 호출뿐이라 5 이하 | 판별자: `index < personalityFeatureCount` 를 `<=` 로 바꿈 → `sentence-group-runs.test.ts` 6건 red(`GATE_PARTIAL_RESULT=red`). 되돌린 뒤 green | 테스트: `apps/web/server/result-view/__tests__/sentence-group-runs.test.ts` ← V3 — 케이스 9개 / 경계값 3·단위 변환 0·판정 순서 4·null 빈값 2·화면 동작 0<br>테스트: `apps/web/server/result-view/__tests__/assemble.test.ts` ← V3 — 케이스 3개 추가(기존 86행 `toEqual` 은 기대값 그대로 `toMatchObject` 로 전환) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 3·화면 동작 0<br>테스트 이름: 제목 12개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 12개 = 케이스 12개, 모두 V·결함 종류 대응(특징 수 0·중간·초과가 경계 3, 구간 합침·가름·한 문장 한 묶음이 순서 4)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V3 일부 충족(batch 3 몫) · widget `apps/web/components/result-layout/__tests__/ResultBody.test.tsx` 20건 green(`--only` `GATE_PARTIAL_RESULT=green`, 새 시험 3건). 전체 게이트·V4 ui_lint 는 batch 5 끝에서 돈다. V1·V2·V5 는 batch 5 몫 | 공용 심볼 변경 없음: `ResultBody` props 그대로, `SectionSentences` 는 새 export(호출처 `ResultBody.tsx` 하나). graphify skip 사유: 이 worktree 에 `.planning/graphify-out/graph.json` 이 없다 | 판별자: `SectionSentences` 의 `index = run.end` 를 `index = run.start` 로 바꿈 → 「묶음으로 감싸도 접힌 본문 안 문장의 순서와 글이 모델 그대로다」 가 묶음 문장이 두 번 나와 red(`GATE_PARTIAL_RESULT=red`). 되돌린 뒤 green | 테스트: `apps/web/components/result-layout/__tests__/ResultBody.test.tsx` ← V3 — 케이스 3개 추가 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 3(묶음 요소 조건부 렌더·문장 순서 보존·묶음 없을 때 옛 컨테이너)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응(같은 묶음 구간 둘은 첫 케이스의 재물 구간 둘로 받았다. `hidden` 보존은 둘째 케이스가 hidden 본문 안에서 문장을 찾는 것으로 받았다)<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V3 일부 충족(batch 4 몫) · unit `apps/web/server/result-view/__tests__/assemble.test.ts` 53건 green(`--only` `GATE_PARTIAL_RESULT=green`, 새 시험 4건). `--only apps/web/server/result-view`(디렉토리)는 래퍼가 「어느 명령에도 안 맞는 파일」 로 받지 않아 파일 단위로 돌렸다. V1·V2·V4·V5 는 batch 5 몫 | 공용 심볼 시그니처 변경 없음: `assembleResultBody` 입력·반환 타입 그대로(이미 있던 선택 칸 `sourceNotes?` 에 값을 채움), 새 함수 `sectionSentencesOf` 는 export 하지 않는다. graphify skip 사유: 이 worktree 에 `.planning/graphify-out/graph.json` 이 없다 | 판별자: 출처 줄 입력의 `...reading.personality.features, ...reading.personality.others` 를 반응 항목을 뺀 `...personalitySentences` 로 바꿈 → 「반응 항목으로 옮긴 특징이 있어도 만든 브라우저의 출처 줄이 다른 브라우저와 같다」 red(`GATE_PARTIAL_RESULT=red`). 되돌린 뒤 green | 테스트: `apps/web/server/result-view/__tests__/assemble.test.ts` ← V3 — 케이스 4개 추가 / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 2·화면 동작 0(구획 순서·브라우저 무관이 순서 2, ja 로캘·범위 안 문장 없음이 빈값 2)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응(다른 custom 구획 불변은 첫 케이스의 `lucky_items` 단언으로 받았다)<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 충족 · integration `integration_test/acceptance/epic-20261115-i2/source-notes.test.ts`(TC-001) green(`--only` `GATE_PARTIAL_RESULT=green`). V2 부분 · TC-008 `checkout-view.test.tsx`·TC-009 `purchase-click.test.tsx` green, TC-007 `trait-feedback.test.tsx` 는 74행 머리 단언 「TARGET_TRAIT_AXES 가 비어 있지 않다(대상 판정 [])」 로 red(판정 요약 1 의 base 와 같은 실패, 이 task 가 못 푼다). V3 unit 미충족 · 전체 게이트 `GATE_VERIFY_RESULT=red checks=5`: test 1건 실패 `apps/web/test-support/__tests__/fixed-judgment-screen.test.ts` 「만든 브라우저는 특징 반응 항목과 시기 항목을 읽고 묶음 글 목록은 비어 있다」(118행 `personalityTraits` 가 `[]` 이 아니라 특징 문장 1개). batch 3 묶음 `div` 가 의도대로 그려져 생긴 것이고 그 파일은 batch 범위 밖이라 고치지 않았다. typecheck·lint·build green. V3 static(`git diff --stat` 금지 경로)은 PR 직전 확인 몫이라 안 돌렸다. V4 ui_lint: 바꾼 `.tsx` 네 파일(`SourceNote.tsx`·`SectionSentences.tsx`·`ResultBody.tsx`·`page.tsx`) 줄 0. V5 미실행(전체 인수 경로를 래퍼로 base 와 견주지 못함) · 위험 골든 세 시험 `golden-closed-phase.test.tsx`·`golden-non-korean.test.tsx`·`golden-private.test.ts` 는 묶음 `div`·출처 줄로 red, R5 (b) 대로 다시 뽑지 않았다 | 공용 심볼: `SourceNote` 가 스텁에서 실제 렌더로 바뀌고 반환 타입이 `JSX.Element \| null` 에서 `JSX.Element` 로 좁아졌다(props 그대로). 호출처는 이번에 더한 `page.tsx` 하나. graphify skip 사유: 이 worktree 에 `.planning/graphify-out/graph.json` 이 없다 | 판별자: `page.tsx` 의 `sourceNotes.map(... <SourceNote .../>)` 를 지움 → TC-001 이 15행 × ko·en 30건 「그 판정의 출처 줄이 없다」 로 red(`GATE_PARTIAL_RESULT=red`). 되돌린 뒤 green | 테스트: `apps/web/components/result-layout/__tests__/SourceNote.test.tsx` ← V1·V3 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 3(자체 해석·문헌 갈래 조건부 렌더, 영어 문구 고르기)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응(계획의 클래스 위계 케이스는 글자 크기·색 단언이라 test-conventions 「쓰지 않는 것」 에 따라 쓰지 않았다)<br>주석 문체: 직역·의인화·자리 0건 |
| 수리 | V3 unit 충족 · batch 5 의 전체 게이트 red 원인 `apps/web/test-support/__tests__/fixed-judgment-screen.test.ts` 는 머리 주석이 「지금은 화면에 묶음이 없어」 라고 적은 엔지니어 소유 시험이다. 이 task 가 의도해 묶음을 그렸으니 기대값이 낡았다. 「만든 브라우저」 시험을 성격 특징 묶음이 차고 반응 항목 글을 담지 않으며 재물 묶음이 차고 사업 묶음과 문장이 겹치지 않는다로 고쳤다(커밋 68f2d1cf). `--only` green 뒤 전체 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=68f2d1cf`. V4 ui_lint 는 batch 5 결과(바꾼 `.tsx` 줄 0) 그대로다 | 시험 파일만 바꿨다. 공용 심볼 변경 없음 | 판별자: 고친 첫 판에서 재물 묶음 기대를 `[]` 로 남겼더니 실제 재물 문장 8개가 나와 red 였다(묶음이 실제로 그려짐을 보인다). 기대를 고친 뒤 green | 테스트: `apps/web/test-support/__tests__/fixed-judgment-screen.test.ts` ← V3 — 케이스 1개 기대값 수정 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1 |
| V5 | 인수 시험 전체(`corepack pnpm test test/acceptance integration_test/acceptance`)를 HEAD 68f2d1cf 와 cut base 03dd8d72(`.worktrees/wt-epic-20261115-i2-TASK-1-base`)에서 JSON 리포트로 돌려 실패 testcase 이름을 견줬다. base 에만 실패: TC-epic-20261115-i2-001(이 task 가 green 으로 만듦). 둘 다 실패(이 task 와 무관, base 부터 red): TC-epic-20261115-i2-002·003·004·007(에픽 결정상 대상 판정 0개로 red), TC-epic-20261104-034, TC-result-expectation-gap-035, TC-omikuji-draw-005·008·009·010·011·012·014. HEAD 에서만 실패(이 task 가 의도한 화면 변화): TC-fortune-calendar-025·050·051(`test/acceptance/fortune-calendar/__golden__/*.result.html`·`result-r-x.closed.html` 비교), TC-seo-geo-aeo-010(`test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html` 비교) | 해당 없음 | 해당 없음 | 결정 기록: 넷 모두 시험 본문이 아니라 앞 에픽 렌더 골든과 HTML 을 견준다. 바뀐 곳은 이 task 가 의도한 묶음 `div`(`className="contents"`, UXDR-0026)와 ko·en 근거 보기 끝 출처 줄(UXDR-0032)이다. 이 골든이 Product `pipeline.yaml` `owns.qa.snapshots` glob 에 드는지 워커가 확인하지 못했다(Product 를 읽지 못함). 엔지니어 커밋이 같은 골든 10개를 다시 뽑았다가 독립 검토가 QA 소유라며 되돌린 선례(3fa59260)가 있어 다시 뽑지 않고 task N절 「렌더 스냅숏」 대로 QA 시험 수정을 요청한다(`needs_test_fix`). 임시 탐침(골든을 다시 뽑아 green 확인)은 하지 않았다. `test/acceptance/seo-geo-aeo` 에서 `-u` 갱신 분기를 가진 시험은 `golden-body-text.test.ts` 하나뿐이고 위 넷이 읽는 HTML 골든은 `readFileSync` 로 읽어 견주기만 해 갱신 명령이 없다 |

- 결정 기록 (2026-11-18, 하네스): `test/acceptance/fortune-calendar/golden-closed-phase.test.tsx`, `test/acceptance/fortune-calendar/golden-non-korean.test.tsx`, `integration_test/acceptance/fortune-calendar/non-korean-hidden.test.ts`, `test/acceptance/seo-geo-aeo/golden-private.test.ts` 은 낡았거나 테스트 계획과 달라 이 task 구현 위에서 red 였다. 엔지니어 쓰기 범위 밖이라 이 PR 에서 바꾸지 않았고 QA 시험 수정 task TASK-3(PR #686)가 테스트 계획대로 고쳐 에픽 브랜치에 머지했다. 이 브랜치에 에픽 브랜치를 합쳤고 V 판정은 합친 코드에서 다시 돈 검증 결과를 따른다 <!-- test-fix: TASK-3 -->
- CI 막힘 수리 (2026-11-18): 검증이 `ci_red` 로 막으며 든 실패는 `scripts/smoke-marker-wiring.test.mjs` 「시험이 아닌 소스에서 그 이름이 든 줄은 상수 정의와 환경 읽기 두 줄뿐이다」 다. 이 시험은 `apps/web`·`scripts` 의 파일을 모두 읽어 이 task 변경과 상관없이 오래 걸린다. 이 worktree 에서 `gate_verify.sh --only` 로 홀로 돌려도 5052ms 로 vitest 기본 5초 한도에 걸려 실패했다. GitHub 의 head 3b682e7 run(44267929172)에서는 CIC-0001 이 성공해 부하에 따라 갈리는 시간 초과다. 단언은 그대로 두고 그 시험에만 한도 60초를 줬다(AGENTS.md 「렌더가 많은 시험은 한도를 올린다」 와 같은 길). 고친 뒤 `--only` green, 전체 게이트 `GATE_VERIFY_RESULT=green checks=5`

## N. Notes

- 구현 순서 메모(착수 지점은 승인 뒤 `/implement` 가 적는다).
  - `sourceNotesFor` 골격은 이렇다. 입력을 순서대로 돌며 `auditSystemOf(s.source)` 로 열쇠를 만든다. 이미 낸 열쇠면 건너뛴다. `auditRowOf(key audit)` 가 null 이거나 `area === "pillars"` 이거나 `source === null` 이면 건너뛴다. 아니면 `row.source.kind` 에 따라 모델을 낸다. `Set` 으로 중복을 막으므로 첫 등장 순이 보존된다.
  - assemble 의 `sourceNotes` 계산 위치는 `rest` 의 `flatMap` 이다. `section.kind === "custom"` 이고 `section.id === "cross_compare"` 일 때만 `{ ...section, sourceNotes }` 를 낸다. `sourceNotes` 가 빈 배열이면 키를 넣지 않는다. ko·en 판정은 `isEpicDictionaryLocale(reading.locale)`(`@/i18n/result-screen`)이고 이걸 통과해야 `sourceNotesFor` 의 로캘 타입 `AppLocale`(`"ko" | "en"`)이 맞는다.
  - page 사용은 이렇다. `const crossCompare = model.sections.find((s) => s.id === "cross_compare")` 로 `sourceNotes` 를 읽는다. `isEpicDictionaryLocale(locale)` 일 때만 `<SourceNote key={note.system} note={note} locale={locale} />` 를 `systemSummaries(...).map(...)` 다음에 붙인다. `model` 은 `customSectionBodies` 보다 앞에서 만들어진다(311행 대 360행). `insertSectionAfter` 는 `sections` 를 그대로 옮기므로 모델이 유지된다.
  - `SourceNote` 의 문구는 `import resultDictionary from "@/i18n/epic-20261104-result.json"` 의 `resultDictionary[locale].sourceNote`(`label`·`selfInterpretation`)에서 읽는다. 판정 이름·문헌 이름·요지는 모델 값이다. 문구를 코드에 새로 적지 않는다. 판정 열쇠 속성은 `{...{ [AUDIT_SYSTEM_ATTR]: note.system }}` 로 단다.
- 계획 때는 `sentenceGroupRuns` 가 늘 빈 배열이라고 적었는데 사실과 달랐다. 구현한 `sentenceGroupRuns` 는 대상 판정이 0개여도 성격 특징 구간과 `fieldItemOf` 재물·사업 구간을 낸다(성격 설명 구획의 앞 특징 문장, `domain_b` 재물 문장). 그래서 batch 3 뒤 묶음 `div` 가 실제 화면 HTML 에 뜨고 「묶음이 없다」 를 전제한 엔지니어 시험 하나와 앞 에픽 렌더 골든이 깨졌다(6절 「수리」 행). 묶음 Key 로 문장을 찾는 TC-002·003·004 의 판정 값 단언은 TASK-2 몫이다.
- 1증분 시험 도움 `fixed-judgment-screen.ts` 가 묶음 안 `section_sentence` 글을 읽는다. 묶음 `div` 안 `<p>` 에 기존 `section_sentence` Key 를 반드시 그대로 단다.
- 근거 보기 본문에서 출처 줄 위 간격은 부모 `space-y-2` 가 내고 아래 `pb-4` 는 부모에 그대로 둔다.
