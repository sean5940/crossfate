<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: reading-accuracy-calendar
task-id: TASK-1
input-docs:
  - .planning/epics/reading-accuracy-calendar/brief.md
  - .planning/epics/reading-accuracy-calendar/tasks/TASK-1.md
  - .planning/epics/reading-accuracy-calendar/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 한국 시계 이력·경도·음력 삭·태국 출처 표와 계산 기준 안내

## 판정 요약

- 만드는 것: 다섯 갈래를 모두 켠 출생 계산. 개인 결과 끝의 계산 기준 안내. 갈래별 영향을 내는 재생성 보고.
- 지금 판정할 것: 표본의 7.42%에서 유형이 바뀌는 것을 받아들일지. 계산 기준 안내의 글과 자리가 맞는지.
- 남은 위험: 공유 그림 기준 파일이 옛 판정에 묶여 있다. 23시 천간 규칙은 상류 답을 기다린다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 공유 그림 기준 `share-image-baseline.json` 을 못 뽑았다. 스크립트가 부른 docker 가 종료 코드 1 로 끝났다 | 사람 | 고정 이미지에서 `node apps/web/scripts/dump-share-image-baseline.ts` 를 돌려 커밋한다 |
| 렌더 스냅숏 세 건이 어긋난다. 갱신 실행은 권한에 막혔다 | TASK-2 | 스냅숏을 다시 뽑고 바뀐 자리가 안내와 계산값뿐인지 본다 |
| 바뀐 계산값에 묶인 앞 에픽 시험 세 건이 실패한다 | TASK-2 | 아래 V6 표의 기대값을 고친다 |
| 23시대 시주 천간 규칙(`next_day`) | 상류 답 | `same_day` 로 오면 CR 로 상수와 문구를 바꾼다 |
| 입력 화면의 출생지 기본값이 서울이다. 사용자가 고치지 않으면 서울 경도로 32분을 당긴다. 도시 목록이 뜨기 전에 내면 빈 출생지가 되어 당기지 않는다 | 리뷰어 | 입력 화면은 이 task 범위 밖이다. 기본값을 바꿀지 정한다 |
| `aic-ui-lint` 가 5건을 낸다. 모두 이 변경이 건드리지 않은 파일이다 | 리뷰어 | 이 PR 밖의 일로 둘지 정한다 |

고른 갈래:

- 보정 없는 계산(`NO_CORRECTIONS`): 순간은 입력 시계에서 시간대 오프셋을 뺀 값이다. 기둥 시계는 그 순간에 표준 오프셋을 더한 값이다.
- 1954~1961년 음력: 540분으로 기준값과 맞았다. 510분 행은 두지 않았다.
- 깔라끼니 색: 피할 색과 같은 표를 읽어 함께 바뀌게 두었다.
- 기둥 골든: 세 행의 시주를 병자에서 무자로 고쳤다. `new-year-1990-minus`·`zi-1990-0515-2300`·`zi-1990-0515-2359` 다. 뺀 행은 없고 45행 그대로다.
- 만세력 `rules` 글: 안내 줄에서 만들지 않고 글을 직접 고쳤다.
- 출생지 없는 단위 시험: 「빈 출생지」로 판정된다. 기대값이 바뀐 시험은 입력에 출생지를 넣거나 기대값을 고쳤다.
- 대운과 나이: 대운 날수는 `termClockWith` 의 시계로 센다. 나이는 태어난 곳의 달력 연도로 센다. 절기 시계로 세면 1954~1960년 12월 31일 밤 11시 30분 이후 출생이 한 살 적게 나온다.
- 해외 출생지: 23시 규칙까지 바꾸기 전 계산 그대로다.
- 시각을 모르는 결과의 글: brief 와 시험이 달라 시험이 요구하는 글에 규칙 문장을 합쳤다.
- 안내 자리: `afterSections` 에 두면 반응 목록과 시기 블록이 사라져 `pageEnd` 에 두었다.
- 안내 모양: `kr-*` 토큰이 저장소에 없어 `--color-*` 와 `font-display` 를 썼다. 두 칸 배치는 1024 폭부터다. 안내는 한국어와 영어에만 나온다.
- 결과 읽기: 계산 함수를 인자로 받게 해 재생성 보고가 갈래별 계산을 넣을 수 있다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 엔진 | V1 충족 · 이 에픽 인수 시험 17건 통과<br>V5 충족 · 입력 파일 diff 가 비었다 | 재빌드함 | 구현 전 인수 시험 001·003·004·006 이 실패했다 | 테스트: `packages/engines/src/time/__tests__/clock.test.ts`, `packages/engines/src/__tests__/pillars.test.ts`, `packages/engines/src/__tests__/birthplace.test.ts`, `packages/engines/src/__tests__/timing-raw.test.ts`, `packages/engines/src/__tests__/zi-hour-rule.test.ts`, `packages/engines/src/manse/__tests__/new-paths.test.ts` |
| 2 재생성·보고 | V3 충족 · `--check` 종료 0, 보고 두 벌이 같다<br>V4 충족 · 운영 경로에서 부르는 곳이 없다 | 재빌드함 | 구현 전 인수 시험 011·012 가 실패했다 | 테스트: `packages/axes/src/__tests__/subtypes.test.ts`, `apps/web/server/result-view/__tests__/subtypes.test.ts`, `apps/web/test-support/__tests__/subtype-fixtures.test.ts`, `apps/web/test-support/__tests__/reading-calendar-exports.test.ts`, `apps/web/test-support/__tests__/reading-accuracy-exports.test.ts`, `apps/web/test-support/__tests__/adr-0033-exports.test.ts` |
| 3 안내 화면·문구 | V7 미충족 · 5건이 나온다. 모두 base 와 같은 파일이고 새 파일은 0건이다 | 재빌드함 | 구현 전 인수 시험 009 가 실패했다 | 테스트: `packages/narrate/src/__tests__/narrate.test.ts` |

V2: 게이트 네 명령이 green 이다. 묶음 모드의 게이트는 관련 시험만 돌리고 빌드를 뺀다. 빌드와 `apps/web` 전체 단위 시험은 따로 돌려 통과했다. `packages` 전체를 한 번에 돌리는 명령은 권한에 막혔다. 리뷰에서 고친 `packages/engines` 와 `packages/narrate` 는 폴더를 지정해 돌렸고 437건이 통과했다. `packages/axes` 와 `packages/match` 는 게이트가 고른 관련 시험만 돌았고 전체는 CI 가 확인한다.

### V6 앞 에픽 인수 시험 비교

- 시작 커밋 `b1dddedb` 에서 65건이 실패했다. 머리 `da2b2ab9` 에서 2268건 가운데 74건이 실패했다.
- 새로 실패한 시험은 아래 9건이다. 011 한 건도 전체 실행에서는 실패했다. 시험이 띄운 Next 서버가 `tsconfig.json` 을 다시 써서다. 되돌리고 단독으로 돌리니 통과했다.

| 시험 | 원인 | 바뀐 값 탓인가 |
|---|---|---|
| TC-epic-20261115-i2-006 | 시험이 옛 재생성 커밋 `1d9abb11` 을 상수로 요구한다. 판정 기준 파일은 `4adcec02` 에서 다시 뽑았다 | 예. 다시 뽑은 판정 자료 |
| TC-reading-accuracy-fix-002 | E2 표본 세 건의 점수가 달라졌다 | 예. 바뀐 기둥 |
| TC-manse-daily-taekil-001 | 1984-02-04 23:19 의 시주가 달라졌다 | 예. 23시 규칙 |
| TC-epic-20261116-i3-005 | 공유 그림 40칸의 해시가 다르다. 기준이 옛 입력과 판정으로 뽑혔다 | 예. 바뀐 대표 표본과 판정 |
| TC-epic-20261116-i2-007 | 위와 같은 기준 파일이다 | 예. 바뀐 대표 표본과 판정 |
| TC-fortune-calendar-025 | 결과 화면 스냅숏이 어긋난다 | 추정. 안내 추가와 계산값 |
| TC-fortune-calendar-050 | 결과 화면 스냅숏이 어긋난다 | 추정. 안내 추가와 계산값 |
| TC-fortune-calendar-051 | 050 의 스냅숏과 견주는 단언이 있다 | 추정. 050 과 같다 |
| TC-seo-geo-aeo-010 | 결과 화면 스냅숏이 어긋난다 | 추정. 안내 추가와 계산값 |

