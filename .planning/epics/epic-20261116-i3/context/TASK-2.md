<!-- template: task-context/v1.0 -->
# TASK-2 설계 사본 (ADR-0049 2.1, 화면 명세 01, TC-002·003)

S4b 워커는 Product 를 읽지 못한다. 정본은 Product 이고 아래 해시와 다르면 낡은 것이다.

- 원본: `decisions/adr/0049-close-i2-carryover.md` / git_blob `3fac932d380c60fd71ae4da38b93ae85b1ab2642` (2.1·6절 발췌)
- 원본: `epics/epic-20261116-i3/ux/screens/UX-epic-20261116-i3-01.md` / git_blob `5b3b035e2d2fedd9da6962e9c8adc35737caa758`(이 사본은 ADR 2.1 이 인용한 2절의 문장 조건만 옮겼다)
- 원본: `epics/epic-20261116-i3/test-plan.md` / git_blob `0a4aa2f547a7cee7991914bf80b570a107ed59` (TC-002·003 관측 결과)

## 1. ADR-0049 2.1 원문

- 규칙·데이터 경로·문장 고르기·겹침 0 시험은 ADR-0045 2.4 와 같다. 겹침의 정의는 로캘마다 32 유형 곱하기 두 절(성격·재물운)의 문장 위치를 모두 모아 `normalizeSentenceForOverlap` 이 같은 두 위치다. 다른 유형 페이지 사이든 한 장의 두 절 사이든 한 절 안이든 같다. 고칠 위치는 `typePageFixTargets(locale)` 이 묶음마다 유형 순서(`TYPE_KEYS`) → 절 순서(성격, 재물운) → 목록 자리 순으로 첫 위치 하나만 두고 나머지를 낸다. 겹치지 않던 문장은 고치지 않는다.
- 이미 있는 것(ADR 원문): 앞 증분 TASK 들이 `typePageSentences`·`TYPE_PAGE_FIXES`·`applyTypePageSentences` 의 일부를 이미 넣었을 수 있다. 이미 있으면 새로 만들지 않는다.
- B 의 사실(TASK-0a 확인 1): `typePageSentences`·`TYPE_PAGE_FIXES`·`typePageFixTargets`·`typePageOverlaps` 는 있고 `TYPE_PAGE_FIXES_KO`·`_EN` 은 `{}` 다. `applyTypePageSentences` 와 화면 연결은 없고 TASK-1 이 둔다. 위치 수는 ko 420·en 420, 겹침 묶음은 로캘마다 28, `typePageOverlaps` 쌍은 로캘마다 `page` 3360·`subtype` 0 이다. 이 task 는 `TYPE_PAGE_FIXES_KO` 를 채운다.
- 새 문장의 조건: 해요체이고 길이는 고치는 자리 문장과 비슷하며 「반드시」·「틀림없이」·「확실히」 같은 단정 낱말과 건강·돈·관계의 결과를 약속하는 문장을 쓰지 않는다. 같은 유형의 성격·재물운 성향과 그 자리의 뜻을 잇고 다른 문장과 같은 글이 되지 않는다. 한국어 문장은 `listKoreanResultSentences()` 의 출처에 `TYPE_PAGE_FIXES` 를 더해 문체 검사(`findStyleViolations`)와 ADR-0029 해요체 검사를 받는다.
- 위치가 많으면(로캘마다 대유형 묶음 여덟 개 넘게 걸치면) 대유형 묶음으로 나눠 쓴다.
- 겹침 0 시험: `typePageOverlaps()` 가 모든 로캘에서 (가) `typePageSentences` 의 문장 위치쌍(`kind: 'page'`), (나) 나눌 수 없는 대유형의 `typePageSentences` 전부와 고친 위치 문장 대 모든 세부형 문장 묶음(`SUBTYPE_SENTENCES`)의 같은 문장(`kind: 'subtype'`)을 낸다.
- 바뀌는 곳은 유형 페이지 두 절과 나눌 수 없는 대유형 개인 결과의 두 절뿐이다. 나눌 수 있는 대유형 개인 결과는 바뀌지 않는다. 궁합 결과·`{ subtypeSentences: false }` 읽기·유료 열람 스냅숏은 `applySubtypeSentences` 를 거치지 않아 공용 목록 그대로다.
- 나눌 수 없는 대유형 개인 결과의 반응 항목이 고친 문장이면 항목 키·개수·순서는 그대로이고 글만 바뀐다. 이 해석은 ADR-0049 N절 상류 확인 요청으로 올라가 있고 그런 결과가 604명 표본에 없으면 묻지 않는다.

