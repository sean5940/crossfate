<!-- template: design-doc/v1.0 -->
---
doc-type: design-doc
template-version: design-doc/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: active
project: crossfate
stack: null
epic-key: crossfate-s3-design-md
input-docs:
  - epics/crossfate-s3-design-md/approvals/DESIGN-crossfate-s3-design-md@e222c87d863b45833cc748b72466cbc68e1f9043.md
  - epics/crossfate-s3-design-md/approvals/PRD-crossfate-s3-design-md@3dd5fb67b798798f45ed087bdd6ca91b3937f05d.md
related: []
supersedes: null
superseded-by: null
---

# crossfate-s3-design-md 승인된 상류 입력

S4a 를 기동한 tick 이 승인된 S2·S3 의 승인 기록과 대상 파일에서 만든 스냅샷이다. 사람과 모델 세션은 이 파일을 고치지 않고 S4a 승인이 커밋한다. 정본은 Product 의 승인 기록이고 이 파일은 그 목록을 Source 에 옮긴 것이다.

## 1. 승인

| 단계 | 승인 ID | 승인 blob | 승인 기록 |
|---|---|---|---|
| S2 | PRD-crossfate-s3-design-md | 3dd5fb67b798798f45ed087bdd6ca91b3937f05d | epics/crossfate-s3-design-md/approvals/PRD-crossfate-s3-design-md@3dd5fb67b798798f45ed087bdd6ca91b3937f05d.md |
| S3 | DESIGN-crossfate-s3-design-md | e222c87d863b45833cc748b72466cbc68e1f9043 | epics/crossfate-s3-design-md/approvals/DESIGN-crossfate-s3-design-md@e222c87d863b45833cc748b72466cbc68e1f9043.md |

## 2. S2 대상 파일

| Product 경로 | blob |
|---|---|
| epics/crossfate-s3-design-md/prd.md | 3dd5fb67b798798f45ed087bdd6ca91b3937f05d |

## 3. S3 대상 파일

| Product 경로 | blob |
|---|---|
| DESIGN.md | d99660b09f5e640c61c77ba922583ada84d5db70 |
| decisions/adr/0070-design-system-v2-screens.md | 41d1e67a7922f03481173b82774879416173f1aa |
| decisions/adr/0078-jogakbo-tokens-santong-scene.md | 33a85b0ff929cdaf07698d6ec0819c12932d6224 |
| decisions/uxdr/0065-design-system-v2-first-screens.md | 4bcf35a3d75b471083d616437865c82184d21505 |
| decisions/uxdr/0073-jogakbo-najeon-service.md | f7b452dba43e8f1aa6a59cf7c4f0ba077b5a24c9 |
| epics/crossfate-s3-design-md/analytics-spec.md | c72c172a1cca41dfd823b58bb53227b981eaf9c6 |
| epics/crossfate-s3-design-md/criteria.json | 5d869103fd45c424a13217f13d5aec4e674d426f |
| epics/crossfate-s3-design-md/release.json | bda78e3c8e3716194364c97c6e0c7abff3ddaf3f |
| epics/crossfate-s3-design-md/test-plan.md | 83c2f7cc17b4849fe8dfe3892916fcd919a901a2 |
| epics/crossfate-s3-design-md/ux/assets/SOURCES.md | 1e96a5e9c1b95a1bf8d27c3e43ea394db34e9d19 |
| epics/crossfate-s3-design-md/ux/assets/gfx-01.svg | 62ffd39912cb34cc8f49a6c595c935eeb2b43aa2 |
| epics/crossfate-s3-design-md/ux/assets/gfx-02.lottie | 40728d9cc9c85b5e8eea873f0a3d582554093442 |
| epics/crossfate-s3-design-md/ux/assets/provenance.jsonl | 9af3a5ae00ff0d1e0705ca7e94104a66c23984d3 |
| epics/crossfate-s3-design-md/ux/flows.json | 35a9743dc17555229905b63a0d66681362784d9e |
| epics/crossfate-s3-design-md/ux/keys.md | fbe30879599f51a271ea1b8fd12c9a0fdde405ef |
| epics/crossfate-s3-design-md/ux/references/real-objects.md | a2c7d6bd0f38ad13006131f4467dcf8ae2b7fcd4 |
| epics/crossfate-s3-design-md/ux/screens/UX-crossfate-s3-design-md-01.dark.png | c2e1887e0a25be5f50c1606a8fa36f52494b9a5e |
| epics/crossfate-s3-design-md/ux/screens/UX-crossfate-s3-design-md-01.default.png | 60732a1525d0f7929d34513dbe3ff495c8eee773 |
| epics/crossfate-s3-design-md/ux/screens/UX-crossfate-s3-design-md-01.md | 6bd371284c1830de609165b02aed1271fbebe126 |
| epics/crossfate-s3-design-md/ux/screens/UX-crossfate-s3-design-md-01.wide-dark.png | fc4d174cd0405fca3584443e2f5d2a15ac2fed5a |
| epics/crossfate-s3-design-md/ux/screens/UX-crossfate-s3-design-md-01.wide.png | 677b0a4ced270960dc87c1c20dd7317e4948e40f |
| epics/crossfate-s3-design-md/ux/screens/UX-crossfate-s3-design-md-02.dark.png | 3c01f7dd4df7e9ca58544954d9b852a27f1780d3 |
| epics/crossfate-s3-design-md/ux/screens/UX-crossfate-s3-design-md-02.default.png | 24ad7dbaf3892f9723196c9592b23b7907a4b3cf |
| epics/crossfate-s3-design-md/ux/screens/UX-crossfate-s3-design-md-02.empty.png | 5a175b285a8dd755afd2b82274c031c66fbef2cd |
| epics/crossfate-s3-design-md/ux/screens/UX-crossfate-s3-design-md-02.error.png | 315893192078b82b58935e3dad5bd150f690620b |
| epics/crossfate-s3-design-md/ux/screens/UX-crossfate-s3-design-md-02.loading.png | 3abc9ea414ee5416003c6d435393e56141bd5642 |
| epics/crossfate-s3-design-md/ux/screens/UX-crossfate-s3-design-md-02.md | 09f11ec7758fae3b3d5ac9e813ec39aae7f1e92a |
| epics/crossfate-s3-design-md/ux/screens/UX-crossfate-s3-design-md-02.offline.png | 0079b4a65edf30c1c8dad8de0598b08da9005125 |
| epics/crossfate-s3-design-md/ux/screens/UX-crossfate-s3-design-md-02.wide-dark.png | 5ea2f0bd951ec0c5af94dd4c7906e6dcbc2b1456 |
| epics/crossfate-s3-design-md/ux/screens/UX-crossfate-s3-design-md-02.wide.png | 3e4e79f1870c7a493fbb58166e471823cf7ac0ac |
| epics/crossfate-s3-design-md/ux/screens/UX-crossfate-s3-design-md-03.dark.png | e1d4e2acb874b1349bec66a9669b3067a38d4f53 |
| epics/crossfate-s3-design-md/ux/screens/UX-crossfate-s3-design-md-03.default.png | 5ce90f06dd557169ceb1005ace0381083a6e1754 |
| epics/crossfate-s3-design-md/ux/screens/UX-crossfate-s3-design-md-03.error.png | a69fd5083a7ffc1e19411333f6e6d4bbfb8fa43d |
| epics/crossfate-s3-design-md/ux/screens/UX-crossfate-s3-design-md-03.legacy.png | 665d9ed8a42c67b9cc58289e317d36b4360ad9e0 |
| epics/crossfate-s3-design-md/ux/screens/UX-crossfate-s3-design-md-03.loading.png | 8418332f8b8b23bf5d35830fa760d290bc6af0b2 |
| epics/crossfate-s3-design-md/ux/screens/UX-crossfate-s3-design-md-03.md | fa889df3cdc78f45e065871d4a3c489c45ad552c |
| epics/crossfate-s3-design-md/ux/screens/UX-crossfate-s3-design-md-03.wide-dark.png | addf76937bcd2fc65bdbb461bb1b9cb05b855b73 |
| epics/crossfate-s3-design-md/ux/screens/UX-crossfate-s3-design-md-03.wide.png | 8e2362a7ba61f90f3256f1de4481b0fd2ed0f6f7 |
| epics/crossfate-s3-design-md/ux/screens/source.json | 2c1f5671d3e1da474288d75688c04edfb596f2bb |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/UX-crossfate-s3-design-md-01.dark.html | eb8fc86117e315ffd0f36454fbface601b957c16 |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/UX-crossfate-s3-design-md-01.default.html | 75a399b5a500f0752e83a9748bf996ba4471dba2 |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/UX-crossfate-s3-design-md-01.wide-dark.html | 51734a32b979aa2519efdbabf06c217ebeec4240 |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/UX-crossfate-s3-design-md-01.wide.html | 96efee42cc12858de786b9a2e48c46ff777169e2 |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/UX-crossfate-s3-design-md-02.dark.html | 7e18f7cd13eb9ca1382bf53fd7e35c00449755cb |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/UX-crossfate-s3-design-md-02.default.html | a156dbf7f16b1c03bf14b1845df3d3608acb9552 |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/UX-crossfate-s3-design-md-02.empty.html | 9c3fe8d9818ff8d08a402508eeaba2b45c857569 |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/UX-crossfate-s3-design-md-02.error.html | 1880f194d1a79488a4063630cab7ced261a05e7b |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/UX-crossfate-s3-design-md-02.loading.html | 3d940ae5fef6864d4cf5973a7a9eeaec1547cf72 |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/UX-crossfate-s3-design-md-02.offline.html | 07b04a41cb800ffd4419ec7a60b4be12753a5f4a |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/UX-crossfate-s3-design-md-02.wide-dark.html | 486fa2444a3c98fb8b8237d3d0e545b80537f5b6 |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/UX-crossfate-s3-design-md-02.wide.html | 81fa47276691e365d27fbb499988f8617bbeff7f |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/UX-crossfate-s3-design-md-03.dark.html | b7c9ef0e8e2ac991cae88fa59167a63d758331c1 |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/UX-crossfate-s3-design-md-03.default.html | e81c6ee4fcdc00673b71cb69587e93668fe105c4 |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/UX-crossfate-s3-design-md-03.error.html | 9f1c4eb969e9301b11ce23b685ae17f50294492a |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/UX-crossfate-s3-design-md-03.legacy.html | aed1d7db414d1fbf60a43daaa1213c840e568877 |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/UX-crossfate-s3-design-md-03.loading.html | 43aef1e20637622bd68a912df0b22d381a630319 |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/UX-crossfate-s3-design-md-03.wide-dark.html | dcada5676394bee4ad786ca59b689bef86d59ec6 |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/UX-crossfate-s3-design-md-03.wide.html | 25f46ec29fc49ddb768841e57a00bdd9d1e3ee6c |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/raw/s3dm-01-desktop-2.html | befd9b13c924e0fc06e8be036c71b00c79ed2621 |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/raw/s3dm-01-desktop-2.png | 77729f8e11710efa2a973e76a153213da499d3a0 |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/raw/s3dm-01-desktop.html | a4f1371b1c90aeeab966ae2b53284db3b3aee595 |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/raw/s3dm-01-desktop.png | 07c1beff4c8bcb110ed37ebcde10853b0ac263d5 |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/raw/s3dm-01-desktop.response.json | 33a5030574c77c8b666d3c4cd3c440b7ca81c879 |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/raw/s3dm-01-mobile.html | ce3e38ad3e7e809e9ee690e4ae1798b39c3bf8fc |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/raw/s3dm-01-mobile.png | da03862ef55e7d11b17e309882dfc9e7de87c1d2 |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/raw/s3dm-01-mobile.response.json | ad6ad1f6d79a54c394e513abe262fb9a32cfe017 |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/raw/s3dm-01-var-1.html | 1125a5230f820c28dbcdd55b1e663268a8941430 |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/raw/s3dm-01-var-1.png | 44ab57e152c7989cfbdf30c9ff99ffd1ee1b66ca |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/raw/s3dm-01-var-2.html | 4285d098c31cf991bd003bda8a7903a00e27d049 |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/raw/s3dm-01-var-2.png | 5f286268f17c78bb3dca4d6d9ecfdfc69150363f |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/raw/s3dm-01-var.response.json | 2e2139073d0316f40e98286483983e8020356d45 |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/raw/s3dm-02-mobile.html | 907b7289dd594a3416dbfca6efd0639c9f331f91 |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/raw/s3dm-02-mobile.png | 0c3e405b27397090f366a5ebd873aa5cd570c05e |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/raw/s3dm-02-mobile.response.json | 4bceebadf511cfa33e60c7fef61fdb0cb247a486 |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/raw/s3dm-03-mobile.html | 347fa2251e4ea9c6a2c3a3caa70c4bec85864dfd |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/raw/s3dm-03-mobile.png | cedd175596ed07a35d5a369487f2ef2c979d4585 |
| epics/crossfate-s3-design-md/ux/screens/source/stitch/raw/s3dm-03-mobile.response.json | 7a3367edd714a724ab6a347dca487dfe6513704e |

