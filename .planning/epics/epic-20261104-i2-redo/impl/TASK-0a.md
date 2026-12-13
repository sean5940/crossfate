<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-01
last-reviewed: 2026-12-01
status: draft
epic-key: epic-20261104-i2-redo
task-id: TASK-0a
input-docs:
  - .planning/epics/epic-20261104-i2-redo/brief.md
  - .planning/epics/epic-20261104-i2-redo/tasks/TASK-0a.md
  - .planning/epics/epic-20261104-i2-redo/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0060 가정 확인, 6절 새 심볼 스텁, 시험 도움

## 판정 요약

- 만드는 것: ADR-0060 6절 새 심볼(카카오 공유 상수·키 읽기·훅 스텁, 초대 입력 키 스텁, 새 prop·타입)과 인수 시험용 도움(카카오 문맥, 초대 폼 요소, 궁합 행 수)을 둔다. 화면과 동작은 바꾸지 않는다.
- 지금 판정할 것: 카카오 SDK 판 `2.7.9` 와 SRI 값은 카카오 공식 내려받기 페이지에서 직접 읽지 못했다(확인 3). 무인 워커의 웹 가져오기가 `developers.kakao.com`·`t1.kakaocdn.net` 에 열려 있지 않다. 값은 공개 저장소 PR(gwhong-dev/SuwonCultureMap #114)이 「카카오 문서 값과 내려받은 파일의 sha384 를 대조했다」고 적은 것을 웹 검색으로 옮겼다. SDK 를 실제로 불러오는 TASK-1 전에 사람이 내려받기 페이지 값과 견줘야 한다. 틀리면 브라우저가 스크립트를 막아 카카오 버튼이 그려지지 않는다(시험은 상수와 속성만 견줘 잡지 못한다).
- 6절과 다르게 간 곳: (1) 공유 상자 경로는 6절의 `components/share/ShareBar.tsx` 가 아니라 실제 경로 `components/ShareBar.tsx` 를 쓴다(6절 머리 「다르면 실제 경로로」). (2) `InviteSubmitResult` 의 실패 꼴은 6절의 `InviteFormState` 가 아니라 지금 쓰는 `FormState`(`app/actions.ts`)다. 그런 이름의 타입이 없다. (3) 메시지 파일은 6절의 `apps/web/messages/` 가 아니라 `apps/web/i18n/<로캘>/ui.json` 이다(문구는 TASK-1 몫). (4) 새 Key 상수 자리는 앞 에픽 선례(`components/share-ux-key.ts`)를 따라 새 파일 `components/epic-20261104-i2-redo-ux-key.ts`(`epicI2RedoUxKey`)로 했다.
- 남은 위험: `lib/share/kakao.ts` 가 `@opennextjs/cloudflare` 를 import 한다. 6절이 상수와 서버 전용 `kakaoJsKey` 를 한 파일에 두었으므로 TASK-1 이 브라우저 훅에서 상수를 import 하면 그 모듈이 브라우저 번들에 딸려 간다. 번들이 깨지면 TASK-1 이 상수를 값 그대로 옮기거나 키 읽기를 서버 모듈로 나눠야 한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 카카오 SDK `2.7.9` SRI 값이 공식 값과 같은지 | 사람(카카오 개발자 문서 접근) | developers.kakao.com JavaScript 내려받기 페이지의 2.7.9 「Integrity 값 복사」 와 `KAKAO_SDK_INTEGRITY` 를 견준다. 최신 판으로 올리려면 판과 값을 함께 바꾼다 |

## 확인 기록

줄 번호는 cut base(`origin/epic/epic-20261104-i2-redo` f22b44a4) 기준이다.

| 번호 | 답 | 근거 | 가정과 다름 → 고른 갈래 |
|---|---|---|---|
| 1 | 둘 다 `apps/web/components/ShareBar.tsx`. `ShareBar({ path, kind })` 는 결과 상자(`shareUxKey("01", …)`), `MatchShareBox({ state, url, title, note })` 는 궁합 상자(`epicUxKey("07", …)`). 궁합 카카오 버튼은 `window.Kakao.Share.sendScrap` 이 함수일 때만 그리고 `sendScrap({ requestUrl: tagShareUrl(fullUrl, "kakao") })` 를 부른다. 결과 상자에는 카카오 버튼이 없다 | `apps/web/components/ShareBar.tsx:26`, `:96-103`, `:128`, `:138-146`, `:163-166`, `:195-204` | 경로가 6절과 다르다 → 실제 경로를 쓰고 옮기지 않았다 |
| 2 | 결과 `ShareBar` 는 GA4 이벤트를 보내지 않는다. 공유 이벤트는 `match_share_box_view`·`match_share_click`(와 오미쿠지 공유 셋)뿐이다 | `apps/web/components/ShareBar.tsx:26-90`(`trackEvent` 없음), `apps/web/lib/analytics/events.ts:48-49` | 결과 공유 이벤트 없음 → 결과 카카오 버튼은 이벤트를 보내지 않는다(PRD 4절 「새 이벤트 없음」) |
| 3 | 코드에 SDK 판·SRI 가 없다. `KAKAO_SDK_VERSION = "2.7.9"`, `KAKAO_SDK_INTEGRITY = "sha384-JpLApTkB8lPskhVMhT+m5Ln8aHlnS0bsIexhaak0jOhAkMYedQoVghPfSpjNi9K1"` 로 두었다. 공식 페이지를 직접 못 읽어 웹 검색 결과의 공개 PR 값을 옮겼다. 카카오 내려받기 페이지 최신 판은 2.8.x 로 보이나 그 판 값은 검색에서 찾지 못했다 | `apps/web/lib/share/kakao.ts`(새 파일). 출처: github.com/gwhong-dev/SuwonCultureMap/pull/114(2026-11-03 머지, 문서 값과 파일 해시 대조를 적음) | 공식 값 미대조 → 판정 요약 미결 사안으로 올렸다 |
| 4 | OG 제목·이미지 절대 주소를 주는 함수가 없다. 궁합·결과 `generateMetadata` 는 `title`(`ui.match.metaTitle`·`ui.result.metaTitle`)과 `robots` 만 낸다. 이미지는 파일 규약 `opengraph-image.tsx` 가 낸다 | `apps/web/app/[locale]/match/[id]/page.tsx:77-80`, `apps/web/app/[locale]/result/[id]/page.tsx:96-99`, `apps/web/app/[locale]/{match,result}/[id]/opengraph-image.tsx` | 함수 없음 → TASK-1 이 같은 값을 서버에서 계산해 prop 으로 넘기고 이미지는 그 페이지의 `/opengraph-image` 절대 주소를 쓴다 |
| 5 | Worker 비밀은 `getCloudflareContext().env` 를 먼저 보고 던지면 `process.env` 를 본다. `kakaoJsKey` 를 같은 방식으로 실제 구현했다 | `apps/web/lib/payment/env.ts:19-26`, `apps/web/lib/share/kakao.ts` | 같다 |
| 6 | CSP 가 없다. `next.config.ts`·`open-next.config.ts` 에 `headers`·`Content-Security-Policy`·`script-src` 가 없고 `public/_headers` 는 `Cache-Control` 만 둔다. `proxy.ts`·`middleware.ts` 도 없다 | `apps/web/public/_headers:8-20`, `apps/web/next.config.ts`·`apps/web/open-next.config.ts`(검색 0건) | CSP 없음 → 아무것도 더하지 않는다 |
| 7 | 초대 제출은 `createMatch` → `submitMatch` 다. `submitMatch` 가 `saveReading`(받는 사람 결과 행) → `grantOwnership` → `saveMatch(inviterId, partner.id)` 를 따로 부르고 batch 를 쓰지 않는다. D1 `batch` 는 인터페이스에 있다 | `apps/web/app/actions.ts:268-274`, `apps/web/lib/birth-submit.ts:92-104`, `apps/web/lib/db/d1.ts:38` | 사실만 적는다(저장 길 설계는 TASK-1) |
| 8 | 폼 칸은 date·time·unknownTime·gender·calendar·leapMonth·place*·nickname 과 inviterId·locale. 궁합만 지우는 길은 없고 `deleteReading`·`purgeExpired` 가 궁합을 함께 지운다. cut base 마지막 이관은 `0012_omikuji_draw_shares.sql` 이라 다음은 `0013` 이다. 메인 체크아웃 작업트리에는 `0008` 까지만 있다(0009~0012 는 아직 main 에 안 들어간 앞 에픽 판) | `apps/web/lib/birth-submit.ts:20`, `:44-65`, `:95`, `apps/web/lib/db/d1.ts:129-140`, `:272-296`, `apps/web/migrations/0012_omikuji_draw_shares.sql` | 궁합만 지우는 길 없음 → 2.2 의 4 는 `deleteReading`·`purgeExpired` 두 곳으로 읽는다. 이관 번호는 TASK-1 이 그때의 `origin/main` 과 에픽 가지를 함께 보고 정한다 |
| 9 | 메시지는 `apps/web/i18n/<로캘>/ui.json`(`apps/web/messages/` 없음). 앞 에픽 Key 도움은 `components/checkout/ux-key.ts`(`epicUxKey`)·`components/share-ux-key.ts`(`shareUxKey`)·`components/forms/PrivacySummary.tsx`(`formUxKey`). 새 Key 두 개는 새 파일 `components/epic-20261104-i2-redo-ux-key.ts` 의 `epicI2RedoUxKey("02", "share_kakao")`·`epicI2RedoUxKey("03", "submit_error")` 에 두었다 | `apps/web/i18n/ko/`, `apps/web/components/checkout/ux-key.ts:2-4`, `apps/web/components/share-ux-key.ts:9-11` | 메시지 경로가 6절과 다르다 → 실제 경로를 쓴다(문구는 TASK-1) |
| 10 | cut base 의 `captureOutgoingShares` 는 `Kakao.Share.sendScrap`·`sendDefault` 대역만 넣고 키는 넣지 않았다. 앞 에픽 TC-029·042 는 `test/acceptance/epic-20261104/support/share.ts` 의 `installKakaoStub` 을 쓴다. 이번에 옵션 없는 호출이 `ready` 대역(`isInitialized`·`init` 더함)과 시험 키를 함께 걸게 바꿨고 `sendScrap`·`sent()` 규칙은 그대로다 | `apps/web/test-support/share-capture.ts:33-73`(cut base), `apps/web/test-support/__tests__/share-capture.test.ts` 7건 그대로 통과 | 같다 |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 확인 기록(커밋 `docs:` 구현 기록) | V4 충족: 위 「확인 기록」 10줄에 근거 경로·줄 번호와 갈래를 적었다 | 미사용(확인 대상 파일을 context 표가 이미 좁혀 줌) | 해당 없음(문서) | 해당 없음 |
| 카카오 공유 스텁(ad1784e3)·초대 스텁(f606cbdd)·시험 도움과 export 시험(0c182cb9) | V2 충족 · unit `apps/web/test-support/__tests__/adr-0060-exports.test.ts` 17건(리뷰 뒤 「restore 는 앞 키와 Kakao 를 되살린다」 1건 더함), `share-capture.test.ts` 기존 7건 통과. 한 인자 호출을 쓰는 앞 에픽 인수 시험 `test/acceptance/epic-20261115-2` 를 따로 돌려 43건 모두 통과했다. V1 충족 · 게이트 래퍼 `GATE_VERIFY_RESULT=green`(sha 0c182cb9, task 모드라 전체 시험·빌드는 묶음 CI 몫). V3·V5 는 PR 전 `git diff` 로 확인(아래 Notes) | 미사용 | `share-capture.ts` 에서 시험 키 걸기 줄을 주석으로 막고 돌리자 3건 red(ready 기본·옵션 없음·absent 의 `kakaoJsKey()` 가 null). 되살린 뒤 green | 테스트: `apps/web/test-support/__tests__/adr-0060-exports.test.ts`<br>테스트 이름: 「ADR-0060 6절 새 이름」 5건, 「kakaoJsKey」 1건, 「withKakaoKeyForTest」 2건, 「captureOutgoingShares 의 카카오 문맥」 8건, 「inviteClientElementForTest」 1건<br>케이스 판단: 스텁 반환값은 단언하지 않는다(task V2). `inviteMatchCountForTest` 는 jsdom 에서 D1 을 못 열어 export 와 반환 타입만 본다. 실제 행 수는 TASK-0d 인수 시험이 본다<br>주석 문체: 동료에게 말하듯 쓴 한국어 |

간헐 실패 기록: `apps/web/components/__tests__/birth-form-age-notice.test.tsx` 의 「나이 기준에 못 미쳐 거절되면 오류 문단에 나이 안내 Key 와 alert 역할이 붙고 생년월일 칸이 틀린 칸으로 표시된다」 가 이 가지 게이트 두 번과 단독 실행 한 번에서 `waitFor` 시간 초과로 실패했다. cut base(f22b44a4) 비교용 worktree 에서 같은 시험을 단독으로 돌려도 같은 testcase 만 실패했다(JSON 리포트 대조). 커밋 뒤 마지막 게이트에서는 통과했다. 이 task 가 그 시험 경로에서 바꾼 것은 `InviteFormClient` 의 타입뿐이라 런타임이 같다.

## N. Notes

- 리뷰(code-reviewer, cut base 기준): 차단 0건. 지적 가운데 「restore 가 앞 키를 되살리는지 시험이 못 가른다」 는 시험 1건을 더해 고쳤다. 「앞 에픽 인수 시험 미실행」 은 따로 돌려 43건 통과로 닫았다. TASK-1 로 넘길 것: SRI 값 사람 대조, 훅이 `kakao.ts` 상수를 값으로 import 할 때 `@opennextjs/cloudflare` 가 브라우저 번들에 딸려 가는 문제, 빌드 때 정적으로 그리는 경로에서 `kakaoJsKey()` 가 null 이 되는지. TASK-0d 로 넘길 것: `inviteClientElementForTest` 를 쓴 시험은 `afterEach` 에서 `vi.unstubAllGlobals()` 를 부른다.

- `inviteClientElementForTest` 는 초대 화면과 같은 `uxKeys` 로 `BirthForm` 을 그리지만 `inviterId` 숨은 칸은 넣지 않는다. 6절 시그니처에 초대 ID 가 없고 제출은 시험이 넘긴 `submit` 이 받는다. 대역 `location` 은 `vi.stubGlobal` 이라 시험이 `vi.unstubAllGlobals()` 로 되돌린다.
- `captureOutgoingShares` 의 `script_error`·`absent` 는 `window.Kakao` 를 지운다. `restore()` 는 대역을 단 뒤 붙은 `script[src*="kakao_js_sdk"]` 요소를 뗀다.
