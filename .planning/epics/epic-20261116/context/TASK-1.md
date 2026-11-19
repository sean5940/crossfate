# context/TASK-1 — 워커가 읽는 설계 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 세부형 문장을 쓰는 TASK-1·TASK-2 가 따르는 규칙과 TC 원문을 옮긴 사본이다. ADR-0039 2.3(세부형 문장 묶음) 사본은 `context/TASK-0a.md` 2절, 6절 시그니처와 자료 파일 배치는 같은 파일 6절·7절 7 이다.

| 원본(Product) | git blob |
|---|---|
| decisions/adr/0039-subtype-sentences.md | 32fc59f8afa0af46d709dbc99330e1ad1658cc24 |
| epics/epic-20261116/test-plan.md | 77d38e9c67819627d1de680c9d684fa04fa77817 |
| epics/epic-20261116/prd.md | ee4125b44739c64d50a55c223e6902ef77214e9b |
| decisions/uxdr/0031-subtype-copy-in-place.md | 20241e1bb23ba379ea2493a055b56e7df76771ce |

해시는 S4a 입력 매니페스트(2026-11-19 재계획)의 값이다.

## 1. 요구 (PRD 사본)

- REQ-epic-20261116-002: 나눌 수 있는 대유형의 개인 결과 화면을 보일 때 시스템은 성격 절과 재물운 절에서 지금 대유형 판정이 고르던 문장 자리에 그 결과 세부형의 문장 묶음에서 고른 문장을 지원하는 언어 판(한국어·영어) 모두에서 보여야 한다. 나눌 수 없는 대유형의 개인 결과 화면에는 성격 절과 재물운 절에 대유형 공용 문장을 바꾸기 전과 같게 보여야 한다.
- REQ-epic-20261116-003: 세부형 문장 묶음을 낼 때 시스템은 서로 다른 두 세부형 문장 묶음(같은 대유형 안이든 다른 대유형 사이든)이 성격 절에서도 재물운 절에서도 같은 문장을 하나도 나눠 갖지 않게 하고, 어느 세부형 문장 묶음도 나눌 수 없는 대유형의 결과가 성격·재물운 절에 보이는 대유형 공용 문장과 같은 문장을 갖지 않게 해야 한다.
- AC-epic-20261116-003: 바꾼 판에서 모든 세부형 문장 묶음 쌍마다 성격 절 문장끼리와 재물운 절 문장끼리를 언어 판별로 비교하고 각 세부형 문장 묶음을 나눌 수 없는 대유형의 결과가 성격·재물운 절에 보이는 대유형 공용 문장과도 같은 식으로 비교하면, 앞뒤 공백과 문장부호를 지운 뒤 같은 문장이 0개다.
- PRD 2절: 「나눌 수 없는 대유형」(604명 표본에서 1명)은 세부형 문장 묶음을 갖지 않는다. 성격 절은 제목줄·설명·성격 특징 문장으로 이뤄진다. 성격 특징이 모두 소축 문장인 결과(지금 표본에서 나눌 수 있는 대유형 결과 601명 가운데 311명)는 성격 제목줄·설명과 재물운 절만 세부형 문장으로 바뀐다. 그래서 세부형 성격 묶음의 제목줄·설명 자리(slot 0·1)는 나눌 수 있는 대유형의 모든 결과에 보이고, 짚을 점 자리(slot 2~6)는 성격 특징에 그 자리가 든 결과에만 보인다.
- PRD N절: 세부형 문장 묶음은 한국어·영어 두 판 모두 쓴다. 한국어만 바꾸면 영어 판에서 만든 결과의 반응 키가 어긋난다.
- UXDR-0031: 세부형 문장은 지금 문장 판의 해요체와 길이를 따르고 한국어·영어 판을 함께 쓴다. 세부형 이름·코드를 문장에 넣지 않는다.

## 2. 쓰는 규칙 (ADR-0039 2.3 과 S4a 가 Source 에서 본 것)

