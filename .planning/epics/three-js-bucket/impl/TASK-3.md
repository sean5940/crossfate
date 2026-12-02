<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-02
last-reviewed: 2026-12-02
status: draft
epic-key: three-js-bucket
task-id: TASK-3
input-docs:
  - .planning/epics/three-js-bucket/brief.md
  - .planning/epics/three-js-bucket/tasks/TASK-3.md
  - .planning/epics/three-js-bucket/context/TASK-3.md
  - .planning/epics/three-js-bucket/impl/TASK-0d.md
related:
  - .planning/epics/three-js-bucket/tasks/TASK-2.md
supersedes: null
superseded-by: null
---

# Impl: TASK-3 앞 증분 인수 시험 일곱 갈래 고침과 TC-011 다시 쓰기

## 판정 요약

- 만드는 것: TC-three-js-bucket-011 을 테스트 계획 새 본문(`KNOWN_RED` 둘)으로 다시 쓰고 앞 증분 인수 시험 15개 파일을 ADR-0057 7절 갈래 (2)·(4)·(5)·(6)·(7) 로만 고친다.
- 지금 판정할 것:
  - task V5 의 디렉터리 목록 밖 두 곳을 고쳤다. `test/acceptance/omikuji-draw-i4/task3-events.test.tsx`(TC-omikuji-draw-i4-008)와 `test/acceptance/svg-css-8-280ms/tc-007-sensor-privacy.test.tsx`(TC-svg-css-8-280ms-007)다. 둘 다 갈래 (2) `omikuji_draw` 키 집합 단언이다. 고치지 않으면 V2 가 서지 않는다. i4-008 이 red 면 자식 실행 TC-epic-20261119-i3-001 이 red 다. svg-css-8-280ms-007 은 TASK-0d 「앞 증분 기준선」 목록 밖이다. context 2절의 「같은 검색으로 더 찾은 QA 소유 시험」 과 4절 검색 명령(`svg-css-8-280ms` 포함)을 근거로 V2 를 V5 목록보다 앞에 뒀다.
  - context 4절 표에 없던 같은 디렉터리 파일 셋도 갈래 (2) 로 고쳤다: `omikuji-draw-i3/task2-draw-panel.test.tsx`(i3-009), `omikuji-draw-i5/task2-draw-event.test.tsx`(i5-006), `omikuji-draw-i6/task1-draw-event.test.tsx`(i6-006). 셋 다 V5 목록 안이다.
  - 갈래 (2) 의 정확한 객체 비교(`toEqual({ grade, draw_index, input, visit })`)는 `render: expect.any(String)` 을 더했다. context 5절 「`render` 값까지 단언하지 않는다」 를 따랐다.
- 발견 목록(일곱 갈래로 고치지 않은 red):
  - TC-epic-20261119-001(`epic-20261119/tc-001-calm-source.test.ts`) (2) 「색 리터럴 0건」 이 `apps/web/components/omikuji/bucket-3d/palette.ts` 한 파일로 걸린다. 같은 정규식으로 `components/omikuji`·세 라우트를 찾으면 그 파일 하나뿐이다. 기준선 안이라 V2 는 선다. 다음 증분이나 CR 로 (7) 을 이 시험에도 넓힐지 정할 일이다(task Notes).
  - 기준선 안 나머지 red(009·010·011·i2-014·i2-015·i3-002·i3-007·svg-css-003·svg-css-010)는 연출 시각 값과 그것을 자식으로 도는 시험이라 일곱 갈래 밖이다. 고치지 않았다.
