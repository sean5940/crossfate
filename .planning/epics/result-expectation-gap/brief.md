<!-- template: design-doc/v1.0 -->
---
doc-type: design-doc
template-version: design-doc/v1.0
created: 2026-11-02
last-reviewed: 2026-11-02
status: active
project: crossfate
stack: null
epic-key: result-expectation-gap
input-docs:
  - epics/result-expectation-gap/approvals/2P-result-expectation-gap-01@703fa9b348704490a59b5bb114bfa3a2100103a0.md
  - epics/result-expectation-gap/approvals/DESIGN-result-expectation-gap@f0c7d634bbb35966c04a3f71997251375d5dc8d8.md
  - epics/result-expectation-gap/approvals/PRD-result-expectation-gap@929658495fe3b0e54eb0a36fe9ce36e4bb1c2a75.md
related: []
supersedes: null
superseded-by: null
---

# result-expectation-gap 승인된 상류 입력

S4a 를 기동한 tick 이 승인된 S1·S2·S3 의 승인 기록과 대상 파일에서 만든 스냅샷이다. 사람과 모델 세션은 이 파일을 고치지 않고 S4a 승인이 커밋한다. 정본은 Product 의 승인 기록이고 이 파일은 그 목록을 Source 에 옮긴 것이다.

## 1. 승인

| 단계 | 승인 ID | 승인 blob | 승인 기록 |
|---|---|---|---|
| S1 | 2P-result-expectation-gap-01 | 703fa9b348704490a59b5bb114bfa3a2100103a0 | epics/result-expectation-gap/approvals/2P-result-expectation-gap-01@703fa9b348704490a59b5bb114bfa3a2100103a0.md |
| S2 | PRD-result-expectation-gap | 929658495fe3b0e54eb0a36fe9ce36e4bb1c2a75 | epics/result-expectation-gap/approvals/PRD-result-expectation-gap@929658495fe3b0e54eb0a36fe9ce36e4bb1c2a75.md |
| S3 | DESIGN-result-expectation-gap | f0c7d634bbb35966c04a3f71997251375d5dc8d8 | epics/result-expectation-gap/approvals/DESIGN-result-expectation-gap@f0c7d634bbb35966c04a3f71997251375d5dc8d8.md |

## 2. S1 대상 파일

| Product 경로 | blob |
|---|---|
| epics/result-expectation-gap/two-pager.md | 703fa9b348704490a59b5bb114bfa3a2100103a0 |

## 3. S2 대상 파일

| Product 경로 | blob |
|---|---|
| epics/result-expectation-gap/prd.md | b22ff1b16271617b06ee420cae6ea5add86d2fef |
| epics/result-expectation-gap/ux/analysis.md | 38eeb9816475d44873bc9e25f1416ef65b9b8f5c |

## 4. S3 대상 파일

