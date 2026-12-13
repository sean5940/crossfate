# TASK-0a 사본: ADR-0060 6절 시그니처, N절 가정, 스텁 표, 확인 항목

S4a 가 워커용으로 옮긴 사본이다. 워커는 Product 저장소를 읽지 못한다. 정본은 아래 원본이다.

## 1. 원본

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0060-share-kakao-and-invite-dedupe.md | f521ebc266ac2e55fa92c24dc3059e56d926bbab |
| epics/epic-20261104-i2-redo/test-plan.md | 7bf8d0273dbbba511d7f195a68eb9129b12ea597 |
| epics/epic-20261104-i2-redo/ux/keys.md | 13ce5eebc99defe0d42fe0b64e0897bdd265c32b |

## 2. ADR-0060 6절 공개 API 시그니처 (원문)

> Source 를 이 세션에서 읽지 못해(`--restricted`) 경로는 ADR-0029·0034 에 적힌 것을 따른다. 다르면 TASK-0a 가 실제 경로로 바꾸고 N절에 적는다.

```text
apps/web/lib/share/kakao.ts                          (새 파일)
  export const KAKAO_SDK_VERSION: string
  export const KAKAO_SDK_INTEGRITY: string
  export const KAKAO_SDK_TIMEOUT_MS = 5000
  export function kakaoJsKey(env?: Record<string, string | undefined>): string | null   // 서버 전용. 없거나 빈 값이면 null
  export type KakaoShareArgs = { objectType: 'feed'; content: { title: string; imageUrl: string; link: { mobileWebUrl: string; webUrl: string } } }
  export function kakaoShareArgs(input: { url: string; title: string; imageUrl: string }): KakaoShareArgs

apps/web/lib/share/useKakaoShare.ts                  (새 파일, 'use client')
  export type KakaoShareStatus = 'pending' | 'ready' | 'unavailable'
  export function useKakaoShare(appKey: string | null): { status: KakaoShareStatus; send: (args: KakaoShareArgs) => void }

apps/web/components/share/ShareBar.tsx               (바뀜, 추가 prop 은 모두 선택)
  ShareBar props += { kakaoKey?: string | null; kakaoUxKey?: string }
  MatchShareBox props += { kakaoKey?: string | null }
  // kakaoKey 가 없거나 status 가 ready 가 아니면 카카오 버튼을 그리지 않는다
  // 카카오 버튼 data-ux-key: 궁합 ux.epic_20261104.07.share_kakao, 결과 ux.epic_20261104_i2_redo.02.share_kakao

apps/web/lib/invite/submission.ts                    (새 파일)
  export function inviteInputKey(values: Record<string, string>): Promise<string>     // "v1:" + sha256 hex
  export type InviteClaimResult = { kind: 'created'; matchId: string } | { kind: 'existing'; matchId: string }

apps/web/components/invite/InviteFormClient.tsx       (바뀜)
  type InviteSubmitResult = { ok: true; matchPath: string; created?: boolean } | { ok: false; state: InviteFormState }
  props 그대로: { role; submit: (form: FormData) => Promise<InviteSubmitResult>; children }
  // created 가 false 면 invite_submit 을 보내지 않는다. 없으면 true 로 본다
  // 저장 실패 알림 data-ux-key: ux.epic_20261104_i2_redo.03.submit_error, role="alert"

apps/web/messages/{ko,en,…}.json
  invite.submitStoreError   // ko: 궁합을 만들지 못했어요. 넣은 값은 그대로 있으니 다시 눌러 주세요.

apps/web/migrations/<다음 번호>_invite_submissions.sql   (새 파일, 2.2 의 1)

apps/web/test-support/share-capture.ts               (바뀜)
  export const KAKAO_TEST_JS_KEY: string
  export function captureOutgoingShares(win: Window, opts?: { kakao?: 'ready' | 'absent' | 'init_throws' | 'script_error' }): ShareCapture
  // 기본 'ready': Kakao 대역(isInitialized·init·Share.sendDefault)과 시험 키를 함께 넣는다. restore() 가 둘 다 되돌린다
  // ShareCapture 에 kakaoCalls: KakaoShareArgs[] 를 더한다
  export function withKakaoKeyForTest(key: string | null): () => void

apps/web/test-support/epic-20261104-i2-redo.ts        (새 파일)
  export function inviteMatchCountForTest(inviteId: string): Promise<number>
  export function inviteClientElementForTest(input: { role: 'guest'; submit: (form: FormData) => Promise<InviteSubmitResult> }): { element: ReactElement; navigations: string[] }
  // 기존 epic-20261104.ts 의 submitInviteFormForTest·seedInviteForTest·FormStoreMode('ok'|'fail') 를 그대로 쓴다.
  // FormSubmitObservation 은 바꾸지 않는다. outcome.ok 의 path 가 두 제출에서 같은지, created 수로 행 수를 본다
```

