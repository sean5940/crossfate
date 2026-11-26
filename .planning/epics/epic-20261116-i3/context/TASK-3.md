<!-- template: task-context/v1.0 -->
# TASK-3 설계 사본 (ADR-0049 2.1·2.5·2.6·2.7, TC-001·005·006·009·010)

S4b 워커는 Product 를 읽지 못한다. 정본은 Product 이고 아래 해시와 다르면 낡은 것이다.

- 원본: `decisions/adr/0049-close-i2-carryover.md` / git_blob `3fac932d380c60fd71ae4da38b93ae85b1ab2642` (2.1·2.5·2.6·2.7·7절 발췌)
- 원본: `epics/epic-20261116-i3/test-plan.md` / git_blob `0a4aa2f547a7cee7991914bf80b570a107ed59` (TC-001·005·006·009·010 관측 결과)

## 1. 영어 문장 쓰기 규칙

ADR-0049 2.1 의 새 문장 조건(같은 유형 성향과 자리의 뜻을 잇고 다른 문장과 같은 글이 되지 않는다, 길이는 고치는 자리 문장과 비슷하다)을 영어 판에 적용한다. 영어 새 문장은 해요체 검사 대상이 아니고 단정 낱말(`certain`·`definitely`·`guaranteed`)이 0개여야 한다. 위치는 `typePageFixTargets('en')` 이고 `impl/type-page-fix-targets.json` 의 `en` 과 같다. 칸 이름은 `TYPE_PAGE_FIXES_EN[typeKey][section][index]` 다. 겹침 묶음의 첫 위치는 그대로 두고 나머지만 고친다. 위치가 많으면 대유형 묶음으로 나눠 쓰고 커밋한다.

## 2. 배포 전 요약 값 (ADR-0049 2.7 의 2. `impl/TASK-3.md` 에 적는다)

`typePageFixTargets` 의 로캘별 위치 수와 `TYPE_PAGE_FIXES` 로 고친 문장 수·위치 목록, 나눌 수 없는 대유형 결과 가운데 반응 항목 글이 고친 문장인 수, 고정 Node 판 파일 이름과 기준 파일의 `nodeVersion`·`platform`, 공유 그림 해시가 CI 와 같았는지 CI 값으로 바꿨는지, 기대값 변경 목록의 행 수와 갈래별 수.

## 3. ADR-0049 2.5·2.6 (이 task 에 관련된 줄)

- 공유 그림 해시 결정 순서: (1) 새 기준 파일을 darwin 에서 뽑은 뒤 CIC-0002(Linux, 고정 Node 판)가 공유 그림 인수 시험을 돌린다. 실패 메시지는 견본마다 기대 해시와 실제 해시를 낸다. PR 의 CIC-0002 리포트(`ultra-acceptance-report`)에서 이 시험의 결과를 읽는다. (2) 해시가 같으면 바꿀 것이 없다. (3) 해시가 다르면 기준 해시를 CI(Linux)의 실제 해시로 바꾸고 `platform: 'linux'`·`arch` 를 CI 값으로 적는다. 같은 칸에 두 플랫폼 값을 두지 않는다. 그림을 같게 만들려면 그림 바이트가 바뀔 수 있어 이 증분 범위 밖이다(CR). 이 일을 `discoveries` 에 적는다.
- Node 판 고정: 시험 `share image baseline node pin` 이 기준 파일의 `nodeVersion` 과 `PINNED_NODE_VERSION` 과 `process.versions.node` 가 같은지 먼저 본다.
- 기대값 변경 목록(`.planning/epics/epic-20261116-i3/acceptance-diff.md`): 행마다 시험 파일·시험 이름·B 와 달라진 기대값·갈래(`i3-001` 유형 페이지·나눌 수 없는 대유형 문장, `i3-002` 기준 파일 칸, `pre-red` B 에서 이미 red)를 적는다. `pre-red` 행은 증거를 함께 적는다. 목록이 B 와 달라진 모든 시험을 덮는지는 구현 task 가 `git diff B..HEAD -- '**/acceptance/**'` 로 확인하고 S5 가 같은 diff 로 대조한다.
- 시험 파일을 고치는 일은 QA 소유라 TASK-0d 나 시험 수정 task 가 한다. 이 task 는 시험을 고치지 않는다.
- 목록 파일 행은 이 task 가 쓴다(S4a 재계획 2026-11-27. 목록 파일이 엔지니어 소유라 QA task 가 쓰지 못한다). 표 머리는 TASK-0a 가 둔 그대로다: `| 시험 파일 | 시험 이름 | B 와 달라진 기대값 | 갈래(i3-001·i3-002·pre-red) | 증거(pre-red 만) |`. 행 검증 도우미는 `apps/web/test-support/acceptance-diff.ts`(TASK-0a)다.
  - `i3-001`·`i3-002` 행: B(`9b92f77671d0083e414ef3817edd89b7f912c988`) 대비 바뀐 기존 인수 시험 파일의 바뀐 시험 이름마다 한 줄. TASK-0d 시점에 알려진 것은 `integration_test/acceptance/epic-20261116-i2/reaction-slot.test.ts` TC-epic-20261116-i2-001(`i3-002`) 하나다.
  - `pre-red` 행: `impl/TASK-0a.md` 6절 확인 6 의 B red 14건. 증거는 `.planning/epics/epic-20261116-i3/impl/TASK-0a.md 확인 6` 이다. 알려진 여섯: `integration_test/acceptance/result-expectation-gap/page-chunks.test.ts`(TC-result-expectation-gap-035), `integration_test/acceptance/epic-20261104/prior-acceptance.test.ts`(TC-epic-20261104-034), `integration_test/acceptance/epic-20261115-i2/legacy-result-screen.test.ts`(TC-epic-20261115-i2-004), `test/acceptance/epic-20261115-i2/personality-judgments.test.ts`(TC-epic-20261115-i2-002), `test/acceptance/epic-20261115-i2/wealth-business-judgments.test.ts`(TC-epic-20261115-i2-003), `test/acceptance/epic-20261115-i2/trait-feedback.test.tsx`(TC-epic-20261115-i2-007). 그 밖 여덟: `integration_test/acceptance/epic-20261116-i2/changed-expectations.test.ts`(TC-epic-20261116-i2-008), `integration_test/acceptance/epic-20261116-i2/type-page-overlap.test.ts`(TC-epic-20261116-i2-005), `test/acceptance/epic-20261119/` 의 `tc-001-calm-source.test.ts`·`tc-002-keys-render.test.tsx`·`tc-014-share-events.test.tsx`·`tc-015-saju-cta.test.tsx`·`tc-016-event-privacy.test.tsx`·`tc-017-hyung-result.test.tsx`(TC-epic-20261119-001·002·014·015·016·017).
  - 한 파일이 두 갈래에 걸치면(예: B 에서 red 였고 이 증분이 고친 파일) 시험 이름마다 갈래를 따로 적는다.

