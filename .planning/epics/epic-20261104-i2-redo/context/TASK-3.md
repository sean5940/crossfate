# TASK-3 사본: 테스트 계획 TC-010·5절, ADR-0060 2.3, Q-epic-20261104-i2-redo-01·02

S4a 가 워커용으로 옮긴 사본이다. 워커는 Product 저장소를 읽지 못한다. 인용은 원문 그대로다. 이 사본은 dropped 된 TASK-2 의 사본(`context/TASK-2.md`)을 대신한다. 2026-12-02 두 번째 재계획에서 테스트 계획 `f051b225` 기준으로 다시 썼다. 이 사본의 첫 판(테스트 계획 `c9644f38` 기준)의 5절 seo-geo-aeo 줄과 6절 골든 줄은 낡아서 이 판으로 바꿨다.

## 1. 원본

| 원본(Product) | git_blob |
|---|---|
| epics/epic-20261104-i2-redo/test-plan.md | f051b22506ddffb40f0b75fb4a2455742c2a1cbe |
| decisions/adr/0060-share-kakao-and-invite-dedupe.md | 7e0d5303a11459117c7b220ad5a7734748c24cbe |
| epics/epic-20261104-i2-redo/questions.md | 29e9bb24b3ca6deb2f5f038d0f5b2decd98e9053 |
| epics/epic-20261104-i2-redo/elicitation-log.md | f5abb6659853e3b927bce23d131eaefd9ed24093 |

ADR-0060 2.3 의 초대 골든 문장은 낡았다(테스트 계획 N절 13). 두 문서가 어긋나면 테스트 계획 5절을 따른다. 5절이 Q-epic-20261104-i2-redo-02 답을 반영한 나중 판이다.

## 2. TC-010 원문

> ### TC-epic-20261104-i2-redo-010 공유 상자 카카오 버튼·초대 제출·초대 화면 HTML 골든을 단언하는 앞 에픽 인수 시험이 모두 통과한다
> verifies: AC-epic-20261104-i2-redo-007; oracle: integration
>
> - 전제: 앞 에픽 인수 시험 경로 목록 `PRIOR_PATHS` 는 epic-20261104·epic-20261115-2·seo-geo-aeo 의 인수 시험 디렉터리(`test/acceptance/<에픽>/`·`integration_test/acceptance/<에픽>/` 꼴, 끝 `/` 포함)다. 끝 `/` 는 `epic-20261104` 거르기가 이 에픽 디렉터리(`epic-20261104-i2-redo`)를 함께 고르지 않게 한다. 반드시 통과할 TC ID 목록 `REQUIRED_TCS`:
>   - 공유 상자 카카오 버튼: TC-epic-20261104-029, TC-epic-20261104-042, TC-epic-20261115-2-002, TC-epic-20261115-2-003
>   - 초대 제출: TC-epic-20261104-026, TC-epic-20261104-027, TC-epic-20261104-041, TC-epic-20261104-045
>   - 초대 화면 HTML 골든: TC-seo-geo-aeo-010(개인 화면 HTML 골든 묶음이라 초대·궁합·결과 골든을 함께 본다. 5절)
> - 동작: 테스트 파일 안 도움 함수가 CIC-0002 와 같은 작업 디렉터리에서 `corepack pnpm test <PRIOR_PATHS…> --reporter=json --outputFile.json=<임시 파일>` 을 `child_process.spawnSync` 로 돌린다. 자식 환경에서 `GA4_MEASUREMENT_ID`·`ENABLED_LOCALES`·`KAKAO_JS_KEY`·`SEO_GEO_AEO_INDEXING` 을 지운다. 파일 안 시간 제한은 10분이다. 리포트의 `testResults[].assertionResults[]` 를 시험 이름 앞머리 `^TC-[a-z0-9-]+-[0-9]{3}` 로 묶는다.
> - 관측 결과: 거짓 통과를 막는 먼저 단언(epic-20261104 테스트 계획 1절 「시험 자식 실행」 과 같다): 임시 파일이 JSON 으로 읽히고 `numTotalTests` 가 1 이상이며 `numFailedTests`·`numPassedTests`·`numPendingTests`·`numTodoTests` 가 `status` 를 센 값과 같고 자식 종료 코드 0 과 `numFailedTests` 0 이 같은 참·거짓이다. 리포트의 테스트 파일 경로 어디에도 `epic-20261104-i2-redo` 가 없다. 그다음 `REQUIRED_TCS` 의 ID 마다 그 앞머리를 가진 시험이 1개 이상 있고 모두 `passed` 다(`pending`·`skipped`·`todo`·`failed` 는 실패로 센다). `REQUIRED_TCS` 밖에서 실패한 시험은 판정을 가르지 않고 파일 경로와 시험 이름을 시험 출력에 적는다. AC-epic-20261104-i2-redo-007 이 통과를 요구하는 것은 두 일(공유 상자 카카오 버튼·초대 제출)과 초대 화면 HTML 골든을 단언하는 시험뿐이고, 이 에픽과 무관하게 이미 red 인 앞 에픽 시험(예: 앞 에픽 인수 묶음 전체를 다시 도는 TC-epic-20261104-034)을 이 TC 가 막지 않게 하기 위해서다.

