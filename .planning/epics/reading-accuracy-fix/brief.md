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
  - epics/reading-accuracy-fix/approvals/DESIGN-reading-accuracy-fix@c0fe5491e291a3415fe2ab0839846ee3cd6f38ec.md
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
| S3 | DESIGN-reading-accuracy-fix | c0fe5491e291a3415fe2ab0839846ee3cd6f38ec | epics/reading-accuracy-fix/approvals/DESIGN-reading-accuracy-fix@c0fe5491e291a3415fe2ab0839846ee3cd6f38ec.md |

## 2. S2 대상 파일

| Product 경로 | blob |
|---|---|
| epics/reading-accuracy-fix/prd.md | c1a3da26a5c6c5aab5d761aa8705f908e0887fde |

## 3. S3 대상 파일

| Product 경로 | blob |
|---|---|
| DESIGN.md | 692412fb97177762ac63191ccaadfd35b3aac79e |
| decisions/adr/0073-timing-sign-and-calc-fixes.md | 3ea4cf114e7f9b29631c80e87db440068a8e807d |
| epics/reading-accuracy-fix/analytics-spec.md | e0338d391a3298fbcd24ff1f8b822d8fcc4df22e |
| epics/reading-accuracy-fix/criteria.json | cdc0633c4aa0281b1efd98fe000cd5e01cd143ba |
| epics/reading-accuracy-fix/release.json | 1af859c8414141fa5eecfdb37fbc50bb8f2c536c |
| epics/reading-accuracy-fix/test-plan.md | 46387f1efcd5251198f7112348ff43ac5149ad5f |

## 4. UX 요지

승인된 S3 묶음의 화면 명세·UX Key 레지스트리·UXDR·프로젝트 DESIGN.md 에서 원문을 옮긴 사본이다. S4b 워커는 Product 를 읽지 못하므로 UI 배치와 요소를 이 절과 대조하고 화면 batch 는 DESIGN.md 사본을 프로젝트 DESIGN.md 로 쓴다. 정본은 출처 파일이고 인용 줄(`> `)은 원문 그대로다. 발췌 하나는 30줄에서 자른다.

S3 승인 묶음에 이 에픽의 화면 명세가 없다.

### 4.1 프로젝트 DESIGN.md

- 출처: `DESIGN.md` (승인 blob `692412fb97177762ac63191ccaadfd35b3aac79e`)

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
> - 띠 패(ddi-seal): 신년 화면의 띠 표시. 지름 72(expanded 96) 원, 바탕 primary-container, 테두리 2px primary, 가운데 지지 한자(未 등) 고운바탕 700 과 아래 띠 이름 label-medium. 2027 양 그림(RO-01)은 신년 머리 판에만 한 번.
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
>
> ## N. Notes
>
> - v4 보탬(2026-12-22, local-expressions): 영어·일본어 표현 자료가 들어와 언어별 서체(일본어 Noto Serif JP·Noto Sans JP, 시가 칸 sijo-en·sijo-ja), 영어·일본어 말투, 줄바꿈·줄 길이·문구 길이 규칙, 언어 메뉴 컴포넌트, 기본값 반증 여섯 줄, Do 한 줄과 Don't 세 줄을 더했다. 색 토큰과 기존 줄은 바꾸지 않았다. 이 에픽은 화면이 없어 언어 메뉴는 재디자인 계열이 그릴 때 따를 기준이다.
> - v4 보탬(2026-12-22, newyear-screens): 신년 화면은 한국 전통이고 일본풍을 쓰지 않는 조건이라 Overview 의 「부적」 비유를 「낙관」 으로 바꾸고 띠 패·한지 결과지 컴포넌트와 금지 두 줄을 더했다. 색 토큰은 바꾸지 않았다.
> - v4(2026-12-22): 운영자 방향 「웹이랑 앱화면에 최적화된 UI」, 「머터리얼 디자인 시스템」 을 받아 M3 로 바꿨다. v3 의 깊이 규칙(밤 띠·나무 판·32px 겹침)은 M3 높이 단계로 옮겼다.
> - v3 → v4 옮김: canvas→background, surface→surface-container-lowest, sunk→surface-container-highest, text→on-surface, muted→on-surface-variant, border→outline, primary #b4475f→씨앗, wood→secondary, night→inverse-surface, consensus→tertiary.
> - v3 의 대비 미달(button-secondary 4.0~4.2, field 테두리 2.5:1, U-15)은 outline #857377(3.4 이상)과 on-secondary-container 로 풀었다.
