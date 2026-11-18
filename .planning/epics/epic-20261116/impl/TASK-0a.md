# TASK-0a 구현 문서 (재계획 판 r2)

- 에픽: epic-20261116
- 브랜치: `feat/epic-20261116-TASK-0a-r2` (자른 곳 `origin/epic/epic-20261116` `7fe9219c`)
- 상태: batch 1 뒤 멈춤 (`spec_gap`, task V5 멈춤 조건 (3))
- 쓴 날: 2026-11-19

## 1. 판정 요약

### 지금 판정할 것

| 항목 | 값 | 사람이 정할 것 |
|---|---|---|
| 성격 특징에 유형 단위 문장이 없는 결과 | 나눌 수 있는 대유형 표본 601명 가운데 311명. 대유형 29개 가운데 23개에서 나온다 | 상류 확인 요청 「성격 특징에 세부형 문장이 없는 결과」. (a) 「나눌 수 있는 대유형의 결과는 세부형 문장 항목이 1개 이상」 조건을 「성격 특징에 세부형 문장이 있는 결과」 로 좁힘 / (b) 그런 결과가 나오는 대유형을 나눌 수 없는 대유형처럼 다룸 |

- (b) 를 고르면 나눌 수 있는 대유형이 29개에서 6개로 준다. 311명이 23개 대유형에 걸쳐 있기 때문이다.
- (a) 를 고르면 표본 604명 가운데 반응 항목에 세부형 문장이 드는 결과는 290명(앞 4개 안에 이미 있는 141명 + 마지막 자리가 바뀌는 149명)이고 나머지 311명과 나눌 수 없는 대유형 3명은 반응 항목이 바꾸기 전과 같다.

### 미결 사안

| 사안 | 상태 |
|---|---|
| 위 확인 요청의 답 | 답을 받기 전에는 batch 2(기준 파일·옛 결과 덤프)와 batch 3(스텁·반응 항목 고르기)을 시작하지 않는다 |

## 2. 재계획 판에서 이어 쓴 것

앞 판 브랜치 `feat/epic-20261116-TASK-0a`(끝 `563a1df6`, 원격에 올리지 않음)의 batch 1 코드를 `git show` 로 읽어 새 브랜치에 다시 썼다. 달라진 곳은 아래다.

- `SUBTYPE_SPEC` 이 32 키 전부를 갖고 나눌 수 없는 대유형 칸은 `null` 이다. `isDividedType`·`subtypeCountOf` 를 더했고 `Subtype.axis` 는 `null` 일 수 있다.
- `SUBTYPE_CODES` 는 61개, 새 목록 `SUBTYPE_SENTENCE_CODES` 는 58개다.
- `SUBTYPE_SENTENCES` 는 자료가 없는 유형 칸이 `null` 이다. `subtypeSentenceOverlaps` 는 `against`(`subtype`·`shared`)를 낸다.
- `calibrate-subtypes` 는 표본 1명 유형을 `spec` `null`·`undivided` 로 내고 종료 0 이다. 2명 이상인데 나뉘지 않거나 0명인 유형만 종료 1 이다. `reach` 에 네 칸을 더했다.

## 3. batch 계획과 진행

| batch | 내용 | 상태 |
|---|---|---|
| 1 | 새 파일만: 자르기 표·세부형 코드·문장 틀·자르기 스크립트와 그 시험, `calibrate-subtypes.json` | 끝 |
| 1 | 시험 도움 셋(`subtype-sample`·`subtype-regression`·`subtype-screen`) | 시작하지 않음(멈춤) |
| 2 | 바꾸기 전 기준 파일·옛 결과 덤프 | 시작하지 않음 |
| 3 | export·`ResultReading.subtype` 스텁·`selectReactionItems`·호출처 바꾸기 | 시작하지 않음 |

기존 파일은 하나도 고치지 않았다. 사용자에게 보이는 동작은 그대로다.

## 4. 확인 기록 (context/TASK-0a.md 4절)

`node apps/web/scripts/calibrate-subtypes.ts --out .planning/epics/epic-20261116/impl/calibrate-subtypes.json` 출력(2026-11-19, 로컬 워커 머신, Node 22)에서 옮겼다.

