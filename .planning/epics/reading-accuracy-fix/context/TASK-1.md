# TASK-1 정본 사본

워커는 Product 를 읽지 못한다. 이 task 가 따르는 원문은 아래 두 파일에 있다. 이 파일은 그 위치와 이 task 몫만 모은다.

- ADR-0073 2절 결정·6절 시그니처·7절 CI 체크 사본과 실제 이름 대응표: `context/TASK-0a.md` 1·2절. 원본 product/decisions/adr/0073-timing-sign-and-calc-fixes.md (git_blob 3ea4cf114e7f9b29631c80e87db440068a8e807d).
- TC-reading-accuracy-fix-001~020 원문과 시기 문장 분류표·경계 표·120칸 표: `context/TASK-0d.md` 1·2절. 원본 product/epics/reading-accuracy-fix/test-plan.md (git_blob 46387f1efcd5251198f7112348ff43ac5149ad5f).
- PRD 원본 product/epics/reading-accuracy-fix/prd.md (git_blob c1a3da26a5c6c5aab5d761aa8705f908e0887fde).

## 1. 이 task 가 green 으로 만드는 TC 와 그 TC 가 읽는 구현

| TC | 이 task 가 바꾸는 것 | ADR 절 |
|---|---|---|
| 001 | `typeKeyOf` 시기 글자 = `timingDirectionOf(alignedTimingValue(...))` | 2.1 |
| 002 | E2 원값을 바꾸지 않는다(회귀 보존) | 2.1 |
| 003 | `TIMING_SENTENCE_DIRECTION` 채우기, `reconcileTimingBand`·`reconcileTimingSentence`, 제목 방향 자리 하나로 | 2.2 |
| 004·005 | `branchPolarity` 를 정기 음양으로, `branchTenGod` | 2.3 |
| 006·007 | `thaiDayKeyOf` 06:00 관례, 시각 없음은 그대로 | 2.4 |
| 008·010 | `moonLongitude` 두 항의 D 자리, 태양·상승궁 그대로 | 2.5 |
| 009·014 | 주소 목록 그대로, 영향 보고 | 2.6 |
| 011 | 공유 링크가 저장 입력에서 다시 계산(저장 칸 읽기 제거) | 2.9 |
| 012 | `dump-readings.ts`, `readingFingerprint` | 2.9 |
| 013 | `regenerate-reading-data.ts` 네 갈래·결정성·`--check`, `regenerateTwice` | 2.6 |
| 015·016 | 기준값 대조가 통과하고 기준 도구 의존성을 더하지 않는다 | 2.10 |
| 017~020 | 지표 이벤트 코드를 건드리지 않는다(회귀 보존) | 2.11 |

## 2. 달 황경 고칠 자리(S4a 가 Source 에서 확인)

`packages/engines/src/western/astro.ts` 의 지금 식은 다음과 같다.

```ts
meanLon + 6.289*sin(M') - 1.274*sin(M' - 2*argLat) + 0.658*sin(2*argLat) - 0.186*sin(M)
```

`argLat` 은 위도 인수 F 다. `-1.274 sin(M′ − 2D)` 와 `+0.658 sin 2D` 의 D 는 이각(Meeus 47장: D = 297.8501921 + 445267.1114034·T …, 일 단위 근사 297.8502 + 12.190749·n)이다. 이 두 자리만 바꾼다. 다른 항은 ADR 2.5 대로 더하지 않는다.

## 3. 태국 06:00 관례 셈(ADR 2.4)

시각이 있으면: `hour < THAI_DAY_START_HOUR` 이면 달력 날짜의 전날 요일을 쓴다. 그렇게 정한 요일이 수요일이고 (원래 날짜가 수요일이고 `hour >= 18`) 이거나 (원래 날짜가 목요일이고 `hour < 6`) 이면 `wedNight` 다. 시각이 없으면 달력 날짜의 요일 그대로다.
