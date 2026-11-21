# TASK-1 설계 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-1 이 따르는 승인본 원문을 옮긴 사본이다. 6절 시그니처와 테스트 계획 공통 규칙은 `context/TASK-0a.md` 2·4절, TC-005·006 원문은 `context/TASK-2.md` 3절에 있다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0033-judgment-audit-and-solar-terms.md | c52af5fa6089dfda7a3feb1dc91cf3774764df41 |
| epics/epic-20261115/test-plan.md | 1818edaa9cbb5cf6df2c1a66df14fec23f050c39 |
| epics/epic-20261115/prd.md | e46d16f2f561fe9eb7bdb7c84fd387966d219d23 |

## 1. 요구와 수용 기준

원본: prd.md 2절 (git_blob `e46d16f2f561fe9eb7bdb7c84fd387966d219d23`)

> ### REQ-epic-20261115-001 사주 기둥의 해·달 경계를 공인 절기 시각에 맞춘다
> pursues: HYP-epic-20261115-01; priority: must; scope: in
>
> 출생 입력에서 사주 기둥을 계산할 때 시스템은 연주를 입춘 절입 시각에서, 월주를 그달 절(節)의 절입 시각에서 바꾸되 그 시각으로 한국천문연구원이 공개한 절기 시각(KST)을 써야 한다. 자시(23:00~00:59) 출생의 일주·시주는 S3 가 이름 붙인 자시 규칙 하나로 정하고 성격 판정과 개인 운세 판정에 같은 기둥 값을 넘겨야 한다.
>
> ### AC-epic-20261115-001 절입 시각 앞뒤와 자시 출생의 기둥이 골든과 같다
> refines: REQ-epic-20261115-001; priority: must
>
> 출생 입력 픽스처로 기둥을 계산하면 연주·월주·일주·시주가 한국천문연구원 공개 절입 시각과 S3 가 이름 붙인 자시 규칙으로 손으로 계산한 골든 값과 모두 같다. 같은 픽스처에서 성격 판정과 개인 운세 판정이 읽는 기둥 값도 서로 같다. 픽스처는 다음 셋이다.
> - 1950~2010년 가운데 10개 해에서 입춘과 다른 절 하나 이상의 절입 시각(분 단위) 1분 전과 1분 뒤 출생
> - 1월 1일 0시 앞뒤 출생
> - 자시(23:00·23:59·00:30) 출생

## 2. ADR-0033 2.1·2.3

원본: ADR-0033 2.1 절입 시각 표 (git_blob `c52af5fa6089dfda7a3feb1dc91cf3774764df41`)

> - 기준은 KASI 특일 정보 API(24절기 정보)다. 등록부 `~/.ai-config/references/infra/integrations.md` 2절 「나이스 교육정보·특일 정보 API」 줄의 공용 키 Keychain `KASI_SERVICE_KEY` 와 절차 `kr-public-data-api.md` 를 그대로 쓰고 새 키를 받지 않는다. 구현 계획은 이 문서 경로를 대조 task Notes 의 `stack_references:` 에 적는다.
> - 스크립트 `apps/web/scripts/fetch-kasi-solar-terms.ts` 가 해마다 24절기 응답을 받아 12 절(節, 입춘·경칩·청명·입하·망종·소서·입추·백로·한로·입동·대설·소한)의 절입 시각(KST, 분 단위)만 골라 `packages/engines/src/solar-term-table.generated.ts` 하나로 쓴다. 키는 환경 변수 `KASI_SERVICE_KEY` 로만 받고 파일·로그에 적지 않는다. 이 스크립트는 사람이 한 번 돌려 결과 파일을 커밋하고 CI·시험·운영은 네트워크를 쓰지 않는다.
> - 표 범위는 출생 입력 폼이 받는 해 전체다(최소·최대 해는 대조 task 가 폼 검증에서 읽는다). API 가 시각을 주지 않는 해는 `missingYears` 에 적는다. 그 해는 엔진의 지금 계산을 그대로 쓰고 기둥 계산의 근거가 `computed` 로 남는다.
> - 엔진은 연주를 그해 입춘 절입 시각에서, 월주를 그달 절의 절입 시각에서 바꾼다. 출생 시각이 절입 시각과 같은 분이면 바뀐 뒤로 본다(절입 시각 「부터」). 비교는 사람이 넣은 출생 시각(시계 시각)과 표의 시각을 그대로 견준다. 서머타임·경도 보정과 표준시가 UTC+8:30 이던 기간의 보정은 하지 않는다(PRD 6절 다음 증분).
> - 출생 시각이 없으면 지금 동작 그대로다(그날의 기둥을 정하는 지금 규칙을 바꾸지 않는다). 출생 시각 입력이 시 단위면 AC-epic-20261115-001 의 「1분 전·1분 뒤」 픽스처는 화면 입력이 아니라 엔진 함수 수준 시험으로 둔다(PRD N절).

