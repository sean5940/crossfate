# context TASK-9 — 유형 분포 시험 도움 심볼 스텁

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-9 가 따르는 설계 원문의 사본이다. 원문과 다르면 원문이 이긴다. 다른 시험 도움 심볼과 스텁 값 규칙은 `context/TASK-0a.md` 2절과 `tasks/TASK-0a.md` 2절이다.

## 1. 출처

| 원본 경로(Product) | git_blob | 이 파일의 절 |
|---|---|---|
| decisions/adr/0026-birth-only-timing-axes.md | 092a1fedee32fd00a736269620a4512597b6f570 | 2절(2.10), 3절(6절 `timing-sample.ts` 블록) |
| decisions/adr/0028-deployment.md | 622a3fe99a7bf90040ef6a89a485dcd028620a90 | 4절(7절 CIC-0002 기록 줄의 자리) |

2026-11-06 S4a 재계획에서 새로 썼다. ADR-0026 의 이 판은 Q-e2-e3-54-23-02 답 「조건 낮추기」 를 받아 2.6 절차·2.10·6절 시험 도움 모듈을 고친 판이다. `context/TASK-0a.md` 2절의 `timing-sample.ts` 블록은 앞 판(새 심볼 없음)이고 이 파일 3절이 새 판이다.

## 2. ADR-0026 2.10 (원문)

### 2.10 유형 분포 배포 전제와 기록(NFR-e2-e3-54-23-02, AC-e2-e3-54-23-028·029)

- 유형 키 분포는 `typeKeyCoverage(sample)`(6절) 하나가 센다. 성별을 넣은 집단, 성별을 지운 집단, 두 집단을 합친 표본마다 서로 다른 유형 키 집합을 내고, 성별을 지운 집단에서 나오지 않은 유형 키를 `TYPE_KEYS` 순서로 낸다. 셈은 `computeAxes` 의 `typeKey` 로 하고 기준 시각을 받지 않는다.
- 통과 조건은 `withGender.size === 32 && combined.size === 32` 둘뿐이다. 둘 가운데 하나라도 31 이하면 실패다(AC-e2-e3-54-23-028). `withoutGender.size` 는 단언하지 않는다. 그래서 성별을 지운 집단만 31 이하여도 시험은 통과한다(AC-e2-e3-54-23-029).
- 기록. 같은 시험이 `formatTypeCoverageRecord(coverage)` 한 줄을 표준 출력으로 내고 같은 내용을 JSON 으로 `TIMING_COVERAGE_RECORD_PATH`(`apps/web/test-results/timing-type-coverage.json`)에 쓴다. 담는 것: 세 묶음의 서로 다른 유형 키 수, 성별을 지운 집단에서 나오지 않은 유형 키 목록, 쓴 `E2_E3_SCALE`. 줄 꼴은 `TIMING_TYPE_COVERAGE withGender=<n> combined=<n> withoutGender=<n> missingWithoutGender=<키,키…|->` 다. 시험 결과 리포트와 CI 로그에 남는다(AC-e2-e3-54-23-029 의 「시험 결과에 적혀 있다」). 기록 파일을 쓰지 못해도 시험 판정은 위 두 단언만으로 한다.
- `calibrate-timing` CLI 도 같은 함수를 써서 고른 값의 세 묶음 수와 빠진 유형 키를 `--out` 에 낸다. 2.6 절차와 시험이 같은 셈을 쓰므로 고른 값과 시험 결과가 어긋나지 않는다.
- 배포 전제 시험 둘(유형 바뀜 0명 AC-e2-e3-54-23-027, 유형 분포 AC-e2-e3-54-23-028·029)은 운영 코드 경로(`computeAxes`, 결과 읽기 `typeSnapshot`)를 그대로 돌리는 자동 시험이다. 필수 CI 체크가 이 둘을 돌리는지는 배포 ADR 7절(인프라 트랙)이 정한다.
- 성별을 넣지 않은 결과에서 나오지 않는 유형이 있어도 화면·문장·유형 페이지는 바꾸지 않는다(UXDR-0021 N절, UX-e2-e3-54-23-01 N절). 이 ADR 도 그 유형을 성별 없는 입력에서 억지로 나오게 하는 규칙을 두지 않는다. 그렇게 하려면 유형 구조를 바꿔야 하고 PRD 5절이 막는다.

## 3. ADR-0026 6절 `timing-sample.ts` 블록 (원문, 새 판)