- 자리: `packages/narrate/src/subtypes/data/types-01-16.ts`(TASK-1, `TYPE_KEYS` 앞 16개 가운데 나눌 수 있는 대유형)와 `types-17-32.ts`(TASK-2, 뒤 16개 가운데 나눌 수 있는 대유형). 로캘 `ko`·`en` 마다 유형 키 → `[n=1 묶음, n=2 묶음]`, 묶음은 `{ personality: string[]; wealth: string[] }` 다. 두 task 는 자기 파일만 고친다.
- 대상 유형: 자기 반쪽 가운데 `SUBTYPE_SPEC[typeKey] !== null`(`isDividedType`)인 유형 전부다. `SUBTYPE_SPEC` 칸이 `null` 인 유형(나눌 수 없는 대유형)에는 자료를 넣지 않는다. 목록을 손으로 적지 않고 `SUBTYPE_SPEC` 에서 읽는다. 앞 판 셈으로는 앞 반쪽에서 `발산-축적-속전-심화-만기`, 뒤 반쪽에서 `축적-순환-만전-심화-조기`·`축적-축적-속전-심화-조기` 가 나눌 수 없는 대유형이다(TASK-0a 확인 기록의 `undivided` 가 정본).
- 길이와 slot: 목록은 그 유형 공용 목록(`sharedTypeSentences(typeKey, section, locale)`)과 길이가 같고 순번이 같은 자리를 가리킨다(`typeSentenceIndexOf`. 지금 코드에서는 순번이 출처 `slot` 과 같다. TASK-0a 확인 기록이 다르게 적었으면 그 순서를 따른다). 지금 공용 목록은 `packages/narrate/src/locales/<로캘>/domains.json` 의 `copy.A`(성격)·`copy.B`(재물) 쪽마다 `headline`·`copy`·`points` 5개라 길이 7 이다. slot 0 은 구획 제목줄 자리, slot 1 은 설명 자리(두 문장까지), slot 2~6 은 짚을 점 자리다. 같은 slot 의 공용 문장과 구실·길이를 맞춘다.
- 내용: 그 유형의 가르는 소축과 자르는 값은 `packages/axes/src/subtypes.ts` 의 `SUBTYPE_SPEC`(요약은 `.planning/epics/epic-20261116/impl/calibrate-subtypes.json`)이다. 세부형 1 은 그 소축 값이 낮은 쪽, 2 는 높은 쪽이다. 소축의 두 쪽 뜻은 `packages/narrate/src/locales/<로캘>/axes.json` 의 그 소축 `positive`·`negative` 글에서 읽는다(값이 높은 쪽이 `positive`). 성격 묶음은 그 유형 공용 성격 문장(A 칸 쪽)의 큰 성향을 이어 가면서 가르는 소축 쪽의 차이를 성격 장면으로 말한다. 재물 묶음은 그 유형 공용 재물 문장(B 칸 쪽)의 큰 성향을 이어 가면서 같은 소축 쪽의 차이를 돈 쓰고 버는 장면으로 말한다.
- slot 0·1(제목줄·설명)은 그 한두 문장만으로 그 세부형의 성격·재물 성향이 읽혀야 한다. 성격 특징이 모두 소축 문장인 결과는 성격 절에서 이 두 자리만 세부형 문장이다.
- slot 2~6(짚을 점)은 결과를 만든 브라우저에서 반응 항목(「이 특징이 나와 맞나요?」 의 맞다·아니다)으로 보일 수 있다. 그 한 문장만 읽어도 맞는지 아닌지 고를 수 있게 쓴다(앞 문장을 받는 지시어로 시작하지 않는다).
- 말투: 한국어는 해요체, 주어는 사람, 판정 한 줄 뒤에 장면 한 줄(`packages/narrate/src/domainCopy.ts` 머리 주석의 규칙). 체계 이름·소축 이름·세부형 이름·코드를 넣지 않는다. 영어는 같은 뜻의 자연스러운 문장이다(직역하지 않는다).
- 재물 문장은 특정 자산(주식·코인·부동산·펀드·채권)을 사거나 팔라고 권하지 않는다(기존 검사 `apps/web/lib/copy/investment-advice.ts`).
- 겹치지 않음: 로캘마다·절마다 모든 세부형 문장 묶음의 모든 문장이 정규화(`normalizeSentenceForOverlap`) 뒤 서로 다르다. 같은 대유형의 두 세부형, 다른 대유형의 세부형, 다른 task 가 쓴 반쪽과도 다르다. 나눌 수 없는 대유형의 공용 문장(`sharedTypeSentences(<나눌 수 없는 유형 키>, section, locale)`)과도 다르다(`subtypeSentenceOverlaps()` 의 `against: 'shared'`). 그 공용 문장은 `domains.json` 의 `copy.A`·`copy.B` 한쪽 목록 그대로이므로 공용 문장을 베끼면 바로 걸린다. 공용 문장을 그대로 쓰지 않는다(TC-epic-20261116-002 는 「공용에만 있는 문장」 이 화면에 남으면 실패하고, 세부형 문장이 자기 유형 공용 문장과 같으면 옛 문장이 남았는지 가를 수 없다).
- 한국어 문장은 `listKoreanResultSentences()`(TASK-0a 가 이어 둠)에 들어가 ADR-0019 `findStyleViolations` 검사와 ADR-0029 해요체 검사를 받는다.
- epic-20261115-i2 대조표(`packages/narrate/src/audit/`)의 `FIXED_SYSTEMS` 에 `domain:A`·`domain:B` 가 들면(TASK-0a 확인 기록) 그 판정 값의 `sourceMeaning` 과 반대 뜻이 되지 않게 쓴다. 지금은 겹치지 않는 것으로 보인다(`context/TASK-0a.md` 5절).