S4a 주: 지금 엔진은 `standardCivil` 로 서머타임을 걷은 시각을 쓴다. 이 증분은 그 동작을 바꾸지 않는다(서머타임 해는 TC-001 픽스처에서 빠진다). 위 「사람 넣은 시계 시각과 그대로 견준다」 와 어긋나 보이면 바꾸지 말고 PR 본문에 적는다.

원본: ADR-0033 2.3 기둥 값 하나 (같은 git_blob)

> - `computePillars(input)` 하나가 연주·월주·일주·시주를 낸다. 성격 판정(`computeAxes`)과 개인 운세 판정(올해·이번 주 운세, 분야별 항목)이 기둥을 따로 셈하던 곳이 있으면 이 함수를 부르게 바꾼다. 대조 task 가 기둥을 셈하는 자리를 모두 N절에 적는다.
> - 시험 도움 `pillarsSeenByJudgments(input)` 은 두 판정 경로에 감시 대역을 끼워 실제로 받은 기둥을 돌려준다. AC-epic-20261115-001 의 「성격 판정과 개인 운세 판정이 읽는 기둥 값도 서로 같다」 를 이 값으로 본다.

원본: ADR-0033 3절 Risks 가운데 이 task 와 닿는 줄 (같은 git_blob)

> | KASI 응답이 1950~2010 가운데 10개 해의 분 단위 절입 시각을 주지 않음 | AC-epic-20261115-001 픽스처를 만들 수 없다 | 스크립트 결과의 `missingYears`. 대조 task 가 N절에 적는다. 해당하면 N절 상류 확인 요청 |
> | 표준시가 UTC+8:30 이던 해(1954~1961)와 서머타임 해의 출생 | 절입 시각 앞뒤 1시간 안 출생의 기둥이 실제와 다를 수 있다 | 다음 증분(PRD 6절). 이번 픽스처는 그 기간의 절입 앞뒤를 쓰지 않는다 |

상류 확인 요청(KASI 범위) 원문은 `context/TASK-0a.md` 3절 둘째 줄이다.

## 3. TC 원문

원본: test-plan.md 2절 (git_blob `1818edaa9cbb5cf6df2c1a66df14fec23f050c39`)

> ### TC-epic-20261115-001 절입 시각 앞뒤·새해 0시 앞뒤·자시 출생의 기둥이 손으로 계산한 골든과 같고 두 판정 경로가 같은 기둥을 읽는다
> verifies: AC-epic-20261115-001; oracle: golden
>
> - 전제: `readPillarGolden()` 의 케이스(파일 `PILLAR_GOLDEN_PATH`). 머리 단언: (가) `jie_minus_1m`·`jie_plus_1m` 케이스의 해가 1950~2010 안에서 서로 다른 해 10개 이상이고 해마다 `ipchun` 짝과 다른 절 하나 이상의 짝(같은 절의 minus·plus)이 있다. 해는 표준시 UTC+8:30 기간과 서머타임 해(1948~1961, 1987·1988)를 쓰지 않는다(ADR-0033 3절 Risks). (나) jie 케이스마다 `entryKst` 가 `SOLAR_TERM_TABLE.entries` 의 같은 해·절 `kst` 와 같고 `jieEntry(year, term).basis` 가 `'kasi'` 이며 입력 출생 시각이 `entryKst` 의 1분 앞(minus)·1분 뒤(plus)다. (다) `new_year_minus`(12월 31일 23:59)·`new_year_plus`(1월 1일 00:00) 짝이 하나 이상이다. (라) `zi_hour` 케이스에 출생 시각 23:00·23:59·00:30 이 모두 있다. (마) 모든 케이스의 `handComputation` 이 비어 있지 않다. `ZI_HOUR_RULE` 이 `day_changes_at_23`·`day_changes_at_00` 가운데 하나다.
> - 동작: 케이스마다 `computePillars(input)` 와 `pillarsSeenByJudgments(input)` 를 부른다.
> - 관측 결과: `computePillars(input)` 가 `expected` 와 깊은 비교로 같다. `pillarsSeenByJudgments(input).personality` 와 `.fortune` 이 둘 다 `expected` 와 같다. 경계가 실제로 시험됐는지 보려고 `ipchun` 짝은 minus·plus 의 `expected.year` 가 서로 다르고, 모든 jie 짝은 `expected.month` 가 서로 다르며, 새해 짝은 `expected.year` 가 서로 같다(연주는 1월 1일이 아니라 입춘에서 바뀐다, REQ-epic-20261115-001). 하나라도 다르면 실패 메시지에 케이스 id·기대·실제 기둥을 싣는다.

S4a 주: 이 TC 의 시험 파일은 `test/acceptance/epic-20261115/pillars.test.ts`(TASK-0d 작성)다. 머리 단언 (가)·(나)가 읽는 절기 표와 기둥 골든은 이 task 가 채운다.
