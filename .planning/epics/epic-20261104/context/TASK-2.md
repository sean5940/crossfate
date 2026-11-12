# context TASK-2 — 생년월일·초대 폼과 초대 역할의 ADR 절과 TC 원문

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 원문 사본이다. 원문과 다르면 원문이 이긴다. 시그니처는 `context/TASK-0a.md` 2절, 공통 시험 규칙은 `context/TASK-0d.md` 2절, 화면 문구는 `context/TASK-0d.md` 4절이다.

## 1. 출처

| 원본 경로(Product) | git_blob | 이 파일의 절 |
|---|---|---|
| decisions/adr/0029-result-order-checkout-page-legal-edition-events.md | 487c1d343dd347867330c068c4050929a8a78813 | 2절(2.7), 3절(2.12 초대 줄) |
| epics/epic-20261104/test-plan.md | fcd8339cee9c2c12686aed6b3f89f6073308257b | 4절(TC 원문), 5절(5절 smoke 줄) |
| epics/epic-20261104/ux/screens/UX-epic-20261104-06.md | 44a097518b2cdd2f133e87facef5b17a957d8790 | 문구는 `context/TASK-0d.md` 4절 |

## 2. ADR-0029 2.7 생년월일·초대 화면 (원문)

- 폼 안 순서. 생년월일 폼(`ux.epic_20261104.02.birth_form`)과 초대 폼(`ux.epic_20261104.06.invite_form`)은 (초대만 폼 제목 `form_title` `h2`) → `PrivacySummary`(`privacy_summary` `p`, 안에 `privacy_policy_link` `a`) → 생년월일 칸(`birth_field`) → 나머지 칸(지금 칸·순서 그대로, 닉네임은 맨 뒤) → `privacy_notice`(지금 안내 전문, 해요체 판) → 제출 버튼(`submit_button`) 이다. `privacy_notice` 의 `nextElementSibling` 이 제출 버튼이다. 처리방침 링크 주소는 ADR-0024 `privacy_link` 와 같은 처리방침 페이지(해시 없이) `publicPath(locale, '/legal/' + PRIVACY_POLICY_SLUG)` 다.
- 글자 크기. 개인정보 한 줄 요약은 본문 크기(16px) muted 글이고 처리방침 링크는 같은 크기 gold-soft 700 밑줄에 누르는 자리 높이 44px 다. 안내 전문은 본문 크기 이상 상자 없는 목록이다. 둘 다 수집 전·제출 전 고지라 본문 크기 아래로 줄이지 않는다(UX-epic-20261104-02·06 1절, UXDR-0024 부연, DESIGN.md 서체 절·U-11). 요약이 375px 폭에서 두 줄이 되어도 생년월일 칸이 375×667 첫 화면에 드는지는 첫 화면 검사 도구(2.10)가 본다(AC-epic-20261104-021). 겉모양만의 일이라 시그니처는 바뀌지 않는다.
- 입력 칸의 `name`·검증·보내는 값은 바꾸지 않는다. 칸 요소를 옮기기만 한다. 시험은 바꾸기 전 커밋에서 뽑은 필드 이름 목록(`FORM_FIELD_BASELINE_PATH`)과 렌더한 폼의 제출 필드 이름 목록을 견준다(AC-epic-20261104-024). 오류 표시는 지금 문구·자리 그대로이고 칸에 `aria-invalid="true"` 를 단다(AC-epic-20261104-025).
- 시험 진입점(6절 test-support). 생년월일 화면은 `birthPageElement(locale, { start })`, 초대 화면은 `invitePageElement` 로 운영 route 전체를 렌더한다. 두 폼 Key 는 `form` 요소 자체에 달아 렌더 결과에서 바로 `formFieldNames` 에 넘긴다. 제출은 `submitBirthFormForTest`·`submitInviteFormForTest` 가 렌더한 폼의 FormData 로 운영 제출 처리기를 부르고, `store: 'fail'` 이면 그 제출 동안 저장소 쓰기가 throw 한다. 둘은 서버가 받은 칸 이름, 성공 경로나 오류 표시(자리·종류·문구 사전 키), 새로 생긴 결과·궁합 수, 제출 뒤 다시 그린 페이지를 돌려준다(AC-epic-20261104-023~025). 초대·구매·동의 픽스처는 같은 모듈의 `seedInviteForTest`·`seedPurchaseForTest`·`readConsentCheckedAtForTest` 가 지금 경로로 만든다.
- 생년월일 화면 폼 앞의 안내 카드 셋을 지운다. 시작 표시(ADR-0023 `BirthIntentNotice`)는 Key·문구 그대로 두고 테두리 클래스만 걷는다.
- 초대 역할(A-epic-20261104-25). `InviteRoleCheck.roleOf(invite, cookieHeader)` 는 초대 기록의 만든 결과 아이디(`inviterResultId`)를 ADR-0016 `CreatorCheck.isCreator` 로 검증해 참이면 `owner`, 그 밖(거짓, 아이디 없음, 쿠키 없음, 검증 오류)은 `guest` 다. 새 쿠키를 두지 않는다. 초대 기록에 만든 결과 아이디가 없으면 TASK-0a 가 확인해 N절 상류 확인 요청을 연다(PRD N절).
- 초대 페이지는 요청 쿠키를 읽으므로 동적 렌더이고 공유 캐시에 싣지 않는다(ADR-0016 3절 리스크와 같다). 처음 HTML 이 역할별 배치를 담아 깜빡이지 않는다.
- 배치. `guest`: 제목·리드 → `invite_form`(폼 제목 「내 생년월일」) → 「궁합을 이렇게 봐요」. 폼 앞에 안내 상자가 없고 `send_link_box` 가 렌더 트리에 없다. `owner`: 제목·리드 → `send_link_box`(지금 `InviteLink` 버튼 한 쌍을 이름·주소와 함께 감싼 상자, `send_link_share`·`send_link_copy`, 동작 그대로) → 「궁합을 이렇게 봐요」 → `invite_form`(폼 제목 「상대 생년월일」, 펼친 채).
- 제출과 `invite_submit`. 초대 폼 제출 처리기가 궁합을 만든 뒤 궁합 주소로 보내는 지금 동작을 그대로 두되, 브라우저가 이동하기 전에 `trackEventThen('invite_submit', { role }, 이동)`(ADR-0024, 300ms 상한)를 부를 수 있게 한다. 지금 처리기가 서버에서 바로 redirect 하면 처리기는 궁합 주소를 돌려주고 `InviteFormClient` 가 이벤트를 넘긴 뒤 `location.assign` 한다. 보내는 필드와 서버 처리는 같다. 실패(검증·저장소 오류)면 이벤트를 보내지 않고 지금 오류 표시 그대로다.

