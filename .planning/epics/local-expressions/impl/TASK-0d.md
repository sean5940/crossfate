<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: local-expressions
task-id: TASK-0d
input-docs:
  - .planning/epics/local-expressions/brief.md
  - .planning/epics/local-expressions/tasks/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 언어 판정·언어 신호·표현 자료 인수 시험

## 판정 요약

- 만드는 것: 테스트 계획의 TC 열넷을 시험 파일 열하나로 옮긴다. 기준 응답은 `fixtures/baseline.json` 에 둔다. 앞 에픽의 TC-global-launch-035 를 새 기대로 고친다.
- 지금 판정할 것: 아래 표의 TC-006 기준과, TC-004 에서 en 링크를 볼 화면을 좁힌 결정이다.
- TC-004 가 테스트 계획과 다른 점: 계획은 200 화면마다 ko·en·x-default 링크를 요구한다. `/ko/omikuji`·`/ko/type` 은 영어판이 없어 이 에픽 전에도 en 링크가 없다. 두 화면에서는 ko·x-default 만 본다.
- TC-004 의 서버는 색인 표지(`SEO_GEO_AEO_INDEXING`)를 켠다. 꺼진 서버는 대체 언어 링크를 싣지 않는다. 표지를 켜면 `/ko/guides`·`/en/guides` 가 200 이라 계획의 주소를 그대로 쓴다.
- 바꾼 주소: TC-003 은 `/en/birth`·`/ko/birth`, TC-004 는 `impl/TASK-0a.md` 「기준 주소」 표의 대체 주소를 쓴다. 단 TC-004 의 guides 둘은 바꾸지 않았다. TC-004 는 `/ko` 쪽 일곱, `/en` 쪽 다섯이다.
- 남은 위험: `locale-route-*` 네 파일은 구현 뒤 `next dev` 를 차례로 띄운다. 잠금 때문에 네 파일의 시간이 더해진다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-local-expressions-006 의 카이제곱 기준. 세 언어 3,000건으로 재면 34.3225 라 상한 33.72 를 넘는다. 옳은 구현도 실패한다 | AC-local-expressions-006 문장(INDEX N절 상류 확인 1) | AC 를 「ko 결과 1,000건」 으로 고치는 변경 요청. 같은 추첨을 세 번 세어 통계량이 세 배가 된 것이라 1,000건이면 약 11.44 다. 시험은 답이 올 때까지 계획 문장 그대로 둔다 |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2: 새 시험 46건이 스텁 위에서 실패하고 `env:` 3건만 통과. V3: TC 번호 열넷. V4: 두 검색 모두 0건. V5: 035 말고 여섯 건이 더 실패하며 cut base 에서도 여섯 건이 실패(아래 Notes). V6: 세 요청의 값이 `impl/TASK-0a.md` 확인 표 2·2a·2b 와 같음. V1·V7: 커밋 뒤 게이트와 diff 로 확인 | 시험 파일만 더해 제품 코드의 호출 관계 변화 없음 | 구현이 아직 스텁이라 되돌릴 구현이 없다. 스텁 위의 실패가 red 확인이다 | 테스트와 잡는 결함: `test/acceptance/local-expressions/locale-route-auto.test.ts` 브라우저 언어 판정이 틀림<br>`test/acceptance/local-expressions/locale-route-pref.test.ts` 고른 언어 쿠키를 무시함<br>`test/acceptance/local-expressions/locale-route-path.test.ts` 언어 경로가 다른 언어로 이동하거나 대체 링크가 빠짐<br>`test/acceptance/local-expressions/locale-route-prefetch.test.ts` 미리 받기가 고른 언어를 바꿈<br>`test/acceptance/local-expressions/locale-beacon-signals.test.tsx` 신호가 이벤트로 안 나가거나 두 번 나감<br>`test/acceptance/local-expressions/locale-beacon-client-nav.test.tsx` 화면 안 이동에서 쿠키·이벤트가 빠짐<br>`test/acceptance/local-expressions/locale-beacon-consent.test.tsx` 동의 전에 이벤트가 나감<br>`test/acceptance/local-expressions/expressions-omikuji.test.ts` 오미쿠지 표현 자료가 빠지거나 틀림<br>`test/acceptance/local-expressions/expressions-draw.test.ts` 언어에 따라 뽑기 결과가 달라지거나 확률표를 벗어남<br>`test/acceptance/local-expressions/expressions-features.test.ts` 한국 기능 소개가 빠지거나 남의 풍습으로 적힘<br>`test/acceptance/local-expressions/expressions-sources.test.ts` 표현의 출처가 빠짐<br>`integration_test/acceptance/global-launch/entry-routing.test.ts` 앞 에픽의 진입 판정이 새 규칙과 어긋남<br>테스트 이름: TC-local-expressions-001~014, TC-global-launch-035<br>케이스 판단: 「0건」 단언만 있는 시험은 스텁에서도 통과하므로 같은 시험 안에 1건이 나와야 하는 대조를 함께 뒀다. 이벤트가 나가는 길은 `env:` 시험 셋이 따로 본다<br>주석 문체: 이유와 제약만 적었다 |

## N. Notes

### 가정

- 진입 응답 도우미에는 주소를 경로로 넘긴다. 테스트 계획은 `https://crossfate.app/` 를 적었지만 도우미가 앞에 `https://example.test` 를 붙인다.
- 기준 빌드에서 404 인 주소는 `impl/TASK-0a.md` 「기준 주소 열넷」 의 대체 주소를 쓴다. 예외는 판정 요약에 적은 TC-004 의 guides 둘이다. TC-012 는 화면을 열지 않아 계획의 주소를 그대로 쓴다.
- 비콘 시험은 화면을 열 때마다 모듈을 새로 불러온다. 비콘이 앞 경로를 모듈 상태에 두어도 앞 시험의 값이 넘어오지 않게 하려는 것이다.
- TC-012 는 비콘을 다시 그리는 이동과 다시 마운트하는 이동을 둘 다 본다. 언어가 바뀌면 루트 레이아웃이 갈리기 때문이다(`impl/TASK-0a.md` 확인 표 8번).
- TC-013 은 `_rsc` 값을 붙인 주소로 돌려보내는 307 을 한 번 따라간다. `next dev` 에서 미리 받기와 화면 안 이동 요청이 307 뒤 200 임을 쟀다.
- 시험이 `next dev` 를 띄우면 `apps/web/tsconfig.json` 이 저절로 바뀐다. 이 변경은 커밋하지 않는다.
- 기준 파일의 값은 TASK-0a 가 `next dev` 에서 잰 값이다. Worker 에서 잰 값은 아니다.

### cut base 부터 실패하는 앞 에픽 시험

cut base `06cbc2c9` 를 받은 별도 worktree 에서 `integration_test/acceptance/global-launch` 를 돌리면 84건 가운데 6건이 실패한다. 이 가지에서는 여기에 035 가 더해져 7건이다.

| 파일 | 시험 | 건수 |
|---|---|---|
| `eximbay-settle.test.ts` | TC-global-launch-014, TC-global-launch-015 | 2 |
| `report-slot-en.test.ts` | TC-global-launch-016 | 2 |
| `unconfirmed-report.test.ts` | TC-global-launch-045 | 2 |
