<!-- template: design-doc/v1.0 -->
---
doc-type: design-doc
template-version: design-doc/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: active
project: crossfate
stack: null
epic-key: ad-open-global
input-docs:
  - epics/ad-open-global/approvals/DESIGN-ad-open-global@3b4739ce642afac9a142d918e3ce7b51042c1581.md
  - epics/ad-open-global/approvals/PRD-ad-open-global@d19a6f3c723c757675057d1cf3b9477c7b57aac5.md
related: []
supersedes: null
superseded-by: null
---

# ad-open-global 승인된 상류 입력

S4a 를 기동한 tick 이 승인된 S2·S3 의 승인 기록과 대상 파일에서 만든 스냅샷이다. 사람과 모델 세션은 이 파일을 고치지 않고 S4a 승인이 커밋한다. 정본은 Product 의 승인 기록이고 이 파일은 그 목록을 Source 에 옮긴 것이다.

## 1. 승인

| 단계 | 승인 ID | 승인 blob | 승인 기록 |
|---|---|---|---|
| S2 | PRD-ad-open-global | d19a6f3c723c757675057d1cf3b9477c7b57aac5 | epics/ad-open-global/approvals/PRD-ad-open-global@d19a6f3c723c757675057d1cf3b9477c7b57aac5.md |
| S3 | DESIGN-ad-open-global | 3b4739ce642afac9a142d918e3ce7b51042c1581 | epics/ad-open-global/approvals/DESIGN-ad-open-global@3b4739ce642afac9a142d918e3ce7b51042c1581.md |

## 2. S2 대상 파일

| Product 경로 | blob |
|---|---|
| epics/ad-open-global/prd.md | d19a6f3c723c757675057d1cf3b9477c7b57aac5 |

## 3. S3 대상 파일

| Product 경로 | blob |
|---|---|
| DESIGN.md | 6ae79a35a3896bf7692f3b18490ae89e81514909 |
| decisions/adr/0037-ad-unlock-ssv.md | e64690db8596e31365e18d765706c0a65572bf3e |
| decisions/uxdr/0030-ad-unlock-offer.md | 9ec2cafe8523202e9883825370c602b97625a101 |
| epics/ad-open-global/analytics-spec.md | d01cd731b120675d50b4a995d893f937a4c67779 |
| epics/ad-open-global/criteria.json | ac1490930ef6b6517b918dfc60c7a63bf8587653 |
| epics/ad-open-global/release.json | b4689f54989b586b7014f0d4d7e0473f7d71b5ca |
| epics/ad-open-global/test-plan.md | 6d9e11bbb9712b660f0e6a8d7d7b97c8c1f2f599 |
| epics/ad-open-global/ux/analysis.md | da96a0dbea9cb1e524b80b4130949378abaa1720 |
| epics/ad-open-global/ux/flows.json | fc08256556431c98517a3f108b42242ac1b8556f |
| epics/ad-open-global/ux/keys.md | 747e3461081b90b9125bcf883145b956fe2b4804 |
| epics/ad-open-global/ux/screens/UX-ad-open-global-01.default.png | dd37581f5112db5d39a1cfb16d62ce5cbbe7ea0d |
| epics/ad-open-global/ux/screens/UX-ad-open-global-01.empty.png | 17f7488146e99bfc28fae56bf5e4dda18c5dd482 |
| epics/ad-open-global/ux/screens/UX-ad-open-global-01.en.png | 23e30f517dfa0459b43ec790979a31c205994ce7 |
| epics/ad-open-global/ux/screens/UX-ad-open-global-01.error.png | 9929db4148108edc870e17a1994ec0ff483d4198 |
| epics/ad-open-global/ux/screens/UX-ad-open-global-01.loading.png | f053c8b5b76753dc48aa661a999686edc0c166fb |
| epics/ad-open-global/ux/screens/UX-ad-open-global-01.md | dfdb8647546319f3f2bebe5add0407eeac286542 |
| epics/ad-open-global/ux/screens/UX-ad-open-global-01.offline.png | b07c6f7a8df2948e3d1c6a0bdbaead8845c0fcb3 |
| epics/ad-open-global/ux/screens/UX-ad-open-global-01.unlocked.png | 2cf0462a126e6ff8718d88518a8518470328158d |
| epics/ad-open-global/ux/screens/UX-ad-open-global-02.default.png | 220f905d5fa3da07d408d48f98fc20324e0f8065 |
| epics/ad-open-global/ux/screens/UX-ad-open-global-02.empty.png | 58be1b842f9add94a0a8d5750ffb4dc6a766eacd |
| epics/ad-open-global/ux/screens/UX-ad-open-global-02.en.png | 9b3d8612b06092ccdb00f9a033c9d03fa2ad5510 |
| epics/ad-open-global/ux/screens/UX-ad-open-global-02.error.png | b3e3d82806cebb585ea3ff8a16876822f59e23a4 |
| epics/ad-open-global/ux/screens/UX-ad-open-global-02.loading.png | a126a201be6551fcfb85e7adb129cfb68c00fec7 |
| epics/ad-open-global/ux/screens/UX-ad-open-global-02.md | 5c3d4744dce511c7b9b7296ac446197f63d8012d |
| epics/ad-open-global/ux/screens/UX-ad-open-global-02.offline.png | e4e4c13d88f48d5acf9b533dabbd23037215dc1b |
| epics/ad-open-global/ux/screens/UX-ad-open-global-02.opened.png | f4a912edfb505b5358f85fc3370551cc75c8d294 |
| epics/ad-open-global/ux/screens/source.json | f4c07443d3488614fcb76fda358174a5c994425e |
| epics/ad-open-global/ux/screens/source/claude-design/UX-ad-open-global-01.default.dc.html | e443a4403ab122ed146c570f10c974d5b5e8372f |
| epics/ad-open-global/ux/screens/source/claude-design/UX-ad-open-global-01.empty.dc.html | e91af8aee51c9f9c7a8fcbe51e33b39de2892984 |
| epics/ad-open-global/ux/screens/source/claude-design/UX-ad-open-global-01.en.dc.html | 7deea6ad0bfda6aee1177bcf698f2335a4192c6c |
| epics/ad-open-global/ux/screens/source/claude-design/UX-ad-open-global-01.error.dc.html | 04bf82a9de375bee3dc45721d17717022c5e304d |
| epics/ad-open-global/ux/screens/source/claude-design/UX-ad-open-global-01.loading.dc.html | 023021dd8db39c0452ae8b728390eaa0f5fbaae9 |
| epics/ad-open-global/ux/screens/source/claude-design/UX-ad-open-global-01.offline.dc.html | b9f2af3135be3a175d1468d9f6402cfb43d2a20b |
| epics/ad-open-global/ux/screens/source/claude-design/UX-ad-open-global-01.unlocked.dc.html | df4dec685465f2b0c82639b9b4dda58fed01445d |
| epics/ad-open-global/ux/screens/source/claude-design/UX-ad-open-global-02.default.dc.html | 0c368b2b4aec0642b1a1b0e5307b598acb9680cc |
| epics/ad-open-global/ux/screens/source/claude-design/UX-ad-open-global-02.empty.dc.html | f7e3fb2b6a4248819bbf330edc91117e857425dd |
| epics/ad-open-global/ux/screens/source/claude-design/UX-ad-open-global-02.en.dc.html | 100d2071c4191df96d337290e7441e3820e0ce5d |
| epics/ad-open-global/ux/screens/source/claude-design/UX-ad-open-global-02.error.dc.html | d1fb3b8b71169b297e1995db47b3e5dbd1c31b28 |
| epics/ad-open-global/ux/screens/source/claude-design/UX-ad-open-global-02.loading.dc.html | 7fa52d4d75558bf1ef0164d8f032782a0a0428b9 |
| epics/ad-open-global/ux/screens/source/claude-design/UX-ad-open-global-02.offline.dc.html | d9bb2ed1f5d9bb6368ed1c6b17ea21c124ce3a1c |
| epics/ad-open-global/ux/screens/source/claude-design/UX-ad-open-global-02.opened.dc.html | b44f0ab66e167df7f7b261a3c10f3de74f41aca4 |
| epics/ad-open-global/ux/screens/source/claude-design/canvas.json | 1dd9b26a6f485aee6730df12b001534b62f4355a |
| epics/ad-open-global/ux/screens/source/claude-design/support.js | 910d9a3fc1c0827f43bc5bdccfd97f774a6e3f3e |

## 4. UX 요지

승인된 S3 묶음의 화면 명세·UX Key 레지스트리·UXDR·프로젝트 DESIGN.md 에서 원문을 옮긴 사본이다. S4b 워커는 Product 를 읽지 못하므로 UI 배치와 요소를 이 절과 대조하고 화면 batch 는 DESIGN.md 사본을 프로젝트 DESIGN.md 로 쓴다. 정본은 출처 파일이고 인용 줄(`> `)은 원문 그대로다. 발췌 하나는 30줄에서 자른다.

### 4.1 UX-ad-open-global-01 결과 화면 광고 열기 안내 카드

- 출처: `epics/ad-open-global/ux/screens/UX-ad-open-global-01.md` (승인 blob `dfdb8647546319f3f2bebe5add0407eeac286542`)
- decided-by: UXDR-0030

상태별 명세 `default` 원문:

> 광고 모드, 구매 없음, 광고 열기 기록 없음(AC-002). 시안은 luck-deep 개인 결과다. 궁합 결과는 match-deep 상품 이름·소개만 다르고 같은 꼴이다.
>
> - 카드: 상품 이름 → 소개·받는 것(자리표시) → 보상 고지 → 「광고 보고 열기」.
> - 보상 고지는 본문 크기(16px) text 다. 고지 문장이라 본문 아래로 줄이지 않는다(DESIGN.md 서체 절).
> - 결제 요소 0개: 가격, 결제 화면으로 가는 버튼, 고정 구매 막대, 청약철회·환불 고지, en 의 판매 불가 안내.
> - 링크로 결과를 연 다른 브라우저도 기록이 없으면 이 상태다(REQ-003, AC-004).

상태별 명세 `loading` 원문:

> 광고가 닫힌 뒤 서버가 SSV 콜백을 확인하기를 기다리는 동안(AC-003). 광고 사업자 화면이 떠 있는 동안이 아니라 닫힌 뒤다.
>
> - 버튼 자리에 장밋빛 점 셋과 「광고 시청을 확인하고 있어요」(`role="status"`, 카드에 `aria-busy`). 버튼은 없어 두 번 누를 수 없다.
> - 점 셋은 숨 쉬듯 진해졌다 옅어진다. 움직임 줄이기면 멈춘 점이다.
> - 기다리는 시간을 넘기면 `error` 로 간다. 상세 본문은 이 상태에서 0줄이다.

상태별 명세 `empty` 원문:

> 광고 없음 대체 길(REQ-005, AC-006). 버튼을 눌렀는데 광고 요청이 비었거나(no_fill), 광고 스크립트를 쓸 수 없을 때(unsupported, 막힘·불러오기 실패)다.
>
> - 버튼 자리에 안내 띠(정보 아이콘 + 「지금 볼 수 있는 광고가 없어요. 잠시 뒤에 다시 시도해 주세요.」, `role="status"`)와 테두리 버튼 「다시 시도」.
> - 「다시 시도」 는 새 광고 요청 1건을 보낸다. 결제로 넘기는 길은 두지 않는다(PRD N절 가정).
> - 결과 화면의 다른 구획(유형·운세 요약·접힌 구획 등)의 수와 내용은 광고 모드가 아닐 때와 같다.
> - unsupported 를 화면을 열 때 이미 알 수 있으면(엔지니어 트랙이 스크립트를 페이지 열 때 불러오기로 정하면) 버튼 대신 처음부터 이 상태를 보이고 그때는 `reward_offer_view` 를 보내지 않는다.

상태별 명세 `error` 원문:

