<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-23
last-reviewed: 2026-12-23
status: draft
epic-key: type-variety
task-id: TASK-0d
input-docs:
  - .planning/epics/type-variety/brief.md
  - .planning/epics/type-variety/tasks/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 인수 시험 17개와 바꾸기 전 덤프

## 판정 요약

- 만드는 것: 인수 시험 17개, 바꾸기 전 덤프, 시기 글자 시험의 새 기준이다. 제품 코드는 바꾸지 않는다.
- 지금 판정할 것: TC-type-variety-006 의 띠 견줌을 명세와 다르게 짰다(아래 「명세와 다른 점」).
- 남은 위험: 시작 커밋 `3454320c` 의 인수 시험은 돌리지 못했다(아래 「시작 커밋 실패 목록」).
- 남은 위험: 입춘 여섯 해 가운데 2018·2020년은 공개 출처를 확인하지 못했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 1920~1939년생의 띠를 `computeDdi` 와 견줄 수 없다 | 테스트 계획 담당 | TC-type-variety-006 의 견줌 범위를 확인한다 |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · 17건 실행, 건너뜀 0. 001~007·009~013 은 모두 AssertionError 로 실패<br>V2 충족 · 008·014·015·016·017 만 통과<br>V3 충족 · 덤프를 다시 뽑아 바이트가 같음. `baseCommit` 은 `5479d1ade06be785b93a19a3987dfb0dbd92e507`<br>V4 충족 · 001·011·012 가 한 칸 바꾼 사본에서 검사 함수가 문제를 돌려주는지 늘 단언한다<br>V5 충족 · `timing.test.ts` 3건 통과<br>V6 충족 · 아래 표. 고친 파일의 `expect(` 줄은 지운 것 1, 더한 것 1<br>V7 · 게이트 결과는 PR 확인 기록에 적는다 | 미사용(제품 심볼을 바꾸지 않음) | 새 시험 12건이 스텁에서 red 다. 가르는 값만 새 값으로 바꾼 실행에서 001·002 는 실패 목록에서 빠졌다 | 테스트: `test/acceptance/type-variety/distribution.test.ts`(유형 쏠림·가르는 값), `test/acceptance/type-variety/regeneration.test.ts`(재생성 결과·영향 보고), `test/acceptance/type-variety/birth-cell.test.ts`(칸 번호·입춘 경계), `test/acceptance/type-variety/cell-text.test.ts`(칸 글 겹침·금지 낱말), `test/acceptance/type-variety/pages.test.tsx`(공개 주소·유형 이름), `test/acceptance/type-variety/result-page.test.tsx`(결과 화면의 칸 글·구획), `test/acceptance/type-variety/shares.test.ts`(옛 공유 링크·프로세스 사이 결정론), `test/acceptance/type-variety/analytics.test.tsx`(분석 이벤트 횟수·값), `test/acceptance/reading-accuracy-fix/timing.test.ts`(시기 글자의 기준)<br>테스트 이름: TC 번호와 한국어 서술형<br>케이스 판단: 테스트 계획의 TC 17개 그대로<br>주석 문체: 한국어 평서문 |

- 덤프 견줌은 `cmp` 대신 `git diff --exit-code` 로 했다. `cmp` 가 권한에 막혀 첫 덤프를 스테이징하고 같은 경로에 다시 뽑아 견줬다.

## N. Notes

### 명세와 다른 점

- 명세는 점검 표본 1,200건의 띠가 모두 `computeDdi` 와 같다고 적었다.
- `computeDdi` 는 음력 1940~2030년만 받는다(`SUPPORTED_YEAR_RANGE`). 그 앞 출생은 `year_out_of_range` 다.
- 그대로 짜면 자기 칸을 구현한 뒤에도 006 이 green 이 될 수 없다.
- 그래서 시험이 `jieEntry` 의 입춘 시각으로 띠를 따로 센다. 1,200건 모두 이 셈과 견준다.
- 1940-02-08 뒤 출생은 `computeDdi` 도 같은 값인지 함께 단언한다. 그 앞은 `year_out_of_range` 인지 단언한다.

### 시험 파일 나누기

- TC-type-variety-011 은 `pages.test.tsx` 에서 떼어 `result-page.test.tsx` 에 뒀다. 008 과 모듈 대체가 다르다.

### 테스트 계획보다 더 보는 것

- 005·006 은 `birthCellView` 의 번호·이름·글이 자기 칸과 같은지도 본다. 이 단언이 없으면 화면이 늘 같은 칸을 내도 17개가 모두 통과한다.
- 007 은 이름과 글이 자료를 엮은 꼴과 같은지도 본다(ADR-0079 2.4).
- 012 의 칸은 도움 함수 `openSharedResult` 가 계산한 값이다. 화면에 칸이 보이는지는 011 이 본다.

### 가르는 값의 셈

- 시험이 따로 짠 셈과 `deriveDomainCuts` 의 결과가 다섯 영역 모두 같다. TASK-1 이 그 함수를 고칠 일은 없다.

### 입춘 출처

- 출처: 한국천문연구원 `https://astro.kasi.re.kr/life/post/calendardata`(2026-12-23 확인). 그 쪽은 공식 발표 자료가 아니라고 안내한다.

| 해 | 입춘(한국 표준시) | 확인 |
|---|---|---|
| 2018 | 02-04 06:28 | 공개 출처 미확인. 저장소 절기 표의 값이고 시험 표의 시각대와 같다 |
| 2020 | 02-04 18:03 | 공개 출처 미확인. 저장소 절기 표의 값이고 시험 표의 시각대와 같다 |
| 2022 | 02-04 05:51 | 출처와 같다 |
| 2024 | 02-04 17:27 | 출처와 같다 |
| 2025 | 02-03 23:10 | 출처와 같다 |
| 2026 | 02-04 05:02 | 출처와 같다 |