## 2. 화면 명세 UX-epic-20261116-i3-01 의 문장 조건

새 문장은 해요체이고 단정 낱말(「반드시」·「틀림없이」·「확실히」)과 건강·돈·관계의 결과를 약속하는 문장을 쓰지 않는다. 유형 페이지의 주소·제목·설명 메타·화면 Key·성격·재물운 밖 본문과 절 제목·순서는 바꾸지 않는다.

## 3. 문장 쓰기 규칙 요약 (워커용)

- 위치는 `typePageFixTargets('ko')` 가 내고 `impl/type-page-fix-targets.json` 의 `ko` 와 같다. 각 위치에 새 한국어 문장 하나를 쓴다. 칸 이름은 `TYPE_PAGE_FIXES_KO[typeKey][section][index]`(`section` 은 `personality`·`wealth`)다.
- 새 문장은 같은 유형의 성격 또는 재물운 성향에 맞고 다른 모든 위치 문장·세부형 문장과 정규화(앞뒤 공백·문장부호 제거)한 글이 같지 않다. 겹침 묶음의 첫 위치는 그대로 두고 나머지만 고친다.
- 영어는 TASK-3 이 쓴다. 이 task 는 `type-page-fixes-en.ts` 를 바꾸지 않는다.

## 4. 이 task 의 TC (테스트 계획 TC-002·003, 전제·동작은 `context/TASK-0d.md` 2절)

### TC-epic-20261116-i3-002 바꾸기 전에 다른 문장과 겹치지 않던 유형 페이지 문장은 글까지 그대로이고 겹침 묶음마다 첫 위치가 남으며 문장 목록 길이가 같다
verifies: AC-epic-20261116-i3-001; oracle: golden; baseline: green

- 겹치지 않던 위치와 겹침 묶음의 첫 위치의 지금 문장이 `before` 와 글까지 같다.
- 위치마다 문장 목록 길이(절별)가 `before` 와 같고 로캘·유형·절 칸이 하나도 빠지거나 더해지지 않았다.
- `diffTypePageFixes(before, after)` 가 낸 달라진 위치가 모두 겹침 묶음의 첫 위치가 아닌 위치의 부분집합이다.

### TC-epic-20261116-i3-003 바꾸기 전과 같아야 하는 결과·궁합·공유 그림·유형 이름·유형 페이지 메타와 두 절 밖 본문·반응 항목이 같고 기준 시각을 바꿔도 유형 키·세부형 코드 변화가 0이며 소축 ID 19개·유형 키 32개가 그대로다
verifies: AC-epic-20261116-i3-002; oracle: golden; baseline: green

- 위 diff 가 모두 빈 목록이다. 곧 32 유형 페이지(ko·en)의 주소·제목·설명 메타·성격·재물운 두 절 밖 본문, 결과의 유형 이름, 개인·궁합 공유 그림 응답 바이트, 궁합 결과 화면 본문, 나눌 수 있는 대유형 개인 결과의 모든 절 문장(글·출처), 나눌 수 없는 대유형 개인 결과의 성격·재물운 밖 절 문장, 모든 픽스처 결과의 반응 항목이 기준과 같다. 단 `undivided` 결과의 반응 항목은 항목 키·개수·순서가 모두 같고 글은 `diffTypePageFixes` 가 낸 고친 위치의 글에서만 다를 수 있다. 나눌 수 있는 대유형 결과의 반응 항목은 글까지 같다.
- `countSubtypeChanges` 둘·`countTypeChanges` 둘의 `changed` 가 모두 빈 목록이다. `typeCoveragePasses(coverage)` 가 true 다. 같은 입력의 두 `computeAxes`·두 `subtypeSnapshot` 결과가 깊은 비교로 같다.
- 지금 판의 `SUB_AXIS_IDS`·`TYPE_KEYS` 가 `before.subAxisIds`·`before.typeKeys` 와 더한 것·빠진 것 없이 같고 순서도 같다. `SUB_AXIS_IDS` 가 19개, `TYPE_KEYS` 가 32개다.