| Product 경로 | blob |
|---|---|
| DESIGN.md | 5c682be6b2c9a89986e5f47a341385422031a13e |
| decisions/adr/0016-result-page-assembly.md | e40d4f7bddb14f2861c7bfb090d118849ede6237 |
| decisions/adr/0017-reaction-store-and-api.md | f6bd8d142328e97071d0db87605c18399c18e038 |
| decisions/adr/0018-operator-tally-and-conversion.md | 4f6934156868b52552d7c41ae04a7090e5a53f85 |
| decisions/adr/0019-korean-sentence-rewrite-guard.md | c2911e764ca4147be3cc982f4323c9e1baf5c1a8 |
| decisions/adr/0020-deployment.md | 228363b57723f84be9d3a705effe6e6f5127d35a |
| decisions/uxdr/0015-fortune-first-and-folded-sections.md | 2ed29219b6ddfc2112c8a6f135afb113fe24e701 |
| decisions/uxdr/0016-reaction-item-states.md | 393a4dddd5aaa81c82f6d1c0e4f6f62e8b5e20d2 |
| decisions/uxdr/0017-reaction-privacy-item-copy.md | 582e565282c297043dc39b59d378b245ac49bd85 |
| decisions/uxdr/0020-paid-slot-for-buyers-when-sales-off.md | c7886b4cfd95f4285771c910f91d17444c2a0361 |
| epics/result-expectation-gap/release.json | 94cee109ad4e97914168a85228742937c747768c |
| epics/result-expectation-gap/test-plan.md | 2e07553bfccdd1ea5ad1f5f24a7824625c2bb523 |
| epics/result-expectation-gap/ux/analysis.md | 38eeb9816475d44873bc9e25f1416ef65b9b8f5c |
| epics/result-expectation-gap/ux/flows.json | 80d609e5383fd08e797ab752985036ced15a0cb7 |
| epics/result-expectation-gap/ux/keys.md | 08932066265b7c929b54846a1be6b07e78c29644 |
| epics/result-expectation-gap/ux/screens/UX-result-expectation-gap-01.default.png | ea73f3732313ce466d2a420aeaf0d77f42d87baa |
| epics/result-expectation-gap/ux/screens/UX-result-expectation-gap-01.loading.png | 77666b664b64307f8a5d14676f439960a20c2eaa |
| epics/result-expectation-gap/ux/screens/UX-result-expectation-gap-01.md | f95849a3e21d01b59316cff4af19b154013e33ae |
| epics/result-expectation-gap/ux/screens/UX-result-expectation-gap-01.notime.png | 8cd40de326fec4a22536e8fad7e1f8f6bbc3dbf2 |
| epics/result-expectation-gap/ux/screens/UX-result-expectation-gap-01.opened.png | a6befd39f26f44122e497012c050e059771bbe62 |
| epics/result-expectation-gap/ux/screens/UX-result-expectation-gap-01.purchased.png | b3e17963403a6e13dde123005ca1745c2538e149 |
| epics/result-expectation-gap/ux/screens/UX-result-expectation-gap-01.shared.png | 962ada583872688e9359cf9887e042a51853cf31 |
| epics/result-expectation-gap/ux/screens/UX-result-expectation-gap-02.default.png | cb4b8b82c36f39b54d42adf77b7c4b71fdac288f |
| epics/result-expectation-gap/ux/screens/UX-result-expectation-gap-02.expanded.png | 2cc19e9104a38799ff6335346983a48d7b6f416d |
| epics/result-expectation-gap/ux/screens/UX-result-expectation-gap-02.md | 4e780ea33bf9be26075b97a143eed02ee976de57 |
| epics/result-expectation-gap/ux/screens/UX-result-expectation-gap-02.offline.png | 08a7691a3ee1041e1c5c51cfa13db667e294e884 |
| epics/result-expectation-gap/ux/screens/UX-result-expectation-gap-02.shared.png | 84fa99c0a425fc8e8e1c2bfa53b84aa1e9f00c07 |
| epics/result-expectation-gap/ux/screens/UX-result-expectation-gap-03.default.png | d3dba02aec03155aea955fce159cb7a96904ff49 |
| epics/result-expectation-gap/ux/screens/UX-result-expectation-gap-03.error.png | edb5cb33006d00df644a68a4e06094d410b2630e |
| epics/result-expectation-gap/ux/screens/UX-result-expectation-gap-03.loading.png | a2d0586d11cf56eb867cd9e57e6f1742c00ca07a |
| epics/result-expectation-gap/ux/screens/UX-result-expectation-gap-03.md | c5615ee7b8d6b53c82f2060219a96485efe2ba62 |
| epics/result-expectation-gap/ux/screens/UX-result-expectation-gap-03.offline.png | a573b076b986418cc92d64687a2b4d3cbb8d2984 |
| epics/result-expectation-gap/ux/screens/UX-result-expectation-gap-04.default.png | 1cfb98ef4e44623ed650459edbab5e3c8f97d386 |
| epics/result-expectation-gap/ux/screens/UX-result-expectation-gap-04.md | a531faa227108fa6c571776815ee5a1ebf28b4b1 |
| epics/result-expectation-gap/ux/screens/source.json | d41449efe8d29e219a2fbdd25dcc45e2875b8ac5 |
| epics/result-expectation-gap/ux/screens/source/claude-design/UX-result-expectation-gap-01.default.dc.html | b032dad0aacb7f4ab34d47f3129aa2241160acc1 |
| epics/result-expectation-gap/ux/screens/source/claude-design/UX-result-expectation-gap-01.loading.dc.html | 65e706da0329f7c66b5f5e71a566c2fb729def55 |
| epics/result-expectation-gap/ux/screens/source/claude-design/UX-result-expectation-gap-01.notime.dc.html | 49360650c871da1a56f654c9305bfb70d337f1e1 |
| epics/result-expectation-gap/ux/screens/source/claude-design/UX-result-expectation-gap-01.opened.dc.html | 08bd783b79951cf4d626188b4dde9a46ae78fcdf |
| epics/result-expectation-gap/ux/screens/source/claude-design/UX-result-expectation-gap-01.purchased.dc.html | 97c9025cca9dd10cae6728fd7035e56bf39a864d |
| epics/result-expectation-gap/ux/screens/source/claude-design/UX-result-expectation-gap-01.shared.dc.html | c4d3ba8d8d57fe145300ee2bbb4a2012029b92bc |
| epics/result-expectation-gap/ux/screens/source/claude-design/UX-result-expectation-gap-02.default.dc.html | 677e81b91756d9ac76020592f177dad25c19ae9c |
| epics/result-expectation-gap/ux/screens/source/claude-design/UX-result-expectation-gap-02.expanded.dc.html | 47a70a1e82d40213c038d7ba5d15943db7717c9e |
| epics/result-expectation-gap/ux/screens/source/claude-design/UX-result-expectation-gap-02.offline.dc.html | 72b56cebc7726a0562b79670c1c05edb9f987026 |
| epics/result-expectation-gap/ux/screens/source/claude-design/UX-result-expectation-gap-02.shared.dc.html | 2aa8b483db38458ece7f413a7b039e2897a4fa96 |
| epics/result-expectation-gap/ux/screens/source/claude-design/UX-result-expectation-gap-03.default.dc.html | a4e56ce15e783f0244b6ca2a036f4de6b669f391 |
| epics/result-expectation-gap/ux/screens/source/claude-design/UX-result-expectation-gap-03.error.dc.html | 8dbf34271763fa712e263fd0bb249a20f82f766d |
| epics/result-expectation-gap/ux/screens/source/claude-design/UX-result-expectation-gap-03.loading.dc.html | ae7e2a507eb92932730447cd206be8e692731838 |
| epics/result-expectation-gap/ux/screens/source/claude-design/UX-result-expectation-gap-03.offline.dc.html | de63be14e59b52867914cbc0adb259e01113da98 |
| epics/result-expectation-gap/ux/screens/source/claude-design/UX-result-expectation-gap-04.default.dc.html | 430fc4043587d47ede36624c60836cc49afb437f |
| epics/result-expectation-gap/ux/screens/source/claude-design/canvas.json | 9f62e7cfb6f8a8830ac7f573f9f4f277f59654e2 |
| epics/result-expectation-gap/ux/screens/source/claude-design/support.js | 910d9a3fc1c0827f43bc5bdccfd97f774a6e3f3e |