테스트 계획 N절 11·12·13 원문:

> 11. 같은 반복에서 Product 작업 디렉터리의 discoveries.md(TASK-0d PR #969)를 읽고 세 곳을 맞췄다. TC-005 동시 판은 `created` 합 대신 행 수 1 과 두 주소가 같은지로 판정한다. TC-009 의 저장소 오류 `state` 는 운영 제출 처리기에서 받는다. TC-010 은 `REQUIRED_TCS` 만 판정하고 그 밖의 앞 에픽 실패(cut base 에서 이미 red 인 TC-epic-20261104-034 등)는 출력에만 적는다. AC-epic-20261104-i2-redo-007 문장이 「두 일을 단언하는」 시험으로 범위를 정했기 때문이다. 단 TC-seo-geo-aeo-010 은 `REQUIRED_TCS` 에 있어 골든을 다시 만들기 전까지 TC-010 은 red 다.
>
> 12. 2026-12-02 S3 다시 연 QA 반복 1(두 번째 열림). findings 없음. Q-epic-20261104-i2-redo-02(`[S3:qa]`)가 사람 답 없이 300초가 지나 추천안을 고르는 선조치로 답해졌다(elicitation-log 2026-12-02T03:19). 그 답대로 5절 seo-geo-aeo TC-010 줄과 TC-010 의 `REQUIRED_TCS` 설명을 사실대로 고쳤다: red 원인은 PR #473 뒤 초대 골든이 아니라 PR #913 뒤 다시 뽑지 않은 결과 골든 `private-result.ko.html` 이고, 이 에픽 task 가 그 파일 하나만 `-u` 로 다시 뽑되 cut base `f1de4ec1` 판과 바이트가 같을 때만 받아들인다. TC-seo-geo-aeo-010 은 `REQUIRED_TCS` 에 그대로 둔다. 답은 PRD 문장이나 새 AC 를 요구하지 않는다(AC-epic-20261104-i2-redo-007 문장의 「초대 화면 HTML 골든(TC-seo-geo-aeo-010 포함)」 그대로). 배포 뒤 사람이 선조치를 확인한다.
>
> 13. 엔지니어 확인 요청: ADR-0060 2.3 의 「초대 화면 HTML 골든 TC-seo-geo-aeo-010: PR #473 뒤 red 다」 문장이 위 12 의 사실과 다르다. 이 트랙은 ADR 에 쓰지 못해 고치지 않았다. 다음 엔지니어 반복이 2.3 을 5절과 맞춘다.

## 3. 테스트 계획 5절 회귀 보존 (원문)

> 이 에픽이 바꾸는 동작을 단언하는 앞 에픽 시험은 TC-010 이 통과를 요구한다. 아래는 그 시험을 어떻게 맞추는지와 바꾸지 않을 단언이다.
>
> - epic-20261104 TC-029: 클립보드 쪽(주소·실패 표시·`share_native` 수·두 문맥 본문 같음)은 그대로다. 카카오 대역이 받은 주소 기대값만 ADR-0060 2.1 의 4 대로 표지 없는 `matchShareUrl(location.origin, 'ko', matchId)` 로 되돌린다(epic-20261115-2 가 `tagShareUrl(…, 'kakao')` 로 바꾼 것을 카카오 갈래에서만 걷는다). 카카오 버튼을 그리려면 키도 있어야 하므로 그 시험의 카카오 대역 자리를 `captureOutgoingShares(window, { kakao: 'ready' })` 나 `withKakaoKeyForTest(KAKAO_TEST_JS_KEY)` 로 바꾼다.
> - epic-20261104 TC-042: 이벤트 이름·매개변수·관찰자 문턱 0.5·누름 순서 단언은 그대로다. `share_kakao` 를 누르려면 키가 있어야 하므로 카카오 대역 자리만 TC-029 와 같이 바꾼다.
> - epic-20261115-2 TC-003: 복사·기기 공유 항목의 match 표지 단언과 `share_url` 에 `utm_` 없음, 두 이벤트 단언은 그대로다. 카카오 항목만 「카드·버튼 링크가 같은 표지」 를 「카드 링크 두 칸이 표지 없는 `matchShareUrl(...)`」 로 바꾼다. 골든 `urls` 대조는 `base` 대조라 그대로다.
> - epic-20261115-2 TC-002: 결과 화면 렌더에 키가 없으면 카카오 버튼이 없어 버튼 이름 집합 골든 대조가 그대로다. 키를 넣은 문맥으로 렌더하면 「카카오 버튼이 그려졌으면」 갈래를 표지 없는 결과 공유 주소로 바꾸고 이름 집합 대조는 키 없는 그림에서만 한다.
> - epic-20261104 TC-026(폼 칸 이름 골든)·TC-041(초대 보기·제출 이벤트): 지금 통과하므로 기대값을 바꾸지 않는다. 폼 칸 이름과 검증 오류 표시는 이 에픽이 바꾸지 않는다.
> - epic-20261104 TC-027(오류 골든과 다시 제출): 저장소 쓰기 실패 골든 `store_fail.client` 한 항목만 ADR-0060 2.2 의 6 알림으로 다시 뽑는다. 다시 뽑은 항목은 오류 표시 자리가 제출 버튼 바로 위(같은 폼 안), `role="alert"`, 문구 사전 키 `invite.submitStoreError` 다. 같은 TC 의 나머지 9 항목(검증 오류와 생년월일 폼의 저장소 오류 포함)과 ③ 다시 제출 단언(`outcome.ok` true, `created` 1, `/match/` 주소)은 그대로 둔다(Q-epic-20261104-i2-redo-01 답대로).
> - epic-20261104 TC-045(GA4 를 막아도 초대 제출): 기대값(궁합이 저장소에 1건 새로 생기고 300ms 안에 궁합 주소로 이동)을 그대로 둔다. 두 번째 제출 입력만 고정물(`createLockedMatch` 가 같은 초대에 이미 낸 P2 값)과 생년월일이 다른 P2′ 로 바꾼다. 같은 입력이면 ADR-0060 2.2 의 3.3 대로 기존 궁합으로 가는 것이 이 에픽의 의도이고, 다른 입력은 AC-epic-20261104-i2-redo-005 대로 새 궁합이 생겨 「GA4 를 막아도 궁합이 생긴다」 는 그 TC 의 뜻이 남는다(Q-epic-20261104-i2-redo-01 답대로).
> - 위 두 고침의 PR 은 골든·단언 diff 덩어리마다 그 차이가 ADR-0060 2.2 의 6(저장 실패 알림)이나 3.3(같은 입력은 기존 궁합) 출처뿐인지 본문에 적는다. 그 밖의 골든 차이는 고치지 않고 사람에게 묻는다. 아래 seo-geo-aeo TC-010 줄의 결과 골든 다시 뽑기만 예외다.
> - seo-geo-aeo TC-010(개인 화면 HTML 골든 `golden-private.test.ts`, 초대·궁합·결과 골든을 함께 본다): 지금 red 의 원인은 초대 골든이 아니라 결과 골든 `private-result.ko.html` 이다. result-expectation-gap-2(PR #913)가 결과 화면 나눔 배치(`ux.result_expectation_gap_2.01.result_layout`·`service_name_line`, `result-split-*` 클래스)를 더한 뒤 그 골든을 다시 뽑지 않았고, 같은 변경으로 `useId` 값(`_R_4i_` → `_R_99_`)도 바뀌었다. 초대 골든은 이미 맞고 궁합 골든도 그대로다. 이 에픽은 카카오 버튼을 서버 렌더에 그리지 않고(TC-001 서버 문자열 단언) 초대 폼 기본 상태 마크업을 바꾸지 않아 세 골든 어디에도 차이를 내지 않는다.
>   - 맞추는 법: 이 에픽 task 가 `golden-private.test.ts -u` 로 `private-result.ko.html` 하나만 다시 뽑아 커밋한다.
>   - 받아들이는 조건: cut base `f1de4ec1`(이 에픽 코드 전)에서 다시 뽑은 결과 골든과 이 에픽 head 에서 다시 뽑은 결과 골든이 바이트까지 같다. 그래야 그 차이에 이 에픽 출처가 없다. PR 본문에 두 판을 뽑은 명령과 비교 결과(예: `cmp` 나 sha256 둘)를 적는다.
>   - 멈춤 조건: `-u` 뒤 초대·궁합 골든 파일이 바뀌거나 두 판의 결과 골든이 다르면 커밋하지 않고 사람에게 묻는다(Q-epic-20261104-i2-redo-02 답대로).
> - 결과·궁합 화면의 기존 GA4 이벤트(결과 공유 이벤트, `match_share_box_view`·`match_share_click`)의 이름·허용 키·값은 바꾸지 않는다.

1절 출생 입력 픽스처 원문(P2′ 의 정의):

> - 출생 입력 픽스처: epic-20261104 테스트 계획 1절의 P1·P2·P3 를 그대로 쓴다(P1 `1990-05-17` `08:30` 서울 `별빛테스트`, P2 `1985-11-03` 시각 없음 서울, P3 `2001-02-03` `23:40` 부산 `QA두번째`). P2′ 는 P2 에서 생년월일만 `1985-11-04` 로 바꾼 값이다.

## 4. ADR-0060 2.3 앞 에픽 인수 시험 맞추기 (원문, 초대 골든 줄은 낡음)

> - 공유 상자 카카오 버튼을 단언하는 시험: 지금은 `captureOutgoingShares` 가 `window.Kakao` 대역을 넣어 버튼이 그려진다. 바뀐 뒤에는 `kakaoKey` prop 도 있어야 그려진다. `captureOutgoingShares` 가 대역을 넣을 때 시험 키를 함께 넣게 해(6절) 앞 시험이 고치지 않고 돈다.
> - 카카오 링크의 utm 을 단언하는 앞 시험(epic-20261104 TC-029, epic-20261115-2 TC-002·TC-003 의 카카오 갈래)은 2.1 의 4 에 맞춰 기대값을 쿼리 없는 주소로 고친다. 복사·기기 공유 갈래는 그대로다. 정확한 목록은 S3 QA 테스트 계획이 정한다.
> - 초대 화면 HTML 골든 TC-seo-geo-aeo-010: PR #473 뒤 red 다. 이 증분의 기본 마크업이 정해진 뒤 골든을 다시 만들어 그 차이가 PR #473 과 이 증분의 의도한 변경뿐인지 사람이 PR 에서 본다.
> - 이 ADR 이 의도해 바꾸는 앞 에픽 기대값 둘(Q-epic-20261104-i2-redo-01 답대로. 답은 질문의 추천안을 고른 선조치다):
>   - TC-epic-20261104-027 의 저장소 쓰기 실패 골든 `store_fail.client` 한 항목은 2.2 의 6 알림(제출 버튼 바로 위 자리, `role="alert"`, 문구 사전 키 `invite.submitStoreError`)으로 다시 뽑는다. 같은 TC 의 나머지 9 항목과 다시 제출 단언은 그대로 둔다.
>   - TC-epic-20261104-045 는 기대값(새 궁합 2)을 그대로 두고 두 번째 제출 입력만 고정물 값과 다른 생년월일로 바꾼다. 같은 입력이면 2.2 의 3.3 이 기존 궁합으로 보내는 것이 의도이고, 다른 입력은 AC-epic-20261104-i2-redo-005 대로 새 궁합이 생겨 「GA4 를 막아도 궁합이 생긴다」 는 그 TC 의 뜻이 남는다.
>   - TC-epic-20261104-026·041 은 지금 통과하므로 기대값을 바꾸지 않는다. 고친 PR 은 차이가 2.2 의 6·3.3 출처뿐인지 덩어리마다 본문에 적는다. 정확한 고침 목록과 문장은 S3 QA 테스트 계획 5절이 정한다.

세 번째 줄(초대 골든)은 3절 5절 원문의 seo-geo-aeo TC-010 줄이 대신한다.

## 5. 질문과 답 (원문)

> - Q-epic-20261104-i2-redo-01 [S3:qa] 시험 고침 task TASK-2 가 TASK-1 머지 뒤(epic root `8189b3fc`) 필수 TC 둘이 이 에픽 의도대로 red 라 멈췄다. (…) 어떻게 맞추나? (추천: 5절 TC-026·027·041·045 줄을 고친다. (…))
> - Q-epic-20261104-i2-redo-02 [S3:qa] TASK-3(PR #976) 뒤 TC-epic-20261104-i2-redo-010 이 `REQUIRED_TCS` 가운데 TC-seo-geo-aeo-010 하나로 red 다. 원인은 초대 골든이 아니라 결과 골든 `private-result.ko.html` 이다. 테스트 계획 5절과 ADR-0060 2.3 은 「PR #473 뒤 초대 골든이 red, 궁합·결과 골든은 그대로다」 를 전제했다. 그러나 수리 세션이 `golden-private.test.ts -u` 를 cut base `f1de4ec1`(이 에픽 코드 전)과 PR #976 head 에서 각각 돌렸더니 두 판의 결과 골든이 바이트까지 같았다. 초대·궁합 골든은 두 판 모두 그대로였다. 차이는 result-expectation-gap-2(PR #913)의 결과 화면 나눔 배치(`ux.result_expectation_gap_2.01.result_layout`·`service_name_line`, `result-split-*` 클래스)와 그 결과로 바뀐 `useId` 값(`_R_4i_` → `_R_99_`)뿐이다. 5절은 「그 밖의 골든 차이는 고치지 않고 사람에게 묻는다」 라 TASK-3 이 멈췄다. 어떻게 맞추나? (추천: 5절의 seo-geo-aeo TC-010 줄과 TC-010 기준선 설명을 사실대로 고친다. red 원인은 PR #913 뒤 낡은 결과 골든이고 초대 골든은 이미 맞는다. TASK-3 이 `-u` 로 `private-result.ko.html` 만 다시 뽑아 커밋한다. 받아들이는 조건은 cut base 에서 다시 뽑은 판과 바이트가 같다는 것이고 PR 본문에 그 비교 명령과 결과를 적는다. 궁합·초대 골든이 바뀌면 지금처럼 커밋하지 않는다 / TC-seo-geo-aeo-010 을 `REQUIRED_TCS` 에서 뺀다. 초대 화면 골든을 이 에픽이 지키지 못하게 되고 결과 골든은 main 에서 계속 red 로 남는다)

> 2026-12-02T01:53:46+09:00 | Q-epic-20261104-i2-redo-01 | answer | auto | 선조치(사람 답 없이 300초 경과): (…) 질문에 추천안이나 기본값이 적혀 있으면 그것을 고르고 (…) 고른 가정과 근거를 산출물에 적고 배포 뒤 사람이 확인할 것으로 남긴다.
> 2026-12-02T03:19:21+09:00 | Q-epic-20261104-i2-redo-02 | answer | auto | 선조치(사람 답 없이 300초 경과): (…) 질문에 추천안이나 기본값이 적혀 있으면 그것을 고르고 (…) 고른 가정과 근거를 산출물에 적고 배포 뒤 사람이 확인할 것으로 남긴다.

## 6. 고칠 파일과 줄 (S4a 가 epic root `8189b3fc` 에서 본 것)

| 고칠 것 | 파일 | 줄 |
|---|---|---|
| TC-epic-20261104-029·042 | `test/acceptance/epic-20261104/task5-match-share.test.tsx` | 127·230. 카카오 대역은 `test/acceptance/epic-20261104/support/share.ts` 의 `installKakaoStub` 다(`captureOutgoingShares` 를 쓰지 않는다) |
| TC-epic-20261115-2-003·002 | `test/acceptance/epic-20261115-2/share-match-box.test.tsx`·`share-result-box.test.tsx` | `captureOutgoingShares` 를 쓴다. 기본 옵션이 `'ready'` 라 버튼은 그려지고 카카오 링크 기대값만 고친다 |
| TC-epic-20261104-027 골든 | `test/acceptance/epic-20261104/__golden__/form-errors.json` 의 `invite_guest.store_fail.client` | 시험 `task2-forms-golden.test.tsx` 264줄이 `goldenOf().store_fail.client` 와 견준다. 추출기는 `__golden__/extract-forms.extract.tsx`(`vitest.extract.config.ts` 로만 돈다, 머리 주석은 원천 커밋 7eb59099 전용이라 적었다). `birth.store_fail.client` 는 고치지 않는다 |
| TC-epic-20261104-045 | `test/acceptance/epic-20261104/task6-events.test.tsx` | 446. 485줄 `fillForm(form, P2_INVITE_VALUES)` 가 두 번째 제출이다 |
| TC-seo-geo-aeo-010 골든 | `test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html` | 시험 `golden-private.test.ts` 123줄 하나가 결과·궁합·초대 세 골든을 함께 본다. 갱신은 명령에 `-u` 를 붙인다(파일 머리 주석). `-u` 는 세 파일을 모두 쓴다. `private-invite.ko.html`·`private-match.ko.html` 은 바뀌지 않아야 한다(Q-02) |
| TC-010 본 단언 | `integration_test/acceptance/epic-20261104-i2-redo/tc-010-prior-acceptance.test.ts` | 96·97줄 `expect(failed …).toEqual([])`·`expect(report.numFailedTests …).toBe(0)` 이 2절 관측 결과(REQUIRED_TCS 밖 실패는 출력만)와 어긋난다. 먼저 단언(58~72줄)과 REQUIRED 단언(94·95줄)은 2절과 같다 |
| 앞 에픽 기준선 | `.planning/epics/epic-20261104-i2-redo/impl/TASK-0d.md` 「앞 에픽 기준선」 | cut base 에서 TC-epic-20261104-034 와 TC-seo-geo-aeo-010 이 red |
| 이 task 첫 판의 PR | PR #976 | 위 표의 카카오·TC-027·TC-045·TC-010 고침이 이미 들어 있다(머지되지 않음). Q-02 에 따르면 그 head 에서 결과 골든 밖 TC 는 모두 통과했다. 이 task 는 그 diff 를 참고하거나 이어 쓴다. PR #976 의 `private-invite.ko.html` 변경이 있으면 옮기지 않는다 |