- 남은 위험: TC-epic-20261119-i2-014·015 가 svg-css-8-280ms PR #935 머지로 green 이 되어도 TC-011 은 통과한다. 그 둘이 다른 까닭으로 red 가 되는 것은 TC-011 이 가려내지 못한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1(커밋 하나) | V1 충족 · integration `corepack pnpm test test/acceptance/three-js-bucket/tc-011-prior-acceptance.test.ts` 통과<br>V2 충족 · integration 57건 중 실패 10건 모두 「앞 증분 기준선」 안(001·009·010·011·i2-014·i2-015·i3-002·i3-007·svg-css-003·svg-css-010). i2-001·i2-003·i2-006·i3-001·i3-006 통과. 수집 실패 0<br>V3 충족 · integration i3-010 8건·i5-008 2건·i6-007 2건 통과<br>V4 충족 · TC-011 밖에서 지운 `expect` 0, 바뀐 줄마다 갈래는 PR 본문 표<br>V5 판정 요약 참고(i4·svg-css-8-280ms 두 파일이 목록 밖)<br>V6 충족 · `gate_verify.sh` `GATE_VERIFY_RESULT=green` | 시험 파일만 바꿔 쓰지 않았다 | 새 TC-011 을 고치기 전 트리에서 돌려 `(가) KNOWN_RED 밖 실패 0` 단언으로 red 확인(i2-001·i2-003·i2-006). 고친 뒤 green | 테스트: `test/acceptance/three-js-bucket/tc-011-prior-acceptance.test.ts`(다시 씀), `test/acceptance/epic-20261119-i2/tc-001-calm-source.test.ts`, `test/acceptance/epic-20261119-i2/tc-003-draw-event.test.tsx`, `test/acceptance/epic-20261119-i2/tc-006-event-privacy.test.tsx`, `test/acceptance/epic-20261119-i3/tc-006-exhausted.test.tsx`, `test/acceptance/epic-20261119-i3/tc-007-effects-order.test.tsx`, `test/acceptance/epic-20261119/tc-012-draw-event.test.tsx`, `test/acceptance/epic-20261119/tc-016-event-privacy.test.tsx`, `test/acceptance/omikuji-draw-i3/task2-draw-panel.test.tsx`, `test/acceptance/omikuji-draw-i3/task3-events.test.tsx`, `test/acceptance/omikuji-draw-i4/task3-events.test.tsx`, `test/acceptance/omikuji-draw-i5/task1-events.test.tsx`, `test/acceptance/omikuji-draw-i5/task2-draw-event.test.tsx`, `test/acceptance/omikuji-draw-i6/task1-draw-event.test.tsx`, `test/acceptance/omikuji-draw-i6/task1-share-events.test.tsx`, `test/acceptance/svg-css-8-280ms/tc-007-sensor-privacy.test.tsx`(고침)<br>테스트 이름: TC-three-js-bucket-011 뽑기 계보 앞 증분 인수 시험 디렉터리를 한 번 돌리면 실패가 이 에픽 전부터 red 인 연출 시각 시험 둘 안에만 있고 로딩 실패가 0건이며 판정 지표가 기대는 뽑기·본편·결제 이벤트 시험이 통과한 쪽에 있다<br>케이스 판단: TC-011 은 테스트 계획 3절 본문 그대로. 앞 증분 시험은 이름·TC-ID 를 바꾸지 않았다<br>주석 문체: 거르는 줄 위 주석은 context 5절 문장 그대로 |

- 고치기 전 실행(`/tmp/three-js-bucket-TASK-3-before.json`·`-omikuji.json`): 기준선 밖 red 는 i2-001·i2-003·i2-006·012·016·i3-001·i3-006·omikuji-draw-i3-009·i3-010·i4-008·i5-006·i5-008·i6-006·i6-007·svg-css-8-280ms-007 이었다.
- 갈래 (2)·(5)·(6)·(7) 을 먼저 넣고 다시 돌려 (4) 가 정말 red 인 곳만 골랐다(`-pass2.json`). i2-003·012 의 `drawWatched` 와 i3-006 의 「GA4 모든 이벤트 기록」 셋이다.
- 고친 뒤 `omikuji-draw-i2`~`i6` 다섯 디렉터리도 실패 0 이다(`-pass2.json`).

## N. Notes

- draft PR #971(TASK-2 워커)의 diff 를 참고했다. 이 브랜치는 epic root(0ea72414)에서 새로 잘랐다. (4) 주석은 context 5절 문장으로 바꿨다.
- `rememberFreshDraw` 를 부르는 인수 시험은 머지본에도 없어 갈래 (3) 은 쓰지 않았다.
- QA 역할이라 `apps/` 아래 구현 코드는 읽지 않았다. 색 리터럴 위치는 시험과 같은 정규식으로 파일 이름만 찾았다.
