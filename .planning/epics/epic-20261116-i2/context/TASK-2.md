<!-- template: task-context/v1.0 -->
# TASK-2 설계 사본 (ADR-0045 2.4, 화면 명세 02)

S4b 워커는 Product 를 읽지 못한다. 정본은 Product 이고 아래 해시와 다르면 낡은 것이다.

- 원본: `decisions/adr/0045-reaction-slot-and-type-page-overlap.md` / git_blob `d17943f419d65fec8c0f3e1deceaf4671d8e1c09` (2.4·6절 발췌)
- 원본: `epics/epic-20261116-i2/ux/screens/UX-epic-20261116-i2-02.md` / git_blob `ce944f1e4604eb72f013ecfbd25261499ddd3f3a` (default·보이는 문구)
- 원본: `epics/epic-20261116-i2/ux/keys.md` / git_blob `f2b55bfb5ba67868a5453c044a6ae96e32dfa361`
- 이 task 가 따르는 TC 원문: TC-epic-20261116-i2-006(이 task 의 tested-by)과 TC-005(TASK-3 이 닫는다)는 `context/TASK-0d.md` 3절 사본에 있다.

## 1. 유형 페이지 겹침 정리 (ADR-0045 2.4)

- 겹침의 정의: 로캘마다 32 유형 곱하기 두 절(성격·재물운)의 문장 위치를 모두 모아 `normalizeSentenceForOverlap`(앞뒤 공백과 구두점·기호·공백을 지우고 영어는 소문자로)이 같은 두 위치는 겹친다. 다른 유형 페이지 사이든 한 장의 두 절 사이든 한 절 안이든 같다.
- 데이터 경로: `packages/narrate` 의 `typePageSentences(typeKey, section, locale)` 가 `sharedTypeSentences`(공용 목록, 데이터는 그대로)의 같은 자리를 `TYPE_PAGE_FIXES` 로 바꾼 목록을 낸다. 길이는 공용 목록과 같다. TASK-0a 가 `typePageSentences`·`typePageFixTargets`·`typePageOverlaps`·`TYPE_PAGE_FIXES`(ko·en 빈 기록)를 이미 두었다. 유형 페이지의 성격 절과 재물운 절이 `typePageSentences` 를 읽고, 나눌 수 없는 대유형의 개인 결과에서 대유형 판정 자리 문장(`isTypeSentenceSource` 가 참인 문장)을 `typePageSentences` 의 같은 순번 문장으로 바꾸는 `applyTypePageSentences(reading, typeKey)` 가 `applySubtypeSentences` 안에서 불린다. 공용 목록 데이터와 `sharedTypeSentences` 는 고치지 않는다(궁합·`{ subtypeSentences: false }`·유료 열람 스냅숏이 공용 목록을 읽는다).
- 그래서 바뀌는 곳이 정확히 둘이다. 유형 페이지 32장의 두 절과 나눌 수 없는 대유형 개인 결과의 두 절이다. 나눌 수 있는 대유형의 개인 결과는 바뀌지 않는다(대유형 판정 자리를 세부형 문장이 차지한다).
- 고치는 문장 고르기(결정적): 로캘마다 겹치는 묶음에서 유형 순서(`TYPE_KEYS` 순) → 절 순서(성격, 재물운) → 목록 안 자리 순으로 첫 위치 하나는 그대로 두고 나머지를 모두 새 문장으로 다시 쓴다. 겹치지 않던 문장은 고치지 않는다. `typePageFixTargets(locale)` 가 고칠 위치 목록 `{ typeKey, section, index }` 를 계산한다. `TYPE_PAGE_FIXES` 의 칸은 그 목록과 정확히 같은 위치여야 한다.
- 새 문장의 조건: 해요체 문장이고 길이는 고치는 자리의 문장과 비슷하며 「반드시」·「틀림없이」·「확실히」 같은 단정 낱말과 건강·돈·관계의 결과를 약속하는 문장을 쓰지 않는다(UX-epic-20261116-i2-02, type-intro-pages-32 문장 규칙). 새 문장은 같은 유형의 성격·재물운 성향과 그 자리의 뜻을 이어 가되 다른 문장과 같은 글이 되지 않는다. 새 문장은 어떤 세부형 문장(`SUBTYPE_SENTENCES` 의 모든 로캘·절·세부형)과도 같지 않다. 한국어 문장은 ADR-0019 `listKoreanResultSentences()` 의 출처 목록에 `TYPE_PAGE_FIXES` 의 한국어 문장을 더해 문체 검사(`findStyleViolations`)와 ADR-0029 해요체 검사를 받는다.
- 겹침 0: `typePageOverlaps()` 가 모든 로캘에서 `typePageSentences` 의 문장 위치쌍(`kind: 'page'`), 그리고 고친 문장과 나눌 수 없는 대유형의 `typePageSentences` 전부 대 모든 세부형 문장 묶음의 같은 문장(`kind: 'subtype'`)을 낸다.
- 나눌 수 없는 대유형 개인 결과는 `typePageSentences` 의 같은 자리 문장을 쓰므로 유형 페이지의 같은 절 문장과 같다. 성격 특징 첫 3~4개 가운데 대유형 판정 자리 문장이 고친 문장이면 반응 항목의 항목 키·개수·순서는 그대로이고 글만 바뀐다(AC-001 과 AC-005 가 맞서는 자리의 이 ADR 해석).
- 유형 페이지 화면: 문장 묶음 둘에 Key 를 단다. 성격 절의 문장을 감싸는 `<div data-ux-key="ux.epic_20261116_i2.02.personality_section" class="contents">`, 재물운 절은 `…wealth_section` 이다. 절 제목은 묶음 밖이다. 상자·여백·순서·제목·주소·메타·그 밖 절을 바꾸지 않는다. 이벤트(`type_page_view`·`type_cta_click`)를 더하거나 바꾸지 않는다.