추정으로 적은 네 건은 어긋난 자리를 글자까지 보지 못했다. 한 줄 HTML 이라 출력이 잘렸다. TASK-2 가 스냅숏을 뽑을 때 차이를 확인해야 한다.

TC-epic-20261116-004·TC-epic-20261116-i2-006·TC-epic-20261116-i3-003 은 시작 커밋에서도 실패했다. 지금은 공유 그림 기준에 새 대표 표본의 칸이 없는 것에서 멈춘다.

## N. Notes

- 재생성 보고
  - `READING_REGEN_BRANCHES sample=1200 all=1.0000/0.0742 thai_source=1.0000/0.0000 lunar_ut=0.0000/0.0000 clock_history=0.0125/0.0033 longitude=0.1567/0.0675 late_zi_rule=0.0292/0.0100`
  - 갈래별 비율의 합은 전체와 다르다. 두 갈래가 같은 사람의 유형을 함께 바꿀 수 있다.
  - 전체 비율은 옛 결과 덤프와 같다고 확인한 보정 없는 계산으로 셌다. 덤프의 세부형 문장 코드는 대유형 자리로 되돌려 견줬다.
  - `thai_source` 와 전체의 첫 비율이 1.0000 인 것은 지문 때문이다. 지문에는 태국 여덟 요일 모두의 피할 색이 들어간다. 모든 사람의 화면이 바뀐다는 뜻이 아니다.
  - `lunar_ut` 가 0 인 것은 출생 계산이 음력 변환을 부르지 않기 때문이다.
- 리뷰에서 고친 것: 대운 나이, 자정 안내를 사주로 한정한 글, 23시대 안내를 옮긴 시각 기준으로 바꾼 글, 음력 안내를 한국 음력으로 좁힌 글. 위 V6 전체 비교는 이 수정 앞의 `da2b2ab9` 에서 돌렸다.
- 세부형 표: 나눌 수 있는 대유형이 30개에서 29개로 줄었다. 19번 유형은 이제 나누지 않는다. 문장이 달라진 유형 10개의 글은 앞 에픽 관례대로 다시 썼다.
- 세부형 기준 두 파일은 `16ac2f7c` 에서 스크립트로 뽑았다. `subtype-fixtures.test.ts` 의 커밋 상수도 맞췄다. 유형 페이지 칸은 바뀌지 않았다.
- `korea-clock.ts` 는 날짜가 든 데이터 표라 `clock-scan.ts` 의 데이터 목록에 더했다.
- 음력 표에서는 2017년 줄이 바뀌었다.
- 생년월일 입력 파일은 `apps/web/components/BirthForm.tsx`, `apps/web/components/fortune-calendar/JoinForm.tsx`, `apps/web/lib/birth-submit.ts`, `apps/web/lib/parse.ts` 다.
- 화면은 375 와 1280 폭의 한국어 결과로 봤다. 가로 넘침과 콘솔 오류는 없었다. 영어 화면은 사진으로 보지 않았다.
- 1280 폭에서 오른쪽 상세 리포트가 길면 본문과 안내 사이가 비어 보인다. 기존 두 칸 배치에서 온 모양이다.