## 4. 이 task 의 TC 관측 결과 (전제·동작은 `context/TASK-0d.md` 2절)

### TC-epic-20261116-i3-001 유형 페이지 32장(ko·en)의 성격·재물운 문장에 겹침이 0이고 나눌 수 없는 대유형 결과가 그 문장을 따르며 고친 문장이 세부형 문장과 같지 않다
verifies: AC-epic-20261116-i3-001; oracle: integration

- 페이지마다 두 Key 요소가 1개씩이고 그 안 글을 정규화해 이은 값이 그 유형의 `typePageSentences` 의 해당 절 문장을 정규화해 이은 값과 같다. 요소가 절 제목을 포함하지 않는다.
- (가) 로캘 둘 모두 같은 정규화 문장 위치쌍이 0이다. (나) `typePageOverlaps()` 가 빈 목록이다.
- (다) `before` 에서 겹쳤던 묶음마다 첫 위치 문장은 `before` 와 글까지 같고 나머지 위치는 모두 `before` 와 달라졌다. 문장 목록의 길이가 위치마다 `before` 와 같다. 묶음이 없으면 지나간다.
- (라) 나눌 수 없는 대유형 결과(ko·en)의 성격·재물 구획에서 `isTypeSentenceSource` 가 참인 문장이 같은 순번 `typePageSentences` 문장과 같다.
- (마) 지금 판의 `typePageSentences` 전부와 모든 세부형 문장 묶음(`SUBTYPE_SENTENCES`)의 교집합이 0 이다.
- (바) 한국어 `TYPE_PAGE_FIXES` 새 문장은 문체·해요체 검사 위반 0 이고 「반드시」·「틀림없이」·「확실히」 가 0개다. 영어 새 문장에 `certain`·`definitely`·`guaranteed` 가 0개다.

### TC-epic-20261116-i3-005 기준 파일이 고정 Node 판 22.23.4 에서 뽑혀 판·운영체제를 적었고 CI 인수 job 이 같은 판을 쓰며 Linux 실행기에서는 공유 그림 응답 해시를 늘 견준다
verifies: AC-epic-20261116-i3-003; oracle: golden; baseline: green

