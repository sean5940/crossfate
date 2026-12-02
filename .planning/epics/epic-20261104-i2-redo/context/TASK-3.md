# TASK-3 사본: 테스트 계획 TC-010·5절 TC-044 줄·N절 14, ADR-0060 2.2 의 3.3·N절 남은 일

S4a 가 워커용으로 옮긴 사본이다. 워커는 Product 저장소를 읽지 못한다. 인용은 원문 그대로다. 2026-12-02 세 번째 재계획에서 테스트 계획 `18b1240e` 기준으로 다시 썼다. 두 번째 판(테스트 계획 `f051b225`)의 카카오 갈래·TC-027·TC-045·결과 골든 고침은 PR #983 으로 epic root 에 머지됐다. 이 사본은 세 번째 판 범위(TC-044 와 `REQUIRED_TCS`)만 싣는다.

## 1. 원본

| 원본(Product) | git_blob |
|---|---|
| epics/epic-20261104-i2-redo/test-plan.md | 18b1240eaae69f7ad11bad7e0e6a7a6a3fc37238 |
| decisions/adr/0060-share-kakao-and-invite-dedupe.md | c9c8f3e8901fdc0df16bf63f6e834d6ae633cd92 |
| epics/epic-20261104-i2-redo/questions.md | 29e9bb24b3ca6deb2f5f038d0f5b2decd98e9053 |
| epics/epic-20261104-i2-redo/elicitation-log.md | f5abb6659853e3b927bce23d131eaefd9ed24093 |

ADR-0060 2.3 의 초대 골든 문장은 이 판에서 테스트 계획 5절과 같게 고쳐졌다(테스트 계획 N절 13 해결). 두 문서가 어긋나면 테스트 계획 5절을 따른다.

## 2. TC-010 원문

> ### TC-epic-20261104-i2-redo-010 공유 상자 카카오 버튼·초대 제출·초대 화면 HTML 골든을 단언하는 앞 에픽 인수 시험이 모두 통과한다
> verifies: AC-epic-20261104-i2-redo-007; oracle: integration
>
> - 전제: 앞 에픽 인수 시험 경로 목록 `PRIOR_PATHS` 는 epic-20261104·epic-20261115-2·seo-geo-aeo 의 인수 시험 디렉터리(`test/acceptance/<에픽>/`·`integration_test/acceptance/<에픽>/` 꼴, 끝 `/` 포함)다. 끝 `/` 는 `epic-20261104` 거르기가 이 에픽 디렉터리(`epic-20261104-i2-redo`)를 함께 고르지 않게 한다. 반드시 통과할 TC ID 목록 `REQUIRED_TCS`:
>   - 공유 상자 카카오 버튼: TC-epic-20261104-029, TC-epic-20261104-042, TC-epic-20261115-2-002, TC-epic-20261115-2-003
>   - 초대 제출: TC-epic-20261104-026, TC-epic-20261104-027, TC-epic-20261104-041, TC-epic-20261104-044, TC-epic-20261104-045
>   - 초대 화면 HTML 골든: TC-seo-geo-aeo-010(개인 화면 HTML 골든 묶음이라 초대·궁합·결과 골든을 함께 본다. 5절)
> - 동작: 테스트 파일 안 도움 함수가 CIC-0002 와 같은 작업 디렉터리에서 `corepack pnpm test <PRIOR_PATHS…> --reporter=json --outputFile.json=<임시 파일>` 을 `child_process.spawnSync` 로 돌린다. 자식 환경에서 `GA4_MEASUREMENT_ID`·`ENABLED_LOCALES`·`KAKAO_JS_KEY`·`SEO_GEO_AEO_INDEXING` 을 지운다. 파일 안 시간 제한은 10분이다. 리포트의 `testResults[].assertionResults[]` 를 시험 이름 앞머리 `^TC-[a-z0-9-]+-[0-9]{3}` 로 묶는다.
> - 관측 결과: 거짓 통과를 막는 먼저 단언(epic-20261104 테스트 계획 1절 「시험 자식 실행」 과 같다): 임시 파일이 JSON 으로 읽히고 `numTotalTests` 가 1 이상이며 `numFailedTests`·`numPassedTests`·`numPendingTests`·`numTodoTests` 가 `status` 를 센 값과 같고 자식 종료 코드 0 과 `numFailedTests` 0 이 같은 참·거짓이다. 리포트의 테스트 파일 경로 어디에도 `epic-20261104-i2-redo` 가 없다. 그다음 `REQUIRED_TCS` 의 ID 마다 그 앞머리를 가진 시험이 1개 이상 있고 모두 `passed` 다(`pending`·`skipped`·`todo`·`failed` 는 실패로 센다). `REQUIRED_TCS` 밖에서 실패한 시험은 판정을 가르지 않고 파일 경로와 시험 이름을 시험 출력에 적는다. AC-epic-20261104-i2-redo-007 이 통과를 요구하는 것은 두 일(공유 상자 카카오 버튼·초대 제출)과 초대 화면 HTML 골든을 단언하는 시험뿐이고, 이 에픽과 무관하게 이미 red 인 앞 에픽 시험(예: 앞 에픽 인수 묶음 전체를 다시 도는 TC-epic-20261104-034)을 이 TC 가 막지 않게 하기 위해서다.

