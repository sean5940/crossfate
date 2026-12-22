<!-- template: design-doc/v1.0 -->
---
doc-type: design-doc
template-version: design-doc/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: active
project: crossfate
stack: null
epic-key: reading-accuracy-fix
input-docs:
  - epics/reading-accuracy-fix/approvals/DESIGN-reading-accuracy-fix@e899b58ae547636b1cd951efbbf46301322498c7.md
  - epics/reading-accuracy-fix/approvals/PRD-reading-accuracy-fix@c1a3da26a5c6c5aab5d761aa8705f908e0887fde.md
related: []
supersedes: null
superseded-by: null
---

# reading-accuracy-fix 승인된 상류 입력

S4a 를 기동한 tick 이 승인된 S2·S3 의 승인 기록과 대상 파일에서 만든 스냅샷이다. 사람과 모델 세션은 이 파일을 고치지 않고 S4a 승인이 커밋한다. 정본은 Product 의 승인 기록이고 이 파일은 그 목록을 Source 에 옮긴 것이다.

## 1. 승인

| 단계 | 승인 ID | 승인 blob | 승인 기록 |
|---|---|---|---|
| S2 | PRD-reading-accuracy-fix | c1a3da26a5c6c5aab5d761aa8705f908e0887fde | epics/reading-accuracy-fix/approvals/PRD-reading-accuracy-fix@c1a3da26a5c6c5aab5d761aa8705f908e0887fde.md |
| S3 | DESIGN-reading-accuracy-fix | e899b58ae547636b1cd951efbbf46301322498c7 | epics/reading-accuracy-fix/approvals/DESIGN-reading-accuracy-fix@e899b58ae547636b1cd951efbbf46301322498c7.md |

## 2. S2 대상 파일

| Product 경로 | blob |
|---|---|
| epics/reading-accuracy-fix/prd.md | c1a3da26a5c6c5aab5d761aa8705f908e0887fde |

## 3. S3 대상 파일

| Product 경로 | blob |
|---|---|
| DESIGN.md | 63ea1c4b0e43a6ec99beddf6901bc391e10c4b01 |
| decisions/adr/0073-timing-sign-and-calc-fixes.md | 08620107623ea5c062ffb1bf5c7f9aeeb211fd6f |
| epics/reading-accuracy-fix/analytics-spec.md | e0338d391a3298fbcd24ff1f8b822d8fcc4df22e |
| epics/reading-accuracy-fix/criteria.json | cdc0633c4aa0281b1efd98fe000cd5e01cd143ba |
| epics/reading-accuracy-fix/release.json | 1af859c8414141fa5eecfdb37fbc50bb8f2c536c |
| epics/reading-accuracy-fix/test-plan.md | e7fd55b334c04dc8c49ace91f33c3420a875b949 |

## 4. UX 요지

승인된 S3 묶음의 화면 명세·UX Key 레지스트리·UXDR·프로젝트 DESIGN.md 에서 원문을 옮긴 사본이다. S4b 워커는 Product 를 읽지 못하므로 UI 배치와 요소를 이 절과 대조하고 화면 batch 는 DESIGN.md 사본을 프로젝트 DESIGN.md 로 쓴다. 정본은 출처 파일이고 인용 줄(`> `)은 원문 그대로다. 발췌 하나는 30줄에서 자른다.

S3 승인 묶음에 이 에픽의 화면 명세가 없다.

### 4.1 프로젝트 DESIGN.md

- 출처: `DESIGN.md` (승인 blob `63ea1c4b0e43a6ec99beddf6901bc391e10c4b01`)

원문:

