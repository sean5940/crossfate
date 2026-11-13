<!-- template: design-doc/v1.0 -->
---
doc-type: design-doc
template-version: design-doc/v1.0
created: 2026-11-06
last-reviewed: 2026-11-06
status: active
project: crossfate
stack: null
epic-key: global-launch
input-docs:
  - epics/global-launch/approvals/2P-global-launch-01@fd49a213e745495a5b7d90715035e7560a66bd96.md
  - epics/global-launch/approvals/DESIGN-global-launch@57b4bf3bb982263d8fa683be49a5e27e7cf3176f.md
  - epics/global-launch/approvals/PRD-global-launch@b16b26eae6f9adeace3c4c850caba7bfe9623f26.md
related: []
supersedes: null
superseded-by: null
---

# global-launch 승인된 상류 입력

S4a 를 기동한 tick 이 승인된 S1·S2·S3 의 승인 기록과 대상 파일에서 만든 스냅샷이다. 사람과 모델 세션은 이 파일을 고치지 않고 S4a 승인이 커밋한다. 정본은 Product 의 승인 기록이고 이 파일은 그 목록을 Source 에 옮긴 것이다.

## 1. 승인

| 단계 | 승인 ID | 승인 blob | 승인 기록 |
|---|---|---|---|
| S1 | 2P-global-launch-01 | fd49a213e745495a5b7d90715035e7560a66bd96 | epics/global-launch/approvals/2P-global-launch-01@fd49a213e745495a5b7d90715035e7560a66bd96.md |
| S2 | PRD-global-launch | b16b26eae6f9adeace3c4c850caba7bfe9623f26 | epics/global-launch/approvals/PRD-global-launch@b16b26eae6f9adeace3c4c850caba7bfe9623f26.md |
| S3 | DESIGN-global-launch | 57b4bf3bb982263d8fa683be49a5e27e7cf3176f | epics/global-launch/approvals/DESIGN-global-launch@57b4bf3bb982263d8fa683be49a5e27e7cf3176f.md |

## 2. S1 대상 파일

| Product 경로 | blob |
|---|---|
| epics/global-launch/two-pager.md | fd49a213e745495a5b7d90715035e7560a66bd96 |

## 3. S2 대상 파일

| Product 경로 | blob |
|---|---|
| epics/global-launch/prd.md | 6356d078f53fa631465475a8acbfb1e28e3be716 |
| epics/global-launch/ux/analysis.md | d4b95bdca81db3fdcbbaabe9b02afeca82f232b1 |

## 4. S3 대상 파일