> 광고 시청을 확인하지 못했을 때(AC-003). 갈래가 둘이고 같은 자리·같은 Key 에 문구만 다르다.
>
> - 확인 실패: 정한 시간 안에 SSV 확인이 오지 않았거나 서버가 그 요청을 받아들이지 않았다(서명 틀림·이미 처리한 콜백 포함). 「광고 시청을 확인하지 못했어요. 다시 시도해 주세요.」
> - 끝까지 보지 않음: 보상 신호 전에 광고를 닫았다. 「광고를 끝까지 보지 않아 열지 못했어요. 다시 시도해 주세요.」
> - 안내 띠(느낌표 아이콘, `role="alert"`) 아래 테두리 버튼 「다시 시도」.
> - 확인 실패 뒤 「다시 시도」 는 먼저 같은 요청이 그 사이 확인됐는지 서버에 한 번 묻고, 확인됐으면 광고 없이 연다. 확인되지 않았으면 새 광고를 요청한다(`reward_ad_start`). 광고를 다 본 사람이 늦은 콜백 때문에 한 편을 더 보지 않게 하려는 것이다. 끝까지 보지 않음 뒤에는 바로 새 광고를 요청한다.
> - 상세 본문은 0줄이고 열기 기록·서버 보상 건수는 늘지 않는다.

상태별 명세 `offline` 원문:

> 광고 요청이나 SSV 확인 요청이 서버에 닿지 못했을 때(PRD N절: 네트워크 끊김은 AC-003 의 실패 안내와 다시 시도로 받는다).
>
> - error 와 같은 배치에 아이콘만 연결 끊김 꼴, 문구 「인터넷 연결이 끊겨 광고 시청을 확인하지 못했어요. 연결된 뒤 다시 시도해 주세요.」
> - 「다시 시도」 는 error 의 확인 실패와 같이 같은 요청 확인부터 한다. 연결이 돌아오기를 저절로 기다려 다시 보내지 않는다.
> - 결과 화면 자체가 끊긴 채 열릴 때의 모습은 지금 동작 그대로이고 이 명세 범위 밖이다(PRD N절).

상태별 명세 `unlocked` 원문:

> 추가 상태. 광고 모드든 결제 모드든, 구매 기록이 없고 이 브라우저에 재열람 기간(30일) 안의 광고 열기 기록이 있는 결과다(REQ-003·006, AC-004·007).
>
> - 카드: 상품 이름 → 「이 브라우저에서 광고로 연 상세 풀이예요. {날짜}까지 광고 없이 볼 수 있어요.」 → 테두리 버튼 「상세 풀이 보기」(UX-02 `opened` 로). 보상 고지·광고 버튼은 없다.
> - {날짜}는 기록의 만료일이고 로케일 날짜 형식으로 낸다(ko 「2026년 12월 15일」, en 「December 15, 2026」). 시안의 날짜는 예시다.
> - `reward_offer_view` 를 보내지 않는다(AC-008).
> - 결제 모드로 되돌린 뒤에도 이 카드가 결제 안내 카드 대신 놓인다. 결제 모드에서 이 기록이 있는 결과에 결제 안내 카드를 보이지 않는다(REQ-006, AC-007 「결제 버튼 없이 상세」).

상태별 명세 `en` 원문:

> 추가 상태. 영어판 광고 모드 default(REQ-004). 해외 판매가 닫힌 판에서 지금은 유료 안내 자리 전체가 빠지지만(UXDR-0018) 광고 모드에서는 그 자리에 이 카드를 둔다. 판매 불가 안내는 0개다. 상품 이름·소개는 지금 영어 상품 문구 그대로이고 시안은 자리표시다. 다른 상태의 영어 문구는 3절에 있다.

보이는 문구 절 원문:

> 시안의 날짜는 예시다. 상품 이름과 소개는 지금 상품 문장 그대로라 이 표에 다시 적지 않는다(시안 문자열은 자리표시).
>
> | 자리 | 문구 |
> |---|---|
> | 보상 고지(ko) | 광고 한 편을 끝까지 보면 이 상세 풀이가 이 브라우저에서 30일 동안 열려요. 광고를 보지 않아도 기본 풀이는 그대로 볼 수 있어요. |
> | 보상 고지(en) | Watch one ad to the end and this detailed reading unlocks in this browser for 30 days. You can still see your basic reading without watching. |
> | 광고 버튼(ko) | 광고 보고 열기 |
> | 광고 버튼(en) | Watch an ad to unlock |
> | 시청 확인 중(ko) | 광고 시청을 확인하고 있어요 |
> | 시청 확인 중(en) | Confirming your ad view |
> | 실패 — 확인 실패(ko) | 광고 시청을 확인하지 못했어요. 다시 시도해 주세요. |
> | 실패 — 확인 실패(en) | We couldn't confirm your ad view. Please try again. |
> | 실패 — 끝까지 보지 않음(ko) | 광고를 끝까지 보지 않아 열지 못했어요. 다시 시도해 주세요. |
> | 실패 — 끝까지 보지 않음(en) | The ad was closed before the end, so the reading didn't unlock. Please try again. |
> | 실패 — 연결 끊김(ko) | 인터넷 연결이 끊겨 광고 시청을 확인하지 못했어요. 연결된 뒤 다시 시도해 주세요. |
> | 실패 — 연결 끊김(en) | Your connection dropped, so we couldn't confirm your ad view. Please try again once you're back online. |
> | 광고 없음(ko) | 지금 볼 수 있는 광고가 없어요. 잠시 뒤에 다시 시도해 주세요. |
> | 광고 없음(en) | No ad is available right now. Please try again in a moment. |
> | 다시 시도 버튼(ko) | 다시 시도 |
> | 다시 시도 버튼(en) | Try again |
> | 열린 안내(ko, 날짜 예시) | 이 브라우저에서 광고로 연 상세 풀이예요. 2026년 12월 15일까지 광고 없이 볼 수 있어요. |
> | 열린 안내(en, 날짜 예시) | Unlocked with an ad in this browser. You can see it without ads until December 15, 2026. |
> | 상세 보기 버튼(ko) | 상세 풀이 보기 |
> | 상세 보기 버튼(en) | View detailed reading |
>
> - 보상 고지는 AC-ad-open-global-002 의 「광고 한 편을 끝까지 보면 이 상세 풀이가 이 브라우저에서 30일 동안 열립니다」 꼴을 해요체로 맞춘 것이다(DESIGN.md Overview 말투). 무엇을 하면(광고 한 편 끝까지) 무엇이(이 상세 풀이) 어디서(이 브라우저) 얼마 동안(30일) 열리는지와 보지 않아도 막히는 것이 없다는 것을 버튼 앞에 둔다(Google 보상 정책 고지 요건, A-ad-open-global-11).
> - 같은 행동은 흐름 내내 「광고 보고 열기」 한 이름이다. 「다시 시도」 는 상태 안내 바로 뒤에만 있어 무엇을 다시 하는지가 붙어 읽힌다.
> - 영어 문구는 이 에픽이 새로 쓰는 문장이다. 영어 문구 검수 규칙은 UXDR-0013 이고 「yet」 같은 앞날 약속을 넣지 않았다.

| UXKEY | 설명 |
|---|---|
| uxkey:ux.ad_open_global.01.reward_card | 광고 모드 결과 화면의 광고 열기 안내 카드(결제 안내 카드 자리). 개인 결과·궁합 결과 공통 |
| uxkey:ux.ad_open_global.01.reward_notice | 보상 고지 문장(무엇이 어디서 며칠 열리는지, 보지 않아도 기본 풀이는 그대로) |
| uxkey:ux.ad_open_global.01.watch_button | 「광고 보고 열기」 테두리 버튼. 누르기 전에는 광고 요청 0건, 누르면 1건 |
| uxkey:ux.ad_open_global.01.checking_message | 광고가 닫힌 뒤 서버의 SSV 확인을 기다리는 문구(`role="status"`) |
| uxkey:ux.ad_open_global.01.fail_message | 실패 안내(`role="alert"`). 확인 실패·끝까지 보지 않음·연결 끊김이 같은 Key 에 다른 문구다 |
| uxkey:ux.ad_open_global.01.retry_button | 「다시 시도」 버튼. 실패 뒤에는 먼저 같은 요청의 확인을 다시 묻고, 광고 없음 뒤에는 새 광고 요청 1건 |
| uxkey:ux.ad_open_global.01.unavailable_message | 광고 없음 대체 안내(no_fill·unsupported 공통, `role="status"`) |
| uxkey:ux.ad_open_global.01.unlocked_note | 재열람 기간 안의 광고 열기 기록이 있는 브라우저에 보이는 안내(열린 기한 날짜 포함) |
| uxkey:ux.ad_open_global.01.view_detail | 「상세 풀이 보기」 테두리 버튼. 광고 없이 상세 풀이 화면을 연다 |

### 4.2 UX-ad-open-global-02 상세 풀이 열기 화면(luck-deep·match-deep)

- 출처: `epics/ad-open-global/ux/screens/UX-ad-open-global-02.md` (승인 blob `5c3d4744dce511c7b9b7296ac446197f63d8012d`)
- decided-by: UXDR-0030

상태별 명세 `default` 원문:

> 광고 모드, 구매 없음, 기록 없음(AC-002). 시안은 luck-deep 이다. match-deep 은 상품 이름·소개·미리보기 내용만 다르고 같은 꼴이다.
>
> - 결제 요소 0개(1절 목록). 「광고 보고 열기」 를 누르기 전 광고 요청 0건.
> - 링크를 받은 다른 브라우저나 기록을 지운 브라우저도 이 상태다(REQ-003, AC-004). 브라우저마다 따로라는 한 줄이 그 사실을 미리 말한다.

상태별 명세 `loading` 원문:

> 광고가 닫힌 뒤 SSV 확인을 기다리는 동안(AC-003).
>
> - 버튼 자리(높이 56 그대로)에 장밋빛 점 셋과 「광고 시청을 확인하고 있어요」(`role="status"`, 묶음에 `aria-busy`). 브라우저 쪽 완료 신호만 온 동안은 이 상태에 머물고 본문은 0줄이다.
> - 점 셋은 숨 쉬듯 움직이고 움직임 줄이기면 멈춘다. 정한 시간을 넘기면 `error`.

상태별 명세 `empty` 원문:

> 광고 없음 대체 길(REQ-005, AC-006). no_fill 과 unsupported 가 같은 모습이다.
>
> - 버튼 자리에 안내 띠(정보 아이콘 + 광고 없음 문구, `role="status"`)와 주 버튼 「다시 시도」(새 광고 요청 1건). 결제로 넘기는 길은 없다.
> - 미리보기 카드와 상품 정보는 그대로다. unsupported 를 화면을 열 때 알면 처음부터 이 상태다(UX-01 empty 와 같은 규칙).

상태별 명세 `error` 원문:

> 광고 시청을 확인하지 못했을 때(AC-003). 확인 실패와 끝까지 보지 않음 두 갈래이고 문구와 「다시 시도」 동작은 UX-ad-open-global-01 error 와 같다. 시안은 끝까지 보지 않음 갈래다.
>
> - 안내 띠(느낌표 아이콘, `role="alert"`) 아래 주 버튼 「다시 시도」.
> - 서명이 틀린 콜백이나 이미 처리한 콜백만 온 경우도 이 상태다. 열기 기록·서버 보상 건수가 늘지 않는다.

상태별 명세 `offline` 원문:

> 광고 요청이나 SSV 확인 요청이 서버에 닿지 못했을 때. UX-ad-open-global-01 offline 과 같은 문구·동작이고 버튼만 주 버튼이다. 이 화면 자체를 끊긴 채 여는 경우는 브라우저 기본 동작 그대로다(지금 결제 화면과 같음, PRD N절).

상태별 명세 `opened` 원문:

> 추가 상태. SSV 확인 직후, 또는 재열람 기간 안의 기록이 있는 브라우저가 연 경우(REQ-002·003·006, AC-003·004·005·007).
>
> - 상품 이름(`h1`) → 열린 안내 한 줄(「이 브라우저에서 광고로 연 상세 풀이예요. {날짜}까지 광고 없이 볼 수 있어요.」, 14px muted) → 상세 본문.
> - 상세 본문은 산 리포트가 열린 뒤와 같은 내용·같은 렌더다(목차·장 구성). 열어보기 버튼과 열기 전 안내, 청약철회 관련 고지는 없다. 광고로 연 것은 판매가 아니라 결제 고지 대상이 아니다.
> - 미리보기 카드와 광고 열기 묶음은 없다. 결제 모드로 되돌린 뒤에도 기록이 있으면 이 상태이고 결제 버튼이 없다(AC-007).
> - {날짜}는 UX-01 unlocked 와 같은 규칙이다.

