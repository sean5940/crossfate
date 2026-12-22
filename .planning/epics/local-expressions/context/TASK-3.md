# TASK-3 정본 사본

워커는 Product 저장소를 읽지 못한다. 이 파일이 TASK-3 이 따르는 원문 사본이다.

| 사본 | 원본 | git_blob |
|---|---|---|
| 1절 | Product `epics/local-expressions/questions.md` 「AC-local-expressions-006 의 세는 법을 고친다」 | 25723907cad1273a489221f97a4e5f7533b37469 |
| 2절 | Product `epics/local-expressions/test-plan.md` TC-local-expressions-006(재승인 뒤 판) | 9c366f5812573b04a782e4e654b34912f0ee7aaa |
| 3절 | Product `epics/local-expressions/prd.md` AC-local-expressions-006(재승인 c1b729e 판) | c1b729eb3c25155e4b4d00a29644c0ecbabab58b |
| 4절 | Product `decisions/adr/0074-locale-route-and-expression-packs.md` 2.7 의 AC-006 시험 문장 | 5072db8feda894c53b190eec6f231c24c0468592 |

## 1. 세는 법 결정(원문)

질문이 아니라 S2 와 S3 QA 트랙과 S4a 가 다시 돌 때 따를 입력이다. 테스트 계획 N절 「상류 확인 1」 의 제안을 받아들인다.

- 문제: 같은 요청 키는 세 언어에서 결과가 같아야 한다. 그래서 세 언어 결과를 모은 3,000건은 서로 다른 뽑기 1,000건을 세 번 센 것이고 카이제곱 통계량이 세 배가 된다.
- 잰 값(TASK-2 작업 폴더, 2026-12-22): 3,000건으로 세면 34.32 로 기각값 33.72 를 넘는다. 1,000건으로 한 번만 세면 11.44 라 넘지 않는다. 뽑기 확률이 틀린 증거는 없다.
- 고칠 문장: 「세 언어 결과를 모은 등급 빈도」 를 「서로 다른 요청 키 1,000개의 한국어 결과로 센 등급 빈도」 로 바꾼다. 유의수준 0.0001 과 기각값 33.72 와 요청 키 `req-0000`~`req-0999` 는 그대로 둔다. 세 언어 결과가 같은지 보는 단언과 확률 칸이 없는지 보는 단언도 그대로다.
- 바꾸는 범위: PRD 의 AC 한 문장, 테스트 계획의 TC-local-expressions-006, 그 시험 파일 `test/acceptance/local-expressions/expressions-draw.test.ts` 뿐이다. 다른 요구와 설계는 바꾸지 않는다.
- S4a: 시험 파일은 QA 소유다. 그 단언을 고치는 QA task 하나를 TASK-2 앞에 더하고 TASK-2 를 이어 간다. 끝난 task 는 다시 열지 않는다. TASK-2 작업 폴더의 커밋하지 않은 자료는 버리지 않고 이어 쓴다.

## 2. 테스트 계획 TC-006(원문)

### TC-local-expressions-006 같은 뽑기 요청은 언어가 달라도 같은 등급과 막대 번호를 내고 표현 자료에 확률 칸이 없다
verifies: AC-local-expressions-006; oracle: integration