- 대유형 판정의 판정 열쇠: 성격 `domain:A`, 재물 `domain:B`(`TYPE_SENTENCE_JUDGMENTS`). 판정 값이 `<영역>_positive`·`<영역>_negative` 일 때만 유형 단위로 본다.
- 재물 문장 구획 id: `domain_b`. `reach.wealth.withTypeSentence` 가 604 라 모든 표본의 이 구획에 유형 단위 문장이 있다.
- 유형 키 → 유형 코드: `typeCodeOf` 가 narrate `TYPE_PART_CODE` 와 같은 표를 쓴다. 32 유형 키에서 `type32` 와 같은지 시험이 본다.
- `calibrate-subtypes` 출력: 유형마다 소축·자르는 값·세부형 인원은 `calibrate-subtypes.json` 의 `spec`·`coverage` 다. 나눌 수 없는 대유형은 발산-축적-속전-심화-만기, 축적-순환-만전-심화-조기, 축적-축적-속전-심화-조기 셋이다(각 표본 1명).
- `reach.personality.withTypeSentence`: 604. `reach.wealth.withTypeSentence`: 604.
- `reach.reactionWithoutTypeSentence.count`: 463(앞 다섯 s000·s001·s002·s003·s004). questions.md 의 463 과 같다.
- `reach.swapped.count`: 149(나눌 수 있는 대유형이고 특징 문장 뒤쪽에 유형 단위 문장이 있어 마지막 자리가 바뀔 결과).
- `reach.dividedWithoutFeatureTypeSentence`: count 311, 앞 다섯 s000·s002·s003·s004·s009, 대유형 23개(발산-순환-속전-확장-만기, 발산-순환-속전-확장-조기, 발산-순환-속전-심화-만기, 발산-순환-속전-심화-조기, 발산-순환-만전-확장-만기, 발산-순환-만전-확장-조기, 발산-순환-만전-심화-만기, 발산-순환-만전-심화-조기, 발산-축적-속전-확장-만기, 발산-축적-속전-확장-조기, 발산-축적-속전-심화-조기, 발산-축적-만전-확장-만기, 발산-축적-만전-확장-조기, 발산-축적-만전-심화-만기, 축적-순환-속전-확장-만기, 축적-순환-속전-확장-조기, 축적-순환-만전-확장-만기, 축적-순환-만전-심화-만기, 축적-축적-속전-확장-만기, 축적-축적-만전-확장-만기, 축적-축적-만전-확장-조기, 축적-축적-만전-심화-만기, 축적-축적-만전-심화-조기).
- `reach.undividedWithoutFeatureTypeSentence.count`: 0.
- `reach.undividedSharedOverlap`: 발산-축적-속전-심화-만기 / 축적-축적-속전-심화-조기 의 재물 공용 목록, 축적-순환-만전-심화-조기 / 축적-축적-속전-심화-조기 의 성격 공용 목록이 같다.
- `FIXED_SYSTEMS` 와 `TYPE_SENTENCE_JUDGMENTS` 의 겹침: 없음.
- 셈 맞춰 보기: 463 = 311(나눌 수 있고 특징에 없음) + 149(나눌 수 있고 뒤쪽에 있음) + 3(나눌 수 없는 대유형, 뒤쪽에 있음).
- 4절의 나머지 항목(`buildResultReading` 호출처, `pickReactionItems` 운영 호출처, 통째로 견주는 기존 시험 파일, 배포 체크리스트 경로 등)은 batch 2·3 에서 확인할 것이라 이번에는 확인하지 않았다.

## 5. V5 멈춤 조건 판정

| 조건 | 값 | 판정 |
|---|---|---|
| (1) `calibrate-subtypes` 종료 1 | 종료 0. 2명 이상인데 나뉘지 않는 유형과 0명 유형이 없다 | 해당 없음 |
| (2) `TYPE_SENTENCE_JUDGMENTS.wealth` 가 비거나 `reach.wealth.withTypeSentence` 가 0 | `["domain:B"]`, 604 | 해당 없음 |
| (3) `reach.dividedWithoutFeatureTypeSentence.count` 가 0 보다 큼 | 311 | 성립. batch 1 커밋과 이 기록만 남기고 멈춘다 |

## 6. 자가검증 기록

### batch 1

- 게이트: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261116` 가 `GATE_VERIFY_RESULT=green checks=5`.
- `node apps/web/scripts/calibrate-subtypes.ts --check` 가 종료 0(「셈한 표가 코드의 SUBTYPE_SPEC 과 같다」).
- 테스트:
  - `packages/axes/src/__tests__/subtypes.test.ts` — `chooseSubtypeRule` 절차(동점 규칙, 후보 없음 null, E2·E3 제외), `SUBTYPE_SPEC` 32 키, `subtypeOf`·`isDividedType`·`subtypeCountOf`.
  - `packages/narrate/src/__tests__/subtype-sentences.test.ts` — `sharedTypeSentences`, `normalizeSentenceForOverlap`, `subtypeSentenceOverlaps` 의 세부형 쌍 겹침과 `against: 'shared'` 겹침(손으로 만든 자료).
  - `apps/web/server/result-view/__tests__/subtypes.test.ts` — `subtype codes fit item key and ga4 value`, `subtype source maps to type axis`, `typeCodeOf` 와 `type32` 대조, `isTypeSentenceSource` 가 `<영역>_nuance` 에 거짓.
  - `apps/web/scripts/ops/__tests__/calibrate-subtypes.test.ts` — 표본 1명 유형은 `null`·종료 0, 나뉘지 않는 유형과 0명 유형은 종료 1, `--check`, `countReach` 의 칸.
- 쓰지 않은 시험: `subtype spec covers sample` 과 6절 export 표 시험, 픽스처 꼴 시험은 시험 도움과 batch 2·3 이 있어야 해서 쓰지 않았다.
