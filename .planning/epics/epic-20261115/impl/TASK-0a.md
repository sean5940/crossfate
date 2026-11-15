---
doc-type: impl
epic-key: epic-20261115
task-id: TASK-0a
created: 2026-11-15
status: blocked
---

# Impl: TASK-0a 대조표 착수 전 확인 — 멈춤 기록

## 판정 요약

- 지금 판정할 것: 대조표를 ADR-0033 2.4 규칙대로 채우면 성격·재물·사업 행이 모두 `unverifiable` 이 되고 `mismatch` 가 0, `FIXED_TRAIT_AXES` 가 빈 집합이 된다. task V5 가 정한 정지 조건에 걸린다.
- 같이 판정할 것: ADR-0033 6절이 행 열쇠로 정한 `SentenceSource.system` 은 판정 하나를 가리키지 않는다. 성격·재물·사업 문장의 `system` 은 `"axis"`·`"domain"` 두 값뿐이고 어느 판정인지는 `verdict` 머리(`A1_positive` 의 `A1`)에 있다. 「`system` 이 표 안에서 하나뿐」 과 「행마다 소축 하나」 를 함께 지킬 수 없다.
- 그래서 코드(대조표 상수·스텁·시험 도움 모듈)는 쓰지 않았다. 행 열쇠를 지어내 표를 커밋하면 TASK-0d·TASK-2 가 그 열쇠에 기대어 시험을 쓰게 되고 재계획 때 함께 버려야 한다. 아래 3절에 지금 코드로 읽은 대조표 후보 행을 적어 사람 검토에 올린다.

## 1. 정지 사유 (V5 정지 조건)

### 1.1 근거 보기가 출처를 가리키지 않는다 → 모든 행 `unverifiable`

- ADR-0033 2.4: 「출처에 그 판정의 규칙이 적혀 있지 않거나 근거 보기가 출처를 가리키지 않으면 `unverifiable`」. <!-- style-exempt: 원문 인용 -->
- 근거 보기 글의 자리 셋을 모두 읽었다.
  - `packages/axes/src/basis.ts:26-55` — `Basis` 는 값만 담는다(십신 개수, 기둥 위치, 요일·궁·별자리 번호, 생명수). 책·장절·주소 칸이 없다.
  - `packages/narrate/src/evidence.ts:70-150` — `renderBasis` 가 위 값을 틀에 끼워 한 줄로 짓는다. 출처를 적는 갈래가 없다.
  - `packages/narrate/src/locales/ko/basis.json:1-31` — 틀 문장 전부. 예: `"재성이 앞쪽 기둥에 {early}, 뒤쪽 기둥에 {late}"`. 출처 이름이 없다.
- 해설 글(`apps/web/content/`)에도 책 표기(`《》`·`『』`)와 주소(`http`)가 0건이다(Grep). 화면 문구(`apps/web/i18n/ko/ui.json`)의 「출처」 는 도시 목록(GeoNames) 하나뿐이다.
- 반증 시도: 「근거 보기가 사주 판정 규칙의 출처 책을 어딘가 적는다」 를 찾으려 `자평|적천수|궁통|명리정종|참고 문헌` 으로 `apps/web` 을 훑었다. 걸린 33 파일은 모두 `SentenceSource`(문장 출처 자리)나 SEO·안내 문구였고 규칙 출처를 적은 곳은 없었다.
- 결과: 성격·재물·사업 행 전부와 기둥 행이 `unverifiable`, `mismatch` 0, `FIXED_SYSTEMS` 빈 목록, `DEPENDENT_SYSTEMS` 빈 목록, `FIXED_TRAIT_AXES` 빈 목록, 고친 문장 ko 0·en 0.
- 걸리는 상류 확인 요청(ADR-0033 N절 순서): 넷째 「고칠 판정이 없을 때」(A-epic-20261115-01 이 틀림, 제안 (b) S0 다시 열기 `[S0]`)와 첫째 「반응 항목을 내는 성격 판정이 하나도 고쳐지지 않을 때」(제안 (a) `[S0]`).

### 1.2 `system` 이 판정을 가리키지 않는다

