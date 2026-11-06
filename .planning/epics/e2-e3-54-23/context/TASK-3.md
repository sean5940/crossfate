# context TASK-3 — 문장과 유형 이름 다시 쓰기, 그 TC 원문

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-3 이 따르는 설계·테스트 계획 원문의 사본이다. 원문과 다르면 원문이 이긴다. 시그니처는 `context/TASK-0a.md` 2절, 화면 명세 3절 문구 표는 `brief.md` 5.1·5.2절(승인 blob 인용)이다.

## 1. 출처

| 원본 경로(Product) | git_blob | 이 파일의 절 |
|---|---|---|
| decisions/adr/0026-birth-only-timing-axes.md | 092a1fedee32fd00a736269620a4512597b6f570 | 2절(2.5) |
| decisions/uxdr/0021-timing-item-and-luck-deep-entry.md | 9c30eccd20525006bab9df0576021b24db7c6c81(입력 사본, 승인 blob 은 `brief.md` 4절 `abc8d68f…`) | 2절 끝(새 글 규칙) |
| epics/e2-e3-54-23/test-plan.md | fd4f7fa030a0b01b8fa106c9b3802a929986fbe2 | 3절(TC 원문) |

2026-11-06 S4a 재계획에서 새 판 해시로 고쳤다. 두 번째 재계획(Q-e2-e3-54-23-02 답 「조건 낮추기」)의 새 판도 이 파일의 발췌(ADR-0026 2.5, UXDR-0021 새 글 규칙, TC-e2-e3-54-23-015)와 글자가 같다. 그 판의 변경은 유형 분포 배포 전제와 N절이다.

## 2. ADR-0026 2.5 문장과 유형 이름 (원문)

- 시기 특징 문장은 `TIMING_SENTENCES[locale][band]` 세 문장이다. 값은 UX-e2-e3-54-23-01 3절 표(ko·en) 그대로이고 나이 숫자가 없다. 다른 지원 로캘이 생기면 같은 표를 채운다.
- E2·E3 의 나머지 특징 문장(`packages/narrate/src/profile.ts:196-205` 자리)은 2.2·2.3 의 뜻으로 다시 쓴다. E2 는 구간마다 하나, E3 는 부호마다 하나다. 다시 쓴 문장은 ADR-0019 의 한국어 문장 규칙(문체 검사)을 받는다.
- E2·E3 뜻을 담은 유형 이름 조각(`typeNames.ts:108-111` 자리)은 「피다」 계열 시기 뜻으로 바꾼다. 유형 키 집합 32 와 키 문자열은 바꾸지 않는다(REQ-e2-e3-54-23-005).
- 금지 낱말 `CURRENT_PHASE_WORDS`: ko `현재`·`지금`·`올해`·`요즘`·`국면`, en `now`·`current`·`this year`·`these days`·`phase`(UXDR-0021 제안을 받는다). en 은 대소문자를 가리지 않는 낱말 경계 일치다(`know` 의 `now` 는 걸리지 않는다). E2·E3 특징 문장 전체, 시기 특징 문장 셋, E2·E3 뜻을 담은 유형 이름 전체가 이 목록에 0번 걸려야 한다(AC-e2-e3-54-23-014). 유형 이름 가운데 E2·E3 뜻을 담은 것의 목록은 `TIMING_TYPE_NAME_KEYS` 로 둔다.

E2·E3 의 뜻(ADR-0026 2.2·2.3 요지): E2 는 「언제 피는가」(이른·중간·늦은 구간), E3 는 「피는 흐름의 꼴」 이고 양수는 「갈수록 넓어지는 흐름」, 음수는 「일찍 다진 것을 지키는 흐름」 이다.

UXDR-0021 부연 원문:

> - 유형 이름과 E2·E3 특징 문장의 새 글 규칙: 「피다」 계열 시기 뜻으로 말하고 현재 국면 낱말을 쓰지 않는다. 한국어 금지 목록은 PRD AC-e2-e3-54-23-014 의 다섯(현재·지금·올해·요즘·국면)이고 en 판은 now·current·this year·these days·phase 로 제안한다. 엔지니어·QA 트랙이 이 목록을 시험 목록으로 받는다.

## 3. TC 원문 (테스트 계획 2절)

### TC-e2-e3-54-23-015 E2·E3 특징 문장·시기 문장·시기 유형 이름에 현재 국면 낱말이 0번이다
verifies: AC-e2-e3-54-23-014; oracle: integration

- 전제: 지원하는 언어 판 목록.
- 동작: `CURRENT_PHASE_WORDS` 를 읽는다. `findCurrentPhaseWords` 를 거짓 통과 막기 입력으로 부른다: ko `'지금 국면이 열려요'`·`'요즘 들어'`, en `'Right now you are in a phase'`·`'This year matters'`·`'You know it'`·`'currently'`. 언어 판마다 `E2_E3_TRAIT_SENTENCES[locale]` 의 모든 문장, `TIMING_SENTENCES[locale]` 의 세 문장, `TIMING_TYPE_NAME_KEYS` 의 키마다 `typeName(key, locale)` 에 `findCurrentPhaseWords(text, locale)` 를 부른다.
- 관측 결과: `CURRENT_PHASE_WORDS.ko` 가 `현재`·`지금`·`올해`·`요즘`·`국면` 다섯과 같은 집합이고 `.en` 이 `now`·`current`·`this year`·`these days`·`phase` 다섯과 같은 집합이다(UXDR-0021). 거짓 통과 막기 입력의 결과가 차례로 `['지금', '국면']`·`['요즘']`·`['now', 'phase']`·`['this year']`·`[]`·`[]` 와 같은 집합이다(`know`·`currently` 는 낱말 경계라 걸리지 않는다. `currently` 를 걸어야 한다고 보면 N절 3). `E2_E3_TRAIT_SENTENCES` 의 각 언어 판에서 `e2` 세 구간과 `e3` 양·음이 모두 비어 있지 않다. `TIMING_TYPE_NAME_KEYS` 가 `TYPE_KEYS` 의 부분집합이다. 모든 검사 대상의 결과가 빈 목록이다(걸린 문장과 이름 0개). 0개가 아니면 실패 메시지에 언어 판·문장·걸린 낱말을 싣는다.
