<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-23
last-reviewed: 2026-12-23
status: draft
epic-key: crossfate-s3-design-md
task-id: TASK-6
input-docs:
  - .planning/epics/crossfate-s3-design-md/brief.md
  - .planning/epics/crossfate-s3-design-md/tasks/TASK-6.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-6 뽑기 화면을 보는 앞 에픽 시험 다섯을 새 화면에 맞춘다

## 판정 요약

- **만드는 것**: 앞 에픽 인수 시험 다섯 파일의 낡은 기대값을 새 뽑기 화면과 결과 화면에 맞춘다.
- **지금 판정할 것**: 없음. 테스트 계획을 바꿔야 맞는 시험은 없었다.
- **남은 위험**
  - 뽑기 화면 시험 둘은 소개 문구를 상수로 들고 있다. 소개를 고치면 이 두 시험도 함께 고쳐야 한다.
- **미결 사안**: 없음

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 앞 시험 다섯 | V1 은 아래 표. V2 는 다섯 다 통과. V3 은 시험 다섯 파일과 이 문서뿐 | 해당 없음 | 새 TC 가 없어 돌리지 않음 | `test/acceptance/epic-20261119/tc-009-stage-timeline.test.tsx`, `test/acceptance/omikuji-draw-i3/task2-draw-panel.test.tsx`, `test/acceptance/omikuji-draw-i3/task2-result-server.test.ts`, `test/acceptance/omikuji-draw-i3/task2-result.test.tsx`, `test/acceptance/global-reach-10k/hreflang.test.ts` |

### 바꾼 줄과 계획 원문

`brief.md` 와 `context/` 는 이 에픽 폴더의 파일이다.

| 바꾼 줄 | 계획 원문 |
|---|---|
| `tc-009-stage-timeline.test.tsx` 의 `DRAW_INTRO` 와 경우 (라). 소개가 한 번 나오는지 보고 그 글을 뺀 뒤 단계 이름을 찾는다 | `brief.md:311` 소개 「하루 세 번, 산통을 흔들어 대길부터 대흉까지 열 등급 가운데 하나를 뽑아요. …」 |
| `task2-draw-panel.test.tsx` 의 `DRAW_INTRO` 와 경우 (가). 위와 같다 | `brief.md:311` |
| `task2-result-server.test.ts` 의 `artOf` 와 그림 단언. 그림은 한 장이고 주소는 `/omikuji/grade/<등급>.svg` 이며 `alt` 는 「<등급 이름> 그림: 」 으로 시작한다 | `context/TASK-3.md:56` 「`<img>` 가 정확히 1장이고 … 등급마다 `alt` 가 서로 다르다」, `context/TASK-3.md:103` 「등급 그림과 로띠 파일은 `apps/web/public/omikuji/grade/` 아래에 둔다」, `brief.md:399` 「대길 그림: 조각보 하늘 아래 산마루 위로 해가 떠오르는 그림」 |
| `task2-result.test.tsx` 의 `expectCalmScreen`. 허용 링크는 공통 틀 밖에서만 본다 | `brief.md:678` 「내비게이션 다섯 곳: 처음으로(/), 내 운세(/birth), 오늘의 뽑기(/omikuji), 해설 글(/guides), 유형(/type).」 공통 틀 표지는 `context/TASK-0d.md:31` 의 `data-frame-chrome` |
| `hreflang.test.ts` 의 `marked` 와 `badChooser`. 영어 `hreflang` 은 언어 고르기의 `<a>` 에만 있고 그 링크는 `/en` 으로 간다 | `brief.md:861` 「열린 다른 언어 이름을 그 언어 글자로 쓴 보통 링크(`<a href hreflang>`)」, `context/TASK-1.md:100` 「언어 고르기 묶음에 `data-language-links` 표지를 단다」 |

### 실행 결과

| 명령 | 결과 |
|---|---|
| 고치기 전 `~/.ai-config/rust-bin/aic-gate-verify run --base origin/feat/crossfate-s3-design-md-TASK-3` 에 `--only` 로 위 시험 다섯 | `GATE_PARTIAL_RESULT=red checks=1 sha=1a4b998c files=5`. 35건 중 8건 실패 |
| 고친 뒤 같은 명령 | `GATE_PARTIAL_RESULT=green checks=1 sha=1a4b998c files=5`. 커밋 전 작업 트리에서 돌렸다 |

- 골든은 이 시험 다섯에 없어 다시 뽑지 않았다.

## N. Notes

- `hreflang.test.ts` 는 언어 고르기 링크의 `hreflang` 을 금지하던 옛 단언을 지웠다. 문서 머리의 영어 짝 링크(`<link hreflang>`)는 지금도 금지한다.
