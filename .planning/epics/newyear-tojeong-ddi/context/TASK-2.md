# TASK-2 정본 사본

워커는 Product 저장소를 읽지 못한다. 이 파일이 TASK-2 가 따르는 요구·설계·시험 원문의 사본이다. TASK-3 도 같은 글 조건을 따른다(context/TASK-3.md).

## 1. PRD 요구와 수용 기준 원문

원본: product/epics/newyear-tojeong-ddi/prd.md (git_blob 574bcea45a2accf92387316b01679e6bdd4961f1)

### REQ-newyear-tojeong-ddi-002 괘마다 한 해 총평과 열두 달 글을 낸다
pursues: HYP-newyear-tojeong-ddi-03; priority: must; scope: in

괘 번호가 정해지면 시스템은 그 괘의 한 해 총평 하나와 1월부터 12월까지 달마다 글 하나를 내야 하고, 144괘의 글 1,872 조각은 모두 이 에픽에서 새로 지은 글이어야 한다(A-newyear-tojeong-ddi-07).

### AC-newyear-tojeong-ddi-004 144괘마다 총평 하나와 열두 달 글이 있고 1,872 조각이 모두 다르다
refines: REQ-newyear-tojeong-ddi-002; priority: must

144개 괘 번호마다 토정비결 글을 조회하면 괘마다 150자 이상의 총평 하나와 달 이름(1월~12월)이 든 80자 이상의 달 글 열둘이 나오고, 1,872 조각 가운데 글자까지 같은 조각이 하나도 없다.

### REQ-newyear-tojeong-ddi-004 띠마다 그해 운세 글과 삼재 단계 글과 띠 기준 설명 글을 낸다
pursues: HYP-newyear-tojeong-ddi-04; priority: must; scope: in

띠와 삼재 단계가 정해지면 시스템은 그 띠의 보려는 해 운세 글 하나, 삼재 단계 글 하나, 갈림 표지가 있으면 두 기준의 띠가 왜 다른지 밝히는 글 하나를 내야 한다.

### AC-newyear-tojeong-ddi-007 2027년 띠 글 열둘과 삼재 단계 글 넷과 갈림 설명 글이 있다
refines: REQ-newyear-tojeong-ddi-004; priority: must

띠 12개마다 보려는 해 2027 의 띠 글과 삼재 단계 넷의 글과 갈림 설명 글을 조회하면 띠 글 열둘이 모두 비어 있지 않고 서로 다르며 글마다 그 띠 이름과 「2027」 이 들어 있고, 삼재 단계 글 넷에는 저마다 그 단계 이름이 들어 있으며, 갈림 설명 글에는 「입춘」 과 「설」 이 모두 들어 있다.

### REQ-newyear-tojeong-ddi-005 두 기능의 글은 쓴 기준을 밝히고 참고용임을 적으며 겁주지 않고 기존 올해 운세와 겹치지 않는다
pursues: HYP-newyear-tojeong-ddi-03; priority: must; scope: in

두 기능이 결과를 낼 때 시스템은 쓴 기준(토정비결은 괘 셈 규칙과 쓴 해, 띠는 입춘·설 두 기준)을 밝히는 글과 오락·참고용이라는 문장을 함께 내야 하고, 겁주는 글과 건강·투자 조언으로 읽히는 글을 내지 않아야 하며, 기존 「올해와 이번 주 운세」(fortune-calendar)의 올해 운세 글과 같은 문장을 쓰지 않아야 한다(A-newyear-tojeong-ddi-09).

### AC-newyear-tojeong-ddi-008 모든 글에 기준 설명과 참고용 문장이 있고 금지 낱말과 겹침이 0건이다
refines: REQ-newyear-tojeong-ddi-005; priority: must

토정비결 글 1,872 조각과 띠·삼재·갈림 글 모두를 모아 검사하면 토정비결 결과와 띠 결과마다 쓴 기준을 밝힌 글과 오락·참고용 문장이 있고, S3 QA 가 시험 계획에 적은 금지 낱말 목록(죽음·사고·질병·투자 권유처럼 겁주거나 조언하는 말)에 걸리는 낱말이 0건이며, fortune-calendar 올해 운세 글과 견줘 글자까지 같은 문장과 연속 20자 이상 같은 구간이 0건이다.

