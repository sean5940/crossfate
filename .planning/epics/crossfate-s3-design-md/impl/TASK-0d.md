<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: crossfate-s3-design-md
task-id: TASK-0d
input-docs:
  - .planning/epics/crossfate-s3-design-md/brief.md
  - .planning/epics/crossfate-s3-design-md/tasks/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 새 화면 디자인 인수 시험과 앞 에픽 시험 고치기

## 판정 요약

- **만드는 것**
  - TC-crossfate-s3-design-md-001~016 인수 시험과 빌드 셋(운영, 배포 전, 글 늘림)을 띄우는 도우미
  - 새 배치로 기대값이 바뀌는 앞 에픽 시험의 단언 고치기
- **지금 판정할 것**
  - TC-001 의 경계 대비 검사에서 테두리와 채움이 없는 글자 버튼, 브라우저가 그리는 체크박스·라디오를 뺐다. 근거는 WCAG 1.4.11 이다.
  - 명세대로 영어 첫 화면에도 그룹 조각을 요구했다. 지금 제품의 `start=group` 은 한국어에서만 동작한다. 영어 조각을 둘로 둘지 영어 그룹 동작을 만들지 정해야 한다.
- **남은 위험**
  - 앞 에픽 시험 14건이 결제 화면과 뽑기 저장 행 자리에서 실패한다. 이 task 가 바꾼 단언의 자리가 아니다.
  - 그 14건을 base 체크아웃에서 직접 돌려 보지는 못했다(설치 명령이 권한에서 막힘). 제품 코드와 해당 단언이 base 와 같다는 diff 로 판단했다.
- **미결 사안**: 없음

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 새 인수 시험 | V1~V5 | 시험 파일만 더해 해당 없음 | 구현 전이라 14건이 단언 실패, 2건(008·011) 통과 | `test/acceptance/crossfate-s3-design-md/tokens.test.ts`, `test/acceptance/crossfate-s3-design-md/home.test.ts`, `test/acceptance/crossfate-s3-design-md/indexed-pages.test.ts`, `test/acceptance/crossfate-s3-design-md/omikuji-scene.test.ts`, `test/acceptance/crossfate-s3-design-md/omikuji-result.test.ts`, `test/acceptance/crossfate-s3-design-md/all-screens.test.ts`. 이름은 TC-ID 로 시작한다. 케이스는 test-plan 의 관측 항목을 그대로 따른다. 주석은 관찰 이유만 적었다 |
| 2 앞 에픽 시험 고치기 | V6·V8 | 시험 파일만 고쳐 해당 없음 | 새 배치가 없어 지금 코드에서 통과하는지만 봤다 | 아래 표의 파일 전부. 바뀐 뜻에 맞춰 이름을 고쳤다. 케이스는 대신 보는 TC 가 있는 단언만 뺐다. 주석에 옮긴 자리를 적었다 |
| 3 검토 지적 F1 재작업 | V6 | 시험 파일만 고쳐 해당 없음 | 상태 일곱 개가 두 판에서 모두 열리고 옛 값(반경 8, 높이 52·44)이 단언 실패로 잡혔다. 응답 대기에는 명세가 남기라는 「흔들기 시작」 이 아직 없어 그것도 단언 실패다 | `test/acceptance/crossfate-s3-design-md/all-screens.test.ts` 의 009, `support/draw-states.ts`, `support/screens.ts`. `test/acceptance/epic-20261119-i3/tc-008-calm-controls.test.tsx` 에는 알약 0개 단언을 되살렸다. 채운 버튼인지는 화면 명세의 상태별 원문을 따랐다. 케이스 이름과 개수는 그대로다 |

### 앞 에픽 단언과 대신 보는 TC

대신 보는 TC 의 앞머리 `TC-crossfate-s3-design-md-` 는 줄였다.

