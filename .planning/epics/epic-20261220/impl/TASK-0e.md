---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-21
last-reviewed: 2026-12-21
status: draft
epic-key: epic-20261220
task-id: TASK-0e
input-docs:
  - .planning/epics/epic-20261220/tasks/TASK-0e.md
  - .planning/epics/epic-20261220/context/TASK-0e.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0e 기대값이 바뀌는 앞 증분 시험 고침

## 판정 요약

- 만드는 것: ADR-0069 2.9 여섯 항목에 걸리는 앞 증분 인수 시험을 지우거나 고친다. 대신 판정하는 새 TC 는 epic-20261220 이 갖고 있다.
- 지금 판정할 것: 없다. task 의 기본 갈래를 그대로 따랐다.
  - 목록 밖 옛 동작 단언은 같은 규칙으로 고치고 PR 표에 「목록 밖」으로 적었다(시드 난수 import 경로).
  - `createSeededRandom` 은 새 경로 `@/test-support/seeded-random` 으로 바꿨다.
  - 골든(`__golden__`)은 건드리지 않았다.
- 남은 위험:
  - SVG 원통 패널 시험(svg-css-8-280ms·epic-20261119 계열)은 ADR 항목이 「three 장면」이라 손대지 않았다. TASK-2 가 SVG 판도 상자로 바꾸면 그쪽에서 깨질 수 있다.
  - `omikuji-draw/task1-draw-server` 의 확률표·발급 결과 대조는 옛 `drawOutcome` 을 기준으로 한다. TASK-1 이 발급을 새 열 단계로 바꾸면 그 task 가 함께 고쳐야 한다.
  - 무료 열기 대역은 `vi.mock` 이라 그 모듈을 읽지 않는 파일에서는 아무 효과가 없다. TASK-1 이 배선하기 전까지는 무해한 줄이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 유료 화면 시험은 지우지 않고 `FREE_OPEN` 을 거짓으로 둔 모듈 대역으로 범위를 줄인다(ADR-0069 2.9 항목 5 의 첫 갈래). 켠 갈래는 TC-019·020 이 본다.
- A2: 원통 산통 three 장면 디렉터리(`test/acceptance/three-js-bucket`)는 시험·지원 파일을 모두 지운다. `web-server.ts` 는 epic-20261220 브라우저 시험이 `launchChromium`·`THREE_MARKERS` 를 import 하므로 남기고 판 배정 인자만 뺀다.
- A3: 뽑기 이벤트 `grade` 허용 값은 옛 일곱 단계와 새 열 단계의 합집합으로 둔다. 옛 일곱 단계는 옛 기록 결과·공유 화면 이벤트가 계속 낸다.
- A4: 발급 응답을 통째로 견주는 `toEqual` 은 찾지 못했다. 칸별 단언뿐이라 `stickNo` 가 더해져도 깨지지 않으므로 그대로 둔다.
- A5: 흉 결과 본편 길 빼기 시험은 모두 옛 일곱 단계 시드 기록으로 돈다. 옛 판 동작이라 그대로 둔다(TC-017). 새 판은 TC-014 가 본다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 시드 난수 경로 | V5 충족 · 제품 코드 0 | 미사용(import 경로만 바꿈) | 해당 없음(시험 지원 경로 이동) | 테스트: 22개 파일 import 바꿈<br>주석 문체: 바꾼 주석 없음 |
| 2 무료 열기 대역 | V4 부분 · integration `aic-gate-verify --only open-to-unlock·epic-20261104` green | 미사용 | 해당 없음(대역 추가) | 테스트: 195개 파일에 대역 두 줄<br>주석 문체: 한 줄 한국어 설명 |
| 3 이벤트 허용 값 | V2 충족(`svg_control` 0건) · integration `--only epic-20261119·-i2·omikuji-draw-i5·-i6` green | 미사용 | 해당 없음 | 테스트: 네 파일 `ALLOWED_VALUES`<br>주석 문체: ADR 절을 단 한 줄 |
| 4 three 장면 시험 지움 | V3 충족(기록 칸 시험 삭제 없음) · `--only three-js-bucket` green | 미사용 | 해당 없음(삭제) | 테스트: 15개 파일 삭제, `web-server.ts` 판 배정 인자 뺌 |

## N. Notes

- 지운 시험과 대신 판정하는 TC:
  - tc-001 handover → TC-001
  - tc-002 initial-js → TC-007
  - tc-003 mobile-lcp → 대체 없음(원통 장면 실험실 측정)
  - tc-004 fallback → TC-004
  - tc-005 no-three-contexts → TC-007
  - tc-006 arm-split → TC-006
  - tc-007 render-events → TC-006
  - tc-008 sensor-disclaimer → TC-003
  - tc-009 svg-only → TC-006
  - tc-010 warmup-fps → TC-005