## 3. 스텁 표 (TASK-0a 가 두는 상태)

| 심볼 | 이 task 의 상태 | 까닭 |
|---|---|---|
| `KAKAO_SDK_VERSION`·`KAKAO_SDK_INTEGRITY`·`KAKAO_SDK_TIMEOUT_MS` | 실제 값(확인 3) | TC-004 가 상수와 스크립트 속성을 견준다. 값 자체가 상수라 스텁이 없다 |
| `kakaoJsKey` | 실제 | 인수 시험 머리 단언이 문맥 확인에 쓴다 |
| `KakaoShareArgs`·`KakaoShareStatus`·`InviteClaimResult`·`InviteSubmitResult` | 실제(타입) | 타입 |
| `kakaoShareArgs` | 스텁(타입 기본값 꼴) | TASK-1 이 채운다 |
| `useKakaoShare` | 스텁(늘 `unavailable`, `send` 는 아무것도 안 함) | TASK-1 이 채운다 |
| `ShareBar`·`MatchShareBox` 새 prop | prop 만 받는다. 동작은 지금 그대로 | TASK-1 이 채운다 |
| `inviteInputKey` | 스텁(빈 문자열) | TASK-1 이 채운다 |
| `invite.submitStoreError` 문구, 마이그레이션 | 두지 않는다 | TASK-1 몫(번역 파일 대조 시험과 같은 PR 에서 맞춘다) |
| `KAKAO_TEST_JS_KEY`·`captureOutgoingShares` 옵션·`kakaoCalls`·`withKakaoKeyForTest` | 실제 | 시험 도움 |
| `inviteMatchCountForTest`·`inviteClientElementForTest` | 실제 | 시험 도움 |

시험 도움의 꼴:

- `captureOutgoingShares(win, opts)` 의 기본은 `'ready'` 다(6절 주석, ADR-0060 2.3 「대역을 넣을 때 시험 키를 함께 넣게 해 앞 시험이 고치지 않고 돈다」). 지금 넣는 `sendScrap`·`sendDefault` 대역과 `sent()` 기록 규칙은 그대로 두고 아래를 더한다.
  - `'ready'`(기본): `window.Kakao` 에 `isInitialized`(처음 false, `init` 뒤 true)·`init`·`Share.sendDefault`(와 지금 있는 `sendScrap`) 대역을 넣고 `withKakaoKeyForTest(KAKAO_TEST_JS_KEY)` 를 함께 건다. `sendDefault` 인자는 `kakaoCalls` 와 `sent()`(kakao, 링크 키 모음) 둘에 쌓인다.
  - `'init_throws'`: `'ready'` 와 같고 `init` 이 던진다.
  - `'script_error'`: 키는 걸고 `window.Kakao` 는 지운다. 훅이 넣은 SDK 스크립트 요소에 `error` 이벤트를 보낸다(문서에 `script[src*="kakao_js_sdk"]` 가 붙으면 바로).
  - `'absent'`: 키는 걸고 `window.Kakao` 를 지운다. 스크립트 요소에 아무 이벤트도 보내지 않는다(시간 초과 갈래).
  - `restore()` 는 대역과 키를 함께 되돌리고 붙은 스크립트 요소를 뗀다.
- `inviteMatchCountForTest(inviteId)` 는 시험 D1(`fixtureDb()`)의 `select count(*) from matches where reading_a = ?` 다. 지금 `saveMatch(inviterId, partnerId)` 가 초대 ID(=초대한 사람 결과 ID)를 `reading_a` 에 둔다(`apps/web/lib/birth-submit.ts:104`).
- `inviteClientElementForTest({ role, submit })` 는 `InviteFormClient` 로 초대 화면과 같은 `BirthForm`(같은 UX Key: `06.invite_form`·`06.birth_field`·`06.submit_button`)을 감싼 요소를 돌려준다. `location.assign` 을 호출 인자를 `navigations` 에 쌓고 이동하지 않는 대역으로 바꾼다.

## 4. 확인 항목 (ADR-0060 N절 가정 목록)과 S4a 가 먼저 본 것