- `PINNED_NODE_VERSION === '22.23.4'` 이고 `before.nodeVersion === PINNED_NODE_VERSION` 이며 `before.platform`·`before.arch` 가 비어 있지 않은 문자열이다. `process.versions.node === PINNED_NODE_VERSION` 이다. 아니면 해시를 견주지 않고 「판 차이: 실행기 x 대 고정 22.23.4」 를 이유로 실패한다.
- `.github/workflows/ci.yml` 의 CIC-0002 job 이 `setup-node` 를 쓰고 `node-version-file` 이 가리키는 파일의 값이 `PINNED_NODE_VERSION` 이거나 `node-version` 이 그 값이다. CIC-0001 의 Node 판은 단언하지 않는다(테스트 계획 0a4aa2f 판).
- 해시 견줌: `process.platform` 이 `'linux'` 이면 건너뛰지 않고 늘 견준다. 같지 않으면 실패하고 메시지에 「기준 platform=<값>, 실행기 platform=linux, 기준 해시를 CI(Linux)에서 뽑은 값으로 바꾸고 platform·arch 를 CI 값으로 적을 것(ADR-0049 2.5 의 3)」 을 싣는다. `'linux'` 가 아니고 `before.platform` 과 다르면 해시 견줌만 `skipped` 로 알리고 위 판·job 단언은 그대로 돈다. 같으면 견준다.
- 로컬(darwin)에서 같은 판으로 돌린 해시와 CI 해시가 같은지, 다르면 기준이 CI 값인지의 결론은 CIC-0002 리포트에서 이 시험의 결과로 읽는다.

### TC-epic-20261116-i3-006 기존 인수 시험의 기대값이 바뀐 곳이 목록에 모두 있고 목록의 행마다 갈래가 셋 안이며 pre-red 행에 증거가 있다
verifies: AC-epic-20261116-i3-004; oracle: integration; baseline: green

- 바뀐 경로 집합이 목록의 `시험 파일` 집합에 모두 들어 있다(목록에 없는데 바뀐 시험 0개). 갈래가 `i3-001`·`i3-002` 인 행의 `시험 파일` 은 모두 바뀐 경로 집합에 든다. `pre-red` 행은 바뀌지 않은 파일이어도 된다.
- 행마다 갈래가 셋 안이고 `시험 이름`·`B 와 달라진 기대값` 이 비어 있지 않다. `pre-red` 행은 `증거` 가 비어 있지 않다. 같은 `시험 파일`·`시험 이름` 쌍이 두 번 나오지 않는다.
- 갈래 확인(글자 휴리스틱): `i3-001` 행의 시험 파일 본문에 `typePage`·`TYPE_PAGE_FIXES`·`type-intro`·`undivided`·`personality_section`·`wealth_section` 가운데 하나가 있고 `i3-002` 행의 시험 파일 본문에 `subtype-regression`·`regression-base`·`shareImage`·`nodeVersion`·`readSubtypeRegressionBase` 가운데 하나가 있다.
- 목록 파일이 머리 줄만 있고 바뀐 시험이 없을 때도 통과한다. 목록 파일 자체가 없으면 실패한다. 기존 인수 시험 전체의 실패 0건은 CIC-0002 JSON 리포트가 증거다.

### TC-epic-20261116-i3-009 결과 화면·결제 화면·반응 저장·구매 버튼 이벤트가 지금 정의대로 각각 나가고 동의하지 않으면 나가지 않는다
verifies: AC-epic-20261116-i3-004; oracle: widget; observes: EVT-epic-20261116-i3-01, EVT-epic-20261116-i3-04, EVT-epic-20261116-i3-05, EVT-epic-20261116-i3-06; baseline: green

- `guide_button` 이 1개이고 `href` 의 경로가 `/result/<r>/checkout` 으로 끝난다. 결제 화면의 `ux.epic_20261104.04.product_name` 이 보인다.
- 이벤트가 `result_view` 1건, `trait_feedback` 1건, `checkout_view` 1건, `purchase_button_click` 1건이고 그 순서다. `result_view` 의 사용자 정의 매개변수 키가 `type_key`·`type_changed` 이고 `variant` 가 없다. `trait_feedback` 은 `axis`·`value`(`yes`)이고 `variant` 는 항목 출처가 세부형 문장일 때만 그 코드다. `checkout_view`·`purchase_button_click` 은 사용자 정의 매개변수가 `product` 하나이고 값이 `luck-deep` 이다.
- `denied` 에서 네 이벤트가 모두 0건이고 맞다 저장 요청은 성공한다. 모든 이벤트의 매개변수 값 가운데 출생 입력 값과 같은 것·결과 아이디가 든 값이 0개다.

### TC-epic-20261116-i3-010 한국어 유형 페이지를 열면 type_page_view 가 type_key 와 함께 1건 나가고 영어 유형 페이지와 동의하지 않은 문맥에서는 0건이다
verifies: AC-epic-20261116-i3-004; oracle: widget; observes: EVT-epic-20261116-i3-03; baseline: green

- 한국어 유형 페이지 렌더에서 `type_page_view` 가 정확히 1건이고 사용자 정의 매개변수 키가 정확히 `type_key` 이며 값이 그 유형이다. 다른 유형 한 장을 새로 렌더하면 새 렌더마다 1건이다. 영어 유형 페이지에서 0건이다. `denied` 에서 0건이고 `unset` 에서 렌더 직후 0건이다. 모든 경우에 `calc_start` 가 0건이다(유형 페이지가 부르지 않는다).