- `packages/narrate/src/profile.ts:276-284` — 영역 구획의 짚을 점(성격 설명 특징 문장 포함)은 출처가 `{ system: "axis", verdict: "<소축>_<positive|negative>", slot }` 이나 `{ system: "domain", verdict: "<영역>_<positive|negative>", slot: 2 + i }` 다.
- `apps/web/server/result-view/sentence-sources.ts:56-68` — 영역 구획의 제목줄·설명·갈림 덧붙임도 `system: "domain"` 이다.
- `apps/web/server/result-view/result-reading.ts:150-156` — 주의할 점 구획도 `system: "axis"`(`<소축>_split`·`<소축>_about`)다.
- ADR-0033 6절 `JudgmentAuditRow.system` 은 「`SentenceSource.system`. 표 안에서 하나뿐」 이고 `subAxis` 는 행마다 하나다. 지금 코드에서는 소축 A1~A4·B1~B4·D1~D4 가 모두 `system: "axis"` 를 나눠 쓴다. `fixedSystems` 가 `"axis"` 를 내면 `diffOutsideFixed` 가 소축 19개의 문장을 통째로 비교에서 뺀다.
- 행 열쇠를 `"axis.A1"` 처럼 지어낼 수는 있지만 그러면 V3 (나)(「특징 문장 출처 `system` 이 모두 대조표 성격 행에 있다」)가 실제 출처 `"axis"` 와 맞지 않는다. 열쇠를 `system` 으로 둘지 `system` + `verdict` 머리로 둘지는 6절 시그니처를 바꾸는 결정이라 사람이 정한다.

## 2. ADR-0033 N절 확인 항목 가운데 이 task 몫

| 항목 | 답 | 근거 |
|---|---|---|
| 출생 입력 폼의 해 범위 | 1900~2100 | `apps/web/lib/parse.ts:49` |
| 출생 시각 단위 | 분(`HH:mm` 문자열, 없으면 시각 없음) | `apps/web/lib/parse.ts:183-192` |
| 지금 자시 동작 | 23:00~23:59 출생의 일주를 그날로 둔다(자정에 날이 바뀜). 시주는 그날 일간으로 자시를 세운다 | `packages/engines/src/saju/index.ts:117-118` 이 `dayPillar(civil.year, civil.month, civil.day)` 를 부르고 `packages/engines/src/saju/ganzhi.ts:73-75` 의 `dayPillar` 는 날짜만 받는다 |
| `ZI_HOUR_RULE` 값 | `day_changes_at_00` (위 동작의 이름) | 같은 줄. 23:30 출생 시험은 쓰지 않았다(1절 정지) |
| 근거 보기가 자시를 적는지 | 적지 않는다. 사주 요약 줄은 네 기둥 간지와 일간만 적는다 | `packages/narrate/src/evidence.ts:180-191`, `locales/ko/basis.json:26` |
| 성격 설명 특징 문장 `system` 목록과 판정 단위 | `"axis"`(소축 A1~A4, 판정 단위 소축) 와 `"domain"`(영역 A, 판정 단위 영역 평균). 유형 판정은 특징 문장을 내지 않는다 | `profile.ts:269-284`, `result-reading.ts:107-114` |
| 재물·사업 문장 `system` 과 구획 id | 재물: 영역 B(소축 B1~B4) `"axis"`·`"domain"`, 구획 `domain_b`. 사업: 따로 내는 판정이 없다. 가장 가까운 것은 영역 D(일, D1 소속 형태 조직·독립) 구획 `domain_d` 다(가정) | `result-reading.ts:35-40`, `packages/axes/src/definitions.ts:19-51` |
| 근거 보기 출처 목록(행마다 `sourceRef`) | 모든 행 `''`(1.1) | 1.1 |
| 궁합·올해·이번 주·다른 분야·E2·E3 의 `inputsFrom` 에 고친 판정이 드는지 | 고친 판정이 0 개라 들지 않는다 | 1.1 |
| 구획 본문 컴포넌트 이름 | 확인하지 않았다(1절 정지) | — |
| 성격 설명 구획 모델을 통째로 견주는 기존 시험 파일 | 확인하지 않았다 | — |
| 유형 페이지 문구가 고친 문장을 쓰는지 | 고친 문장이 0 개라 해당 없음 | 1.1 |
| 대조표 행 수와 판정 수 | 3절 후보 기준 16 행(기둥 1, 성격 5, 재물 5, 사업 5), `mismatch` 0·`match` 0·`unverifiable` 16 | 3절 |

