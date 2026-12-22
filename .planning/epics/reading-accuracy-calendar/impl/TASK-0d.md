<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: reading-accuracy-calendar
task-id: TASK-0d
input-docs:
  - .planning/epics/reading-accuracy-calendar/brief.md
  - .planning/epics/reading-accuracy-calendar/tasks/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 인수 시험 17개와 기준값 묶음

## 판정 요약

- 만드는 것: `test/acceptance/reading-accuracy-calendar/` 아래 시험 17개와 fixture 다섯. 구현 코드는 고치지 않는다.
- 지금 판정할 것: 없음.
- 남은 위험: 새 시험의 타입은 확인하지 못했다. 인수 시험은 `typecheck` 범위 밖이고 따로 돌린 `tsc` 는 권한에서 거부됐다.
- 남은 위험: red 시험은 첫 불일치에서 멈춘다. 그 뒤의 단언은 구현이 들어온 뒤 처음 돈다.

기본 갈래로 정한 것이다.

- fixture 와 덤프의 간지는 한글로 적는다. 엔진이 내는 값과 같은 꼴이다.
- 음력 기준값의 `source` 는 원본 파일에 적힌 공개 페이지 이름 그대로다. context 2.2 의 `getLunCalInfo` 표기와 다르다.
- 23시대 규칙 출처인 DateDB 는 HTTP 403 이라 원문 미대조다. 규칙은 context 2.3 을 옮겼다.
- 태국 피할 색 출처인 Wongnai 는 원문을 열었고 표와 같다.
- TC-011 은 `apps/web` 과 `packages` 에 커밋하지 않은 파일이 있으면 그 목록을 보이며 실패한다. 재생성의 입력과 결과가 모두 그 안에 있다. 저장소 전체를 보면 V1 명령이 루트에 남기는 리포트 때문에 두 번째 실행부터 실패한다.
- `kcb-25` 의 출생지는 나라 이름순 첫 나라인 가나 쿠마시(2298890)로 골랐다. 파일 순서로 고르면 다른 도시가 된다.
- TC-007 은 `pages.test.tsx` 로 나눴다. 화면용 모듈 대체가 재생성 계산에 섞이지 않게 하려는 것이다.
- TC-009·010 파일은 jsdom 이 필요해 확장자가 `.tsx` 다.
- TC-011 의 보고 JSON 비교는 스크립트를 두 번 돌려 얻은 `--report` 파일로 한다. 도움 함수가 보고 파일 자리를 알려 주지 않는다.
- TC-014 는 동의를 거부한 방문자로 시작한다. 아직 고르지 않은 방문자의 이벤트는 쌓였다가 허용 뒤에 나가는 것이 기존 계약이다.
- TC-017 의 접힌 구획 목록은 바꾸기 전 판에서 관찰한 아홉 이름이다. 앞 에픽 시험의 목록은 허용 값 전체이고 처음부터 펼쳐진 구획도 담는다. 그래서 아홉 이름이 그 허용 값 안에 있는지도 함께 본다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 fixture 다섯과 시험 17개 | V1 충족 · red 7·green 10, skip·todo 0, 실패는 모두 assertion / V2 충족 · 공통 머리에 `expect` 없음 / V3 충족 · 음력 1,372달 자체 검사 통과 / V4 충족 · 덤프 두 벌의 바이트가 같고 표본 1,245건 / V5 충족 · 바뀐 경로는 시험 폴더와 이 문서뿐 / V6 충족 · `aic-gate-verify run` green(checks=4) | 커밋 뒤 `--if-stale` 로 다시 만들었다 | 구현 전이라 TC-001·003·004·006·009·011·012 가 red 다. TC-017 은 이름 목록을 비우면 실패했다. 나머지 green 아홉은 일부러 깨 보지 않았다 | 테스트(`test/acceptance/reading-accuracy-calendar/` 17건):<br>`thai.test.ts` 요일 값이 출처 표와 다르거나 다른 요일까지 바뀐 결함<br>`lunar.test.ts` 음력 초하루가 천문연 값과 다른 결함<br>`clock-history.test.ts` 옛 표준시·서머타임을 빼먹거나 수비학 값까지 바뀐 결함<br>`longitude-zi.test.ts` 경도와 23시대 규칙이 틀리거나 시각 모름 일주가 바뀐 결함<br>`pages.test.tsx` 첫 화면·유형 페이지·주소 목록이 바뀐 결함<br>`regeneration.test.ts` 재생성이 매번 다르거나 갈래 비율이 빠진 결함<br>`basis-notice.test.tsx` 계산 기준 문구가 빠지거나 가려지고 입력 칸이 바뀐 결함<br>`events.test.tsx` 분석 이벤트가 동의 전에 나가거나 겹쳐 나가는 결함<br>테스트 이름: 테스트 계획의 TC 제목 그대로다<br>케이스 판단: 경계 표의 간지와 시계는 시험 안에서 따로 셈해 표부터 검산한다<br>모킹: 화면 시험만 앞 에픽 분석 시험의 모듈 대체를 다시 쓴다. jsdom 에서 파일 주소를 풀려고 `node:url` 대역을 더했다<br>주석 문체: 이유만 남겼다 |

## N. Notes

- 한국 시계 이력 27행은 기기의 tzdb(`2026f-rearguard`)와 어긋나지 않는다. 웹 원문은 한국 줄까지 읽지 못했다.
- 루트 `node_modules` 에는 `@crossfate/*` 가 없다. 그래서 시험은 패키지 값을 소스 경로로 읽는다.