## 5. UX 요지

승인된 S3 묶음의 화면 명세·UX Key 레지스트리·UXDR 에서 원문을 옮긴 사본이다. S4b 워커는 Product 를 읽지 못하므로 UI 배치와 요소를 이 절과 대조한다. 정본은 출처 파일이고 인용 줄(`> `)은 원문 그대로다. 발췌 하나는 30줄에서 자른다.

### 5.1 UX-result-expectation-gap-01 결과 페이지 첫머리와 배치

- 출처: `epics/result-expectation-gap/ux/screens/UX-result-expectation-gap-01.md` (승인 blob `f95849a3e21d01b59316cff4af19b154013e33ae`)
- decided-by: UXDR-0015, UXDR-0020
- `na:` 상태: empty, error, offline

상태별 명세 `default` 원문:

> 결과를 만든 브라우저, 유료 상품을 사기 전, 출생 시각 있음(REQ-result-expectation-gap-001·002·003·006, AC-result-expectation-gap-001·002·003·006·026).
>
> - 결과 본문의 첫 자식이 운세 요약이다. 제목 `올해의 운세` 아래 요약 줄을 글머리 목록(`ul`/`li`)으로 보인다.
> - 요약 줄은 그 결과에 문장 고르는 규칙이 고른 올해 운세 글을 문장 단위로 나눈 목록에서 앞에서부터 순서대로 최대 3개다. 한 줄에 한 문장이고 나눈 문장을 그대로 쓴다. 화면이 줄이거나 덧붙이거나 합치지 않는다(Q-result-expectation-gap-30 답, [log:31]).
> - 글이 3문장보다 적으면 있는 줄만 보인다. 빈 줄 자리, 채움 문장, 줄 수를 알리는 표시를 두지 않는다. 운세 요약 칸의 높이는 줄 수만큼 줄고 유료 안내 자리가 그만큼 위로 올라온다.
> - 운세 요약 줄은 본문보다 한 단계 큰 글씨(18px)이고 올린 면(raised) 바탕 칸에 둔다. 제목은 24px 굵은 글씨다. 페이지에서 강조 칸은 운세 요약과 유료 안내 자리 둘뿐이다.
> - 운세 요약 바로 다음 형제가 유료 안내 자리다. 어느 접힌 구획 안에도 들지 않는다. 사기 전에는 기존 유료 상품 안내와 결제 화면 진입(`paid_checkout_entry`)이 펼침 조작 없이 보인다. 자리 안의 문구·요소·동작은 바뀌기 전과 같다. 진입을 누르면 지금과 같은 진입 폼·주소로 기존 결제 화면이 열린다. 이 에픽은 진입 요소에 결과 아이디를 더하지 않는다(Q-result-expectation-gap-36 답 [log:37]).
> - 그다음 유형 그림(72px 원)과 유형 이름이 한 줄로 놓인다.
> - 그다음 반응 항목 묶음(UX-result-expectation-gap-03), 그다음 접힌 구획 목록(UX-result-expectation-gap-02)이다.
> - 폭 360~390 의 첫 화면에 운세 요약 덩어리 전체와 유료 안내 자리의 윗부분이 들어온다(analysis.md N절의 한 화면 분량).
> - 덩어리 사이 간격(24px)을 덩어리 안 줄 간격(8px)보다 넓혀 덩어리가 나뉘어 보이게 한다.
> - 색·서체·간격은 Product 루트 `DESIGN.md` 의 역할 값을 쓴다(UXDR-0015).

상태별 명세 `loading` 원문:

> 결과 페이지 응답을 기다리는 동안이다(REQ-result-expectation-gap-016, AC-result-expectation-gap-020).
>
> - 불러오는 중 표시(`loading_indicator`)만 보인다. 맨 위에 진행 표시와 `결과를 불러오고 있어요` 가 `role="status"` 로 놓이고, 그 아래 운세 요약 칸·유료 안내 자리·구획 제목 줄을 본뜬 자리표시가 놓인다.
> - 운세 요약 자리표시는 줄을 그리지 않은 칸 하나다. 응답 전에는 요약 줄 수(1~3)를 모르므로 줄 수를 흉내 내지 않는다.
> - 이 화면에는 그 결과의 유형 이름·그림과 성격 설명 문장이 없다. 반응 항목 자리표시도 두지 않는다. 결과를 만든 브라우저와 다른 브라우저가 같은 표시다.
> - 지금 `loading.tsx` 가 유형 이름이나 그림을 담고 있으면 걷어 내고 이 표시로 바꾼다.

상태별 명세 `shared` 원문:

> 결과를 만든 브라우저가 아닌 곳(결과 링크를 받은 사람)이다(REQ-result-expectation-gap-024, AC-result-expectation-gap-033·026).
>
> - default 와 같되 반응 항목 묶음이 없다. 반응 항목 요소, 맞다·아니다 선택지, 저장된 반응 값이 화면에도 페이지 응답에도 없다. 숨김 처리로 담아 두지 않는다.
> - 빈자리를 두지 않고 유형 이름·그림 바로 다음에 접힌 구획 목록이 온다. 특징 문장 3~4개는 접힌 성격 설명 구획 본문 맨 앞에 원래 순서대로 들어간다(UX-result-expectation-gap-02 shared).
> - 이 문맥을 알리는 안내 문구는 두지 않는다(analysis.md N절).

상태별 명세 `purchased` 원문:

> luck-deep 결제가 확인되고 열람 시각이 없는 결과다(REQ-result-expectation-gap-006, AC-result-expectation-gap-007).
>
> - 유료 안내 자리가 운세 요약 바로 다음이고 그 안은 UX-open-to-unlock-01 default(목차·열기 전 안내 문구·누구나 열기 고지·열어보기 버튼)와 같다. 응답에 리포트 섹션 본문 문장이 없다. 결제 화면 진입은 없다.
> - 열어보기 동작과 그 loading·error·offline 은 UX-open-to-unlock-01 그대로다.
> - 해외 판매가 꺼진 언어 판에서도 같은 자리에 같은 표시가 보인다. 판매가 꺼졌다고 산 결과의 자리를 비우지 않는다(UXDR-0020, Q-result-expectation-gap-34 답).
> - 나머지 순서는 default(또는 다른 브라우저면 shared)와 같다.

상태별 명세 `opened` 원문:

> luck-deep 열람 시각이 있는 결과다(REQ-result-expectation-gap-006, AC-result-expectation-gap-007·026).
>
> - 유료 안내 자리가 운세 요약 바로 다음이고 그 안은 UX-open-to-unlock-01 opened(리포트 제목과 섹션 제목·본문)와 같다. 이 본문은 접지 않는다. 자리 안의 줄 수와 상관없이 덩어리 하나로 센다(NFR-result-expectation-gap-04).
> - 해외 판매가 꺼진 언어 판에서도 같은 자리에 같은 표시가 보인다(UXDR-0020, Q-result-expectation-gap-34 답).
> - 나머지 순서는 default(또는 shared)와 같다.

상태별 명세 `notime` 원문:

> 출생 시각을 넣지 않은 결과다. 시안은 고른 올해 운세 글이 2문장인 경우를 함께 보인다(REQ-result-expectation-gap-002, AC-result-expectation-gap-002·026, Q-result-expectation-gap-32 답 [log:33]).
>
> - 운세 요약 칸 안에 요약 줄 2개가 보이고 세 번째 줄 자리는 없다.
> - 요약 목록(`ul`) 아래, 같은 칸 안에 정확도 안내 한 줄(`birth_time_notice`)이 가는 구분선 아래 보조 전경색(ink-muted) 본문 크기 문단으로 놓인다. 글머리가 없고 목록 밖 `p` 라 요약 줄로 세지 않는다. 스크린 리더도 요약 목록을 2개 항목으로 읽는다.
> - 안내 줄은 접힘 밖이다. 계산 근거 구획 안으로 접어 넣지 않는다(Q-result-expectation-gap-32 답). 운세 요약 덩어리 안이라 접힘 밖 덩어리 수는 그대로다.
> - 출생 시각을 넣은 결과에는 이 줄이 없다. 요약 줄이 3개인 결과에도 같은 자리에 같은 모양으로 붙는다.
> - 나머지 순서는 default(또는 shared·purchased·opened)와 같다.

| UXKEY | 설명 |
|---|---|
| uxkey:ux.result_expectation_gap.01.result_body | 결과 본문 영역. 자식 순서가 운세 요약 → 유료 안내 자리 → 유형 이름·그림 → (결과를 만든 브라우저만) 반응 항목 묶음 → 접힌 구획 목록이다 |
| uxkey:ux.result_expectation_gap.01.fortune_summary | 운세 요약 덩어리. 결과 본문의 첫 구획 |
| uxkey:ux.result_expectation_gap.01.fortune_summary_title | 운세 요약 제목 |
| uxkey:ux.result_expectation_gap.01.fortune_summary_line | 운세 요약 줄. 1~3개이고 그 결과에 고른 올해 운세 글을 문장 단위로 나눈 앞쪽 문장 그대로다 |
| uxkey:ux.result_expectation_gap.01.birth_time_notice | 출생 시각 없음 정확도 안내 한 줄. 출생 시각을 넣지 않은 결과에만 운세 요약 안, 요약 목록 밖에 있다. 요약 줄로 세지 않는다 |
| uxkey:ux.result_expectation_gap.01.paid_slot | 유료 안내 자리. 운세 요약 바로 다음 형제이고 어느 접힌 구획 안에도 들지 않는다 |
| uxkey:ux.result_expectation_gap.01.paid_checkout_entry | 유료 상품을 사기 전의 결제 화면 진입. 기존 진입 요소에 다는 Key 다 |
| uxkey:ux.result_expectation_gap.01.type_block | 32개 유형 이름·그림 덩어리 |
| uxkey:ux.result_expectation_gap.01.type_image | 유형 그림 |
| uxkey:ux.result_expectation_gap.01.type_name | 유형 이름 |
| uxkey:ux.result_expectation_gap.01.loading_indicator | 결과 페이지 응답을 기다리는 동안의 불러오는 중 표시. 유형 이름·그림과 성격 설명을 담지 않는다 |

### 5.2 UX-result-expectation-gap-02 접힌 구획

- 출처: `epics/result-expectation-gap/ux/screens/UX-result-expectation-gap-02.md` (승인 blob `4e780ea33bf9be26075b97a143eed02ee976de57`)
- decided-by: UXDR-0015
- `na:` 상태: loading, empty, error

상태별 명세 `default` 원문:

> 처음 렌더다(REQ-result-expectation-gap-003·004, AC-result-expectation-gap-003·004).
>
> - 구획마다 제목 줄 하나만 보인다. 제목 줄 전체가 버튼(`section_toggle`)이고 높이는 48px 이상이다. 제목은 본문 크기 굵은 글씨, 오른쪽 끝에 펼침 방향 화살표(접힘 ▽ 모양, 펼침 △ 모양)를 둔다. 화살표는 글자가 아니라 장식이다.
> - 버튼은 `aria-expanded` 로 펼침 여부를, `aria-controls` 로 본문을 가리킨다. 펼침·접힘을 따로 읽어 주는 글은 두지 않는다(`aria-expanded` 가 알린다).
> - 구획 본문(`section_body`)은 처음 렌더에 이미 담겨 있고 접힌 동안 보이지 않는다(`hidden`). 본문 문장은 화면에 보이지 않는다.
> - 제목을 누르면 그 구획 본문만 같은 자리에서 펼쳐지고 다른 구획의 펼침 상태는 그대로다. 펼친 제목을 다시 누르면 접힌다. 초점은 누른 제목 버튼에 그대로 둔다.
> - 구획 사이는 가는 줄로 나눈다.

상태별 명세 `offline` 원문:

> 페이지를 다 불러온 뒤 네트워크가 끊긴 상태다(REQ-result-expectation-gap-005, AC-result-expectation-gap-005).
>
> - 제목을 누르면 서버 요청 없이 본문이 펼쳐진다. 온라인과 같은 표시이고 오프라인을 알리는 글을 따로 두지 않는다.
> - 시안은 성격 설명이 접힌 채 셋째 구획만 펼친 모양이다(다른 구획은 그대로임을 함께 보인다).

상태별 명세 `expanded` 원문:

> 결과를 만든 브라우저에서 성격 설명을 펼친 모양이다(REQ-result-expectation-gap-004·024).
>
> - 성격 설명 구획 본문은 반응 항목이 된 특징 문장 3~4개를 뺀 나머지 문장이다. 같은 문장을 반응 항목과 성격 설명 본문에 두 번 보이지 않는다.

상태별 명세 `shared` 원문:

> 결과를 만든 브라우저가 아닌 곳에서 성격 설명을 펼친 모양이다(REQ-result-expectation-gap-024, AC-result-expectation-gap-033).
>
> - 위에 반응 항목 묶음이 없고 유형 이름·그림 바로 다음이 이 목록이다.
> - 성격 설명 구획 제목은 결과를 만든 브라우저와 같은 `성격 설명` 이다.
> - 성격 설명 구획 본문은 특징 문장 3~4개를 원래 순서대로 맨 앞에 두고 나머지 문장이 이어지는 성격 설명 전체다. 특징 문장에 맞다·아니다 선택지나 저장된 반응을 붙이지 않는다.

| UXKEY | 설명 |
|---|---|
| uxkey:ux.result_expectation_gap.02.section_list | 접힌 구획 목록. 첫 구획은 성격 설명 |
| uxkey:ux.result_expectation_gap.02.section_toggle | 구획 제목 버튼. `aria-expanded` 로 펼침 여부를 알리고 누르면 그 구획만 펼치거나 접는다 |
| uxkey:ux.result_expectation_gap.02.section_body | 구획 본문. 처음 렌더에 담기고 접힌 동안 보이지 않는다 |
| uxkey:ux.result_expectation_gap.02.section_sentence | 구획 본문의 문장 한 줄 |

### 5.3 UX-result-expectation-gap-03 반응 항목

- 출처: `epics/result-expectation-gap/ux/screens/UX-result-expectation-gap-03.md` (승인 blob `c5615ee7b8d6b53c82f2060219a96485efe2ba62`)
- decided-by: UXDR-0016
- `na:` 상태: empty

상태별 명세 `default` 원문:

> 열었을 때와 처리가 끝난 뒤의 모양이다(REQ-result-expectation-gap-007·008·022·023, AC-result-expectation-gap-008·009·010·030·031).
>
> - 묶음 맨 위에 제목 `이 특징이 나와 맞나요?` 가 있다. 그 아래 항목마다 테두리 칸 하나에 특징 문장, 그 아래 맞다·아니다 버튼 두 개가 가로로 놓인다. 버튼 높이 44px, 최소 너비 88px 이다.
> - 항목 칸은 `role="group"` 이고 이름은 특징 문장에 엮는다. 그래서 스크린 리더가 "어느 문장에 대한 맞다인지" 읽는다.
> - 고르지 않은 항목: 두 버튼 모두 흰 바탕에 테두리만 있는 모양이고 `aria-pressed="false"` 다.
> - 저장된 항목: 저장된 값의 버튼이 채운 바탕(진한 색)에 체크 표시가 붙고 `aria-pressed="true"` 다. 다른 쪽은 고르지 않은 모양 그대로다. 버튼 줄 끝에 `저장됨` 이 보인다. 저장된 버튼은 스크린 리더 안내 `같은 답을 다시 누르면 저장한 답을 지워요` 에 `aria-describedby` 로 엮는다(화면에는 보이지 않는다).
> - 색만으로 가르지 않는다. 저장된 값은 채운 바탕·체크 표시·`저장됨` 글·`aria-pressed` 넷이 함께 알린다.
> - 고르지 않은 항목에서 한쪽을 누르면 저장, 저장된 항목에서 다른 쪽을 누르면 값 바꾸기, 저장된 쪽을 다시 누르면 지우기다. 셋 모두 loading 을 거쳐 응답을 받은 뒤에만 새 모양(새 값 저장됨 또는 고르지 않음)이 된다. 응답 전에 미리 바꾸는 낙관적 표시는 하지 않는다.
> - 처리가 끝나도 초점은 누른 버튼에 그대로 둔다.

상태별 명세 `loading` 원문:

> 누른 항목의 저장·값 바꾸기·지우기 응답을 기다리는 동안이다(REQ-result-expectation-gap-010, AC-result-expectation-gap-012).
>
> - 그 항목의 두 버튼이 비활성(`disabled`)이 되고 항목 칸에 `aria-busy="true"` 가 붙는다. 버튼 줄 끝(`저장됨` 자리)에 작은 진행 표시와 `처리하는 중…` 이 `role="status"` 로 보인다.
> - 누르기 전 저장 모양은 바꾸지 않는다. 저장된 값을 지우거나 바꾸는 중이면 그 버튼은 채운 모양 그대로 흐려지고 `저장됨` 대신 진행 표시가 보인다.
> - 비활성 버튼을 더 눌러도 그 항목의 요청이 더 나가지 않는다. 다른 항목은 영향받지 않는다.

상태별 명세 `error` 원문:

> 저장소 오류 등으로 서버가 실패를 답한 경우다(REQ-result-expectation-gap-011, AC-result-expectation-gap-013·032).
>
> - 그 항목이 누르기 전 저장 모양(저장된 값의 채운 버튼과 `저장됨`, 또는 고르지 않은 모양)으로 돌아오고 두 버튼을 다시 누를 수 있다.
> - 항목 칸 안 버튼 줄 아래에 오류 문구 `처리하지 못했어요. 다시 눌러 주세요.` 가 `role="alert"` 로 나타난다. 저장 실패·값 바꾸기 실패·지우기 실패가 같은 문구다.
> - 다시 누르면 오류 문구가 사라지고 loading 으로 간다.

상태별 명세 `offline` 원문:

> 요청이 서버에 닿지 못한 경우다(REQ-result-expectation-gap-011, AC-result-expectation-gap-014).
>
> - 표시는 error 와 같고 오류 문구만 `인터넷에 연결되어 있지 않아 처리하지 못했어요. 연결을 확인하고 다시 눌러 주세요.` 로 바뀐다. 요청이 네트워크 오류로 끝났을 때 이 문구를 쓰고 서버가 답했으면 error 문구를 쓴다.
> - 연결이 돌아와도 자동으로 다시 보내지 않는다. 다시 눌러야 처리한다.
> - 시안은 맞다가 저장된 첫 항목에서 지우기가 실패한 모양이다(저장된 모양 그대로, 오류 문구).

| UXKEY | 설명 |
|---|---|
| uxkey:ux.result_expectation_gap.03.reaction_list | 반응 항목 묶음. 결과를 만든 브라우저에서만 화면과 응답에 있다 |
| uxkey:ux.result_expectation_gap.03.reaction_heading | 반응 항목 묶음 제목 |
| uxkey:ux.result_expectation_gap.03.reaction_item | 반응 항목 하나. 묶음 안에 3~4개 |
| uxkey:ux.result_expectation_gap.03.reaction_text | 반응 항목 문장. 성격 설명 특징 문장 그대로 |
| uxkey:ux.result_expectation_gap.03.reaction_yes | 맞다 선택지. `aria-pressed` 가 저장된 값을 알린다 |
| uxkey:ux.result_expectation_gap.03.reaction_no | 아니다 선택지. `aria-pressed` 가 저장된 값을 알린다 |
| uxkey:ux.result_expectation_gap.03.reaction_saved | 저장됨 표시. 저장 응답을 받은 뒤 또는 저장된 반응이 있을 때만 있다 |
| uxkey:ux.result_expectation_gap.03.reaction_clear_hint | 저장된 선택지에 엮인 스크린 리더 안내(다시 누르면 지운다) |
| uxkey:ux.result_expectation_gap.03.reaction_progress | 진행 중 표시. 저장·값 바꾸기·지우기 응답을 기다리는 동안만 있다 |
| uxkey:ux.result_expectation_gap.03.reaction_error | 반응 오류 문구. 저장·값 바꾸기·지우기 실패 때 항목 아래에 있다 |

### 5.4 UX-result-expectation-gap-04 개인정보 처리방침 반응 기록 항목

- 출처: `epics/result-expectation-gap/ux/screens/UX-result-expectation-gap-04.md` (승인 blob `a531faa227108fa6c571776815ee5a1ebf28b4b1`)
- decided-by: UXDR-0017
- `na:` 상태: loading, empty, error, offline

상태별 명세 `default` 원문:

> 지원하는 언어 판마다 처리방침 본문에 반응 기록 항목(`reaction_privacy_item`)이 보인다(REQ-result-expectation-gap-021, AC-result-expectation-gap-025).
>
> - 항목은 제목 하나와 세 문단(모으는 항목, 쓰는 목적, 보관 기간)이다. 문단마다 머리말(`모으는 항목:` 등)로 시작해 AC 가 문단을 따로 찾을 수 있게 한다.
> - 글꼴·간격은 기존 조항과 같다. 새 강조나 색 칸을 두지 않는다.
> - 놓는 자리는 기존 처리방침의 수집 항목 조항들 뒤, 보관·파기 조항 앞을 권한다. 조항 번호와 개정 공지·판 번호 규칙은 엔지니어 트랙이 기존 약관 규칙대로 정한다(N절).

| UXKEY | 설명 |
|---|---|
| uxkey:ux.result_expectation_gap.04.reaction_privacy_item | 개인정보 처리방침의 결과 반응 기록 항목 |
| uxkey:ux.result_expectation_gap.04.reaction_privacy_heading | 반응 기록 항목 제목 |
| uxkey:ux.result_expectation_gap.04.reaction_privacy_fields | 모으는 값 |
| uxkey:ux.result_expectation_gap.04.reaction_privacy_purpose | 쓰는 목적 |
| uxkey:ux.result_expectation_gap.04.reaction_privacy_retention | 보관 기간 |