- 전제: 요청 키 `req-0000`~`req-0999` 1,000개. 확률표 `OMIKUJI_SLIP_GRADE_WEIGHTS`.
- 동작: 요청 키마다 ko·en·ja 세 언어로 `drawLocalizedSlip({ requestKey, locale, random: createSeededRandom(seedOfRequestKey(requestKey)) })` 를 한 번씩 부른다. 부를 때마다 난수기를 새로 만든다.
- 관측 결과:
  - 요청 키마다 세 결과의 `outcome` 등급 키와 막대 번호가 모두 같다(불일치 0건).
  - 서로 다른 요청 키 1,000개의 한국어(ko) 결과 1,000개로 센 등급 빈도로 확률표 기대값에 대한 카이제곱 적합도 통계를 구하면 자유도 9, 유의수준 0.0001 의 기각값 33.72 이하다. en·ja 결과는 빈도에 더하지 않는다(같은 키의 세 결과는 같은 뽑기라 모으면 같은 1,000건을 세 번 센다, questions.md 「AC-local-expressions-006 의 세는 법을 고친다」). 기대값이 5 미만인 등급이 있으면 그 수를 시험 출력에 남긴다.
  - 양성 대조: 빈도 합이 정확히 1,000 이다(3,000 이 아니다).
  - 표현 자료 파일(`content/expressions/omikuji.en.ts`·`omikuji.ja.ts`·`features.en.ts`·`features.ja.ts`)의 객체 키와 원문에 `weight`·`prob`·`probability`·`odds`·`order`·`rank`·`stick` 이름의 칸이 0개다. 양성 대조로 같은 검사기가 `{ grades: { daikichi: { weight: 1 } } }` 에서 1건을 찾는다.
  - 양성 대조: 1,000 키에서 나온 서로 다른 등급 수가 2 이상이다(난수기가 실제로 돈다).

테스트 계획 N절(같은 blob): 「시험 파일 `test/acceptance/local-expressions/expressions-draw.test.ts` 의 단언 고침은 S4a QA task 몫이다.」

## 3. AC-local-expressions-006(원문)

시험 문맥에서 서로 다른 요청 키 1,000개마다 서버 뽑기 발급을 ko·en·ja 세 언어로 한 번씩 불러 실행하면 같은 요청 키의 세 결과가 등급 키와 막대 번호에서 모두 같고, 서로 다른 요청 키 1,000개의 한국어 결과로 센 등급 빈도가 한국어 확률표 기대값에 대한 카이제곱 적합도 검정에서 유의수준 0.0001 로 기각되지 않으며, 표현 자료 파일에 확률이나 등급 순서를 담은 칸이 0개다.

## 4. ADR-0074 2.7 의 시험 문장(원문)

AC-006 시험은 `drawLocalizedSlip({ requestKey, locale, random })` 을 같은 요청 키·같은 시드로 세 언어 불러 `outcome` 이 같은지 보고, 서로 다른 요청 키 1,000개의 한국어 결과로 센 등급 빈도를 `OMIKUJI_SLIP_GRADE_WEIGHTS` 기대값에 카이제곱 검정한다. 세 언어 결과를 모아 세지 않는다. 같은 키의 세 결과는 같은 뽑기라 모으면 같은 1,000건을 세 번 세어 통계량이 세 배가 된다(questions.md 「AC-local-expressions-006 의 세는 법을 고친다」). 시드는 시험 도우미 `seedOfRequestKey(requestKey)` 가 키에서 만든다.

## 5. 지금 시험 파일에서 고칠 자리(계획 세션이 본 값)

`test/acceptance/local-expressions/expressions-draw.test.ts`(TASK-0d 가 씀) 의 한 `it` 안이다.

- 세 언어 고리 안에서 `counts.set(outcome.grade, …)` 를 언어마다 부른다. 이것을 `locale === "ko"` 결과에서만 세게 바꾼다.
- `const drawn = REQUEST_KEYS.length * LOCALES.length;` 를 `REQUEST_KEYS.length`(1,000)로 바꾼다. 기대값 `expected` 는 이 값을 쓴다.
- 빈도 합이 정확히 1,000 인지 보는 양성 대조 `expect(...).toBe(1_000)` 을 카이제곱 단언 앞에 더한다.
- 그대로 두는 것: 시험 이름(TC-ID 앞머리와 글), `REQUEST_KEYS`, `CHI_SQUARE_LIMIT = 33.72`, 언어 불일치 단언, 나온 등급 수 ≥ 2 단언, 확률 칸 검사 단언 넷, `vi.mock` 줄.

epic root 의 `drawLocalizedSlip` 은 스텁이다(`apps/web/server/omikuji/localized-draw.ts`). 늘 같은 결과 하나를 내고 난수기를 부르지 않는다. 그래서 고친 뒤에도 epic root 에서 TC-006 은 「나온 등급 수」 단언에서 assertion 으로 실패한다(red). TASK-2 가 몸통을 채우면 green 이 된다.