## 3. 대조표 후보 행 (커밋하지 않은 코드 대신 사람 검토용)

`verdict` 는 모두 `unverifiable`(1.1), `sourceRef` 는 모두 `''`. `system` 칸은 1.2 의 결정 전이라 「실제 `system` / 판정 머리」 로 적는다.

| 판정 | area | 실제 system / 판정 머리 | subAxis | 판정 값 | 바꾸기 전 코드 규칙 |
|---|---|---|---|---|---|
| 기둥 | pillars | (문장 출처 아님) | — | — | `packages/engines/src/saju/index.ts:117-118`, 절기는 `solarTerms.ts` 의 날짜 비교 |
| 에너지 방향 | personality | axis / A1 | A1 | `A1_positive`·`A1_negative` | 네 체계 규칙 점수 평균의 부호(`packages/axes/src/rules/*.ts`, `profile.ts:269-279`) |
| 행동 시점 | personality | axis / A2 | A2 | `A2_positive`·`A2_negative` | 같은 꼴 |
| 변화 태도 | personality | axis / A3 | A3 | `A3_positive`·`A3_negative` | 같은 꼴 |
| 감정 표현 | personality | axis / A4 | A4 | `A4_positive`·`A4_negative` | 같은 꼴 |
| 성향 영역 | personality | domain / A | — | `A_positive`·`A_negative` | `domainAverage(verdicts, "A") >= 0`(`sentence-sources.ts:46-57`) |
| 획득 경로 | wealth | axis / B1 | B1 | `B1_positive`·`B1_negative` | 같은 꼴 |
| 축적 성향 | wealth | axis / B2 | B2 | `B2_positive`·`B2_negative` | 같은 꼴 |
| 위험 감수 | wealth | axis / B3 | B3 | `B3_positive`·`B3_negative` | 같은 꼴 |
| 재물 시기 | wealth | axis / B4 | B4 | `B4_positive`·`B4_negative` | 같은 꼴(서양 점성술 빠짐) |
| 재물 영역 | wealth | domain / B | — | `B_positive`·`B_negative`·`B_nuance` | `domainAverage(verdicts, "B") >= 0` |
| 소속 형태 | business(가정) | axis / D1 | D1 | `D1_positive`·`D1_negative` | 같은 꼴 |
| 성장 방식 | business(가정) | axis / D2 | D2 | `D2_positive`·`D2_negative` | 같은 꼴 |
| 인정 경로 | business(가정) | axis / D3 | D3 | `D3_positive`·`D3_negative` | 같은 꼴 |
| 압박 내성 | business(가정) | axis / D4 | D4 | `D4_positive`·`D4_negative` | 같은 꼴(수비학 빠짐) |
| 일 영역 | business(가정) | domain / D | — | `D_positive`·`D_negative`·`D_nuance` | `domainAverage(verdicts, "D") >= 0` |

- 주의할 점 구획(`cautions`)의 `axis` 문장(`<소축>_split`·`<소축>_about`)도 같은 `system` 을 쓴다. 대조표 범위에 넣을지는 1.2 결정에 딸린다.
- 문장(`values[].sentences`)은 opposite 가 모두 거짓이라 `after === before` 다. 글 전부를 옮겨 적는 일은 행 열쇠가 정해진 뒤로 미뤘다.

## 4. 재개 조건

- 사람이 정할 것 둘: (1) ADR-0033 N절 넷째·첫째 상류 확인 요청의 답(이 증분을 이어 갈지, S0 를 다시 열지) (2) 대조표 행 열쇠를 `system` 으로 둘지 `system` + `verdict` 머리로 둘지(6절 시그니처 개정).
- 이어 간다면 근거 보기에 규칙 출처(책·장절)를 붙이는 일이 먼저 있어야 어떤 행도 `match`·`mismatch` 가 된다.

## 6. 자가검증 기록

| batch | 바꾼 파일 | 테스트 | 게이트 |
|---|---|---|---|
| 0 (조사만) | `.planning/epics/epic-20261115/impl/TASK-0a.md` | 없음(코드 변경 없음) | 문서만 바꿔 게이트를 돌리지 않았다 |