## 3. ADR-0029 2.12 이벤트 가운데 초대 줄 (원문)

- 보내는 자리: … `invite_view` 는 초대 페이지 안 `TrackOnMount`(역할은 서버가 정해 prop 으로), `invite_submit` 은 2.7 …
- 동의와 실패. 다섯 모두 ADR-0024 `trackEvent`·`trackEventThen` 을 거쳐 동의가 `granted` 일 때만 나가고 거부·미선택이면 0 이다. 두 함수는 throw 하지 않고 `trackEventThen` 은 300ms 안에 반드시 이어간다. 그래서 GA4 스크립트와 수집 요청이 막혀도 펼침·제출·공유·결제 화면 이동이 같다(REQ-epic-20261104-041). 이 에픽은 gtag 스크립트를 더하지 않는다.
- `sanitizePageUrl` 의 지울 경로 조각 `invite` 와 `role` 허용 값은 TASK-0a 가 이미 넣었다(S4a 배정).

## 4. 테스트 계획 TC 원문 (이 task 가 tested-by 로 받는 일곱)

### TC-epic-20261104-022 받은 사람 초대 화면은 폼 앞에 보낼 링크 상자가 없고 안내 상자가 하나 이하다
verifies: AC-epic-20261104-021; oracle: integration

- 전제: `seedInviteForTest('ko', P1 결과 id)` 로 만든 초대. `invitePageElement('ko', inviteId)`(소유 쿠키 없음)와 `invitePageElement('ko', inviteId, { creatorResultIds: [다른 결과 id] })`.
- 동작: `06.invite_form`·`06.form_title`·`06.birth_field`·`06.send_link_box` 를 찾는다. 문서 순서로 `invite_form` 보다 앞의 요소 가운데 `isBoxedElement` 가 참인 것(조상이 이미 센 상자면 빼고)을 센다. `getInviteRoleCheck().roleOf` 를 같은 두 쿠키 문맥으로 부른다.
- 관측 결과: 두 렌더 모두 `send_link_box` 가 0개이고 `form_title` 글이 「내 생년월일」 이며 `birth_field` 가 폼의 첫 입력 칸이다. 폼보다 앞 상자가 1개 이하다. `roleOf` 가 두 문맥 모두 `guest` 다. 첫 화면 안 여부는 TC-epic-20261104-003 이 본다.