| 파일 | 옛 단언 | 대신 보는 TC |
|---|---|---|
| `integration_test/acceptance/epic-20261102/home-cards.test.ts` | 카드 문구·class·영어 그룹 0개·영어 주소 정확값 | 003·004. 영어 그룹은 기대가 뒤집혔다. 새 명세는 영어에도 그룹 조각이 있어야 한다고 정했다 |
| `integration_test/acceptance/epic-20261102/reading-count.test.ts` | 첫 화면 결과 수 줄의 유무와 글 | 없음. 테스트 계획 5절이 누적 수 단언을 지우라고 정했다. 수 계산은 이 파일이 계속 본다. 그 자리의 조각과 링크는 003·004 |
| `integration_test/acceptance/epic-20261102/reading-count-perf.test.ts` | 첫 화면 결과 수 줄의 유무 | 위와 같다. 렌더 시간은 이 파일이 계속 본다 |
| `integration_test/acceptance/epic-20261102/env.test.ts`, `support/copy.ts`, `support/tc-helpers.ts` | 위 단언이 쓰던 문구 표와 도우미, 문구 개수 | 카드 문구는 003 |
| `test/acceptance/epic-20261102/home-dashboard.test.tsx` | `home_view` 의 `layout` 값 `dashboard` | 004 |
| `test/acceptance/epic-20261102/consent-banner.test.tsx` | 같음 | 004 |
| `integration_test/acceptance/ko-omikuji-2026-11/tc-005-consent-granted.test.tsx` | 같음 | 004 |
| `integration_test/acceptance/ko-omikuji-2026-11/tc-001-entry.test.tsx` | 뽑기 입구 글 정확값 | 004 |
| `integration_test/acceptance/ko-omikuji-2026-11/tc-002-baseline.test.tsx` | 카드 글, 결과 수 줄 유무, 링크 수, 입구 모양 | 003·004·009. 결과 수 줄은 테스트 계획 5절이 지우라고 정했다 |
| `integration_test/acceptance/ko-omikuji-2026-11/tc-003-overflow.test.tsx` | 넘침 방지 클래스 낱말, 누르는 자리 높이 낱말, 뽑기 입구 글 | 003·004·009·015 |
| `integration_test/acceptance/ko-omikuji-2026-11/tc-004-english.test.tsx` | 영어 첫 화면 구조 전체 비교 | 003·004 |
| `integration_test/acceptance/newyear-screens/public.test.ts` | 새해 입구 표지와 글 | 004 |
| `test/acceptance/epic-20261119/tc-001-calm-source.test.ts` | calm 부품과 상수, 8px 모서리 토큰 | 009·010 |
| `test/acceptance/epic-20261119-i2/tc-001-calm-source.test.ts` | calm 부품과 상수, 한 줄 고정 자리 | 010·015 |
| `test/acceptance/epic-20261119-i2/tc-002-keys-render.test.tsx` | calm 상수, 저장 틀, 말줄임, 넘침 방지 클래스 | 005·010·015 |
| `test/acceptance/epic-20261119-i3/tc-008-calm-controls.test.tsx` | 컨트롤의 calm 종류, 높이 낱말, 반경 8 | 009·010. 009 는 응답 대기, 실패, 소진, 오늘 결과, 지난 날짜, 결과 열기 실패, 없는 공유 상태도 열어 높이와 모서리를 잰다. 컨트롤 유무와 글, 알약 0개는 이 파일이 계속 본다 |
| `test/acceptance/epic-20261122/slot-and-tokens.test.ts` | 전역 CSS 색 변수 | 002 |
| `integration_test/acceptance/epic-20261104/task3-pastel.test.ts` | 전역 CSS 색 변수 | 002 |
| `test/acceptance/epic-20261220/render.test.ts` | 상자 모형 파일 이름, `svg_only` 값 | 012 |
| `test/acceptance/epic-20261220/result.test.ts` | 결과 그림의 차례와 파일 이름 | 007·016 |
| `test/acceptance/epic-20261220-i2/draw-page.test.ts` | 상자 대체 글 정확값 | 012 |
| `test/acceptance/epic-20261220-i2/result.test.ts` | 첫 화면 뽑기 입구 글 정확값 | 004 |

## N. Notes

- `startIsolatedWeb` 를 따로 뒀다. 공유 `.next` 를 다른 환경값으로 다시 지으면 함께 도는 시험이 깨진다.
- 브라우저 시험을 돌리면 Next 가 `apps/web/tsconfig.json` 을 다시 쓴다. 커밋에 넣지 않았다.