상태별 명세 `en` 원문:

> 추가 상태. 영어판 광고 모드 default, 접속 나라가 해외(US·DE 등)이고 해외 판매가 닫힌 판(REQ-004, AC-005).
>
> - 판매 불가 안내(`components/global-launch/` 의 결제 불가 화면)는 0개다. 광고 모드를 판매 막힘보다 먼저 본다(UXDR-0030).
> - 영어 보상 고지·「Watch an ad to unlock」·브라우저 한 줄. 상품 이름·소개·미리보기는 지금 영어 문구 그대로이고 시안은 자리표시다. 지금 영어 미리보기가 없으면 미리보기 카드를 빼고 상품 이름 다음이 바로 광고 열기 묶음이다.
> - 확인 뒤 `opened` 는 영어 상세 본문이다. 다른 상태의 영어 문구는 3절에 있다.

보이는 문구 절 원문:

> UX-ad-open-global-01 3절의 문구를 같은 글자로 쓴다(보상 고지, 광고 버튼, 시청 확인 중, 실패 세 갈래, 광고 없음, 다시 시도, 열린 안내). 이 화면에서 더하는 것만 적는다. 상품 이름·소개·미리보기는 지금 문장 그대로다.
>
> | 자리 | 문구 |
> |---|---|
> | 보상 고지(ko) | 광고 한 편을 끝까지 보면 이 상세 풀이가 이 브라우저에서 30일 동안 열려요. 광고를 보지 않아도 기본 풀이는 그대로 볼 수 있어요. |
> | 보상 고지(en) | Watch one ad to the end and this detailed reading unlocks in this browser for 30 days. You can still see your basic reading without watching. |
> | 광고 버튼(ko) | 광고 보고 열기 |
> | 광고 버튼(en) | Watch an ad to unlock |
> | 브라우저 한 줄(ko) | 링크로 이 화면을 연 다른 브라우저는 광고를 따로 봐야 열려요. |
> | 브라우저 한 줄(en) | Other browsers that open this link need to watch their own ad. |
> | 시청 확인 중(ko) | 광고 시청을 확인하고 있어요 |
> | 시청 확인 중(en) | Confirming your ad view |
> | 실패 — 확인 실패(ko) | 광고 시청을 확인하지 못했어요. 다시 시도해 주세요. |
> | 실패 — 확인 실패(en) | We couldn't confirm your ad view. Please try again. |
> | 실패 — 끝까지 보지 않음(ko) | 광고를 끝까지 보지 않아 열지 못했어요. 다시 시도해 주세요. |
> | 실패 — 끝까지 보지 않음(en) | The ad was closed before the end, so the reading didn't unlock. Please try again. |
> | 실패 — 연결 끊김(ko) | 인터넷 연결이 끊겨 광고 시청을 확인하지 못했어요. 연결된 뒤 다시 시도해 주세요. |
> | 실패 — 연결 끊김(en) | Your connection dropped, so we couldn't confirm your ad view. Please try again once you're back online. |
> | 광고 없음(ko) | 지금 볼 수 있는 광고가 없어요. 잠시 뒤에 다시 시도해 주세요. |
> | 광고 없음(en) | No ad is available right now. Please try again in a moment. |
> | 다시 시도 버튼(ko) | 다시 시도 |
> | 다시 시도 버튼(en) | Try again |
> | 열린 안내(ko, 날짜 예시) | 이 브라우저에서 광고로 연 상세 풀이예요. 2026년 12월 15일까지 광고 없이 볼 수 있어요. |
> | 열린 안내(en, 날짜 예시) | Unlocked with an ad in this browser. You can see it without ads until December 15, 2026. |
> | 시안 자리표시(상세 본문) | 상세 풀이 본문(산 리포트와 같은 내용·같은 렌더) |
>
> - 버튼 이름에 결제·구매 낱말을 쓰지 않는다. 광고 모드 화면에 「결제」·「환불」·「청약철회」·가격 글자가 0개다.

| UXKEY | 설명 |
|---|---|
| uxkey:ux.ad_open_global.02.reward_block | 광고 모드 상세 풀이 열기 화면의 광고 열기 묶음(결제 칸 자리) |
| uxkey:ux.ad_open_global.02.reward_notice | 보상 고지 문장. 01 과 같은 글 |
| uxkey:ux.ad_open_global.02.watch_button | 「광고 보고 열기」 주 버튼 |
| uxkey:ux.ad_open_global.02.browser_note | 열기가 브라우저마다 따로라는 한 줄 |
| uxkey:ux.ad_open_global.02.checking_message | SSV 확인을 기다리는 문구(`role="status"`) |
| uxkey:ux.ad_open_global.02.fail_message | 실패 안내(`role="alert"`). 세 갈래 문구는 01 과 같다 |
| uxkey:ux.ad_open_global.02.retry_button | 「다시 시도」 주 버튼. 동작은 01 과 같다 |
| uxkey:ux.ad_open_global.02.unavailable_message | 광고 없음 대체 안내 |
| uxkey:ux.ad_open_global.02.unlocked_note | 광고로 연 상세 본문 위의 안내(열린 기한 날짜 포함). 01 과 같은 글 |
| uxkey:ux.ad_open_global.02.detail_body | 열린 상세 본문 묶음. 서버가 SSV 확인이나 유효한 광고 열기 기록을 본 응답에만 본문이 들어 있다 |

### 4.3 UXDR-0030: 광고 모드는 결제 안내 카드와 결제 화면의 자리·모양을 그대로 두고 안의 결제 요소를 광고 열기 제안으로 바꾸며, 광고는 사람이 누른 버튼에서만 시작하고 서버 확인 전에는 열지 않는다

- 출처: `decisions/uxdr/0030-ad-unlock-offer.md` (승인 blob `9ec2cafe8523202e9883825370c602b97625a101`)

Decision 절 원문:

> **결정**: 광고 모드에서 구매 없는 결과는 결과 화면 결제 안내 카드 자리와 결제 화면 주소를 그대로 쓰되 그 안의 가격·결제 버튼·결제 고지를 응답에서 빼고 보상 고지와 「광고 보고 열기」 버튼을 두며, 광고는 그 버튼(또는 「다시 시도」)의 누름에서만 요청하고 두 번째 확인 창 없이 바로 띄우고, 광고가 닫힌 뒤 서버 확인을 기다리는 동안과 실패·광고 없음은 버튼 자리 안에서 문장과 「다시 시도」 로 말하며, 확인되면 상세 풀이 열기 화면에 본문을 보이고, 재열람 기간 안의 기록이 있는 브라우저에는 모드와 상관없이 날짜가 든 안내와 「상세 풀이 보기」 를 둔다.
>
> 부연:
>
> - 결과 화면 카드(UX-ad-open-global-01)는 흰 card 한 겹·테두리 버튼이다. 결과 화면 주 버튼(「궁합 보러 가기」)은 그대로라 장밋빛 채움을 늘리지 않는다. 상세 화면(UX-ad-open-global-02)에서는 「광고 보고 열기」 가 유일한 행동이라 주 버튼이다.
> - 결과 화면 카드에서 시작한 광고도 확인되면 상세 화면으로 넘어가 본문을 보인다. 결과 화면 안에 본문을 펼치지 않는다. 상세 본문의 자리는 하나다(PRD 3절 「열린 상세 본문」 은 상세 화면).
> - 광고 모드에서 결제로 넘기는 대체 길을 두지 않는다(PRD N절 가정). 광고 없음이면 안내와 「다시 시도」 뿐이고 결과 화면 기본 풀이는 그대로다.
> - 고정 구매 막대는 광고 모드에서 두지 않는다. 광고 열기 카드를 따라 다니는 막대는 만들지 않는다(광고를 졸라 대는 꼴이 된다).
> - 영어판: 광고 모드를 해외 판매 막힘(OVERSEAS_SALES)보다 먼저 본다. 광고 모드에서는 UXDR-0018 의 「유료 안내 자리 전체를 뺀다」 대신 그 자리에 광고 열기 카드를 두고 결제 화면 주소에서는 결제 불가 화면 대신 상세 풀이 열기 화면을 둔다. 결제 모드에서는 UXDR-0018·0020 그대로다.
> - 보상 고지 문장은 두 화면이 같은 글이다: 「광고 한 편을 끝까지 보면 이 상세 풀이가 이 브라우저에서 30일 동안 열려요. 광고를 보지 않아도 기본 풀이는 그대로 볼 수 있어요.」(AC-002 의 꼴을 해요체로).
> - 확인 실패·연결 끊김 뒤의 「다시 시도」 는 먼저 같은 요청이 그 사이 확인됐는지 서버에 묻고, 아니면 새 광고를 요청한다. 늦게 온 콜백 때문에 광고를 한 편 더 보게 하지 않으려는 것이다. 이것이 서버에서 되는지는 엔지니어 트랙 ADR 이 정한다.
> - 기록이 있는 결과는 결제 모드에서도 결제 안내 카드 대신 「상세 풀이 보기」 카드와 열린 본문을 둔다(REQ-006). 기록이 없는 결과의 결제 모드 화면은 바꾸지 않는다.
> - 상세 본문의 렌더는 산 리포트가 열린 뒤와 같다. 열어보기 버튼과 청약철회 고지는 광고로 연 본문에 두지 않는다(판매가 아니다).
> - 색·서체·여백은 DESIGN.md 토큰 그대로다. 새 부품: 버튼 자리 안의 상태 띠(gold 10% + card 면, text 16px 700, 아이콘 + 문장)와 점 셋 상태 줄이다. 띠는 카드 안 한 단계 중첩이라 화면 규칙 5 안이다. DESIGN.md 는 고치지 않는다(여러 에픽의 S3 승인이 그 blob 을 묶는다). 구현 PR 이 부품 줄을 DESIGN.md Components 에 더할지 정한다.

### 4.4 프로젝트 DESIGN.md

- 출처: `DESIGN.md` (승인 blob `6ae79a35a3896bf7692f3b18490ae89e81514909`)

원문:

> # 교차운세 DESIGN
>
> 2026-11-04 다시 씀(밝은 파스텔 판): 사용자 피드백(남색 밤하늘·금빛·세리프가 「Claude 로 만든 티가 난다」, 주 사용자는 여성)을 받아 사용자가 「밝은 파스텔 잡지풍」을 골랐다. 같은 날 앞서 쓴 밤하늘·금빛 판은 이 파일의 앞 판(git 기록)에 있고 더는 정본이 아니다.
>
> 제품 전체 화면의 시각 정본이다. S3 디자이너가 쓰고 S3 승인 묶음이 이 파일의 blob 을 함께 묶는다.
> 값의 출처는 Source 저장소 `apps/web/app/globals.css` 의 `@theme` 과 `apps/web/components/ui.ts` 다. 이 파일과 그 둘이 어긋나면 코드가 지금 사용자가 보는 화면이므로 이 파일을 코드에 맞춘다. 값을 바꿀 때는 `globals.css`·`ui.ts`·이 파일을 같은 PR 에서 함께 고친다(`ui.ts` 머리 주석이 말하는 캔버스 디자인 시스템 보드도 함께). 이 판의 값은 파스텔 개편 가지(`design/pastel-tokens`)의 `globals.css` 를 따른다. main 에 병합되기 전까지 운영 화면은 앞 판(밤하늘)이다.
> 토큰 이름은 옛 밤하늘 판에서 왔고 화면 300여 곳이 쓰므로 그대로 두고 뜻만 옮겼다: `ink` = 페이지 바탕(아이보리), `gold` = 주 강조색(장밋빛), `gold-soft` = 진한 강조 글자. 이름이 금빛을 말하지 않는다. 글에서 「주 강조색」·「장밋빛」은 `gold` 를 가리킨다.
> 이번 개편은 frontmatter 와 Overview·색 역할·서체·깊이·개선 대상·기본값 반증 절만 새로 썼다. 「단계 토큰」·「Components」·「화면 규칙」 본문 가운데 옛 값을 말하는 줄(입력칸의 line 테두리, 결제 구획의 금 70% 2px 테두리와 남색 그라데이션, 입력칸 포커스 gold 60% 3.9:1, 고정 구매 바의 검정 그림자 등)은 아직 다시 쓰지 않았다. 어긋나면 frontmatter 와 이 파일의 색 역할·대비 표가 우선한다.
> 처음 쓴 판(2026-11-02, epic-20261102 S3)은 와이어프레임 중립값을 정본으로 적어 실제 사이트와 달랐다. 그 판에서 나온 결정 가운데 화면 구조에 관한 것(기능 줄, 결과 수 줄, 고지 띠, 접힘, 동의 띠, 보조 진입 링크, 시기 특징 문단)은 이 판의 토큰으로 옮겨 살렸다.
>
> ## Overview
>
> 따뜻한 아이보리 바탕(#fbf7f2) 위에 흰 카드가 놓인 밝은 화면이다. 다이어리나 잡지 지면처럼 읽히게 한다. 장밋빛 버튼(#b4475f) 하나와 둥근 고딕 제목이 눈길을 이끈다. 바탕 위쪽 왼쪽에는 살구빛(#fce6dc)이 오른쪽에는 라일락빛(#ebe4f7)이 옅게 번져 첫 화면 머리만 조금 화사하다. 살구와 라일락은 면과 빛에만 쓰고 글자색으로 쓰지 않는다. 네 가지 풀이를 겹쳐 본다는 제품의 뜻은 장식 그림이 아니라 로딩 화면에서 네 점이 가운데로 모이는 움직임 한 곳에만 담는다. 장밋빛은 누를 곳 하나와 고른 것·링크·숫자에만 쓴다. 벽돌 붉음·푸름·짙은 황금 세 상태 색은 오류·지우기와 풀이 사이 갈림·일치를 말하는 자리에만 쓴다. 제목은 둥근 고딕(Gowun Dodum)이고 읽는 글은 Noto Sans KR 이다. 세리프는 쓰지 않는다. 말투는 친구에게 권하는 짧은 해요체이고 결제 화면만 꾸밈 없이 사실을 `~습니다` 로 말한다.
>
> 하지 말 것: 다크 판 만들기, 세리프 제목(아이보리 바탕과 만나면 흔한 조합이 된다), 보라 그라데이션, 장밋빛 번짐(글로우), 카드 안 카드, 큰 숫자 히어로, 별·달·타로 장식 그림, 영문 대문자 눈썹 라벨, 살구·라일락을 글자색으로 쓰기.
>
> ## 색 역할 (Colors)
>
> 밝은 한 벌만 있다(`color-scheme: light`). 대비 값은 WCAG 2 상대 휘도 식으로 손으로 계산했다(sRGB 선형화 뒤 0.2126R + 0.7152G + 0.0722B 소수 둘째 자리 반올림). 반투명 색은 브라우저처럼 sRGB 에서 바탕과 섞은 값으로 쟀다. 본문 4.5:1 큰 글자(24px 이상 굵게 18.7px 이상)·컨트롤 경계·포커스 표시 3:1 이 합격선이다(`ui-quality.md` 1절 1). 이 합격선은 이 파일로도 낮추지 않는다. 표의 「약 #xxxxxx」 는 섞은 뒤의 면 색이다.
>
> | 역할 | 이름 | 값 | 쓰는 곳 |
> |---|---|---|---|
> | 바탕 | ink | #fbf7f2 | 페이지 바탕, 주 버튼 위 글자, 조용한 버튼 바탕 |
> | 바탕 빛 | (토큰 아님) | peach #fce6dc, lilac #ebe4f7 | `body` 위쪽 타원 radial 둘. 왼쪽 위(15% -5%)에 살구 오른쪽 위(95% 0%)에 라일락이 번져 첫 화면 머리만 화사하다 |
> | 가라앉은 면 | ink-soft | #f5eee8 | 조용한 면·접힘 바탕, 고정 구매 바(95%) |
> | 올린 면 | card | #ffffff | 카드, 입력칸·선택 칸 바탕, 링크 상자, 동의 띠, 기능 줄 hover·focus |
> | 장식 선 | line | #ece2da | 카드 테두리, 기능 줄 사이 선, 장식 구분선(`.thin-rule`). 컨트롤 경계로 쓰지 않는다 |
> | 컨트롤 경계 | border | #958690 | 입력칸·고르지 않은 선택 칸 테두리. 비텍스트 대비 3:1 이 목표인 새 토큰이다 |
> | 전경 | text | #2e2530 | 본문·제목 |
> | 보조 전경 | muted | #6e6169 | 설명 한 줄, 보조 안내, 조용한 버튼 테두리 |
> | 주 행동 | gold | #b4475f | 주 버튼 바탕, 링크 글자, 고른 칸, 결과 수 숫자, 보조 버튼 글자 (장밋빛) |
> | 진한 강조·포커스 | gold-soft | #8f3550 | 포커스 고리, 결제 구획 상품 이름, 동의 띠 처리방침 링크 |
> | 면 장식 | lilac | #ebe4f7 | 바탕 빛과 면 장식 전용. 글자색으로 쓰지 않는다 |
> | 면 장식 | peach | #fce6dc | 바탕 빛과 결제 구획 윗면(그라데이션 시작색) 전용. 글자색으로 쓰지 않는다 |
> | 위험·갈림 | split | #c0453b | 입력 오류 테두리(60%), 지우기, 풀이가 갈린 표시 |
> | 일치 | consensus | #366aa8 | 풀이가 맞은 표시 |
> | 다수·주의 | majority | #8a6208 | 풀이 다수 표시, 개발 모드 결제 고지(10% 면 + 30% 테두리) |
>
> 잰 대비:
>
> | 전경 / 바탕 | 대비 | 판정 |
> |---|---|---|
> | text / ink | 13.83:1 | 본문 합격 |
> | text / ink-soft | 12.83:1 | 본문 합격 |
> | text / card | 14.74:1 | 본문 합격 |
> | text / peach(결제 구획 윗면) | 12.28:1 | 본문 합격 |
> | text / lilac | 11.92:1 | 본문 합격 |
> | text / 고지 띠 면(gold 10% + card, 약 #f8edef) | 12.88:1 | 본문 합격 |
> | text / 강조 카드 면(gold 8% + ink, 약 #f5e9e6) | 12.41:1 | 본문 합격 |
> | muted / ink | 5.50:1 | 본문 합격 |
> | muted / ink-soft | 5.11:1 | 본문 합격 |
> | muted / card | 5.87:1 | 본문 합격 |
> | muted / 강조 카드 면(약 #f5e9e6) | 4.94:1 | 본문 합격 |
> | muted / peach | 4.89:1 | 본문 합격. 여유가 0.4 라 결제 구획 윗면에서 muted 를 흐리게(`/70` 등) 쓰지 않는다 |
> | muted / lilac | 4.75:1 | 본문 합격 |
> | gold / ink | 4.91:1 | 링크·숫자 합격 |
> | ink / gold | 4.91:1 | 주 버튼 글자 합격 |
> | card(흰 글자) / gold | 5.24:1 | 합격 |
> | gold / card | 5.24:1 | 링크 상자 주소 합격 |
> | gold / ink-soft | 4.56:1 | 합격. 여유가 0.06 뿐이다 |
> | gold / peach | 4.37:1 | 미달 — 결제 구획 윗면에서 gold 글자는 작은 크기로 못 쓴다(큰 글자 3:1 은 합격) |
> | gold / lilac | 4.24:1 | 미달 — 라일락 면 위에 gold 글자를 얹지 않는다 |
> | gold / gold 15% + card(보조 버튼 면, 약 #f4e3e7) | 4.24:1 | 미달 — 글자를 gold-soft 로 바꾸면 6.08:1 |
> | gold / gold 15% + ink(약 #f0dddc) | 4.01:1 | 미달 — 글자를 gold-soft 로 바꾸면 5.76:1 |
> | gold / gold 12% + ink(고른 칸, 약 #f2e2e0) | 4.18:1 | 미달 — 카드 위(약 #f6e9ec)는 4.44:1 이라 이것도 미달 |
> | gold / gold 8% + ink(강조 카드 면, 약 #f5e9e6) | 4.41:1 | 미달 — 강조 카드 안 gold 글자 |
> | gold-soft / ink | 7.05:1 | 포커스 고리·진한 글자 합격 |
> | gold-soft / card | 7.52:1 | 합격 |
> | gold-soft / ink-soft | 6.54:1 | 합격 |
> | gold-soft / peach | 6.26:1 | 결제 구획 상품 이름 합격 |
> | gold-soft / lilac | 6.08:1 | 합격 |
> | border / card | 3.45:1 | 입력칸 경계 합격 |
> | border / ink | 3.23:1 | 합격(바깥 바탕 쪽) |
> | border / ink-soft | 3.00:1 | 경계선 합격. 반올림 오차 안이라 입력칸을 ink-soft 면 안에 두지 않는다 |
> | 입력칸 포커스 테두리 gold 60%(card 위, 약 #d2919f) / card | 2.53:1 | 미달 — 바깥 ink 쪽 2.38:1. 테두리를 gold 100% 로 하면 card 위 5.24:1 |
> | 입력칸 오류 테두리 split 60%(card 위, 약 #d98f89) / card | 2.55:1 | 미달 — 오류는 필드 옆 문장으로도 알린다(규칙 9). split 100% 로 하면 5.05:1 |
> | split / ink | 4.74:1 | 합격 |
> | split / card | 5.05:1 | 합격 |
> | split / ink-soft | 4.40:1 | 미달 — 접힘 면 위 오류 글자 |
> | split / split 15% + ink(상태 배지, 약 #f2dcd7) | 3.85:1 | 미달 — card 위(약 #f6e3e2) 4.09:1 |
> | consensus / ink | 5.20:1 | 합격 |
> | consensus / card | 5.55:1 | 합격 |
> | consensus / ink-soft | 4.83:1 | 합격 |
> | consensus / consensus 15% + ink(상태 배지, 약 #dde2e7) | 4.26:1 | 미달 — card 위(약 #e1e9f2) 4.53:1 은 합격 |
> | majority / ink | 5.14:1 | 합격 |
> | majority / card | 5.48:1 | 합격 |
> | majority / ink-soft | 4.77:1 | 합격 |
> | majority / majority 10% + card(개발 모드 고지, 약 #f3efe6) | 4.77:1 | 합격 |
> | majority / majority 15% + ink(상태 배지, 약 #eae1cf) | 4.22:1 | 미달 — card 위 4.45:1 도 미달 |
> | gold 70%(ink 위, 약 #c97c8b) / ink(눈썹 라벨 11~12px) | 2.92:1 | 미달 — gold 80%(12px 글자)는 3.49:1 로 이것도 미달 |
> | muted 테두리 / card(조용한 버튼) | 5.87:1 | 경계 합격(ink 위 5.50:1) |
> | line / ink | 1.20:1 | 미달 — 쓰는 곳 제한 |
> | line / ink-soft | 1.11:1 | 미달 — 쓰는 곳 제한 |
> | line / card | 1.28:1 | 미달 — 쓰는 곳 제한 |
> | card 면 / ink | 1.07:1 | 미달 — 카드는 면이 아니라 내용으로 묶인다 |
> | ink-soft 면 / ink | 1.08:1 | 미달 — 면 차이로 경계를 알리지 못한다 |
> | peach 면 / ink | 1.13:1 | 미달 — 장식 면이라 경계 역할을 맡기지 않는다 |
> | lilac 면 / ink | 1.16:1 | 미달 — 장식 면이라 경계 역할을 맡기지 않는다 |
> | 보조 버튼 면 gold 15% + card / card | 1.24:1 | 미달 — 버튼임을 글자로만 알린다 |
>
> 미달 조합을 쓰는 규칙:
>
> - line 은 정보 없는 구분선과 안의 글자가 이미 컨트롤을 알리는 버튼 테두리(button-outline)에만 쓴다. 컨트롤 경계는 border 토큰이다.
> - 입력칸과 고르지 않은 선택 칸은 border 테두리(card 위 3.45:1)와 흰 면으로 경계를 알린다. 이전 판의 3:1 미달(U-10)은 이번 개편으로 풀렸다.
> - 포커스 때 입력칸 테두리와 오류 테두리는 60% 불투명이라 2.5:1 이다. 개선 대상이다(U-15).
> - 같은 색 글자를 그 색의 10~15% 면에 얹는 꼴(보조 버튼·고른 칸·상태 배지)은 밝은 판에서 4.5:1 에 못 미친다. 개선 대상이다(U-15). 새 화면에서는 면 위 글자를 gold-soft 나 text 로 둔다.
> - peach·lilac 위에는 text·muted·gold-soft 글자만 놓는다. gold·split 글자는 두지 않는다.
> - 보조 버튼은 면 경계가 1.24:1 이라 글자 없이 아이콘만 두지 않는다.
>
> 밝은 화면에서 주 행동이 가장 먼저 보이는지: 화면에서 가장 진하고 채도 있는 면은 장밋빛 주 버튼(#b4475f, 휘도 0.15)이다. 흰 카드는 바탕보다 한 단계만 올라가(1.07:1) 버튼보다 앞서 보이지 않는다. 결제 구획은 살구에서 흰색으로 흐르는 면과 장밋빛 30% 테두리와 옅은 그림자를 쓰지만 면이 옅어서 채움 버튼보다 상자가 먼저 보이지는 않는다. 다만 상자 안에 상자가 다시 들어가는 깊이는 남아 있다(U-05).
>
> 색 리터럴은 `globals.css` 의 `@theme` 에만 둔다. 화면 코드는 `var(--color-*)` 로만 부른다. 지금 예외는 결제 구획 그림자 `rgba(180,71,95,0.25)`(`components/premium/productSection.ts`), 고정 구매 바 그림자 `rgba(0,0,0,0.45)`(`components/StickyBuyBar.tsx`), 인쇄 구획의 `#fff`·`#000`·`#444`(`globals.css`) 셋이다. 옛 판의 결제 구획 윗면 `#262b3d` 는 peach 토큰으로 바뀌어 없어졌다. 새 화면에서 늘리지 않는다.
>
> ## 서체 (Typography)
>
> - 가족 둘: 제목은 Gowun Dodum(둥근 고딕, `--font-display`, Tailwind `font-display`), 본문은 Noto Sans KR(`--font-body`). 웹 글꼴로 내려받는다. 세리프는 쓰지 않는다. 둘 다 고딕 계열이라 구분은 글자 끝의 둥근 맛과 크기로 한다. 옛 판처럼 바탕체와 고딕으로 갈리지 않으므로 제목 크기를 본문보다 분명히 키운다.
> - 붓글씨 꼴(Nanum Brush Script, OFL, `brushFamily`)은 예외 한 곳이다. 흔들어 뽑는 운세 결과 화면의 화선지 판 안 시조 세 줄(22px 400, text 색)과 그 판을 옮긴 저장 이미지에만 쓴다. 제목·버튼·풀이·안내에는 쓰지 않는다. 운영자가 「수묵화 위 붓글씨 느낌의 시조」 를 정해서 들였다(omikuji-draw idea.md N절, UXDR-0028). 웹 글꼴로 내려받지 못하면 Gowun Dodum 으로 떨어지고 그때도 줄 셋은 그대로 읽힌다. 붓 획이 가늘어 22px 아래로 줄이지 않는다.
> - 제목 서체는 h1·h2·기능 이름·상품 이름에만 쓴다. 버튼·입력·고지·숫자에는 본문 서체를 쓴다.
> - 숫자: 결과 수처럼 견줘 보는 숫자에만 `tabular-nums` 를 건다. 본문 숫자에는 걸지 않는다(`design-korean.md` 5절).
> - 굵기: 400(본문), 600(버튼·짧은 강조·링크 상자 주소), 700(기능 이름·고지 문장·결과 수 숫자). 제목은 화면 코드가 700 을 건다. 그러나 Gowun Dodum 은 400 한 굵기만 있고 글꼴 주소(`app/[locale]/layout.tsx`)도 굵기를 달지 않았다. 700 은 브라우저가 겉만 두껍게 덧칠한 가짜 굵기다(U-16).
> - 자간: 한글은 0 이다. 제목에 음수 자간을 주지 않는다. 눈썹 라벨의 넓은 자간(0.3~0.35em)은 0.08em 으로 줄였다. 영문 대문자 라벨 자체는 남아 있다(U-04).
> - 줄바꿈: 제목·버튼·상품 이름에 `break-keep`. 링크 상자 주소는 한 줄 말줄임(`truncate`).
>
> | 역할 | 크기 | 행간 | 굵기 | 지금 쓰는 곳 |
> |---|---|---|---|---|
> | display | 36px(640px 이상 48px) | 1.25 | 700 | 메인 소개 제목 |
> | title | 30px | 1.2 | 700 | 입력 화면·결제 구획 상품 이름 제목 |
> | name | 17px | 1.5 | 700 | 기능 줄 이름 |
> | body | 16px | 1.625 | 400(고지 700) | 고지 띠, 결제 동의 칸, 긴 읽기 글 |
> | small | 14px | 1.625 | 400·600 | 보조 버튼 글자, 짧은 설명, 링크 상자 주소, 글자 링크. 지금 화면 코드에서 가장 많이 쓰는 크기다(86곳) |
> | caption | 13px | 1.625 | 400 | 기능 줄 설명 한 줄, 입력 화면 안내 |
>
> - 주 버튼 글자는 18px 600, 결제 버튼은 20px 700 이다.
> - 결과 화면 제목은 24px 700 muted 다. 이 제목이 바로 위 영문 눈썹과 한 줄에 붙어 비좁다(U-04).
> - 12px 는 토큰이 아니다. 지금 입력 화면 개인정보 안내, 결제 구획의 「무료로 이미 본 것」, 결제 화면 전달 방법 안내가 12px 다. 고지 문장과 동의 칸 문구는 body 아래로 줄이지 않는다는 규칙(UXDR-0002·0003)에 어긋나 개선 대상이다(U-11).
> - 긴 읽기 글(결과 풀이 문단)은 body 16px 이상이 기준이다(`ui-quality.md` 1절 12). 14px 로 쓴 긴 문단이 있으면 개선 대상으로 올린다.
>
> ## 단계 토큰 (Layout·Shapes)
>
> - 여백: 4·8·12·16·20·24·32·48·56(Tailwind 1·2·3·4·5·6·8·12·14). 화면 좌우 여백 24(640px 이상 32), 카드 안 20, 링크 상자 안 16, 묶음 사이 24~32, 공유 묶음처럼 큰 구획 앞 56.
> - 반경: 버튼은 알약(`rounded-full`), 입력칸·선택 칸·고지 띠 12(`rounded-xl`), 카드·링크 상자 16(`rounded-2xl`), 결제 구획 24(`rounded-3xl`), 동의 띠 버튼 6(`rounded-md`). 자식 반경은 부모 반경을 넘지 않는다.
> - 아이콘: 16px, 선 굵기 2 한 세트(고정 구매 바의 아래 꺾쇠). 장식이라 `aria-hidden`. 기능 줄 끝 꺾쇠는 지금 유니코드 `›` 글자다(U-12).
> - 컨트롤 높이: 주 버튼 56, 결제 버튼 64, 입력칸 48, 보조·테두리 버튼·선택 칸·조용한 버튼 44, 기능 줄 약 82(위아래 16 + 이름 + 설명).
> - 터치 대상: 44px 이상. 글자 링크도 누르는 자리 높이를 44 로 둔다(`min-h-11` + `inline-flex items-center`, 고지 띠 링크가 이미 이 꼴이다). 이웃 대상과 8px 이상 띄운다.
> - 포커스: `a`·`button`·`summary`·`[tabindex]` 는 `globals.css` 기본 층이 gold-soft 2px 실선 고리, 2px 띄움을 한 번에 준다. 화면에서 `outline-none` 으로 지우지 않는다. 입력칸은 고리 대신 테두리를 gold 60% 로 바꾼다(3.9:1). 결제 구획은 `scroll-mt-4` 로 머리에 붙지 않게 내린다.
> - 폭: 375px 에서 한 열이고 가로 넘침이 0 이다. 본문 최대 폭은 640px 이다. 지금 결과·메인은 `max-w-2xl`(672px) 틀에 좌우 여백 24~32 라 글 폭이 608~624px 로 이 안에 든다. 입력·지운 뒤처럼 한 가지 일만 하는 화면은 `max-w-md`(448px) 틀을 쓴다. 고정 띠(동의·구매)의 안 내용도 `max-w-2xl` 로 가운데 둔다.
> - 1280px 에서도 한 열이다. 기능 줄을 나란한 열로 바꾸는 배치는 아직 구현되지 않았다.
>
> ## 깊이 (Elevation)
>
> - 높이는 그림자가 아니라 면 한 단계(ink → 흰 card)와 line 테두리로 준다. 밝은 판에서 이 한 단계는 1.07:1 이라 면만으로는 경계가 거의 안 보인다. 카드는 line 1px 테두리가 함께 받쳐 주고 내용으로 묶인다.
> - 결제 구획은 예외로 옅은 그림자 하나를 쓴다: `0 8px 30px -12px` 장밋빛 25%(`rgba(180,71,95,0.25)`). 아래로만 8px 내려가고 퍼짐을 -12px 줄여 옆으로 번지지 않는다. 옛 판의 오프셋 0 금빛 번짐(`0 0 40px`)과 2px 금 테두리·남색 그라데이션은 걷었다. 바깥 틀은 1px 장밋빛 30% 테두리와 살구→흰색 그라데이션이다. 그라데이션 상자라는 점은 남아서 안쪽 중첩과 함께 U-05 에서 계속 본다.
> - 그 밖의 그림자는 화면 위에 떠서 내용을 가리는 것에만 쓴다. 고정 구매 바 하나다. 코드의 그림자는 아직 옛 밤하늘 값(위로 8px 흐림 24px 검정 45% 뒤 흐림 `backdrop-blur`)이라 밝은 바탕에서 지저분하게 퍼진다. 개선 대상이다(U-17).
>
> ## Components
>
> - 주 버튼(button-primary, `ui.ts` `buttonPrimary`): 금색 채움, ink 글자 18px 600, 높이 56, 알약, 누르면 0.98 로 줄고 동작 줄이기면 줄지 않는다. 비활성은 60% 불투명. 한 화면에 하나다. 결제 버튼은 같은 꼴에 높이 64·20px 700 이다. 고정 구매 바 버튼은 같은 바탕(`buttonPrimaryBase`)에 상품 이름과 가격을 양 끝에 둔다.
> - 보조 버튼(button-secondary): gold 15% 채움, gold 글자 14px 600, 높이 44, 알약. 공유처럼 주 버튼 다음으로 권하는 행동에 쓴다.
> - 테두리 버튼(button-outline): 채움 없음, line 1px 테두리, text 글자 14px 600, 높이 44, 알약. 링크 복사, 「처음으로」 같은 이동에 쓴다.
> - 조용한 버튼(button-quiet): ink 바탕, muted 1px 테두리, text 글자 14px 700, 높이 44 이상, 반경 6. 고르는 쪽을 몰지 말아야 하는 버튼 쌍(동의 띠의 허용·거부)에 둘 다 같은 꼴로 쓴다. 주 행동 색을 받지 않는다.
> - 카드(card, `ui.ts` `card`): card 바탕, line 1px 테두리, 반경 16. 목록 칸·해설 카드·상품 칸이 모두 이 바탕이다. 카드 안에 카드를 넣지 않는다.
> - 강조 카드(card-accent, `ui.ts` `cardAccent`): gold 8% 바탕, gold 25% 테두리. 한 화면에 하나만.
> - 입력칸(field, `ui.ts` `field`): ink-soft 바탕, line 테두리, 높이 48, 반경 12. 포커스면 테두리 gold 60%, `aria-invalid` 면 split 60%. 입력 글자는 16px 이상(확대 방지).
> - 선택 칸(choice, `ui.ts` `choice`): 성별·양력음력처럼 여럿 중 하나. 높이 44, 반경 12, 14px 600. 고른 칸만 gold 테두리·gold 12% 면·gold 글자다. 안 고른 칸은 line 테두리·muted 글자다.
> - 링크 상자(link-box, `components/fortune-calendar/link-box.ts` + `LinkActions.tsx`): 남에게 보낼 주소 한 칸. 위에서부터 이름 한 줄(14px 600), 한 줄로 줄인 주소(gold 14px 600 밑줄, `truncate`), 그 아래 같은 너비 버튼 한 쌍(왼쪽 보조 버튼 「공유」, 오른쪽 테두리 버튼 「링크 복사」). 바깥은 card 바탕·line 테두리·반경 16·안 여백 16. 공유 시트가 없는 브라우저에서 「공유」 는 복사로 대신한다. 복사하면 버튼 글자가 2초 동안 복사했다는 문구로 바뀌고 `aria-live="polite"` 로 읽힌다(결과 공유 묶음은 아직 `aria-live` 가 없다). 결과 공유 묶음(`components/ShareBar.tsx`)도 같은 버튼 한 쌍을 카드(안 여백 20) 안에 둔다. 2026-11-04 PR #362 로 결과 화면 그룹 자리의 초대 링크와 그룹 화면 초대 링크(`GroupInviteLink.tsx`)에 들어갔다. 궁합 초대(`InviteLink.tsx`)는 상자 없이 같은 버튼 한 쌍만 쓴다.
> - 기능 줄(feature-row, `components/home/HomeDashboard.tsx`): 메인 기능 목록. 위아래 line 실선 사이 줄 전체가 링크 하나이고 안에 이름(h2, name)과 설명 한 줄(caption, muted), 오른쪽 꺾쇠. 셋은 같은 높이·같은 단계이고 어느 하나도 주 행동 색을 받지 않는다. hover·focus 때 card 바탕이 그 한 줄에 생긴다.
> - 결과 수 줄: 본문 15px 한 줄 안에 숫자만 gold 700 `tabular-nums`.
> - 고지 띠(notice-band, `components/open-step/notice-style.ts`): 결제 화면 제한 사실 문장. gold 10% 를 card 에 섞은 면, text 16px 700. 지금 왼쪽에 4px 금 줄이 있다(U-13). 첫 화면 법적 공지(`components/NoticeBanner.tsx`)는 card 바탕에 gold 40% 테두리를 두르고 링크를 44px 높이로 둔다.
> - 접힘(disclosure): `details`/`summary`. 제목 줄은 글자로 「더 보기/접기」 처럼 일어날 일을 말하고 펼침을 `aria-expanded` 나 `open` 으로 알린다. 교차 비교·풀이 근거는 접힘 안에만 둔다(ADR-0003).
> - 결제 구획(Paywall, `components/Paywall.tsx` + `components/premium/productSection.ts`): 상품 이름(title, gold-soft), 한 줄 소개, 받는 것 목록, 「무료로 이미 본 것」 접힘, 미리보기, 그 아래 line 으로 나눈 결제 칸. 바깥 틀은 반경 24·gold 70% 2px 테두리·#262b3d→ink-soft 그라데이션·금빛 번짐이다. 중첩·번짐·눈썹이 개선 대상이다(U-05, U-04).
> - 고정 구매 바(sticky-buy-bar, `components/StickyBuyBar.tsx`): 결과를 내리는 동안 화면 아래에 뜨는 바. ink-soft 95% 면, gold 40% 위 테두리, 안에 주 버튼 하나(상품 이름 … 가격 + 아래 꺾쇠). 누르면 결제 구획으로 스크롤하고 포커스를 옮긴다. 결제 구획이 보이거나 지나가면 숨는다. 아이폰 홈 막대 자리(`safe-area-inset-bottom`)만큼 아래를 띄운다.
> - 동의 띠(consent-band, `components/analytics/ConsentBanner.tsx`): 화면 아래 고정 띠. card 바탕과 위쪽 line 한 줄, 뒤를 덮는 막·모달 없음, 포커스를 가두지 않음. 설명 한 문장(14px text), gold-soft 처리방침 링크 한 줄, 조용한 버튼 둘(허용·거부)을 같은 너비로 한 줄. 띠 높이를 `--consent-banner-h` 로 알려 본문 끝 여백과 `scroll-padding-bottom` 을 그만큼 둔다. 수락 버튼은 `data-sdlc-consent="accept"` 를 단다.
> - 보조 진입 링크(entry-link): 화면에 이미 주 버튼이 있을 때 다른 결제·상세 화면으로 가는 세 번째 길. gold 글자 14px(small) 700, 밑줄(4px 띄움), 채움·테두리 없음, 누르는 자리 높이 44. 곁의 본문(16px)이나 선택 칸 글자(14px)보다 크게 두지 않아 그 화면의 주 흐름보다 앞서 보이지 않게 한다. 끝 화살표·가운데점 없이 누르면 일어날 일과 가격을 글로 말한다. 첫 사용은 결과 페이지 시기 특징 뒤 luck-deep 진입(UXDR-0021).
> - 시기 특징 문단: 다른 브라우저 결과의 선택지 없는 한 문단. body·text, 테두리·채움 없음. 반응 항목 칸(card)과 모양을 달리해 고를 수 있는 것으로 읽히지 않게 한다.
> - 로딩 화면(`components/LoadingScreen.tsx`): 네 점이 가운데로 모이는 그림 아래 지금 하는 일을 한 줄씩 바꿔 보인다. 문구 묶음은 화면마다 따로다(`reading`·`match`·`luck` 등). 동작 줄이기면 가운데 빛만 3초 주기로 숨 쉰다.
> - 법적 고지 절(처리방침 Google Analytics 항목): `h2` 아래 소제목 `h3` 로 칸을 나누고 표 대신 정의 목록(`dl`)을 줄마다 쌓아 375px 에서 넘치지 않게 한다.
> - 체계 절(유형 페이지 네 체계 절, UXDR-0025): `h2`(제목 서체 24px) 아래 체계마다 line 실선 사이 한 줄 묶음. 체계 이름 `h3`(제목 서체 17px, text) → 값 이름(본문 16px 700, gold-soft) → 풀이(본문 16px). 상자·아이콘·체계별 색을 쓰지 않는다. 순서는 사주·서양 점성술·수비학·태국 점성술 고정.
> - 펼친 FAQ(유형 페이지 FAQ, UXDR-0025): 접힘 없이 질문 `h3`(본문 16px 700)과 답(본문 16px)을 line 실선 사이에 쌓는다. 화면 문장과 FAQ 구조화 데이터를 같은 원본에서 만든다.
> - 유형 목록 줄(유형 목록 허브, UXDR-0025): 기능 줄과 같은 꼴. 줄 전체가 링크, 안에 유형 이름(제목 서체 17px)과 한 줄 소개(caption muted), 오른쪽 장식 꺾쇠 SVG. 그림을 두지 않는다(U-14).
> - 같은 행동 버튼의 반복(유형 페이지 결과 만들기 세 자리, UXDR-0025): 같은 글을 쓰고 맨 위·맨 아래만 주 버튼, 가운데는 안내 한 줄 + 테두리 버튼으로 낮춘다. 한 화면 높이 안에 채움 버튼 둘이 함께 보이지 않게 한다.
> - 흔들기 게이지(draw-gauge, UXDR-0028): ink-soft 홈에 border 1px(card 위 3.45:1), 채움은 text 색 한 색(홈 위 12.83:1). 높이 20, 알약. `role="progressbar"` 와 `aria-valuenow` 로 진행을 읽힌다. 움직임 줄이기면 채움을 단계로 끊어 바꾼다. 장밋빛을 쓰지 않는다(누를 곳이 아니다).
> - 화선지 판(ink-paper, UXDR-0028): 뽑기 결과 화면에 하나. card 바탕·line 테두리·반경 16 의 판 안에 위에서부터 붓글씨 시조 세 줄, 오른쪽 끝에 낙관, 판 너비의 수묵화. 판 안에 다른 상자를 넣지 않는다. 수묵화는 먹 한 색이고 그림 위쪽 절반을 옅게 비워 둔다. 일곱 단계 모두 같은 판·같은 색이고 길흉을 색으로 가르지 않는다.
> - 낙관(seal): 48px 정사각, 반경 6, gold-soft 바탕에 card 글자(7.52:1) 16px 제목 서체로 단계 이름 두 글자. 인주 빛을 장밋빛 진한 쪽에서 가져왔다. 화면에서 장식이라 `aria-hidden`, 단계 이름은 h1 이 말한다. 주 버튼(gold 채움)과 같은 화면에 있지만 버튼 모양이 아니고 크기가 작아 누를 곳으로 읽히지 않는다.
> - 출처 줄(UXDR-0032, epic-20261115-i2): 결과 화면 근거 보기 안에서 판정 하나가 따른 출처를 밝히는 글 줄 묶음. 위쪽 line 1px 구분선과 12px 띄움 아래 줄 사이 4px 로 판정 이름(본문 14px 700, text) → 라벨 「따른 문헌」(13px, muted) → 문헌 이름(16px 600, text) → 규칙 요지(16px, text)를 쌓는다. 출처를 정하지 못한 판정은 라벨·문헌 이름·요지 대신 자체 해석 문장(16px, text) 한 줄이다. 상자·배지·아이콘·왼쪽 색 줄을 두지 않고 문헌 판정과 자체 해석 판정을 색으로 가르지 않는다. 근거 보기 면이 ink 든 ink-soft 든 text·muted 가 본문 합격이다.
> - 절 제목(`h2`)은 제목 서체 24px·행간 1.3 이다. 유형 페이지의 기존 다섯 절 제목 크기가 코드에서 다르면 코드 값을 따르고 이 줄을 고친다.
>
> ## 화면 규칙 (UI/UX 개선 기준)
>
> 새 화면을 만들거나 있는 화면을 고칠 때 이 규칙으로 판정한다. 2026-11-04 운영·개발 서버 화면을 직접 보고 찾은 문제에서 나왔다. 규칙에 어긋나는 지금 화면은 아래 「개선 대상」 표에 있다.
>
> 1. **남에게 보낼 링크는 링크 상자로.** 결과·궁합·그룹 주소·초대 링크처럼 남에게 보낼 주소는 글자 링크 한 줄로만 두지 않는다. 링크 상자(이름 + 한 줄 주소 + 「공유」·「링크 복사」 버튼 한 쌍)를 쓴다. 내가 열어 볼 곳(내 결과로 돌아가기, 그룹 화면 열기)은 공유 버튼 없이 이동 버튼(테두리 버튼, 그 화면의 주 행동이면 주 버튼)으로 둔다. 같은 주소에 링크 상자와 이동 버튼을 함께 둘 때는 상자 아래에 둔다.
> 2. **주 버튼은 한 화면에 하나.** 장밋빛(gold) 채움은 그 화면에서 사용자가 가장 먼저 할 일 하나에만 준다. 두 번째 길은 테두리 버튼(또는 공유처럼 권하는 행동이면 보조 버튼), 세 번째 길은 글자 링크(entry-link)다. 고정 구매 바는 결제 구획의 주 버튼과 같은 행동이라 하나로 센다.
> 3. **안내 글은 한 묶음으로.** 폼 앞의 안내·주의·개인정보 글은 상자 하나 안의 목록이나 상자 없는 목록 하나로 묶는다. 줄마다 테두리 상자를 따로 두르지 않는다. 375×667 화면에서 폼의 첫 입력칸이 첫 화면 안에 보여야 한다.
> 4. **눈썹 라벨을 두지 않는다.** 「STEP 1」「CROSSFATE」 같은 영문 대문자 눈썹이나 자간을 넓힌 짧은 라벨을 제목 위·옆에 두지 않는다. 한글 라벨도 넓힌 자간으로 쓰지 않는다. 단계가 정말 정보면 「1/2단계」 처럼 문장 안에서 말한다. 파스텔 개편에서 자간은 0.08em 으로 줄었지만 영문 대문자 눈썹 자체를 두지 않는다는 규칙은 그대로다.
> 5. **카드 안 카드 금지, 중첩은 한 단계까지.** 테두리·면이 있는 상자 안에 다시 테두리·면이 있는 상자를 넣는 것은 한 단계까지다. 그 안의 묶음은 여백과 line 구분선으로 나눈다.
> 6. **로딩 문구는 그 화면의 일을 말한다.** 기다리는 화면의 문구는 지금 여는 화면이 하는 일을 말한다. 그룹 화면을 열 때 개인 결과용 「생년월일로 사주를 세우는 중」 을 보이지 않는다. 새 화면을 만들 때 로딩 문구 묶음도 함께 정한다.
> 7. **막다른 화면에는 처음으로 가는 버튼.** 지운 뒤·찾을 수 없음·결제 불가처럼 다음 할 일이 없는 화면에는 「처음으로」 버튼을 둔다. 그 화면에서 유일한 행동이면 주 버튼으로 둔다. 1초 넘게 걸리는 화면에는 로딩 상태를, 목록이 빌 수 있는 화면에는 다음 행동으로 이끄는 빈 상태를, 서버 호출이 실패할 수 있는 화면에는 원인과 다시 하는 법을 말하는 오류 상태를, 연결이 끊기면 그 사실을 말하는 오프라인 문구를 둔다.
> 8. **터치·포커스·폭.** 누르는 대상은 44px 이상, 포커스 고리는 gold-soft 2px, 375px 에서 한 열·가로 넘침 0, 본문 최대 폭 640px. 고정 띠(동의·구매)가 포커스 받은 요소와 마지막 내용을 가리지 않는다.
> 9. **색만으로 상태를 말하지 않는다.** 고른 칸은 장밋빛과 함께 테두리 굵기·글자로, 오류는 split 테두리와 함께 필드 옆 문장으로 알린다. split(벽돌 붉음)과 gold(장밋빛)는 둘 다 붉은 계열이라 색만으로는 오류와 강조가 갈리지 않는다. 오류는 글자나 모양을 반드시 함께 둔다.
>
> 확인 필요: 결과 화면에서 결제 구획이 사용자의 유형 그림·결과보다 먼저 나온다. 이 순서는 ADR-0005(영역 순서)가 정했으므로 이 파일에서 바꾸지 않는다. 결과보다 결제가 먼저 보이는 문제를 ADR-0005 와 함께 다시 볼 것.
>
> ### 개선 대상
>
> 경로는 Source 저장소 `apps/web/` 기준이다. 등급은 `design-craft.md` 5절(높음: 병합 전에 고친다 / 중간: 후속으로 고친다 / 사소).
>
> | ID | 규칙 | 지금 화면 | 경로 | 등급 |
> |---|---|---|---|---|
> | U-01 | 1 | 그룹 주소·초대 링크가 글자 링크로만 있었다. 2026-11-04 PR #362 로 고쳤다(그룹 초대 링크 상자, 궁합 초대 공유 버튼). 남은 것은 다른 초대 링크 화면 점검 | `components/fortune-calendar/GroupInviteLink.tsx`, `components/InviteLink.tsx` | 끝남 |
> | U-02 | 2 | 한 화면에 장밋빛 채움이 둘 이상인 화면이 있는지 화면마다 본다. 결과 화면은 결제 버튼 + 고정 구매 바(같은 행동) + 공유 보조 버튼이라 규칙 안이다 | 화면 전체 | 사소 |
> | U-03 | 3 | 입력 화면에서 폼 앞에 테두리 상자가 넷(안내 세 줄이 각각 card 상자 + 개인정보 ink-soft 상자) 쌓여 폼이 첫 화면 밖으로 밀린다. 궁합 시작 표시가 있으면 상자가 하나 더 붙는다 | `app/[locale]/birth/page.tsx` 54~77행, `components/start-intent/BirthIntentNotice.tsx` | 높음 |
> | U-04 | 4 | 파스텔 개편(2026-11-04)에서 자간만 0.3~0.35em 에서 0.08em 으로 줄였다. 영문 대문자 눈썹 라벨 자체는 남아 있다. 글자색은 gold 70%·11~12px 이라 ink 위 2.92:1 로 대비도 미달이다(U-15). 영문 대문자 눈썹: 메인 「CROSSFATE」, 입력 「STEP 1」, 결과 「CROSSFATE」(제목과 한 줄에 붙어 비좁다), 궁합·초대·유형·체계·비교·법적 고지·404 머리, 결과·궁합 패널, 결제 구획 상품 눈썹, 성별 고르기 | `app/[locale]/page.tsx` 89행, `birth/page.tsx` 39행, `result/[id]/page.tsx` 421~424행, `match/[id]/page.tsx` 193행, `invite/[id]/page.tsx` 44행, `type/[slug]/page.tsx` 110행, `system/[slug]/page.tsx` 62행, `compare/[slug]/page.tsx` 63행, `legal/[slug]/page.tsx` 133행, `components/NotFoundScreen.tsx` 20행, `components/FortunePanels.tsx` 32행, `components/MatchPanels.tsx` 27·72행, `components/Paywall.tsx` 100행, `components/GenderPick.tsx` 40행 | 중간 |
> | U-05 | 5 | 결제 구획이 상자 안에 미리보기 리포트 카드, 개발 모드 고지 상자, 결제 칸의 고지 띠·동의 칸 상자가 다시 들어가 상자 안 상자 안 상자로 깊다. 파스텔 개편에서 금 2px 테두리·남색 그라데이션·금빛 번짐은 걷었다. 지금 바깥 틀은 장밋빛 1px 테두리 + 살구→흰색 그라데이션 + 아래로 옅은 그림자다. 번짐은 아니지만 그라데이션 상자라는 점과 중첩 깊이는 그대로다 | `components/Paywall.tsx`, `components/premium/productSection.ts`, `components/open-step/CheckoutOpenStepBlock.tsx` | 높음 |
> | U-06 | 확인 필요 | 결과 화면에서 결제 구획이 유형 그림·결과보다 먼저 나온다(ADR-0005) | `components/result-layout/`, `app/[locale]/result/[id]/page.tsx` | 결정 대기 |
> | U-07 | 6 | 그룹 화면 로딩이 개인 결과용 문구 묶음(`reading`, 「생년월일로 사주를 세우는 중」)을 쓴다. 그룹 참여 화면 로딩도 같은지 볼 것 | `app/[locale]/group/[id]/loading.tsx`, `app/[locale]/group/[id]/join/loading.tsx`, `i18n/ko/ui.json` `loading.steps` | 중간 |
> | U-08 | 7 | 2026-11-04 운영에서 지운 뒤 화면이 막다른 화면으로 보였다. 지금 main 의 지운 뒤 화면에는 「처음으로」 테두리 버튼(높이 48)이 있다. 운영 배포판에 이 버튼이 있는지, 다른 막다른 화면(404, 결제 불가)이 있는지 확인할 것. 유일한 행동이면 주 버튼으로 | `app/[locale]/deleted/page.tsx`, `components/NotFoundScreen.tsx`, `components/global-launch/CheckoutUnavailable.tsx` | 중간 |
> | U-09 | 8 | 글자 링크의 누르는 자리가 44px 보다 낮다(입력 화면 「궁합 보러 가기」·처리방침 링크, 결제 화면 환불 규정 링크 등 14px 한 줄, 약 23px) | `birth/page.tsx` 71·98행, `components/open-step/CheckoutOpenStepBlock.tsx` 86행 | 중간 |
> | U-10 | 대비 | 해소됨(파스텔 개편 2026-11-04). 입력칸·안 고른 선택 칸의 테두리를 border 토큰(#958690)과 흰 카드 바탕으로 바꿔 card 위 3.45:1 이 됐다. 포커스·오류 테두리 60% 불투명은 2.5:1 로 남아 U-15 로 옮겼다 | `components/ui.ts` `field`·`choice` | 끝남 |
> | U-11 | 서체 | 고지·동의 성격의 글이 12px 다(입력 화면 개인정보 안내, 결제 구획 「무료로 이미 본 것」, 결제 화면 전달 방법 안내) | `birth/page.tsx` 69행, `components/Paywall.tsx` 123·128행, `components/open-step/CheckoutOpenStepBlock.tsx` 70행 | 중간 |
> | U-12 | 아이콘 | 기능 줄 끝 꺾쇠가 유니코드 `›` 글자다. 한 세트 SVG 로 | `components/home/HomeDashboard.tsx` 67~69행 | 사소 |
> | U-13 | 깊이 | 고지 띠 왼쪽 4px 장밋빛 줄(`border-l-4`)은 파스텔 개편 뒤에도 그대로다. 「1px 넘는 왼쪽 색 줄」 흔적이다. 처음 판의 고지 띠(면 + 반경, 줄 없음)로 돌린다 | `components/open-step/notice-style.ts` | 사소 |
> | U-14 | 이미지 | 유형 그림 32종(jpg·webp 각 32장)이 남색 바탕 원형 그림이라 밝은 화면에서 어두운 덩어리로 튄다. 결정 필요: (가) 밝은 바탕에 맞춰 그림을 다시 만든다(생성 비용이 들고 `scripts/import-type-art.mjs` 로만 넣는다. 해시 `artVersion.ts` 는 손으로 고치지 않는다) (나) 그림은 두고 액자(살구·라일락 면 + 둥근 틀)를 씌워 어두운 덩어리를 감싼다. 공유 이미지(Satori)는 `public/types/*.jpg` 를 그대로 쓰므로 어느 쪽이든 공유 이미지에서 같은 문제가 남는지 함께 본다 | `apps/web/public/types/*.jpg`·`*.webp`, `components/TypeArt.tsx`, `scripts/import-type-art.mjs` | 중간, 결정 대기 |
> | U-15 | 대비 | 파스텔 개편 뒤에도 미달인 짝(색 역할 표): 보조 버튼 gold 글자 4.0~4.2, 고른 칸 gold 글자 4.18(card 위 4.44), 강조 카드 안 gold 글자 4.41, 상태 배지(split·consensus·majority 글자를 같은 색 15% 면에 얹음) 3.85~4.26, 눈썹 라벨 gold 70% 2.92·12px gold 80% 글자 3.49, 결제 구획 윗면 gold 글자(눈썹) 4.37, 접힘 면 위 split 글자 4.40, 입력칸 포커스 테두리 gold 60% 2.53·오류 테두리 split 60% 2.55(3:1 미달). 면 위 글자는 gold-soft 나 text 로 두고 포커스·오류 테두리는 불투명 100% 로 둔다 | `components/ShareBar.tsx`, `InviteLink.tsx`, `fortune-calendar/LinkActions.tsx`, `ui.ts` `field`·`choice`, `NarrativeCard.tsx`, `MatchCard.tsx`, `Paywall.tsx`, `premium/LuckChapterCard.tsx`, 눈썹 라벨이 있는 U-04 의 파일들 | 높음 |
> | U-16 | 서체 | 제목 서체 Gowun Dodum 은 굵기 400 하나뿐인데 화면이 제목에 `font-bold`·`font-semibold` 를 건다(`font-display` 와 같은 줄에 있는 곳이 58개 파일 130곳). 700 은 브라우저가 덧칠한 가짜 굵기라 획이 뭉개질 수 있다. 제목을 400 으로 두고 크기와 색으로 위계를 주거나 굵기가 있는 둥근 고딕으로 바꾼다 | `app/[locale]/layout.tsx` 글꼴 주소, `font-display` 를 쓰는 화면 | 중간 |
> | U-17 | 깊이 | 고정 구매 바가 옛 밤하늘 값 그대로다: 위 그림자 검정 45%(`rgba(0,0,0,0.45)`)와 gold 40% 위 테두리. 밝은 바탕에서는 그림자가 지저분하다. 장밋빛 옅은 그림자나 line 한 줄로 바꾼다 | `components/StickyBuyBar.tsx` 66행 | 사소 |
>
> ## 기본값 반증 (Do's and Don'ts)
>
> 항목마다 「비슷한 요청이면 똑같이 나올 기본값인가」 를 묻고 바꾼 것을 적는다(`ui-quality.md` 4절, `design-craft.md` 2절). 이번 판은 사용자가 「Claude 로 만든 티가 난다」 는 피드백을 주어 방향을 바꾼 판이다. 그래서 새 방향이 AI 기본값 흔적과 겹치는지를 있는 그대로 판정한다. 겹침이 남은 항목은 남았다고 적고 해소했다고 쓰지 않는다. 판정은 이 표를 쓴 디자이너의 자기 반증이며 독립 검토와 추측 시험(카테고리만 듣고 화면을 맞히는 시험)이 따로 필요하다.
>
> | 항목 | 첫 계획 | 기본값인가 | 바꾼 것과 이유 |
> |---|---|---|---|
> | 바탕 | 크림 바탕 + 세리프 + 테라코타 강조 | 일부. 크림 바탕 자체는 Claude 흔적이다. ink #fbf7f2 는 색상각 약 33° 의 따뜻한 아이보리라 바탕만 보면 겹친다 | 크림 바탕을 그대로 두지 않고 세 곳을 비켰다: (1) 세리프를 걷었다 (2) 강조색을 테라코타(10~20°대)가 아니라 색상각 약 347° 의 장밋빛(#b4475f)으로 정했다 (3) 한 겹 크림이 아니라 흰 카드 위에 살구·라일락 면을 더했다. 그래도 아이보리 바탕 자체의 닮음은 남는다. 이 판정은 시안 단계의 추측 시험으로 다시 본다 |
> | 바탕 빛 | 위쪽 모서리에 번지는 두 색 radial 빛 | 일부. 모서리에 옅은 색 얼룩 두 개를 깔아 첫 화면을 꾸미는 것은 AI 랜딩의 번짐 배경(blob)과 모양이 같다 | 라일락 보라 그라데이션을 상자·버튼·제목에 쓰지 않는다. 빛은 `body` 위쪽 40% 안에서 끝나고 한 번만 깔며 글자 대비는 빛이 가장 짙은 자리(peach 12.28:1)에서도 잰다. 닮음이 남아 있어 시안에서 얼룩이 눈에 띄면 빛을 뺀다 |
> | 거의 검정 + 강조 하나 | 짙은 바탕에 강조색 하나 | 아니오. 바탕이 밝고 글자색 #2e2530 은 #111111 근처(채널 차 8 이하)가 아니다. 옛 판의 이 항목(사용자 결정으로 유지했던 밤하늘 #0d0f16)은 이번 개편으로 없어졌다 | 글자색은 순수 검정이 아니라 자주빛이 도는 짙은 색이라 바탕·장밋빛과 한 색조로 묶인다 |
> | 주 행동 색 | 보라 그라데이션 또는 금색 | 일부. 그라데이션은 쓰지 않는다. 다만 「여성 대상 운세 서비스」 하면 분홍·라일락 파스텔을 맞힐 수 있어 카테고리 클리셰와는 겹친다(추측 시험) | 사용자 결정으로 분홍·라일락 방향을 고른 판이다. 장밋빛은 채도를 눌러 대비 4.91:1 을 확보했고 쓰는 자리를 주 버튼·고른 것·숫자·링크로 좁힌다. 라일락·살구는 면 전용이다 |
> | 제목 서체 | 대비 큰 세리프 제목 | 아니오. 세리프가 아니라 둥근 고딕이다. 기본값은 굵은 세리프 제목이었다 | Gowun Dodum 을 제목·상품 이름에만 쓴다. 굵기 400 하나뿐이라 화면이 거는 700 은 가짜 굵기다(U-16). 본문과 둘 다 고딕이라 구분이 약하므로 제목 크기를 키워 위계를 만든다 |
> | 판 구성 | 라이트 판을 뒤집은 다크 쌍 | 예. 보통 다크 판을 함께 만든다 | 밝은 판 한 벌만 둔다(`color-scheme: light`). 면 높이(ink → card)와 대비를 밝은 판 기준으로 따로 쟀다(색 역할 표) |
> | 기능 카드 | 아이콘 + 제목 + 설명 둥근 카드 셋, 같은 그림자 | 예. SaaS 카드 키트 | 그림자 없는 line 실선 줄로 둔다. 셋 다 같은 단계다 |
> | 결과 수 | 큰 숫자 + 작은 라벨 히어로 | 예. 큰 숫자 히어로 흔적 | 본문 크기 한 문장 안에 숫자만 장밋빛 굵게 둔다. 수가 작은 동안의 과장도 피한다 |
> | 결제 구획 | 장밋빛 테두리 + 그라데이션 + 번짐 상자 | 일부. 번짐(오프셋 0 글로우)과 2px 금 테두리·남색 그라데이션은 걷었다. 살구→흰색 그라데이션 상자라는 점은 장식 그라데이션 흔적으로 남는다 | 테두리를 1px 장밋빛 30% 로 얇게 하고 그림자는 아래로만 옅게(번짐이 아님) 줬다. 상자 안 상자 중첩은 남아 개선 대상이다(U-05). 높이는 면 한 단계와 테두리 하나로 준다 |
> | 고지 칸 | 왼쪽 굵은 색 줄 알림 상자 | 예. 「1px 넘는 왼쪽 색 줄」. 코드에 아직 남아 있다 | 개선 대상(U-13). 면과 굵은 글자로만 알린다 |
> | 장식 그림 | 별·달·타로 일러스트 | 예. 추측 시험에서 카테고리만 듣고 맞힌다 | 그리지 않는다. 유형 그림 32장은 결과 내용이라 장식이 아니다. 다만 남색 바탕 원형 그림이 밝은 화면에서 어두운 덩어리로 튀므로 다시 만들거나 액자를 씌울지 정해야 한다(U-14). 새 그림이 필요하면 자산 목록으로 올린다 |
> | 화살표 | 카드·링크 끝 `→` 글자 | 예. ui_lint `arrow_suffix` | 한 세트 SVG 꺾쇠, 장식이라 읽지 않는다. 기능 줄의 `›` 글자는 개선 대상(U-12) |
> | 제목 위 라벨 | 「CROSSFATE」「STEP 1」 같은 영문 대문자 눈썹 | 예. ui_lint `caps_label`. 자간만 0.08em 으로 줄었고 영문 대문자 라벨은 그대로 남아 기본값 흔적이 해소되지 않았다 | 두지 않는다. 지금 남은 곳은 개선 대상(U-04) |
> | 접힘 표시 | ▸ 유니코드 | 예. 기호 대신 아이콘 규칙 | 「더 보기/접기」 글자 + SVG 꺾쇠 |
> | 공유 링크 | 주소를 글자 링크 한 줄로 | 예. 길게 눌러 복사해야 하고 공유 시트로 못 넘긴다 | 링크 상자(이름 + 한 줄 주소 + 공유·복사 버튼 한 쌍). 결과 공유 묶음과 같은 버튼 꼴 |
> | 입력 전 안내 | 안내 줄마다 둥근 카드 | 예. 내용을 같은 크기 카드로 잘게 나누는 카드 키트 | 한 묶음 목록으로 둔다(규칙 3, U-03) |
> | 시기 뒤 유료 진입 | 시기 문장 아래 채운 주 버튼 「자세히 보기 →」 | 예. 문단마다 CTA 를 다는 랜딩 키트이고 화살표 흔적이다 | 보조 진입 링크(gold 글자)로 낮췄다. 주 행동은 위쪽 유료 안내 자리 하나로 둔다 |
> | 시기 구간 표시 | 이른·중간·늦은을 색 띠나 꽃 아이콘 셋으로 | 예. 장식 그림과 색만으로 가르기 | 글 한 문장으로만 말한다 |
> | 네 체계 소개 | 체계마다 아이콘과 체계별 색을 단 카드 넷 2×2 격자 | 예. 아이콘 + 제목 + 설명 카드 격자 키트이고 체계 색 넷이 색 역할 밖이다 | line 실선 사이 한 줄 묶음 넷, 값 이름만 gold-soft 로 진하게(UXDR-0025) |
> | 유형 페이지 버튼 반복 | 절마다 채운 「내 유형 확인하기」 주 버튼 | 예. 문단마다 CTA 를 다는 랜딩 키트 | 맨 위·맨 아래만 주 버튼, 가운데는 테두리 버튼(UXDR-0025) |
> | 유형 FAQ | 질문마다 접힘 + 꺾쇠 아코디언 | 일부. 흔한 FAQ 키트이고 보이는 FAQ 와 구조화 데이터의 일치 판정을 흐린다 | 펼친 질문·답 목록(UXDR-0025) |
> | 동의 배너 | 짙은 바탕 전체 폭 띠에 밝은 「모두 허용」 주 버튼과 회색 「거부」 글자 링크, 또는 가운데 모달 | 예. 흔한 쿠키 배너 키트이고 허용 쪽으로 모는 꼴이다 | card 띠에 같은 꼴 조용한 버튼 둘(muted 테두리). 모달·뒤 덮개 없이 페이지를 그대로 쓰게 했다(REQ-epic-20261102-022·027) |
> | 뽑기 결과(omikuji) | 크림·양피지 바탕에 기울인 세리프 시조, 테라코타 인장, 단계마다 다른 색 카드 | 예. 「동양풍 운세」 를 들으면 맞히는 모양이고 크림 + 세리프 + 테라코타는 Claude 흔적 그대로다 | 바탕을 크림이 아니라 흰 화선지(card)로, 글자를 세리프가 아니라 운영자가 정한 붓글씨 꼴로, 인장을 테라코타가 아니라 gold-soft(색상각 약 343°)로 두었다. 단계 색을 나누지 않고 같은 판에 이름과 낙관 글자로만 가른다(UXDR-0028). 붓글씨·수묵화 자체는 주제(운영자 결정)가 정한 재료라 흔적으로 세지 않는다 |
> | 흔들기 화면 | 흔드는 폰 그림·뽑기 통 일러스트와 반짝이는 별, 퍼센트 큰 숫자 | 예. 장식 그림과 큰 숫자 히어로 | 그림 없이 먹색 게이지 하나와 문장 한 줄. 진행 숫자를 보이지 않고 게이지가 말한다 |
> | 판정 출처 표기 | 문장마다 「검증됨」 배지나 각주 번호, 왼쪽 색 줄을 두른 인용 상자에 기울인 문헌 구절, 출처 없는 판정은 회색으로 흐리게 | 예. 의미 없는 배지·왼쪽 색 줄·색만으로 상태 가르기 흔적이고 상태 배지 짝은 대비 미달이다(U-15) | 근거 보기 안에만 line 구분선 아래 글 줄로 둔다. 문헌 본문은 옮기지 않고 서명과 자기 말 요지만, 자체 해석은 같은 글자색의 문장 한 줄로 밝힌다(UXDR-0032) |
> | 흉 결과 | 어두운 먹 바탕 + 붉은 경고, 「액운을 막으려면」 버튼 | 예. 공포로 결제에 모는 운세 키트 | 길과 같은 판, 위로하는 풀이, 「오늘 해 볼 일」 한 줄. 불태우기·가격 없음(Q-omikuji-draw-01 답). 흉 문구 금지어 표는 UX-omikuji-draw-02 명세에 있다 |
>
> 판정 요약: AI 기본값과 겹치는 곳은 셋이다. 아이보리 바탕 자체(크림 바탕 흔적), 위쪽 두 색 빛(번짐 배경 흔적), 분홍·라일락이라는 카테고리 클리셰다. 비켜 간 곳은 세리프 제거, 테라코타가 아닌 장밋빛(색상각 약 347°), 라일락·살구를 글자와 버튼이 아니라 면에만 쓰는 것, 둥근 고딕 제목이다. 이것으로 닮음이 없어졌다고 말하지 않는다. 남은 흔적은 영문 대문자 눈썹(U-04)과 고지 띠 왼쪽 줄(U-13)과 결제 구획의 그라데이션 상자(U-05)이고 시안 단계의 추측 시험과 독립 검토에서 다시 판정한다.
>
> Do: 장밋빛은 누를 곳 하나와 고른 것에만. 살구·라일락은 면에만. 면 위 글자는 gold-soft 나 text 로. 고지 문장은 본문 크기 이상. 상태는 글자와 모양을 함께. 남에게 보낼 주소는 링크 상자로. 막다른 화면에는 처음으로 가는 버튼.
> Don't: 카드 안 카드, 글로우·그라데이션 상자 겹쳐 쌓기, 세리프 제목, 영문 대문자 눈썹, 줄마다 상자를 두른 안내 목록, 의미 없는 배지·점, 지어낸 정밀 수치(시안의 수는 예시라고 표시한다), 다크 판 만들기, 같은 색 글자를 그 색의 옅은 면에 얹기.
