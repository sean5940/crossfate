<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: newyear-tojeong-ddi
task-id: TASK-2
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-newyear-tojeong-ddi-002, REQ-newyear-tojeong-ddi-004, REQ-newyear-tojeong-ddi-005]
tested-by: [TC-newyear-tojeong-ddi-007, TC-newyear-tojeong-ddi-009, TC-newyear-tojeong-ddi-010, TC-newyear-tojeong-ddi-011, TC-newyear-tojeong-ddi-012]
authors: []
decided-by: [ADR-0072]
input-docs:
  - .planning/epics/newyear-tojeong-ddi/brief.md
  - .planning/epics/newyear-tojeong-ddi/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 신년 글 조회 함수와 띠·삼재·기준 글, 상괘 1~4 의 토정비결 글

## 1. 목적

`packages/narrate/src/newyear/` 의 글 조회 함수를 채우고, 2027 띠 글 열둘·삼재 단계 글 넷·갈림 설명 글·기준 설명 글 둘·참고용 문장을 짓는다. 상괘 1~4 의 72괘 글(총평 하나와 열두 달 글, 936 조각)도 짓는다(ADR-0072 2절 7).

- 연결되는 brief 능력: REQ-newyear-tojeong-ddi-002(상괘 1~4 몫), REQ-newyear-tojeong-ddi-004, REQ-newyear-tojeong-ddi-005.
- 끝나면: `tojeongReading`·`ddiYearReading`·`listNewyearTexts` 가 실제 글을 돌려준다. 상괘 5~8 은 TASK-3 이 채운다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). TASK-0a `impl/TASK-0a.md` 의 실제 경로를 따른다.
  - `packages/narrate/src/newyear/readings.ts`(와 TASK-0a 가 타입을 옮겼으면 그 파일): `tojeongReading`(없는 키는 `unknown_gua`), `ddiYearReading`(2027 밖은 `no_text_for_year`, `yearText` 는 stage·split 과 상관없이 같다, `splitText` 는 split 일 때만), `listNewyearTexts`(TC-008 (1) 의 모든 글). 글 상수 `DDI_YEAR_READINGS`(2027, 띠 지지 순 12개)·`SAMJAE_STAGE_TEXTS`·`BASIS_SPLIT_TEXT`·`TOJEONG_BASIS_TEXT`·`DDI_BASIS_TEXT`·`NEWYEAR_DISCLAIMER`.
  - `packages/narrate/src/newyear/tojeong-1.ts`~`tojeong-4.ts`: 상괘 1~4 의 18괘씩.
  - 고정 글 단위 시험 `packages/narrate/src/newyear/__tests__/fixed-texts.test.ts`: TC-007·008 이 보는 낱말 조건을 이 task 의 고정 글에 미리 건다.
  - 구현 문서 `.planning/epics/newyear-tojeong-ddi/impl/TASK-2.md`.
- 글 조건(context 4절 원문): 해요체, 새로 지은 글. 원문·해설본·다른 서비스 글을 입력으로 쓰지 않는다. 총평 150자 이상, i 번째 달 글은 80자 이상이고 `(i+1)월` 이 든다(앞에 숫자 없이). 글자 수는 공백을 뺀 코드 포인트 수다. 조각끼리 글자까지 같지 않다. 금지 낱말 0건, fortune-calendar 올해 운세 글과 같은 문장·연속 20자 같은 구간 0건이다. 겁주는 단정(「반드시」·「피할 수 없는」)과 건강·투자 조언으로 읽히는 글을 쓰지 않는다.
- 명시적 제외: 상괘 5~8 파일(`tojeong-5.ts`~`tojeong-8.ts`, TASK-3). `packages/engines`(TASK-1). 화면·이벤트.
- 건드리면 회귀 나는 것: fortune-calendar 올해 운세 글과 `listYearFortuneTexts`, narrate 의 기존 내보내기.

## 3. 의존성

- 선행 task: TASK-0m(스텁·인수 시험이 머지된 뒤).
- 외부 자원·결정: 없음.

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/newyear-tojeong-ddi/readings.test.ts test/acceptance/newyear-tojeong-ddi/readings-upper.test.ts -t "TC-newyear-tojeong-ddi-0(07|09|10|11|12)"` 에서 TC-007·009·010·011·012 가 모두 green 이다.
- [ ] V2: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다.
- [ ] V3: `fixed-texts.test.ts` 가 green 이다. `TOJEONG_BASIS_TEXT` 에 「상괘」·「중괘」·「하괘」·「태세」, `DDI_BASIS_TEXT`·`BASIS_SPLIT_TEXT` 에 「입춘」 과 정규식 `설(?![명정계득치문립])`, `NEWYEAR_DISCLAIMER` 에 「오락」·「참고」, `SAMJAE_STAGE_TEXTS` 넷에 저마다 「들삼재」·「눌삼재」·「날삼재」·「삼재 아님」 이 든다.
- [ ] V4: 아래 명령이 0줄이다. `git grep -n -E "죽음|죽을|죽는|사망|횡사|객사|사고|질병|병에 걸|중병|불치|수술|입원|병원|투자|주식|코인|가상화폐|부동산|대출|매수|매도|로또|재앙|저주|파멸|파산|망한다|큰일 난다|피를 본|흉사|화를 당" -- packages/narrate/src/newyear/readings.ts packages/narrate/src/newyear/tojeong-1.ts packages/narrate/src/newyear/tojeong-2.ts packages/narrate/src/newyear/tojeong-3.ts packages/narrate/src/newyear/tojeong-4.ts`
- [ ] V5: `git diff --stat epic/newyear-tojeong-ddi...HEAD` 에 `packages/narrate/src/newyear/tojeong-5.ts`~`tojeong-8.ts` 와 `packages/engines/` 경로가 0개다.

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md

- 기본 갈래(글을 짓는 법): 괘 번호마다 상·중·하 세 자리의 뜻을 따로 정하지 않는다. 한 해 흐름(이른 봄·여름·가을·겨울)과 관계·일·마음가짐 같은 생활 영역을 괘마다 다르게 묶어 짓는다. 고른 짓는 틀을 「판정 요약」 에 적어 TASK-3 이 같은 틀로 잇게 한다(ADR-0072 2절 7, REQ-newyear-tojeong-ddi-002).
- 기본 갈래(겹침 확인): TC-008 은 TASK-3 뒤에야 green 이 된다. 그래서 이 task 는 자기 글을 `listYearFortuneTexts('ko')` 와 견주는 확인을 구현 문서에 남긴다. 확인 방법은 TC-008 (4)와 같은 문장·20자 구간 견주기다. 걸린 구간이 있으면 고친다(테스트 계획 TC-008).
- 기본 갈래(삼재 글 말투): 삼재 단계 글은 담담하게 쓴다. 경고·위험 낱말을 쓰지 않는다(DESIGN.md Do's and Don'ts 「삼재를 겁주지 않는다」).
- 남은 위험: 72괘 글이 비슷한 틀로 되풀이되면 「두루뭉술」 불만이 남는다. 분량 하한과 겹침 0건만 기계로 보고 질은 S5 사람 검토가 본다(ADR-0072 3절 Risks).
