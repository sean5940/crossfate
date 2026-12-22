<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: epic-20261220-i2
task-id: TASK-0d
input-docs:
  - .planning/epics/epic-20261220-i2/brief.md
  - .planning/epics/epic-20261220-i2/tasks/TASK-0d.md
  - .planning/epics/epic-20261220-i2/context/TASK-0d.md
related:
  - .planning/epics/epic-20261220-i2/impl/TASK-0a.md
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 한국식 쪽지 2판 증분의 인수 시험 스물하나

## 판정 요약

- 만드는 것: TC-001~021 을 `test/acceptance/epic-20261220-i2/` 에 쓴다. 시험 7개 파일, 지원 3개 파일, 골든 1개다. 제품 파일은 고치지 않는다.
- base 결과: 013·014·015·021 은 green 이다. 나머지 열일곱은 모두 AssertionError 로 red 다.
- 기본 갈래 1(브라우저 시험의 D1): `next start` 에는 D1 바인딩이 없다. 서버가 쓰는 파일 `omikuji-draws.json` 에 기록을 넣고 읽는다. 앞 에픽과 같은 방식이다.
- 기본 갈래 2(TC-008·016 의 D1): 저장소의 시험용 D1 `lib/__tests__/sqliteD1` 을 쓴다. Node 내장 SQLite 에 이관 파일을 적용한 것이다. miniflare 로는 보지 않는다.
- 기본 갈래 3(TC-016 거절): 0014 가 줄인 꼴 CHECK 가 아니다. 그래서 잘못된 행 셋을 표에 바로 넣어 거절을 본다.
- 기본 갈래 4(TC-020 색인): 시험 빌드는 색인 스위치가 꺼져 사이트맵이 비고 `/llms.txt` 가 404 다. 빌드 응답에는 초안 이름이 없는지만 본다. 색인을 켠 본문은 두 라우트를 직접 불러 본다.
- TASK-2 가 따를 초안 구조: 「제4조」·「제8조」·「제9조」·「환불 정책」 을 문서 제목이 아닌 절 제목에 적는다. 「개정안」 은 그 절이나 위쪽 제목에 적는다. 「공지 문안」 절과 「개정 전」·「개정 후」 비교 표도 둔다. TASK-2 명세에는 이 제목 규칙이 없다.
- 남은 위험: TC-019 골든은 손으로 바꾼 파일이라 파일 비교까지 통과한 적이 없다. 지금은 앞의 「결제」 단언에서 red 다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 앞 에픽까지 포함한 인수 시험 전체 실행 | PR 의 CI(`CIC-0002 acceptance`) | 무인 권한이 `corepack pnpm test test/acceptance …` 를 막았다. 이 증분의 스물하나는 `aic-tc-preview` 로 돌렸다. 앞 에픽 시험은 돌리지 않았다 |

## 6. 자가검증 기록

base sha 는 `4b0fef5b` 다.

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · TC ID 스물하나가 모두 시험 이름 앞머리에 있다<br>V2 일부 · `aic-tc-preview` 가 `TC_PREVIEW=green`. 열일곱 `assertion_red`, 넷 `green`, 로딩 오류 0건. 명세의 CIC-0002 명령은 무인 권한에 막혀 못 돌렸다<br>V3 충족 · `aic-gate-verify run` 이 `GATE_VERIFY_RESULT=green`<br>V4 충족 · `support/` 에서 구현 상수 이름 0줄<br>V5 충족 · `beforeAll` 은 빌드와 브라우저만 띄운다. `isFreeOpen()` 은 TC-018·019, 2판 칸 수는 TC-012 본문에서만 본다<br>V6 충족 · 시험 디렉토리와 이 문서 밖 경로 0개 | 미사용. 새 시험 파일만 더해 영향 받는 호출자가 없다 | 구현이 없어 red 가 기본이다. 020 은 임시 초안을 두었을 때 green, 치웠을 때 red 였다. 임시 초안은 커밋에 없다 | 테스트: `copy.test.ts`(003·004·007·012·013), `slip-store.test.ts`(008·016), `result.test.ts`(002·005·009·010·011·014·015·017), `draw-page.test.ts`(001·006), `match-share.test.ts`(018), `match-share-golden.test.tsx`(019), `legal.test.ts`(020·021)<br>테스트 이름: TC ID 뒤에 한국어 서술형<br>케이스 판단: 기대값은 `support/expected.ts` 의 글자 표로 두고 구현 상수를 가져오지 않는다<br>주석 문체: 한국어 평서문 |

## N. Notes

- `aic-tc-preview` 첫 실행은 020 을 못 찾았다. 시험 이름에서 TC ID 뒤 띄어쓰기가 빠져 있었다. 넣은 뒤 green 이다.
- 화면 Key 는 계획 표기와 지금 화면 표기를 함께 받는다(`support/page.ts` 의 `I2_KEYS`, 앞 에픽 `kit.ts` 의 `KEYS`).
- TC-013 지문은 이 task 의 base 에서 떴다. 그림 대체 글은 바뀔 수 있어 지문에서 뺐다.
- TC-006 의 `draw_index` 는 막대 번호와 우연히 같을 수 있다. 값을 따로 견주고 새는 값 찾기에서 뺐다.
- 골든은 `vitest -u` 로 다시 뽑지 않는다. 다르면 렌더와 골든 가운데 어느 쪽이 틀렸는지 먼저 본다.