| 번호 | 확인할 것 | S4a 가 본 값 |
|---|---|---|
| 1 | `ShareBar`·`MatchShareBox` 경로와 지금 prop 꼴 | 둘 다 `apps/web/components/ShareBar.tsx`. `ShareBar({ path, kind })`(결과, `shareUxKey("01", …)`), `MatchShareBox({ state, url, title, note })`(궁합, `epicUxKey("07", …)`). 궁합 카카오 버튼은 지금 `window.Kakao.Share.sendScrap` 이 함수일 때만 그리고 `sendScrap({ requestUrl: tagShareUrl(fullUrl, "kakao") })` 를 부른다(`ShareBar.tsx:138-166`). 결과 상자에는 카카오 버튼이 없다 |
| 2 | 결과 화면 공유 이벤트 이름 | 결과 `ShareBar` 는 GA4 이벤트를 보내지 않는다(`ShareBar.tsx:26-90` 에 `trackEvent` 없음). `lib/analytics/events.ts` 의 공유 이벤트는 `match_share_click` 뿐이다 |
| 3 | 카카오 SDK 판과 SRI | 코드에 없다. 카카오 개발자 문서의 JavaScript SDK 판·`integrity` 값을 상수로 옮긴다 |
| 4 | OG 제목·이미지 절대 주소를 얻는 함수 | 미확인. 궁합·결과 페이지 `generateMetadata` 를 본다 |
| 5 | 서버 컴포넌트에서 Worker 비밀을 읽는 길 | `getCloudflareContext().env` 를 먼저, 던지면 `process.env`(`apps/web/lib/payment/env.ts:9-23`, `server/smoke-marker/smoke-marker-source.ts:15`) |
| 6 | CSP 유무 | `apps/web` 에서 `script-src`·`Content-Security-Policy` 를 찾지 못했다. `next.config`·`open-next.config.ts`·`_headers` 를 한 번 더 본다 |
| 7 | 초대 제출 서버 action 경로와 D1 쓰기 꼴 | `app/actions.ts:268` `createMatch` → `lib/birth-submit.ts:92` `submitMatch` 가 `saveReading`(받는 사람 결과 행) → `grantOwnership` → `saveMatch` 를 따로 부른다. batch 를 쓰지 않는다. `Store` 는 `file`·`d1` 두 구현이다(`lib/db/types.ts:56-108`). D1 `batch` 는 `lib/db/d1.ts:36-39` 에 있다. 시험 D1 `sqliteD1()` 의 `batch` 는 트랜잭션이 아니고 문장을 차례로 돈다(`lib/__tests__/sqliteD1.ts:57-61`) |
| 8 | 폼 칸 목록, 궁합 지우기·보관 정리 경로, 다음 마이그레이션 번호 | 폼 칸은 `lib/birth-submit.ts:43-67`(date·time·unknownTime·gender·calendar·leapMonth·place*·nickname, 그리고 inviterId·locale). 궁합만 지우는 길은 없다. 궁합은 `deleteReading`(`d1.ts:129-140`, `file.ts:151`)과 `purgeExpired`(`d1.ts:272-296`, `file.ts:254`)가 지운다. 마지막 마이그레이션은 `0012_omikuji_draw_shares.sql` 이라 다음은 `0013` 이다 |
| 9 | i18n 메시지 파일 경로, 새 Key 상수 자리 | 메시지는 `apps/web/i18n/<로캘>/ui.json` 아홉 로캘(ko·en·ja·zh-hans·zh-hant·vi·th·id·ar). `apps/web/messages/` 는 없다. 앞 에픽 Key 도움은 `components/checkout/ux-key.ts`(`epicUxKey`)·`components/share-ux-key.ts`(`shareUxKey`)·`components/forms/PrivacySummary.tsx`(`formUxKey`) |
| 10 | 지금 `captureOutgoingShares` 가 Kakao 대역을 넣는지, 앞 에픽 TC-029·042 가 무엇을 쓰는지 | `captureOutgoingShares` 는 `window.Kakao.Share.sendScrap`·`sendDefault` 대역을 넣고 키는 넣지 않는다(`test-support/share-capture.ts:56-65`). 앞 에픽 TC-029·042 는 `test/acceptance/epic-20261104/support/share.ts` 의 `installKakaoStub`(init·isInitialized·sendDefault·sendScrap)를 쓴다 |

## 5. 확인 답이 가정과 다를 때의 기본 갈래

- 경로가 다르면 실제 경로를 쓰고 파일을 옮기지 않는다(ADR-0060 6절 머리).
- 확인 2: 결과 공유 이벤트가 없으면 결과 상자 카카오 버튼은 GA4 이벤트를 보내지 않는다. PRD 4절이 「새 이벤트는 없다」 고 정했고 analytics-spec N절이 결과 카카오 클릭을 EVT 로 두지 않았다.
- 확인 4: OG 함수가 없으면 TASK-1 이 페이지의 `generateMetadata` 와 같은 값을 서버에서 계산해 prop 으로 넘긴다. 이미지가 없으면 `/opengraph-image` 절대 주소를 쓴다.
- 확인 6: CSP 가 없으면 아무것도 더하지 않는다(ADR-0060 2.1 의 3 「CSP 가 있으면」).
- 확인 7: 저장 길 설계는 TASK-1 몫이다. 이 task 는 사실만 적는다.
- 확인 8: 궁합만 지우는 길이 없으면 ADR-0060 2.2 의 4 「궁합 지우기 경로」 는 `deleteReading` 과 `purgeExpired` 두 곳으로 읽는다.