### TC-epic-20261104-023 초대를 만든 브라우저의 초대 화면은 보낼 링크 상자가 폼보다 앞이다
verifies: AC-epic-20261104-022; oracle: integration

- 전제: `seedInviteForTest('ko', P1 결과 id)` 로 만든 초대. `invitePageElement('ko', inviteId, { creatorResultIds: [P1 결과 id] })`.
- 동작: `06.send_link_box`·`06.send_link_share`·`06.send_link_copy`·`06.invite_form`·`06.form_title` 을 찾고 `roleOf` 를 같은 문맥으로 부른다.
- 관측 결과: `send_link_box` 가 1개이고 문서 순서에서 `invite_form` 보다 앞이며 공유·복사 버튼이 그 안에 있다. `form_title` 글이 「상대 생년월일」 이다. `roleOf` 가 `owner` 다. 거짓 통과를 막으려고 쿠키 헤더가 null 이거나 `isCreator` 가 throw 하는 문맥에서 `roleOf` 가 `guest` 를 내고 throw 하지 않는지 함께 본다.

### TC-epic-20261104-024 개인정보 요약과 처리방침 링크가 첫 칸 앞, 전문이 제출 버튼 바로 앞이다
verifies: AC-epic-20261104-023; oracle: integration

- 전제: 생년월일 화면을 `birthPageElement(locale)` 와 `birthPageElement(locale, { start: 'match' })` 로, 받은 사람 초대 화면을 `invitePageElement(locale, inviteId)`(`seedInviteForTest` 로 만든 초대, 소유 쿠키 없음)로 `ko`·`en` 마다 렌더한다.
- 동작: 화면 번호 NN(`02`·`06`)마다 `NN.privacy_summary`·`NN.privacy_policy_link`·`NN.birth_field`·`NN.privacy_notice`·`NN.submit_button` 과 폼 안 첫 `input`·`select`·`textarea` 를 찾는다. 링크 `href` 를 읽고 `screenTextForTest` 대신 그 경로의 처리방침 페이지를 렌더할 수 있는지 확인한다.
- 관측 결과: `privacy_policy_link` 가 `privacy_summary` 안이고, 요약이 폼 안 첫 입력 칸보다 앞이다. `privacy_notice` 의 바로 다음 요소와 `nextElementSibling` 이 `submit_button` 이다. 요약 글이 `getFormPrivacyMessages(locale).summary` 와 같다. 링크 `href` 가 `privacyPolicyHref(locale)` 와 같고 해시가 없으며 `en` 은 `/en/` 으로 시작한다. 그 경로를 렌더한 처리방침 페이지 글이 비지 않고 그 로캘 처리방침 제목을 담는다.

### TC-epic-20261104-025 생년월일 화면의 첫 입력 칸이 생년월일이고 닉네임이 그 뒤다
verifies: AC-epic-20261104-024; oracle: integration

- 전제: `birthPageElement(locale)`·`birthPageElement(locale, { start: 'match' })` 를 `ko`·`en` 으로 렌더.
- 동작: `02.birth_form` 요소가 `form` 인지 보고, 그 안 입력 칸(`input`·`select`·`textarea` 가운데 `type="hidden"` 밖)을 문서 순서로 읽는다.
- 관측 결과: `02.birth_form` 이 `form` 요소다. 첫 입력 칸이 `02.birth_field` 이거나 그 안에 있다. 닉네임 칸이 생년월일 칸 뒤이고 폼의 마지막 입력 칸이다. `birth_form` 의 자식 순서가 `privacy_summary` → `birth_field` → … → `privacy_notice` → `submit_button` 이다.

### TC-epic-20261104-026 생년월일·초대 폼이 보내는 칸 이름 목록이 바꾸기 전과 같다
verifies: AC-epic-20261104-024; oracle: golden; baseline: green