## 4. UX 요지

승인된 S3 묶음의 화면 명세·UX Key 레지스트리·UXDR·프로젝트 DESIGN.md 에서 원문을 옮긴 사본이다. S4b 워커는 Product 를 읽지 못하므로 UI 배치와 요소를 이 절과 대조하고 화면 batch 는 DESIGN.md 사본을 프로젝트 DESIGN.md 로 쓴다. 정본은 출처 파일이고 인용 줄(`> `)은 원문 그대로다. 발췌 하나는 30줄에서 자른다.

### 4.1 UX-crossfate-s3-design-md-01 첫 화면

- 출처: `epics/crossfate-s3-design-md/ux/screens/UX-crossfate-s3-design-md-01.md` (승인 blob `6bd371284c1830de609165b02aed1271fbebe126`)
- decided-by: UXDR-0073
- `na:` 상태: loading, empty, error, offline

상태별 명세 `default` 원문:

> 위 1절 배치다. 밝은 판은 기기 밝기 설정이 light 이거나 설정을 모를 때 그린다(`.default.html`, 폭 1280 은 `.wide.html`). 어두운 판은 dark 일 때 그린다(`.dark.html`, `.wide-dark.html`). 두 판은 배치·문구·링크가 같고 색만 다르다.
>
> - 동의 띠가 떠 있으면 아래 막대 위에 붙는다. 수락 버튼은 `data-sdlc-consent="accept"` 로 배포 전과 같다.
> - 화면이 그려지면 분석 쿠키에 동의한 방문자에게 `home_view` 를 새 `layout` 값으로 한 번 보낸다. 값 이름은 S3 지표 이벤트 명세가 정한다.
> - 진입 조각을 누르면 `home_card_click`(`card`=`personal`·`group`·`match`)을 한 번 보내고 이동한다. 새 기능 입구와 뽑기 입구는 이 이벤트를 보내지 않는다. 매개변수에 생년월일 값을 싣지 않는다.
> - 375px 폭에서 끝까지 내려도 가로 넘침이 없다. 글이 1.5배로 길어지면 조각이 아래로 늘어난다. 버튼은 줄을 바꾸지 않는 자리라 말줄임 없이 폭 안에 들게 짧은 문구만 둔다(AC-crossfate-s3-design-md-002).

상태별 명세 `dark` 원문:

> 어두운 판(`.dark.html`·`.wide-dark.html`)에서 바뀌는 것:
>
> - 바탕은 `kr-ottchil`, 글자는 `kr-mosi`, 보조 글자는 `kr-mosi-muted` 다.
> - 주인공 조각은 `kr-najeon-hero` 다.
> - 그룹·궁합 조각은 `kr-ottchil-raised`·`kr-jjok-night` 다.
> - 개인 운세 조각은 두 판 모두 `kr-hongwha` 채움이다.
> - 솔기는 `kr-seam-night` 이고 모시 결은 `kr-ink-muted` 올이다.
>
> 대비는 DESIGN.md 「한국 판 다크 쌍」 표의 값을 따른다(AC-crossfate-s3-design-md-001).

보이는 문구 절 원문:

> | 자리 | 문구 |
> |---|---|
> | 서비스 이름(머리줄·폭 1280 서랍) | 교차운세 |
> | 지금 언어 | 한국어 |
> | 영어로 | English |
> | 제목 | 생년월일로 보는 내 성격, 연애, 돈 이야기 |
> | 한 문장 | 사주, 서양 점성술, 수비학, 태국 점성술을 한 번에 겹쳐 봐요 |
> | 개인 조각 이름 | 개인 운세 |
> | 개인 조각 설명 | 성격부터 연애·일·돈까지 무료로 봐요 |
> | 그룹 조각 이름 | 그룹 운세 |
> | 그룹 조각 설명 | 동료와 초대 링크 하나로 함께 봐요 |
> | 궁합 조각 이름 | 궁합 |
> | 궁합 조각 설명 | 둘이서 봐요. 상대는 링크로 생년월일만 넣어요 |
> | 새 기능 이름(시안) | 2027 신년 운세 |
> | 새 기능 설명(시안) | 토정비결과 띠·삼재로 올해를 봐요 |
> | 뽑기 그림 대체 텍스트 | 윗구멍으로 산가지 하나가 나온 나무 산통 |
> | 뽑기 안내 | 생년월일 없이, 폰을 흔들어 하루 세 번 뽑는 오늘의 운세도 있어요. |
> | 뽑기 입구 | 흔들어 오늘의 운세 뽑기 |
> | 해설 버튼 | 해설 글 모음 보기 |
> | 유형 버튼 | 32가지 유형 모두 보기 |
> | 비교 제목 | 같이 보면 뭐가 달라지나요 |
> | 비교 문단 | 사주가 못 보는 건 별자리가 채워요. 별자리가 못 보는 건 사주가 채워요. |
> | 체계 제목 | 무엇으로 보나요 |
> | 체계 안내 | 네 가지 모두 생년월일로 계산해요. |
> | 사주 이름 | 사주 |
> | 사주 설명 | 태어난 해·달·날·시 네 기둥으로 봐요 |
> | 서양 점성술 이름 | 서양 점성술 |
> | 서양 점성술 설명 | 태어난 날 해가 지나던 별자리로 봐요 |
> | 수비학 이름 | 수비학 |
> | 수비학 설명 | 생년월일 숫자를 더해 나온 수로 봐요 |
> | 태국 점성술 이름 | 태국 점성술 |
> | 태국 점성술 설명 | 태어난 요일과 그날의 색으로 봐요 |
> | 체계 링크 | 사주 자세히 보기 / 서양 점성술 자세히 보기 / 수비학 자세히 보기 / 태국 점성술 자세히 보기 |
> | 체계 맺음 | 넷이 같은 말을 하면 확실한 성향이에요 |
> | 궁합 제목 | 연인 궁합도 볼 수 있어요 |
> | 궁합 문단 | 링크를 보내면 상대는 생년월일만 넣으면 돼요. 둘이 어디서 잘 맞고 어디서 부딪히는지 함께 볼 수 있어요. |
> | 질문 제목 | 자주 묻는 질문 |
> | 질문 | 운영 화면의 문답 그대로 넣고, 답 안에서 가격·「결제」·「환불」 이 든 문장만 뺀다. 시안은 첫 문답 「정말 무료인가요?」 / 「네. 모든 풀이를 무료로 볼 수 있어요.」 만 펼쳐 그렸다 |
> | 아래 링크 | 무료로 내 운세 보기 |
> | 바닥 링크 | 처음으로 / 무료로 내 운세 보기 / 이용약관 / 개인정보처리방침 / 취소 정책 / 사업자 정보 확인 |
> | 내비게이션 | 처음으로 / 내 운세 / 오늘의 뽑기 / 해설 글 / 유형 |
>
> - 폭 1280 시안의 파란 가로선과 「폭 1280 첫 화면(높이 800)은 이 선 위」 는 시안 표시라 구현에 넣지 않는다.
> - 시안 바닥에는 문의 메일 링크를 그리지 않았다. 구현은 배포 전 바닥의 문의 메일 링크를 같은 대상으로 남긴다.
> - 영어 판(`/en`)은 운영 중인 영어 문구를 같은 자리에 넣는다. 영어 판도 같은 규칙(가격·결제·환불 문구 없음)을 따른다.