## 3. 테스트 계획 5절 TC-044 줄과 N절 14 (원문)

> - epic-20261104 TC-044(새 이벤트 다섯의 매개변수와 입력 값 없음): 기대값(새 다섯 이벤트가 각 1건 이상, 허용 키 넷, 노출 문자열 0번, `denied` 판 0건, 견본 둘)을 그대로 둔다. TC-041 흐름을 다시 돌 때 받은 사람 초대 제출이 픽스처의 잠긴 궁합을 만든 입력과 같아 ADR-0060 2.2 의 3.3 대로 기존 궁합으로 가고 `invite_submit` 이 나지 않는다(TASK-3 PR #983 이 알린 세 건). 그래서 그 다시 도는 흐름의 받은 사람 제출 입력만 P1 에서 생년월일을 `1990-05-18` 로 바꾼 P1′ 로 바꾸고, 노출 검사 문자열에 `1990-05-18`·`19900518` 을 더한다. 바꾼 뒤에도 세 건의 red 원인이 같은 입력 거르기가 아니면 고치지 않고 사람에게 묻는다(ADR-0060 N절 남은 일).
> - 위 세 고침의 PR 은 골든·단언 diff 덩어리마다 그 차이가 ADR-0060 2.2 의 6(저장 실패 알림)이나 3.3(같은 입력은 기존 궁합) 출처뿐인지 본문에 적는다. 그 밖의 골든 차이는 고치지 않고 사람에게 묻는다. 아래 seo-geo-aeo TC-010 줄의 결과 골든 다시 뽑기만 예외다.

> 14. 2026-12-02 S3 다시 연 QA 반복 1(세 번째 열림). findings 없음. 새 `[S3]` 질문은 없다. ADR-0060 N절 「남은 일」 과 discoveries.md(TASK-3 PR #983)가 넘긴 TC-epic-20261104-044 세 건을 정했다. 5절에 TC-045 와 같은 꼴의 고침(다시 도는 흐름의 받은 사람 제출 입력만 P1′ 로, 노출 검사 문자열 둘 추가, 기대값 그대로)을 적고 TC-010 `REQUIRED_TCS` 의 초대 제출 묶음에 더했다. 그 TC 는 `invite_submit` 을 단언하는 초대 제출 시험이라 AC-epic-20261104-i2-redo-007 문장 범위에 들고, 이 에픽 변경 전에는 통과했으므로 이 에픽이 red 로 남기면 안 된다. 그래서 고칠 때까지 TC-010 은 red 다. 답은 PRD 문장이나 새 AC 를 요구하지 않는다. 같은 PR 의 `onTaskUpdate` 시간 초과 기록(시험은 passed)은 TC-010 판정을 가르지 않아 이 계획을 바꾸지 않았다.

1절 출생 입력 픽스처 원문(P1 의 정의):

> - 출생 입력 픽스처: epic-20261104 테스트 계획 1절의 P1·P2·P3 를 그대로 쓴다(P1 `1990-05-17` `08:30` 서울 `별빛테스트`, P2 `1985-11-03` 시각 없음 서울, P3 `2001-02-03` `23:40` 부산 `QA두번째`). P2′ 는 P2 에서 생년월일만 `1985-11-04` 로 바꾼 값이다.

## 4. ADR-0060 원문 (해당 절)

2.2 의 2·3(입력 지문과 같은 입력 처리):

> 2. 입력 지문 `input_key`: 검증을 통과한 정규화 폼 값 전부(생년월일과 지금 폼이 받는 나머지 칸)를 키 이름순 JSON 으로 만든 뒤 `"v1:" + sha256 hex`. 원문 값은 이 표에 남기지 않는다. 같은 생년월일이라도 다른 칸이 다르면 다른 입력이다. 시간 창을 두지 않는다(PRD N절 가정).
> 3. 처리 순서(서버 action, 검증 뒤):
>    (…)
>    3. 선점 INSERT 가 기본 키 충돌로 실패하면 그 행의 `match_id` 를 읽는다. 그 궁합이 아직 있으면 새로 만들지 않고 `{ok: true, matchPath, created: false}` 를 돌려준다(AC-epic-20261104-i2-redo-004). 그 궁합이 지워졌으면(「이 궁합 지우기」) 낡은 선점 행을 지우고 1부터 한 번 더 한다.

N절 남은 일:

> - 남은 일(QA·사람 몫, 이 ADR 이 정하지 않는다): TASK-3 PR #983 이 알린 TC-epic-20261104-044 세 건(같은 입력 막기 뒤 red, 반드시 통과할 목록 밖)은 TC-045 처럼 두 번째 입력을 바꿀지 테스트 계획이 정한다. 2.2 의 3.3 이 의도한 결과라 이 ADR 의 결정은 그대로다.

## 5. 고칠 파일과 줄 (S4a 가 epic root `034c13e3` 에서 본 것)

| 고칠 것 | 파일 | 줄 |
|---|---|---|
| TC-044 받은 사람 제출 입력 | `test/acceptance/epic-20261104/task6-events.test.tsx` | `runNewEventFlows`(329줄) 안 357줄 `fillForm(form, P2_INVITE_VALUES);`. 이 함수를 TC-044 시험 셋(394·415·429줄)이 부른다. TC-045(449줄~)는 이 함수를 쓰지 않고 488줄에서 이미 `P2_PRIME_INVITE_VALUES` 를 쓴다 |
| P1′ 상수 자리 | 같은 파일 | 80·81줄 P2′ 상수 옆. 이 파일에 P1 초대 폼 상수는 없다. P1 값 꼴은 `test/acceptance/epic-20261104/__golden__/extract-forms.extract.tsx` 99줄 `{ date: "1990-05-17", time: "08:30", gender: "male", nickname: "별빛테스트" }` 다. 초대 폼 P2 꼴은 같은 파일 101줄 `{ date: "1985-11-03", unknownTime: "on", gender: "female" }` 다 |
| 노출 검사 목록 | 같은 파일 | 425줄 `const forbidden = [...]` 에 `"1990-05-18"`·`"19900518"` 을 더한다 |
| 머리 주석 | 같은 파일 | 325줄 「받은 사람 초대 화면에서 P2 값 제출」 |
| TC-010 `REQUIRED_TCS` | `integration_test/acceptance/epic-20261104-i2-redo/tc-010-prior-acceptance.test.ts` | 18~31줄 배열의 초대 제출 묶음(25~28줄)에 `"TC-epic-20261104-044"` 를 041 과 045 사이에 더한다. 7줄 머리 주석 「아홉」 |
| 두 번째 판 기록 | `.planning/epics/epic-20261104-i2-redo/impl/TASK-3.md` 「판정 요약」 | TC-044 red 원인(고정물 `createLockedMatch` 가 같은 초대에 이미 낸 P2 를 다시 냄)과 밖 실패 TC-epic-20261104-034, `onTaskUpdate` 시간 초과 기록 |