### 5.5 UXDR-0015: 결과 페이지는 운세 요약 칸을 맨 앞에 두고 나머지 구획을 한 가지 접힘 모양으로 묶는다

- 출처: `decisions/uxdr/0015-fortune-first-and-folded-sections.md` (승인 blob `2ed29219b6ddfc2112c8a6f135afb113fe24e701`)

Decision 절 원문:

> **결정**: 결과 본문 맨 앞에 제목 `올해의 운세` 를 단 올린 면 바탕 칸에 올해 운세 글 앞쪽 1~3문장을 본문보다 한 단계 큰 글씨로 두고(출생 시각이 없으면 같은 칸 안 목록 밖에 정확도 안내 한 줄), 유료 안내 자리를 그 바로 다음 칸으로 옮기며, 유형 이름·그림 아래의 나머지 구획(교차 비교 포함)은 전부 같은 모양의 제목 버튼 한 줄(높이 48px 이상, 오른쪽 화살표, `aria-expanded`)로 접는다.
>
> 부연:
>
> - 강조 칸은 운세 요약(연한 바탕)과 유료 안내 자리(테두리 칸) 둘뿐이다. 유형 이름·그림은 칸 없이 그림 72px 와 이름 한 줄로 둔다.
> - 덩어리 사이 24px, 덩어리 안 줄 사이 8px 로 덩어리가 나뉘어 보이게 한다.
> - 성격 설명 구획 제목은 결과를 만든 브라우저와 다른 브라우저에서 같은 `성격 설명` 이다. 본문만 다르다(나머지 문장 / 특징 문장 포함 전체).
> - 접힌 본문은 처음 렌더에 담고 `hidden` 으로 숨긴다. 펼침은 서버를 부르지 않는다(REQ-result-expectation-gap-005).
> - 펼침·접힘을 따로 읽어 주는 화면 문구는 두지 않고 `aria-expanded` 로 알린다. 화면 분석 N절이 새 문구로 들었던 "구획 펼침·접힘 상태의 스크린 리더 글" 을 이것으로 갈음한다.
> - 기존 머리 요소는 머리줄 한 줄로 줄이고 본문 문단을 두지 않는다. 페이지 끝 기존 요소는 접힌 목록 뒤에 조작만 남긴다. 그래서 AC-result-expectation-gap-026 이 세는 덩어리가 결과를 만든 브라우저 넷, 다른 브라우저 셋에서 늘지 않는다.
> - 요약 줄이 1~2개면 칸 높이가 줄고 빈 줄 자리나 채움 문장을 두지 않는다(Q-result-expectation-gap-30 답).
> - 출생 시각 없음 안내는 요약 목록(`ul`) 밖 `p` 로 가는 구분선 아래 보조 전경색 본문 크기 한 줄이다. 글머리가 없어 화면에서도 스크린 리더에서도 요약 줄과 갈린다. 접힘 밖이고 운세 요약 덩어리 안이라 덩어리 수가 그대로다(Q-result-expectation-gap-32 답).
> - 결과 문장이 0개인 구획은 제목째 목록에서 뺀다(Q-result-expectation-gap-31 답).
> - 불러오는 중 표시는 `결과를 불러오고 있어요` 와 운세 요약·유료 안내·구획 줄을 본뜬 자리표시이고 유형 이름·그림과 반응 항목 자리표시를 두지 않는다. 운세 요약 자리표시는 응답 전에 줄 수를 모르므로 줄을 그리지 않은 칸 하나다.
> - 유료 안내 자리 안은 시안에서 자리표시 칸으로 그렸다. 문구·Key·상태는 UX-open-to-unlock-01 의 것을 그대로 쓴다.
> - 새 화면 문구의 영어 판은 UXDR-0013 규칙대로 화면 명세 3절에 적었다.
> - 흐름 그래프는 네 화면을 모두 진입 화면으로 둔다. UX-result-expectation-gap-02·03 은 결과 페이지를 열면 함께 그려지는 영역이라 UX-01 에서 가는 간선(그 Key)이 따로 없다.
> - 시안 원본은 Claude Design 캔버스(`screens/source.json` 의 `tool_ref.url`)다. 다음 반복은 이 캔버스를 고친다.

### 5.6 UXDR-0016: 반응 항목은 눌림 버튼 두 개로 고르고 저장 응답 뒤에만 채운 모양과 저장됨을 보인다

- 출처: `decisions/uxdr/0016-reaction-item-states.md` (승인 blob `393a4dddd5aaa81c82f6d1c0e4f6f62e8b5e20d2`)

Decision 절 원문:

> **결정**: 항목마다 `aria-pressed` 를 가진 맞다·아니다 버튼 두 개를 두고, 저장 응답을 받은 뒤에만 고른 버튼을 채운 바탕과 체크 표시로 바꾸고 `저장됨` 을 붙이며, 기다리는 동안은 두 버튼을 비활성으로 두고 `처리하는 중…` 을, 실패하면 누르기 전 모양에 error 와 offline 을 나눈 한 줄 오류 문구를 보인다.
>
> 부연:
>
> - 선택지 이름은 PRD 값 이름 그대로 `맞다`·`아니다`(en `That's me`·`Not me`)다.
> - 묶음 제목은 `이 특징이 나와 맞나요?` 하나만 둔다. 설명 문단을 더하지 않는다(접힘 밖 덩어리 안 글을 늘리지 않는다).
> - 저장된 버튼에만 `같은 답을 다시 누르면 저장한 답을 지워요` 를 `aria-describedby` 로 엮는다. 화면에는 보이지 않는다.
> - 진행 중 문구는 저장·값 바꾸기·지우기에 같은 `처리하는 중…` 하나다.
> - 오류 문구는 error `처리하지 못했어요. 다시 눌러 주세요.`, offline `인터넷에 연결되어 있지 않아 처리하지 못했어요. 연결을 확인하고 다시 눌러 주세요.` 둘이고 저장·값 바꾸기·지우기 실패에 같다. 저장 여부를 단정하지 않는다.
> - 연결이 돌아와도 자동으로 다시 보내지 않는다.
> - 초점은 처리 뒤에도 누른 버튼에 둔다. 항목 칸은 `role="group"` 이고 이름을 특징 문장에 엮는다.

### 5.7 UXDR-0017: 처리방침의 결과 반응 기록 항목은 제목 하나와 머리말 붙은 세 문단으로 쓴다

- 출처: `decisions/uxdr/0017-reaction-privacy-item-copy.md` (승인 blob `582e565282c297043dc39b59d378b245ac49bd85`)

Decision 절 원문:

> **결정**: 처리방침에 제목 `결과 반응 기록` 과 `모으는 항목:`·`쓰는 목적:`·`보관 기간:` 머리말로 시작하는 세 문단을 기존 조항과 같은 모양으로 더하고, 보관 기간에는 결과를 지울 때와 고른 답을 다시 눌러 지울 때 두 길을 모두 적는다.
>
> 부연:
>
> - 문구는 화면 명세 UX-result-expectation-gap-04 3절이 정본이다. 한국어는 처리방침의 합니다체, 영어는 UXDR-0013 의 정중한 평서다.
> - 모으는 값의 이름은 화면의 선택지 이름(`맞다`·`아니다`)과 같게 써서 이용자가 화면과 처리방침을 이어 읽게 한다.
> - 쓰는 목적은 결과 문장과 계산을 고치는 데로 한정한다. 이보다 넓은 목적을 적지 않는다.
> - 놓는 자리는 수집 항목 조항들 뒤, 보관·파기 조항 앞을 권한다. 조항 번호와 개정 공지·판 번호는 엔지니어 트랙이 기존 약관 규칙대로 정한다.

### 5.8 UXDR-0020: 해외 판매가 꺼진 언어 판에서도 상세 리포트를 산 결과에는 유료 안내 자리(열기 전·연 뒤 표시)를 운세 요약 바로 다음에 보이고, 사지 않은 결과에만 자리를 뺀다

- 출처: `decisions/uxdr/0020-paid-slot-for-buyers-when-sales-off.md` (승인 blob `c7886b4cfd95f4285771c910f91d17444c2a0361`)

Decision 절 원문:

> **결정**: 유료 안내 자리(`ux.result_expectation_gap.01.paid_slot`)는 결과에 결제 확인된 luck-deep 구매가 있으면 언어 판과 해외 판매 켜짐 여부에 상관없이 운세 요약 바로 다음에 그 구매 상태의 기존 표시(열람 시각 없음: 목차·열기 전 안내 문구·누구나 열기 고지·열어보기 버튼 / 열람 시각 있음: 리포트 본문)로 보이고, 결제 확인된 구매가 없는 결과는 판매가 꺼진 언어 판에서만 UXDR-0018 대로 자리 전체를 응답에서 뺀다.
>
> 부연:
>
> - 판매가 꺼진 언어 판에서 산 결과의 자리 안에는 결제 화면 진입·가격 줄·상품 구매 안내가 없다. 산 결과는 판매가 켜진 판에서도 이 요소가 없으므로(UX-result-expectation-gap-01 purchased·opened) 판매 켜짐 여부로 자리 안 표시가 달라지지 않는다. 열어보기 동작과 그 진행 중·실패 표시도 UX-open-to-unlock-01 그대로다.
> - 결제 확인 전·환불된 구매는 "산 결과" 로 보지 않는다. 판매가 꺼진 판에서는 사지 않은 결과와 같이 자리를 뺀다. 판매가 켜진 판의 그 표시는 지금 동작 그대로다.
> - 자리를 뺀 결과(판매가 꺼진 판, 사지 않음)는 운세 요약 바로 다음이 유형 이름·그림이다. 빈자리나 "살 수 없어요" 같은 안내를 두지 않는다(UXDR-0018 대안 A 를 따른다). 접힘 밖 덩어리는 결과를 만든 브라우저 셋, 다른 브라우저 둘이라 NFR-result-expectation-gap-04 의 5개 이하가 그대로 선다.
> - 결과를 만든 브라우저와 다른 브라우저가 같다. 산 리포트 자리는 지금도 결과 링크를 연 누구에게나 같고(UX-open-to-unlock-01 누구나 열기 고지) 이 결정이 그 범위를 바꾸지 않는다.
> - 새 화면 문구와 새 Key 가 없다. 자리 안 요소는 open-to-unlock Key(`ux.open_to_unlock.01.*`)를 그대로 쓴다(UXDR-0012 부연 Key).
> - 시안: 새 아트보드를 두지 않았다. 산 결과의 자리는 판매 상태와 상관없이 기존 `UX-result-expectation-gap-01.purchased`·`.opened` 아트보드와 같은 배치다. 문구가 영어인 것만 다르고 그 문구는 기존 open-to-unlock 영어 문구다.
