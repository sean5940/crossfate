# 인수 시험 기대값 변경 목록 (epic-20261116-i3)

기준(B) 대비 이 증분이 바꾼 인수 시험 기대값을 한 행씩 적는다. 행은 TASK-0d 가 더한다(ADR-0049 2.6).

| 시험 파일 | 시험 이름 | B 와 달라진 기대값 | 갈래(i3-001·i3-002·pre-red) | 증거(pre-red 만) |
|---|---|---|---|---|
| integration_test/acceptance/epic-20261116-i2/reaction-slot.test.ts | TC-epic-20261116-i2-001 | axis-only 픽스처의 after 반응 항목 기대값을 「before 와 마지막 특징 자리만 다르다」 에서 「before 와 키·글·순서가 같고 마지막 특징 자리가 before·after 양쪽 모두 세부형 문장 항목이다」 로 고쳤다. 새 기준 파일을 앞 증분 규칙이 끝난 B 에서 다시 뽑아 before 가 이미 그 값이다 | i3-002 | |
| integration_test/acceptance/epic-20261116-i2/changed-expectations.test.ts | TC-epic-20261116-i2-008 | 고치지 않았다. 바뀐 경로 집합이 앞 증분 목록 파일 경로 집합과 다르다 | pre-red | B 에서 이미 red 다. 기록 /tmp/i3-acceptance-b.json 과 impl/TASK-0a.md 확인 6 의 (a) 줄 |
| integration_test/acceptance/epic-20261116-i2/type-page-overlap.test.ts | TC-epic-20261116-i2-005 | 고치지 않았다. 유형 페이지 Key 함수가 B 에 없어 묶음별로 어긋난다 | pre-red | B 에서 이미 red 다. 기록 /tmp/i3-acceptance-b.json 과 impl/TASK-0a.md 확인 6 의 (b) 줄 |
| test/acceptance/epic-20261119/tc-001-calm-source.test.ts | TC-epic-20261119-001 | 고치지 않았다. 뽑기 화면 소스의 data-calm 표시와 calm 반경 토큰이 B 에 없다 | pre-red | B 에서 이미 red 다. 기록 /tmp/i3-acceptance-b.json 과 impl/TASK-0a.md 확인 6 의 (c) 줄 |
| test/acceptance/epic-20261119/tc-002-keys-render.test.tsx | TC-epic-20261119-002 | 고치지 않았다. 뽑기 화면 레지스트리 Key 가 B 에 없다 | pre-red | B 에서 이미 red 다. 기록 /tmp/i3-acceptance-b.json 과 impl/TASK-0a.md 확인 6 의 (d) 줄 |
| test/acceptance/epic-20261119/tc-014-share-events.test.tsx | TC-epic-20261119-014 | 고치지 않았다. 공유 이벤트 시험이 쓰는 화면이 B 에 없다 | pre-red | B 에서 이미 red 다. 기록 /tmp/i3-acceptance-b.json 과 impl/TASK-0a.md 확인 6 의 (e) 줄 |
| test/acceptance/epic-20261119/tc-015-saju-cta.test.tsx | TC-epic-20261119-015 | 고치지 않았다. 본편 길 링크가 B 에 없다 | pre-red | B 에서 이미 red 다. 기록 /tmp/i3-acceptance-b.json 과 impl/TASK-0a.md 확인 6 의 (f) 줄 |
| test/acceptance/epic-20261119/tc-016-event-privacy.test.tsx | TC-epic-20261119-016 | 고치지 않았다. 뽑기 화면 이벤트 시험이 쓰는 화면이 B 에 없다 | pre-red | B 에서 이미 red 다. 기록 /tmp/i3-acceptance-b.json 과 impl/TASK-0a.md 확인 6 의 (g) 줄 |
| test/acceptance/epic-20261119/tc-017-hyung-result.test.tsx | TC-epic-20261119-017 | 고치지 않았다. 흉 결과 화면이 B 에 없다 | pre-red | B 에서 이미 red 다. 기록 /tmp/i3-acceptance-b.json 과 impl/TASK-0a.md 확인 6 의 (h) 줄 |
