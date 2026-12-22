<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: reading-accuracy-fix
task-id: TASK-0d
input-docs:
  - .planning/epics/reading-accuracy-fix/brief.md
  - .planning/epics/reading-accuracy-fix/tasks/TASK-0d.md
  - .planning/epics/reading-accuracy-fix/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 인수 시험 스물과 fixture 다섯

## 판정 요약

- 만드는 것: 인수 시험 스물과 fixture 다섯. 제품 코드는 바꾸지 않는다.
- 지금 판정할 것: 없음.
- 남은 위험: 기준값 셋은 사람이 한 번 더 봐야 한다. 달 황경은 Meeus 식으로 뽑았다. 십신 표는 공개 만세력과 견주지 않았다. 태국 새벽 관례는 태국 출처를 찾지 못했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

고른 갈래:

- TC-017 의 「동의 전」은 거부한 상태로 시험한다. 아직 고르지 않은 방문자의 이벤트는 쌓였다가 허용 뒤에 나간다. `apps/web/lib/analytics/__tests__/client.test.ts` 가 이 동작을 고정하고 이번 에픽은 동의 처리를 바꾸지 않는다. 이 상태로 시험하면 동의 전에 누른 `yes` 까지 두 건이 나가 관측 결과와 어긋난다.
- 시기 문장 분류표에서 `about`·`split`·`nuance` 문장은 중립으로 두었다. 테스트 계획 1.2 표에 이 줄이 없다. 글을 모두 읽었고 한쪽 방향을 말하는 문장은 없었다.
- TC-012 는 덤프 파일의 꼴을 둘 받는다. `{ id, … }` 배열이거나 `audit-NNNN` 을 키로 한 객체다. 어느 꼴이든 표본마다 `readingFingerprint` 문자열을 그대로 담아야 한다. ADR 이 꼴을 정하지 않았다.
- TC-013 의 세부형 표는 `packages/axes/src/` 아래에서 이름에 `subtype` 이 든 파일이다. 생성 파일로 옮겨도 이 자리와 이름을 지킨다.
- 덤프와 달 기준값은 감시 세션이 뽑아 커밋한 파일을 그대로 쓴다. 이 세션에는 `node` 를 직접 띄울 권한이 없었다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 fixture | V4 충족 · TC-015 가 출처·날짜·개수를 본다<br>V5 충족 · `saju.test.ts` 의 `편인` 과 `thai.test.ts` 의 `wedNight` | 새 파일이라 부르는 곳 없음 | 해당 없음 | 십신과 태국 묶음은 시험 파일의 표와도 견준다 |
| 2 시험 스물 | V1 충족 · 스물 모두 실행, 건너뜀 0<br>V2 충족 · 002·005·007·009·010·016·017·018·019·020 통과, 나머지 열은 단언 실패<br>V3 충족 · 실패 열 건이 저마다 자기 단언에서 멈춘다 | 새 파일이라 부르는 곳 없음 | 구현 전 red 확인(열 건) | 테스트(모두 `test/acceptance/reading-accuracy-fix/`):<br>`timing.test.ts` 제목과 반대로 말하는 시기 문장<br>`saju.test.ts` 지지 음양과 십신 오류<br>`thai.test.ts` 태국 요일 경계 오류<br>`sky.test.ts` 달 위치 오차와 태양·상승궁 회귀<br>`shared-links.test.ts` 옛 공유 링크가 옛 결과를 보이는 것<br>`regeneration.test.ts` 프로세스마다 다른 결과와 낡은 생성 자료<br>`pages.test.tsx` 유형 페이지 주소 변경<br>`reference-sets.test.ts` 기준값의 출처·개수 누락과 시험 중 망 호출과 기준 도구 의존성<br>`analytics.test.tsx` 이벤트 중복과 동의 전 전송<br>모킹: 위젯 시험은 앞 에픽의 화면 시험과 같은 대체를 쓴다. 공유 링크 시험은 진짜 저장소를 쓴다<br>주석 문체: 점검함 |

V6(전체 게이트)와 V7(제품 코드 diff 없음) 결과는 PR 확인 기록에 적는다.

## N. Notes

- jsdom 시험에서 `apps/web/test-support/reading-accuracy.ts` 를 부르면 모듈 첫머리의 `fileURLToPath(new URL(…, import.meta.url))` 이 던진다. vite 가 그 주소를 http 로 바꾸기 때문이다. `analytics.test.tsx` 가 `node:url` 을 감싸 푼다.
- 재생성 시험(TC-012·013·014)은 스크립트를 자식 프로세스로 띄운다. 지금은 스텁이 종료 코드 1을 내서 첫 단언에서 실패한다.
- 구현 전 모순은 두 언어 합쳐 1,852건이다. TC-003 의 실패 메시지가 앞의 세 건을 보여 준다.