| Product 경로 | blob |
|---|---|
| DESIGN.md | 86545787001a4d290d1da5e8179f24fd65d1a5dd |
| decisions/adr/0012-sale-route-by-access-country.md | 9870a48a9e0cf771e9fb162bf583f068e0f6f7b7 |
| decisions/adr/0013-eximbay-channel-payment.md | a9aace2798c1df353b93ced72b3231fe625111a0 |
| decisions/adr/0014-english-locale-and-common-legal-edition.md | 563cea94c4b8835ceafcb213f9ef76a2267cddfb |
| decisions/adr/0015-global-launch-deployment.md | 522e583dd740a6301a7dd494d8b967a2117a3ea1 |
| decisions/adr/0022-korean-entry-no-redirect.md | f39cb17ad8a05ec3c74182c7e2cb8e69890bb39b |
| decisions/uxdr/0012-country-offer-slot.md | 38499c079f8231138454e86d6ed3fde9a6fd3aef |
| decisions/uxdr/0013-english-copy.md | f6c7062cfc5d16c4743ce7d78eca60b382715d4c |
| decisions/uxdr/0014-unconfirmed-and-rejected-notices.md | c3db9a5114ef10df49781178699edc0297ae03b8 |
| epics/global-launch/release.json | 7d4d32de667fa6e1f6f2e62def1753d08b4f595f |
| epics/global-launch/test-plan.md | 9f5bd88ad4745a11f03224078e72ec9722f38c1f |
| epics/global-launch/ux/analysis.md | d4b95bdca81db3fdcbbaabe9b02afeca82f232b1 |
| epics/global-launch/ux/flows.json | 11a5b69afcd35b565b7eec6fac111c2a053c85cd |
| epics/global-launch/ux/keys.md | 79f3d1cfe455bf320d038d2e6a29562c1946b593 |
| epics/global-launch/ux/screens/UX-global-launch-01.default.png | bbf6da5dafb30c7ef41ad743e67c5cd25e1f7615 |
| epics/global-launch/ux/screens/UX-global-launch-01.empty.png | 9b6b3ee4da2e4af8ec6d81fcc753184603d47577 |
| epics/global-launch/ux/screens/UX-global-launch-01.error.png | 2bfcdfb40af317ac2d346688b623fe2703dbc73b |
| epics/global-launch/ux/screens/UX-global-launch-01.loading.png | 1a115f1c88fa2b3b1cb13ae3063ff87b91e1f81b |
| epics/global-launch/ux/screens/UX-global-launch-01.md | 526274330f98f3435eb89b4b017a0d911ceacc9d |
| epics/global-launch/ux/screens/UX-global-launch-02.default.png | e0e4e2b28b61276e250689d10328f15ff3b32bab |
| epics/global-launch/ux/screens/UX-global-launch-02.error.png | 08a9ef60b168102c1ee5fff0e641be00acbafd81 |
| epics/global-launch/ux/screens/UX-global-launch-02.eu-ko.png | 51af10e41998239e5094582294457d879566b479 |
| epics/global-launch/ux/screens/UX-global-launch-02.eu.png | 3b3d963c7e55f0e07ddb0188f6a307cf637b7106 |
| epics/global-launch/ux/screens/UX-global-launch-02.loading.png | fa41111c2e8418346aeefadb82dbd5abfd5ca504 |
| epics/global-launch/ux/screens/UX-global-launch-02.locked.png | 0d21c15bc283a0d1707bac345efb20858960c824 |
| epics/global-launch/ux/screens/UX-global-launch-02.md | 984c182989a14df5f8f83ee42462cc869498f322 |
| epics/global-launch/ux/screens/UX-global-launch-02.open-error.png | 53df77cd498e3563ed35256d4c52b142debb7f13 |
| epics/global-launch/ux/screens/UX-global-launch-02.opened.png | a805e5cc078d1de0bf0f6a8dd176f9e16cdbb8a6 |
| epics/global-launch/ux/screens/UX-global-launch-02.unconfirmed-ko.png | 87c4271ff512323a3777640416b146402792aa03 |
| epics/global-launch/ux/screens/UX-global-launch-02.unconfirmed.png | c4d64cea87d4638d65725be306f94e462b49cf29 |
| epics/global-launch/ux/screens/UX-global-launch-03.default.png | f60d1537bfd547b2bce44c94f8ae80ea1f620d29 |
| epics/global-launch/ux/screens/UX-global-launch-03.error.png | a87db34f99b7519a19abb61119500dbca13a78ba |
| epics/global-launch/ux/screens/UX-global-launch-03.eu.png | 9883e42f02d3cd848894e443d1c0274fb9291cec |
| epics/global-launch/ux/screens/UX-global-launch-03.invite.png | bd2ea5e025639f1429eeb67f67b4912427ac3623 |
| epics/global-launch/ux/screens/UX-global-launch-03.loading.png | ebfeda08cfba4ad677b573ef513f4cca434b4b87 |
| epics/global-launch/ux/screens/UX-global-launch-03.locked.png | 180095ca1f17da020d8ed520fa5219a965f15d32 |
| epics/global-launch/ux/screens/UX-global-launch-03.md | 8d12ac074a2226a6dea608cab654ce8232d98f44 |
| epics/global-launch/ux/screens/UX-global-launch-03.opened.png | c4fa5a250f9592d8440891a4158c764f9cc93db9 |
| epics/global-launch/ux/screens/UX-global-launch-03.unconfirmed.png | 9e42a23eff6a6ede7c27fd32e13eaba89daee877 |
| epics/global-launch/ux/screens/UX-global-launch-04.default.png | d508a9219685faa83a2ab4d0dd2881dd594eaa94 |
| epics/global-launch/ux/screens/UX-global-launch-04.error.png | abeb385ef335f9ea2b868b8c033f3008bc49b538 |
| epics/global-launch/ux/screens/UX-global-launch-04.eu-rejected-ko.png | f491380bdb11b5cedf103670a49ffe04324c1955 |
| epics/global-launch/ux/screens/UX-global-launch-04.eu-rejected.png | bd1a09053a3406a0503dded58bce59a6346fe6f8 |
| epics/global-launch/ux/screens/UX-global-launch-04.eu.png | 86ed9f4aeb0e4b5ff782f3ca648fce1985bca7bd |
| epics/global-launch/ux/screens/UX-global-launch-04.loading.png | 2b2a263fa89d392af80188d2765587366fed4fd9 |
| epics/global-launch/ux/screens/UX-global-launch-04.md | d5175f1cedc1634304b4cc0fac2952923abfe8ed |
| epics/global-launch/ux/screens/UX-global-launch-04.usd-ko.png | c200ab9dd708be286c458dd739fb3443a76b8371 |
| epics/global-launch/ux/screens/UX-global-launch-05.default.png | 48406cd6ad1cb822334cbed25bc94098e6aea616 |
| epics/global-launch/ux/screens/UX-global-launch-05.md | dc02b2f68f61f415a3b4e4b54c2ba1c44b7b6694 |
| epics/global-launch/ux/screens/UX-global-launch-05.terms.png | 465e3d9a5c809f5f5a9ede8eb047f3de85decc0c |
| epics/global-launch/ux/screens/UX-global-launch-06.default.png | cad4699ceb1e3f7d4b49ee1e2303cf17c9361b75 |
| epics/global-launch/ux/screens/UX-global-launch-06.error.png | 99e36f99693492038ec7f36b45b6c9ef44d97e25 |
| epics/global-launch/ux/screens/UX-global-launch-06.md | 665bb1f3a2fa39d7fb02aa45f6a64c82437ec255 |
| epics/global-launch/ux/screens/source.json | 90affe500cb102a0f133bb7e192b948f4a403e1e |
| epics/global-launch/ux/screens/source/claude-design/UX-global-launch-01.default.dc.html | 24f593f1fb34bf86170773911aaa583535d40a65 |
| epics/global-launch/ux/screens/source/claude-design/UX-global-launch-01.empty.dc.html | 345371fcd5930386045e2a00e1589639f1f91e2d |
| epics/global-launch/ux/screens/source/claude-design/UX-global-launch-01.error.dc.html | 2648e22ee6beab03de782f6d614614b51f4e7226 |
| epics/global-launch/ux/screens/source/claude-design/UX-global-launch-01.loading.dc.html | 1316af226aac262f39876a08f82b5a8116b763df |
| epics/global-launch/ux/screens/source/claude-design/UX-global-launch-02.default.dc.html | baf79f59e6347f817d9c49bd4edaea8d992f3439 |
| epics/global-launch/ux/screens/source/claude-design/UX-global-launch-02.error.dc.html | 8fd4422c55fe8655a6bc03b287f7c595dbf9e4c4 |
| epics/global-launch/ux/screens/source/claude-design/UX-global-launch-02.eu-ko.dc.html | fd4b3eacf641e21e13418ee3c41bb3632ce4c604 |
| epics/global-launch/ux/screens/source/claude-design/UX-global-launch-02.eu.dc.html | 52a0ac5ff722ef344243904c632df7b9722e8e1a |
| epics/global-launch/ux/screens/source/claude-design/UX-global-launch-02.loading.dc.html | b4110c6223943771c4fa1a3f933a974ad73d1a3e |
| epics/global-launch/ux/screens/source/claude-design/UX-global-launch-02.locked.dc.html | 7e64dad2890cca9dce8b98e9620c74e0caefb1d5 |
| epics/global-launch/ux/screens/source/claude-design/UX-global-launch-02.open-error.dc.html | 7307de31ba32b7fe317e0a5db2319212d3e77bd4 |
| epics/global-launch/ux/screens/source/claude-design/UX-global-launch-02.opened.dc.html | 9412ee1a0605a1c4571d06af3f76b7c1d862b8f7 |
| epics/global-launch/ux/screens/source/claude-design/UX-global-launch-02.unconfirmed-ko.dc.html | 8db3a9aa13de726cc201c571bdc9f1d3eb6a0bd4 |
| epics/global-launch/ux/screens/source/claude-design/UX-global-launch-02.unconfirmed.dc.html | 5525ea2b35db3afbe8e9cb35339be5330481f1cc |
| epics/global-launch/ux/screens/source/claude-design/UX-global-launch-03.default.dc.html | e07e5b26f440c91f48d9c428361362564c246e12 |
| epics/global-launch/ux/screens/source/claude-design/UX-global-launch-03.error.dc.html | 85b180bd100c9733669319235ab8ceffd666a5f7 |
| epics/global-launch/ux/screens/source/claude-design/UX-global-launch-03.eu.dc.html | f9acabb7463ad3ca1c5d9992456b2ff0c2b32c59 |
| epics/global-launch/ux/screens/source/claude-design/UX-global-launch-03.invite.dc.html | 8e3a936ffb1e9ce08bf1dc5cdd9abc768b439d25 |
| epics/global-launch/ux/screens/source/claude-design/UX-global-launch-03.loading.dc.html | ddd675cd835e478cbdf68f4daa384ad8d5acef18 |
| epics/global-launch/ux/screens/source/claude-design/UX-global-launch-03.locked.dc.html | faa509b4d978d25ddad26c84a8a49737ae9e034e |
| epics/global-launch/ux/screens/source/claude-design/UX-global-launch-03.opened.dc.html | fd404df732fac47a840a129bd8fa2c52d5136efc |
| epics/global-launch/ux/screens/source/claude-design/UX-global-launch-03.unconfirmed.dc.html | 9cd22551af6465fb93ef0ab1065dfc8432a3203a |
| epics/global-launch/ux/screens/source/claude-design/UX-global-launch-04.default.dc.html | 3727e7cc9945e69fccc45891461ad71b76580dd3 |
| epics/global-launch/ux/screens/source/claude-design/UX-global-launch-04.error.dc.html | 1155025e52d1125be32c9fab85523a75899f942a |
| epics/global-launch/ux/screens/source/claude-design/UX-global-launch-04.eu-rejected-ko.dc.html | c83be230073b4c4797a47aa6670598f0d9900784 |
| epics/global-launch/ux/screens/source/claude-design/UX-global-launch-04.eu-rejected.dc.html | 632a903662a0c57b919cf69df4cbe7ab0dcc73ff |
| epics/global-launch/ux/screens/source/claude-design/UX-global-launch-04.eu.dc.html | 593659f824f5b63d95037abb64064f228c2d1d1c |
| epics/global-launch/ux/screens/source/claude-design/UX-global-launch-04.loading.dc.html | 9e3beb454c25ce2fa0b1519670651c78b25b068a |
| epics/global-launch/ux/screens/source/claude-design/UX-global-launch-04.usd-ko.dc.html | e9e422c52dfdede1c5ddd00a627c366b7255e659 |
| epics/global-launch/ux/screens/source/claude-design/UX-global-launch-05.default.dc.html | f7822503a9ded5fb410c01be7a5862168bd69544 |
| epics/global-launch/ux/screens/source/claude-design/UX-global-launch-05.terms.dc.html | 342d2952e0b88119bfc8a19d84f2e4151de92305 |
| epics/global-launch/ux/screens/source/claude-design/UX-global-launch-06.default.dc.html | b89e31d15d83018b6269d36d61aaeb1964d88020 |
| epics/global-launch/ux/screens/source/claude-design/UX-global-launch-06.error.dc.html | dbfa9fa5872b798851240794431993c0ebf22902 |
| epics/global-launch/ux/screens/source/claude-design/canvas.json | 96fde1871bd85c05ad8bae56042d659ad99e1758 |
| epics/global-launch/ux/screens/source/claude-design/support.js | 910d9a3fc1c0827f43bc5bdccfd97f774a6e3f3e |

## 5. UX 요지

승인된 S3 묶음의 화면 명세·UX Key 레지스트리·UXDR·프로젝트 DESIGN.md 에서 원문을 옮긴 사본이다. S4b 워커는 Product 를 읽지 못하므로 UI 배치와 요소를 이 절과 대조하고 화면 batch 는 DESIGN.md 사본을 프로젝트 DESIGN.md 로 쓴다. 정본은 출처 파일이고 인용 줄(`> `)은 원문 그대로다. 발췌 하나는 30줄에서 자른다.

### 5.1 UX-global-launch-01 첫 화면·생년월일 입력(로케일 en)

- 출처: `epics/global-launch/ux/screens/UX-global-launch-01.md` (승인 blob `526274330f98f3435eb89b4b017a0d911ceacc9d`)
- decided-by: UXDR-0012, UXDR-0013, ADR-0022
- `na:` 상태: offline

상태별 명세 `default` 원문:

> - 첫 화면 소개 아래 생년월일 입력 폼(`birth_form`)이 있고 위에서 아래로 폼 제목, 생년월일 칸, 출생지 도시 검색 칸, 제출 버튼, 궁합 링크가 이 순서로 놓인다.
> - 제출하면 로케일 en 결과 페이지(UX-global-launch-02)로 간다. 궁합 링크는 로케일 en 궁합 초대(UX-global-launch-03)로 간다.
> - 화면 어디에도 한글 글자가 없다. 폼 배치와 입력 동작은 이 에픽 전과 같고 문구만 영어다.

상태별 명세 `loading` 원문:

> - 제출 뒤 결과를 만드는 동안 기존 결과 페이지 `loading.tsx` 표시가 영어로 보인다. 진행 표시와 `loading_status` 문구를 `role="status"` 로 알린다.
> - 출생지 도시 검색이 결과를 기다리는 동안의 기존 표시도 같은 영어 문구 규칙을 따른다. 동작은 기존 그대로다(REQ-global-launch-003).

상태별 명세 `empty` 원문:

> - 출생지 도시 검색 결과가 0건이면 검색 칸 바로 아래에 `city_empty` 안내가 보이고 넣은 검색어가 칸에 남아 고쳐 다시 찾을 수 있다.
> - 오류가 아니라 안내라서 오류 색을 쓰지 않는다. 동작은 기존 그대로다(REQ-global-launch-003).

상태별 명세 `error` 원문:

> - 빠진 값이나 잘못된 날짜로 제출하면 그 칸 테두리가 오류 색으로 바뀌고 칸 바로 아래에 `form_error` 가 `role="alert"` 로 보인다. 넣은 값은 남는다.
> - 도시 검색 실패 표시도 같은 자리·같은 꼴로 영어다. 동작은 기존 그대로다(REQ-global-launch-003).

보이는 문구 절 원문:

> 영어(`en`) 정본이다. 기존 영어 문구 파일에 같은 자리의 값이 있고 이 표와 다르면 모델 검수(REQ-global-launch-004)에서 한쪽으로 맞추고 이 표를 먼저 고친다(UXDR-0013).
>
> | 자리 | 문구 |
> |---|---|
> | 머리줄(자리표시) | Home |
> | 첫 화면 소개(자리표시) | [Existing home introduction — English copy from i18n/en] |
> | 폼 제목 | Your date of birth |
> | 생년월일 칸 이름 | Date of birth |
> | 출생지 칸 이름 | Place of birth |
> | 제출 버튼 | See my free reading |
> | 궁합 링크 | Check compatibility with someone |
> | 진행 문구(loading) | Preparing your reading… |
> | 도시 검색 0건 안내(empty) | No matching cities. Check the spelling and search again. |
> | 입력 오류(error) | Enter a valid date of birth. |

| UXKEY | 설명 |
|---|---|
| uxkey:ux.global_launch.01.birth_form | 생년월일 입력 폼 컨테이너 |
| uxkey:ux.global_launch.01.birth_date_input | 생년월일 입력란 |
| uxkey:ux.global_launch.01.birth_place_input | 출생지 도시 검색 입력란 |
| uxkey:ux.global_launch.01.submit_button | 생년월일 제출 버튼. 누르면 로케일 en 결과 페이지로 간다 |
| uxkey:ux.global_launch.01.match_link | 궁합 만들기 링크. 로케일 en 궁합 초대로 간다 |
| uxkey:ux.global_launch.01.loading_status | 결과를 만드는 동안의 진행 문구. loading 에만 있다 |
| uxkey:ux.global_launch.01.city_empty | 도시 검색 결과 0건 안내. empty 에만 있다 |
| uxkey:ux.global_launch.01.form_error | 입력 오류 문구. error 에만 있다 |

### 5.2 UX-global-launch-02 개인 결과 페이지(로케일 en, 유료 상품 안내 자리는 en·ko)

- 출처: `epics/global-launch/ux/screens/UX-global-launch-02.md` (승인 blob `984c182989a14df5f8f83ee42462cc869498f322`)
- decided-by: UXDR-0012, UXDR-0013, UXDR-0014
- `na:` 상태: empty, offline

상태별 명세 `default` 원문:

> 해외 판매 접속, 로케일 en, 사지 않은 결과다(REQ-global-launch-002·005·014, AC-global-launch-002·005·017).
>
> - 위에서 아래로 무료 결과 구획(`free_result`), 유료 상품 안내 자리(`offer_area`)가 놓인다. 안내 자리 안에 상품 이름, 가격 줄, 구매 버튼이 이 순서다.
> - 가격 줄은 결제 화면(UX-global-launch-04)의 가격 줄과 같은 값을 쓴다. 같은 손님에게 두 값을 보이지 않는다(analysis.md N절). 해외 판매 접속과 나라 모름 en 은 `US$1.99 · One-time payment`, 해외 판매 접속 ko 는 `US$1.99 · 한 번만 결제` 다. 원화 금액이나 "원" 이 없다.
> - 한국 접속 en 의 가격 줄은 `₩` 뒤에 이 에픽 전 원화 금액(세 자리 쉼표)을 붙이고 ` · One-time payment` 를 잇는다. 한글 "원" 을 쓰지 않는다(REQ-global-launch-003). 한국 접속 ko 와 나라 모름 ko 는 이 에픽 전 한국어 안내 자리 그대로다.
> - 구매 버튼은 결제 화면으로 가는 링크다. 이동이라 따로 기다리는 표시가 없다.
> - 로케일 en 페이지 어디에도 손님이 넣은 값 밖의 한글 글자가 없다.

상태별 명세 `loading` 원문:

> - 페이지 첫 로딩은 기존 `loading.tsx` 그대로이고 로케일 en 은 `page_loading` 문구가 영어다(REQ-global-launch-003). 진행 표시와 문구를 `role="status"` 로 알린다.

상태별 명세 `error` 원문:

> - 결과가 없거나 결과 주소가 잘못되면 기존 표시 그대로이고 로케일 en 은 `result_error` 와 홈 링크가 영어다(REQ-global-launch-003).

상태별 명세 `eu` 원문:

> EU·영국 접속, 로케일 en 이다(REQ-global-launch-010·012·013, AC-global-launch-013·015·016).
>
> - 무료 결과 구획은 같은 생년월일의 US 접속과 구획 목록·문장이 같다.
> - 유료 상품 안내 자리 안에 상품 이름과 결제 불가 안내(`eu_unavailable_notice`)가 있다. 안내는 구매 버튼이 있던 자리에 보이는 글로 둬서 스크린 리더가 그 자리에서 읽는다.
> - 가격 줄, 구매 버튼, 결제 화면 링크, 결제 시작 동작은 응답 어디에도 없다. 숨김 처리로 담아 두지 않는다. 딸린 지역(JE·GI·RE 등)도 같다.
> - 안내는 사실만 말한다. 세금·법 사유나 다른 나라에서 사라는 안내는 넣지 않는다(UXDR-0013).
> - 이 에픽 전에 이미 결제한 구매의 리포트 자리는 구매 기록으로만 정해지므로 locked·opened 표시와 열어보기가 그대로다. 열어보기는 결제가 아니다(analysis.md N절).

상태별 명세 `eu-ko` 원문:

> EU·영국 접속, 로케일 ko 다. eu 와 같고 문구만 한국어다(AC-global-launch-016).

상태별 명세 `locked` 원문:

> 로케일 en, luck-deep 결제 확인·열람 시각 없음의 리포트 자리 열기 전 표시다(REQ-global-launch-008, AC-global-launch-011). 접속 나라를 가리지 않는다.
>
> - open-to-unlock UX-open-to-unlock-01 default 와 같은 배치·순서·동작이다. 리포트 제목, `Contents` 머리말, 목차, 열기 전 안내 문구, 누구나 열기 고지, 열어보기 버튼이 이 읽기 순서다. 본문 문장은 응답에 없다.
> - 리포트 자리 텍스트에 한글 글자가 없다. 목차 항목과 본문은 리포트 데이터의 영어 문장이다.
> - 열어보기를 누른 뒤 응답 전에는 open-to-unlock loading 과 같이 버튼이 비활성이 되고 안에 진행 표시와 `Opening…` 이 보인다. 이 표시는 open-to-unlock 시안과 같아 아트보드를 따로 두지 않았다.

상태별 명세 `open-error` 원문:

> 로케일 en 리포트 자리 열기 실패다. open-to-unlock UX-open-to-unlock-01 error 와 같고 오류 문구만 영어다(REQ-global-launch-008). 네트워크 오류 문구(offline)도 영어 문구를 두지만 그 동작은 PRD 5절대로 open-to-unlock 지금 동작 그대로다.

상태별 명세 `opened` 원문:

> 로케일 en 리포트 자리 연 뒤 표시다. open-to-unlock UX-open-to-unlock-01 opened 와 같고 본문이 영어다(REQ-global-launch-008, AC-global-launch-011).

상태별 명세 `unconfirmed` 원문:

> 로케일 en, 결제 확인하지 못한 엑심베이 luck-deep 구매(결제 대행사 결과가 (0.99, USD)·(1.99, KRW) 처럼 1.99 USD 와 다름)의 리포트 자리다(REQ-global-launch-007·025, AC-global-launch-010·033). 접속 나라를 가리지 않는다.
>
> - 리포트 자리(`ux.open_to_unlock.01.report_area`) 안에 리포트 제목, 결제 미확인 안내(`unconfirmed_notice`), 문의처(`unconfirmed_contact`)가 이 순서다. 목차, 열기 전 안내 문구, 누구나 열기 고지, 열어보기 버튼, 본문은 응답에 없다.
> - 안내는 손님 잘못이 아니라는 것과 문의하면 확인해 준다는 것만 말한다. 금액·통화 대조 같은 내부 사유를 넣지 않는다(UXDR-0014).
> - 결제 다시 하기 버튼과 구매 버튼을 두지 않는다. 이미 돈이 나갔을 수 있어 두 번 결제를 부를 수 있어서다. 손님이 다시 시도하는 길은 문의처다.
> - 문의처는 국내 판 환불 정책이 문의를 받는 곳과 같은 곳이다(PRD N절). 로케일 en 은 공통 영어 판 환불 정책(UX-global-launch-05)의 문의처, ko 는 이 에픽 전 한국어 환불 정책의 문의처를 글자로 보인다. 시안의 `<contact from the Refund Policy>`·`<환불 정책의 문의처>` 는 그 값의 자리표시다.
> - 안내는 사실 알림이라 회색 바탕 칸(`info`)이고 `role="status"` 로 알린다. 경고 색 띠를 쓰지 않는다.
> - 로케일 en 리포트 자리 텍스트에 한글 글자가 없다.
> - 결과를 받기 전 구매는 이 안내 없이 기존 결제 확인 전 표시 그대로다(AC-global-launch-033 의 대조 건).

상태별 명세 `unconfirmed-ko` 원문:

> 로케일 ko 다. unconfirmed 와 같고 문구만 한국어다(AC-global-launch-033).

보이는 문구 절 원문:

> 영어(`en`) 정본이고 `(ko)` 표시 행은 한국어 정본이다. 리포트 자리 문구는 open-to-unlock UX-open-to-unlock-01 3절 한국어 문구의 영어 판이다(UXDR-0013).
>
> | 자리 | 문구 |
> |---|---|
> | 머리줄(자리표시) | Your reading |
> | 머리줄(자리표시, ko) | 결과 |
> | 무료 결과(자리표시) | [Free reading sections — English text, the same for every access country] |
> | 무료 결과(자리표시) | [Free reading sections — English text] |
> | 무료 결과(자리표시, ko) | [무료 결과 구획 — 접속 나라와 상관없이 같음] |
> | 상품 이름 | Life Flow In Depth |
> | 상품 이름(ko) | 인생 흐름 상세 |
> | 가격 줄(해외 판매 접속, 나라 모름 en) | US$1.99 · One-time payment |
> | 가격 줄(해외 판매 접속 ko) | US$1.99 · 한 번만 결제 |
> | 가격 줄(한국 접속 en) | ₩<이 에픽 전 원화 금액> · One-time payment |
> | 구매 버튼 | Get the full reading |
> | 결제 불가 안내 | Paid readings aren't available for purchase in your country. Your free reading is still fully available. |
> | 결제 불가 안내(ko) | 지금 계신 나라에서는 유료 상품을 살 수 없어요. 무료 결과는 그대로 볼 수 있어요. |
> | 페이지 로딩 | Loading your reading… |
> | 결과 없음 | We couldn't find this reading. |
> | 홈 링크 | Back to home |
> | 리포트 제목 | Life Flow In Depth |
> | 목차 머리말 | Contents |
> | 목차 항목(자리표시) | Section title 1 |
> | 목차 항목(자리표시) | Section title 2 |
> | 목차 항목(자리표시) | Section title 3 |
> | 열기 전 안내 문구 | Once you open it, refunds for a change of mind are no longer available. Delivery of the report starts the moment you tap Open report. |
> | 누구나 열기 고지 | Anyone with this result link can open it, and once anyone does, refunds for a change of mind are no longer available. |
> | 열어보기 버튼 | Open report |
> | 진행 중 표시 | Opening… |
> | 오류 문구(open-error) | We couldn't open the report. Please tap Open report again. |
> | 오류 문구(네트워크) | You're offline, so we couldn't open the report. Check your connection and tap Open report again. |
> | 섹션 제목(자리표시) | Section title 1 |
> | 섹션 본문(자리표시) | Section text 1 |
> | 섹션 본문(자리표시) | Section text 2 |
> | 섹션 본문(자리표시) | Section text 3 |
> | 리포트 제목(ko) | 인생 흐름 상세 |
> | 결제 미확인 안내 | We couldn't confirm your payment. This isn't anything you did wrong. Contact us and we'll look into it for you. |
> | 결제 미확인 안내(ko) | 결제를 확인하지 못했어요. 손님 잘못이 아니에요. 문의하시면 확인해 드릴게요. |
> | 문의처(자리표시 포함) | Contact us: <contact from the Refund Policy> |
> | 문의처(자리표시 포함, ko) | 문의: <환불 정책의 문의처> |

| UXKEY | 설명 |
|---|---|
| uxkey:ux.global_launch.02.free_result | 무료 결과 구획 컨테이너. 접속 나라와 상관없이 같다 |
| uxkey:ux.global_launch.02.offer_area | 유료 상품 안내 자리 컨테이너(luck-deep). 접속 나라로 안이 갈린다 |
| uxkey:ux.global_launch.02.offer_title | 유료 상품 이름 |
| uxkey:ux.global_launch.02.offer_price | 안내 자리 가격 줄. 결제 화면 가격과 같은 값. EU·영국 접속에는 없다 |
| uxkey:ux.global_launch.02.buy_button | 구매 버튼. 결제 화면으로 간다. EU·영국 접속에는 없다 |
| uxkey:ux.global_launch.02.eu_unavailable_notice | 결제 불가 안내. EU·영국 접속에만 있고 구매 버튼 자리에 놓인다 |
| uxkey:ux.global_launch.02.page_loading | 페이지 첫 로딩 문구. loading 에만 있다 |
| uxkey:ux.global_launch.02.result_error | 결과 없음 문구. error 에만 있다 |
| uxkey:ux.global_launch.02.unconfirmed_notice | 결제 확인하지 못한 엑심베이 luck-deep 구매의 리포트 자리 안내. 열어보기 버튼 대신 놓인다 |
| uxkey:ux.global_launch.02.unconfirmed_contact | 위 안내 바로 아래 문의처. 환불 정책의 문의처와 같은 값 |

### 5.3 UX-global-launch-03 궁합 초대·궁합 페이지(로케일 en, 유료 상품 안내 자리는 en·ko)

- 출처: `epics/global-launch/ux/screens/UX-global-launch-03.md` (승인 blob `8d12ac074a2226a6dea608cab654ce8232d98f44`)
- decided-by: UXDR-0012, UXDR-0013, UXDR-0014
- `na:` 상태: empty, offline

상태별 명세 `default` 원문:

> 해외 판매 접속, 로케일 en 궁합 페이지다(REQ-global-launch-002·005·014, AC-global-launch-003·005).
>
> - 위에서 아래로 무료 궁합 결과(`free_match`), 유료 상품 안내 자리(`offer_area`)가 놓이고 안내 자리 안에 상품 이름, 가격 줄, 구매 버튼이 이 순서다.
> - 가격 줄 규칙은 UX-global-launch-02 default 와 같다. 한국 접속·나라 모름의 갈림도 같다(REQ-global-launch-019·020·023).
> - 초대·궁합 두 페이지 어디에도 손님이 넣은 값 밖의 한글 글자가 없다.

상태별 명세 `loading` 원문:

> - 초대·궁합 페이지 첫 로딩은 기존 `loading.tsx` 그대로이고 로케일 en 은 `page_loading` 문구가 영어다(REQ-global-launch-003).

상태별 명세 `error` 원문:

> - 초대 페이지에서 잘못된 상대 생년월일로 제출하면 칸 테두리가 오류 색이 되고 칸 아래에 `partner_error` 가 `role="alert"` 로 보이며 넣은 값이 남는다. 초대 없음 표시도 기존 그대로이고 문구가 영어다(REQ-global-launch-003).

상태별 명세 `invite` 원문:

> 로케일 en 초대 페이지 입력 전이다(AC-global-launch-003). 기존 초대 소개 아래 상대 생년월일 폼(`partner_form`)이 있고 제출하면 같은 화면이 궁합 페이지(default)로 바뀐다.

상태별 명세 `eu` 원문:

> EU·영국 접속이다. UX-global-launch-02 eu 와 같고 상품만 match-deep 이다(REQ-global-launch-010·012·013, AC-global-launch-013·015). 로케일 ko 는 UX-global-launch-02 eu-ko 와 같은 한국어 안내를 쓴다.

상태별 명세 `locked` 원문:

> 로케일 en, match-deep 결제 확인·열람 시각 없음의 리포트 자리 열기 전 표시다. open-to-unlock UX-open-to-unlock-02 default 와 같고 문구가 영어다(REQ-global-launch-008, AC-global-launch-011). 여는 중·오류 표시는 UX-global-launch-02 locked·open-error 와 같은 문구를 쓴다.

상태별 명세 `opened` 원문:

> 로케일 en 리포트 자리 연 뒤 표시다. open-to-unlock UX-open-to-unlock-02 opened 와 같고 본문과 궁합 유료 항목(점수, 강점·부딪힘 카드, 조언)이 영어이며 연 뒤에만 나타난다(REQ-global-launch-008, AC-global-launch-011).