- 전제: 골든 `FORM_FIELD_BASELINE_PATH`. `birthPageElement('ko')` 와 받은 사람·만든 사람 문맥의 `invitePageElement('ko', inviteId, …)`.
- 동작: 렌더한 `02.birth_form`·`06.invite_form` 요소를 `formFieldNames(form)` 에 넘긴다. 같은 값(P1·P2)으로 `submitBirthFormForTest({ locale: 'ko', values, store: 'ok' })` 와 받은 사람·만든 사람 문맥의 `submitInviteFormForTest({ locale: 'ko', inviteId, values, store: 'ok', creatorResultIds })` 를 불러 `serverFieldNames` 를 읽는다.
- 관측 결과: 세 폼의 `formFieldNames` 집합이 골든의 같은 폼 집합과 같다. 세 제출의 `serverFieldNames` 집합도 같고 `outcome.ok` 가 true 다.

### TC-epic-20261104-027 제출이 실패하면 바꾸기 전과 같은 오류가 보이고 다시 제출된다
verifies: AC-epic-20261104-025; oracle: golden; baseline: green

- 전제: 골든 `form-errors.json`. 생년월일 폼은 `submitBirthFormForTest`, 받은 사람 초대 폼은 `submitInviteFormForTest`(소유 쿠키 없음). 저장소 오류는 그 함수의 `store: 'fail'`(그 제출 동안 저장소 쓰기가 throw)이다.
- 동작: 각 폼에서 ① 생년월일 칸에 잘못된 날짜(`1990-02-30`)를 넣고 `store: 'ok'` 로 제출, ② P1 값(초대는 P2 값)으로 `store: 'fail'` 제출, ③ 같은 값으로 `store: 'ok'` 다시 제출한다.
- 관측 결과: ①·② 의 `outcome.ok` 가 false 이고 `errors` 의 자리·종류(① `validation`, ② `store`)·문구 사전 키가 골든과 같으며 `created` 가 0 이다. ①·② 의 `view` 에 그 오류 표시 요소가 있고 `submit_button` 이 `disabled` 가 아니다. ③ 의 `outcome.ok` 가 true 이고 `created` 가 1 이며 `outcome.path` 가 생년월일 폼은 결과 주소(`/result/`), 초대 폼은 궁합 주소(`/match/`)다.

### TC-epic-20261104-041 초대 화면 보기와 제출에 역할 값이 실린다
verifies: AC-epic-20261104-038; oracle: widget; observes: EVT-epic-20261104-05, EVT-epic-20261104-06

- 전제: GA4 대역(동의 `granted`). `seedInviteForTest('ko', P1 결과 id)` 로 만든 초대. `location.assign` 을 기록 대역으로 바꾼다. 폼 제출은 렌더한 `InviteFormClient` 가 받은 운영 제출 처리기를 그대로 부른다(`submitInviteFormForTest` 는 이벤트를 보내지 않으므로 이 TC 에서 쓰지 않는다, ADR-0029 6절). 받은 사람 문맥과 만든 사람 문맥으로 `invitePageElement` 를 jsdom 에 렌더.
- 동작: 받은 사람 화면을 렌더하고, 잘못된 날짜로 한 번 제출한 뒤 P2 값으로 제출한다. 대역을 다시 놓고 만든 사람 화면을 렌더한다.
- 관측 결과: 받은 사람 화면에서 `invite_view` 가 `role`=`guest` 로 1건, 잘못된 제출 뒤 `invite_submit` 0건, 맞는 제출 뒤 `invite_submit` 이 `role`=`guest` 로 1건이고 그 뒤 `location.assign` 이 만들어진 궁합 주소로 1번 불린다. `invite_submit` 호출이 `location.assign` 보다 먼저다. 만든 사람 화면에서 `invite_view` 가 `role`=`owner` 로 1건이다. 두 이벤트의 사용자 정의 매개변수 키가 `role` 하나다.

## 5. 테스트 계획 5절 회귀 보존 (이 task 에 닿는 줄 원문)

- smoke 시험의 초대 단계: 초대를 만든 브라우저 탭에서 폼을 바로 채우는 지금 흐름은 만든 사람 배치에서도 폼이 펼친 채라 그대로 서야 한다(UXDR-0024 4절 B). 문장·Key 기대값만 새 값으로 옮긴다.
