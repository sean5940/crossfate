<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-13
last-reviewed: 2026-11-13
status: draft
epic-key: epic-20261104
task-id: TASK-2
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/tasks/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 생년월일·초대 폼을 개인정보 요약 → 생년월일 칸 → 나머지 칸 → 안내 전문 → 제출 순서로 옮기고 초대 화면을 소유 쿠키로 가른 역할별 배치와 invite_view·invite_submit 이벤트로 그린다

BLOCKED 아님. task 3절의 차단 조건(초대 기록에 만든 결과 아이디 칸이 없음)은 열리지 않는다. 초대 기록이라는 표가 따로 없다. 초대 주소의 아이디가 곧 만든 사람의 결과 아이디다. `invite/[id]/page.tsx` 가 `getReading(id)` 로 읽고 `BirthForm inviterId={id}` 로 보내며 `seedInviteForTest` 도 결과 아이디를 그대로 초대 아이디로 낸다. 그래서 `roleOf` 의 `inviterResultId` 는 라우트 `id` 로 채우고 `isCreator` 가 소유 쿠키를 검증한다. 새 쿠키가 필요 없으므로 ADR-0029 N절 상류 확인 요청 2의 선택지 (a)·(b) 는 열리지 않는다.

## 판정 요약

- 만드는 것: 생년월일·초대 폼의 안쪽 순서(개인정보 요약 → 생년월일 칸 → 나머지 칸 → 안내 전문 → 제출) · 생년월일 화면의 안내 카드와 `STEP 1` 눈썹 제거 · 초대 화면의 받은 사람/만든 사람 배치 분기(`roleOf`) · 초대 제출 처리기의 `{ ok, matchPath }` 반환 · `invite_view`·`invite_submit` 이벤트.
- 지금 판정할 것(task·brief 와 다르게 가거나 정본이 비어 메운 곳):
  - 옛 Key 보존. 한 요소에 `data-ux-key` 를 둘 달 수 없다. 새 Key(`ux.epic_20261104.02·06.*`)는 form·생년월일 칸·제출 버튼에 달고 옛 `ux.global_launch.01·03.*` 는 바깥 래퍼 div 나 안쪽 span 으로 옮겨 값을 지킨다(A3). 다른 에픽 인수 시험 세 곳이 그 Key 를 읽는다. 대안은 옛 Key 를 버리고 그 시험을 맞추는 것인데 이 task 는 인수 경로를 못 고친다.
  - 안내 전문. brief 는 「지금 안내 전문의 해요체 판」이다. 지금 전문은 `ui.birth.privacyNote` 한 덩어리다. 이 task 는 그 글을 문장 단위로 나눠 상자 없는 `ul` 에 담는다(해요체 값은 TASK-4 몫. A4).
  - 초대 리드와 폼 위 한 줄. brief 는 만든 사람용 리드와 「상대가 옆에 있다면…」 한 줄을 「예시」·「둘 수 있다」로 적었다. 새 문구 키가 ADR 키 목록에 없다. 그래서 두 역할이 같은 리드(`ui.invite.lead`)를 쓰고 폼 위 한 줄은 두지 않는다. 지금 `partnerLead`·`thin-rule`·영문 눈썹(`eyebrow`)은 화면에서 뺀다(A5).
  - 오류 표시 자리. brief 는 「오류가 난 칸 바로 아래」이고 골든(`form-errors.json`)은 `after_key = ux.global_launch.01.birth_place_input` 이다. 골든이 이긴다. 지금 자리(칸 목록 끝)를 유지한다(A6).
  - 영어 문구. `epic-20261104-forms.json` 의 en 값 다섯은 정본(UXDR-0013)을 읽을 수 없어 기존 en 문구에서 옮긴 초안이다(A7). 승인자가 한 번 읽어 주길 바란다.
  - 인수 경로 밖 갱신. `test/acceptance/seo-geo-aeo/__golden__/private-invite.ko.html` 이 초대 화면 HTML 전체를 스냅숏으로 비교하고 지금 green 이다. 이 task 가 끝나면 어긋난다. 이 task 는 인수 경로를 못 고치므로 PR 본문에 깨진 시험으로 적고 갱신은 따로 맡긴다(미결 사안 표).
- 남은 위험: 만든 사람 쪽에서 쿠키 판정이 틀리면 `invite_view` 의 역할이 `guest` 로 나간다. 성공 뒤 브라우저 이동(`location.assign`) 동안 폼의 대기 표시를 5초까지 유지하는 방식이 새로 생긴다. 처리방침 링크 44px 와 본문 크기 글은 클래스로만 정해지고 자동 TC 가 보지 않는다(S5 대비·첫 화면 검사 몫). `verify_gate_mapping.py` 는 `GATE_MAPPING=skipped`(사유: task 의 V 줄이 `V1 [static]:` 꼴이라 스크립트의 `V{n}:` 정규식에 안 맞는다)를 냈다. 판정을 못 한 것이라 통과로 세지 않고 V1~V5 가 4절에 모두 있고 게이트 값이 unit·widget·integration·static 뿐임을 손으로 확인했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `private-invite.ko.html`(seo-geo-aeo 골든)이 이 task 의 초대 화면 변경으로 어긋난다 | 오케스트레이터·QA(인수 경로 소유자)와 TASK-0a N절 「깨지는 다른 에픽 인수 시험」 목록 | 이 task 머지 뒤 `corepack pnpm test test/acceptance/seo-geo-aeo/golden-private -u` 로 갱신할 task 를 정한다. 이 task PR 본문에 「CIC-0002 에서 이 시험이 red 가 되며 CIC-0001 머지 기준에는 영향 없음」을 적는다 |

## 1. 가정·전제