```text
apps/web/test-support/timing-sample.ts   // 시험 도움 모듈
  export const REFERENCE_TIME_2026_09_06: Date   // 2026-09-06T00:00:00+09:00. 기존 시험이 인자로 넘긴다
  export const BOUNDARY_REFERENCE_TIMES: readonly [Date, Date, Date]   // 2026-09-06·2027-01-01·2031-01-01 각 00:00 KST (NFR-e2-e3-54-23-01)
  export function syntheticSample604(): readonly { id: string; input: BirthInput }[]   // 2.6 절차 1. 표본 파일이 있으면 그것을 읽는다
  export function withoutGender(input: BirthInput): BirthInput
  export interface TypeSnapshot { typeKey: TypeKey; typeName: string; e2: E2Judgement; e3: E3Judgement }
  export function typeSnapshot(input: BirthInput, locale: AppLocale, referenceTime: Date): Promise<TypeSnapshot>
    // 운영 결과 읽기 경로(buildResultReading)를 그 기준 시각으로 돌려 유형 칸만 꺼낸다. 유형 칸이 기준 시각에 기대지 않는다는 것을 운영 경로로 본다
  export function countTypeChanges(sample: readonly { id: string; input: BirthInput }[], times: readonly Date[]): Promise<{ changed: readonly string[] }>   // AC-e2-e3-54-23-001·027
  export function distinctTypeKeys(sample: readonly { input: BirthInput }[]): Set<TypeKey>   // computeAxes(input).typeKey 의 집합
  export interface TypeKeyCoverage {
    withGender: ReadonlySet<TypeKey>      // 604명 그대로
    withoutGender: ReadonlySet<TypeKey>   // 같은 604명에서 withoutGender(input)
    combined: ReadonlySet<TypeKey>        // 두 집단 입력 1,208개. withGender ∪ withoutGender
    missingWithoutGender: readonly TypeKey[]   // TYPE_KEYS 가운데 withoutGender 에 없는 것, TYPE_KEYS 순서
    scale: number                         // 셈에 쓴 E2_E3_SCALE
  }
  export function typeKeyCoverage(sample: readonly { id: string; input: BirthInput }[]): TypeKeyCoverage   // AC-e2-e3-54-23-028·029
  export function typeCoveragePasses(coverage: TypeKeyCoverage): boolean   // withGender.size === 32 && combined.size === 32. withoutGender 는 보지 않는다
  export function formatTypeCoverageRecord(coverage: TypeKeyCoverage): string
    // 'TIMING_TYPE_COVERAGE withGender=<n> combined=<n> withoutGender=<n> missingWithoutGender=<키,키…|->'. 2.10
  export const TIMING_COVERAGE_RECORD_PATH: string   // 'apps/web/test-results/timing-type-coverage.json'
  export function writeTypeCoverageRecord(coverage: TypeKeyCoverage, path?: string): Promise<void>
    // { withGender, withoutGender, combined: 수, missingWithoutGender: 키 목록, scale } JSON. 쓰기 실패는 삼키고 표준 오류에 한 줄 남긴다
```

이 task 가 더하는 것은 `TypeKeyCoverage` 부터 `writeTypeCoverageRecord` 까지 여섯이다. 위 블록의 앞 일곱(시각 상수 둘과 `syntheticSample604`~`distinctTypeKeys`)은 TASK-0a 가 이미 둔 스텁이고 이 task 는 고치지 않는다.

## 4. ADR-0028 7절 CIC-0002 「유형 분포 기록 줄의 자리」 (원문)

- 유형 분포 기록 줄의 자리(AC-e2-e3-54-23-029): 배포 전제 시험이 표준 출력으로 내는 `TIMING_TYPE_COVERAGE withGender=<n> combined=<n> withoutGender=<n> missingWithoutGender=<…>` 한 줄(ADR-0026 2.10)은 2의 `--reporter=default` 출력으로 이 job 로그에 남는다. vitest JSON 리포트(`acceptance-report.json`)는 표준 출력을 담지 않으므로 이 줄의 근거는 job 로그다. 같은 내용의 기록 파일 `apps/web/test-results/timing-type-coverage.json`(`TIMING_COVERAGE_RECORD_PATH`)은 checkout 안 생성물이라 artifact 로 올리지 않고 커밋하지 않는다. 그 파일을 올리려고 업로드 단계를 더하지 않는다. job 명령과 업로드 단계는 위 그대로다. 뿌리 vitest 설정이 `silent` 나 `onConsoleLog` 로 표준 출력을 거르면 줄이 로그에 남지 않으므로 TASK-0a 가 그 설정을 보고 이 시험의 줄은 거르지 않게 한다. 2절 배포 전 확인 1은 배포 커밋의 이 job 로그나 같은 커밋의 로컬 실행 출력에서 줄을 옮겨 적는다. CIC-0001 은 `acceptance` 를 빼고 돌아 이 시험을 돌리지 않으므로 기록 줄도 기록 파일도 만들지 않는다. 성별을 지운 집단의 수는 단언하지 않아(ADR-0026 2.10) 그 수가 줄어도 이 job 이 red 가 되지 않는다. 그 비교는 배포 전 확인 1이 사람 기록으로 한다.

(ADR 은 vitest 설정 확인을 TASK-0a 에 맡겼지만 TASK-0a 는 이 절이 생기기 전 판으로 머지됐다. 이 계획은 그 확인을 TASK-9 V4 로 옮겼다.)

## 5. S4a 가 본 Source 값 (epic root, 원격에서 다시 확인)

- `apps/web/test-support/timing-sample.ts` 는 시각 상수 둘과 스텁 다섯(`syntheticSample604` 빈 배열, `withoutGender` 입력 그대로, `typeSnapshot` 빈 칸, `countTypeChanges` `['stub']`, `distinctTypeKeys` 빈 `Set`)만 있다. import 는 `@crossfate/axes`(`E2Judgement`·`E3Judgement`·`TypeKey`), `@crossfate/engines`(`BirthInput`), `@crossfate/narrate`(`Locale as AppLocale`)다.
- 뿌리 `vitest.config.ts` 는 `resolve.alias`(`@` → `apps/web`) 하나뿐이고 `silent`·`onConsoleLog` 가 없다.