## 3. TC 원문 (테스트 계획 2절 사본)

### TC-epic-20261116-004 유형 페이지·유형 이름·궁합 본문·공유 그림·성격·재물 밖 절과 소축 ID·유형 키 목록이 바꾸기 전 커밋과 같다
verifies: AC-epic-20261116-004, AC-epic-20261116-005; oracle: golden; baseline: green

- 전제: 기준 `before = readSubtypeRegressionBase()`(바꾸기 전 코드에서 `dump-subtype-regression` 으로 뽑아 커밋, `SUBTYPE_REGRESSION_BASE_PATH`). 머리 단언:
  - (가) `before.personal` 이 `subtypeKindFixtures()` 의 id 전부를 `ko`·`en` 로 담고 칸마다 `typeName` 이 비어 있지 않으며 `otherSections` 에 구획이 하나 이상이고 `shareImageSha256` 이 64자 소문자 16진수다.
  - (나) `before.compat` 이 `SUBTYPE_REGRESSION_PAIRS` 의 id 전부를 `ko`·`en` 로 담고, 짝 가운데 두 입력의 대유형이 다른 짝과 대유형이 같고 세부형이 다른 짝이 각각 하나 이상이며, 나눌 수 없는 대유형의 픽스처가 있으면 그 픽스처가 든 짝이 하나 이상이다(`subtypeFixtureInputs` 의 `subtypeCode` 와 `isDividedType` 으로 가른다).
  - (다) `before.typePages` 가 `TYPE_KEYS` 32 키 전부를 `ko` 로 담는다. `before.subAxisIds` 가 중복 없이 19개, `before.typeKeys` 가 중복 없이 32개다.
  - (라) `diffOutsideSubtype` 가 거짓 통과하지 않는다: `before` 사본에서 개인 한 칸의 `otherSections` 글 하나, `typeName` 하나, `shareImageSha256` 하나, 궁합 `bodyText` 하나, 유형 페이지 본문 하나, `nonTypeSentencesInSubtypeSections` 글 하나(그 목록이 비어 있지 않은 칸이 하나 이상이어야 한다), `subAxisIds` 에서 하나 뺀 것, `typeKeys` 의 두 자리를 맞바꾼 것을 각각 하나씩만 바꾼 사본 여덟과 `before` 를 견주면 각각 빈 목록이 아니다.
  - (마) `before.baseCommit` 이 비어 있지 않다.
- 동작: `after = currentSubtypeRegression()` 을 부른다(`before.referenceTime` 으로 같은 값을 만든다). `diffOutsideSubtype(before, after)` 를 부른다. 지금 판의 `SUB_AXIS_IDS`·`TYPE_KEYS` 를 읽는다.
- 관측 결과: 차이 목록이 빈 목록이다. 곧 32 유형 페이지 본문(ko·en), 결과의 유형 이름, 개인·궁합 공유 그림 응답 바이트, 궁합 결과 화면 본문, 개인 결과의 성격·재물 밖 구획 문장과 성격·재물 구획 안 대유형 판정 밖 문장(출처와 글)이 기준과 같다(AC-epic-20261116-004). 지금 판의 `SUB_AXIS_IDS`·`TYPE_KEYS` 가 `before.subAxisIds`·`before.typeKeys` 와 더한 것·빠진 것 없이 같고 순서도 같다(AC-epic-20261116-005 의 키 집합 대조). 성격·재물 구획 문장 전부(`subtypeSections`)와 반응 항목(`reactionItems`)은 이 TC 가 보지 않는다(TC-002·006 몫). 실패 메시지에 다른 자리의 경로를 싣는다.

이 TC 가 문장 task 에 붙은 까닭: 세부형 문장 자료를 더해도 대유형 공용 문장·유형 페이지·궁합·공유 그림이 그대로여야 한다(REQ-epic-20261116-004). 세부형 문장이 모두 겹치지 않는지 보는 TC-epic-20261116-003 은 두 반쪽이 모두 있어야 green 이라 TASK-3 에 두었다.