상태별 명세 `unconfirmed` 원문:

> 로케일 en, 결제 확인하지 못한 엑심베이 match-deep 구매의 궁합 페이지 리포트 자리다(REQ-global-launch-007·025, AC-global-launch-010·033). UX-global-launch-02 unconfirmed 와 같은 배치·규칙·문구이고 상품만 match-deep, 리포트 자리는 `ux.open_to_unlock.02.report_area` 다. 궁합 유료 항목도 응답에 없다. 로케일 ko 는 UX-global-launch-02 unconfirmed-ko 와 같은 한국어 문구를 쓰고 아트보드를 따로 두지 않았다. 결과를 받기 전 구매는 이 안내 없이 기존 결제 확인 전 표시 그대로다(UXDR-0014).

보이는 문구 절 원문:

> 영어(`en`) 정본이다. UX-global-launch-02 3절과 같은 자리(가격 줄, 결제 불가 안내, 리포트 자리 문구)는 그 표를 따른다.
>
> | 자리 | 문구 |
> |---|---|
> | 머리줄(자리표시) | Compatibility |
> | 무료 궁합(자리표시) | [Free compatibility result — English text, the same for every access country] |
> | 무료 궁합(자리표시) | [Free compatibility result — English text] |
> | 초대 소개(자리표시) | [Existing invitation introduction — English copy from i18n/en] |
> | 상품 이름 | Compatibility In Depth |
> | 상품 이름(ko) | 궁합 풀이 |
> | 가격 줄(해외 판매 접속, 나라 모름 en) | US$1.99 · One-time payment |
> | 가격 줄(해외 판매 접속 ko) | US$1.99 · 한 번만 결제 |
> | 구매 버튼 | Get the full compatibility reading |
> | 결제 불가 안내 | Paid readings aren't available for purchase in your country. Your free reading is still fully available. |
> | 결제 불가 안내(ko) | 지금 계신 나라에서는 유료 상품을 살 수 없어요. 무료 결과는 그대로 볼 수 있어요. |
> | 페이지 로딩 | Loading your compatibility… |
> | 상대 생년월일 칸 이름 | Their date of birth |
> | 상대 제출 버튼 | See our compatibility |
> | 상대 입력 오류(error) | Enter a valid date of birth. |
> | 리포트 제목 | Compatibility In Depth |
> | 궁합 점수(자리표시) | [Compatibility score] |
> | 카드 이름 | Strength |
> | 카드 이름 | Friction |
> | 카드 문장(자리표시) | [Card text] |
> | 조언 머리말 | Advice |
> | 조언 문장(자리표시) | [Advice text] |
> | 결제 미확인 안내 | We couldn't confirm your payment. This isn't anything you did wrong. Contact us and we'll look into it for you. |
> | 결제 미확인 안내(ko) | 결제를 확인하지 못했어요. 손님 잘못이 아니에요. 문의하시면 확인해 드릴게요. |
> | 문의처(자리표시 포함) | Contact us: <contact from the Refund Policy> |
> | 문의처(자리표시 포함, ko) | 문의: <환불 정책의 문의처> |

| UXKEY | 설명 |
|---|---|
| uxkey:ux.global_launch.03.free_match | 무료 궁합 결과 컨테이너. 접속 나라와 상관없이 같다 |
| uxkey:ux.global_launch.03.offer_area | 유료 상품 안내 자리 컨테이너(match-deep) |
| uxkey:ux.global_launch.03.offer_title | 유료 상품 이름 |
| uxkey:ux.global_launch.03.offer_price | 안내 자리 가격 줄. EU·영국 접속에는 없다 |
| uxkey:ux.global_launch.03.buy_button | 구매 버튼. 결제 화면으로 간다. EU·영국 접속에는 없다 |
| uxkey:ux.global_launch.03.eu_unavailable_notice | 결제 불가 안내. EU·영국 접속에만 있다 |
| uxkey:ux.global_launch.03.page_loading | 초대·궁합 페이지 첫 로딩 문구 |
| uxkey:ux.global_launch.03.partner_form | 초대 페이지의 상대 생년월일 폼 컨테이너 |
| uxkey:ux.global_launch.03.partner_birth_input | 상대 생년월일 입력란 |
| uxkey:ux.global_launch.03.partner_submit | 상대 생년월일 제출 버튼. 궁합 페이지로 바꾼다 |
| uxkey:ux.global_launch.03.partner_error | 상대 입력 오류 문구. error 에만 있다 |
| uxkey:ux.global_launch.03.unconfirmed_notice | 결제 확인하지 못한 엑심베이 match-deep 구매의 리포트 자리 안내 |
| uxkey:ux.global_launch.03.unconfirmed_contact | 위 안내 바로 아래 문의처 |

### 5.4 UX-global-launch-04 결제 화면(luck-deep·match-deep, 로케일 en·ko × 접속 나라)

- 출처: `epics/global-launch/ux/screens/UX-global-launch-04.md` (승인 blob `d5175f1cedc1634304b4cc0fac2952923abfe8ed`)
- decided-by: UXDR-0012, UXDR-0013, UXDR-0014
- `na:` 상태: empty, offline

상태별 명세 `default` 원문:

> 결제 버튼을 누르기 전이다(REQ-global-launch-005·016, AC-global-launch-007·019).
>
> - 위에서 아래로 상품 칸(상품 이름, 가격 줄), `How the report is delivered` 머리말과 상품 제공 방법, `Cancellation and refunds` 머리말과 청약철회 안내, 누구나 열기 고지, 결제 확인 칸, 결제 버튼, 약관·환불 정책 링크가 이 순서로 놓인다.
> - 가격 줄에 `1.99` 와 달러 표시가 있고 원화 금액이나 "원" 이 없다. `US$` 로 미국 달러임을 드러낸다. 달러를 쓰는 다른 나라 손님이 헷갈리지 않게 하려는 것이다(UXDR-0012).
> - 청약철회 안내는 환불 기간이 한국 시각(KST) 기준임을 드러낸다. 해외 손님이 자기 시간대로 7일째를 세지 않게 한다(UXDR-0013).
> - 청약철회 안내·누구나 열기 고지·결제 확인 칸은 본문 크기 이상이고 두 고지는 open-to-unlock 과 같은 색 띠 칸이다(UXDR-0002·0003).
> - 결제 버튼 이름에 "Open" 이 들어가지 않는다(open-to-unlock UX-open-to-unlock-04 default 와 같은 규칙).
> - 로케일 en 화면 텍스트에 한글 글자가 없다. 약관·환불 정책 링크가 모두 로케일 en 공통 영어 판 경로다(AC-global-launch-019).

상태별 명세 `loading` 원문:

> 결제 버튼을 누른 뒤 결제창이 열리기 전이다(REQ-global-launch-022, AC-global-launch-029·035). 해외 판매 접속과 나라를 알 수 없는 접속 en 이 같다. 시안은 결제 버튼까지 스크롤한 화면이다.
>
> - 결제 버튼이 같은 자리에서 비활성(`disabled`, `aria-busy="true"`)이 되고 안에 진행 표시와 `pay_progress` 문구가 `role="status"` 로 보인다. 국내 판 결제 화면의 진행 중 표시와 같은 자리·같은 동작이고 문구만 화면 언어다.
> - 비활성 버튼을 다시 눌러도 결제 시작 요청이 더 나가지 않는다.
> - 그 뒤 포트원이 엑심베이 채널 USD 1.99 결제창 하나를 띄우고 해외 카드 결제 선택지가 보인다(REQ-global-launch-006, AC-global-launch-008·009). 결제창은 포트원·엑심베이가 그리는 바깥 창이라 이 명세가 그 안을 정하지 않는다.

상태별 명세 `error` 원문:

> 결제창이 결제 실패나 손님 취소로 닫힌 뒤다(REQ-global-launch-022, AC-global-launch-030·036). 해외 판매 접속과 나라를 알 수 없는 접속 en 이 같다. 시안은 결제 버튼까지 스크롤한 화면이다.
>
> - 같은 결제 화면에 결제 버튼이 다시 누를 수 있게 돌아오고 버튼 바로 아래에 `pay_error` 가 `role="alert"` 로 보인다. 국내 판 결제 화면의 실패 안내와 같은 자리이고 문구만 화면 언어다.
> - 구매는 결제 확인 상태가 아니다. 결제 버튼을 누르면 결제창을 다시 연다. 다시 누르면 안내가 사라지고 loading 으로 간다.
> - 안내는 청구 여부나 환불을 단정하지 않는다.
> - 결제 확인 칸을 체크하지 않은 제출은 기존 동작 그대로다.
> - 결제 시작 요청이 EU·영국 접속으로 들어와 서버가 거절하면 이 실패 안내를 보이지 않는다. 그 표시는 eu-rejected 다(REQ-global-launch-026).

상태별 명세 `eu` 원문:

> EU·영국 접속이다(REQ-global-launch-010·011·013, AC-global-launch-013·014·024).
>
> - 결제 화면 주소를 열어도 상품 이름 아래에 결제 불가 안내(`eu_unavailable_notice`)만 있고 가격 줄, 고지 다섯 요소, 결제 확인 칸, 결제 버튼, 결제 시작 동작이 없다. 숨김 처리로 담아 두지 않는다.
> - 결제 시작 요청을 서버에 직접 보내도 거절되고 구매 기록과 결제 요청이 생기지 않는다. 이 거절은 화면 밖 동작이다.
> - 안내 문구는 UX-global-launch-02 eu·eu-ko 와 같다. 결과 페이지와 결제 화면에 같은 안내 컴포넌트를 쓴다. AC-global-launch-016 은 결과 페이지만 시험하지만 결제 화면 주소를 직접 연 손님에게 빈 화면을 보이지 않으려고 REQ-global-launch-013 의 "유료 상품 안내 자리" 를 결제 화면까지로 읽었다(analysis.md N절).
> - 약관·환불 정책 링크는 남긴다.

상태별 명세 `usd-ko` 원문:

> 해외 판매 접속, 로케일 ko 다(REQ-global-launch-005·006, AC-global-launch-007·008).
>
> - 가격 줄만 `US$1.99 · 한 번만 결제` 로 바뀌고 고지 다섯 요소, 결제 확인 칸, 결제 버튼, 링크는 이 에픽 전 한국어 문구(UX-open-to-unlock-04 3절) 그대로다. 결제는 엑심베이 채널 USD 1.99 다.
> - 진행 중·실패 표시는 loading·error 와 같은 자리·동작이고 문구는 이 에픽 전 한국어 그대로다(REQ-global-launch-022).

상태별 명세 `eu-rejected` 원문:

> 결제 화면을 EU·영국 밖 접속(해외 판매 접속·한국·나라 모름)으로 연 뒤 결제 시작 요청이 EU·영국 접속(DE·GB 등)으로 들어와 서버가 거절한 뒤다. 시안은 해외 판매 접속(US) 로케일 en 화면을 결제 버튼 자리까지 스크롤한 것이다(REQ-global-launch-011·026, AC-global-launch-034, UXDR-0014).
>
> - 결제 확인 칸과 결제 버튼이 있던 자리에 결제 불가 안내(`eu_unavailable_notice`)가 `role="status"` 로 보인다. eu 상태와 같은 컴포넌트·같은 문구다.
> - 실패 안내(`pay_error`)와 진행 중 표시(`pay_progress`)는 없다. 다시 눌러도 같은 거절이라 결제 버튼과 결제 확인 칸을 남기지 않는다.
> - 위에 이미 보인 상품 칸(상품 이름, 가격 줄)과 고지(상품 제공 방법, 청약철회 안내, 누구나 열기 고지), 약관·환불 정책 링크는 그대로 둔다. 화면이 갑자기 비지 않게 하려는 것이다.
> - 구매 기록과 결제 대행사 결제 요청이 생기지 않는다. 이 거절은 화면 밖 동작이다(REQ-global-launch-011).
> - 같은 주소를 다시 열면 그때의 접속 나라로 그려진다. EU·영국 접속이면 eu 상태다.

상태별 명세 `eu-rejected-ko` 원문:

> 로케일 ko 다. 시안은 한국 접속(KR) 로케일 ko 화면이 결제 시작 요청을 GB 접속으로 보내 거절된 뒤다(AC-global-launch-034). eu-rejected 와 같고 문구는 이 에픽 전 한국어 고지와 결제 불가 안내(ko)다. 해외 판매 접속 ko(usd-ko)와 나라 모름 ko 도 같다.

보이는 문구 절 원문:

> 영어(`en`) 정본이고 `(ko)` 표시 행은 한국어 정본이다. 다섯 요소의 한국어 문구는 UX-open-to-unlock-04 3절이 정본이고 아래 `(ko)` 행은 그 값을 옮긴 것이다. 영어 문구는 그 한국어 문구의 뜻을 옮겼고 모델 검수(REQ-global-launch-004)를 거친다(UXDR-0013).
>
> | 자리 | 문구 |
> |---|---|
> | 머리줄(자리표시) | Checkout |
> | 머리줄(자리표시, ko) | 결제 |
> | 상품 이름(luck-deep) | Life Flow In Depth |
> | 상품 이름(match-deep) | Compatibility In Depth |
> | 상품 이름(luck-deep, ko) | 인생 흐름 상세 |
> | 가격 줄(해외 판매 접속, 나라 모름 en) | US$1.99 · One-time payment |
> | 가격 줄(해외 판매 접속 ko) | US$1.99 · 한 번만 결제 |
> | 가격 줄(한국 접속 en) | ₩<이 에픽 전 원화 금액> · One-time payment |
> | 상품 제공 방법 머리말 | How the report is delivered |
> | 상품 제공 방법 | Once payment is confirmed, your result page shows the report's contents and an Open report button. The report opens, and delivery starts, only when you tap Open report. |
> | 청약철회 안내 머리말 | Cancellation and refunds |
> | 청약철회 안내 | Before you tap Open report, you can get a full refund by contacting us by the end of day 7 (23:59:59 KST, Korea time), counting the day after payment is confirmed as day 1. After you tap Open report, no refund is available for a change of mind. |
> | 누구나 열기 고지 | Once payment is confirmed, anyone with this result link can tap Open report in any browser, and once anyone opens it, no refund is available for a change of mind. |
> | 결제 확인 칸 | I agree that delivery starts when Open report is tapped and that I can't cancel for a refund for a change of mind after that. |
> | 결제 버튼 | Pay now |
> | 이용약관 링크 | Terms of Service |
> | 환불 정책 링크 | Refund Policy |
> | 진행 중 표시(loading) | Opening the payment window… |
> | 실패 안내(error) | Payment was not completed. Tap Pay now to try again. |
> | 결제 불가 안내(eu) | Paid readings aren't available for purchase in your country. Your free reading is still fully available. |
> | 결제 불가 안내(eu, ko) | 지금 계신 나라에서는 유료 상품을 살 수 없어요. 무료 결과는 그대로 볼 수 있어요. |
> | 상품 제공 방법 머리말(ko) | 상품 제공 방법 |
> | 상품 제공 방법(ko) | 결제가 확인되면 이 화면에 리포트 목차와 열어보기 버튼이 보입니다. 열어보기를 눌러야 리포트 본문이 열리며, 그때 리포트 제공이 시작됩니다. |
> | 청약철회 안내 머리말(ko) | 청약철회 안내 |
> | 청약철회 안내(ko) | 열어보기를 누르기 전에는 결제가 확인된 날의 다음 날을 1일로 세어 7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지 문의하시면 결제 금액 전액을 환불해 드립니다. 열어보기를 누른 뒤에는 단순 변심으로는 환불할 수 없습니다. |
> | 누구나 열기 고지(ko) | 결제가 확인되면 이 결과 링크를 가진 사람은 누구나 어느 브라우저에서나 열어보기를 누를 수 있으며, 누가 열든 그때부터 단순 변심으로는 환불할 수 없습니다. |
> | 결제 확인 칸(ko) | 열어보기를 누르면 리포트 제공이 시작되며, 그 뒤에는 단순 변심으로는 청약철회(환불)를 할 수 없다는 데 동의합니다. |
> | 결제 버튼(ko) | 결제하기 |
> | 이용약관 링크(ko) | 이용약관 |
> | 환불 정책 링크(ko) | 환불 정책 |

| UXKEY | 설명 |
|---|---|
| uxkey:ux.global_launch.04.product_name | 결제 화면 상품 이름 |
| uxkey:ux.global_launch.04.price | 결제 화면 가격 줄. 접속 나라(모르면 화면 언어)로 US$1.99 또는 이 에픽 전 원화 가격 |
| uxkey:ux.global_launch.04.terms_link | 이용약관 링크. en 화면은 공통 영어 판(`/en/legal/...`)을 가리킨다 |
| uxkey:ux.global_launch.04.refund_link | 환불 정책 링크. en 화면은 공통 영어 판을 가리킨다 |
| uxkey:ux.global_launch.04.pay_progress | 결제창이 열리기 전 진행 중 표시. 결제 버튼 안에 있고 loading 에만 있다 |
| uxkey:ux.global_launch.04.pay_error | 결제 실패·손님 취소 안내. 결제 버튼 바로 아래에 있고 error 에만 있다 |
| uxkey:ux.global_launch.04.eu_unavailable_notice | 결제 불가 안내. EU·영국 접속에서는 고지·결제 확인 칸·결제 버튼 자리, 결제 시작이 EU·영국 접속으로 거절된 뒤에는 결제 확인 칸·결제 버튼 자리에 놓인다 |

### 5.5 UX-global-launch-05 약관·개인정보처리방침·환불 정책(로케일 en 공통 영어 판)