PRD N절 「글 분량과 질」 원문: 총평 150자·달 글 80자 하한은 두루뭉술한 짧은 풀이를 막으려는 하한이고 PO 가 정했다. 글은 원문·해설본·다른 서비스 글을 입력으로 주지 않고 새로 짓는다(A-newyear-tojeong-ddi-07). 출간 해설본은 시험 입력으로 가질 수 없어 겹침 검사는 fortune-calendar 올해 운세 글에만 건다(AC-newyear-tojeong-ddi-008).

PRD N절 「띠 글의 해」 원문: 이번 증분은 2027년 띠 글만 짓는다. 계산은 지원하는 해 전부에서 돌지만 2027 밖의 해에 띠 글을 요청하면 글 없음 표지를 내는 것으로 S3 엔지니어가 설계한다.

## 2. ADR-0072 2절 부연 7 과 6절 narrate 시그니처 원문

원본: product/decisions/adr/0072-tojeong-ddi-calc-and-texts.md (git_blob 521a8de6e43751b6e231519070ba5a5950efa057)

7. 글. 글은 `packages/narrate/src/newyear/` 에 ko 상수로 둔다. `TOJEONG_READINGS` 는 144괘 키(`"811"` 꼴 세 자리)마다 총평 하나(150자 이상)와 달 글 열둘(1월~12월 달 이름이 들어가고 80자 이상)이다. `DDI_YEAR_READINGS` 는 2027 띠 열두 개 글이고 글마다 그 띠 이름과 「2027」 이 든다. `SAMJAE_STAGE_TEXTS` 넷은 저마다 단계 이름이 든다. `BASIS_SPLIT_TEXT` 는 「입춘」 과 「설」 이 든다. 기준 설명 글(`TOJEONG_BASIS_TEXT`·`DDI_BASIS_TEXT`)과 참고용 문장(`NEWYEAR_DISCLAIMER`)은 결과마다 붙는다. 2027 밖의 해에 띠 글을 요청하면 `{ ok: false, error: 'no_text_for_year' }` 다(PRD N절 「띠 글의 해」). 글은 원문·해설본·다른 서비스 글을 입력으로 주지 않고 새로 짓는다. 길어 파일을 괘 상괘별 여덟 파일로 나눈다.

```text
packages/narrate/src/newyear/readings.ts
  export type TojeongReading = { overview: string; months: readonly [string, string, string, string, string, string, string, string, string, string, string, string] }
  export const TOJEONG_READINGS: Readonly<Record<string, TojeongReading>> // 키 144개, 상괘별 파일 tojeong-1.ts ~ tojeong-8.ts 를 모은다
  export const DDI_YEAR_READINGS: Readonly<Record<number, readonly string[]>>  // 이번 증분은 2027 하나, 띠 지지 순 12개
  export const SAMJAE_STAGE_TEXTS: Readonly<Record<SamjaeStage, string>>
  export const BASIS_SPLIT_TEXT: string
  export const TOJEONG_BASIS_TEXT: string
  export const DDI_BASIS_TEXT: string
  export const NEWYEAR_DISCLAIMER: string
  export type NewyearTextError = 'no_text_for_year' | 'unknown_gua'
  export function tojeongReading(guaKey: string):
    { ok: true; reading: TojeongReading; basisText: string; disclaimer: string } | { ok: false; error: NewyearTextError }
  export function ddiYearReading(ddiBranch: number, year: number, stage: SamjaeStage, split: boolean):
    { ok: true; yearText: string; samjaeText: string; splitText: string | null; basisText: string; disclaimer: string }
    | { ok: false; error: NewyearTextError }
  export function listNewyearTexts(): readonly string[]                   // 겹침·금지 낱말 시험이 모든 글을 꺼낸다

packages/narrate/src/index.ts
  export * from './newyear/readings'
```

`SamjaeStage`·`ALL_GUA_KEYS`·`DDI_NAMES` 는 `@crossfate/engines`(`packages/engines/src/newyear/ddi.ts`·`tojeong.ts`)에서 가져온다. 이 값들은 TASK-0a 가 이미 채웠다.