- A1: BLOCKED 가 아니라는 판정은 맨 앞 문단의 근거(초대 아이디 = 결과 아이디)다. TASK-0a 대응표 원문은 다른 task 파일이라 읽지 못했다. 스텁 머리 주석(`invite-role.ts`)과 코드 두 곳으로 확인했다.
- A2: 서버 액션 이름 `createMatch` 를 유지하고 반환 꼴만 `{ ok: true; matchPath } | { ok: false; state: FormState }` 로 바꾼다. 다른 에픽 인수 시험 열한 곳이 `vi.mock("@/app/actions", () => ({ ... createMatch: async () => undefined }))` 로 이 이름을 대체한다. 새 이름을 만들면 초대 페이지를 그리는 시험이 「mock 에 export 없음」으로 던진다. `createMatch` 를 부르는 곳은 초대 페이지 하나다. `submitMatch`(`lib/birth-submit.ts`)는 그대로 두고 `createReading`(생년월일 폼)은 redirect 를 유지한다(non-goal).
- A3: 옛 Key 보존 방식. form 은 페이지가 `<div data-ux-key="ux.global_launch.01.birth_form">`(초대는 `03.partner_form`)으로 감싼다. 새 Key 는 `<form>` 자체에 단다. 생년월일 칸은 바깥 div 에 `birth_field` 를 두고 안쪽 div 에 옛 `birth_date_input`(초대는 `partner_birth_input`)을 둔다. 제출 버튼은 새 Key 를 버튼에 달고 옛 Key 를 버튼 안 글자 span 에 둔다. `privacy_notice` 의 `nextElementSibling` 이 버튼이어야 해서 래퍼를 못 둔다. 근거는 `english-pages.test.ts`(Key 존재와 글 포함) · `home-dashboard.test.tsx`(`intent_form` 안 GL form) · 골든 `after_key`·`own_key` 다.
- A4: 안내 전문 `privacy_notice` 는 `ul` 요소 자체에 Key 를 단다. 항목은 `ui.birth.privacyNote`(생년월일·초대 둘 다 같은 글)를 문장 끝 부호(`.`·`!`·`?`) 뒤 공백으로 나눈다. TASK-4 가 값을 해요체로 바꿔도 문장 수만 달라지고 구조는 같다. 폼 안 자식 순서는 (초대만 h2) → 요약 → 생년월일 칸 → 나머지 칸 → 오류 `<p>`(있을 때) → `privacy_notice` → 제출 버튼 → 숨은 `input` → 대기 표시(`LoadingScreen`)다. 숨은 `input`(`locale`·`inviterId`·시작 표시)과 대기 표시를 제출 버튼 뒤로 옮긴다. brief 가 요약을 「폼의 첫 자식」으로 적었고 `nextElementSibling` 규칙이 있다.
- A5: 받은 사람 초대 화면은 제목(h1) → 리드 → 폼(h2 「내 생년월일」이 폼 안 첫 자식) → 「궁합을 이렇게 봐요」 카드다. 만든 사람은 제목 → 리드 → `send_link_box` → 「궁합을 이렇게 봐요」 → 폼(h2 「상대 생년월일」)이다. `howTitle` 카드는 지금 그대로 `howTo` 로 넘긴다. 새 라우트·모달·시트를 만드는 task 가 아니라 기존 라우트 안 배치 변경이라 컨테이너 대안 비교는 해당 없다.
- A6: 생년월일 화면 폼 칸 순서는 생년월일 → 성별 → 달력 → 태어난 시간 → 출생지 → 닉네임이다(brief: 지금 칸·순서 그대로 닉네임만 맨 뒤). 오류 `<p>` 는 닉네임 칸 뒤 `privacy_notice` 앞이다. 그 앞에서 Key 가 달린 마지막 요소가 출생지 칸(GL `birth_place_input`)이어야 골든 `after_key` 가 같다. 닉네임 칸에는 Key 를 달지 않는다.
- A7: en 문구 초안(`epic-20261104-forms.json`). `formPrivacy.summary` 「What you enter is used to show your result and is stored on servers outside Korea for 3 years.」 · `policyLink` 「Privacy Policy」 · `invite.formTitleGuest` 「Your date of birth」 · `formTitleOwner` 「Partner's date of birth」(지금 en `partnerTitle` 과 같은 말) · `loading` 「Loading the invitation」. ko 는 `context/TASK-0d.md` 4절 글자 그대로다.
- A8: `getInviteFormMessages(locale).submit` 은 새 사전 키를 만들지 않고 `getMessages(locale).ui.invite.submit`(ko 「궁합 보기」)에서 읽는다. brief 가 「지금 버튼 이름을 쓴다」고 했다. 같은 글이 두 군데 있으면 TASK-4 가 한쪽만 고칠 수 있다.
- A9: 보낼 링크 주소 표시는 서버에서 `requestOrigin()`(`lib/typeArt.ts`)과 `publicPath(locale, '/invite/' + id)` 로 만든 문자열을 `SendLinkBox` 의 `url` 로 넘긴다. 복사·공유 동작은 `InviteLink` 가 지금처럼 `window.location.origin` 으로 만든 주소를 쓴다(동작 그대로).
- A10: `InviteFormClient` 는 `children` 으로 받은 `BirthForm` 에 제출 동작을 React context 로 건넨다. 서버 컴포넌트가 만든 요소에는 함수를 prop 으로 못 넘기고 `cloneElement` 는 서버 요소에 안전하지 않다. 성공이면 `trackEventThen('invite_submit', { role }, () => location.assign(matchPath))` 를 부른 뒤 5초 대기로 반환한다(이동 중에 폼이 다시 켜지는 것을 막는다. bfcache 복귀 때는 타이머가 풀려 대기 표시가 남지 않는다). 검증 실패는 `{ ok: false, state }` 로 돌려 `BirthForm` 의 오류 처리(틀린 칸을 비우고 포커스)를 지금 그대로 탄다. 저장소 오류는 지금처럼 던져 오류 경계로 간다(골든 `crashed: true`·`display: null`).
- A11: 인수 시험 현황(2026-11-13 epic root 에서 실행). V2 `task2-forms` 14건 모두 red(문구 사전 네 칸이 빈 문자열이고 `privacy_summary`·`02.birth_form` Key 가 없으며 `roleOf` 가 늘 `guest`). V3 `task2-forms-golden` 17건 green(`baseline: green`이라 계속 green 이어야 한다). V4 `task2-invite-events` 2건 red(`assertInviteCopy` 에서 멈춘다). 이 task 가 채울 심볼은 `getInviteRoleCheck().roleOf` · `getInviteFormMessages`(`submit` 포함) · `getFormPrivacyMessages`(값만) · `privacyPolicyHref` · `PrivacySummary` · `SendLinkBox` · `InvitePageBody` · `InviteFormClient` 이다. `birthPageElement`·`invitePageElement`·`submitBirthFormForTest`·`submitInviteFormForTest` 는 이미 운영 페이지와 `submitReading`/`submitMatch` 위에 서 있어 고칠 것이 없다(주석 한 줄만 맞춘다).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/i18n/epic-20261104-forms.json` | 수정 | ko·en 값 다섯(`formPrivacy.*` · `invite.formTitleGuest/Owner/loading`)이 빈 문자열이다 | read |
| `apps/web/server/invite/invite-role.ts` | 수정 | `roleOf` 가 늘 `guest` 다. `getCreatorCheck().isCreator` 로 소유를 검증하고 예외·null 쿠키·아이디 없음은 `guest` | read |
| `apps/web/server/invite/__tests__/invite-role.test.ts` | 신규 | 판정 순서·null 빈값 결함 종류(소유 쿠키·null·예외·아이디 없음) 단위 시험 | read |
| `apps/web/components/forms/PrivacySummary.tsx` | 수정 | `PrivacySummary` 본문과 `privacyPolicyHref`(스텁이 빈 문자열). 안내 전문 `PrivacyNotice`·`splitNoticeSentences`·Key 도우미 추가 | read |
| `apps/web/components/forms/__tests__/privacy-summary.test.tsx` | 신규 | 문장 나누기 경계(빈 문장·끝 부호 없음)와 요약·전문 Key·링크 렌더 | read |
| `apps/web/components/BirthForm.tsx` | 수정 | 칸 순서(생년월일 첫째·닉네임 맨 뒤) · `heading`·`summary`·`notice` 슬롯 · 새 Key · 제출 글자 span · 숨은 칸과 대기 표시를 뒤로 · 주입된 제출 동작 | qmd, read |
| `apps/web/components/start-intent/BirthIntentNotice.tsx` | 수정 | 시작 표시에서 `rounded-xl border bg-card px-4 py-3` 를 걷는다(Key·문구 그대로) | qmd, read |
| `apps/web/app/[locale]/birth/page.tsx` | 수정 | `STEP 1` 눈썹 · `hints` 카드 셋 · 옛 개인정보 상자 삭제. 요약·전문·새 Key 연결 | qmd, read |
| `apps/web/app/actions.ts` | 수정 | `createMatch` 를 `{ ok, matchPath }` 또는 `{ ok: false, state }` 반환으로. redirect 제거 | qmd, read |
| `apps/web/components/invite/InviteFormClient.tsx` | 수정 | 스텁(빈 Fragment). 제출 동작 context 와 `invite_submit` 뒤 `location.assign` | read |
| `apps/web/components/invite/__tests__/invite-form-client.test.tsx` | 신규 | 화면 동작 판정(성공은 이벤트 뒤 이동 · 실패는 이벤트 없음 · 던지면 전파) | read |
| `apps/web/components/invite/InvitePageBody.tsx` | 수정 | 스텁. 역할별 배치와 `invite_view`. `getInviteFormMessages.submit` 채움 | read |
| `apps/web/components/invite/SendLinkBox.tsx` | 수정 | 스텁. `send_link_box` 상자(이름·주소·children) | read |
| `apps/web/components/InviteLink.tsx` | 수정 | 바깥 카드·제목·본문 줄을 걷고 버튼 한 쌍에 `send_link_share`·`send_link_copy` Key. 공유·복사 동작은 그대로 | qmd, read |
| `apps/web/app/[locale]/invite/[id]/page.tsx` | 수정 | 역할 판정과 새 배치 · 옛 eyebrow·`partnerLead`·`thin-rule`·개인정보 상자 삭제 · 새 Key·옛 Key 이중 | qmd, read |
| `apps/web/test-support/epic-20261104/forms.ts` | 수정 | 주석만. 두 제출 함수가 같은 `submitReading`·`submitMatch` 를 부른다는 설명을 `createMatch` 변경에 맞춘다 | read |

**손대지 말 것**: `apps/web/i18n/ko/ui.json`·`en/ui.json` 의 `birth.*`·`invite.*`·`inviteLink.*` 값과 사라지는 키(`hints`·`eyebrow`·`partnerTitle`·`partnerLead`·`privacyNote`·`privacyLink`) 정리는 TASK-4 몫이라 값도 키도 그대로 둔다. `lib/birth-submit.ts`(`submitReading`·`submitMatch`) · `lib/parse.ts` · 입력 칸 `name`·검증 · `BirthPlaceField` · `LoadingScreen` · `InviteLink` 의 공유·복사 동작 · `createReading` 의 redirect · 새 쿠키 · 저장 구조 · `package.json` · 인수 시험 경로(`test/acceptance`·`integration_test/acceptance`) · `loading.tsx`(TASK-6) · `scripts/smoke.mjs`(5절에 수정 0 근거).

## 3. Commit 로드맵

각 batch 는 commit 하나다. 화면 batch(opus)는 2·3·4·5 이고 비화면 batch 는 1 이다. 검증 명령은 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261104` 이고 batch 중간에는 `--only <시험 파일>` 을 붙인다. 인수 시험은 `corepack pnpm test <경로>` 를 맨 명령으로 돌린다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 (비화면) | 문구 사전·처리방침 주소·초대 역할 판정을 채운다 | `apps/web/i18n/epic-20261104-forms.json` · `apps/web/server/invite/invite-role.ts` · `apps/web/server/invite/__tests__/invite-role.test.ts` · `apps/web/components/forms/PrivacySummary.tsx`(`privacyPolicyHref` 만) · `apps/web/components/invite/InvitePageBody.tsx`(`getInviteFormMessages.submit` 만) | `--only apps/web/server/invite/__tests__/invite-role.test.ts` 와 `--only apps/web/test-support/__tests__/adr-0029-exports.test.ts`. 인수는 `corepack pnpm test integration_test/acceptance/epic-20261104/task2-forms -t "소유 쿠키가 있으면 owner"` 가 green(나머지 13건은 아직 red) |
| 2 (화면) | 개인정보 요약과 안내 전문을 놓고 생년월일 화면의 안내 카드·눈썹을 지운다 | `apps/web/components/forms/PrivacySummary.tsx` · `apps/web/components/forms/__tests__/privacy-summary.test.tsx` · `apps/web/components/BirthForm.tsx`(슬롯·새 Key·옛 Key 이중·숨은 칸 뒤로) · `apps/web/app/[locale]/birth/page.tsx` | `--only apps/web/components/forms/__tests__/privacy-summary.test.tsx`. 인수는 `task2-forms -t "TC-epic-20261104-024"` 의 생년월일 화면 네 건(둘 × ko·en) green 과 `task2-forms-golden` 17건 green 유지. `rg -n "STEP 1" apps/web/app/\[locale\]/birth/page.tsx` 가 0줄 |
| 3 (화면) | 생년월일 칸을 첫 칸으로 닉네임을 맨 뒤로 옮기고 시작 표시의 테두리를 걷는다 | `apps/web/components/BirthForm.tsx`(칸 순서·`birth_field` Key) · `apps/web/components/start-intent/BirthIntentNotice.tsx` | 인수는 `task2-forms -t "TC-epic-20261104-025"` 네 건 green · `task2-forms-golden` 17건 green 유지 · `corepack pnpm test integration_test/acceptance/epic-20261102/start-intent` 와 `corepack pnpm test test/acceptance/epic-20261102/home-dashboard` 회귀 없음. 375·1280 폭 화면을 찍는다 |
| 4 (화면) | 초대 제출 처리기가 궁합 주소를 돌려주고 브라우저가 `invite_submit` 뒤 이동한다 | `apps/web/app/actions.ts` · `apps/web/components/BirthForm.tsx`(주입된 동작) · `apps/web/components/invite/InviteFormClient.tsx` · `apps/web/components/invite/__tests__/invite-form-client.test.tsx` · `apps/web/app/[locale]/invite/[id]/page.tsx`(역할 판정과 `InviteFormClient` 감싸기만. 보이는 배치는 그대로) | `--only apps/web/components/invite/__tests__/invite-form-client.test.tsx`. 인수는 `task2-forms-golden` 17건 green 유지(오류 표시와 `crashed` 보존). `task2-invite-events` 는 `invite_view` 때문에 아직 red 가 정상 |
| 5 (화면) | 초대 화면을 역할별 배치로 그리고 `invite_view` 를 보낸다 | `apps/web/components/invite/InvitePageBody.tsx` · `apps/web/components/invite/SendLinkBox.tsx` · `apps/web/components/InviteLink.tsx` · `apps/web/app/[locale]/invite/[id]/page.tsx` · `apps/web/test-support/epic-20261104/forms.ts`(주석만) | 인수는 `task2-forms` 14건 · `task2-forms-golden` 17건 · `task2-invite-events` 2건 모두 green. 회귀는 `corepack pnpm test integration_test/acceptance/global-launch/english-pages` green. 끝에 게이트 전체 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261104`. 375·1280 폭 화면을 받은 사람·만든 사람 각각 찍어 PR 본문에 붙인다 |

batch 상세(워커가 놓치기 쉬운 곳만 적는다).

- Batch 1: `roleOf` 는 `inviterResultId` 가 비면 `guest` 이고 아니면 `try { (await getCreatorCheck().isCreator(id, cookieHeader)) ? 'owner' : 'guest' } catch { 'guest' }` 다. `getCreatorCheck` 를 모듈 이름 그대로 부른다(인수 시험이 `vi.spyOn(creatorCheck, 'getCreatorCheck')` 로 바꾼다). 단위 시험에는 `vi.mock('server-only')` 를 둔다. `privacyPolicyHref(locale)` 는 `publicPath(locale, '/legal/' + PRIVACY_SLUG)` 이고 `PRIVACY_SLUG` 는 `@/i18n/legal/editions` 의 기존 상수다(ADR 이름 `PRIVACY_POLICY_SLUG` 와 다르다). en 문구는 A7 이다.
- Batch 2: `PrivacySummary` 는 `<p data-ux-key=ux.epic_20261104.<screen>.privacy_summary>` 안에 `next/link` 로 `privacy_policy_link` 를 둔다(16px muted 글 · 링크는 gold-soft 700 밑줄 `inline-flex min-h-11 items-center` · 테두리·바탕 없음). `PrivacyNotice` 는 `ul`(Key `privacy_notice` · 16px · 상자 클래스 없음)이고 `splitNoticeSentences(text)` 는 빈 조각을 버린다. 페이지는 `asAppLocale(locale)` 이 null 이면 요약 문구를 ko 폴백으로 쓰고 링크는 기존 `localePath(locale, '/legal/privacy')` 로 둔다(ko·en 밖 로캘은 지금 켜져 있지 않다). 폼 GL 래퍼 div 는 `intent_form` 안에서 `<form>` 을 감싼다.
- Batch 3: 생년월일 칸 바깥 div 에 `birth_field` 를 두고 안쪽 div 에 옛 `date` Key 를 둔다. 닉네임 블록은 `BirthPlaceField` 뒤로 옮기고 오류 `<p>` 는 그 뒤에 둔다. 칸 `name`·`id`·`htmlFor`·`aria-*` 는 바꾸지 않는다. `BirthIntentNotice` 는 `mt-6` 만 남기고 글자 클래스는 그대로 둔다.
- Batch 4: `createMatch(formData)` 는 `submitMatch` 결과로 `{ ok: true, matchPath: submitted.path }` 또는 `{ ok: false, state: { error, errorField } }` 를 돌려준다. `InviteFormClient` 가 내보내는 context 와 `useInjectedFormAction()` 은 같은 파일에 둔다. `BirthForm` 은 `action` 을 선택 prop 으로 받아 `props.action ?? injected` 를 쓰고 둘 다 없으면 던진다. 초대 페이지는 이 batch 에서 `<InviteFormClient role submit={createMatch}>` 로 지금 `BirthForm` 을 감싼다. `role` 은 `getInviteRoleCheck().roleOf({ inviteId: id, inviterResultId: id }, await readRequestCookieHeader())` 로 구한다. 배치는 batch 5 에서 바꾼다.
- Batch 5: `InvitePageBody` 는 동기 서버 컴포넌트다(인수 시험이 jsdom 에서 그대로 `render` 한다). `TrackOnMount event="invite_view" params={{ role }}` 를 안에 둔다. `h2 data-ux-key=ux.epic_20261104.06.form_title` 은 폼 안 첫 자식이다(`BirthForm heading`). `SendLinkBox` 는 `card` 클래스 상자(Key `send_link_box`)이고 이름은 `ui.inviteLink.title` 이다. 주소 줄 뒤 `div.flex` 안에 `InviteLink` 의 버튼 한 쌍이 들어간다. `InviteLink` 는 `copy`·`share` 의 `useI18n` 문구와 `aria-live="polite"` 복사 표시를 그대로 가진다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 5 | static | 게이트 래퍼 전체(`gate_verify.sh --base origin/epic/epic-20261104`)가 CIC-0001 명령 다섯을 이 순서로 돌려 모두 0 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). |
| V2 | 1 | unit | `invite-role.test.ts`: 소유 쿠키는 owner · 쿠키 null · `isCreator` throw · 아이디 없음 · 다른 결과 쿠키는 guest 이고 throw 하지 않음 | `corepack pnpm test integration_test/acceptance/epic-20261104/task2-forms` 에서 TC-epic-20261104-022·023·024·025 가 통과한다(받은 사람 배치·만든 사람 배치·역할 판정, 개인정보 요약과 전문 자리, 생년월일 첫 칸). |
| V2 | 2 | unit | `privacy-summary.test.tsx`: `splitNoticeSentences` 의 빈 글·끝 부호 없는 글·연속 공백. `PrivacyNotice` 가 `ul` 에 `li` 를 내고 상자 클래스가 없음 | 위 V2 문구와 같다. |
| V2 | 2·3·5 | integration | `task2-forms.test.ts` 14건. 024 생년월일 화면 네 건은 batch 2 · 025 네 건은 batch 3 · 024 초대 둘과 022·023 네 건은 batch 5 | `corepack pnpm test integration_test/acceptance/epic-20261104/task2-forms` 에서 TC-epic-20261104-022·023·024·025 가 통과한다(받은 사람 배치·만든 사람 배치·역할 판정, 개인정보 요약과 전문 자리, 생년월일 첫 칸). |
| V3 | 2·3·4·5 | widget | `task2-forms-golden.test.tsx` 17건(jsdom 렌더와 골든 JSON 비교). 매 batch 에서 green 유지를 본다. 칸 이름 목록 · 서버가 받은 칸 · 오류 자리와 `crashed` 가 골든과 같다 | `corepack pnpm test test/acceptance/epic-20261104/task2-forms-golden` 에서 TC-epic-20261104-026·027 이 통과한다(보내는 칸 이름 목록과 오류 표시가 골든과 같다, `baseline: green` 보존). |
| V4 | 4 | widget | `invite-form-client.test.tsx`: 성공이면 `trackEventThen('invite_submit', { role })` 이 `location.assign` 보다 먼저 · `{ ok: false }` 이면 이벤트 없음 · `submit` 이 던지면 전파 | `corepack pnpm test test/acceptance/epic-20261104/task2-invite-events` 에서 TC-epic-20261104-041 이 통과한다(`invite_view`·`invite_submit` 역할 값, 제출 이벤트가 이동보다 먼저). |
| V4 | 5 | widget | `task2-invite-events.test.tsx` 2건. 받은 사람은 `invite_view` guest 1건 · 잘못된 제출 뒤 `invite_submit` 0건 · 맞는 제출 뒤 guest 1건 다음 이동. 만든 사람은 `invite_view` owner 1건. 매개변수 키는 `role` 하나 | 위 V4 문구와 같다. |
| V5 | 2·5 | static | batch 2 에서 `rg -n "STEP 1" apps/web/app/\[locale\]/birth/page.tsx` 가 0줄. batch 5 에서 `git diff --name-only origin/epic/epic-20261104...HEAD` 가 `apps/web/**`·`scripts/smoke.mjs`·`.planning/epics/epic-20261104/impl/TASK-2.md` 안에만 있음 | `rg -n "STEP 1" apps/web/app/\[locale\]/birth/page.tsx` 가 0줄이다. `git diff --name-only origin/epic/epic-20261104...HEAD` 가 `apps/web/**`·`scripts/smoke.mjs` 와 이 task 의 구현 문서 밖의 경로를 내지 않는다. |

## 5. 리스크·트레이드오프

- 리스크(공용 심볼 fan-in): `graphify explain` 결과가 stale 이라 줄 번호가 달라서 Grep 으로 맞췄다.
  - `BirthForm` 호출은 2곳이다(`app/[locale]/birth/page.tsx` · `app/[locale]/invite/[id]/page.tsx`). 대조군으로 같은 질의의 `jsx_uses` 가 두 페이지를 정확히 냈고 Grep 도 같았다. 5곳 이하라 분할하지 않는다. `action` 을 선택 prop 으로 바꾸고 새 prop 은 모두 선택이라 두 페이지가 batch 2·3 중간에도 컴파일된다.
  - `InviteLink` 호출은 1곳이고 `createMatch` 호출도 1곳(초대 페이지)이다. 다른 에픽 인수 시험 열한 곳이 `createMatch` 이름만 대체한다(반환 꼴은 읽지 않는다. A2).
  - `InviteFormClient`·`InvitePageBody`·`SendLinkBox`·`PrivacySummary` 는 TASK-0a 스텁이 만든 새 심볼로 호출이 이 task 안뿐이다(graphify skip 사유: 신규·내부 심볼).
- 리스크: 옛 Key 이중 장치가 래퍼 div 하나와 span 하나를 더한다. 접근성 트리와 `space-y` 간격에 영향이 없는지 batch 3·5 의 화면 캡처로 본다.
- 리스크: 폼 안 자식 순서가 바뀌면 `space-y-6` 간격과 Tab 순서가 DOM 순서를 따라 바뀐다. 생년월일 칸이 첫째라 입력 흐름은 짧아진다. 숨은 칸 이동은 `FormData` 에 영향이 없다(골든 `form_fields`·`server_fields` 가 지킨다).
- 리스크: 성공 뒤 5초 대기. 이동이 막히면 5초 뒤 폼이 다시 켜지고 같은 값을 다시 제출할 수 있다. 서버는 제출마다 새 궁합 행을 만드는 지금 동작 그대로다(서버 처리는 non-goal).
- 리스크(다른 에픽 인수 시험): `private-invite.ko.html` 전체 스냅숏이 어긋난다(미결 사안 표). `english-pages.test.ts`(en 입력·초대 화면의 Key 존재·글 포함·한글 0)는 옛 Key 이중 장치와 en 문구가 맞으면 유지된다. `home-dashboard.test.tsx`(`intent_form` 안 GL form)와 `start-intent.test.ts`(`intent_form` 안 `form` · 숨은 `start` 칸)도 유지된다. 세 시험은 batch 3·5 에서 회귀로 돌린다.
- 리스크: en 입력·초대 화면은 한글 0 이어야 한다. `formPrivacy`·`invite` 의 en 값과 새 컴포넌트에 한글 리터럴이 없어야 한다(`english-pages` 가 본다).
- 리스크(`scripts/smoke.mjs` 영향 0 확인): 초대 단계(405~418줄)는 `궁합 보러 가기` 링크 → `input[name=nickname|date|time]` 채움 → `궁합 보기|계산하는 중` 버튼 순이고 Key 와 옛 문장 단언이 없다. 만든 사람 배치에서도 폼이 펼친 채라 그대로 선다. 602~604줄의 `form.first()` 단언(초대 폼 안에 「성별을 골라야 열 수 있」 없음)도 첫 `form` 이 초대 폼 그대로라 유지된다. 그래서 smoke 는 수정하지 않는다.
- 대응: 매 batch 끝에 `task2-forms-golden`(`baseline: green`)을 돌린다. 화면 batch 3·5 끝에 `ui-quality.md` 5절 순서로 375·1280 폭을 한 번 찍어 PR 본문에 붙이고 가로 넘침 0 과 첫 로드 `scrollY` 0 을 본다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 부분 충족 · unit apps/web/server/invite/__tests__/invite-role.test.ts 5건 green(역할 판정 몫). 래퍼 `GATE_PARTIAL_RESULT=green checks=1 sha=f95eac4d files=2`(`--only` 로 invite-role.test.ts 와 adr-0029-exports.test.ts). 인수 `task2-forms` 14건 중 1건(TC-023 「소유 쿠키가 있으면 owner」) green · 13건 red 는 batch 2·3·5 몫이라 예상대로. V2 의 나머지·V1·V3·V4·V5 는 이 batch 배정이 아니다 | skip: 시그니처·이름이 바뀐 공용 export 없음(스텁 본문 채우기만, 심볼은 TASK-0a 스텁이 만든 새 심볼이고 호출은 이 task 안뿐). graphify MCP 는 worktree 에서 막힘 | `roleOf` 본문을 스텁(늘 guest)으로 되돌리면 「소유 쿠키가 있으면 만든 사람이다」 red(`expected 'guest' to be 'owner'`, `GATE_PARTIAL_RESULT=red`). try/catch 를 걷으면 「소유 확인이 던져도 …」 red(`소유 확인 실패` 전파). 둘 다 되돌려 green 확인 | - 테스트: apps/web/server/invite/__tests__/invite-role.test.ts ← V2 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 3·화면 동작 1<br>- 테스트 이름: 제목 5개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응(만든 사람 양성 1 · 다른 결과 쿠키 · 쿠키 null · 소유 확인 던짐 · 결과 아이디 없음). 모킹은 소유 확인 던짐 한 건의 `getCreatorCheck` 하나뿐이고 나머지는 실제 서명 쿠키<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 부분 충족 · unit apps/web/components/forms/__tests__/privacy-summary.test.tsx 5건 green(`GATE_PARTIAL_RESULT=green checks=1 sha=def4a9d7 files=1`) · integration `task2-forms` 14건 중 TC-024 생년월일 화면 네 건(ko·en × 시작 표시 없음·궁합) green, 함께 TC-023 역할 판정 1건 green, 나머지 9건(022 둘·023 배치·024 초대 둘·025 넷)은 batch 3·5 몫이라 예상대로 red. V3 충족 · widget `task2-forms-golden` 17건 green 유지. V5 batch 2 몫 충족 · static Grep 으로 `apps/web/app/[locale]/birth/page.tsx` 의 "STEP 1" 0줄. 전체 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=def4a9d7 tree=3e568967bcb45d3057bffa0d2ac1753be670c57a tests=unset` | skip: worktree 에 graphify 그래프가 없다(`graphify explain` 이 graph.json 없음, MCP 는 worktree 에서 막힘). `BirthForm` props 를 선택 prop 셋(`heading`·`summary`·`notice`)과 `uxKeys.submitText` 로 늘렸다. 시그니처 호환이고 호출처는 2곳(생년월일·초대 페이지, 5절과 단일 파일 Grep 으로 확인). 초대 페이지는 고치지 않아도 그대로 컴파일된다(전체 게이트 typecheck green). `PrivacyNotice`·`splitNoticeSentences`·`formUxKey` 는 새 심볼이다 | 변이 둘. (1) 빈 조각 거르기를 빼고 공백 한 칸에서만 나누고 목록에 `border` 를 달면 「빈 글」·「여러 칸 공백」·「상자가 아닌 목록」 3건 red. (2) 끝 부호로 끝난 조각만 남기고 요약에 `bg-*` 를 달면 「끝 부호 없는 마지막 문장」·「요약 안 처리방침 링크」 2건 red. 둘 다 되돌려 5건 green 확인 | - 테스트: apps/web/components/forms/__tests__/privacy-summary.test.tsx ← V2 — 케이스 5개 / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 2<br>- 테스트 이름: 제목 5개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응(빈 글 · 여러 칸 공백과 줄바꿈 · 끝 부호 없는 마지막 문장 · 안내 전문이 상자 없는 목록 · 요약이 상자 없이 처리방침 링크를 품음). 모킹 0개<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 batch 3 몫 충족 · integration `task2-forms` TC-025 네 건(ko·en × 시작 표시 없음·궁합) green, 14건 중 9건 green이고 남은 5건(022 둘·023 배치·024 초대 둘)은 초대 화면이라 batch 5 몫. V3 충족 · widget `task2-forms-golden` 17건 green 유지(오류 표시 `after_key` 가 출생지 칸 그대로). 회귀: `epic-20261102/start-intent` 3건 · `epic-20261102/home-dashboard` 7건 · `global-launch` 20파일 84건 모두 green. 전체 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=792443cd tree=3a069bff65a67c2e75bb3bc25ed9f7dfa3c1c0e3 tests=unset`. 화면 `WEB_SHOT_RESULT=ok shots=3`(/ko/birth 375·1280·375 dark 모두 HTTP 200 · 가로 넘침 0 · scrollY 0 · 콘솔 0) | skip: worktree 에 graphify 그래프가 없다. `BirthForm` 의 `uxKeys` 에 선택 칸 `field` 하나를 더했다. 호출처 2곳 그대로이고 초대 페이지는 넘기지 않아 바깥 div 에 Key 가 없다 | 새 단위 시험 없음(아래 테스트 칸). 인수 TC-025 는 이 batch 전 커밋(792443cd)에서 네 건 모두 `02.birth_field` 없음으로 red 였고 이 batch 뒤 green | - 테스트: 미작성 — 칸 순서와 시작 표시 테두리 걷기는 판정이 아니라 마크업 순서·클래스 변경이다. 결함 종류 다섯 가운데 새로 쓰거나 고친 것이 없고 순서는 인수 TC-025, 칸 이름·오류 자리는 골든 TC-026·027 이 이미 본다<br>- 테스트 이름: 해당 없음(새 제목 0개)<br>- 케이스 판단: 해당 없음<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | V4 batch 4 몫 충족 · widget apps/web/components/invite/__tests__/invite-form-client.test.tsx 3건 green(`GATE_PARTIAL_RESULT=green checks=1 sha=53da11f1 files=1`). V3 충족 · widget `task2-forms-golden` 17건 green 유지(저장소 오류 `crashed` 두 건 포함). `task2-invite-events` 2건은 `invite_view` 호출 0건으로 red 이고 batch 5 몫이라 예상대로. 전체 게이트도 돌려 `GATE_VERIFY_RESULT=green checks=5 sha=53da11f1 tree=2d40a076a0fc43985702a3a8c56002af25527a37 tests=unset` | skip: worktree 에 graphify 그래프가 없다. 공용 심볼 변경은 셋이다. `createMatch` 는 이름 그대로 두고 인자(`_prev` 제거)와 반환 꼴을 바꿨다. 호출처는 초대 페이지 1곳이고 다른 에픽 인수 시험은 이름만 대체한다(A2, 5절). `BirthForm` 의 `action` 을 선택 prop 으로 바꿨다(호출처 2곳, 생년월일 페이지는 그대로 넘긴다). `InviteFormClientProps.submit` 의 실패 `state` 를 `unknown` 에서 `FormState` 로 좁혔고 `useInjectedFormAction` 은 새 심볼이다. 전체 게이트 typecheck green | 변이 셋을 한 번에 넣어 3건 모두 red(`GATE_PARTIAL_RESULT=red`). (1) 이동을 이벤트보다 먼저 하면 「맞는 제출이면…」 red. (2) 실패에서도 이동하면 「입력이 틀린 제출이면…」 red. (3) 처리기 오류를 잡아 `{}` 를 돌려주면 「저장소 오류로…」 red(`promise resolved "{}" instead of rejecting`). 되돌려 3건 green 확인 | - 테스트: apps/web/components/invite/__tests__/invite-form-client.test.tsx ← V4 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 2<br>- 테스트 이름: 제목 3개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응(이벤트 뒤 이동 순서 · 틀린 입력은 이동 없이 오류 상태 · 처리기 오류는 이동 없이 전파). 실패 두 건의 「이동 없음」은 성공 건이 양성 대조다. 대체한 협력자는 분석 전송 모듈과 전역 `location` 2개이고 제출 처리기는 prop 입력이다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 충족 · static 전체 게이트(마지막 커밋 0a0086ac 뒤 메인 세션이 다시 돌림 `GATE_VERIFY_RESULT=green checks=5 sha=0a0086ac tree=6b76ffb9a72e6db0741c1ac34e67c4a215b3ecb7 tests=unset`, 워커 판 `GATE_VERIFY_RESULT=green checks=5 sha=1a49177d tree=466bc5585621a95ae2b003f5a576a018b1a31099 tests=unset`)(설치·단위·typecheck·lint·build). V2 충족 · integration `task2-forms` 14건 모두 green(022 둘·023 둘·024 여섯·025 넷). V3 충족 · widget `task2-forms-golden` 17건 green. V4 충족 · widget `task2-invite-events` 2건 green(받은 사람 guest 보기·제출, 만든 사람 owner 보기). V5 batch 5 몫은 커밋 뒤 `git diff --name-only origin/epic/epic-20261104...HEAD` 로 확인(apps/web/** 와 이 구현 문서뿐). 회귀: `integration_test/acceptance/global-launch` 20파일 84건 · `integration_test/acceptance/epic-20261102`+`test/acceptance/epic-20261102` 20파일 117건 모두 green. `test/acceptance/seo-geo-aeo` 는 116건 green · 1건 red(`golden-private.test.ts` TC-seo-geo-aeo-010 의 세 번째 스냅숏, 초대 HTML 이 바뀐 예상된 어긋남으로 미결 사안 표 그대로). `scripts/smoke.mjs` 는 초대 단계에 Key·옛 문장 단언이 없어 고치지 않았다. 화면 `WEB_SHOT_RESULT=ok shots=3`(/ko/invite 받은 사람 375·1280·375 dark 모두 HTTP 200 · 가로 넘침 0 · scrollY 0 · 콘솔 0). 만든 사람 화면은 소유 쿠키가 필요해 찍지 못했다(미확인) | skip: worktree 에 graphify 그래프가 없다. `InviteLink` props 는 그대로이고 바깥 카드를 걷어 버튼 한 쌍만 낸다. 호출처는 초대 페이지 1곳(5절)이고 이 batch 에서 `SendLinkBox` 안으로 옮겼다. `InvitePageBody`·`SendLinkBox` 는 TASK-0a 스텁의 본문만 채웠고 시그니처는 그대로다 | 새 단위 시험 없음. 인수 `task2-forms` 의 022 둘·023 배치·024 초대 둘(5건)과 `task2-invite-events` 2건은 이 batch 전 커밋(1a49177d)에서 red(`invite_view` 0건 등)였고 이 batch 뒤 green | - 테스트: 미작성 — 역할별 배치와 `invite_view` 는 인수 TC-022·023·024(배치·Key 순서)와 TC-041(`invite_view` 역할 값)이 jsdom·서버 렌더로 직접 본다. 역할 판정은 batch 1 단위 시험, 제출 뒤 이동은 batch 4 단위 시험이 맡아 이 batch 가 새로 쓴 판정이 없다<br>- 테스트 이름: 해당 없음(새 제목 0개)<br>- 케이스 판단: 해당 없음<br>- 주석 문체: 직역·의인화·자리 0건 |
### 인수 시험 회귀 대조 (2026-11-13, 메인 세션)

- 방법: head(0a0086ac)와 cut base(origin/epic/epic-20261104 f95eac4d, 따로 받은 detach worktree)에서 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=json` 를 돌려 실패한 testcase 이름(`fullName`)을 견줬다.
- base 에서만 red 였다가 head 에서 green: TC-epic-20261104-022 둘 · 023 둘 · 024 여섯 · 025 넷 · 041 둘(이 task 몫 16건).
- head 에서 새로 red: `비공개 페이지 골든 TC-seo-geo-aeo-010 한국어 개인 결과·궁합·초대 페이지 HTML 이 이 에픽 전과 같고 체계 비교는 접힘 안에 있다` 하나뿐. 나머지 red 는 이름이 모두 base 에도 red 로 있다(이 에픽의 다른 task 몫 TC).

### 결정 기록: QA 소유 시험 시험 수정 요청 (TC-seo-geo-aeo-010)

- 시험: `test/acceptance/seo-geo-aeo/golden-private.test.ts` 의 세 번째 파일 스냅숏 `test/acceptance/seo-geo-aeo/__golden__/private-invite.ko.html`.
- 왜 낡았나: 그 골든은 이 에픽 전 초대 화면 HTML(폼 앞 「상대에게 보낼 링크」 상자 · 「상대방 생년월일」 제목 · 닉네임이 첫 칸 · 상자 안 개인정보 안내)을 글자 그대로 담는다. 이 task 는 ADR-0029 2.7 과 UXDR-0024(context/TASK-2.md 2절 「배치」·「폼 안 순서」)대로 받은 사람 배치를 바꿨다. 그래서 어긋남은 이 task 가 의도해 바꾼 동작의 옛 기대값이다. 같은 시험의 「체계 비교는 접힘 안」 단언과 결과·궁합 스냅숏 둘은 그대로 통과한다.
- 계획 원문 위치: `.planning/epics/epic-20261104/context/TASK-2.md` 2절(ADR-0029 2.7 배치·폼 안 순서), 4절 TC-epic-20261104-022·024.
- 탐침: `corepack pnpm test test/acceptance/seo-geo-aeo/golden-private -u` 로 그 골든만 다시 쓰면 다음 실행이 1건 green 이었다. 다시 쓴 HTML 에서 숨은 칸 `locale`·`inviterId` 가 하나씩인 것도 봤다. 탐침 변경은 `git show HEAD:` 판으로 되돌려 작업트리가 깨끗하다(커밋하지 않음).
- 요청: QA 시험 수정 task 가 이 PR 가지 위에서 골든을 `-u` 로 다시 뽑는다.

### 에픽 가지 합치기와 재대조 (2026-11-13, 재개 워커)

- 하네스가 이 PR 가지(f5ffca63)에 `origin/epic/epic-20261104`(5cde7402, 파스텔 토큰 PR #482 포함)를 합치다 충돌 셋이 났다. 병합 커밋 5418da86 으로 풀었다.
- 생년월일·초대 화면: 에픽 쪽 변경은 위 라벨(`STEP 1`·`eyebrow`)의 글자 간격뿐이었다. 이 task 는 그 라벨을 지웠으므로 이 가지 판을 남겼다.
- 초대 골든(TC-seo-geo-aeo-010): 이 가지는 시험 수정 커밋 b9fe5019 로 새 배치를, 에픽은 12ee96a8 로 파스텔 입력 칸 클래스를 각각 다시 뽑았다. 이 가지 판만 남기면 입력 칸 클래스(`border-[var(--color-border)] bg-[var(--color-card)]`, 초점·오류 테두리 `/60` 제거)에서 어긋났다. 둘을 합친 지금 렌더로 그 시험만 `-u` 로 다시 뽑아 병합 커밋에 넣었다. 이 가지 판과의 차이는 그 클래스뿐이다(word-diff 로 확인).
- 게이트: `GATE_VERIFY_RESULT=green checks=5 sha=3440b281 tree=048c8dafffa94cea638be7e3c96225f65fea0ea7 tests=unset`(골든을 덧붙이기 전 병합 커밋. 덧붙인 것은 게이트가 돌리지 않는 인수 시험 골든 한 파일이다).
- V2~V4: `task2-forms` 14건 · `task2-forms-golden` 17건 · `task2-invite-events` 2건, 합 33건 모두 green(`--no-file-parallelism`). 세 파일을 병렬로 돌린 한 회차에서는 각 파일 첫 시험의 `beforeEach`(`resetFixtureWorld`) 가 10초 hook 시간 한도를 넘겨 3건이 red 였고 순차 재실행에서 모두 green 이었다.
- 인수 전체 대조: head 1143건 중 red 77건, cut base(5cde7402, 따로 받은 detach worktree) 1143건 중 red 92건. head red 가운데 76건은 이름이 base 에도 red 로 있다(이 에픽의 다른 task 몫). 남은 1건 `TC-epic-20261104-027 받은 사람 초대 폼에 잘못된 날짜를 브라우저에서 제출하면…` 은 전체 실행 한 회차에서만 red 였고 단독·순차 실행 세 번 모두 green 이었다(부하 간헐 실패로 판단). TC-seo-geo-aeo-010 은 골든을 다시 뽑은 뒤 green 이다.

- 결정 기록 (2026-11-13, 하네스): `test/acceptance/seo-geo-aeo/__golden__/private-invite.ko.html` 은 낡았거나 테스트 계획과 달라 이 task 구현 위에서 red 였다. 엔지니어 쓰기 범위 밖이라 이 PR 에서 바꾸지 않았고 QA 시험 수정 task TASK-7(PR #475)가 테스트 계획대로 고쳐 에픽 브랜치에 머지했다. 이 브랜치에 에픽 브랜치를 합쳤고 V 판정은 합친 코드에서 다시 돈 검증 결과를 따른다 <!-- test-fix: TASK-7 -->

- 결정 기록 (2026-11-13, 하네스): `test/acceptance/seo-geo-aeo/__golden__/private-invite.ko.html` 은 낡았거나 테스트 계획과 달라 이 task 구현 위에서 red 였다. 엔지니어 쓰기 범위 밖이라 이 PR 에서 바꾸지 않았고 QA 시험 수정 task TASK-11(PR #489)가 테스트 계획대로 고쳐 에픽 브랜치에 머지했다. 이 브랜치에 에픽 브랜치를 합쳤고 V 판정은 합친 코드에서 다시 돈 검증 결과를 따른다 <!-- test-fix: TASK-11 -->

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`(폼·포커스·탭 영역) · `~/.ai-config/references/ui-quality.md`(5절 출시 전 확인). Next 16 코드는 `apps/web/node_modules/next/dist/docs/` 의 서버 액션과 `next/link` 안내를 먼저 본다.
- V2~V4 인수 시험의 epic root 실측(2026-11-13): `task2-forms` 14건 red · `task2-forms-golden` 17건 green · `task2-invite-events` 2건 red. 인수 시험은 고치지 않는다. 문구 머리 단언은 `assertInviteCopy`(`getInviteFormMessages`) 하나로 한다(INDEX 3절).
- 시험 하네스 관찰: 폼 인수 시험은 서버 액션 `createMatch` 를 직접 부르지 않고 `submitMatch` 를 부르는 `submitInviteFormForTest` 를 쓴다. `invite_submit` 은 jsdom 에서 렌더한 `InviteFormClient` 가 받은 운영 `createMatch` 를 그대로 불러 본다(TC-041).
- device_manual TC-epic-20261104-003(375×667 에서 「내 생년월일」 칸이 첫 화면 안)은 S5 에서 사람이 잰다. 받은 사람 화면은 제목·리드·폼 제목·요약(두 줄) 뒤에 첫 칸이 와서 요약이 두 줄이 되는 폭에서는 첫 화면 경계가 빠듯할 수 있다. 이 task 는 리드 위 여백을 늘리지 않는다.
- 남은 위험(task N절): 처리방침 링크 44px 와 본문 크기 글은 클래스로만 정해지고 자동 TC 가 보지 않는다. S5 대비·첫 화면 검사가 본다.