- 출처: `epics/global-launch/ux/screens/UX-global-launch-05.md` (승인 blob `dc02b2f68f61f415a3b4e4b54c2ba1c44b7b6694`)
- decided-by: UXDR-0013
- `na:` 상태: loading, empty, error, offline

상태별 명세 `default` 원문:

> 로케일 en 환불 정책 페이지다(REQ-global-launch-015·017, AC-global-launch-018·020).
>
> - 지금 판 본문(`legal_body`) 안에 다른 조항과 열어보기와 환불 절이 있고, 절 안에 열어보기 시작 문장, 환불 기간 문장, 목차 미리 보기 문장, 결제 통화 그대로 환불 문장이 이 순서다.
> - 접속 나라 US·SG·JP·KR 에서 본문이 글자 하나 다르지 않다. 본문에 한글 글자가 없다.
> - 공통 영어 판은 처음 내는 판이라 「이전 판」 접힘이 없다. 뒤에 판이 바뀌면 open-to-unlock 의 「이전 판」 규칙(`ux.open_to_unlock.03.previous_versions`)을 따른다.

상태별 명세 `terms` 원문:

> 로케일 en 이용약관 페이지다(REQ-global-launch-015, AC-global-launch-018). 지금 판 본문 안 다른 조항(유료 콘텐츠·열어보기 조항 포함) 뒤에 `Governing law` 머리말과 준거법 문장이 있다.

보이는 문구 절 원문:

> 영어(`en`) 정본이다. 열어보기와 환불 절 문장은 open-to-unlock UX-open-to-unlock-03 의 한국어 문장의 뜻을 옮겼다. 법률 문장이라 모델 검수(REQ-global-launch-004)에 더해 운영자 확인을 거친다(UXDR-0013).
>
> | 자리 | 문구 |
> |---|---|
> | 페이지 제목(환불 정책) | Refund Policy |
> | 페이지 제목(이용약관) | Terms of Service |
> | 페이지 제목(개인정보처리방침) | Privacy Policy |
> | 다른 조항(자리표시, 환불 정책) | [Other refund policy clauses — English translation of the current Korean edition] |
> | 다른 조항(자리표시, 이용약관) | [Other clauses, including paid content and opening a report — English translation of the current Korean edition] |
> | 열어보기와 환불 절 제목 | Opening a report and refunds |
> | 열어보기 시작 문장 | Delivery of a paid report starts when you tap Open report. After that, you cannot withdraw from the purchase for a change of mind. |
> | 환불 기간 문장 | Before you open a report, you can get a full refund by contacting us by the end of day 7, counting the day after the date your payment was confirmed (Korea Standard Time, KST) as day 1. |
> | 목차 미리 보기 문장 | Before you open a report, you can see its table of contents. |
> | 결제 통화 그대로 환불 문장 | Refunds are made in the currency and amount you paid. If you paid in US dollars, you get back the same US dollar amount you paid. If you paid in Korean won, you get back the same Korean won amount. If your card company converted the charge into another currency, the refund on your statement can differ slightly because of the exchange rate. |
> | 준거법 머리말 | Governing law |
> | 준거법 문장 | These Terms are governed by the laws of the Republic of Korea. This does not take away any protection you have under the mandatory consumer protection laws of the country where you live. |

| UXKEY | 설명 |
|---|---|
| uxkey:ux.global_launch.05.legal_body | 공통 영어 판 약관·개인정보처리방침·환불 정책의 지금 판 본문 컨테이너 |
| uxkey:ux.global_launch.05.refund_same_currency | 환불 정책의 결제 통화·금액 그대로 환불한다는 문장 |
| uxkey:ux.global_launch.05.governing_law | 이용약관의 준거법 문장(초안, 운영자 확인 대상) |

### 5.6 UX-global-launch-06 유형·체계 해설·체계 비교 페이지(로케일 en)

- 출처: `epics/global-launch/ux/screens/UX-global-launch-06.md` (승인 blob `665bb1f3a2fa39d7fb02aa45f6a64c82437ec255`)
- decided-by: UXDR-0013
- `na:` 상태: loading, empty, offline

상태별 명세 `default` 원문:

> - 해설 본문(`content`)이 영어 문구 파일과 콘텐츠 파일의 영어 값으로 보이고 페이지 텍스트에 한글 글자가 없다(AC-global-launch-005).
> - 페이지 안의 다른 유형·체계 링크는 로케일 en 을 유지한다.

상태별 명세 `error` 원문:

> - 없는 slug 는 기존 표시 그대로이고 `not_found` 문구와 홈 링크가 영어다(REQ-global-launch-003).

보이는 문구 절 원문:

> 영어(`en`) 정본이다.
>
> | 자리 | 문구 |
> |---|---|
> | 머리줄(자리표시) | Type |
> | 해설 본문(자리표시) | [Type, system and comparison explainer text — English copy from i18n/en and content files] |
> | 없는 페이지 | We couldn't find this page. |
> | 홈 링크 | Back to home |

| UXKEY | 설명 |
|---|---|
| uxkey:ux.global_launch.06.content | 유형·체계 해설·체계 비교 본문 컨테이너 |
| uxkey:ux.global_launch.06.not_found | 없는 slug 문구. error 에만 있다 |

### 5.7 UXDR-0012: 유료 상품 안내 자리와 결제 화면을 접속 나라로 가르고 이미 Key 가 있는 요소는 open-to-unlock Key 를 그대로 쓴다

- 출처: `decisions/uxdr/0012-country-offer-slot.md` (승인 blob `38499c079f8231138454e86d6ed3fde9a6fd3aef`)

Decision 절 원문:

> **결정**: 결과·궁합 페이지의 유료 상품 안내 자리와 결제 화면은 접속 나라에 따라 가격 줄·구매 버튼·결제 버튼을 보이거나(EU·영국 접속 밖) 그 자리에 결제 불가 안내 한 문장을 보이며(EU·영국 접속), open-to-unlock 이 Key 를 단 요소는 새 Key 를 달지 않고 그 Key 를 그대로 쓴다.
>
> 부연:
>
> - 안내 자리 가격 줄: 결과·궁합 페이지 안내 자리에도 결제 화면과 같은 값의 가격 줄(`offer_price`)을 둔다. 같은 손님에게 두 값을 보이지 않고 AC-global-launch-005 가 US 접속 en 결과 페이지의 한글 "원" 을 막기 때문이다.
> - 가격 표기: 달러는 `US$1.99` 로 미국 달러임을 드러낸다. en 은 `US$1.99 · One-time payment`, ko 는 `US$1.99 · 한 번만 결제` 다. 한국 접속 en 의 원화는 `₩` 뒤에 이 에픽 전 금액을 붙이고 한글 "원" 을 쓰지 않는다. 한국 접속 ko 와 나라 모름 ko 는 이 에픽 전 표시 그대로다.
> - 결제 불가 안내: 결과 페이지(02)·궁합 페이지(03)·결제 화면(04)에 같은 문장 하나(`eu_unavailable_notice`)를 구매 버튼·결제 버튼이 있던 자리에 둔다. 결제 화면에서는 가격 줄·고지 다섯 요소·결제 확인 칸·결제 버튼을 모두 빼고 상품 이름과 안내, 약관 링크만 남긴다. 결제를 시작할 요소를 숨김 처리로 담아 두지 않는다. 안내는 회색 바탕 칸(`info`)으로 두고 경고 색 띠를 쓰지 않는다. 손님 잘못이 아닌 사실 알림이라서다.
> - 진행 중·실패 표시: 엑심베이 결제창이 열리기 전 진행 표시(`pay_progress`)는 결제 버튼 안, 실패·손님 취소 안내(`pay_error`)는 결제 버튼 바로 아래에 둔다. 국내 판 결제 화면과 같은 자리·같은 동작이고 문구만 화면 언어다(REQ-global-launch-022). 이 두 요소는 open-to-unlock 이 Key 를 달지 않아 이 에픽이 단다.
> - Key: 이 에픽 레지스트리에는 이 에픽이 새로 보이거나 처음 시험할 요소만 올린다(첫 화면 폼, 안내 자리, 가격 줄, 결제 불가 안내, 진행·실패 표시, 약관 링크, 공통 영어 판 본문과 두 새 문장 등). open-to-unlock Key 가 있는 요소는 시안에 `data-ref-key` 로 원래 Key 를 적어 두고 `data-ux-key` 는 달지 않는다. 테스트는 그 요소를 open-to-unlock 레지스트리 Key 로 찾는다.
> - 캔버스: `screens/source.json` 의 `tool_ref.url`. 화면마다 한 줄에 상태를 화면 명세 상태 절 순서로 놓고 `na:` 상태는 아트보드를 두지 않았다. 토큰은 fortune-calendar 캔버스와 같은 중립값을 아트보드마다 `<helmet><style>` 에 넣었다(UXDR-0009 의 이유와 같다). 런타임 문법(`{{…}}`)은 쓰지 않는다.

### 5.8 UXDR-0013: 영어 화면 문구는 국내 판 문구의 뜻을 옮기고 이 에픽이 새로 정한 문장만 더한다