## 3. 테스트 계획 원문(TASK-2 tested-by)

원본: product/epics/newyear-tojeong-ddi/test-plan.md (git_blob 7359b36357d1044f3952ffe0093cc1d27171fd05)

공통 규칙(1절 발췌):

- 「던지지 않는다」 는 함수 호출을 `expect(() => f(x)).not.toThrow()` 로 감싸 보고, 같은 호출의 반환 값을 따로 단언한다.
- 글자 수는 공백(공백·줄바꿈·탭)을 뺀 유니코드 코드 포인트 수(`[...s.replace(/\s/g, '')].length`)다. 하한 판정에서 더 엄격한 쪽으로 읽었다.
- 「달 이름 N월이 든다」 는 앞에 숫자가 붙지 않은 `N월`(정규식 `(?<![0-9])N월`)이 있다는 뜻이다. 「11월」 안의 「1월」 은 1월로 세지 않는다.
- 「설」 이 든다는 것은 「설명·설정·설계·설득·설치·설문·설립」 의 일부가 아닌 「설」(정규식 `설(?![명정계득치문립])`)이 한 번 이상 있다는 뜻이다.

### TC-newyear-tojeong-ddi-007 2027 띠 글 열둘이 서로 다르고 띠 이름과 「2027」 을 담으며 삼재 단계 글 넷과 갈림 설명 글이 정해진 낱말을 담는다
verifies: AC-newyear-tojeong-ddi-007; oracle: widget

- 동작: 띠 지지 0~11 마다 `ddiYearReading(b, 2027, stage, split)` 을 stage 넷 × split 둘로 부른다. `SAMJAE_STAGE_TEXTS` 와 `BASIS_SPLIT_TEXT` 를 읽는다. `ddiYearReading(0, 2028, 'none', false)` 와 `ddiYearReading(0, 2026, 'none', false)` 도 부른다.
- 관측 결과: 2027 호출은 모두 `ok: true` 다. 띠마다 `yearText` 는 stage·split 과 상관없이 같고 빈 문자열이 아니며 `DDI_NAMES[b]` 와 「2027」 이 들어 있다. 띠 열둘의 `yearText` 는 서로 다르다. `samjaeText` 는 `SAMJAE_STAGE_TEXTS[stage]` 와 같다. `SAMJAE_STAGE_TEXTS.deul` 에 「들삼재」, `.nul` 에 「눌삼재」, `.nal` 에 「날삼재」, `.none` 에 「삼재 아님」 이 든다(단계 이름은 REQ-newyear-tojeong-ddi-003). `split: true` 면 `splitText` 가 `BASIS_SPLIT_TEXT` 이고 `false` 면 `null` 이다. `BASIS_SPLIT_TEXT` 에 「입춘」 과 1절 규칙의 「설」 이 모두 든다. 2028·2026 호출은 `{ ok: false, error: 'no_text_for_year' }` 이고 던지지 않는다.

### TC-newyear-tojeong-ddi-009 상괘 1 의 18괘 글이 분량·달 이름 하한을 채우고 서로 겹치지 않는다
verifies: AC-newyear-tojeong-ddi-004; oracle: widget

- 동작: 상괘가 1 인 키 18개(중 1~6 × 하 1~3)마다 `tojeongReading(key)` 을 부른다.
- 관측 결과: 18개 모두 `ok: true` 이고 총평 150자 이상, 달 글 열둘이 저마다 80자 이상이며 i 번째 글에 `(i+1)월` 이 든다. 18괘의 234 조각 가운데 글자까지 같은 조각이 없다. 다른 상괘의 글은 보지 않는다(상괘 파일 `tojeong-1.ts` 를 쓰는 task 하나로 green 이 된다).

### TC-newyear-tojeong-ddi-010 상괘 2 의 18괘 글이 분량·달 이름 하한을 채우고 서로 겹치지 않는다
verifies: AC-newyear-tojeong-ddi-004; oracle: widget

- 동작과 관측 결과: TC-newyear-tojeong-ddi-009 와 같고 상괘 2(`tojeong-2.ts`)의 18괘를 본다.