| UXKEY | 설명 |
|---|---|
| uxkey:ux.home_first_screen_ac.01.service_name | 서비스 이름 |
| uxkey:ux.crossfate_s3_design_md.01.lang_current | 지금 언어 |
| uxkey:ux.crossfate_s3_design_md.01.lang_en | 영어로 |
| uxkey:ux.epic_20261102.01.intro_title | 제목 |
| uxkey:ux.crossfate_s3_design_md.01.lead | 한 문장 |
| uxkey:ux.epic_20261102.01.card_list | 진입 조각 목록 |
| uxkey:ux.epic_20261102.01.card_personal | 개인 운세 조각 |
| uxkey:ux.epic_20261102.01.card_personal_name | 개인 조각 이름 |
| uxkey:ux.epic_20261102.01.card_personal_desc | 개인 조각 설명 |
| uxkey:ux.epic_20261102.01.card_group | 그룹 운세 조각 |
| uxkey:ux.epic_20261102.01.card_group_name | 그룹 조각 이름 |
| uxkey:ux.epic_20261102.01.card_group_desc | 그룹 조각 설명 |
| uxkey:ux.epic_20261102.01.card_match | 궁합 조각 |
| uxkey:ux.epic_20261102.01.card_match_name | 궁합 조각 이름 |
| uxkey:ux.epic_20261102.01.card_match_desc | 궁합 조각 설명 |
| uxkey:ux.crossfate_s3_design_md.01.feature_list | 새 기능 입구 목록 |
| uxkey:ux.crossfate_s3_design_md.01.feature_newyear | 신년 운세 입구 |
| uxkey:ux.crossfate_s3_design_md.01.feature_newyear_name | 신년 운세 이름 |
| uxkey:ux.crossfate_s3_design_md.01.feature_newyear_desc | 신년 운세 설명 |
| uxkey:ux.ko_omikuji_2026_11.01.omikuji_entry_lead | 뽑기 안내 |
| uxkey:ux.ko_omikuji_2026_11.01.omikuji_entry | 뽑기 입구 |
| uxkey:ux.crossfate_s3_design_md.01.guides_link | 해설 버튼 |
| uxkey:ux.crossfate_s3_design_md.01.types_link | 유형 버튼 |
| uxkey:ux.home_first_screen_ac.01.systems | 네 체계 목록 |
| uxkey:ux.home_first_screen_ac.01.system_saju | 사주 조각 |
| uxkey:ux.home_first_screen_ac.01.system_saju_name | 사주 이름 |
| uxkey:ux.home_first_screen_ac.01.system_saju_desc | 사주 설명 |
| uxkey:ux.home_first_screen_ac.01.system_western | 서양 점성술 조각 |
| uxkey:ux.home_first_screen_ac.01.system_western_name | 서양 점성술 이름 |
| uxkey:ux.home_first_screen_ac.01.system_western_desc | 서양 점성술 설명 |
| uxkey:ux.home_first_screen_ac.01.system_numerology | 수비학 조각 |
| uxkey:ux.home_first_screen_ac.01.system_numerology_name | 수비학 이름 |
| uxkey:ux.home_first_screen_ac.01.system_numerology_desc | 수비학 설명 |
| uxkey:ux.home_first_screen_ac.01.system_thai | 태국 점성술 조각 |
| uxkey:ux.home_first_screen_ac.01.system_thai_name | 태국 점성술 이름 |
| uxkey:ux.home_first_screen_ac.01.system_thai_desc | 태국 점성술 설명 |
| uxkey:ux.home_first_screen_ac.01.agree_notice | 체계 맺음 |

### 4.2 UX-crossfate-s3-design-md-02 뽑기 화면

- 출처: `epics/crossfate-s3-design-md/ux/screens/UX-crossfate-s3-design-md-02.md` (승인 blob `09f11ec7758fae3b3d5ac9e813ec39aae7f1e92a`)
- decided-by: UXDR-0073

상태별 명세 `default` 원문:

> 위 1절 배치다. 밝은 판은 기기 밝기 설정이 light 이거나 설정을 모를 때 그린다(`.default.html`, 폭 1280 은 `.wide.html`).
>
> - 장면이 준비되면 산통 장면이 그려지고 분석 쿠키에 동의한 방문자에게 `omikuji_render` 를 한 번 보낸다(판이 정해질 때 한 번).
> - 「흔들기 시작」 을 누르면 기기가 움직임 센서 권한을 묻는다. 허락하면 흔든 만큼 게이지가 찬다. 막대가 나올 때 딸깍 소리와 진동이 난다.
> - 「꾹 눌러서 뽑기」 를 누르고 있으면 흔들기와 같은 속도로 게이지가 찬다. 손을 떼면 그 자리에서 멈춘다.
> - 게이지가 100% 가 되면 산통이 뒤집히고 윗구멍으로 산가지 하나가 나온다. 막대 위에 번호 줄 「산가지 17번」(시안 값, 실제는 발급 번호)이 뜨고 결과 화면으로 넘어간다(AC-crossfate-s3-design-md-005).
> - 산가지는 통 윗구멍으로만 나온다. 다른 산가지가 통 벽을 뚫고 밖으로 빠지지 않는다(강체 판·용수철 판 모두, AC-crossfate-s3-design-md-006).
> - 센서를 쓸 수 없거나 권한을 거부하면 권한 안내 자리에 센서 거부 안내를 보이고 「꾹 눌러서 뽑기」 로 이어 뽑는다.
> - WebGL 이 없거나 동작 줄이기가 켜져 있으면 같은 칸에 산통 정지 그림(`references/korean-3d-kit/render/santong.webp`)을 대체 텍스트와 함께 둔다. 안내·게이지·두 버튼은 그대로 보이고 뽑기가 결과 화면까지 이어진다(AC-crossfate-s3-design-md-006).
> - 375px 폭에서 가로 넘침이 없다. 글이 1.5배로 길어지면 조각이 아래로 늘어나고 버튼 글은 폭 안에 든다(AC-crossfate-s3-design-md-002).

상태별 명세 `loading` 원문:

> `.loading.html`. 게이지가 다 차서 서버에 뽑기를 받으러 간 동안이다. 게이지는 100% 로 차 있다. 「흔들기 시작」 은 누를 수 없는 꼴(`aria-disabled`)이 되고 그 위에 기다림 줄이 `role="status"` 로 뜬다. 기다림 로띠는 두지 않는다. 결과는 서버가 바로 주고 1초 넘게 걸리면 이 줄만 보인다.

상태별 명세 `empty` 원문:

> `.empty.html`. 오늘 뽑기 세 번을 다 쓴 때다. 칩은 「오늘 남은 뽑기 0번」 이 된다. 조절 조각 자리에 다 썼다는 안내와 채운 버튼 「오늘 마지막 결과 다시 보기」 를 둔다. 이 버튼은 오늘 마지막 결과 화면으로 간다. 게이지와 두 뽑기 버튼, 대안 조각은 그리지 않는다. 산통은 정지한 장면으로 남는다.

상태별 명세 `error` 원문:

> `.error.html`. 서버가 뽑기를 주지 못했을 때다. 조절 조각 자리에 경고 아이콘과 실패 안내(`role="alert"`)와 채운 버튼 「다시 시도」 를 둔다. 남은 횟수는 줄지 않는다(칩 「오늘 남은 뽑기 3번」 그대로). 「다시 시도」 를 누르면 게이지가 빈 기본 상태로 돌아간다.

상태별 명세 `offline` 원문:

> `.offline.html`. 연결이 끊겨 뽑기를 받지 못했을 때다. 배치는 error 와 같고 안내 문구만 연결 끊김을 말한다. 「다시 시도」 를 누르면 연결이 돌아왔을 때 기본 상태로 돌아간다.

상태별 명세 `dark` 원문:

> 어두운 판(`.dark.html`·`.wide-dark.html`)에서 바뀌는 것:
>
> - 바탕은 `kr-ottchil`, 글자는 `kr-mosi`, 보조 글자는 `kr-mosi-muted` 다.
> - 장면 가운데 칸은 `kr-mosi-muted` 이고 옆 조각은 `kr-jjok-night`·`kr-ssuk-night` 이다.
> - 조절·대안 조각은 `kr-ottchil-raised`·`kr-jjok-night` 이다.
> - 「흔들기 시작」 은 두 판 모두 `kr-hongwha` 채움이다.
> - 솔기는 `kr-seam-night` 이다.
>
> 배치·문구는 밝은 판과 같다. 대비는 DESIGN.md 「한국 판 다크 쌍」 표의 값을 따른다(AC-crossfate-s3-design-md-001).

보이는 문구 절 원문:

> | 자리 | 문구 |
> |---|---|
> | 화면 이름(머리줄) | 오늘의 뽑기 |
> | 뒤로 가기 이름 | 처음으로 |
> | 지금 언어 | 한국어 |
> | 영어로 | English |
> | 제목 | 흔들어 뽑는 오늘의 운세 |
> | 남은 횟수 | 오늘 남은 뽑기 3번 |
> | 남은 횟수(empty) | 오늘 남은 뽑기 0번 |
> | 산통 대체 텍스트 | 윗구멍으로 산가지 하나가 나온 나무 산통 |
> | 번호 줄(시안 값) | 산가지 17번 |
> | 소원 안내 | 소원을 마음속으로 빌며 흔들어 주세요 |
> | 게이지 라벨 | 흔들기 게이지 |
> | 주 버튼 | 흔들기 시작 |
> | 흔들기 안내 | 폰을 흔들어 게이지를 채워 주세요 |
> | 센서 권한 안내 | 흔들기 시작을 누르면 휴대폰이 움직임 센서를 써도 되는지 물어요. 센서 값은 이 기기 밖으로 보내지 않아요. |
> | 센서 거부 안내 | 움직임 센서를 쓸 수 없어요. 아래 버튼을 누르고 있어도 똑같이 뽑을 수 있어요. |
> | 꾹 누르기 안내 | 흔들기 어렵다면 아래 버튼을 게이지가 찰 때까지 누르고 있어 주세요. |
> | 꾹 누르기 버튼 | 꾹 눌러서 뽑기 |
> | 소리 안내 | 막대가 나올 때 딸깍, 번호가 보일 때 열리는 소리가 나요. |
> | 기다림(loading) | 뽑기를 받는 중이에요 |
> | 다 씀(empty) | 오늘 뽑기 세 번을 모두 썼어요. 다음 뽑기는 한국 시간 내일 0시부터 할 수 있어요. |
> | 마지막 결과(empty) | 오늘 마지막 결과 다시 보기 |
> | 실패(error) | 뽑기를 받지 못했어요. 남은 횟수는 그대로예요. |
> | 실패(offline) | 인터넷 연결이 끊겨 뽑기를 받지 못했어요. 남은 횟수는 그대로예요. |
> | 다시 시도(error·offline) | 다시 시도 |
> | 소개 | 하루 세 번, 산통을 흔들어 대길부터 대흉까지 열 등급 가운데 하나를 뽑아요. 결과는 등급 그림과 시조 한 수, 소망부터 건강까지 열 항목 풀이로 보여 드려요. |
> | 바닥 글 | 재미로 보는 운세예요. 중요한 결정은 스스로 판단해 주세요. |
> | 내비게이션 | 처음으로 / 내 운세 / 오늘의 뽑기 / 해설 글 / 유형 |
>
> - 남은 횟수 칩과 번호 줄의 숫자는 시안 값이다. 구현은 서버가 준 남은 횟수와 발급 번호를 넣는다.
> - 소원 안내는 앞 증분(epic-20261220-i2)의 「바라는 일을 …」 을 이 판에서 「소원을 …」 으로 바꿨다. 결과 화면 「소망」 항목과 말이 겹치지 않고 방문자가 흔히 쓰는 말이다.
> - 폭 1280 시안의 파란 가로선과 「폭 1280 첫 화면(높이 800)은 이 선 위」 는 시안 표시라 구현에 넣지 않는다.
> - 영어 판 뽑기 화면은 이 증분 범위 밖이다(spec 6절). 「English」 링크는 영어 첫 화면(`/en`)을 가리킨다.

| UXKEY | 설명 |
|---|---|
| uxkey:ux.crossfate_s3_design_md.02.lang_current | 지금 언어 |
| uxkey:ux.crossfate_s3_design_md.02.lang_en | 영어로 |
| uxkey:ux.omikuji_draw.01.page_title | 제목 |
| uxkey:ux.omikuji_draw.01.remaining | 남은 횟수 |
| uxkey:ux.crossfate_s3_design_md.02.scene_frame | 산통 장면 조각 |
| uxkey:ux.three_js_bucket.01.bucket_slot | 장면 칸 |
| uxkey:ux.epic_20261220.01.box_scene | 산통 장면 |
| uxkey:ux.epic_20261220.01.fallback_box | 산통 정지 그림 |
| uxkey:ux.epic_20261220.01.stick_number | 번호 줄 |
| uxkey:ux.omikuji_draw.01.wish_hint | 소원 안내 |
| uxkey:ux.omikuji_draw.01.gauge | 게이지 |
| uxkey:ux.omikuji_draw.01.shake_start | 흔들기 시작 |
| uxkey:ux.omikuji_draw.01.shake_prompt | 흔들기 안내 |
| uxkey:ux.omikuji_draw.01.permission_note | 센서 권한 안내 |
| uxkey:ux.omikuji_draw.01.denied_notice | 센서 거부 안내 |
| uxkey:ux.omikuji_draw.01.alt_hint | 꾹 누르기 안내 |
| uxkey:ux.omikuji_draw.01.hold_button | 꾹 눌러서 뽑기 |
| uxkey:ux.omikuji_shake_sound_haptics.01.feedback_note | 소리 안내 |
| uxkey:ux.omikuji_draw.01.waiting_message | 기다림 |
| uxkey:ux.omikuji_draw.01.exhausted_message | 다 씀 안내 |
| uxkey:ux.omikuji_draw.01.last_result_link | 마지막 결과 |
| uxkey:ux.omikuji_draw.01.fail_message | 실패 안내 |
| uxkey:ux.omikuji_draw.01.retry_button | 다시 시도 |
| uxkey:ux.epic_20261220.01.notice | 바닥 글 |

### 4.3 UX-crossfate-s3-design-md-03 뽑기 결과 화면

- 출처: `epics/crossfate-s3-design-md/ux/screens/UX-crossfate-s3-design-md-03.md` (승인 blob `fa889df3cdc78f45e065871d4a3c489c45ad552c`)
- decided-by: UXDR-0073
- `na:` 상태: empty, offline

상태별 명세 `default` 원문:

> 위 1절 배치다. 시안은 대길 예시 결과(산가지 17번, 오늘 첫 번째 뽑기)다. 밝은 판은 기기 밝기 설정이 light 이거나 설정을 모를 때 그린다(`.default.html`, 폭 1280 은 `.wide.html`).
>
> - 결과 화면이 처음 그려지면 분석 쿠키에 동의한 방문자에게 `omikuji_draw` 를 한 번 보낸다.
> - 다시 뽑기 버튼의 남은 횟수는 서버 값이다. 남은 뽑기가 0 이면 이 버튼 대신 「다음 뽑기는 한국 시간 내일 0시부터 할 수 있어요.」 를 둔다. 문구는 뽑기 화면 empty 와 같다.
> - 375px 폭에서 가로 넘침이 없다. 항목 문구가 1.5배로 길어지면 줄을 바꿔 조각이 아래로 늘어난다(AC-crossfate-s3-design-md-002).

상태별 명세 `loading` 원문:

> `.loading.html`. 결과를 받기 전 1초 넘게 걸릴 때다. 등급 조각·시조 조각·항목 줄 자리에 `kr-skeleton` 뼈대 줄을 두고 화면 읽기 프로그램에는 `role="status"` 로 기다림 문구를 읽힌다. 움직이는 그림은 두지 않는다.

상태별 명세 `error` 원문:

> `.error.html`. 결과를 열지 못했을 때다. 조각보 빈 조각 넷 아래 한 조각에 경고 아이콘과 실패 안내(`role="alert"`)를 둔다. 그 아래 남은 횟수가 그대로라는 한 줄, 채운 버튼 「다시 열기」, 테두리 버튼 「뽑기 화면으로 가기」 를 둔다.

상태별 명세 `legacy` 원문:

> `.legacy.html`. epic-20261220-i2 전에 발급된 결과를 다시 열 때다. 틀은 default 와 같고 내용은 처음 받은 글 그대로다(AC-crossfate-s3-design-md-007).
>
> - 오늘 몇 번째 뽑기 대신 뽑은 날짜를 적는다.
> - 시조와 항목은 옛 글 그대로다. 항목 머리는 「여덟 항목 풀이」 이고 소원·기다리는 사람·잃은 물건·여행·장사·학업·연애·건강 여덟 줄이다. 옛 시조의 「육각 상자」 같은 말도 고치지 않는다. 처음 받은 글이기 때문이다.
> - 등급 이름은 발급 때 이름 그대로다.

상태별 명세 `dark` 원문:

> 어두운 판(`.dark.html`·`.wide-dark.html`)에서 바뀌는 것:
>
> - 바탕은 `kr-ottchil`, 글자는 `kr-mosi`, 보조 글자는 `kr-mosi-muted` 다.
> - 조각은 `kr-ottchil-raised`·`kr-jjok-night`·`kr-ssuk-night` 이다.
> - 낙관 테두리는 `kr-jagae-pink` 다.
> - 「생년월일로 교차운세 보기」 는 두 판 모두 `kr-hongwha` 채움이다.
> - 솔기는 `kr-seam-night` 이다.
>
> 배치·문구는 밝은 판과 같다. 대비는 DESIGN.md 「한국 판 다크 쌍」 표의 값을 따른다(AC-crossfate-s3-design-md-001).

보이는 문구 절 원문:

> | 자리 | 문구 |
> |---|---|
> | 화면 이름(머리줄) | 뽑기 결과 |
> | 뒤로 가기 이름 | 뽑기 화면으로 |
> | 지금 언어 | 한국어 |
> | 영어로 | English |
> | 산가지 번호 줄(시안 값) | 산가지 17번 |
> | 몇 번째 뽑기(시안 값) | 오늘 첫 번째 뽑기 |
> | 등급 그림 대체 텍스트(대길) | 대길 그림: 조각보 하늘 아래 산마루 위로 해가 떠오르는 그림 |
> | 등급 이름(시안 값) | 대길 |
> | 등급 한자(시안 값) | 大吉 |
> | 시조 라벨 | 시조 한 수 |
> | 시조 초장(대길 예시) | 동녘 하늘 붉은 해가 산마루에 올라서니 |
> | 시조 중장(대길 예시) | 묵은 근심 풀려 가고 새 길이 환하도다 |
> | 시조 종장(대길 예시) | 오늘은 망설임 없이 한 걸음 내딛어라 |
> | 항목 머리 | 열 항목 풀이 |
> | 항목 이름 | 소망 / 재물 / 인연 / 귀인 / 학업 / 출행 / 이사 / 실물 / 구설 / 건강 |
> | 소망(대길) | 바라던 일이 문 앞까지 와 있어요. 오늘 한 걸음 먼저 다가가 보세요. |
> | 재물(대길) | 꾸준히 모은 것이 불어나는 때예요. 지금 하던 방식을 이어 가세요. |
> | 인연(대길) | 마음을 전하기 좋은 날이에요. 짧은 말 한마디로 먼저 시작해 보세요. |
> | 귀인(대길) | 반가운 사람이 도움을 들고 와요. 먼저 안부를 건네 보세요. |
> | 학업(대길) | 미뤄 둔 공부가 잘 들어와요. 오늘 한 장만 더 넘겨 보세요. |
> | 출행(대길) | 길을 나서기 좋은 때예요. 가까운 곳부터 가볍게 다녀오세요. |
> | 이사(대길) | 새 자리가 마음에 맞게 풀려요. 살 곳의 둘레를 한 번 더 걸어 보세요. |
> | 실물(대길) | 늘 두던 자리 가까이에서 나와요. 가방 안쪽을 다시 살펴보세요. |
> | 구설(대길) | 오해가 있어도 곧 풀려요. 서두르지 말고 이야기로 풀어 보세요. |
> | 건강(대길) | 몸이 가벼운 날이에요. 물을 자주 마시고 일찍 쉬어 보세요. |
> | 본편 안내 | 생년월일을 넣으면 사주, 서양 점성술, 수비학, 태국 점성술 네 가지 풀이를 겹친 내 운세를 볼 수 있어요. 모든 풀이를 무료로 볼 수 있어요. |
> | 본편 버튼 | 생년월일로 교차운세 보기 |
> | 저장 버튼 | 이미지로 저장 |
> | 저장 안내 | 이미지에는 등급, 그림, 시조, 항목 풀이 요약만 담겨요. 생년월일이나 소원은 담기지 않아요. |
> | 공유 제목 | 친구에게 뽑기 링크 보내기 |
> | 공유 주소 | crossfate.app/ko/omikuji?utm_source=omikuji_share |
> | 공유 버튼 | 공유 |
> | 복사 버튼 | 링크 복사 |
> | 다시 뽑기(시안 값) | 다시 뽑기(오늘 2번 남음) |
> | 다시 뽑기(legacy 시안 값) | 다시 뽑기(오늘 3번 남음) |
> | 바닥 글 | 재미로 보는 운세예요. 중요한 결정은 스스로 판단해 주세요. |
> | 기다림(loading, 화면 읽기) | 결과를 여는 중이에요 |
> | 실패(error) | 결과를 열지 못했어요. 잠시 뒤 다시 열어 주세요. |
> | 실패 보충(error) | 오늘 남은 뽑기 횟수는 그대로예요. |
> | 다시 열기(error) | 다시 열기 |
> | 뽑기로(error) | 뽑기 화면으로 가기 |
> | 뽑은 날(legacy 시안 값) | 12월 19일에 뽑은 결과 |
> | 옛 시조 초장(legacy 예시) | 육각 상자 흔든 손에 봄바람 먼저 닿고 |
> | 옛 시조 중장(legacy 예시) | 막대 끝 붉은 번호 반가이 웃는구나 |
> | 옛 시조 종장(legacy 예시) | 오늘은 품은 소원을 소리 내어 말하시라 |
> | 옛 항목 머리(legacy) | 여덟 항목 풀이 |
> | 옛 항목 이름(legacy, 이 순서) | 소원 / 기다리는 사람 / 잃은 물건 / 여행 / 장사 / 학업 / 연애 / 건강 |
> | 소원(legacy 예시) | 바라던 일이 가까이 와 있어요. 오늘 한 걸음 먼저 다가가 보세요. |
> | 기다리는 사람(legacy 예시) | 소식이 곧 와요. 먼저 안부를 건네면 더 빨라요. |
> | 잃은 물건(legacy 예시) | 늘 두던 자리 가까이에서 나와요. 가방 안쪽을 다시 살펴보세요. |
> | 여행(legacy 예시) | 떠나기 좋은 때예요. 가까운 곳부터 가볍게 다녀오세요. |
> | 장사(legacy 예시) | 꾸준히 해 온 일이 손님을 불러요. 지금 방식을 이어 가세요. |
> | 학업(legacy 예시) | 미뤄 둔 공부가 잘 들어와요. 오늘 한 장만 더 넘겨 보세요. |
> | 연애(legacy 예시) | 마음을 전하기 좋은 날이에요. 짧은 말 한마디로 시작해 보세요. |
> | 건강(legacy 예시) | 몸이 가벼운 날이에요. 물을 자주 마시고 일찍 쉬어 보세요. |
> | 내비게이션 | 처음으로 / 내 운세 / 오늘의 뽑기 / 해설 글 / 유형 |
>
> - 「시안 값」·「예시」 로 적은 줄은 발급 자료가 정한다. 구현은 서버 값을 그대로 넣고 이 표의 글을 박아 넣지 않는다(AC-crossfate-s3-design-md-007). 열 등급의 이름·한자·항목 문구의 정본은 epic-20261220-i2 spec 과 서버 자료다.
> - 등급 한자 낙관의 한자도 발급 등급에서 정한다(대흉이면 「大凶」).
> - 폭 1280 시안의 파란 가로선과 「폭 1280 첫 화면(높이 800)은 이 선 위」 는 시안 표시라 구현에 넣지 않는다.
> - 영어 판 결과 화면은 이 증분 범위 밖이다(spec 6절). 「English」 링크는 영어 첫 화면(`/en`)을 가리킨다.

| UXKEY | 설명 |
|---|---|
| uxkey:ux.crossfate_s3_design_md.03.lang_current | 지금 언어 |
| uxkey:ux.crossfate_s3_design_md.03.lang_en | 영어로 |
| uxkey:ux.epic_20261220.02.stick_line | 산가지 번호 줄 |
| uxkey:ux.omikuji_draw.02.result_art | 등급 그림 |
| uxkey:ux.omikuji_draw.02.grade_name | 등급 이름 |
| uxkey:ux.epic_20261220.02.grade_hanja | 등급 한자 낙관 |
| uxkey:ux.omikuji_draw.02.sijo_chojang | 시조 초장 |
| uxkey:ux.omikuji_draw.02.sijo_jungjang | 시조 중장 |
| uxkey:ux.omikuji_draw.02.sijo_jongjang | 시조 종장 |
| uxkey:ux.epic_20261220.02.item_list | 항목 목록 |
| uxkey:ux.epic_20261220.02.item_wish | 소망 문구 |
| uxkey:ux.epic_20261220.02.item_business | 재물 문구 |
| uxkey:ux.epic_20261220.02.item_love | 인연 문구 |
| uxkey:ux.epic_20261220.02.item_waiting | 귀인 문구 |
| uxkey:ux.epic_20261220.02.item_study | 학업 문구 |
| uxkey:ux.epic_20261220.02.item_travel | 출행 문구 |
| uxkey:ux.epic_20261220_i2.02.item_move | 이사 문구 |
| uxkey:ux.epic_20261220.02.item_lost | 실물 문구 |
| uxkey:ux.epic_20261220_i2.02.item_gossip | 구설 문구 |
| uxkey:ux.epic_20261220.02.item_health | 건강 문구 |
| uxkey:ux.omikuji_draw.02.saju_cta | 본편 버튼 |
| uxkey:ux.omikuji_draw.02.save_image | 저장 버튼 |
| uxkey:ux.omikuji_draw.02.share_box | 공유 상자 |
| uxkey:ux.omikuji_draw.02.share_url | 공유 주소 |
| uxkey:ux.omikuji_draw.02.native_share | 공유 |
| uxkey:ux.omikuji_draw.02.copy_link | 링크 복사 |
| uxkey:ux.omikuji_draw.02.redraw | 다시 뽑기 |
| uxkey:ux.epic_20261220_i2.02.open_fail | 결과 열기 실패 |
| uxkey:ux.epic_20261220_i2.02.open_retry | 다시 열기 |
| uxkey:ux.epic_20261220_i2.02.back_to_draw | 뽑기 화면으로 가기 |

### 4.4 UXDR-0073: 조각보와 자개 체계(DESIGN.md v5)로 서비스 전체를 그리고 첫 화면·뽑기·뽑기 결과를 다시 짠다

- 출처: `decisions/uxdr/0073-jogakbo-najeon-service.md` (승인 blob `f7b452dba43e8f1aa6a59cf7c4f0ba077b5a24c9`)

Decision 절 원문:

> **결정**: Product DESIGN.md 를 v5 「조각보와 자개」 로 짠다. 밝은 판은 모시 조각보, 어두운 판은 옻칠 나전이다. 세 화면은 크기가 다른 네모 조각을 2px 솔기로 잇는 조각 판으로 다시 그리고 뽑기 상자를 한국 산통으로 바꾼다.
>
> 부연:
>
> - 색:
>   - 밝은 판 바탕은 창호지색 kr-changho, 조각은 새모시·연쪽·연치자·연쑥 네 물색이다. 글은 옻칠 kr-ottchil 과 kr-ink-muted 다.
>   - 어두운 판은 옻칠 바탕에 모시 글색이고 자개 kr-jagae 두 색은 주인공 판 양옆과 머리 띠에만 둔다.
>   - 주 행동은 홍화 kr-hongwha(#b8546a) 하나다. 채운 버튼은 화면마다 하나뿐이고 게이지 채움과 낙관 틀, 지금 언어 밑줄에만 같은 색을 쓴다.
>   - 형제 프로젝트 주 색과 OKLab 거리를 띄웠다(DESIGN.md 기본값 반증).
> - 서체: 제목은 Hahmlet, 본문·버튼은 Gothic A1, 둘 다 SIL OFL 1.1 이다.
> - 면:
>   - 조각은 반경 0, 버튼만 4px 다. 그림자를 쓰지 않는다.
>   - 조각 안쪽에 옅은 솔기 시접 선을 두르고(실물 RO-02) 면 질감은 모시 결을 9% 로 깐다(RO-04).
>   - 어두운 판 주인공은 끊음질 귀갑 띠다(RO-03).
> - 첫 화면(UX-crossfate-s3-design-md-01):
>   - 조각보 주인공에 서비스 이름과 한 문장, 개인 카드 하나를 채운 주 행동으로 둔다. 그룹·궁합 카드가 옆 조각으로 이어 세 카드가 390x844 첫 뷰에 든다.
>   - 열린 새 기능 입구를 가는 조각 줄로 둔다. 닫힌 기능 입구는 그리지 않는다.
>   - 가격·결제·환불 문구를 걷는다.
> - 뽑기 화면(UX-crossfate-s3-design-md-02):
>   - 산통 장면 판(kr-santong-stage)을 조각 틀 가운데 두고 안내·게이지·버튼을 장면 밖에 둔다. 장면 크기는 390 판 294×330, 1280 판 464×476 이다.
>   - 실시간 3D 는 이 장면 하나다. WebGL 이 없거나 동작 줄이기를 켜면 산통 정지 그림 santong.webp 로 물러선다.
>   - 흔들기 시작이 채운 주 버튼이고 꾹 눌러서 뽑기는 테두리 버튼이다.
> - 뽑기 결과 화면(UX-crossfate-s3-design-md-03):
>   - 산가지 꼬리표, 등급 그림, 등급 이름과 낙관 틀(RO-05), 시조 조각, 열 항목 조각, 본편 길(유일한 채운 버튼), 저장·공유, 다시 뽑기 순서로 둔다.
>   - 앞 증분 쪽지 판 결과는 같은 틀에 처음 받은 여덟 항목과 시조 그대로 그린다.
> - 폭 1280: 왼쪽 서랍 280 옆에 본문 920 을 두고 두 단(560|336)으로 나눈다. 머리줄과 본문은 왼쪽 기준선 304 에 맞춘다.
> - 언어 고르기: 화면마다 머리줄에 지금 언어(밑줄)와 다른 언어 보통 링크를 둔다.
> - 움직임:
>   - 결과 등급 그림만 로띠 GFX-02 를 1.2초 한 번 틀고 정지 그림 GFX-01 로 멈춘다.
>   - 첫 화면과 뽑기 화면에는 로띠를 두지 않는다. 까닭은 화면 명세 1절에 적었다.
> (원문 31줄 가운데 앞 30줄만 옮겼다. 나머지는 출처 파일에 있다)

### 4.5 프로젝트 DESIGN.md

- 출처: `DESIGN.md` (승인 blob `d99660b09f5e640c61c77ba922583ada84d5db70`)

원문:

> # crossfate DESIGN.md v5
>
> ## Overview
>
> 교차운세의 모든 화면은 「조각보와 자개」 한 벌로 그린다(v5, 2026-12-22, crossfate-s3-design-md). 밝은 판은 볕 드는 창에 건 홑겹 모시 조각보이고 어두운 판은 검은 옻칠 상에 자른 자개를 박은 나전이다. 화면 면을 크기가 다른 네모 조각으로 이어 나누고, 조각 사이 솔기를 겉으로 보이며, 색은 쪽·치자·쑥·홍화 같은 천연 염료와 자개 빛에서만 고른다. 세부 규칙은 아래 「한국 판」 절이 정본이다.
>
> - 대상은 휴대폰 웹(폭 390)과 데스크톱 웹(폭 1280)이다. 네이티브 앱이 아니다.
> - Material Design 3 는 폭 단계(compact·medium·expanded)와 내비 자리(막대·레일·서랍), 터치 대상 48, 상태 표시(누름·포커스·비활성) 규칙에만 쓴다. 둥근 카드·알약·톤 면·그림자 같은 M3 겉모습은 쓰지 않는다(questions.md 「방향 결정: 조각보와 자개」).
> - 뽑기 장면은 시제품(references/omikuji3d-proto-v2)의 흔들기·꾹 눌러 뽑기·뒤집기·막대 나오기 동작을 그대로 두고 상자만 korean-3d-kit 의 산통(santong)으로 바꾼다. 일본 신사 상자·쪽지·부적·도리이는 어느 화면에도 없다.
> - 아래 「색 역할」 의 M3 표와 「서체」 의 고운바탕·Noto Sans KR·나눔붓글씨는 v4 화면 코드를 옮기는 동안만 남긴 거둔 토큰이다. 새 화면과 새 코드는 「한국 판」 절의 kr-* 토큰만 쓴다.
>
> ## 색 역할
>
> v5 부터 서비스 전체의 색 역할은 아래 표다. 대비는 WCAG 2 상대 휘도로 손으로 계산한 값이다(본문 4.5:1, 큰 글자·경계·포커스 3:1 이상). 두 판의 짝과 대비 전부는 「한국 판 다크 쌍」 표에 있다.
>
> | 이름 | hex | 역할 | 짝 | 대비 |
> |---|---|---|---|---|
> | kr-hongwha | #b8546a | 주 행동(채운 버튼 하나, 게이지 채움, 낙관 도장, 지금 언어 밑줄) | on-primary #ffffff / kr-saemosi(경계) / kr-ottchil(경계) | 4.65:1 / 4.5:1 / 3.8:1 |
> | kr-changho | #e7e2d3 | 밝은 판 바탕 | kr-ottchil #1c1714 | 13.7:1 |
> | kr-saemosi | #fcfbf6 | 밝은 판 올린 면(읽기 조각) | kr-ottchil / kr-ink-muted #4f4640 | 17.1:1 / 8.9:1 |
> | kr-ottchil | #1c1714 | 밝은 판 전경, 어두운 판 바탕 | kr-saemosi / kr-mosi #efe6d8 | 17.1:1 / 14.4:1 |
> | kr-ink-muted | #4f4640 | 밝은 판 보조 전경 | kr-saemosi / kr-changho | 8.9:1 / 7.1:1 |
> | kr-seam-day | #9c8f78 | 밝은 판 경계(솔기) | kr-saemosi | 3.1:1 |
> | kr-ottchil-raised | #2a221d | 어두운 판 올린 면 | kr-mosi / kr-mosi-muted #c9bdab | 12.6:1 / 8.4:1 |
> | kr-jagae | #cfe0dc | 어두운 판 포커스·선택 조각 | kr-ottchil | 12.9:1 |
>
> 거둔 M3 색(v4 화면 코드를 옮기는 동안만 남긴다. 새 화면에 쓰지 않는다):
>
> | 이름 | hex | 역할 | 짝 | 대비 |
> |---|---|---|---|---|
> | background | #fff8f8 | 바탕 | on-surface #22191b | 16.4:1 |
> | surface-container-lowest | #ffffff | 올린 면(카드 안, 입력칸) | on-surface #22191b | 17.2:1 |
> | surface-container-highest | #e9dfe0 | 채운 카드·게이지 트랙 | on-surface-variant #524346 | 7.2:1 |
> | on-surface-variant | #524346 | 보조 전경 | background #fff8f8 | 8.9:1 |
> | primary | #9a3a52 | 옛 v4 채운 버튼(거둠) | on-primary #ffffff / background | 6.8:1 / 6.5:1 |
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
> v5 부터 모든 화면의 서체는 「한국 판 서체」 표의 두 가족이다. 제목·머리줄·읽는 글(총평·시조)은 Hahmlet, 본문·버튼·라벨은 Gothic A1, 낙관 한자 한 글자만 Noto Serif KR 이다(셋 다 SIL OFL 1.1, Google Fonts). 시조 세 줄은 붓글씨 흉내 대신 Hahmlet 400 kr-reading 19/32 로 쓴다. 아래 표는 v4 코드를 옮기는 동안만 남긴 거둔 서체다.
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
> 운영자가 「한국적인 표현을 극대화」 하라고 했다(2026-12-22, newyear-screens questions.md 셋째 절). 처음에는 신년 세 화면(newyear-screens)에만 걸었다. v5(2026-12-22, crossfate-s3-design-md)부터 이 절은 서비스 모든 화면에 건다. 위 절과 부딪히면 어느 화면에서든 이 절을 따른다. 위 절의 M3 토큰은 옮기는 동안 남은 코드만 쓰고, 폭 단계·내비 자리·터치 크기·상태 표시 규칙(「Layout」 절)은 그대로 쓴다.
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
> | kr-chija-mid | #e5c77e | 밝은 판 주인공 조각 옆의 중간 치자 조각(5차), 기다림 로띠 조각 | kr-ottchil | 10.8:1 |
>
> - 포커스: 모시·치자 위는 kr-ottchil 2px, 옻칠·쪽·쑥 위는 kr-jagae 2px, 둘 다 2px 띄운다.
> - 그림 자리 바탕은 kr-chija(머리 양·띠 동물) 또는 kr-mosi(옛 책)이다. 키트 그림의 회갈색 받침이 옻칠 위에서는 가장자리가 묻혀서 키트 그림을 kr-ottchil·kr-ottchil-raised 위에 바로 두지 않는다.
> - 4차부터 그림 자리 바탕은 판마다 아래 다크 쌍 표의 「주인공 조각」 과 「그림 받침 조각」 줄을 따른다. 어두운 판의 머리 양은 자개 주인공 조각 위, 띠 동물·옛 책은 kr-mosi-muted 판 위다.
> - 옛 색과 섞지 않는다: 어느 화면에서도 장미(#9a3a52)·나무 갈색(#7a4b32)·M3 면 색·고정 장면 색(scene-*)을 새로 쓰지 않는다. 흰색은 on-primary #ffffff 로 채운 버튼 글자에만 쓴다.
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
> | 주인공 조각 | kr-jogak-hero-day(가운데 kr-chija #d8b25a 한 장에 제목·양, 옆에 크기 다른 치자·대비 조각) + kr-ottchil 글자 | 8.8:1 | kr-najeon-hero(kr-ottchil 옻칠 바탕에 자개 조각을 박음, 5차) + kr-mosi 제목 / kr-mosi-muted 부제 | 14.4:1 / 9.6:1(글자는 옻칠 위에만, 자개 위에 글자를 두지 않는다) |
> | 물러나는 조각 | kr-yeonjjok #c9d6e0·kr-yeonchija #f0dfae·kr-yeonssuk #d3dbbf + kr-ottchil 글자 | 12.0:1 / 13.4:1 / 12.4:1 | kr-jjok-night #26303d·kr-ssuk-night #2e3424 + kr-mosi 글자 | 10.8:1 / 10.4:1 |
> | 그림 받침 조각 | kr-yeonchija(띠 동물), kr-saemosi(옛 책) | 장식 | kr-mosi-muted #c9bdab 판(띠 동물·옛 책, 키트 받침이 옻칠에 묻히지 않게) | 장식 |
> | 달 번호·칩 | kr-jjok #34506f | 8.0:1 | kr-jagae #cfe0dc | 11.4:1 |
> | 오류 | kr-somok #9b2f3f 글자·테두리 | 7.1:1 | kr-hongwha #b8546a 테두리 + kr-mosi 글자 | 경계 3.4:1, 글자 12.6:1 |
> | 채운 버튼 | kr-hongwha + #ffffff | 4.65:1, 경계 4.5:1(새모시 위)·3.6:1(창호 위) | 같음 | 4.65:1, 경계 3.4:1(옻칠 위 3.8:1) |
> | 보조 버튼 | 투명 + kr-ottchil 1.5px 테두리·글자 | 17.1:1 | 투명 + kr-mosi 1.5px 테두리·글자 | 12.6:1 |
> | 솔기 | kr-seam-day #9c8f78 2px(겹친 곳이 짙다) | 3.1:1, 장식 | kr-seam-night #120e0c 2px | 장식 |
> | 천 결(올) | kr-mosi-weave: kr-seam-day 0.4~0.6px 고르지 않은 올 opacity 0.09, 읽기 조각 0.05(5차) | 글자 뒤 대비를 4.5:1 아래로 내리지 않는다 | kr-ink-muted 고르지 않은 올 opacity 0.22, 읽기 조각 0.14(5차) | 같음 |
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
> - (5차에 거둠, 아래 「5차 나전 주인공 조각」 이 대신한다) 자개 주인공 조각(kr-jagae-hero, 어두운 판): 화면마다 한 곳, 주인공 조각 자리에만 둔다. kr-jagae 바탕에 kr-jagae-teal·kr-jagae-pink·kr-jagae-violet 세 빛을 비스듬히 번갈아 흐르게 깔고(전복 자개가 보는 각도에 따라 빛이 바뀌는 것, RO-11), 그 위에 귀갑 육각을 끊음질 조각처럼 1px kr-jagae-deep 선으로 나눈다. 움직이지 않는다. 다른 곳의 자개는 머리줄 아래 12px 띠 하나와 내비 선택 조각뿐이다.
> - (5차에 간격·굵기를 아래 「5차 천 결」 로 바꿈) 천 결: 읽기 조각과 물러나는 조각에 가는 가로·세로 올 선을 깐다(밝은 판 kr-seam-day opacity 0.14, 어두운 판 kr-ink-muted opacity 0.35, 간격 3px). 글자 뒤 결은 대비를 재는 바탕 색보다 1.1:1 넘게 벌리지 않는다. 주인공 조각에는 결을 깔지 않는다.
> - 겹친 솔기: 조각 사이 솔기 2px 는 판마다 조각보다 짙다(밝은 판 kr-seam-day, 어두운 판 kr-seam-night). 볕에 비친 조각보에서 겹친 솔기만 짙게 남는 것을 옮겼다(RO-10).
> - 5차 나전 주인공 조각(kr-najeon-hero, 어두운 판): 4차의 「자개 바탕 + 세 빛 그라데이션 + 육각 그물」 을 거둔다. 바탕은 검은 옻칠 kr-ottchil 그대로이고 그 위에 얇게 자른 자개 조각을 하나씩 박는다(RO-08). 양옆 가장자리에 귀갑 조각 두 줄(조각 24×20, 조각 사이 옻칠이 1.2px 드러남), 그 안쪽에 끊음질 상사 선 하나(1.5px, 6 끊고 1.5 띄움), 양 뒤에 여섯 쪽 귀갑 메달 하나(바깥 여섯 쪽 + 안쪽 여섯 쪽, 쪽 사이 옻칠 선). 조각마다 kr-jagae·kr-jagae-deep·kr-jagae-teal·kr-jagae-pink·kr-jagae-violet 가운데 하나를 opacity 0.78~1 로 달리 칠해 한 장 한 장 빛이 조금씩 다르다(RO-11). 그라데이션을 쓰지 않는다. 제목·부제는 자개가 없는 옻칠 위에 둔다. 메달 위 끝은 부제 아래 4px 이상 띄운다.
> - 5차 조각보 주인공 조각(kr-jogak-hero-day, 밝은 판): 4차의 「치자 네모 한 장」 을 거둔다. 가운데 kr-chija 한 장에 제목·부제·양을 두고 그 뒤는 고르게 비운다. 양옆에 크기가 다른 조각 셋씩(위아래 비율이 서로 엇갈리게) 이어 붙인다. 가까운 색(kr-yeonchija·kr-chija-mid)을 옆에 두고 대비 조각은 kr-yeonjjok·kr-yeonssuk 하나씩이다. 조각 안쪽 가장자리 3px 에 kr-seam-day opacity 0.28 띠를 깔아 홑겹 모시에 겹친 시접이 비치는 것을 옮겼다(RO-10). 옆 조각 폭은 폭 390 에서 44, 폭 1280 에서 64 다.
> - 5차 천 결(kr-mosi-weave): 4차의 3px 바둑판 결을 거둔다. 가로·세로 올을 0.4~0.6px 굵기로, 1.1~1.7px 사이로 고르지 않게 깔고 13.7px 마다 1.1px 굵은 마디(모시 올의 마디)를 하나 둔다. 읽기 조각은 opacity 를 반으로 낮춰 글 뒤에서는 거의 보이지 않는다.
> - 5차 책 칸(결과 화면 02): 총평 조각과 책 조각을 2:1 로 가르지 않는다. 책 칸을 그림 크기에 맞춘다(폭 390 은 1fr 104px·책 88, 폭 1280 은 1fr 176px·책 152). 총평이 넓어지고 책 칸이 비지 않는다.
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
> - (v5) 첫 화면 진입 조각(kr-entry-patch): 개인·그룹·궁합 셋은 같은 크기 카드 셋이 아니다. 개인 조각이 한 줄을 다 쓰고(주인공 다음으로 큰 조각) 홍화로 채운 화면의 유일한 주 행동이다. 그룹·궁합이 그 아래 한 줄을 1:1 로 나눈 모시·쪽 조각이다. 조각 전체가 링크 하나이고 조각 안에 다시 상자나 버튼을 그리지 않는다. 오른쪽 아래에 「보기」 글 대신 24 아이콘(chevron_right)을 두지 않는다. 조각 제목 kr-headline, 설명 kr-body.
> - (v5) 기능 입구 줄(kr-feature-entry): 열린 새 기능만 한 줄에 하나씩, 높이 56 조각. 닫힌 기능의 자리를 비워 두거나 「곧 열려요」 를 쓰지 않는다. 진입 조각 셋보다 작고 옅다(물러나는 조각).
> - (v5) 언어 고르기(kr-language-links): 국기·지구 아이콘·드롭다운 없이 열린 다른 언어 이름을 그 언어 글자로 쓴 보통 링크(`<a href hreflang>`)다. 지금 언어는 링크가 아닌 글자(700)에 홍화 2px 밑줄. 폭 390 은 머리줄 오른쪽, 폭 1280 은 본문 칸 머리줄(높이 72) 오른쪽 끝. 터치 대상 48.
> - (v5) 산통 장면 조각(kr-santong-stage): 뽑기 화면의 주인공 조각이다. 가운데 칸이 장면 자리이고 양옆에 크기가 다른 옆 조각 넷을 잇는다(폭 390 은 28px, 폭 1280 은 44px). 밝은 판 가운데 칸은 kr-saemosi, 옆 조각은 kr-yeonjjok·kr-yeonchija·kr-yeonssuk·kr-chija-mid 다. 어두운 판은 kr-mosi-muted 가운데 칸에 kr-jjok-night·kr-ssuk-night 옆 조각이다. 가운데 칸 아래 64 는 kr-changho 바닥 조각(2px 솔기)이다. 캔버스 자리는 미리 잡고(폭 390 294×330, 폭 1280 464×476) 그 자리를 벗어나 그리지 않는다. 3D 가 없을 때 같은 자리에 산통 정지 그림(santong.webp)을 둔다.
> - (v5) 게이지(kr-gauge): 모서리 0 인 12 높이 띠, 채움 홍화, 트랙은 kr-skeleton 에 1px 솔기. 띠 위에 「흔들기 게이지」 라벨(13px 700, 보조 전경)을 두고 채운 정도는 `role="progressbar"` 의 `aria-valuenow` 로 알린다. 숫자는 띠 옆에 따로 쓰지 않는다.
> - (v5) 산가지 번호 줄(kr-sangaji-tag): 결과 화면 등급 조각 맨 위 한 줄 「산가지 15번」. 쪽 1.5px 테두리 글 한 줄이다. 일본 쪽지의 세로 번호 띠·「第…番」 을 쓰지 않는다.
> - (v5) 등급 한자 낙관: 등급 이름 옆에 등급 한자(大吉 등)를 세로쓰기로 새긴 홍화 테 낙관 하나(폭 390 72, 폭 1280 96, 어두운 판은 kr-jagae-pink 테). 서화 끝에 찍는 인장처럼 결과 한 장에 하나만 둔다(RO-05).
> - (v5) 등급 그림(kr-grade-figure): 등급 이름 왼쪽 한 곳(정사각 152, 폭 1280 은 240). 해·달·산·물 네 조각 모양을 이은 조각보 그림이다. 길한 등급은 해가 뜬 치자 하늘, 흉한 등급은 해가 산 뒤에 반쯤 가린 쪽 하늘처럼 색과 해의 높이로만 가른다. 겁주는 번개·해골·붉은 경고 그림을 쓰지 않는다.
>
> ### 한국 판 움직임
>
> 5차(2026-12-22)에 로띠를 한 자리 넣는다(questions.md 다섯째 절). 시간 기준은 `design-motion.md` 를 따르고 easing 은 위 frontmatter `omitted: motion-easing` 대로 지어내지 않는다.
>
> | 자리 | 넣나 | 시작 | 길이·되풀이 | 정지 그림 | 까닭 |
> |---|---|---|---|---|---|
> | 결과 기다림(02 loading) | 넣는다(kr-lottie-wait, GFX-06) | 결과 보기를 누른 뒤 기다림 조각이 그려질 때 | 2.8초, 결과가 오기까지 이음매 없이 되풀이(첫 장면과 끝 장면이 모두 빈 판) | 조각 다섯이 다 이어진 장면 | 모시 조각이 날아와 솔기로 이어지는 것이 「운세를 펼치고 있어요」 와 맞고 기다림을 짧게 느끼게 한다. 결과가 오면 바로 멈추고 결과를 그린다 |
> | 결과가 열릴 때 낙관(02 default) | 로띠로 만들지 않는다. CSS 한 번 | 결과가 처음 그려질 때 한 번 | 0.4초, 되풀이 없음(scale 1.15→1, opacity 0→1) | 지금 낙관 그대로 | 끝 장면이 「未」 글자가 든 낙관이어야 하는데 로띠에 한자 글꼴을 싣지 않는다. 누르는 움직임은 크기·투명도뿐이라 CSS 로 된다 |
> | 보냈을 때 보자기 싸기(공유·복사) | 넣지 않는다 | — | — | — | 카카오톡 공유는 누르자마자 카카오 화면으로 넘어가 움직임이 보이지 않는다. 주소 복사는 「주소를 복사했어요」 를 바로 보여야 하고 보자기가 결과를 덮으면 결과를 막는다. 다음 증분에서 공유를 마친 뒤 돌아온 화면 자리로 다시 본다 |
>
> v5(crossfate-s3-design-md)에서 첫 화면·뽑기·뽑기 결과 세 화면을 같은 기준으로 다시 봤다.
>
> | 자리 | 넣나 | 시작 | 길이·되풀이 | 정지 그림 | 까닭 |
> |---|---|---|---|---|---|
> | 첫 화면 | 넣지 않는다 | — | — | — | 첫 뷰 안에서 진입 조각 셋을 바로 골라야 하는 화면이다. 움직임이 첫눈을 뺏으면 진입률(North Star)을 깎는다. 뽑기 입구의 산통도 정지 그림이다 |
> | 뽑기 화면 | 로띠를 넣지 않는다. 실시간 3D 산통 한 곳 | 장면이 준비되면 | 흔들기·누름에 따라 | santong.webp | 3D 장면 자체가 그 화면의 움직임 하나다. 로띠를 더하면 한 화면에 움직임 둘이 된다 |
> | 뽑기 결과 등급 그림 | 넣는다(GFX-02 「해 뜨기」) | 결과가 처음 그려질 때 한 번 | 1.2초, 되풀이 없음 | 끝 장면 SVG(GFX-01) | 뽑은 순간의 결과를 한 번 알리는 움직임이다. 글·항목은 처음부터 보이고 그림 자리만 움직인다 |
> | 뽑기 결과 기다림 | 넣지 않는다 | — | — | — | 결과는 서버가 바로 준다. 1초 넘게 기다리면 뼈대 줄만 둔다. 기다림 로띠(GFX-06)는 신년 결과에만 둔다 |
>
> - 한 화면에 동시에 도는 움직임은 하나다. 기다림 로띠가 도는 동안 다른 움직임이 없고 낙관 CSS 는 결과가 그려진 뒤에만 돈다.
> - 동작 줄이기(`prefers-reduced-motion: reduce`)이거나 로띠 재생기를 읽지 못하면 정지 그림을 보인다. 글·버튼·결과는 로띠를 기다리지 않는다.
> - 자개 빛은 움직이지 않는다(CSS 로 될 움직임도 이번에는 넣지 않는다).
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
> | 어두운 판 주인공(5차) | 파스텔 그라데이션 판 위 육각 그물은 홀로그램 스티커로 읽힌다(4차 시안, 운영자 지적) | 옻칠 바탕은 그대로 검게 두고 자개를 조각으로 박았다. 조각마다 빛이 조금씩 다르고 조각 사이로 옻칠이 보인다. 국립민속박물관 나전 칠 함의 귀갑 자개와 고려 나전 경전함의 0.3~0.8mm 조각에서 왔다(RO-08) |
> | 밝은 판 주인공(5차) | 큰 단색 네모 하나는 「색 카드」 다(4차 시안, 운영자 지적) | 크기 다른 치자 조각을 잇고 대비 조각 둘, 비치는 시접 띠를 더했다. 제목 뒤는 한 장으로 고르게 둔다(RO-07·RO-10) |
> | 천 결(5차) | 고른 3px 격자는 모눈종이로 읽힌다(운영자 지적) | 올 굵기·간격을 고르지 않게, 마디를 드문드문 두고 읽기 조각에서는 거의 안 보이게 낮췄다(RO-09) |
> | 움직임(5차) | 화면마다 로띠를 뿌리고 등장 효과를 거는 것이 요즘 앱 기본값이다 | 세 자리를 견줘 기다림 한 곳만 로띠, 낙관은 CSS 한 번, 보자기는 넣지 않았다. 동시에 도는 움직임은 하나다 |
> | 주 색·면(5차) | 형제 표(#6a2a8a·#0a6b57·#0b6e4f·#f0be00·#2347a8, 바탕 #eae4f2·#ffffff·#f3f6f4·#e3e6e8·#f4f6fa)와 다시 견줬다 | 주 행동 색을 바꾸지 않았다. 새 색은 kr-chija-mid #e5c77e 하나(조각 색)이고 형제 노랑 #f0be00 보다 채도가 낮은 황토빛이라 주 행동·버튼에 쓰지 않는다 |
> | 이름·그림 가림 시험(4차) | 서비스 이름과 양·띠 그림을 가리면 어느 나라 것인지 모르는 화면은 장식만 한국이다 | 가려도 남는 것: 크기가 다른 네모 조각과 겹쳐 짙은 솔기(조각보), 쪽·치자·쑥 물색, 옻칠 위 귀갑 자개, 함렛 한글 제목. 일본·중국 새해 화면에는 이 넷이 없다 |
> | 서비스 주 색(v5) | 형제 표(#6a2a8a·#0a6b57·#0b6e4f·#f0be00·#2347a8, 바탕 #eae4f2·#ffffff·#f3f6f4·#e3e6e8·#f4f6fa)와 다시 견줬다. 서비스 전체 주 행동을 장미 #9a3a52 에서 홍화 #b8546a 로 바꾼다 | 홍화는 가장 가까운 보라 #6a2a8a 와 OKLab 약 0.21, 파랑 #2347a8 과 약 0.33, 노랑 #f0be00 과 약 0.32, 청록 둘과 0.3 넘게 떨어진다(손 계산). 바탕도 형제의 흰·회청·보라 면이 아닌 창호 빛 kr-changho·옻칠이다 |
> | 뽑기 상자(v5) | 이름만 듣고 그리면 일본 신사의 육각 나무 상자(오미쿠지 상자)와 흰 종이 쪽지가 나온다. 지금 운영 화면도 그렇다 | 한국 산통(원통 통, 윗구멍 하나, 산가지 막대)을 korean-3d-kit 그대로 쓴다. 번호 띠·「第…番」·접은 종이를 쓰지 않고 결과는 「산가지 15번」 한 줄이다(RO-01) |
> | 시조 글꼴(v5) | 붓글씨 글꼴로 시를 쓰면 「동양」 이 빨리 읽히지만 일본 오미쿠지 쪽지의 와카 붓글씨와 같은 인상이다(지금 운영 결과 화면) | 함렛 400 읽기 크기 세 줄을 모시 조각 안에 둔다. 붓글씨는 쓰지 않는다 |
> | 첫 화면 진입(v5) | 아이콘 + 제목 + 설명 카드 셋을 같은 크기로 나란히 두는 것이 운세 사이트 기본값이다(지금 운영 첫 화면) | 크기가 다른 조각 셋(개인 한 줄, 그룹·궁합 반 줄씩)을 솔기로 잇고 아이콘을 두지 않는다. 조각 전체가 링크다 |
> | 언어 고르기(v5) | 지구 아이콘 + 드롭다운이나 국기 줄이 기본값이다 | 그 언어 글자로 쓴 보통 링크 줄. 지금 언어는 홍화 밑줄 글자다. 국기를 쓰지 않는다 |
> | 기능 입구(v5) | 「NEW」 배지와 색 점을 붙인 새 기능 띠가 기본값이다 | 배지·점 없이 열린 기능만 작은 조각 한 줄씩. 닫힌 기능은 자리를 두지 않는다 |
> | 등급 그림(v5) | 등급마다 일본 선화(해·구름·상자)나 이모지 표정을 두는 것이 기본값이다(지금 운영 결과 화면) | 해·달·산·물을 조각보 조각으로 이은 그림 하나. 등급은 해의 높이와 하늘 물색으로만 가른다 |
>
> ### 한국 판 Do's and Don'ts
>
> - Do: 모든 화면은 이 절의 kr-* 색·서체·조각보 면만 쓴다(v5 부터, 처음에는 신년 세 화면만이었다). 위 절의 장미·나무 갈색·둥근 카드·그림자를 섞지 않는다.
> - Do: 화면마다 언어 고르기 줄(kr-language-links)을 둔다. 다른 언어 판은 그 언어의 같은 화면, 없으면 그 언어 첫 화면을 가리킨다.
> - Don't: 첫 화면에 가격·결제·환불 문구를 두지 않는다. 서비스는 무료다.
> - Don't: 뽑기 화면과 결과에 육각 상자·흰 종이 쪽지·「第…番」·붓글씨 시를 쓰지 않는다. 산통과 산가지로 그린다.
> - Do: 읽는 글은 모시 조각 안에 둔다. 옻칠 위에는 머리줄·참고용 줄·내비 라벨만 둔다.
> (원문 427줄 가운데 앞 400줄만 옮겼다. 나머지는 출처 파일에 있다)