- 출처: `decisions/uxdr/0013-english-copy.md` (승인 blob `f6c7062cfc5d16c4743ce7d78eca60b382715d4c`)

Decision 절 원문:

> **결정**: 영어 화면의 보이는 문구는 국내 판 한국어 정본 문구(open-to-unlock 화면 명세 3절 등)의 뜻을 줄이지 않고 짧은 평이한 영어로 옮기며, 이 에픽이 새로 정한 문장(가격 줄, 결제 불가 안내, 결제 진행·실패 안내, 결제 미확인 안내와 문의처 줄, 결제 통화 그대로 환불, 준거법 초안)만 더하고, 그 값을 화면 명세 3절에 정본으로 둔다.
>
> 부연:
>
> - 상품 이름: luck-deep `Life Flow In Depth`, match-deep `Compatibility In Depth`. 열어보기 버튼 `Open report`, 결제 버튼 `Pay now`(버튼 이름에 "Open" 이 없다, UXDR-0003 규칙).
> - 어조: 결제 화면·약관은 정중한 평서(`you`), 결과·리포트 자리는 짧은 말투로 한국어 판의 존댓말·해요체 구분을 옮긴다. 결제 불가 안내의 한국어는 결과 페이지 해요체를 결제 화면에도 같은 문장으로 쓴다. 한 컴포넌트에 한 문장이다.
> - 시각: 환불 기간 문장에는 한국 시각임을 `KST` 로 드러낸다. 결제 화면 청약철회 안내는 `23:59:59 KST, Korea time`, 환불 정책은 `Korea Standard Time, KST` 다. 해외 손님이 자기 시간대로 세지 않게 한다.
> - 단순 변심: `refunds for a change of mind` 로 통일한다. 청약철회는 결제 확인 칸에서 `cancel for a refund`, 약관에서 `withdraw from the purchase` 로 옮겼다. 법률 용어 차이는 운영자 확인 대상이다.
> - 결제 불가 안내는 사실만 말한다. 세금·법 사유, 다른 나라에서 사라는 권유, "yet" 같은 앞날 약속을 넣지 않는다.
> - 실패 안내는 청구 여부와 환불을 단정하지 않는다.
> - 결제 미확인 안내는 손님 잘못이 아니라는 것과 문의하면 확인해 준다는 것만 말한다. 내부 대조 사유와 환불 약속을 넣지 않는다. 문장은 UXDR-0014 이 정한다.
> - 기존 영어 문구 파일에 같은 자리의 값이 있고 화면 명세 표와 다르면 모델 검수에서 한쪽으로 맞추고 화면 명세 표를 먼저 고친다. 표가 정본이다.
> - 준거법 초안: 대한민국 법을 준거법으로 하되 손님이 사는 나라의 강행 소비자 보호는 남는다는 두 문장이다(A-global-launch-05). 운영자가 영어판 배포 체크리스트에서 확인한다.

### 5.9 UXDR-0014: 결제 확인하지 못한 엑심베이 구매는 리포트 자리에 안내와 문의처만 두고, 결제 시작 거절 뒤에는 결제 버튼 자리를 결제 불가 안내로 바꾼다

- 출처: `decisions/uxdr/0014-unconfirmed-and-rejected-notices.md` (승인 blob `c3db9a5114ef10df49781178699edc0297ae03b8`)

Decision 절 원문:

> **결정**: 결제 확인하지 못한 엑심베이 구매의 리포트 자리(UX-global-launch-02·03)에는 리포트 제목, 결제 미확인 안내 한 문단, 문의처 한 줄만 두고, 결제 화면(UX-global-launch-04)에서 결제 시작이 EU·영국 접속으로 거절되면 결제 확인 칸과 결제 버튼 자리를 EU·영국 접속과 같은 결제 불가 안내로 바꾸고 실패 안내를 보이지 않는다.
>
> 부연:
>
> - 결제 미확인 안내(`unconfirmed_notice`): en `We couldn't confirm your payment. This isn't anything you did wrong. Contact us and we'll look into it for you.`, ko `결제를 확인하지 못했어요. 손님 잘못이 아니에요. 문의하시면 확인해 드릴게요.` 금액·통화 대조 같은 내부 사유, 청구 여부, 환불 약속은 넣지 않는다. 회색 바탕 칸(`info`)에 `role="status"` 다. 손님 잘못이 아닌 사실 알림이라 경고 색 띠를 쓰지 않는다(UXDR-0012 결제 불가 안내와 같은 이유).
> - 문의처(`unconfirmed_contact`): 안내 바로 아래 한 줄. en `Contact us: <contact from the Refund Policy>`, ko `문의: <환불 정책의 문의처>`. 꺾쇠 안은 환불 정책 본문의 기존 문의 방법 문장이 가리키는 값의 자리표시이고, 로케일 en 은 공통 영어 판 환불 정책(UX-global-launch-05), ko 는 이 에픽 전 한국어 환불 정책의 값을 글자로 보인다. 링크 하나로 다른 페이지에 보내지 않는다. 손님이 그 자리에서 바로 연락처를 읽게 한다.
> - 결제 미확인 리포트 자리에는 목차, 열기 전 안내, 누구나 열기 고지, 열어보기 버튼, 구매 버튼, 결제 다시 하기 버튼이 없다. 이미 돈이 나갔을 수 있어 두 번 결제를 부를 수 있어서다. 결과를 받기 전 구매는 이 안내 없이 기존 결제 확인 전 표시 그대로다.
> - 결제 시작 거절 뒤(eu-rejected): 이미 그려진 상품 칸·고지·약관 링크는 남기고, 결제 확인 칸과 결제 버튼을 결제 불가 안내(`04.eu_unavailable_notice`, eu 상태와 같은 컴포넌트·문구)로 바꾼다. `role="status"` 로 알린다. 다시 눌러도 같은 거절이라 버튼을 남기지 않는다. 진행 중 표시와 실패 안내는 없다.
> - 나라를 알 수 없는 접속 en 의 엑심베이 결제는 해외 판매 접속과 같은 진행 중·실패 표시(loading·error)를 쓴다. 새 아트보드를 두지 않았다.
> - Key: 결제 미확인 안내와 문의처는 open-to-unlock 리포트 자리 안의 새 요소라 이 에픽이 `02.unconfirmed_*`·`03.unconfirmed_*` 를 단다. 거절 뒤 안내는 새 Key 없이 `04.eu_unavailable_notice` 를 같이 쓴다.
> - 캔버스: 같은 캔버스(`screens/source.json` 의 `tool_ref.url`)에 아트보드 다섯(`02.unconfirmed`·`02.unconfirmed-ko`·`03.unconfirmed`·`04.eu-rejected`·`04.eu-rejected-ko`)을 더했다. 기존 28장은 바꾸지 않았다.

### 5.10 프로젝트 DESIGN.md

- 출처: `DESIGN.md` (승인 blob `86545787001a4d290d1da5e8179f24fd65d1a5dd`)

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
> | 동의 배너 | 짙은 바탕 전체 폭 띠에 밝은 「모두 허용」 주 버튼과 회색 「거부」 글자 링크, 또는 가운데 모달 | 예. 흔한 쿠키 배너 키트이고 허용 쪽으로 모는 꼴이다 | card 띠에 같은 꼴 조용한 버튼 둘(muted 테두리). 모달·뒤 덮개 없이 페이지를 그대로 쓰게 했다(REQ-epic-20261102-022·027) |
>
> 판정 요약: AI 기본값과 겹치는 곳은 셋이다. 아이보리 바탕 자체(크림 바탕 흔적), 위쪽 두 색 빛(번짐 배경 흔적), 분홍·라일락이라는 카테고리 클리셰다. 비켜 간 곳은 세리프 제거, 테라코타가 아닌 장밋빛(색상각 약 347°), 라일락·살구를 글자와 버튼이 아니라 면에만 쓰는 것, 둥근 고딕 제목이다. 이것으로 닮음이 없어졌다고 말하지 않는다. 남은 흔적은 영문 대문자 눈썹(U-04)과 고지 띠 왼쪽 줄(U-13)과 결제 구획의 그라데이션 상자(U-05)이고 시안 단계의 추측 시험과 독립 검토에서 다시 판정한다.
>
> Do: 장밋빛은 누를 곳 하나와 고른 것에만. 살구·라일락은 면에만. 면 위 글자는 gold-soft 나 text 로. 고지 문장은 본문 크기 이상. 상태는 글자와 모양을 함께. 남에게 보낼 주소는 링크 상자로. 막다른 화면에는 처음으로 가는 버튼.
> Don't: 카드 안 카드, 글로우·그라데이션 상자 겹쳐 쌓기, 세리프 제목, 영문 대문자 눈썹, 줄마다 상자를 두른 안내 목록, 의미 없는 배지·점, 지어낸 정밀 수치(시안의 수는 예시라고 표시한다), 다크 판 만들기, 같은 색 글자를 그 색의 옅은 면에 얹기.