## 2. 이 task 와 TASK-3 의 나눔

- 이 task: 한국어 쪽. `applyTypePageSentences` 실제 구현·유형 페이지가 `typePageSentences` 를 읽게 하기·Key 묶음 둘·`listKoreanResultSentences` 에 `TYPE_PAGE_FIXES` 한국어 문장을 잇기·`type-page-fixes-ko.ts` 의 한국어 문장(`typePageFixTargets('ko')` 위치 전부)·한국어 쪽 필수 게이트 시험.
- TASK-3: 영어 쪽 `type-page-fixes-en.ts` 의 영어 문장(`typePageFixTargets('en')` 위치 전부)과 영어 쪽 필수 게이트 시험, 마지막 통합 확인.
- 이 task 가 끝났을 때 영어 쪽은 아직 겹침이 남아 있다. 그래서 필수 게이트 시험은 로캘별로 쪼갠다: `type page fixes match overlaps (ko)`·`type page sentences do not overlap (ko)`·`undivided results follow type page sentences (ko)`. 영어 쪽 같은 이름 시험(`(en)`)은 TASK-3 이 더한다. 로캘을 합친 `typePageOverlaps()` 빈 목록 단언은 TASK-3 에서만 선다.
- 고칠 위치 목록은 TASK-0a 가 `.planning/epics/epic-20261116-i2/impl/type-page-fix-targets.json` 에 적었다. 위치와 함수 계산 결과가 다르면 함수가 정본이다.

## 3. 시그니처 (ADR-0045 6절 발췌)

```text
packages/narrate/src/subtypes/type-page-fixes.ts: TypePageFixes, TYPE_PAGE_FIXES, TypePageFixTarget, typePageFixTargets, typePageSentences, TypePageOverlap, typePageOverlaps, applyTypePageSentences(reading: ResultReading, typeKey: TypeKey): ResultReading
  // applyTypePageSentences: 순수 함수. 나눌 수 없는 대유형(SUBTYPE_SPEC[typeKey] === null)의 성격 절(features·others)·재물 구획에서 isTypeSentenceSource 인 문장을
  // typePageSentences(typeKey, 절, 로캘)[typeSentenceIndexOf(source, 절)] 로 바꾼다. 출처·순서 그대로. 나눌 수 있는 대유형이면 그대로 돌려준다.
  // ResultReading 의 타입은 apps/web 에 있어 이 함수는 apps/web/server/result-view/subtype-reading.ts 쪽(applySubtypeSentences 옆)에 두고 packages/narrate 의 typePageSentences 를 부른다. 자리는 impl/TASK-0a.md 의 확인 4 를 따른다.
apps/web/server/type-pages/ux-key.ts(실제 위치. ADR 은 components/type-pages/ux-key.ts 라 적음): TypePageSectionGroup = 'personality_section' | 'wealth_section'; typePageUxKey(element): string  // 'ux.epic_20261116_i2.02.<element>'
유형 페이지 서버 컴포넌트: 성격·재물운 절의 문장 요소를 <div data-ux-key={typePageUxKey(...)} className="contents"> 로 감싼다. 문장은 typePageSentences 에서 읽는다. 절 제목·순서는 그대로
```

## 4. 화면 명세 02 (UX-epic-20261116-i2-02 default 요지)

- 성격 절·재물운 절의 문장 묶음에 Key 를 단다. 절 제목과 절 순서(사이트 머리 → 그림·이름·소개 → 맨 위 버튼 → 네 체계 절 → 생년월일 예시 → 기존 다섯 절 → FAQ → 맨 아래 버튼 → 다른 유형 링크 → 허브 링크 → 재미용 고지)는 지금 그대로다.
- 32장의 성격 절과 재물운 절 문장은 앞뒤 공백과 문장부호를 지운 뒤 견주면 같은 문장이 0쌍이다(한국어·영어 각각). 바꾸기 전에 겹치지 않던 문장은 바꾸지 않는다. 새 문장은 세부형 문장 묶음의 어느 문장과도 같지 않다.
- 문장 말투는 지금 유형 페이지 문장의 해요체와 길이를 따른다.
- 유형 페이지의 주소·제목·설명 메타·성격·재물운 밖 본문·유형 이름은 바꾸기 전과 같다.
- UX Key: `uxkey:ux.epic_20261116_i2.02.personality_section`(유형 페이지 성격 절의 문장 묶음. 절 제목은 빼고 문장만 감싼다. 모양이 없다. 한국어·영어 판 32장마다 하나), `uxkey:ux.epic_20261116_i2.02.wealth_section`(재물운 절).