> # crossfate DESIGN.md v4
>
> ## Overview
>
> Material Design 3 의 틀(역할 색·톤 면·높이 0~5·폭 세 단계 내비게이션)을 쓰되 씨앗 색을 교차운세의 연지 장미색(#b4475f)으로 두어 「한지 위에 찍은 연지색 낙관」 같은 인상을 낸다. 기본 Google 앱처럼 보이지 않게 하는 장치는 셋이다. 제목은 고운바탕 세리프, 나무 색 판(plaque)과 밤 띠(night band)가 화면마다 한 번 나오고, 오미쿠지 장면은 시제품 색 그대로 둔다.
>
> - 대상은 휴대폰 웹(폭 390)과 데스크톱 웹(폭 1280)이다. 네이티브 앱이 아니다.
> - 오미쿠지 상자·흔들기·뽑기 장면(references/omikuji3d-proto-v2)은 고정 입력이다. 장면 안 색(scene-*)은 이 체계가 바꾸지 않는다.
>
> ## 색 역할
>
> 씨앗 #b4475f 에서 M3 톤 팔레트를 만들고 톤 40 근처를 주 색으로 잡았다. 대비는 WCAG 2 상대 휘도로 손으로 계산한 값이다(본문 4.5:1, 큰 글자·경계·포커스 3:1 이상).
>
> | 이름 | hex | 역할 | 짝 | 대비 |
> |---|---|---|---|---|
> | background | #fff8f8 | 바탕 | on-surface #22191b | 16.4:1 |
> | surface-container-lowest | #ffffff | 올린 면(카드 안, 입력칸) | on-surface #22191b | 17.2:1 |
> | surface-container-highest | #e9dfe0 | 채운 카드·게이지 트랙 | on-surface-variant #524346 | 7.2:1 |
> | on-surface-variant | #524346 | 보조 전경 | background #fff8f8 | 8.9:1 |
> | primary | #9a3a52 | 주 행동(채운 버튼, 게이지 채움, 선택 표시) | on-primary #ffffff / background | 6.8:1 / 6.5:1 |
> | outline | #857377 | 경계(입력칸·외곽 버튼·칩) | background / surface-container-highest | 4.3:1 / 3.4:1 |
> | outline-variant | #d7c1c5 | 장식 구분선(정보 경계 아님) | — | 대비 요구 없음 |
> | primary-container | #ffd9de | 강조 면(뽑기 입구 카드) | on-primary-container #3f0016 | 13.3:1 |
> | secondary | #7a4b32 | 나무 판, 보조 강조 | on-secondary #ffffff / background | 7.3:1 / 7.0:1 |
> | secondary-container | #f6dccd | 내비 선택 표시, 톤 버튼 | on-secondary-container #2e150a | 13 이상 |
> | tertiary | #366aa8 | 체계 대조 「같음」 표시 | background | 5.3:1 |
> | error | #ba1a1a | 오류 글자·테두리 | background | 6.2:1 |
> | inverse-surface | #33202b | 밤 띠 바탕 | inverse-on-surface #fbf7f2 / inverse-muted #d9c6cf | 14 이상 / 9 이상 |
> | shadow | #33202b | 그림자 색(rgba 로 옅게) | — | — |
>
> 나무 판의 모서리 선은 secondary-edge #5b3522, 밝은 결은 secondary-light #a06a48 이다. 오류 면은 error-container #ffdad6 위 on-error-container #410002(12 이상)다. 모달 뒤 가림막은 scrim #000000 을 32% 로 쓴다.
>
> ### 다크 쌍
>
> 다크는 라이트를 뒤집지 않고 따로 잡았다. 시스템 설정을 따른다.
>
> | 이름 | hex | 짝 | 대비 |
> |---|---|---|---|
> | dark-background | #1a1113 | dark-on-surface #f0dee0 | 14.3:1 |
> | dark-surface-container | #271d1f | dark-on-surface #f0dee0 | 12 이상 |
> | dark-surface-container-high | #322729 | dark-on-surface-variant #d7c1c5 | 8.5:1 |
> | dark-outline | #9f8c90 | dark-background | 5.8:1 |
> | dark-outline-variant | #524346 | 장식 구분선 | — |
> | dark-primary | #ffb1c0 | dark-on-primary #5e1128 / dark-background | 8.0:1 / 10.9:1 |
> | dark-primary-container | #7c2a3f | dark-on-surface #f0dee0 | 7 이상 |
> | dark-error | #ffb4ab | dark-background | 10 이상 |
>
> ### 고정 장면 색
>
> scene-ink #2e2530, scene-paper #fbf7f2, scene-soft #f5eee8, scene-line #ece2da, scene-border #958690, scene-muted #6e6169, scene-lilac #ebe4f7, scene-peach #fce6dc. 오미쿠지 장면과 종이 결과지(slip) 안에서만 쓴다. 장면 코드를 고치지 않으므로 값도 바꾸지 않는다.
>
> ## 서체
>
> | 역할 | 가족 | M3 단계 | 라이선스 |
> |---|---|---|---|
> | 제목(display·headline) | Gowun Batang 700 | display-medium 40/50, headline-medium 28/36 | OFL, Google Fonts |
> | 본문·라벨(title·body·label) | Noto Sans KR 400·500·700 | title-large 22/30 ~ label-medium 13/18 | OFL, Google Fonts |
> | 시조 한 곳 | Nanum Brush Script 400 | sijo 24/34 | OFL, Google Fonts |
>
> - M3 의 Roboto 를 쓰지 않는다. 한글 본문은 Noto Sans KR, 제목은 세리프로 크기 대비를 둔다(제목 28 대 본문 16).
> - 숫자 열은 `tabular-nums`. 자간은 0. 아이콘은 Material Symbols Rounded(Apache 2.0) 한 세트, 굵기 400, 크기 24.
> - 머리줄과 제목의 글꼴 규칙(모든 화면 같음): 위 앱 막대의 서비스 이름 「교차운세」 는 brand(고운바탕 700 20/28), 화면 제목은 headline-medium(고운바탕 700 28/36), 묶음 제목은 headline-small(고운바탕 700 22/30)이다. 본문·버튼·라벨은 Noto Sans KR 이다. 화면마다 머리줄 굵기나 가족을 바꾸지 않는다.
> - 내비게이션 아이콘 한 벌: 처음으로 `home`, 내 운세 `person`, 오늘의 뽑기 `auto_awesome`, 해설 글 `menu_book`, 유형 `category`. 선택된 곳만 채운(FILL 1) 꼴이고 나머지는 선 꼴이다. 세 폭(막대·레일·서랍)과 모든 화면이 같은 다섯 아이콘을 쓴다.
>
> ### 언어별 서체
>
> 지원 언어는 여섯(ko·en·ja·zh-hant·th·vi)이고 지금 열린 언어는 ko·en 이다. 고운바탕과 나눔붓글씨에는 일본어 가나가 없다. 그래서 언어마다 서체를 `:lang()` 로 따로 건다. 브라우저 대체 서체에 맡기지 않는다.
>
> | 언어 | 제목 | 본문·라벨 | 시가 칸 | 라이선스 |
> |---|---|---|---|---|
> | ko | Gowun Batang 700 | Noto Sans KR | sijo(Nanum Brush Script 24/34) | OFL, Google Fonts |
> | en | Gowun Batang 700(라틴 글자) | Noto Sans KR(라틴 글자) | sijo-en(Gowun Batang 400 20/32) | OFL, Google Fonts |
> | ja | headline-medium-ja(Noto Serif JP 700 28/40) | body-medium-ja(Noto Sans JP 16/28) | sijo-ja(Noto Serif JP 400 20/36) | OFL, Google Fonts |
>
> - 일본어는 제목 세리프 + 본문 산세리프 짝을 한국어와 같은 결로 맞춘다. 크기 단계는 위 표 9단계를 그대로 쓰고 행간만 일본어에서 한 단계 넓힌다.
> - 일본어 서체는 `/ja` 화면에서만 불러온다. ko·en 화면은 일본어 서체 파일을 받지 않는다.
> - 시가 칸은 붓글씨를 한국어에만 쓴다. 영어·일본어의 세 줄 시는 붓 흉내 없이 세리프로 둔다. 그 언어의 붓글씨 서체로 바꾸면 일본 와카처럼 읽힌다.
> - 일본어 등급 말(大吉 등)과 한국 기능의 한자 이름(土亭秘訣)은 일본어 화면에서 Noto Serif JP 로 쓴다. 한국어 화면의 띠 패 한자(未 등)는 지금처럼 고운바탕이다.
> - zh-hant·th·vi 서체는 그 언어를 여는 증분에서 정한다. 지금은 정하지 않는다.
>
> ## 말투
>
> - 주 사용자: 20~30대 휴대폰 방문자. 가볍게 재미로 본다.
> - 말투: 해요체, 문장은 짧게. 버튼은 「동사 + 명사」 로 무엇이 일어나는지 말한다.
> - 예시: 주 버튼 「흔들기 시작」, 빈 화면 「오늘 남은 뽑기 0번」, 오류 「뽑기를 받지 못했어요. 남은 횟수는 그대로예요.」
> - 쓰지 않을 말: 「확인」 단독 버튼, 「Submit」, 겁주는 운명 단정(「반드시」·「피할 수 없는」), 결제·가격 문구(첫 화면).
> - 근거: 교차운세가 지금까지 쓴 해요체와 R-01 의 짧은 행동 문구 결(문구는 옮기지 않았다).
>
> ### 영어·일본어 말투
>
> 한국어 문장을 옮기지 않고 그 언어로 새로 쓴다. 이름과 등급 말은 그 나라 풍습 말을 쓰고, 한국 고유 기능은 한국 이름에 짧은 풀이를 붙인다(local-expressions spec REQ-004·005).
>
> - 영어: 가볍고 친근한 평서문, 문장은 짧게. 버튼·제목은 문장 첫 글자만 대문자로 쓴다(sentence case). 버튼은 동사로 시작한다.
>   - 예시: 주 버튼 「Shake the box」, 빈 화면 「No draws left today」, 오류 「We couldn't get your draw. Your remaining draws haven't changed.」
>   - 한국 기능 이름: 「Tojeong Bigyeol」 처럼 한국 이름을 앞에 두고 첫 등장에 「a Korean New Year reading」 같은 한 구절 풀이를 붙인다.
> - 일본어: です・ます調. 버튼은 「〜する」 꼴의 짧은 동사구로 쓰고 「〜してください」 를 버튼에 쓰지 않는다.
>   - 예시: 주 버튼 「おみくじを引く」, 빈 화면 「今日のおみくじは引き終わりました」, 오류 「おみくじを受け取れませんでした。残りの回数はそのままです。」
>   - 한국 기능 이름: 「土亭秘訣(トジョンピギョル)」 처럼 한자 이름에 읽기를 붙이고 「韓国の」 로 한국 것임을 밝힌다.
> - 쓰지 않을 말(두 언어 공통): 「Submit」·「Click here」·「確認」 단독 버튼, 한국어 어순을 그대로 옮긴 꼴(「Fortunes read so far」 같은 라벨), 한국어 로마자만 있고 풀이가 없는 이름, 厄年·六曜 같은 남의 풍습 이름을 한국 기능 이름으로 쓰기, 느낌표 연달아 쓰기, 겁주는 단정(「must」·「unavoidable」·「必ず」).
>
> ## 단계 토큰
>
> - 글자: 위 서체 표 9단계만 쓴다.
> - 여백: 4·8·12·16·24·32·40·56. 화면 가장자리 여백 compact 16, medium 24, expanded 24.
> - 모양(M3 shape): extra-small 4(입력칸·종이), small 8(칩·나무 판), medium 12, large 16(카드), extra-large 28(장면 틀·밤 띠·시트), full(버튼·내비 표시).
> - 높이(elevation): level0~5. 그림자는 shadow #33202b 를 rgba 로 옅게 두 겹(직사광 + 주변광), 빛은 위 왼쪽에서 온다. 톤 면(surface-container-*)이 높이를 먼저 말하고 그림자는 level1 이상에서만 보탠다.
> - 아이콘 24, 내비 아이콘 24, 컨트롤 높이 버튼 48·주 버튼 56·입력칸 56, 터치 대상 48 이상.
> - 줄바꿈: ko 는 `word-break: keep-all`, ja 는 `word-break: normal` 과 `line-break: strict`(행두 금칙), en 은 `overflow-wrap: break-word` 에 하이픈 자동 넣기를 쓰지 않는다. 한 화면의 `lang` 속성이 이 규칙을 고른다.
> - 줄 길이: 본문 한 줄 ko 40자 안팎, en 45~75자, ja 40자 이하. 본문 최대 폭은 언어와 상관없이 같은 토큰(960 안 본문 열)을 쓰고 글자 수는 서체 크기로 맞춘다.
> - 문구 길이: 버튼·내비 라벨·칩의 폭은 영어 문구로 먼저 잰다. 넘치면 문구를 줄이고 글자 크기를 줄이지 않는다. 내비 막대 라벨은 한 줄이다.
>
> ## 높이와 겹침
>
> 운영자가 「입체적으로」 를 요청했다(2026-12-21). M3 높이로 옮긴다.
>
> - 바탕 background(level0) → 카드 surface-container-low + level1 → 주 행동 카드·장면 틀 level2 → 떠 있는 버튼·시트 level3.
> - 한 화면에 겹침 하나: 첫 화면은 밤 띠 아래쪽 32px 에 진입 카드 묶음이 겹쳐 올라온다. 뽑기 화면은 장면 틀이 나무 판에 겹친다. 결과 화면은 종이 결과지가 나무 판 위에 놓인다.
> - 질감은 나무 판 하나(secondary·secondary-light 결 두 줄)만 둔다.
>
> ## Layout
>
> M3 창 크기 단계로 나눈다.
>
> | 단계 | 폭 | 내비게이션 | 본문 |
> |---|---|---|---|
> | compact | 600 미만 | 아래 내비게이션 막대(80, 다섯 곳) | 한 단, 여백 16 |
> | medium | 600~839 | 왼쪽 내비게이션 레일(80) | 한 단, 최대 폭 640 |
> | expanded | 840 이상 | 왼쪽 내비게이션 서랍(280, 펼침) | 1099 까지 한 단, 1100 이상 두 단. 본문 최대 폭 960, 서랍 오른쪽 24 에서 시작 |
>
> - 내비게이션 다섯 곳: 처음으로(/), 내 운세(/birth), 오늘의 뽑기(/omikuji), 해설 글(/guides), 유형(/type). 모두 이미 있는 링크다.
> - 폭 1280: 서랍 280 + 본문 960(가운데가 아니라 서랍 오른쪽 기준선에 왼쪽 맞춤), 남는 오른쪽 면은 바탕.
> - 위 앱 막대(64)의 왼쪽 기준선과 본문 왼쪽 기준선을 맞춘다.
> - 첫 화면 진입 카드 셋은 compact 390x844 에서 아래 내비 막대 위(844-80) 안에 들어온다.
>
> ## Components
>
> - 채운 버튼(button-filled): 한 화면에 하나. 주 행동만.
> - 톤 버튼·외곽 버튼: 보조 행동.
> - 카드: elevated(진입 카드), filled(정보 묶음), outlined(목록). 카드 안에 카드를 넣지 않는다.
> - 나무 판(plaque): 화면 머리 제목을 받치는 판. 화면마다 하나.
> - 밤 띠(night band): 첫 화면 머리와 뽑기 안내에만.
> - 장면 틀(scene-frame): 오미쿠지 캔버스를 둘러싼 틀. compact 342×300(캔버스 260×270), expanded 520×420(캔버스 360×374).
> - 게이지: 트랙 surface-container-highest, 채움 primary, 높이 12. 글자 진행률을 함께 보인다.
> - 종이 결과지(slip): scene-paper 위 scene-ink 글자, 모서리 16, level3 으로 나무 판 위에 떠 놓인다. 등급 이름·그림·시조·여덟 항목.
> - 내비게이션 막대·레일·서랍: 선택 표시는 secondary-container 알약, 아이콘 + 라벨을 늘 함께.
> - 띠 패(ddi-seal): 신년 화면의 띠 표시. 키트 그림(kit-figure) 띠 동물 하나를 surface-container-low 둥근 면(모서리 16) 위에 두고 아래에 띠 이름 label-large, 그 아래에 기준(입춘·설) label-medium 을 둔다. 그림 오른쪽 위 모서리에 낙관 도장(nakgwan-stamp)으로 지지 한자(子 등) 한 자를 찍는다. 지름 원과 한자만 있는 동그라미는 쓰지 않는다.
> - 키트 그림(kit-figure): Product `references/korean-3d-kit/render/` 의 미리 렌더한 webp 정지 그림(받침 포함, 투명 바탕). 자리 크기를 width·height 로 미리 잡고 그 언어로 된 alt 를 단다. 그림이 오기 전 자리는 surface-container 면이고 글과 버튼은 그림을 기다리지 않는다. 신년 머리 판의 양(zodiac-sheep), 띠 패와 띠별 공개 쪽의 그 띠 동물(zodiac-<띠>), 토정비결 풀이 자리의 옛 책(book-tojeong) 셋만 쓴다. 책력(book-chaekryeok) 본문은 읽히는 크기로 쓰지 않고 소나무(element-wood)는 72 넘게 키우지 않는다. 실시간 3D(.glb)를 불러오지 않는다. 그림 받침이 아래에 있어 그림 아래쪽에 글을 겹치지 않는다.
> - 낙관 도장(nakgwan-stamp): 정사각 28(모서리 4), primary 바탕에 on-primary 한자 한 자. 서화 끝에 붉은 인주로 찍는 도장(RO-04)을 옮긴 것이다. 화면 제목 옆 하나와 띠 패마다 하나만 찍고 장식으로 늘어놓지 않는다.
> - 매듭(maedeup): 동심결(RO-05)을 primary 1.5px 선으로 그린 24×40 장식. 신년 머리 판 아래 가운데에서 한지 결과지를 매단 듯 한 번만 둔다. 술은 선 세 줄로 줄인다.
> - 한지 결(hanji-grain): 한지 결과지 바탕에 outline-variant 색 짧은 섬유 선을 여러 방향으로 35% 투명도로 깐 SVG 무늬(RO-06). 글자 대비는 섬유 없는 바탕 기준으로 재며 섬유는 글자 뒤 대비를 4.5:1 아래로 떨어뜨리지 않는다(섬유 색 대비가 바탕과 1.4:1 이하).
> - 언어 메뉴(language-menu): 위 앱 막대 오른쪽 끝에 `language` 아이콘 24 와 지금 언어 이름을 그 언어 글자로(한국어·English·日本語) label-large 로 둔다. compact 에서는 아이콘 + 이름 그대로 두고 이름을 줄이지 않는다. 누르면 surface-container 메뉴(모서리 4, 항목 높이 48)가 열리고 열린 언어만 그 언어 글자로 늘어놓는다. 지금 언어는 secondary-container 면과 `check` 아이콘으로 보인다. 각 항목에 `lang` 속성을 단다. 항목은 그 언어 경로로 가는 링크다(고른 언어 쿠키는 경로가 쓴다).
> - 한지 결과지(hanji-sheet): 신년 결과 총평 묶음. surface-container-lowest 위 on-surface 글자, 모서리 16, level1, 위 4px secondary 선. 카드 안에 다시 카드를 넣지 않고 열두 달은 그 아래 outlined 목록으로 둔다.
>
> ## 기본값 반증
>
> | 항목 | 기본값인가 | 바꾼 것 |
> |---|---|---|
> | M3 씨앗 색 | 기본 보라 #6750a4 면 기본 Google 앱이다 | 교차운세의 연지 장미 #b4475f 를 씨앗으로 두었다 |
> | 주 색 | 형제 프로젝트(#6a2a8a·#0a6b57·#0b6e4f·#f0be00·#2347a8)와 견줬다 | 장미 #9a3a52 는 보라·청록·노랑·파랑과 색상이 달라 OKLab 0.06 이상 떨어진다 |
> | 바탕 | 흰색·회녹·크림은 형제와 기본값에 겹친다 | 장미 톤이 아주 옅게 든 #fff8f8 |
> | 서체 | M3 기본 Roboto 하나면 기본값이다 | 고운바탕 제목 + Noto Sans KR 본문 + 나눔붓글씨 시조 |
> | 카드 키트 | 같은 둥근 카드 반복은 AI 티다 | 카드 종류를 셋으로 나누고 화면마다 나무 판·밤 띠·종이 중 하나를 둔다 |
> | 그림자 | rgba(0,0,0,.1) 한 겹은 기본값이다 | shadow #33202b 두 겹, 빛은 위 왼쪽 |
> | 내비게이션 | 데스크톱에서 모바일 한 단을 가운데 두는 것이 기본값이었다 | 폭 단계마다 막대·레일·서랍을 바꾸고 1280 은 두 단 |
> | 오류 색 | M3 기본 #ba1a1a 그대로다 | 오류는 관례가 기능이라 그대로 둔다(작업 화면의 익숙함) |
> | 신년 화면 | 신년 운세 앱의 주황·금색 그라데이션 히어로와 어두운 남색·금 선화(레퍼런스 R-01·R-02)는 이 분야 기본값이다 | 새 색 없이 연지 primary-container 띠 패와 한지 결과지로 두고 금색·그라데이션을 쓰지 않는다 |
> | 다국어 서체 | 한 서체를 걸고 없는 글자를 브라우저 대체 서체에 맡기는 것이 기본값이다(일본어 가나가 시스템 고딕으로 섞여 제목 결이 깨진다) | `:lang()` 마다 서체를 정하고 일본어도 세리프 제목 + 산세리프 본문 짝을 지켰다 |
> | 다국어 시가 칸 | 일본어는 와카 붓글씨, 영어는 필기체로 바꾸는 것이 「현지화」 기본값이다 | 시조는 한국 형식이라 붓글씨는 한국어에만 두고 두 언어는 세리프로 담담하게 둔다 |
> | 언어 메뉴 | 국기 아이콘 줄, 또는 「Language」 영어 단어 하나만 두는 것이 기본값이다. local-expressions 레퍼런스 R-01·R-02 의 어두운 보라 막대 + 지구 아이콘도 이 분야 흔한 꼴이다 | 국기를 쓰지 않고 언어 이름을 그 언어 글자로 쓴다. 막대는 바탕 background 그대로 두고 보라·그라데이션을 들이지 않는다 |
> | 영어 버튼 | Title Case 와 끝의 「»」·「→」 가 붙은 그라데이션 버튼(R-02)은 기본값이다 | sentence case, 화살표 없음, 채운 버튼은 primary 단색 하나 |
> | 주 색·면(local-expressions) | 형제 표(settings/sibling-colors.md 의 다섯 프로젝트 주 색과 바탕)와 다시 견줬다 | 이번에 색을 더하거나 바꾸지 않았다. 장미 주 색과 장미 톤 바탕은 표의 보라·청록·노랑·파랑과 회·흰 바탕 어느 쪽과도 겹치지 않는다 |
> | 신년 입체 그림(newyear-screens 2차) | 둥근 점토 3D 동물 아이콘을 카드마다 하나씩 띄우는 것은 요즘 앱의 기본값이다 | 그림은 키트 셋(양·띠 동물·토정비결 책)만, 자리마다 하나, 머리 판과 띠 패에만 둔다. 받침째 보여 「책상 위 소품」 으로 읽히게 하고 카드 장식으로 늘어놓지 않는다 |
> | 전통 표시(newyear-screens 2차) | 금박 테두리·구름 무늬·붉은 그라데이션 배경은 신년 앱 기본값이다 | 낙관 도장 하나, 동심결 매듭 하나, 한지 섬유 결 하나만 쓴다. 셋 다 기존 primary·outline-variant 색이라 새 색이 없다 |
> | 주 색·면(newyear-screens 2차) | 형제 표(#6a2a8a·#0a6b57·#0b6e4f·#f0be00·#2347a8, 바탕 #eae4f2·#ffffff·#f3f6f4·#e3e6e8·#f4f6fa)와 다시 견줬다 | 색을 더하거나 바꾸지 않았다. 키트 그림 안 색(점토 색)은 그림 파일 안에 있고 화면 토큰이 아니다 |
> | 머리줄 글꼴 | 화면마다 머리줄을 굵은 산세리프나 가는 세리프로 따로 두는 것은 화면별로 만든 시안의 흔한 어긋남이다 | brand 토큰 하나로 모든 화면 머리줄을 고운바탕 700 20 으로 맞췄다 |
>
> ## Do's and Don'ts
>
> - Do: 주 행동은 채운 버튼 하나. 나머지는 톤·외곽.
> - Do: 높이는 톤 면 먼저, 그림자는 보탬.
> - Do: 내비게이션 라벨을 늘 보인다.
> - Don't: 첫 화면에 가격·결제·환불 문구를 두지 않는다.
> - Don't: 오미쿠지 장면 안 색과 크기 비율을 고치지 않는다.
> - Don't: 제목 한 단어만 색으로 강조하지 않는다. 버튼 끝에 화살표를 달지 않는다.
> - Don't: 레퍼런스의 로고·캐릭터·문구를 옮기지 않는다.
> - Don't: 신년 운세·띠 화면에 신사·부적·도리이 같은 일본풍 모티프를 쓰지 않는다. 한지·낙관·지지 한자로 한국 전통을 낸다.
> - Don't: 삼재를 경고색·위험 아이콘으로 겁주지 않는다. 삼재 단계는 tertiary 글자와 톤 칩으로 담담하게 보인다.
> - Do: 언어마다 `lang` 속성을 달아 서체·줄바꿈 규칙이 그 언어로 걸리게 한다.
> - Don't: 언어를 국기로 나타내지 않는다. 언어 이름은 그 언어 글자로 쓴다.
> - Don't: 영어 버튼·제목을 Title Case 로 쓰지 않는다.
> - Don't: 일본어·영어 글자에 나눔붓글씨를 걸지 않는다. 붓글씨는 한국어 시조 칸에만 쓴다.
> - Do: 모든 화면의 머리줄 서비스 이름은 brand, 화면 제목은 headline-medium, 묶음 제목은 headline-small 로 같은 글꼴 규칙을 쓴다. <!-- revise:9c1e806 -->
> - Do: 아래 내비게이션은 모든 화면이 같은 Material Symbols Rounded 다섯 아이콘 한 벌을 쓴다. 손으로 그린 아이콘을 화면마다 따로 두지 않는다. <!-- revise:9c1e806 -->
> - Do: 신년 화면의 그림은 korean-3d-kit 정지 그림(양·띠 동물·토정비결 책)으로 두고 자리 크기와 대체 글을 미리 잡는다. 선 그림과 한자 동그라미를 쓰지 않는다. <!-- revise:9c1e806 -->
> - Do: 한국 전통은 낙관 도장·동심결 매듭·한지 결로 낸다. 각각 화면에 한 번만 쓴다. <!-- revise:9c1e806 -->
> - Do: 신년 세 화면은 폭 390 과 폭 1280 그림을 함께 남긴다. <!-- revise:9c1e806 -->
>
> ## 한국 판
>
> 운영자가 「한국적인 표현을 극대화」 하라고 했다(2026-12-22, newyear-screens questions.md 셋째 절). 이 절은 신년 세 화면(newyear-screens)에만 건다. 위 절의 M3 토큰과 규칙은 다른 에픽이 쓰므로 그대로 두고, 서비스 전체를 이 판으로 옮기는 일은 crossfate-s3-design-md 가 정한다. 이 절과 위 절이 부딪히면 신년 세 화면에서는 이 절을 따른다(낙관·매듭·한지 결 「한 번만」, 금지 색, 색 토큰 고정이 신년 화면에서는 풀린다).
>
> 한 줄 인상: 밝은 판은 볕이 드는 창에 건 홑겹 모시 조각보다. 얇은 조각으로 빛이 비치고 조각이 겹친 솔기는 짙은 선으로 남는다(RO-09·RO-10). 어두운 판은 검은 옻칠 상이고 주인공 자리 한 곳에만 큰 자개 조각이 놓여 보는 각도에 따라 청록·분홍·보랏빛이 돈다(RO-08·RO-11). 배치(조각을 이어 붙인 면 나눔)·테두리(겉으로 보이는 솔기)·색(천연 염료와 자개)·그림(점토 키트)이 두 실물에서 나온다.
>
> - 판 고르기: 기기 밝기 설정(`prefers-color-scheme`)을 따른다. 설정을 모르면 밝은 판이다. 기능·입력·결과는 판에 따라 달라지지 않는다(2026-12-22 4차, questions.md 넷째 절). 3차의 「시스템 다크에서 바탕을 그대로 둔다」 는 거둔다.
> - 화면마다 주인공 조각은 하나다. 가장 크고 가장 짙은 조각 하나가 첫눈을 받고 나머지 조각은 옅은 물(밝은 판)이나 어두운 물(어두운 판)로 물러난다. 쪽·치자·쑥·모시를 같은 세기로 늘어놓지 않는다.
>
> ### 한국 판 색 역할
>
> 대비는 WCAG 2 상대 휘도로 손으로 계산했다(본문 4.5:1, 큰 글자·경계·포커스 3:1 이상). 이름은 위 frontmatter `kr-*` 다.
>
> | 이름 | hex | 역할 | 짝 | 대비 |
> |---|---|---|---|---|
> | kr-ottchil | #1c1714 | 바탕(옻칠 상), 모시·치자 조각 위 글자 | kr-mosi #efe6d8 | 14.4:1 |
> | kr-ottchil-raised | #2a221d | 올린 면(앱 막대·아래 내비·서랍) | kr-mosi-muted #c9bdab / kr-mosi | 8.4:1 / 12.6:1 |
> | kr-mosi | #efe6d8 | 읽기 조각(모시), 옻칠 위 글자 | kr-ottchil / kr-ink-muted #4f4640 | 14.4:1 / 7.4:1 |
> | kr-ink-muted | #4f4640 | 모시 위 보조 전경 | kr-mosi | 7.4:1 |
> | kr-mosi-muted | #c9bdab | 옻칠 위 보조 전경 | kr-ottchil / kr-jjok #34506f | 9.6:1 / 4.5:1 |
> | kr-hongwha | #b8546a | 한국 판 주 행동(채운 버튼), 낙관 도장 | on-primary #ffffff / kr-mosi(버튼 경계) / kr-ottchil-raised(경계) | 4.65:1 / 3.8:1 / 3.4:1 |
> | kr-jjok | #34506f | 쪽 조각, 모시 위 달 번호·삼재 칩 글자와 테두리 | kr-mosi | 6.7:1 |
> | kr-chija | #d8b25a | 치자 조각(그림 받침 면) | kr-ottchil | 8.8:1 |
> | kr-ssuk | #55633a | 쑥 조각(개인 운세 입구) | kr-mosi | 5.3:1 |
> | kr-somok | #9b2f3f | 오류 글자·테두리 | kr-mosi | 5.9:1 |
> | kr-jagae | #cfe0dc | 자개 선, 내비 선택 표시, 옻칠 위 포커스 | kr-ottchil / kr-ottchil-raised | 12.9:1 / 11.4:1 |
> | kr-jagae-deep | #9fc4c0 | 자개 그늘(장식 선 안쪽) | — | 장식, 대비 요구 없음 |
> | kr-seam | #cdbfa9 | 조각 사이 솔기, 모시 안 구분선(장식) | kr-ottchil(조각 묶음 바깥) / kr-mosi | 9.8:1 / 1.5:1, 정보 경계 아님 |
> | kr-skeleton | #e2d7c5 | 기다리는 동안 뼈대 줄 | kr-mosi | 장식, 글자 아님 |
> | kr-changho | #e7e2d3 | 밝은 판 바탕(조각보 뒤 창호 빛), 밝은 판 아래 내비·서랍 | kr-ottchil / kr-ink-muted | 13.7:1 / 7.1:1 |
> | kr-saemosi | #fcfbf6 | 밝은 판 읽기 조각(흰 생모시) | kr-ottchil / kr-ink-muted / kr-jjok / kr-somok | 17.1:1 / 8.9:1 / 8.0:1 / 7.1:1 |
> | kr-seam-day | #9c8f78 | 밝은 판 솔기(조각이 겹쳐 빛이 덜 드는 곳), 모시 결 선 | kr-saemosi | 3.1:1, 장식 |
> | kr-yeonjjok | #c9d6e0 | 밝은 판 옅은 쪽 조각, 밝은 판 내비 선택 조각 | kr-ottchil / kr-ink-muted | 12.0:1 / 6.2:1 |
> | kr-yeonchija | #f0dfae | 밝은 판 옅은 치자 조각(띠 칸 그림 받침) | kr-ottchil | 13.4:1 |
> | kr-yeonssuk | #d3dbbf | 밝은 판 옅은 쑥 조각(개인 운세 입구) | kr-ottchil / kr-ink-muted | 12.4:1 / 6.4:1 |
> | kr-jjok-night | #26303d | 어두운 판 쪽 조각(물러나는 조각) | kr-mosi | 10.8:1 |
> | kr-ssuk-night | #2e3424 | 어두운 판 쑥 조각 | kr-mosi | 10.4:1 |
> | kr-seam-night | #120e0c | 어두운 판 솔기(옻칠보다 짙은 겹침) | kr-ottchil-raised | 장식 |
> | kr-jagae-teal | #a8dcd3 | 어두운 판 주인공 자개의 청록 빛 | kr-ottchil | 11.7:1 |
> | kr-jagae-pink | #ecc6d3 | 어두운 판 주인공 자개의 분홍 빛 | kr-ottchil | 11.5:1 |
> | kr-jagae-violet | #c9c2ea | 어두운 판 주인공 자개의 보랏빛 | kr-ottchil | 10.5:1 |
>
> - 포커스: 모시·치자 위는 kr-ottchil 2px, 옻칠·쪽·쑥 위는 kr-jagae 2px, 둘 다 2px 띄운다.
> - 그림 자리 바탕은 kr-chija(머리 양·띠 동물) 또는 kr-mosi(옛 책)이다. 키트 그림의 회갈색 받침이 옻칠 위에서는 가장자리가 묻혀서 키트 그림을 kr-ottchil·kr-ottchil-raised 위에 바로 두지 않는다.
> - 4차부터 그림 자리 바탕은 판마다 아래 다크 쌍 표의 「주인공 조각」 과 「그림 받침 조각」 줄을 따른다. 어두운 판의 머리 양은 자개 주인공 조각 위, 띠 동물·옛 책은 kr-mosi-muted 판 위다.
> - 옛 색과 섞지 않는다: 신년 세 화면에서 장미(#9a3a52)·나무 갈색(#7a4b32)·M3 면 색을 쓰지 않는다. 흰색은 on-primary #ffffff 로 채운 버튼 글자에만 쓴다.
>
> ### 한국 판 다크 쌍
>
> 4차(2026-12-22)부터 밝은 판과 어두운 판을 따로 짠다. 밝은 판은 뒤집은 다크가 아니라 볕 비친 모시 조각보이고 어두운 판은 옻칠과 자개다. 두 판 모두 본문 4.5:1, 큰 글자·경계·포커스 3:1 이상을 손으로 쟀다.
>
> | 역할 | 밝은 판 | 대비(밝은 판) | 어두운 판 | 대비(어두운 판) |
> |---|---|---|---|---|
> | 화면 바탕 | kr-changho #e7e2d3 | kr-ottchil 글자 13.7:1 | kr-ottchil #1c1714 | kr-mosi 글자 14.4:1 |
> | 읽기 조각 | kr-saemosi #fcfbf6 + kr-ottchil 글자 | 17.1:1 | kr-ottchil-raised #2a221d + kr-mosi 글자 | 12.6:1 |
> | 읽기 조각 보조 글자 | kr-ink-muted #4f4640 | 8.9:1 | kr-mosi-muted #c9bdab | 8.4:1 |
> | 주인공 조각 | kr-chija #d8b25a(머리 양) + kr-ottchil 글자 | 8.8:1 | kr-jagae-hero(kr-jagae 바탕 + 청록·분홍·보라 빛) + kr-ottchil 글자 | 10.5:1 이상(가장 불리한 보랏빛 기준) |
> | 물러나는 조각 | kr-yeonjjok #c9d6e0·kr-yeonchija #f0dfae·kr-yeonssuk #d3dbbf + kr-ottchil 글자 | 12.0:1 / 13.4:1 / 12.4:1 | kr-jjok-night #26303d·kr-ssuk-night #2e3424 + kr-mosi 글자 | 10.8:1 / 10.4:1 |
> | 그림 받침 조각 | kr-yeonchija(띠 동물), kr-saemosi(옛 책) | 장식 | kr-mosi-muted #c9bdab 판(띠 동물·옛 책, 키트 받침이 옻칠에 묻히지 않게) | 장식 |
> | 달 번호·칩 | kr-jjok #34506f | 8.0:1 | kr-jagae #cfe0dc | 11.4:1 |
> | 오류 | kr-somok #9b2f3f 글자·테두리 | 7.1:1 | kr-hongwha #b8546a 테두리 + kr-mosi 글자 | 경계 3.4:1, 글자 12.6:1 |
> | 채운 버튼 | kr-hongwha + #ffffff | 4.65:1, 경계 4.5:1(새모시 위)·3.6:1(창호 위) | 같음 | 4.65:1, 경계 3.4:1(옻칠 위 3.8:1) |
> | 보조 버튼 | 투명 + kr-ottchil 1.5px 테두리·글자 | 17.1:1 | 투명 + kr-mosi 1.5px 테두리·글자 | 12.6:1 |
> | 솔기 | kr-seam-day #9c8f78 2px(겹친 곳이 짙다) | 3.1:1, 장식 | kr-seam-night #120e0c 2px | 장식 |
> | 천 결(올) | kr-seam-day 0.5px 선 opacity 0.14 | 글자 뒤 대비를 4.5:1 아래로 내리지 않는다 | kr-ink-muted 0.5px 선 opacity 0.35 | 같음 |
> | 포커스 | kr-ottchil 2px, 2px 띄움 | 13.7:1 이상 | kr-jagae 2px, 2px 띄움 | 11.4:1 이상 |
> | 뼈대 줄 | kr-skeleton #e2d7c5 | 장식 | kr-ink-muted #4f4640 | 장식 |
>
> ### 한국 판 서체
>
> | 역할 | 가족 | 단계 | 라이선스 |
> |---|---|---|---|
> | 제목·머리줄·총평 읽기 | Hahmlet 400·600·700 | kr-display 32/40, kr-headline 24/32, kr-brand 20/28, kr-reading 19/32 | SIL OFL 1.1, Google Fonts(한글·라틴·라틴 확장) |
> | 본문·버튼·라벨 | Gothic A1 400·500·700 | kr-body 16/26, kr-label 15/22, kr-caption 13/20 | SIL OFL 1.1, Google Fonts(한글·라틴) |
>
> - 함렛(Hahmlet)은 붓을 눌러 쓴 듯 획 끝이 굵어지는 한글 바탕체라 옛 책 판식의 인상을 낸다. 고딕 A1 은 고른 획의 본문용이다. 두 가족은 획 대비가 확실히 다르다.
> - 영어 화면도 같은 두 가족을 쓴다. 두 서체 모두 라틴 글자가 있어 대체 서체로 넘어가지 않는다. 띠 패 한자(子·未 등)는 Hahmlet 에 한자가 없어 낙관 안에서만 `Noto Serif KR` 700(SIL OFL 1.1, 한자 포함, 토큰 kr-seal)으로 건다. 한 글자뿐이라 서체 파일은 그 글자만 잘라 받는다.
> - 크기 대비: 제목 32 대 본문 16(두 배), 총평 읽기 19. 숫자(년·달·괘 번호)는 `tabular-nums`.
> - 머리줄 서비스 이름 「교차운세」 는 세 화면 모두 kr-brand, 화면 제목 kr-display, 묶음 제목 kr-headline 이다.
> - 아이콘은 위 절과 같은 Material Symbols Rounded 다섯 한 벌(home·person·auto_awesome·menu_book·category)을 쓴다. 한국 판이라고 손그림 아이콘으로 바꾸지 않는다.
>
> ### 한국 판 말투
>
> 위 「말투」 절 그대로다(해요체, 「동사 + 명사」 버튼). 조각보 비유를 문구로 끌어오지 않는다. 「운세를 펼치고 있어요」 같은 펼치다 동사만 보자기를 펼치는 동작과 맞춰 쓴다.
>
> ### 한국 판 단계 토큰
>
> - 글자: 위 서체 표 7단계.
> - 여백: 위 절과 같은 4·8·12·16·24·32·40·56. 조각 안 여백 20, 조각 사이 솔기 2(kr-seam 선. 조각 묶음 바깥 가장자리도 같은 2px 솔기).
> - 모양: 조각은 모서리 0. 버튼·입력칸 4(extra-small), 낙관 2, 내비 선택 표시 full. 둥근 카드(16·28)를 쓰지 않는다.
> - 높이: 그림자를 쓰지 않는다. 조각은 옻칠 위에 평평하게 놓이고 솔기와 색 차이가 면을 가른다. 떠 있는 것은 아래 내비 하나이고 위 테두리 1px kr-jagae-deep 로만 가른다.
> - 자개 띠(kr-jagae-band): 높이 12, 귀갑(육각) 끊음질 가는 선 1px. 화면마다 머리 조각 위 가장자리 한 곳(폭 1280 은 서랍 위 가장자리까지 한 줄)에만 둔다. 4차부터 어두운 판에서만 쓴다. 밝은 판은 모시 조각보만이라 자개가 없다.
> - 자개 주인공 조각(kr-jagae-hero, 어두운 판): 화면마다 한 곳, 주인공 조각 자리에만 둔다. kr-jagae 바탕에 kr-jagae-teal·kr-jagae-pink·kr-jagae-violet 세 빛을 비스듬히 번갈아 흐르게 깔고(전복 자개가 보는 각도에 따라 빛이 바뀌는 것, RO-11), 그 위에 귀갑 육각을 끊음질 조각처럼 1px kr-jagae-deep 선으로 나눈다. 움직이지 않는다. 다른 곳의 자개는 머리줄 아래 12px 띠 하나와 내비 선택 조각뿐이다.
> - 천 결: 읽기 조각과 물러나는 조각에 가는 가로·세로 올 선을 깐다(밝은 판 kr-seam-day opacity 0.14, 어두운 판 kr-ink-muted opacity 0.35, 간격 3px). 글자 뒤 결은 대비를 재는 바탕 색보다 1.1:1 넘게 벌리지 않는다. 주인공 조각에는 결을 깔지 않는다.
> - 겹친 솔기: 조각 사이 솔기 2px 는 판마다 조각보다 짙다(밝은 판 kr-seam-day, 어두운 판 kr-seam-night). 볕에 비친 조각보에서 겹친 솔기만 짙게 남는 것을 옮겼다(RO-10).
> - 컨트롤 높이: 주 버튼 56, 보조 48, 입력칸 56, 터치 대상 48 이상. 아이콘 24.
>
> ### 한국 판 컴포넌트
>
> - 조각보 면(kr-jogak-patch): 화면 내용을 크기가 다른 네모 조각으로 나눠 이어 붙인다. 조각 사이는 2px kr-seam 솔기다(모시 조각끼리 붙어도 솔기가 보이게 모시보다 한 단 짙다). 점선 테두리나 땀 자국 무늬로 상자를 두르지 않는다. 솔기 선과 조각 색 차이만으로 천을 잇는다. 같은 크기 조각을 줄 세우지 않는다. 한 줄에 둘을 놓으면 폭을 3:2 나 2:1 로 가른다.
> - 모시 읽기 조각(kr-mosi-sheet): 총평·열두 달·입력칸처럼 읽거나 쓰는 내용은 모시 조각 안에만 둔다. 안에서 다시 상자를 그리지 않고 구분은 1px kr-seam 선이다.
> - 그림 조각: 머리 양과 띠 동물은 치자 조각 위, 옛 책은 모시 조각 위에 둔다. 자리 크기는 위 kit-figure 와 같다(머리 112, 띠 88, 책 72, 폭 1280 은 192·112·96).
> - 낙관(kr-nakgwan): 28 네모, kr-hongwha 바탕에 흰 한자 하나. 머리 조각 그림 모서리와 띠 패마다 찍는다.
> - 버튼: 채운 버튼은 kr-hongwha 하나(화면마다 하나). 보조는 kr-button-outlined(모시 위)나 모시 바탕 버튼(쑥 조각 위).
> - 아래 내비(kr-navigation): kr-ottchil-raised 막대 80, 선택 표시는 kr-jagae 알약(64×32) 위 kr-ottchil 채운 아이콘, 라벨 kr-mosi-muted(선택은 kr-mosi 700).
> - 서랍(폭 840 이상): kr-ottchil-raised, 280, 선택 표시 kr-jagae 알약. 위 가장자리에 자개 띠.
> - 4차 내비 선택 표시: M3 알약을 거둔다. 선택 표시는 모서리 0 인 56×32 「조각 한 장」 이다. 밝은 판(kr-navigation-day)은 kr-changho 막대 위에 kr-yeonjjok 2/3 와 kr-yeonchija 1/3 두 조각을 1px kr-seam-day 솔기로 이은 조각, 어두운 판(kr-navigation)은 kr-jagae 자개 조각 한 장에 아래 가장자리 1px kr-jagae-deep 선이다. 아이콘은 kr-ottchil 채운 꼴, 선택 라벨은 판의 본문 색 700. 서랍 선택 줄도 같은 조각 꼴(높이 48, 폭 가득)이다. 터치 대상은 항목 전체 48 이상이다.
> - 머리 양: 결과 화면(02) 주인공 조각의 양은 폭 390 에서 160, 폭 1280 에서 240 으로 키우고 조각 위 솔기를 16px 넘어 앞 조각에 살짝 걸친다(그림 자리는 미리 잡는다). 입력 화면(01)은 120·192.
>
> ### 한국 판 기본값 반증
>
> | 항목 | 기본값인가 | 바꾼 것 |
> |---|---|---|
> | 신년 화면 바탕 | 남보라 바탕 + 금 선화 양(R-01), 주황 그라데이션 히어로 + 흰 둥근 카드(R-03)가 이 분야 기본값이다 | 옻칠 #1c1714 바탕에 염료 조각보. 금색·그라데이션을 쓰지 않는다 |
> | 「전통」 표시 | 기존 카드 화면에 낙관·매듭·문양 띠를 붙이는 것이 기본값이다(이 에픽 2차 시안, 방향 A 단청 띠) | 배치 자체를 조각보 면 나눔으로 짰다. 장식을 붙인 것이 아니라 면·솔기·색이 한 실물에서 나온다 |
> | 한국 판 주 색 | 형제 표(#6a2a8a·#0a6b57·#0b6e4f·#f0be00·#2347a8)와 견줬다 | 홍화 #b8546a 는 가장 가까운 보라 #6a2a8a 와도 OKLab 약 0.21 떨어진다(손 계산). 위 절 주 색 #9a3a52 는 바꾸지 않는다 |
> | 한국 판 바탕·면 | 형제 바탕(#eae4f2·#ffffff·#f3f6f4·#e3e6e8·#f4f6fa)은 모두 밝은 회·흰·보라 면에 흰 카드다 | 어두운 옻칠 바탕 + 모서리 없는 색 조각 + 솔기. 흰 카드와 그림자가 없다 |
> | 빨강·금 | 붉은 바탕과 금 테두리는 중국 춘절 장식의 기본값이다 | 붉은 계열은 홍화 버튼·낙관 둘뿐이고 금 대신 치자(무광 황토빛)와 자개(푸른 진주빛)를 쓴다 |
> | 크림 + 세리프 | 크림 바탕 + 대비 큰 세리프 + 테라코타는 AI 티다 | 모시 #efe6d8 은 읽기 조각에만 있고 바탕은 옻칠이다. 강조색은 테라코타가 아니라 홍화·쪽이다 |
> | 서체 | 고운바탕 + Noto Sans KR(위 절)이나 Noto 한 가족은 기본값이다 | 함렛(획 끝이 굵은 판각풍 바탕체) + 고딕 A1 |
> | 단청 | 오방색 단청 띠가 「한국」 을 가장 빨리 말하지만 궁궐·절 건물 장식이고 중국 궁궐 채화와 헷갈린다(방향 A) | 집 안 살림(보자기·자개 상)에서 고른다 |
> | 책가도 | 먹선 서가 칸은 판식은 살지만 폭 390 에서 표처럼 읽힌다(방향 B) | 조각 크기를 서로 다르게 해 표가 아니라 천으로 읽히게 했다 |
> | 3D 그림 | 점토 동물을 카드마다 띄우는 것은 요즘 앱 기본값이다 | 그림은 키트 셋(양·띠 동물·책)만, 치자·모시 조각 위 정해진 자리에만 둔다 |
> | 밝은 판(4차) | 다크 화면 색을 뒤집거나 흰 바탕 + 회색 카드로 두는 것이 라이트 모드 기본값이다 | 볕 비친 모시 조각보에서 따로 짰다. 바탕은 창호 빛 kr-changho, 읽기 조각은 흰 생모시, 나머지 조각은 옅게 비친 물색, 솔기는 겹쳐 짙은 kr-seam-day 다 |
> | 밝은 판 바탕·면(4차) | 형제 바탕(#eae4f2·#ffffff·#f3f6f4·#e3e6e8·#f4f6fa)과 크림 #F4F1EA 근처를 견줬다 | kr-changho #e7e2d3 은 크림 기준에서 채널마다 13~23 떨어진 회황빛이고 형제의 흰·회청·보라 바탕보다 누렇다. 흰 생모시 kr-saemosi 는 조각 안에만 있고 바탕 전체를 덮지 않는다. 흰 카드·그림자가 없다 |
> | 주인공 조각(4차) | 쪽·치자·모시·쑥을 같은 세기로 바둑판처럼 놓은 색 타일은 3차 시안의 흔적이다(운영자 지적) | 화면마다 가장 크고 짙은 조각 하나만 두고 나머지 물을 옅게(밝은 판)·어둡게(어두운 판) 물렸다 |
> | 자개(4차) | 무지개 그라데이션을 화면 곳곳에 바르면 홀로그램 스티커가 된다 | 큰 자개는 어두운 판 주인공 조각 한 곳뿐, 세 빛은 자개 바탕 위에서만 흐르고 귀갑 끊음질 선으로 조각낸다. 나머지는 띠 하나와 내비 조각 하나다 |
> | 내비 선택 표시(4차) | M3 알약 인디케이터는 Material 기본 겉모습이다 | 모서리 0 「조각 한 장」(밝은 판은 두 조각을 이은 조각, 어두운 판은 자개 조각). 아이콘 한 벌·라벨 항상 보임·48 터치 대상은 지킨다 |
> | 주 색·면(4차) | 형제 표(#6a2a8a·#0a6b57·#0b6e4f·#f0be00·#2347a8, 바탕 #eae4f2·#ffffff·#f3f6f4·#e3e6e8·#f4f6fa)와 다시 견줬다 | 주 색은 그대로 위 절 #9a3a52, 한국 판 주 행동은 그대로 홍화 #b8546a 다. 새 색 열둘은 조각·솔기·자개 빛이라 주 행동이 아니다. 새 쪽빛 kr-yeonjjok·kr-jjok-night 은 형제 파랑 #2347a8 보다 채도가 낮고 버튼에 쓰지 않는다 |
> | 이름·그림 가림 시험(4차) | 서비스 이름과 양·띠 그림을 가리면 어느 나라 것인지 모르는 화면은 장식만 한국이다 | 가려도 남는 것: 크기가 다른 네모 조각과 겹쳐 짙은 솔기(조각보), 쪽·치자·쑥 물색, 옻칠 위 귀갑 자개, 함렛 한글 제목. 일본·중국 새해 화면에는 이 넷이 없다 |
>
> ### 한국 판 Do's and Don'ts
>
> - Do: 신년 세 화면은 이 절의 kr-* 색·서체·조각보 면만 쓴다. 위 절의 장미·나무 갈색·둥근 카드·그림자를 섞지 않는다.
> - Do: 읽는 글은 모시 조각 안에 둔다. 옻칠 위에는 머리줄·참고용 줄·내비 라벨만 둔다.
> - Do: 조각 크기를 서로 다르게 이어 붙이고 솔기를 겉으로 보인다.
> - Don't: 키트 그림을 옻칠 위에 바로 두지 않는다(받침이 묻힌다). 치자·모시 조각 위에 둔다.
> - Don't: 붉은 등·금원보·금박·구름 같은 중국 춘절 장식, 신사·도리이·부적·제비 같은 일본풍을 쓰지 않는다.
> - Don't: 자개를 무지개 그라데이션으로 칠하지 않는다. kr-jagae·kr-jagae-deep 두 색의 가는 선으로만 그린다. 4차 예외: 어두운 판 주인공 조각 한 곳(kr-jagae-hero)만 세 빛을 쓴다.
> - Do: 밝은 판과 어두운 판을 둘 다 그리고 기기 밝기 설정을 따른다. 설정을 모르면 밝은 판이다. 어두운 판에서 바탕을 그대로 두고 조각 하나만 바꾸지 않는다. <!-- revise:adea7a6 -->
> - Don't: 조각을 같은 세기의 색 타일로 늘어놓지 않는다. 화면마다 주인공 조각 하나만 크고 짙게, 나머지는 물린다. 조각에는 가는 올 결을 깔고 솔기는 조각보다 짙게 둔다. <!-- revise:adea7a6 -->
> - Don't: Material 알약 인디케이터를 쓰지 않는다. 내비 선택 표시는 모서리 0 조각 한 장이다. <!-- revise:adea7a6 -->
> - Don't: 결과 화면에서 두 기준의 띠가 같으면 띠 동물을 두 번 그리지 않는다. 다를 때만 두 띠를 나란히 둔다. <!-- revise:adea7a6 -->
> - Do: 결과 화면의 머리 양을 첫인상으로 크게 두고 솔기를 살짝 넘겨도 된다. 어두운 판의 큰 자개는 그 주인공 자리 한 곳에만 둔다. <!-- revise:adea7a6 -->
>
> ## N. Notes
>
> - 한국 판 4차(2026-12-22, newyear-screens S3): 운영자가 방향 C 「조각보와 자개」 를 정하고 밝은 판·어두운 판 두 벌, Material 겉모습 거두기, 천으로 읽히는 조각(겹친 솔기·올 결·주인공 조각 하나), 큰 머리 양, 어두운 판의 큰 자개 한 곳, 같은 띠 두 번 그리지 않기를 적었다(questions.md 넷째 절). frontmatter 에 kr-* 색 열둘과 컴포넌트 넷(kr-navigation-day·kr-jogak-day·kr-jogak-night·kr-jagae-hero)을 더하고 kr-navigation 에 선택 조각 꼴을 더했다. 다크 쌍 표를 두 판 표로 바꿨다. 위 절 토큰과 다른 에픽 줄은 바꾸지 않았다. 근거 실물은 ux/references/real-objects.md RO-09~RO-12 다.
> - 한국 판 보탬(2026-12-22, newyear-screens S3 3차): 운영자가 「색·글꼴·스타일을 새로 정한다」 로 한국 표현을 극대화하라고 했다. 결과 화면을 세 방향(A 단청 처마, B 책가도 서가, C 조각보와 나전)으로 그려 C 를 골랐다(UXDR-0069). frontmatter 에 kr-* 색 14·서체 7·컴포넌트 7 을 더하고 본문에 「한국 판」 절을 더했다. 기존 토큰과 줄은 지우거나 바꾸지 않았다. 신년 세 화면에서만 이 절이 앞선다.
> - v4 보탬(2026-12-22, newyear-screens 2차): 운영자가 입체 소재를 이번 증분에 당겼고 첫 시안의 고칠 점(머리줄 글꼴 어긋남, 화면마다 다른 내비 아이콘, 약한 전통 느낌, 1280 그림 없음)을 적었다. brand·headline-small 글꼴 토큰, 키트 그림·낙관 도장·매듭·한지 결 컴포넌트, 머리줄 글꼴 규칙과 내비 아이콘 한 벌, 기본값 반증 넷, Do 다섯 줄을 더했다. 띠 패를 한자 동그라미에서 키트 동물 + 낙관 도장으로 바꿨다. 색 토큰은 바꾸지 않았다.
>
> - v4 보탬(2026-12-22, local-expressions): 영어·일본어 표현 자료가 들어와 언어별 서체(일본어 Noto Serif JP·Noto Sans JP, 시가 칸 sijo-en·sijo-ja), 영어·일본어 말투, 줄바꿈·줄 길이·문구 길이 규칙, 언어 메뉴 컴포넌트, 기본값 반증 여섯 줄, Do 한 줄과 Don't 세 줄을 더했다. 색 토큰과 기존 줄은 바꾸지 않았다. 이 에픽은 화면이 없어 언어 메뉴는 재디자인 계열이 그릴 때 따를 기준이다.
> - v4 보탬(2026-12-22, newyear-screens): 신년 화면은 한국 전통이고 일본풍을 쓰지 않는 조건이라 Overview 의 「부적」 비유를 「낙관」 으로 바꾸고 띠 패·한지 결과지 컴포넌트와 금지 두 줄을 더했다. 색 토큰은 바꾸지 않았다.
> - v4(2026-12-22): 운영자 방향 「웹이랑 앱화면에 최적화된 UI」, 「머터리얼 디자인 시스템」 을 받아 M3 로 바꿨다. v3 의 깊이 규칙(밤 띠·나무 판·32px 겹침)은 M3 높이 단계로 옮겼다.
> - v3 → v4 옮김: canvas→background, surface→surface-container-lowest, sunk→surface-container-highest, text→on-surface, muted→on-surface-variant, border→outline, primary #b4475f→씨앗, wood→secondary, night→inverse-surface, consensus→tertiary.
> - v3 의 대비 미달(button-secondary 4.0~4.2, field 테두리 2.5:1, U-15)은 outline #857377(3.4 이상)과 on-secondary-container 로 풀었다.
