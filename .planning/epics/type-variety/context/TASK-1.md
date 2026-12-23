# TASK-1 문맥 사본

- ADR-0079: `product/decisions/adr/0079-median-cuts-birth-cell.md`, git_blob `cb769b0b3b306751aeb715005553821f0004339f`(2.6·2.9·3절 Risks 원문)
- 함께 읽는 사본
  - `context/TASK-0a.md`: 실제 이름 대응표, ADR-0079 2.1(가르는 값)·2.2(시기 글자)·2.8(점검 표본)·6절(시그니처)
  - `context/TASK-0d.md`: TC-type-variety-001·002·003·004·008 원문(테스트 계획 git_blob `8c0e7541f67edbc4f0f45d83df98a48730d3f64b`)과 1.4 가르는 값 규칙의 셈·5절 회귀 보존

## 1. ADR-0079 2.6 재생성 스크립트와 영향 보고 원문

- ADR-0073 2.6 의 `apps/web/scripts/regenerate-reading-data.ts` 에 단계 하나를 더한다. 새 스크립트를 두지 않는다. 생성 파일 전체를 한 스크립트가 쓰므로 `--check` 가 가르는 값까지 본다. 순서는 다음과 같다.
  1. 시기 보정(그대로). 이 단계의 32 유형 조건은 `ZERO_DOMAIN_CUTS` 로 센다. 그래서 이 단계가 가르는 값에 기대지 않는다.
  2. 가르는 값(새 단계). 점검 표본 A 를 1 의 보정 값으로 계산해 `deriveDomainCuts`(2.1 의 셈, E 는 2.2)로 `TYPE_DOMAIN_CUTS` 를 정하고 `type-cuts.generated.ts` 에 쓴다.
  3. 세부형 표, 4. 유형 페이지 자료, 5. 골든(그대로). 모두 2 에서 잰 값을 인자로 받아 유형 키를 정한다.
- 결정성은 ADR-0073 2.6 그대로다. 시계·난수·네트워크·git 을 읽지 않는다. 키를 정렬해 쓰고 끝 줄바꿈은 하나다.
- 영향 보고는 기존 `READING_REGEN_IMPACT` 줄을 그대로 두고 줄 하나를 더 낸다. 점검 표본 B(2.8)를 이 에픽의 바꾸기 전 덤프(2.7)와 견준다.
  - 줄 꼴: `TYPE_VARIETY_IMPACT sample=<n> typeKeyChanged=<r> letterChanged=A:<r>,B:<r>,C:<r>,D:<r>,E:<r> effectiveBefore=<x> effectiveAfter=<y> unreachableCells=9`
  - 비율과 실효 유형 수는 소수 넷째 자리까지 쓴다. 실효 유형 수는 `effectiveTypeCount`(2^H, dist.py 의 effective types 와 같은 셈)다.
  - JSON 은 `--type-variety-report <경로>`(기본 `apps/web/test-results/type-variety-impact.json`)에 쓴다. 바꾸기 전 덤프 경로는 `--type-variety-base <경로>`(기본 `test/acceptance/type-variety/fixtures/base-dump.json`)다. 덤프가 없으면 이 줄을 내지 않고 경고 한 줄을 낸다. 종료 코드는 바꾸지 않는다.
  - `unreachableCells=9` 는 사람이 받을 수 없는 칸 수다(PRD N절 「운영자 보고에 적는다」). 이 보고가 운영 배포 전 운영자 확인의 자료다(PRD N절). S6 는 보고와 함께 2.1 의 두 한계를 보인다.
- 공개 주소: 유형 페이지 주소는 유형 키 32 와 이름 slug 에서 나오고 둘 다 그대로다. 자기 칸은 주소·사이트맵 줄·공개 페이지 등록(ADR-0009·0032)을 만들지 않는다. 시험은 바꾸기 전 덤프의 사이트맵 주소 목록과 유형 페이지 주소 목록과 견준다(AC-type-variety-002).

`unreachableCells` 는 TASK-2 가 `UNREACHABLE_BIRTH_CELLS` 를 채우기 전이라 이 task 에서는 숫자 9 를 상수로 쓴다. 까닭은 PRD N절의 셈이다(2월 29일은 윤년에만 있고 윤년의 띠는 셋뿐이라 365 × 12 + 3 = 4,383).

## 2. ADR-0079 2.9 공유 결과와 결정성 원문

- 결과 페이지는 저장된 출생 입력으로 결과 읽기를 다시 만든다(ADR-0016, ADR-0073 2.9). 자기 칸도 페이지를 그릴 때 저장된 입력으로 셈하고 어디에도 저장하지 않는다. 그래서 바꾸기 전에 만든 공유 링크도 새 가르는 값과 새 자기 칸으로 열린다. 옛 판·판 번호·이관은 두지 않는다.
- 열람한 유료 본문 스냅숏(ADR-0006)과 굳힌 그룹 판(ADR-0007)은 ADR-0073 2.9 와 같이 바꾸지 않는다. AC-type-variety-007 표본은 스냅숏이 없는 링크로 고른다. QA 가 시험 계획에 적는다.
- 두 프로세스 결정성은 ADR-0073 의 덤프 CLI `dump-readings.ts` 에 표본 `--sample type-variety-b` 를 더해 본다. 지문(`readingFingerprint`)에 유형 키·결과 문장 코드·자기 칸 번호·칸 이름·칸 핵심 글을 담는다.
- 합격선(AC-type-variety-001)을 못 지키면 S4 가 멈추고 엔지니어가 다시 잰 값(점검 표본 B 의 실효 유형 수·가장 큰 유형 비율·영역별 작은 글자 비율)을 근거로 CR 을 올린다(PRD N절).