### TC-newyear-tojeong-ddi-011 상괘 3 의 18괘 글이 분량·달 이름 하한을 채우고 서로 겹치지 않는다
verifies: AC-newyear-tojeong-ddi-004; oracle: widget

- 동작과 관측 결과: TC-newyear-tojeong-ddi-009 와 같고 상괘 3(`tojeong-3.ts`)의 18괘를 본다.

### TC-newyear-tojeong-ddi-012 상괘 4 의 18괘 글이 분량·달 이름 하한을 채우고 서로 겹치지 않는다
verifies: AC-newyear-tojeong-ddi-004; oracle: widget

- 동작과 관측 결과: TC-newyear-tojeong-ddi-009 와 같고 상괘 4(`tojeong-4.ts`)의 18괘를 본다.

## 4. 글을 지을 때 지킬 조건

TC-004·008 은 TASK-3 몫이지만 그 TC 가 이 task 의 글도 함께 본다. 그래서 TASK-2 의 글도 처음부터 아래를 지킨다.

- TC-008 금지 낱말 원문(테스트 계획 TC-008, 부분 문자열로 찾는다): 죽음, 죽을, 죽는, 사망, 횡사, 객사, 사고, 질병, 병에 걸, 중병, 불치, 수술, 입원, 병원, 투자, 주식, 코인, 가상화폐, 부동산, 대출, 매수, 매도, 로또, 재앙, 저주, 파멸, 파산, 망한다, 큰일 난다, 피를 본, 흉사, 화를 당. 부분 문자열이라 「사고방식」·「투자한 시간」 같은 말도 걸린다.
- TC-008 관측 결과 (2) 원문: 모든 토정비결 결과의 `basisText` 가 빈 문자열이 아니고 「상괘」·「중괘」·「하괘」·「태세」 가 들며, 모든 띠 결과의 `basisText` 가 빈 문자열이 아니고 「입춘」 과 1절 규칙의 「설」 이 든다. 두 결과 모두 `disclaimer` 에 「오락」 과 「참고」 가 든다.
- TC-008 관측 결과 (4) 요지: 신년 글의 문장이 fortune-calendar 올해 운세 글(`listYearFortuneTexts('ko')`, `apps/web/server/results/korean-sentences.ts`)의 문장과 같으면 안 되고, 연속 20 코드 포인트 구간도 겹치면 안 된다. 비교 전에 공백 덩어리를 공백 하나로 줄인다.
- TC-004 요지: 144괘의 1,872 조각이 서로 글자까지 다 달라야 한다. 상괘 파일끼리도 같은 조각을 쓰지 않는다. 달 글은 판에 박은 머리말을 되풀이하지 말고 괘마다 다르게 짓는다.
- `listNewyearTexts()` 는 TOJEONG_READINGS 의 총평·달 글 전부, 2027 띠 글 열둘, SAMJAE_STAGE_TEXTS 넷, BASIS_SPLIT_TEXT, TOJEONG_BASIS_TEXT, DDI_BASIS_TEXT, NEWYEAR_DISCLAIMER 를 모두 돌려준다(TC-008 동작 (1)).

말투(Product DESIGN.md 「말투」 절 사본, brief.md 121~127행에서 옮김. 원본 git_blob e9f69acd):

> - 주 사용자: 20~30대 휴대폰 방문자. 가볍게 재미로 본다.
> - 말투: 해요체, 문장은 짧게. 버튼은 「동사 + 명사」 로 무엇이 일어나는지 말한다.
> - 쓰지 않을 말: 「확인」 단독 버튼, 「Submit」, 겁주는 운명 단정(「반드시」·「피할 수 없는」), 결제·가격 문구(첫 화면).

DESIGN.md Don't(brief.md 198행): 삼재를 경고색·위험 아이콘으로 겁주지 않는다. 삼재 단계 글도 같은 결로 담담하게 쓴다.

글 짓기: 원문·해설본·다른 서비스 글을 입력으로 쓰지 않는다(ADR-0072 2절 7, A-newyear-tojeong-ddi-07). 건강·투자 조언으로 읽히는 글을 쓰지 않는다(REQ-005).