### 새 가르는 값에서 미리 재기

- 명령: `corepack pnpm test test/acceptance integration_test/acceptance`
- 손질 전: 2,327건 가운데 통과 2,287, 실패 12, 건너뜀 28. 실패 12건은 모두 이번에 더한 시험이다.
- 손질: `type-cuts.generated.ts` 의 다섯 값을 `impl/TASK-0a.md` 의 새 값으로 바꿨다. 끝난 뒤 되돌렸고 `packages` 차이가 없다.
- 손질 뒤 앞 에픽 시험 24건이 새로 실패했다. 새 값을 글자로 박은 기대값 때문에 난 실패는 없었다. 그래서 이 24건은 고치지 않았다.
- 실패한 단언은 실행 리포트의 첫 메시지에서 옮겼다. 그 뒤 단언은 가려졌을 수 있다. 원인 칸은 실패 메시지와 시험 코드로 판단했다. 자료를 다시 뽑아 green 이 되는지는 TASK-1 이 확인한다.

| 시험 | 실패한 단언·관측 | 원인 | 고친 값 |
|---|---|---|---|
| TC-reading-accuracy-fix-001 | 손질 전후 모두 통과 | 옛 단언은 0 을 기준으로 시기 글자를 셌다 | 기준을 `timingLetterDirection(subAxes, TYPE_DOMAIN_CUTS.E)` 로 바꿨다(ADR-0079 2.2) |
| TC-reading-accuracy-fix-003 | 제목과 반대로 말하는 결과 수가 0 이 아니다. 예: `audit-0001` 제목 late, 문장 `domain.E_negative` | 그 밖. E 영역 문장이 아직 0 을 기준으로 방향을 고른다 | 없음. TASK-1 이 `profile.ts` 의 방향을 맞춘다 |
| TC-reading-accuracy-fix-013·014 | 갈래를 모두 끈 계산이 바꾸기 전 덤프와 다르다(`cal-0000`) | 재생성 자료. 견줌이 새 가르는 값을 읽는다 | 없음. TASK-1 이 견줌에 `ZERO_DOMAIN_CUTS` 를 넘긴다 |
| TC-reading-accuracy-calendar-012 | 재생성 종료 코드가 0 이 아니다. 메시지는 위와 같다 | 위와 같다 | 없음 |
| TC-reading-accuracy-calendar-011 | 「커밋하지 않은 파일」 이 1개다 | 그 밖. 재려고 손질한 파일을 커밋하지 않아서다. 그 뒤 단언은 보지 못했다 | 없음 |
| TC-type-intro-pages-32-002 | `저녁의-두루미` 예시 1985년 1월 10일생의 유형이 페이지와 다르다 | 재생성 자료. 시험은 화면의 예시를 읽을 뿐 유형 키를 박지 않았다 | 없음 |
| `env: 시험 D1 에 픽스처 결과 F` 3건(epic-20261116·i2·i3) | 픽스처 수가 세부형 코드 수보다 적다(57 < 61) | 재생성 자료. 세부형 표가 옛 유형 분포로 뽑혔다 | 없음 |
| TC-epic-20261116-001 | `발산-순환-만전-심화-만기`(2명)의 세부형이 1개다 | 재생성 자료. 세부형 표 | 없음 |
| TC-epic-20261116-002·006·007 | 픽스처 수가 세부형 코드 수보다 적다(57 < 61) | 재생성 자료. 세부형 표 | 없음 |
| TC-epic-20261116-i2-002·003 | 위와 같다 | 재생성 자료. 세부형 표 | 없음 |
| TC-epic-20261116-i2-001 | 「머리: before.personal 에 없는 F 칸」 이 있다(`s048 ko` 등) | 재생성 자료. `subtype-regression-base.json` 이 옛 픽스처로 뽑혔다 | 없음 |
| TC-epic-20261116-004, i2-006, i3-003 | 「머리 (가): 기준의 개인 결과 칸 가운데 꼴이 어긋난 곳」 이 있다(`s048 ko: 칸 없음` 등) | 위와 같다 | 없음 |
| TC-epic-20261116-i2-007, i3-005 | 공유 그림 sha256 이 기준과 다르다 | 재생성 자료. `share-image-baseline.json` | 없음 |
| TC-epic-20261115-i2-006 | 「고치지 않은 판정이 바꾸기 전과 어긋난 곳」 이 있다(`r04.ko: typeKey` 등) | 재생성 자료. 유형 키의 기댓값은 `judgment-regression-base.json` 에 있다 | 없음 |
| TC-result-expectation-gap-024 | 골든과 다른 경우가 있다 | 재생성 자료. `selection-base.json` | 없음 |
| TC-result-expectation-gap-026 | 골든에 없는 문장이 있다(`t34` 영어 3개) | 재생성 자료. `selection-base.json` | 없음 |

### 시작 커밋 실패 목록

- `3454320c` 트리는 띄웠지만 의존성 설치가 권한에 막혀 인수 시험을 돌리지 못했다. 그 트리는 지웠다.
- 견줄 기준은 이 브랜치의 손질 전 실행이다. 앞 에픽 시험의 실패가 0건이다.
- task 가 안내한 68건쯤의 실패는 이 브랜치에서 나오지 않았다. 까닭은 확인하지 않았다.
- TASK-1·TASK-2 는 앞 에픽 시험의 실패를 모두 새 실패로 보면 된다.