## 3. ADR-0079 3절 Risks 에서 이 task 가 보는 줄(원문)

| 리스크 | 발현 시 영향 | 모니터링 방법 |
|---|---|---|
| 가장 큰 유형의 여유가 0.25%p 뿐이다(미리 잰 11.75%, 합격선 12%). 뒤 에픽이 영역 계산을 조금만 바꿔도 넘을 수 있다 | AC-type-variety-001 이 서지 못한다 | TC 출력의 가장 큰 유형 비율과 영향 보고의 `effectiveAfter`. 넘지 못하면 기준을 낮추지 않고 2.9 대로 CR |
| 규칙을 고를 때 점검 표본 B 도 보아 실제 이용자나 새 표본에서는 가장 큰 유형이 12% 를 조금 넘는다(12,000건에서 12.01%) | 쏠림이 합격선보다 조금 크게 남는다. 결과가 틀리지는 않는다 | 배포 뒤 사람이 확인한다(N절) |
| 점검 표본 A 에서 지킨 45% 하한이 점검 표본 B 에서는 내려가 작은 글자 비율이 40% 에 가까워진다(미리 잰 최저 42.7%) | AC-type-variety-001 의 영역 조건이 서지 못한다 | 재생성 단계 2 가 A·B 의 영역별 비율을 함께 낸다. 넘지 못하면 CR |
| 새 가르는 값에서 32 유형 가운데 점검 표본 B 에 안 나오는 유형이 있다 | AC-type-variety-001 이 서지 못한다 | 영향 보고. 시기 보정 단계는 옛 규칙으로 32 를 보므로 이 조건과 따로 본다 |
| 맥에서 커밋한 가르는 값이 CI 의 `--check` 에서 끝자리로 다르다 | AC-type-variety-002 가 CI 에서만 빨갛게 된다 | 소수 열째 자리 반올림(2.1). 그래도 나면 ADR-0073 3절의 같은 처방 |

## 4. 지금 코드에서 가르는 값과 시기 방향을 쓰는 자리

에픽 시작 커밋 `3454320c` 에서 계획 세션이 찾은 것이다. 줄 번호는 움직일 수 있다.

| 자리 | 지금 | 이 task 뒤 |
|---|---|---|
| `apps/web/scripts/calibrate-timing.ts` `keysAt`(122행쯤) | `typeKeyOf(verdicts)` | `ZERO_DOMAIN_CUTS` 를 넘긴다 |
| `apps/web/server/result-view/result-reading.ts` 196행쯤 | `reconcileTimingBand(band, timingDirectionOf(averageOf("E")))` | 같은 사람의 소축으로 `timingLetterDirection` 을 부른다 |
| 같은 파일 230·232행쯤 | `typeKeyOf`, `subtypeOf(axesOfReadings(readings))` | 기본값을 따른다. 견주는 도구만 `cuts` 를 넘긴다 |
| `packages/narrate/src/profile.ts` 210행쯤 | 유형 키 | 기본값을 따른다. 견주는 도구만 `cuts` 를 넘긴다 |
| 같은 파일 266~305행쯤 | 영역마다 `avg = domainAverage`, `positive = avg >= 0`, E 는 `timingDirectionOf(avg)` | E 만 `timingLetterDirection` 으로 바꾼다 |
| `packages/narrate/src/timing-reconcile.ts` 165행쯤 | `timingDirectionOf(alignedTimingValue(axes.subAxes))` | `timingLetterDirection(axes.subAxes, TYPE_DOMAIN_CUTS.E)` |
| `apps/web/app/[locale]/{match,result}/[id]/opengraph-image.tsx` | `typeKeyOf(verdicts)` | 그대로 둔다. 기본값을 따른다 |

`apps/web/server/seo/page-seo.ts` 의 `typeKeyOf` 는 이름만 같은 다른 지역 함수다.

## 5. 지금 재생성 스크립트의 꼴

- 옵션은 `--check`·`--report`·`--out-dir`·`--base` 다. 종료 코드는 0(성공), 1(`--check` 불일치), 2(시기 보정 실패), 3(`BaseDumpMismatchError`)이다.
- `UPSTREAM_OUTPUTS` 의 파일이 바뀌면 `rerun(argv)` 로 새 프로세스에서 처음부터 다시 돈다. 지금 목록은 시기 보정과 세부형 표다.
- `measureImpact` 는 `readingFingerprintWith(input, NO_CORRECTIONS)` 를 `test/acceptance/reading-accuracy-calendar/fixtures/base-dump.json` 의 지문과 견준다. 다르면 종료 코드 3 이다. `comparableFingerprint` 는 세부형과 A/B 문장 코드만 되돌리므로 유형 키 차이는 걸린다.
- `ResultReadingOptions` 에는 견주는 도구 전용 `compute` 옵션이 이미 있다. `cuts` 도 같은 자리에 같은 방식으로 둔다.
