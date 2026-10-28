<!-- template: design-doc/v1.0 -->
---
doc-type: design-doc
template-version: design-doc/v1.0
created: 2026-10-28
last-reviewed: 2026-10-28
status: active
project: crossfate
stack: null
epic-key: fortune-calendar
input-docs:
  - epics/fortune-calendar/approvals/2P-fortune-calendar-01@cfbe04cc3c112fae2c846b73937e622a888d63cc.md
  - epics/fortune-calendar/approvals/DESIGN-fortune-calendar@e32a4f498faada38e1cc015c3d25cca7e84089b2.md
  - epics/fortune-calendar/approvals/PRD-fortune-calendar@88af073e698070a28d0e21d720557526232acc83.md
related: []
supersedes: null
superseded-by: null
---

# fortune-calendar 승인된 상류 입력

S4a 를 기동한 tick 이 승인된 S1·S2·S3 의 승인 기록과 대상 파일에서 만든 스냅샷이다. 사람과 모델 세션은 이 파일을 고치지 않고 S4a 승인이 커밋한다. 정본은 Product 의 승인 기록이고 이 파일은 그 목록을 Source 에 옮긴 것이다.

## 1. 승인

| 단계 | 승인 ID | 승인 blob | 승인 기록 |
|---|---|---|---|
| S1 | 2P-fortune-calendar-01 | cfbe04cc3c112fae2c846b73937e622a888d63cc | epics/fortune-calendar/approvals/2P-fortune-calendar-01@cfbe04cc3c112fae2c846b73937e622a888d63cc.md |
| S2 | PRD-fortune-calendar | 88af073e698070a28d0e21d720557526232acc83 | epics/fortune-calendar/approvals/PRD-fortune-calendar@88af073e698070a28d0e21d720557526232acc83.md |
| S3 | DESIGN-fortune-calendar | e32a4f498faada38e1cc015c3d25cca7e84089b2 | epics/fortune-calendar/approvals/DESIGN-fortune-calendar@e32a4f498faada38e1cc015c3d25cca7e84089b2.md |

## 2. S1 대상 파일

| Product 경로 | blob |
|---|---|
| epics/fortune-calendar/two-pager.md | cfbe04cc3c112fae2c846b73937e622a888d63cc |

## 3. S2 대상 파일

| Product 경로 | blob |
|---|---|
| epics/fortune-calendar/prd.md | a5ae89ac6a4db7206fadbc0aff769d66ed20c5ad |
| epics/fortune-calendar/ux/analysis.md | c15ec0e6120001191a0aab66663f7327b4bfd03b |

## 4. S3 대상 파일

| Product 경로 | blob |
|---|---|
| decisions/adr/0005-kst-period-and-deterministic-content.md | b42b686c2ec35cbba4d6b9ba0d28ee051a41fbc9 |
| decisions/adr/0006-period-products-and-open-step.md | f4dd56c0fd080282fc0e51383c32be92b16a89eb |
| decisions/adr/0007-work-group.md | 732643519d30e54cfbe326073335c8330f6c4193 |
| decisions/adr/0008-weekly-views-and-deployment.md | ac2277070b08e2456a0432e80c35a30bac6eb90a |
| decisions/uxdr/0005-week-and-year-areas.md | af30e50db27a9746e91ae5debeba9c3d2dabdf51 |
| decisions/uxdr/0006-new-product-open-and-checkout-copy.md | 1c422effb6a47f00deaa6fa5b36d3007b3befb1a |
| decisions/uxdr/0007-work-group-screens.md | e132c46dfc106fce96a35d10e1d8d4fdc7d93288 |
| decisions/uxdr/0008-group-deep-year-split-and-kept-panels.md | 6e71a9bca783858f277901da1904f836075f10f3 |
| decisions/uxdr/0009-claude-design-canvas.md | 91ac3cf0038f46c41fce19c48a30ab2c519625db |
| epics/fortune-calendar/release.json | 3134ab7949417fee7e37ff342b069dedd3cc3bd1 |
| epics/fortune-calendar/test-plan.md | 175c3ad1e3ac9d1735a2cb66198eaf00f56844ea |
| epics/fortune-calendar/ux/analysis.md | c15ec0e6120001191a0aab66663f7327b4bfd03b |
| epics/fortune-calendar/ux/flows.json | 4b6b9b634b88bae45a35fda8268c1e7d4f81f336 |
| epics/fortune-calendar/ux/keys.md | 7937b245824fa23a9abc936df3c4f5375392c320 |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-01.default.png | 02a508c5eaac52327af94b74e43ef5d0d075119c |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-01.error.png | 37d6f802e9b513892a682f684f997a29d8f4395c |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-01.history.png | b8bee47dc546638fbf69552d607b9a2c03886788 |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-01.loading.png | c9c8dcbadccc1caad8cf665792b1b1051b6928ca |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-01.locked.png | 32d4db0ed9357721167e88559701ea85d96c4a12 |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-01.md | f87bef6862018c0c61046a2cdc8279a5c863c682 |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-01.offline.png | 4d96e1c15a6b2108da6dcb115340c84b447c200f |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-01.opened.png | e737f41cd6cc7f73b0aabaf5c51e2c29cd8dbb84 |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-02.default.png | 19353b1ab6cbb1c6519ff69025b7b7bc6a583a1e |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-02.md | 4615787af547cdc1c56d68a75faae566adcb5052 |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-03.default.png | f192eb66c0b8cb04e3a2b3a6f5ea91400fd8f146 |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-03.error.png | 92a6745f1f31d0e01c26a2def58f5c407329af67 |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-03.history.png | 9acb85f7651a443c8eb9f5a6c415964e073986e9 |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-03.loading.png | 852f6237cb9bd5e05c39c37aa5c181cec27e5ff8 |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-03.locked.png | a2ae8a8fe8a0fc6540a2db2941ec128fa447e98b |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-03.md | 07fe3b9bb12b654a51392a53090318de989e0499 |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-03.offline.png | 81c9f061974b8c9854b5d9e86d26ca3e545b626f |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-03.opened.png | d00fad039b3e2cf3041a39f17c1deaa8c1617e01 |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-04.default.png | f51232686c4dac39464f23e10bf2eaf17774b275 |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-04.md | f973609840371053e35387ce04d661a6e5ea082c |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-05.created.png | 1b78648e380e28a589a2e82ec1d2a4afd2b54d80 |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-05.default.png | 751c7eb90c5a511c108dcc8d594eb316357c75ee |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-05.empty.png | c1bc695272c28b615f99e6abee12519475522209 |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-05.error.png | 3722f6a7db58aaf39b6e13c489e504743e7ec4fe |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-05.loading.png | 67af1d7b194330daaebda94d51e7a096ba413c0a |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-05.md | 1b119eae11ce83ec53a97b5c43fca6df7a95d8ff |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-05.offline.png | c7caa869850026896be787438d3e7828a6cbfbbf |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-06.default.png | 52c1b6d63b53bd9a6b6725559175368475e6c9ff |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-06.error.png | 2455c0d695bb6d06d7783c42425d3caf263e157d |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-06.full.png | 0cf9e05554061fe4ba84c9814dab195f7b43d5f3 |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-06.loading.png | ad8f1c2b016b9bf6b1c5778327e462d8028977bf |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-06.md | 6343a51d12065adfa71760ec24cfea15ee5bb0e5 |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-06.nogroup.png | 2bd3d2d61d68d3a695c22a0e88db9610c1037644 |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-06.offline.png | 17e96e66c6c80dc81c3e549f4e720dc3f1adda32 |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-07.all-left.png | fae2f8e158f4b423132a012b00e70760b3966044 |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-07.confirm-last.png | 88de4b42852e024f7fa93c6584aefa8e58e00f86 |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-07.confirm.png | 0218e00bb577ab5524f13a61ced25ff60639032e |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-07.deep-error.png | eb6475762e220276ca47e7950e7c65f652619e27 |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-07.deep-loading.png | 86c16dc7099b66e12cd21f859949dfa413ddf218 |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-07.default.png | c387996db4428cf8eafb86697209ba13d859c997 |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-07.empty.png | 181c59df7c03f3075dec910ccf2a2fe630cf7aa2 |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-07.error.png | dca3312bb2474d603e07a075b2dae68ced3c4e03 |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-07.history.png | 779b41c4e75387bdb4ed4a77985b14cc1c0eb67e |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-07.loading.png | 8b5e08245ce77a07a019ee9813bd695304a90862 |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-07.locked.png | 8a500a915c4c578b628264f43230ba1ffd1f500c |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-07.md | 332d7f6434506481310e7a8890a7bcc3ac070b06 |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-07.newyear.png | 40e41341c983144fa5e3bfbe09249de38aa56048 |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-07.nogroup.png | c123edb6f3b6a6e6d13ed1fe83c9f656a0aceb67 |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-07.offline.png | ab313e028b77d6da59e25ddbb875ecf3e40a1641 |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-07.opened.png | 67dfe83a99c0ddcace1bae81de543c2b49c9b72f |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-08.default.png | 438c09401fe37ed6d2ed5c68c0c51b7577ad7249 |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-08.md | dcb7281a3a07814b6e8ebac5ae0eb00e37519bd4 |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-09.default.png | 929344543e65c68dc5583c96931a347f230ed30d |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-09.empty.png | caa23f8394dc76865db47138b27f8d964f58b8d5 |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-09.error.png | 689557c3e72e7cbcefc1312e1cfcedcb9b2d98df |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-09.loading.png | 28ca113c0fc785a5535ae1a53cb221fb2389dbe7 |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-09.locked.png | 96cb89ccb607a55b77d4ba6e4dfa2c21bcf64412 |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-09.md | 4595390afdd9eaf96bfb230e52ddf944bf2144cb |
| epics/fortune-calendar/ux/screens/UX-fortune-calendar-09.offline.png | 4038ab33b70365dbd7ec1fde1aeaaf278e4dad5f |
| epics/fortune-calendar/ux/screens/source.json | 43e4b9d8b53870e5ee166405cc8fc760bfb538b6 |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-01.default.dc.html | 8ad54b81c9c1735a62c195b57892600dba198f54 |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-01.error.dc.html | 5f81600ea2c7687c4aa8c67e00423b9bfb79122c |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-01.history.dc.html | 70e366f04251aa14c824f6691e35e2b229c1a376 |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-01.loading.dc.html | da78d94ed2a54d11193f275c16b50f6d57739794 |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-01.locked.dc.html | 140929891e9759242febf37e5f964aa01020e0af |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-01.offline.dc.html | 9f890a33d1b90864c3b09278d013aa129bc9655a |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-01.opened.dc.html | 68313dd032c1439a70572b969db683fb84dfacb2 |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-02.default.dc.html | 47c58bbea7c58c8d0a3db2e0eed24a796ea2b86a |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-03.default.dc.html | 878067d3d50254326ffa7f7d45364bb5c7c1fbcf |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-03.error.dc.html | 5770e66b483b4e2e84c752ac20abb84b644e798b |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-03.history.dc.html | 2854f07c6c99cfb0c41d8724694339a03ca18f57 |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-03.loading.dc.html | 89e8d578e384ec6893b2a2a84820decd8071bc18 |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-03.locked.dc.html | 5207bef6d7d37d8ad25f98b90d75e708b59da0e7 |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-03.offline.dc.html | c7b5eda7340b50083b193c3c310cf48c7bcf6cbb |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-03.opened.dc.html | eeda85a3b3e71e3a3c56bf0578869442e187f58b |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-04.default.dc.html | c752cacb1b1a0658cd3d0547a4d617e4285ba518 |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-05.created.dc.html | 162fc23fe8ecc1e60b4c02e1d897a2f743c5362c |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-05.default.dc.html | fdd3c096090d4a225da1cf018c4bd3527355f9bf |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-05.empty.dc.html | c79c8cd78f7808b88bc081ae00ec0fa17ba37704 |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-05.error.dc.html | 7fe3d7d2b5707b4671c8a57bde2a2d02feeec611 |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-05.loading.dc.html | 390b8198a1dcabf66b51ffeac71a3272ac4ff3cb |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-05.offline.dc.html | 147d7e52ec2b2c041ede02abc4d3f34852f36977 |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-06.default.dc.html | 407a289562c318886027670055ecd512429462b7 |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-06.error.dc.html | 4b0371676098b9370ca2eb483198321ce9efd160 |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-06.full.dc.html | 4e41f96e3ea15db66bcbaf825ffa21e24e21fb5c |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-06.loading.dc.html | d3266c6fac6aef54142ab80751b9d57f279caae2 |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-06.nogroup.dc.html | 9e6314861127b32780e063d2e5767ba0c3b6ce6a |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-06.offline.dc.html | 9639ceb396d6c34eb4d769f8f0c2900905cfe502 |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-07.all-left.dc.html | b0a9aca61625f6d91aa3420886a9689f2303058c |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-07.confirm-last.dc.html | 32c61832eb7e26ae7821186eeff8b0867d0e8b65 |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-07.confirm.dc.html | 40b5665403dcbd1639c84322363a264e40402281 |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-07.deep-error.dc.html | c0980fee1ec1ba7ae373fd92570ede3731651939 |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-07.deep-loading.dc.html | 79a81f873b307626f0de5e8710b9267013b3739e |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-07.default.dc.html | e06fadee283b8c35c7898f6f1c45e2a0ffa7042c |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-07.empty.dc.html | 6e106ad9d8e27e335cb4da54529abc424bd54ab1 |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-07.error.dc.html | 74f1645ed6c98fd7dacecbfac45d9d2f7bf80bf3 |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-07.history.dc.html | 4e392c5bb78b51acc17287a3728dfba3eb66c707 |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-07.loading.dc.html | 40682b461cfa2d204de337126b2239b589d9c6c9 |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-07.locked.dc.html | 19f8887eb36b2d2fef285528b5f02f8b4b2531f7 |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-07.newyear.dc.html | 45abadef2f9941dab98c3fe2a6a109f5002ab047 |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-07.nogroup.dc.html | b0d9d6ae419381af906a8802040ff901fc8067b7 |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-07.offline.dc.html | 490971fa7538b32f1dcddaf48a8f1c6fbfb71d77 |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-07.opened.dc.html | 866daa81027e3903a7385cbb577d683df832a7ce |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-08.default.dc.html | c06e1495cc9b128b4e8923c92e679eea34fe6d3a |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-09.default.dc.html | 2c782fa829b3d2460fbe49c666226e2a24d08adb |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-09.empty.dc.html | 319b863352a4fdccccf4972ee95b2e3804b407ae |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-09.error.dc.html | b9a92c57eb102110b5fcf6a3462f09c2484a1b40 |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-09.loading.dc.html | 1d5220b0c3b573a533bcc01959e6bf0f15454a4b |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-09.locked.dc.html | 8f2ec0ee8ff9e51736e8078760918eecbc90d13f |
| epics/fortune-calendar/ux/screens/source/claude-design/UX-fortune-calendar-09.offline.dc.html | 0528f676178dc8408df9fa17e2a6605492efc396 |
| epics/fortune-calendar/ux/screens/source/claude-design/canvas.json | 39584acbf449d05a1daff3b23223d330fae58dee |
| epics/fortune-calendar/ux/screens/source/claude-design/support.js | 08e782a46316487f327f66f66c925f62a162df24 |

## 5. UX 요지

승인된 S3 묶음의 화면 명세·UX Key 레지스트리·UXDR 에서 원문을 옮긴 사본이다. S4b 워커는 Product 를 읽지 못하므로 UI 배치와 요소를 이 절과 대조한다. 정본은 출처 파일이고 인용 줄(`> `)은 원문 그대로다. 발췌 하나는 30줄에서 자른다.

### 5.1 UX-fortune-calendar-01 궁합 페이지 이번 주 영역과 그해 궁합 문장

- 출처: `epics/fortune-calendar/ux/screens/UX-fortune-calendar-01.md` (승인 blob `f87bef6862018c0c61046a2cdc8279a5c863c682`)
- decided-by: UXDR-0005, UXDR-0006, UXDR-0009
- `na:` 상태: empty

상태별 명세 `default` 원문:

> 이번 주 상세를 사지 않은 주다(REQ-fortune-calendar-001·003·004·005·039·040·044, AC-fortune-calendar-003·004·039·040·049).
>
> - 이번 주 영역에 제목 `이번 주 운세` 와 주 범위(그 주 월요일 ~ 일요일, KST), 이번 주 한 줄 운세 한 문장, 다음 주 안내, 홈 화면 추가·즐겨찾기 안내가 이 순서로 보인다. 다음 주 안내의 날짜는 기준 시각 주의 다음 월요일이다(2026-10-14 → 10월 19일, 2026-10-19 00:00 → 10월 26일).
> - 이번 주 상세 자리에 제목 `이번 주 상세`, 소개 문장, 담긴 것 세 항목(상세 풀이·데이트 코스·로또 번호 5게임), 구매 버튼(1,000원)이 보인다. 담긴 것 항목은 누를 수 없는 정적 목록이다.
> - 상세 풀이·데이트 코스·로또 번호 문장은 화면에도 응답 HTML 에도 없다. 숨김 처리로 담아 두지 않는다. opengraph 이미지와 서버 액션 응답에도 없다(REQ-fortune-calendar-004). 결제 확인 전 구매나 환불된 구매(열람 시각을 남긴 채 환불된 것 포함)만 있어도 같다. 지난 주를 샀어도 새 주에는 이 표시다.
> - 정기 결제·여러 주 묶음·다음 주 미리 사기 선택지는 없다(REQ-fortune-calendar-005).
> - 기존 궁합 내용 안 6축 점수 바로 위에 그해 궁합 문장(제목 `<올해>년 두 사람` 과 문장 한 줄)이 결제 여부와 상관없이 보인다. 6축 점수와 match-deep 자리는 이 에픽 전과 같다(REQ-fortune-calendar-044).
> - 산 지난 주가 있으면 이번 주 상세 자리 아래에 지난 주 상세 목록이 보인다(history 절). 없으면 목록 자리를 그리지 않는다.

상태별 명세 `loading` 원문:

> 열기 전 표시(locked)에서 열어보기를 누른 뒤 응답을 받기 전이다(REQ-fortune-calendar-014). open-to-unlock 열기 전 loading 과 같다.
>
> - 열어보기 버튼 자리에 같은 버튼이 비활성(`disabled`, `aria-busy="true"`)으로 남고 안에 진행 표시와 `여는 중…` 문구가 보인다. 진행 문구는 `role="status"` 다.
> - 목차·열기 전 안내 문구·누구나 열기 고지와 이번 주 영역의 무료 내용은 그대로다.
> - 비활성 버튼을 더 눌러도 열어보기 요청을 더 보내지 않는다. 저장 성공 응답을 받은 뒤에만 opened 로 바뀐다.
> - 고른 지난 주의 열기 전 상세 자리(history)에서 누른 경우도 같다.

상태별 명세 `error` 원문:

> 열어보기 저장에 실패했거나 서버가 오류로 답한 경우다(REQ-fortune-calendar-014). open-to-unlock 열기 전 error 와 같다.
>
> - 상세 없이 locked 의 목차·안내 문구·고지·열어보기 버튼이 그대로 남고 버튼은 다시 누를 수 있다.
> - 버튼 바로 아래에 오류 문구 `이번 주 상세를 열지 못했어요. 열어보기를 다시 눌러 주세요.` 가 `role="alert"` 로 나타난다. 다시 누르면 loading 으로 가고 오류 문구는 사라진다.
> - 오류 문구는 환불을 말하지 않는다.

상태별 명세 `offline` 원문:

> 열어보기 요청이 서버에 닿지 못한 경우다(REQ-fortune-calendar-014). 표시는 error 와 같고 오류 문구만 `인터넷에 연결되어 있지 않아 이번 주 상세를 열지 못했어요. 연결을 확인하고 열어보기를 다시 눌러 주세요.` 다. 연결이 돌아와도 자동으로 다시 보내지 않는다.

상태별 명세 `locked` 원문:

> 이번 주 상세가 결제 확인·환불 안 됨·열람 시각 없음인 열기 전 표시다(REQ-fortune-calendar-006·014, AC-fortune-calendar-006·014). 결제한 브라우저든 짝의 브라우저든 같다. 시안은 결제 복귀 직후의 모습이라 결제 확인 문구가 있다.
>
> - 이번 주 영역의 무료 내용(제목·주 범위·한 줄 운세·두 안내)은 default 와 같다. 구매 버튼이 없다.
> - 상세 자리 안에 위에서 아래로 제목 `이번 주 상세`, (결제 복귀 때만) 결제 확인 문구, `목차` 머리말, 목차 세 항목(상세 풀이·데이트 코스·로또 번호 5게임), 열기 전 안내 문구, 누구나 열기 고지, 열어보기 버튼이 이 순서로 놓인다. 고지는 버튼 바로 앞 형제 요소다. 두 문구는 본문 크기 굵은 글씨의 색 띠 칸이다(UXDR-0006, open-to-unlock UXDR-0002·0003 과 같은 기준).
> - 결제 확인 문구는 산 주의 월요일 날짜를 적고 `role="status"` 로 알린다. 결제 복귀 요청에만 있고 같은 페이지를 다시 열면 없다(UXDR-0005).
> - 상세 풀이·데이트 코스·로또 번호 문장은 응답에 없다(AC-fortune-calendar-004·014).
> - 구매를 환불하면 다음 요청부터 default(구매 버튼 있음)로 돌아간다(AC-fortune-calendar-006).

상태별 명세 `opened` 원문:

> 열람 시각이 있고 환불되지 않은 연 뒤 표시다(REQ-fortune-calendar-007·009·010·011·012·013, AC-fortune-calendar-007·009·010·011·012·013).
>
> - 상세 자리 안에 제목과 세 섹션(섹션 제목 + 본문)이 보인다: 상세 풀이 문단, 데이트 코스 한 줄(시간대 · 장소 종류 · 활동을 엮은 문장. 상호명·지역 없음), 로또 번호 5줄(줄마다 1~45 서로 다른 6개 오름차순, 다섯 줄이 서로 다름)과 그 아래 `재미로 보는 번호예요.` 한 줄.
> - 목차·안내 문구·고지·열어보기 버튼·구매 버튼이 없다. 지역을 묻는 입력이 없다.
> - 결제하지 않은 브라우저에서도, 같은 주 안의 어느 때에 열어도 같은 문자열이다.
> - 방금 연 경우 같은 자리가 페이지 이동 없이 본문으로 바뀌고 초점이 첫 섹션 제목(`tabindex="-1"`)으로 옮겨진다.
> - 로또 번호 줄은 번호마다 ` · ` 로 나눈 한 줄 글이다. 공 모양 그림·색 구분은 쓰지 않는다(UXDR-0006).
> - 열람 시각을 남긴 채 환불되면 다음 요청부터 default 이고 그 주의 상세 문장은 응답에 없다(AC-fortune-calendar-072).

상태별 명세 `history` 원문:

> 산 지난 주가 있을 때의 지난 주 상세 목록과 고른 지난 주의 상세 자리다(REQ-fortune-calendar-008·009·042, AC-fortune-calendar-008·047·072). 시안은 10월 12일 주에 10월 5일 주를 고른 모습이다.
>
> - 이번 주 상세 자리 아래에 `지난 주 상세` 머리말과 이 궁합에서 산 지난 주(결제 확인·환불 안 됨)가 최근 주부터 `<M>월 <D>일 주` 로 한 줄씩 보인다. 결제 중 월요일 0시를 넘겨 확인된 구매도 결제를 시작한 주로 여기 들어간다.
> - 열람 시각을 남긴 채 환불된 주는 목록에 없고 그 주의 상세 풀이·데이트 코스·로또 번호는 응답에 없다(AC-fortune-calendar-072).
> - 항목을 고르면 같은 궁합 페이지가 그 주를 가리켜 다시 렌더되고, 목록 바로 아래에 그 주의 상세 자리(제목 `<M>월 <D>일 주 상세`)가 열람 시각에 따라 locked 또는 opened 꼴로 보인다. 고른 항목은 `aria-current="true"` 로 표시된다. 연 뒤에는 그 주에 만든 것과 같은 문자열이다.
> - 경계를 넘긴 결제에서 돌아온 경우 고른 지난 주 상세 자리 맨 위에 locked 와 같은 결제 확인 문구가 있다(AC-fortune-calendar-047).
> - 위쪽 이번 주 영역과 이번 주 상세 자리는 고르기 전과 같다(새 주의 사지 않은 표시이면 구매 버튼도 그대로다).
> - 사지 않은 지난 주와 지난 주의 무료 한 줄 운세는 목록에 없다(PRD 5절).
> - 고른 지난 주의 열어보기 loading·error·offline 은 이 화면의 loading·error·offline 과 같다.

상태별 명세 `한국어가 아닌 화면` 원문:

> 이번 주 영역 전체와 그해 궁합 문장을 그리지 않고 기존 궁합 내용이 이 에픽 전 렌더와 같다(REQ-fortune-calendar-041, AC-fortune-calendar-041). 이번 주 상세를 이미 산 궁합(연 것과 열지 않은 것)이어도, 결제한 브라우저든 아니든 열기 전 표시·상세 풀이·데이트 코스·로또 번호가 응답에 없다. 같은 궁합의 한국어 페이지에서 본다. 이 에픽이 더하는 표시가 없어 시안을 두지 않는다.

| UXKEY | 설명 |
|---|---|
| uxkey:ux.fortune_calendar.01.week_area | 이번 주 영역 컨테이너. 문서 순서에서 기존 궁합 내용보다 앞 |
| uxkey:ux.fortune_calendar.01.week_title | 이번 주 영역 제목 |
| uxkey:ux.fortune_calendar.01.week_range | 기준 시각의 KST 주 범위 |
| uxkey:ux.fortune_calendar.01.weekly_line | 이번 주 한 줄 운세(무료) |
| uxkey:ux.fortune_calendar.01.next_change_notice | 다음 월요일 날짜가 든 안내 |
| uxkey:ux.fortune_calendar.01.home_screen_notice | 홈 화면 추가·즐겨찾기 안내 |
| uxkey:ux.fortune_calendar.01.deep_area | 이번 주 상세 자리 컨테이너(고른 지난 주 자리 포함) |
| uxkey:ux.fortune_calendar.01.deep_title | 상세 자리 제목 |
| uxkey:ux.fortune_calendar.01.paid_notice | 결제 복귀 때 산 주를 적은 결제 확인 문구 |
| uxkey:ux.fortune_calendar.01.deep_intro | 사지 않은 주 소개 |
| uxkey:ux.fortune_calendar.01.contents | 담긴 것 목록 |
| uxkey:ux.fortune_calendar.01.contents_item | 담긴 것 항목 |
| uxkey:ux.fortune_calendar.01.buy_button | 이번 주 상세 구매 버튼 |
| uxkey:ux.fortune_calendar.01.toc_heading | 열기 전 목차 머리말 |
| uxkey:ux.fortune_calendar.01.toc | 열기 전 목차 목록 |
| uxkey:ux.fortune_calendar.01.toc_item | 열기 전 목차 항목 |
| uxkey:ux.fortune_calendar.01.pre_open_notice | 열기 전 안내 문구 |
| uxkey:ux.fortune_calendar.01.anyone_opens_notice | 누구나 열기 고지 |
| uxkey:ux.fortune_calendar.01.open_button | 열어보기 버튼 |
| uxkey:ux.fortune_calendar.01.open_progress | 열어보기 진행 중 표시 |
| uxkey:ux.fortune_calendar.01.open_error | 열어보기 오류 문구 |
| uxkey:ux.fortune_calendar.01.section_title | 연 뒤 섹션 제목 |
| uxkey:ux.fortune_calendar.01.deep_reading | 상세 풀이 |
| uxkey:ux.fortune_calendar.01.date_course | 데이트 코스 |
| uxkey:ux.fortune_calendar.01.lotto_lines | 로또 번호 목록 컨테이너 |
| uxkey:ux.fortune_calendar.01.lotto_line | 로또 번호 줄 |
| uxkey:ux.fortune_calendar.01.lotto_note | 로또 번호 아래 한 줄 |
| uxkey:ux.fortune_calendar.01.past_weeks | 지난 주 상세 목록 컨테이너 |
| uxkey:ux.fortune_calendar.01.past_weeks_heading | 지난 주 상세 머리말 |
| uxkey:ux.fortune_calendar.01.past_week_item | 지난 주 항목 |
| uxkey:ux.fortune_calendar.01.year_match_title | 그해 궁합 제목 |
| uxkey:ux.fortune_calendar.01.year_match_line | 그해 궁합 문장 |

### 5.2 UX-fortune-calendar-02 이번 주 상세 결제 화면

- 출처: `epics/fortune-calendar/ux/screens/UX-fortune-calendar-02.md` (승인 blob `4615787af547cdc1c56d68a75faae566adcb5052`)
- decided-by: UXDR-0005, UXDR-0006, UXDR-0009
- `na:` 상태: loading, empty, error, offline

상태별 명세 `default` 원문:

> 결제 버튼을 누르기 전이다(REQ-fortune-calendar-005·014·042, AC-fortune-calendar-005·043·047).
>
> - 위에서 아래로 상품 정보(상품 이름 `이번 주 상세`, 대상 줄, 금액 줄, 담긴 것 설명) → 상품 제공 방법 → 청약철회 안내 → 누구나 열기 고지 → 결제 확인 칸 → 결제 버튼 순서다. 고지는 청약철회 안내 바로 뒤, 결제 버튼보다 앞이다(UX-open-to-unlock-04 와 같은 순서).
> - 금액 줄은 `1,000원 · 한 번만 결제` 다. 정기 결제·카드 등록·여러 주 묶음 선택지가 없다(AC-fortune-calendar-005).
> - 대상 줄은 `대상: 이 궁합 · <M>월 <D>일(월)부터 시작하는 주` 다. 그 주의 월요일 날짜를 적는다. 대상 줄 아래에 경계 알림을 두지 않는다(Q-fortune-calendar-38).
> - 청약철회 안내·누구나 열기 고지는 본문 크기 굵은 글씨의 색 띠 칸이다. 결제 확인 칸 문구도 본문 크기다.
> - 로또 번호를 말하는 문구(담긴 것 설명)는 당첨·확률·행운을 약속하거나 떠올리게 하는 표현을 쓰지 않는다(NFR-fortune-calendar-02, UXDR-0006). 최종 대조는 REQ-fortune-calendar-015 의 금지 표현 목록이 한다.
> - 결제 확인 칸의 체크 동작과 체크 시각 기록은 기존 결제 화면 그대로다.

| UXKEY | 설명 |
|---|---|
| uxkey:ux.fortune_calendar.02.product_name | 상품 이름 |
| uxkey:ux.fortune_calendar.02.target | 대상 줄(궁합·주) |
| uxkey:ux.fortune_calendar.02.price | 금액 줄 |
| uxkey:ux.fortune_calendar.02.product_description | 담긴 것 설명 |
| uxkey:ux.fortune_calendar.02.delivery_method | 상품 제공 방법 |
| uxkey:ux.fortune_calendar.02.withdrawal_notice | 청약철회 안내 |
| uxkey:ux.fortune_calendar.02.anyone_opens_notice | 누구나 열기 고지 |
| uxkey:ux.fortune_calendar.02.consent_checkbox | 결제 확인 칸 체크 |
| uxkey:ux.fortune_calendar.02.consent_label | 결제 확인 칸 문구 |
| uxkey:ux.fortune_calendar.02.pay_button | 결제 버튼 |

### 5.3 UX-fortune-calendar-03 결과 페이지 올해 영역

- 출처: `epics/fortune-calendar/ux/screens/UX-fortune-calendar-03.md` (승인 blob `07fe3b9bb12b654a51392a53090318de989e0499`)
- decided-by: UXDR-0005, UXDR-0006, UXDR-0009
- `na:` 상태: empty

상태별 명세 `default` 원문:

> 올해 상세를 사지 않은 해다(REQ-fortune-calendar-016·017·018·040·043, AC-fortune-calendar-016·017·040·048).
>
> - 올해 영역에 제목 `<올해>년 올해 운세`, 그해 세운·개인년으로 만든 올해 운세, 새해 안내(다음 1월 1일 날짜), 홈 화면 추가·즐겨찾기 안내가 이 순서로 보인다. 다음 주 월요일에 바뀐다는 안내는 없다(AC-fortune-calendar-048). 연도는 기준 시각의 KST 해다(2026-12-31 23:59:59 → 2026, 2027-01-01 00:00:00 → 2027).
> - 올해 상세 자리에 제목 `<올해>년 올해 상세`, 소개 문장, 담긴 것 목록, 구매 버튼(1,000원)이 보인다. 올해 상세 본문은 응답에 없다.
> - 지난해 올해 상세를 산 결과도 새해에는 이 표시이고 그해 구매 버튼을 본다(REQ-fortune-calendar-019, AC-fortune-calendar-019). luck-deep 구매가 있어도 이 표시다(REQ-fortune-calendar-020).
> - 결제 확인 전 구매나 환불된 구매(열람 시각을 남긴 채 환불된 것 포함)만 있어도 같다(AC-fortune-calendar-072).
> - 기존 luck-deep 자리는 이 에픽 전과 같다.

상태별 명세 `loading` 원문:

> 열기 전 표시(locked)에서 열어보기를 누른 뒤 응답 전이다(REQ-fortune-calendar-021). UX-fortune-calendar-01 loading 과 같은 꼴이다: 버튼이 비활성(`disabled`, `aria-busy="true"`)으로 남고 안에 진행 표시와 `여는 중…`(`role="status"`), 더 눌러도 요청을 더 보내지 않는다. 고른 지난해의 열기 전 자리에서 누른 경우도 같다.

상태별 명세 `error` 원문:

> 열어보기 저장 실패나 서버 오류다(REQ-fortune-calendar-021). locked 의 목차·두 문구·버튼이 남고 버튼 바로 아래에 `올해 상세를 열지 못했어요. 열어보기를 다시 눌러 주세요.` 가 `role="alert"` 로 나타난다. 다시 누르면 loading 으로 간다.

상태별 명세 `offline` 원문:

> 열어보기 요청이 서버에 닿지 못한 경우다(REQ-fortune-calendar-021). error 와 같고 문구만 `인터넷에 연결되어 있지 않아 올해 상세를 열지 못했어요. 연결을 확인하고 열어보기를 다시 눌러 주세요.` 다. 연결이 돌아와도 자동으로 다시 보내지 않는다.

상태별 명세 `locked` 원문:

> 올해 상세가 결제 확인·환불 안 됨·열람 시각 없음인 열기 전 표시다(REQ-fortune-calendar-021, AC-fortune-calendar-021). 시안은 결제 복귀 직후의 모습이라 결제 확인 문구가 있다.
>
> - 올해 영역은 default 와 같고 구매 버튼이 없다.
> - 상세 자리 안에 제목, (결제 복귀 때만) 결제 확인 문구, `목차` 머리말, 목차, 열기 전 안내 문구, 누구나 열기 고지, 열어보기 버튼이 이 순서다. 고지는 버튼 바로 앞 형제 요소다. 두 문구는 색 띠 칸이다(UXDR-0006).
> - 결제 확인 문구는 산 해를 적고 `role="status"` 로 알린다. 결제 복귀 요청에만 있다(UXDR-0005).
> - 올해 상세 본문은 응답에 없다.

상태별 명세 `opened` 원문:

> 열람 시각이 있고 환불되지 않은 연 뒤 표시다(REQ-fortune-calendar-019, AC-fortune-calendar-019).
>
> - 상세 자리 안에 제목과 섹션마다 섹션 제목·본문이 보인다. 목차·두 문구·열어보기 버튼·구매 버튼이 없다.
> - 방금 연 경우 초점이 첫 섹션 제목(`tabindex="-1"`)으로 옮겨진다.
> - 해가 바뀐 뒤 같은 결과를 열면 올해 상세 자리는 새해 기준 default 가 되고 산 해의 판은 지난해 목록으로 옮겨 간다.
> - 열람 시각을 남긴 채 환불되면 다음 요청부터 default 이고 그 해의 본문은 응답에 없다(AC-fortune-calendar-072).

상태별 명세 `history` 원문:

> 산 지난해가 있을 때의 지난해 올해 상세 목록과 고른 해의 상세 자리다(REQ-fortune-calendar-019·042, AC-fortune-calendar-019·047·072). 시안은 2027-01-10 에 2026년을 고른 모습이다.
>
> - 올해 상세 자리 아래에 `지난해 올해 상세` 머리말과 이 결과에서 산 지난해(결제 확인·환불 안 됨)가 최근 해부터 `<YYYY>년` 으로 한 줄씩 보인다. 결제 중 1월 1일 0시를 넘겨 확인된 구매도 결제를 시작한 해로 여기 들어간다. 열람 시각을 남긴 채 환불된 해는 목록에 없고 그 해의 본문은 응답에 없다.
> - 해를 고르면 목록 바로 아래에 그 해의 상세 자리(제목 `<YYYY>년 올해 상세`)가 열람 시각에 따라 locked 또는 opened 꼴로 보인다. 고른 항목은 `aria-current="true"` 다. 연 뒤에는 그 해에 만든 것과 같은 문자열이다.
> - 경계를 넘긴 결제에서 돌아온 경우 고른 해의 상세 자리 맨 위에 locked 와 같은 결제 확인 문구가 있다(AC-fortune-calendar-047).
> - 위쪽 올해 영역과 올해 상세 자리는 고르기 전과 같다(새해의 사지 않은 표시면 그해 구매 버튼이 그대로다).

상태별 명세 `한국어가 아닌 화면` 원문:

> 올해 문장이 이 에픽 전과 같은 십신 고정 문장이고 올해 상세 자리·지난해 목록·새해 안내·홈 화면 추가 안내가 없다(REQ-fortune-calendar-041, AC-fortune-calendar-041). 올해 상세를 이미 산 결과(연 것과 열지 않은 것)여도 열기 전 표시와 올해 상세 본문이 응답에 없고 같은 결과의 한국어 페이지에서 본다. 그룹 자리(UX-fortune-calendar-05)와 남은 그룹 상세(UX-fortune-calendar-09)도 그리지 않는다. 이 에픽이 더하는 표시가 없어 시안을 두지 않는다.

| UXKEY | 설명 |
|---|---|
| uxkey:ux.fortune_calendar.03.year_area | 올해 영역 컨테이너 |
| uxkey:ux.fortune_calendar.03.year_title | 올해 영역 제목 |
| uxkey:ux.fortune_calendar.03.year_fortune | 그해 올해 운세 |
| uxkey:ux.fortune_calendar.03.next_change_notice | 다음 1월 1일 날짜가 든 안내 |
| uxkey:ux.fortune_calendar.03.home_screen_notice | 홈 화면 추가·즐겨찾기 안내 |
| uxkey:ux.fortune_calendar.03.deep_area | 올해 상세 자리 컨테이너(고른 지난해 자리 포함) |
| uxkey:ux.fortune_calendar.03.deep_title | 상세 자리 제목 |
| uxkey:ux.fortune_calendar.03.paid_notice | 결제 복귀 때 산 해를 적은 결제 확인 문구 |
| uxkey:ux.fortune_calendar.03.deep_intro | 사지 않은 해 소개 |
| uxkey:ux.fortune_calendar.03.contents | 담긴 것 목록 |
| uxkey:ux.fortune_calendar.03.contents_item | 담긴 것 항목 |
| uxkey:ux.fortune_calendar.03.buy_button | 올해 상세 구매 버튼 |
| uxkey:ux.fortune_calendar.03.toc_heading | 열기 전 목차 머리말 |
| uxkey:ux.fortune_calendar.03.toc | 열기 전 목차 목록 |
| uxkey:ux.fortune_calendar.03.toc_item | 열기 전 목차 항목 |
| uxkey:ux.fortune_calendar.03.pre_open_notice | 열기 전 안내 문구 |
| uxkey:ux.fortune_calendar.03.anyone_opens_notice | 누구나 열기 고지 |
| uxkey:ux.fortune_calendar.03.open_button | 열어보기 버튼 |
| uxkey:ux.fortune_calendar.03.open_progress | 열어보기 진행 중 표시 |
| uxkey:ux.fortune_calendar.03.open_error | 열어보기 오류 문구 |
| uxkey:ux.fortune_calendar.03.section_title | 연 뒤 섹션 제목 |
| uxkey:ux.fortune_calendar.03.section_body | 연 뒤 섹션 본문 |
| uxkey:ux.fortune_calendar.03.past_years | 지난해 목록 컨테이너 |
| uxkey:ux.fortune_calendar.03.past_years_heading | 지난해 목록 머리말 |
| uxkey:ux.fortune_calendar.03.past_year_item | 지난해 항목 |

### 5.4 UX-fortune-calendar-04 올해 상세 결제 화면

- 출처: `epics/fortune-calendar/ux/screens/UX-fortune-calendar-04.md` (승인 blob `f973609840371053e35387ce04d661a6e5ea082c`)
- decided-by: UXDR-0005, UXDR-0006, UXDR-0009
- `na:` 상태: loading, empty, error, offline

상태별 명세 `default` 원문:

> 결제 버튼을 누르기 전이다(REQ-fortune-calendar-018·021·042, AC-fortune-calendar-018·047).
>
> - 위에서 아래로 상품 정보(상품 이름 `올해 상세`, 대상 줄, 금액 줄, 담긴 것 설명) → 상품 제공 방법 → 청약철회 안내 → 누구나 열기 고지 → 결제 확인 칸 → 결제 버튼 순서다.
> - 대상 줄은 `대상: 이 결과 · <YYYY>년` 이고 금액 줄은 `1,000원 · 한 번만 결제` 다. 해마다 자동으로 결제되는 선택지는 없다.
> - 청약철회 안내·누구나 열기 고지는 색 띠 칸, 결제 확인 칸 문구는 본문 크기다.
> - 결제 확인 칸의 체크 동작과 체크 시각 기록은 기존 결제 화면 그대로다.

| UXKEY | 설명 |
|---|---|
| uxkey:ux.fortune_calendar.04.product_name | 상품 이름 |
| uxkey:ux.fortune_calendar.04.target | 대상 줄(결과·해) |
| uxkey:ux.fortune_calendar.04.price | 금액 줄 |
| uxkey:ux.fortune_calendar.04.product_description | 담긴 것 설명 |
| uxkey:ux.fortune_calendar.04.delivery_method | 상품 제공 방법 |
| uxkey:ux.fortune_calendar.04.withdrawal_notice | 청약철회 안내 |
| uxkey:ux.fortune_calendar.04.anyone_opens_notice | 누구나 열기 고지 |
| uxkey:ux.fortune_calendar.04.consent_checkbox | 결제 확인 칸 체크 |
| uxkey:ux.fortune_calendar.04.consent_label | 결제 확인 칸 문구 |
| uxkey:ux.fortune_calendar.04.pay_button | 결제 버튼 |

### 5.5 UX-fortune-calendar-05 결과 페이지 그룹 자리(그룹 만들기·지금 든 그룹 링크)

- 출처: `epics/fortune-calendar/ux/screens/UX-fortune-calendar-05.md` (승인 blob `1b119eae11ce83ec53a97b5c43fca6df7a95d8ff`)
- decided-by: UXDR-0007, UXDR-0009

상태별 명세 `default` 원문:

> 지금 든 그룹이 있는 결과다(REQ-fortune-calendar-022·056, AC-fortune-calendar-022·061). 시안은 내가 만든 그룹 하나와 초대받아 들어간 그룹 하나가 있는 결과다.
>
> - 제목 `직장 동료와 궁합 보기` 아래 `내가 든 그룹` 머리말과 그룹마다 한 줄(그룹 링크와 그 옆의 `내가 만든 그룹`/`초대받아 들어간 그룹`)이 보인다. 그룹 링크를 누르면 그 그룹의 UX-fortune-calendar-07 로 간다.
> - 그 아래 소개 문장과 `그룹 만들기` 버튼이 있다. 확인 창 없이 버튼 한 번으로 만든다. 만드는 것은 되돌릴 일이 아니고 만든 사람이 그룹 페이지에서 지울 수 있다.

상태별 명세 `loading` 원문:

> 만들기 요청을 보낸 뒤 응답 전이다(REQ-fortune-calendar-033, AC-fortune-calendar-033).
>
> - `그룹 만들기` 버튼이 비활성(`disabled`, `aria-busy="true"`)으로 남고 안에 진행 표시와 `만드는 중…`(`role="status"`)이 보인다.
> - 비활성 버튼을 더 눌러도 요청을 더 보내지 않는다. 그룹은 하나만 생긴다.
> - 그룹 링크 목록은 그대로다.

상태별 명세 `empty` 원문:

> 지금 든 그룹이 없는 결과다(REQ-fortune-calendar-022·056).
>
> - 그룹 링크 목록 자리를 그리지 않고(빈 목록 문구를 두지 않는다) 제목·소개·`그룹 만들기` 버튼만 보인다.
> - 그룹을 만든 적이 있어도 모두 지웠거나 모두 나갔으면 이 표시다.

상태별 명세 `error` 원문:

> 저장 실패나 서버 오류다(REQ-fortune-calendar-032, AC-fortune-calendar-032).
>
> - 그룹을 만들지 않는다. 제목·소개와 다시 누를 수 있는 `그룹 만들기` 버튼이 남고 버튼 바로 아래에 `그룹을 만들지 못했어요. 그룹 만들기를 다시 눌러 주세요.` 가 `role="alert"` 로 나타난다.
> - 다시 누르면 loading 으로 가고 오류 문구는 사라진다. 그룹 링크 목록은 요청 전 그대로다.

상태별 명세 `offline` 원문:

> 요청이 서버에 닿지 못한 경우다(REQ-fortune-calendar-032, AC-fortune-calendar-032). error 와 같고 문구만 `인터넷에 연결되어 있지 않아 그룹을 만들지 못했어요. 연결을 확인하고 그룹 만들기를 다시 눌러 주세요.` 다. 연결이 돌아와도 자동으로 다시 보내지 않는다.

상태별 명세 `created` 원문:

> 만든 뒤다(REQ-fortune-calendar-022·035, AC-fortune-calendar-022·035).
>
> - 소개와 만들기 버튼 자리가 페이지 이동 없이 바뀐다. `그룹을 만들었어요. 초대 링크를 동료에게 보내 주세요.`, `그룹 주소` 와 그 주소(누르면 UX-fortune-calendar-07), `초대 링크` 와 그 링크가 이 순서로 보인다.
> - 두 주소는 글로 보여 길게 눌러 복사할 수 있게 한다. 주소에 생년월일·출생 시각이 없다.
> - 완료 문구는 `role="status"` 로 알린다.
> - 결과 페이지를 다시 열면 방금 만든 그룹이 그룹 링크 목록 맨 위에 `내가 만든 그룹` 으로 보이고 이 자리는 default 로 돌아간다.

상태별 명세 `한국어가 아닌 화면·소유 쿠키 없음` 원문:

> 그룹 자리 전체를 그리지 않는다(REQ-fortune-calendar-041·056, AC-fortune-calendar-041·061). 응답에 그룹 링크도 그룹 아이디도 없다. 시안을 두지 않는다.

| UXKEY | 설명 |
|---|---|
| uxkey:ux.fortune_calendar.05.group_area | 그룹 자리 컨테이너. 소유 쿠키를 가진 브라우저의 한국어 결과 페이지에만 |
| uxkey:ux.fortune_calendar.05.group_title | 그룹 자리 제목 |
| uxkey:ux.fortune_calendar.05.group_links | 지금 든 그룹 링크 목록 컨테이너 |
| uxkey:ux.fortune_calendar.05.group_links_heading | 그룹 링크 머리말 |
| uxkey:ux.fortune_calendar.05.group_link_item | 지금 든 그룹 링크(만든 날짜) |
| uxkey:ux.fortune_calendar.05.group_link_role | 그룹 갈래(내가 만든 그룹·초대받아 들어간 그룹) |
| uxkey:ux.fortune_calendar.05.group_intro | 그룹 만들기 소개 |
| uxkey:ux.fortune_calendar.05.create_button | 그룹 만들기 버튼 |
| uxkey:ux.fortune_calendar.05.create_progress | 만들기 진행 중 표시 |
| uxkey:ux.fortune_calendar.05.create_error | 만들기 오류 문구 |
| uxkey:ux.fortune_calendar.05.created_notice | 만든 뒤 완료 문구 |
| uxkey:ux.fortune_calendar.05.group_link_label | 만든 뒤 그룹 주소 이름 |
| uxkey:ux.fortune_calendar.05.group_link | 만든 뒤 그룹 주소 |
| uxkey:ux.fortune_calendar.05.invite_link_label | 만든 뒤 초대 링크 이름 |
| uxkey:ux.fortune_calendar.05.invite_link | 만든 뒤 초대 링크 |

### 5.6 UX-fortune-calendar-06 그룹 초대 들어오기 화면

- 출처: `epics/fortune-calendar/ux/screens/UX-fortune-calendar-06.md` (승인 blob `6343a51d12065adfa71760ec24cfea15ee5bb0e5`)
- decided-by: UXDR-0007, UXDR-0009
- `na:` 상태: empty

상태별 명세 `default` 원문:

> 있는 그룹에 들어오기 전이다(REQ-fortune-calendar-023·035·049·061, AC-fortune-calendar-023·035·054·066).
>
> - 위에서 아래로 제목 `직장 그룹 궁합 초대`, 그룹이 있다는 문구, 처음 들어온 기기 안내, 입력 폼(생년월일 칸과 기존 1:1 초대 입력 칸), `그룹에 들어가기` 버튼이 이 순서다.
> - 처음 들어온 기기 안내는 이미 들어온 사람이 다른 기기에서 다시 들어와 새 동료로 한 번 더 더해지는 일을 줄이려는 것이다(REQ-fortune-calendar-061, UXDR-0007). 생년월일 입력과 함께 늘 보인다.
> - 들어오기에 성공하면 UX-fortune-calendar-07 로 바뀌고 새 멤버 자신의 기준으로 그룹이 보인다.

상태별 명세 `loading` 원문:

> 들어오기 요청을 보낸 뒤 응답 전이다(REQ-fortune-calendar-033, AC-fortune-calendar-033).
>
> - 버튼이 비활성(`disabled`, `aria-busy="true"`)으로 남고 안에 진행 표시와 `들어가는 중…`(`role="status"`)이 보인다. 입력 칸은 넣은 값 그대로 읽기 전용이 된다.
> - 비활성 버튼을 더 눌러도 요청을 더 보내지 않는다. 멤버는 한 명만 더해진다.
> - 이 상태는 들어오기 요청의 처리 중만 다룬다. 페이지 첫 로딩 표시는 PRD 가 정하지 않아 상류 확인 요청으로 남겼다(UXDR-0007 N절).

상태별 명세 `error` 원문:

> 저장 실패나 서버 오류다(REQ-fortune-calendar-032, AC-fortune-calendar-032).
>
> - 멤버 수가 그대로이고 넣은 값이 입력 칸에 그대로 남는다. 버튼을 다시 누를 수 있다.
> - 버튼 바로 아래에 `그룹에 들어가지 못했어요. 넣은 내용은 그대로 있으니 그룹에 들어가기를 다시 눌러 주세요.` 가 `role="alert"` 로 나타난다. 초점은 버튼에 둔다.

상태별 명세 `offline` 원문:

> 요청이 서버에 닿지 못한 경우다(REQ-fortune-calendar-032, AC-fortune-calendar-032). error 와 같고 문구만 `인터넷에 연결되어 있지 않아 그룹에 들어가지 못했어요. 연결을 확인하고 그룹에 들어가기를 다시 눌러 주세요.` 다. 입력 값이 남고 자동으로 다시 보내지 않는다.

상태별 명세 `full` 원문:

> 멤버가 10명인 그룹에 들어오기를 보낸 뒤다(REQ-fortune-calendar-024, AC-fortune-calendar-024).
>
> - 입력 폼과 버튼 자리에 `이 그룹은 10명이 모두 들어와 더 들어갈 수 없어요.` 만 보인다. 멤버를 더하지 않고 넣은 입력을 저장하지 않는다.
> - 다시 보내도 결과가 같아 다시 시도 버튼을 두지 않는다. 멤버 표시나 수 밖의 정보를 보이지 않는다.

상태별 명세 `nogroup` 원문:

> 지워진 그룹이나 처음부터 없는 그룹의 초대 링크·그룹 주소를 연 경우다(REQ-fortune-calendar-029·065, AC-fortune-calendar-029·074). 지워진 그룹은 만든 사람이 지운 그룹과, 마지막 멤버가 나가거나 마지막 멤버의 결과가 지워져 멤버가 0명이 되어 지워진 그룹 둘 다다(Q-fortune-calendar-53 답대로).
>
> - `이 그룹은 없어요. 지워졌거나 주소가 맞지 않아요.` 만 보이고 입력 칸·들어오기 버튼·멤버 표시·궁합이 없다. 지워진 그룹과 없는 그룹, 지운 까닭(만든 사람이 지움·멤버 0명)을 가르지 않고 같은 문구다. 그 그룹에 있던 멤버의 브라우저든 쿠키 없는 브라우저든 같다.
> - 들어오기 요청을 직접 보내도 멤버가 더해지지 않고 그룹이 다시 생기지 않는다(AC-fortune-calendar-074). 화면 밖 동작이다.
> - 같은 문구를 UX-fortune-calendar-07 nogroup 도 쓴다(Key 는 화면마다 따로다).

| UXKEY | 설명 |
|---|---|
| uxkey:ux.fortune_calendar.06.join_area | 들어오기 화면 컨테이너 |
| uxkey:ux.fortune_calendar.06.join_title | 들어오기 화면 제목 |
| uxkey:ux.fortune_calendar.06.group_exists_notice | 그룹이 있다는 문구 |
| uxkey:ux.fortune_calendar.06.device_notice | 처음 들어온 기기에서 열라는 안내 |
| uxkey:ux.fortune_calendar.06.join_form | 한 사람 분 입력 폼 |
| uxkey:ux.fortune_calendar.06.birth_input | 생년월일 칸 |
| uxkey:ux.fortune_calendar.06.join_button | 들어오기 버튼 |
| uxkey:ux.fortune_calendar.06.join_progress | 들어오기 진행 중 표시 |
| uxkey:ux.fortune_calendar.06.join_error | 들어오기 오류 문구 |
| uxkey:ux.fortune_calendar.06.full_notice | 가득 참 문구 |
| uxkey:ux.fortune_calendar.06.no_group_notice | 그룹 없음 문구 |

### 5.7 UX-fortune-calendar-07 그룹 페이지

- 출처: `epics/fortune-calendar/ux/screens/UX-fortune-calendar-07.md` (승인 blob `332d7f6434506481310e7a8890a7bcc3ac070b06`)
- decided-by: UXDR-0005, UXDR-0006, UXDR-0007, UXDR-0008, UXDR-0009

상태별 명세 `default` 원문:

> 멤버가 두 명 이상이고 이 멤버 기준 그룹 상세를 연 해가 없으며 지금 해 구매도 없다(REQ-fortune-calendar-025·026·029·035·045·046·050, AC-fortune-calendar-025·026·029·035·050·051·055).
>
> - 나머지 멤버마다 카드 하나에 `동료 <N>`, 종합 점수, 그해 한 줄(`<올해>년: …`)이 보인다. 자기 자신의 카드는 없다. 카드 순서는 동료 번호 순이다. 종합 점수는 일하는 방식 축으로 낸 값이고 해가 바뀌어도 같다. 그해 한 줄은 기준 시각의 올해 값이다.
> - 내 기준 그룹 상세 자리에 제목 `내 기준 그룹 상세`, 소개, 담긴 것 세 항목(축별 점수·축별 풀이·같이 일하는 요령), 구매 버튼(`<올해>년 그룹 상세 구매하기 · 1,000원`)이 보인다. 이 멤버 기준 축별 점수·풀이와 어느 해의 요령도 화면에도 응답 HTML·opengraph 이미지·서버 액션 응답에도 없다. 결제 확인 전·환불된 구매(열람 시각을 남긴 채 환불된 것 포함)만 있어도 같다(AC-fortune-calendar-051·072).
> - 초대 링크가 이름과 함께 글로 보인다.
> - `그룹에서 나가기` 버튼은 만든 사람을 포함한 모든 멤버에게 있다. `그룹 지우기` 버튼은 멤버로 남은 만든 사람에게만 그 아래 보인다. 만든 사람이 아닌 멤버와, 만든 사람이 나갔거나 결과를 지운 그룹의 모든 멤버에게는 없다(AC-fortune-calendar-029·030·055).
> - 나간 멤버와 결과를 지운 멤버는 목록에 없다(AC-fortune-calendar-028·030).
> - 두 버튼은 누르면 바로 요청을 보내지 않고 confirm 상태의 확인 창을 띄운다(REQ-fortune-calendar-060).

상태별 명세 `loading` 원문:

> 확인 창에서 나가기나 지우기를 확인한 뒤 응답 전이다(REQ-fortune-calendar-033, AC-fortune-calendar-033). 시안은 나가기다.
>
> - 확인 창이 닫히고 누른 버튼이 비활성(`disabled`, `aria-busy="true"`)으로 남고 안에 진행 표시와 `나가는 중…` 또는 `지우는 중…`(`role="status"`)이 보인다. 다른 쪽 버튼도 응답 전까지 비활성이다.
> - 비활성 버튼을 더 눌러도 요청을 더 보내지 않고 확인 창도 다시 뜨지 않는다.
> - 나가기에 성공하면 그 브라우저는 멤버가 아니므로 같은 주소에서 UX-fortune-calendar-06 들어오기를 본다. 결제 확인된 그룹 상세를 가진 멤버였으면 나간 때의 판이 자기 한국어 결과 페이지의 UX-fortune-calendar-09 에 남는다(REQ-fortune-calendar-063). 내가 마지막 멤버였으면 그룹이 지워져 같은 주소는 nogroup 이다(REQ-fortune-calendar-065, AC-fortune-calendar-074). 그룹 지우기에 성공하면 nogroup 이다.
> - 그룹 페이지 첫 로딩 표시는 PRD 가 정하지 않아 상류 확인 요청으로 남겼다(UXDR-0007 N절).

상태별 명세 `empty` 원문:

> 다른 멤버가 없는 혼자인 그룹이고 이 멤버 기준으로 연 해가 없다(REQ-fortune-calendar-031·059, AC-fortune-calendar-031·064).
>
> - 간단판 목록 자리에 `지금 그룹에 동료가 없어요. 아래 초대 링크를 보내 동료를 초대해 보세요.` 와 바로 아래 초대 링크가 보인다. 아래쪽 초대 링크 자리는 그리지 않는다(같은 링크를 두 번 그리지 않는다, UXDR-0007).
> - 그룹 상세 구매 버튼이 없고 그룹 상세 자리를 그리지 않는다. 지금 해 구매가 열기 전이면 그 열기 전 자리만 보인다(locked 꼴).
> - 한 사람이 들어온 뒤 다시 열면 카드 1개와 구매 버튼이 보인다. 다른 멤버가 모두 나가 혼자 남아도 다시 이 표시다(AC-fortune-calendar-064). 혼자 남은 멤버가 있는 동안 그룹은 지워지지 않는다(REQ-fortune-calendar-065, AC-fortune-calendar-074).
> - 나가기·그룹 지우기 버튼은 default 와 같다.

상태별 명세 `error` 원문:

> 나가기나 그룹 지우기를 저장하지 못했거나 서버가 오류로 답한 경우다(REQ-fortune-calendar-032, AC-fortune-calendar-032). 시안은 그룹 지우기다.
>
> - 멤버 목록과 그룹이 요청 전 그대로이고 두 버튼을 다시 누를 수 있다. 다시 누르면 확인 창부터 다시 거친다.
> - 누른 버튼 아래에 `그룹에서 나가지 못했어요. 그룹에서 나가기를 다시 눌러 주세요.` 또는 `그룹을 지우지 못했어요. 그룹 지우기를 다시 눌러 주세요.` 가 `role="alert"` 로 나타난다.

상태별 명세 `offline` 원문:

> 요청이 서버에 닿지 못한 경우다(REQ-fortune-calendar-032, AC-fortune-calendar-032). 시안은 나가기다. error 와 같고 문구만 `인터넷에 연결되어 있지 않아 그룹에서 나가지 못했어요. 연결을 확인하고 그룹에서 나가기를 다시 눌러 주세요.` 또는 `인터넷에 연결되어 있지 않아 그룹을 지우지 못했어요. 연결을 확인하고 그룹 지우기를 다시 눌러 주세요.` 다. 자동으로 다시 보내지 않는다.

상태별 명세 `confirm` 원문:

> 나가기나 그룹 지우기를 누른 뒤의 확인 창이다(REQ-fortune-calendar-050·060·063·065, AC-fortune-calendar-065). 시안은 이 그룹의 그룹 상세를 산 만든 사람이 다른 동료가 남은 그룹에서 나가기를 누른 경우다. 혼자 남은 멤버의 나가기는 추가 상태 confirm-last 다.
>
> - 페이지 위에 `role="dialog"`·`aria-modal="true"` 창이 뜨고 초점이 창 제목으로 간다. 창 안에 제목, 창 문장, (경우에 따라) 더하는 문장, `취소`·`나가기`(또는 `지우기`) 버튼이 이 순서다.
> - 나가기: 제목 `그룹에서 나갈까요?`, 창 문장 `나가면 모든 동료의 화면에서 나와의 궁합이 사라져요.`. 다른 멤버가 남은 그룹에서 멤버로 남은 만든 사람이면 `내가 나가도 그룹은 남은 동료끼리 남고, 그 뒤에는 누구도 그룹을 지울 수 없어요.` 를 더한다(REQ-fortune-calendar-050). 이 그룹의 그룹 상세를 산 구매(결제 확인·환불 안 됨, 연 것과 열지 않은 것)가 있으면 `산 그룹 상세는 나간 때의 동료로 내 결과 페이지에 남아요.` 를 더한다.
> - 그룹 지우기: 제목 `그룹을 지울까요?`, 창 문장 `지우면 모든 동료의 화면에서 이 그룹이 사라지고 되돌릴 수 없어요.`. 이 그룹의 그룹 상세를 산 구매가 있으면 `산 그룹 상세는 지운 때의 동료로 내 결과 페이지에 남아요.` 를 더한다.
> - `취소` 를 누르거나 창 밖을 누르거나 Esc 를 누르면 요청 없이 창이 닫히고 초점이 누른 버튼으로 돌아온다. 그룹과 멤버 목록이 그대로다.
> - `나가기`/`지우기` 를 누르면 창이 닫히고 요청이 한 번 나가며 loading 이 된다.

상태별 명세 `confirm-last` 원문:

> 다른 멤버가 없는 그룹에서 혼자 남은 멤버(만든 사람이든 아니든)가 나가기를 누른 뒤의 확인 창이다(REQ-fortune-calendar-060·063·065, AC-fortune-calendar-065·074·075). 시안은 all-left 의 상태(2027년 판을 연 동료 2 혼자 남은 G2)에서 나가기를 누른 모습이다.
>
> - 창의 꼴·초점·취소 동작은 confirm 과 같다.
> - 제목 `그룹에서 나갈까요?` 아래에 창 문장 대신 `지금 그룹에 나 혼자라 내가 나가면 그룹이 지워지고, 이 초대 링크로 더는 누구도 들어올 수 없어요.` 가 색 띠 칸으로 보인다. 나갈 동료 화면이 없어 confirm 의 창 문장과 만든 사람 문장은 보이지 않는다.
> - 이 그룹의 그룹 상세를 산 구매(결제 확인·환불 안 됨)가 있으면 confirm 과 같은 `산 그룹 상세는 나간 때의 동료로 내 결과 페이지에 남아요.` 를 더한다. 나간 때 동료가 없으므로 그 판은 UX-fortune-calendar-09 empty 로 남는다.
> - `나가기` 를 누르면 loading 을 거쳐 그룹이 지워지고 같은 주소는 nogroup 이다.

상태별 명세 `locked` 원문:

> 이 멤버 기준 연 해가 없고 지금 해 그룹 상세가 결제 확인·환불 안 됨·열람 시각 없음인 열기 전 표시다(REQ-fortune-calendar-046·051, AC-fortune-calendar-051·056). 시안은 결제 복귀 직후의 모습이라 결제 확인 문구가 있다.
>
> - 간단판 목록은 그대로이고 구매 버튼이 없다.
> - 상세 자리 안에 제목, (결제 복귀 때만) 결제 확인 문구, `목차` 머리말, 목차(축별 점수·축별 풀이·같이 일하는 요령), 열기 전 안내 문구, 열기 고지, 열어보기 버튼이 이 순서다. 열기 고지는 open-to-unlock 의 "누구나 열기" 고지 대신 "내 결과가 저장된 이 브라우저에서만 열 수 있다" 를 말한다(UXDR-0006). 두 문구는 색 띠 칸이다.
> - 축별 점수·풀이·요령은 응답에 없다.
> - 지난해에 연 판이 있는데 지금 해 구매가 열기 전이면 이 꼴은 요령 부분 안에만 서고 목차는 `같이 일하는 요령` 한 항목이다(newyear 절).

상태별 명세 `deep-loading` 원문:

> locked 에서 열어보기를 누른 뒤 응답 전이다(REQ-fortune-calendar-051). UX-fortune-calendar-01 loading 과 같은 꼴이다: 버튼 비활성, `여는 중…`(`role="status"`), 더 눌러도 요청을 더 보내지 않는다. 요령 부분 안의 열기 전에서 누른 경우와 고른 지난해의 열기 전에서 누른 경우도 같다.

상태별 명세 `deep-error` 원문:

> 열어보기 실패다(REQ-fortune-calendar-051). locked 가 남고 버튼 아래에 `그룹 상세를 열지 못했어요. 열어보기를 다시 눌러 주세요.` 가 `role="alert"` 로 나타난다. 요청이 서버에 닿지 못했으면 문구만 `인터넷에 연결되어 있지 않아 그룹 상세를 열지 못했어요. 연결을 확인하고 열어보기를 다시 눌러 주세요.` 다(시안은 두지 않는다).

상태별 명세 `opened` 원문:

> 지금 해 그룹 상세를 연 뒤다(REQ-fortune-calendar-027·028·048·064, AC-fortune-calendar-027·028·053·073).
>
> - 축 부분: 나머지 멤버마다 카드 하나에 `동료 <N>`, 일하는 방식 축마다 `<축 이름> · <점수>점` 한 줄, 축별 풀이가 보인다. 카드 순서는 간단판 목록과 같다.
> - 요령 부분: 축 부분 아래에 `<올해>년 같이 일하는 요령` 머리말과 나머지 멤버마다 `동료 <N>` 과 그 해 값으로 만든 요령 한 줄씩이 보인다.
> - 산 뒤 들어온 동료도 추가 결제 없이 두 부분에 더해지고, 나간 동료와 결과를 지운 동료는 빠진다.
> - 목차·두 문구·열어보기 버튼·구매 버튼이 없다. 방금 연 경우 초점이 첫 카드의 동료 표시(`tabindex="-1"`)로 옮겨진다.
> - 해가 바뀌면 이 해의 요령은 지난해 목록으로 옮겨 가고 자리는 newyear 가 된다.

상태별 명세 `newyear` 원문:

> 이 멤버 기준으로 지난해에 연 판이 있고 지금 해 구매가 없다(REQ-fortune-calendar-046·047·048·064, AC-fortune-calendar-052·071·073). 시안은 AC-fortune-calendar-071 (1) 의 상태다(2028-01-01, 동료 2 가 2027년 판을 연 G1).
>
> - 축 부분은 opened 와 같고 연 판과 같은 문자열이다(해가 바뀌어도 같다).
> - 요령 부분에 `<올해>년 같이 일하는 요령` 머리말, 소개 한 줄, 구매 버튼(`<올해>년 그룹 상세 구매하기 · 1,000원`)이 보인다. 구매 버튼은 동료마다 두지 않고 요령 부분에 하나다(UXDR-0008). 지금 해 요령 문자열은 화면에도 응답 HTML·opengraph 이미지·서버 액션 응답에도 없다.
> - 지금 해 구매가 열기 전이면 요령 부분에 구매 버튼 대신 locked 꼴(목차 `같이 일하는 요령` 한 항목·열기 전 안내 문구·열기 고지·열어보기 버튼)이 선다.
> - 아래에 지난해 같이 일하는 요령 목록이 있다(history 절).
> - 지난해 판이 열람 시각을 남긴 채 환불됐으면 연 해로 세지 않아 default 다(AC-fortune-calendar-072).

상태별 명세 `history` 원문:

> 산 지난해가 있을 때의 지난해 같이 일하는 요령 목록과 고른 해의 요령 자리다(REQ-fortune-calendar-042·047·048·064, AC-fortune-calendar-047·052). 시안은 newyear 의 상태에서 2027년을 고른 모습이다.
>
> - 그룹 상세 자리 아래에 `지난해 같이 일하는 요령` 머리말과 이 멤버 기준으로 산 지난해(결제 확인·환불 안 됨)가 최근 해부터 `<YYYY>년` 으로 한 줄씩 보인다. 열람 시각을 남긴 채 환불된 해는 목록에 없고 그 해의 요령은 응답에 없다(AC-fortune-calendar-072).
> - 해를 고르면 목록 바로 아래에 그 해의 요령 부분(`<YYYY>년 같이 일하는 요령`)이 열람 시각에 따라 열기 전 또는 연 뒤로 보인다. 연 뒤에는 그 해 값으로 만든 요령을 지금 동료(그 뒤 들어온 동료 포함, 나간 동료 제외)마다 담는다(PRD N절 Q-fortune-calendar-30). 축 부분은 위에 있어 되풀이하지 않는다.
> - 연 해가 하나도 없는 채 고른 해의 구매가 열기 전이면 고른 자리의 목차는 세 항목이고 열면 위쪽 축 부분이 열린다(UXDR-0008).
> - 경계를 넘긴 결제에서 돌아온 경우 고른 해의 자리 맨 위에 결제 확인 문구가 있다(AC-fortune-calendar-047).

상태별 명세 `all-left` 원문:

> 이 멤버 기준으로 연 판이 있는데 지금 동료가 0명이다(REQ-fortune-calendar-058·059, AC-fortune-calendar-063·071). 시안은 AC-fortune-calendar-071 (2) 의 상태다(2028-01-01, 2027년 판을 연 동료 2 만 남은 G2).
>
> - 간단판 목록 자리는 empty 와 같다(혼자인 그룹 안내와 초대 링크).
> - 그룹 상세 자리를 비우지 않고 제목 아래 `동료가 모두 떠나 보여 줄 궁합이 없어요. 새 동료가 들어오면 여기에 더해져요.` 가 보인다. 축 점수·풀이·요령이 없고 요령 부분과 새해 구매 버튼이 없다.
> - 지금 해 판을 연 뒤 다른 멤버가 모두 나간 경우(AC-fortune-calendar-063 둘째 문장)도 같은 표시다. 지난해 목록은 그대로 있고 해를 고르면 그 자리에도 같은 문구가 보인다.
> - 새 동료가 들어오면 opened 나 newyear 로 돌아가고 그 동료가 산 판에 더해진다(REQ-fortune-calendar-048).

상태별 명세 `nogroup` 원문:

> 지워진 그룹의 주소를 어느 브라우저(만든 사람·멤버였던 사람·쿠키 없음)에서 열든 같다(REQ-fortune-calendar-029·052·065, AC-fortune-calendar-029·057·074·075). 지워진 그룹은 만든 사람이 지운 그룹과 멤버가 0명이 되어 지워진 그룹 둘 다이고 문구가 같다(Q-fortune-calendar-53 답대로).
>
> - `이 그룹은 없어요. 지워졌거나 주소가 맞지 않아요.` 만 보이고 멤버 표시·궁합·그룹 상세가 없다. 그룹 상세를 산 멤버도 여기서는 같고 남은 상세는 자기 한국어 결과 페이지의 UX-fortune-calendar-09 에서 본다.

| UXKEY | 설명 |
|---|---|
| uxkey:ux.fortune_calendar.07.group_page | 그룹 페이지 컨테이너 |
| uxkey:ux.fortune_calendar.07.group_title | 그룹 페이지 제목 |
| uxkey:ux.fortune_calendar.07.self_label | 내 표시(동료 번호) |
| uxkey:ux.fortune_calendar.07.member_list_heading | 간단판 머리말 |
| uxkey:ux.fortune_calendar.07.member_list | 간단판 목록 컨테이너 |
| uxkey:ux.fortune_calendar.07.member_card | 간단판 카드(나머지 멤버마다) |
| uxkey:ux.fortune_calendar.07.member_label | 간단판 카드의 동료 표시 |
| uxkey:ux.fortune_calendar.07.overall_score | 종합 점수 |
| uxkey:ux.fortune_calendar.07.year_line | 그해 한 줄 |
| uxkey:ux.fortune_calendar.07.solo_notice | 혼자인 그룹 안내 |
| uxkey:ux.fortune_calendar.07.invite_link_label | 초대 링크 이름 |
| uxkey:ux.fortune_calendar.07.invite_link | 초대 링크 |
| uxkey:ux.fortune_calendar.07.deep_area | 내 기준 그룹 상세 자리 컨테이너 |
| uxkey:ux.fortune_calendar.07.deep_title | 그룹 상세 제목 |
| uxkey:ux.fortune_calendar.07.paid_notice | 결제 복귀 때 산 해를 적은 결제 확인 문구 |
| uxkey:ux.fortune_calendar.07.deep_intro | 사지 않은 해 소개 |
| uxkey:ux.fortune_calendar.07.contents | 담긴 것 목록 |
| uxkey:ux.fortune_calendar.07.contents_item | 담긴 것 항목 |
| uxkey:ux.fortune_calendar.07.buy_button | 그룹 상세 구매 버튼(사지 않은 표시나 새해 요령 부분에 하나) |
| uxkey:ux.fortune_calendar.07.toc_heading | 열기 전 목차 머리말 |
| uxkey:ux.fortune_calendar.07.toc | 열기 전 목차 목록 |
| uxkey:ux.fortune_calendar.07.toc_item | 열기 전 목차 항목 |
| uxkey:ux.fortune_calendar.07.pre_open_notice | 열기 전 안내 문구 |
| uxkey:ux.fortune_calendar.07.open_notice | 열기 고지(이 브라우저에서만) |
| uxkey:ux.fortune_calendar.07.open_button | 열어보기 버튼 |
| uxkey:ux.fortune_calendar.07.open_progress | 열어보기 진행 중 표시 |
| uxkey:ux.fortune_calendar.07.open_error | 열어보기 오류 문구 |
| uxkey:ux.fortune_calendar.07.deep_member | 축 부분 동료 카드 |
| uxkey:ux.fortune_calendar.07.deep_member_label | 축 부분 동료 표시 |
| uxkey:ux.fortune_calendar.07.axis_score | 축 점수 줄 |
| uxkey:ux.fortune_calendar.07.axis_reading | 축별 풀이 |
| uxkey:ux.fortune_calendar.07.all_left_notice | 동료가 모두 떠났다는 문구 |
| uxkey:ux.fortune_calendar.07.tips_area | 요령 부분 컨테이너(지금 해·고른 지난해) |
| uxkey:ux.fortune_calendar.07.tips_title | 요령 부분 머리말 |
| uxkey:ux.fortune_calendar.07.tips_intro | 새해 요령 부분 소개 |
| uxkey:ux.fortune_calendar.07.tip_member | 요령 줄 컨테이너(나머지 멤버마다) |
| uxkey:ux.fortune_calendar.07.tip_member_label | 요령 줄 동료 표시 |
| uxkey:ux.fortune_calendar.07.work_tips | 같이 일하는 요령 |
| uxkey:ux.fortune_calendar.07.past_years | 지난해 같이 일하는 요령 목록 컨테이너 |
| uxkey:ux.fortune_calendar.07.past_years_heading | 지난해 목록 머리말 |
| uxkey:ux.fortune_calendar.07.past_year_item | 지난해 항목 |
| uxkey:ux.fortune_calendar.07.leave_button | 나가기 버튼(확인 창을 띄운다) |
| uxkey:ux.fortune_calendar.07.delete_button | 그룹 지우기 버튼(멤버로 남은 만든 사람만, 확인 창을 띄운다) |
| uxkey:ux.fortune_calendar.07.action_progress | 나가기·지우기 진행 중 표시 |
| uxkey:ux.fortune_calendar.07.action_error | 나가기·지우기 오류 문구 |
| uxkey:ux.fortune_calendar.07.confirm_dialog | 확인 창 |
| uxkey:ux.fortune_calendar.07.confirm_title | 확인 창 제목 |
| uxkey:ux.fortune_calendar.07.confirm_message | 확인 창 문장 |
| uxkey:ux.fortune_calendar.07.confirm_creator_notice | 확인 창 만든 사람 문장 |
| uxkey:ux.fortune_calendar.07.confirm_last_notice | 확인 창 마지막 멤버 문장(혼자 남은 멤버의 나가기) |
| uxkey:ux.fortune_calendar.07.confirm_kept_notice | 확인 창 남는 상세 문장 |
| uxkey:ux.fortune_calendar.07.confirm_ok | 확인 창 확인 버튼 |
| uxkey:ux.fortune_calendar.07.confirm_cancel | 확인 창 취소 버튼 |
| uxkey:ux.fortune_calendar.07.no_group_notice | 그룹 없음 문구 |

### 5.8 UX-fortune-calendar-08 그룹 상세 결제 화면

- 출처: `epics/fortune-calendar/ux/screens/UX-fortune-calendar-08.md` (승인 blob `dcb7281a3a07814b6e8ebac5ae0eb00e37519bd4`)
- decided-by: UXDR-0005, UXDR-0006, UXDR-0007, UXDR-0009
- `na:` 상태: loading, empty, error, offline

상태별 명세 `default` 원문:

> 결제 버튼을 누르기 전이다(REQ-fortune-calendar-027·042·051·064, AC-fortune-calendar-027·047·056).
>
> - 위에서 아래로 상품 정보(상품 이름 `그룹 상세`, 대상 줄, 금액 줄, 담긴 것 설명) → 상품 제공 방법 → 청약철회 안내 → 열기 고지 → 결제 확인 칸 → 결제 버튼 순서다.
> - 대상 줄은 `대상: 이 그룹의 내 기준 · <YYYY>년` 이다. 대상 줄 아래에 경계 알림을 두지 않는다.
> - 청약철회 안내·열기 고지는 색 띠 칸, 결제 확인 칸 문구는 본문 크기다.
> - 지난해에 연 판이 있어 새해 요령만 사는 경우에도 같은 화면이다. 담긴 것 설명이 축과 요령의 해 단위 뜻을 적어 무엇이 새로 열리는지 알린다.

| UXKEY | 설명 |
|---|---|
| uxkey:ux.fortune_calendar.08.product_name | 상품 이름 |
| uxkey:ux.fortune_calendar.08.target | 대상 줄(그룹의 내 기준·해) |
| uxkey:ux.fortune_calendar.08.price | 금액 줄 |
| uxkey:ux.fortune_calendar.08.product_description | 담긴 것 설명 |
| uxkey:ux.fortune_calendar.08.delivery_method | 상품 제공 방법 |
| uxkey:ux.fortune_calendar.08.withdrawal_notice | 청약철회 안내 |
| uxkey:ux.fortune_calendar.08.open_notice | 열기 고지(이 브라우저에서만) |
| uxkey:ux.fortune_calendar.08.consent_checkbox | 결제 확인 칸 체크 |
| uxkey:ux.fortune_calendar.08.consent_label | 결제 확인 칸 문구 |
| uxkey:ux.fortune_calendar.08.pay_button | 결제 버튼 |

### 5.9 UX-fortune-calendar-09 결과 페이지 남은 그룹 상세 자리

- 출처: `epics/fortune-calendar/ux/screens/UX-fortune-calendar-09.md` (승인 blob `4595390afdd9eaf96bfb230e52ddf944bf2144cb`)
- decided-by: UXDR-0005, UXDR-0006, UXDR-0007, UXDR-0008, UXDR-0009

상태별 명세 `default` 원문:

> 연 판이 있을 때다(REQ-fortune-calendar-052·053·063·064, AC-fortune-calendar-057·058·069·070·071).
>
> - 판 자리 안에 제목 `<YYYY>년 내 기준 그룹 상세`, 그룹 줄, 판이 남은 까닭 문장, 동료마다 카드 하나(동료 표시, 축 점수 줄, 축별 풀이, 그 해 같이 일하는 요령)가 보인다. 축 점수·풀이는 해와 상관없이 같고 요령은 그 판의 해 값이다(REQ-fortune-calendar-064).
> - 까닭 문장은 지운 그룹이면 `그룹은 지워졌지만 …`, 내가 나온 그룹이면 `그룹에서 나왔지만 …` 이다.
> - 같은 그룹에서 산 해가 여럿이면 해마다 판이 하나씩 있다.

상태별 명세 `loading` 원문:

> 열지 않은 판에서 열어보기를 누른 뒤 응답 전이다(REQ-fortune-calendar-054·062·063). UX-fortune-calendar-07 deep-loading 과 같은 꼴이다: 버튼 비활성(`disabled`, `aria-busy="true"`), `여는 중…`(`role="status"`), 더 눌러도 요청을 더 보내지 않는다. 저장 성공 응답을 받은 뒤에만 그 판이 default 꼴로 바뀐다.

상태별 명세 `empty` 원문:

> 판에 든 동료가 모두 자기 결과를 지우거나 그룹에서 나가 그 판의 동료가 0명이다(REQ-fortune-calendar-058, AC-fortune-calendar-063·068·070). 멤버가 0명이 되어 지워진 그룹에서 마지막에 나간 내 판도 나간 때 동료가 없어 이 표시다(REQ-fortune-calendar-065, AC-fortune-calendar-075). 그때 그룹 줄은 `내가 나온 그룹` 이다.
>
> - 판 자리를 비우지 않고 제목·그룹 줄·까닭 문장 아래에 `동료가 모두 떠나 보여 줄 궁합이 없어요.` 가 보인다. 동료 카드·축 점수·풀이·요령이 없다.
> - 남은 판이 하나도 없으면(사지 않았거나, 그룹이 남아 있고 내가 멤버이거나, 환불됐거나, 소유 쿠키가 없는 브라우저) 자리 자체를 그리지 않는다.

상태별 명세 `error` 원문:

> 열어보기 저장 실패나 서버 오류다(REQ-fortune-calendar-054·062·063). locked 가 남고 버튼 바로 아래에 `그룹 상세를 열지 못했어요. 열어보기를 다시 눌러 주세요.` 가 `role="alert"` 로 나타난다. 다시 누르면 loading 으로 간다.

상태별 명세 `offline` 원문:

> 열어보기 요청이 서버에 닿지 못한 경우다(REQ-fortune-calendar-054·062·063). error 와 같고 문구만 `인터넷에 연결되어 있지 않아 그룹 상세를 열지 못했어요. 연결을 확인하고 열어보기를 다시 눌러 주세요.` 다. 연결이 돌아와도 자동으로 다시 보내지 않는다.

상태별 명세 `locked` 원문:

> 결제 확인·환불 안 됨·열람 시각 없음인 판이다(REQ-fortune-calendar-054·062·063, AC-fortune-calendar-059·067·069). 시안은 결제 복귀 직후의 모습이라 결제 확인 문구가 있다.
>
> - 판 자리 안에 제목, 그룹 줄, 까닭 문장, (결제 복귀 때만) 결제 확인 문구, `목차` 머리말, 목차(축별 점수·축별 풀이·같이 일하는 요령), 열기 전 안내 문구, 열기 고지, 열어보기 버튼이 이 순서다. 고지와 안내 문구는 UX-fortune-calendar-07 locked 와 같다(UXDR-0006).
> - 축별 점수·풀이·요령은 응답에 없다.
> - 열어보기를 누르면 열람 시각이 남고 그 판을 만든 때의 멤버로 만든 상세가 default 꼴로 보인다. 열어보기 전에 환불 스크립트로 환불되면 열기 전 표시도 사라진다.

상태별 명세 `한국어가 아닌 화면` 원문:

> 같은 결과를 그 결과의 소유 쿠키를 가진 브라우저로 한국어가 아닌 언어 경로에서 열면 남은 그룹 상세 자리 전체(열기 전 표시·축별 점수·풀이·같이 일하는 요령·동료가 모두 떠났다는 문구)를 그리지 않는다. 같은 브라우저로 한국어 결과 페이지를 열면 default 나 locked 가 보인다(REQ-fortune-calendar-041, AC-fortune-calendar-041). 시안을 두지 않는다.

| UXKEY | 설명 |
|---|---|
| uxkey:ux.fortune_calendar.09.kept_area | 남은 그룹 상세 판 컨테이너(그룹·해마다) |
| uxkey:ux.fortune_calendar.09.kept_title | 판 제목(산 해) |
| uxkey:ux.fortune_calendar.09.kept_group | 그룹 줄(만든 날짜·지워진 그룹/내가 나온 그룹) |
| uxkey:ux.fortune_calendar.09.kept_notice | 판이 남은 까닭 문장 |
| uxkey:ux.fortune_calendar.09.paid_notice | 결제 복귀 때 산 해를 적은 결제 확인 문구 |
| uxkey:ux.fortune_calendar.09.toc_heading | 열기 전 목차 머리말 |
| uxkey:ux.fortune_calendar.09.toc | 열기 전 목차 목록 |
| uxkey:ux.fortune_calendar.09.toc_item | 열기 전 목차 항목 |
| uxkey:ux.fortune_calendar.09.pre_open_notice | 열기 전 안내 문구 |
| uxkey:ux.fortune_calendar.09.open_notice | 열기 고지(이 브라우저에서만) |
| uxkey:ux.fortune_calendar.09.open_button | 열어보기 버튼 |
| uxkey:ux.fortune_calendar.09.open_progress | 열어보기 진행 중 표시 |
| uxkey:ux.fortune_calendar.09.open_error | 열어보기 오류 문구 |
| uxkey:ux.fortune_calendar.09.deep_member | 동료 카드 |
| uxkey:ux.fortune_calendar.09.deep_member_label | 동료 표시 |
| uxkey:ux.fortune_calendar.09.axis_score | 축 점수 줄 |
| uxkey:ux.fortune_calendar.09.axis_reading | 축별 풀이 |
| uxkey:ux.fortune_calendar.09.work_tips | 그 판의 해 같이 일하는 요령 |
| uxkey:ux.fortune_calendar.09.all_left_notice | 동료가 모두 떠났다는 문구 |

### 5.10 UXDR-0005: 이번 주·올해 영역의 배치, 지난 기간 상세를 다시 보는 길, 결제 복귀가 산 기간을 보이는 방식

- 출처: `decisions/uxdr/0005-week-and-year-areas.md` (승인 blob `af30e50db27a9746e91ae5debeba9c3d2dabdf51`)

Decision 절 원문:

> **결정**: 이번 주 영역은 궁합 페이지 맨 앞에, 올해 영역은 결과 페이지의 기존 올해 문장 자리에 두고 각 영역 안에 "무료 내용 → 바뀌는 날 안내 → 홈 화면 추가 안내 → 지금 기간의 상세 자리" 를 쌓으며, 산 지난 기간은 지금 기간 상세 자리 바로 아래 목록에서 골라 같은 페이지에서 다시 보고, 결제 복귀는 산 기간의 상세 자리로 돌려보내 그 자리 맨 위에 산 기간을 적은 결제 확인 문구를 한 번 보인다.
>
> 부연:
>
> | 화면 | 읽기 순서 |
> |---|---|
> | UX-fortune-calendar-01 | 이번 주 영역(제목·주 범위 → 한 줄 운세 → 다음 주 안내 → 홈 화면 추가 안내) → 이번 주 상세 자리 → 지난 주 상세 목록 → 고른 지난 주 상세 자리 → 기존 궁합 내용(6축 점수 바로 위에 그해 궁합 문장) |
> | UX-fortune-calendar-03 | 기존 결과 위쪽 → 올해 영역(제목·연도 → 올해 운세 → 새해 안내 → 홈 화면 추가 안내) → 올해 상세 자리 → 지난해 목록 → 고른 지난해 상세 자리 → 기존 luck-deep 자리 → 그룹 자리(UX-fortune-calendar-05) → 남은 그룹 상세(UX-fortune-calendar-09) |
> | UX-fortune-calendar-07 | 간단판 목록 → 내 기준 그룹 상세 자리 → 지난해 같이 일하는 요령 목록 → 고른 지난해 요령 자리 → 초대 링크 → 나가기·그룹 지우기(배치 세부는 UXDR-0008) |
>
> - 상세 자리는 open-to-unlock 리포트 자리와 같은 꼴(제목 → 목차 → 열기 전 안내 문구 → 고지 → 열어보기 버튼)이다. 사지 않은 기간에는 같은 자리에 소개·담긴 것 목록·구매 버튼을 둔다. 담긴 것 목록은 열기 전 목차와 같은 항목 이름이라 사기 전과 산 뒤가 같은 말로 이어진다.
> - 지난 기간 목록은 산 기간(결제 확인·환불 안 됨)만 최근부터 보인다. 열람 시각을 남긴 채 환불된 기간도 목록에 없다(AC-fortune-calendar-072). 산 지난 기간이 없으면 목록 자리를 그리지 않는다. 항목을 고르면 그 기간을 가리키는 인자를 단 같은 페이지 요청이 되고 목록 바로 아래에 그 기간의 상세 자리가 열람 시각에 따라 열기 전 또는 연 뒤로 보인다. 인자에는 생년월일을 넣지 않는다.
> - 결제 복귀(Q-fortune-calendar-38 답대로): 결제 화면에는 경계를 알리는 표시를 두지 않는다. 결제 복귀 경로는 산 기간이 지금 기간이면 지금 기간 상세 자리로, 경계를 넘겼으면 그 기간을 고른 지난 기간 상세 자리로 돌려보낸다. 돌려보낸 상세 자리 맨 위(제목 바로 아래)에 `결제가 확인됐어요.` 로 시작하고 산 기간을 적은 문구(`paid_notice`)를 한 번 보인다. 이 문구는 결제 복귀 요청에만 있고 같은 페이지를 다시 열면 없다. 그룹 상세의 복귀는 UXDR-0007 이 정한다.
> - 바뀌는 날 안내와 홈 화면 추가 안내는 캡션 크기 회색 글 두 줄로 한 줄 운세 바로 아래에 둔다. 홈 화면 추가 안내는 두 페이지가 같은 문장이다. 운영체제별 추가 방법 설명이나 설치 버튼은 두지 않는다.
> - 그해 궁합 문장은 기존 궁합 내용의 무료 부분, 6축 점수 바로 위에 `<YYYY>년 두 사람` 제목과 함께 둔다. 6축 점수와 match-deep 자리는 바꾸지 않는다(REQ-fortune-calendar-044).
> - 한국어가 아닌 페이지에는 이 결정이 더하는 어느 자리도 그리지 않는다. 이미 산 이번 주 상세·올해 상세(연 것과 열지 않은 것)도 그리지 않고 같은 주소의 한국어 페이지에서 본다(REQ-fortune-calendar-041, AC-fortune-calendar-041).

### 5.11 UXDR-0006: 세 새 상품의 열기 전·결제 화면 문구와 열기 고지의 대상

- 출처: `decisions/uxdr/0006-new-product-open-and-checkout-copy.md` (승인 blob `1c422effb6a47f00deaa6fa5b36d3007b3befb1a`)

Decision 절 원문:

> **결정**: 세 상품의 상세 자리와 결제 화면은 UXDR-0002·0003 의 문장 틀을 그대로 쓰고 상품 이름과 "누가 열 수 있나" 만 상품마다 바꾸며, 그룹 상세(남은 그룹 상세 포함)는 "누구나 열기" 고지 대신 "이 브라우저에서만 열 수 있다" 는 열기 고지를 같은 자리에 두고, 로또 번호를 말하는 문구는 당첨·확률·행운을 떠올리게 하는 낱말 없이 "재미로 보는 번호" 로만 설명한다.
>
> 부연:
>
> | 상품 | 열기 전 고지(상세 자리, `~요`) | 결제 화면 고지(`~습니다`) |
> |---|---|---|
> | 이번 주 상세 | 이 궁합 링크를 가진 사람은 짝을 포함해 누구나 열 수 있고, 누가 열든 그때부터 단순 변심으로는 환불할 수 없어요. | 결제가 확인되면 이 궁합 링크를 가진 사람은 짝을 포함해 누구나 어느 브라우저에서나 열어보기를 누를 수 있으며, 누가 열든 그때부터 단순 변심으로는 환불할 수 없습니다. |
> | 올해 상세 | 이 결과 링크를 가진 사람은 누구나 열 수 있고, 누가 열든 그때부터 단순 변심으로는 환불할 수 없어요. | 결제가 확인되면 이 결과 링크를 가진 사람은 누구나 어느 브라우저에서나 열어보기를 누를 수 있으며, 누가 열든 그때부터 단순 변심으로는 환불할 수 없습니다. |
> | 그룹 상세 | 내 기준 그룹 상세는 내 결과가 저장된 이 브라우저에서만 열 수 있고, 열면 그때부터 단순 변심으로는 환불할 수 없어요. | 결제가 확인되면 내 기준 그룹 상세는 내 결과가 저장된 이 브라우저에서만 열 수 있으며, 열면 그때부터 단순 변심으로는 환불할 수 없습니다. 다른 동료에게는 내 기준 상세가 열리지 않습니다. |
>
> - 열기 전 안내 문구는 UXDR-0002 의 문장에서 "리포트" 를 상품 이름으로 바꾼다: `열어보면 단순 변심으로는 환불할 수 없어요. 열어보기를 누르는 순간 <상품 이름> 제공이 시작돼요.`
> - 열어보기 오류 문구도 같은 틀에서 상품 이름만 바꾼다: `<상품 이름>을/를 열지 못했어요. 열어보기를 다시 눌러 주세요.` 와 그 오프라인 판.
> - 남은 그룹 상세(UX-fortune-calendar-09)의 열지 않은 판도 그룹 상세의 열기 고지·안내 문구·오류 문구를 그대로 쓴다.
> - 결제 화면은 UX-open-to-unlock-04 의 순서(상품 정보 → 상품 제공 방법 → 청약철회 안내 → 고지 → 결제 확인 칸 → 결제 버튼)와 청약철회 안내 문장, 결제 버튼 이름 `결제하기` 를 그대로 쓴다. 이 에픽은 상품이 새로 생겨 상품 정보 칸(상품 이름·대상 줄·금액 줄·담긴 것 설명)을 시안에 함께 그린다. 금액 줄은 세 상품 모두 `1,000원 · 한 번만 결제` 다.
> - 대상 줄은 사는 것이 무엇인지 기간까지 적는다: `대상: 이 궁합 · <M>월 <D>일(월)부터 시작하는 주`, `대상: 이 결과 · <YYYY>년`, `대상: 이 그룹의 내 기준 · <YYYY>년`. 대상 줄 아래에 경계 알림은 두지 않는다(Q-fortune-calendar-38).
> - 그룹 상세 결제 화면의 담긴 것 설명과 상품 제공 방법은 해 단위의 뜻(축별 점수·풀이는 해가 바뀌어도 같고 같이 일하는 요령은 산 해의 것만 열림)과 그룹이 지워지거나 내가 나가도 산 상세가 그때의 동료로 내 결과 화면에 남는다는 것(REQ-fortune-calendar-052·054·062·063)을 결제 전에 적는다.
> - 그룹 상세 고지 Key 는 뜻이 달라 `anyone_opens_notice` 가 아니라 `open_notice` 다. 자리와 강조(색 띠 칸, 열어보기 버튼 바로 앞, 결제 버튼 앞)는 같다.
> - 로또 번호 문구: 섹션 이름은 `로또 번호 5게임`, 결제 화면 설명은 `로또 번호 5게임(1부터 45까지의 수 가운데 6개씩 5줄, 재미로 보는 번호)`, 연 뒤 번호 아래 한 줄은 `재미로 보는 번호예요.` 다. "행운 번호", "당첨", "확률", "적중", "분석으로 고른", "운이 좋은 번호" 같은 표현을 쓰지 않는다. 운세로 번호를 골랐다는 말도 하지 않는다(번호와 운세의 인과를 암시하지 않는다). 번호는 공 그림·색 구분 없이 ` · ` 로 나눈 글 한 줄로 보인다.
> - 확정 금지 표현 목록(REQ-fortune-calendar-015)이 나오면 이 문구를 대조하고 바뀌면 화면 명세 표를 먼저 고친다.

### 5.12 UXDR-0007: 직장 그룹 화면의 멤버·그룹 표시, 처리 중과 실패, 확인 창, 혼자인 그룹, 결제 복귀

- 출처: `decisions/uxdr/0007-work-group-screens.md` (승인 blob `e132c46dfc106fce96a35d10e1d8d4fdc7d93288`)

Decision 절 원문:

> **결정**: 동료는 들어온 순서의 고정 번호 `동료 <N>` 으로, 그룹은 만든 날짜 `<YYYY>년 <M>월 <D>일에 만든 그룹` 으로만 가리키고, 네 그룹 동작은 누른 버튼 자리의 비활성·진행 문구와 버튼 바로 아래 오류 문구라는 한 꼴로 처리하며, 나가기·그룹 지우기는 그 결과를 사실대로 적은 확인 창을 거치고, 혼자인 그룹은 초대 안내와 초대 링크 한 묶음을 간단판 목록 자리에 하나만 보이며, 그룹 상세 결제 복귀는 그룹이 남아 있고 내가 멤버면 그룹 페이지로, 아니면 내 결과 페이지의 남은 그룹 상세 자리로 보낸다.
>
> 부연:
>
> - 멤버 표시: N 은 그룹에 들어온 순서(만든 사람 1)이고 나간 사람이 있어도 다시 매기지 않는다. 보는 사람 자신은 제목 아래 `나: 동료 <N>` 으로 알린다. 남은 그룹 상세(UX-fortune-calendar-09)는 지운 때나 나간 때의 번호를 그대로 쓴다. 이름·별명 칸을 새로 받지 않는다(REQ-fortune-calendar-023 의 입력을 늘리지 않고 개인정보를 더 모으지 않는다).
> - 그룹 표시: 결과 페이지의 그룹 링크(UX-fortune-calendar-05)와 남은 그룹 상세의 그룹 줄(UX-fortune-calendar-09)은 그룹을 만든 날짜(KST)로 가리킨다. 그룹 링크 옆에는 `내가 만든 그룹` 또는 `초대받아 들어간 그룹` 을 붙인다. 남은 그룹 상세의 그룹 줄에는 `지워진 그룹` 또는 `내가 나온 그룹` 을 붙인다.
> - 그룹 자리(UX-fortune-calendar-05)는 결과 소유 쿠키를 가진 브라우저의 한국어 결과 페이지에만 그린다. 지금 든 그룹이 있으면 그 링크 목록이 위에, 그룹 만들기 버튼이 아래에 늘 있다(analysis.md N절 「이 분석이 고른 것」).
> - 처리 중·실패 꼴: 누른 버튼이 `disabled`·`aria-busy="true"` 로 남고 안에 진행 표시와 `만드는 중…`·`들어가는 중…`·`나가는 중…`·`지우는 중…`(`role="status"`). 실패하면 상태를 바꾸지 않고 버튼 바로 아래에 `<동작>하지 못했어요. <버튼 이름>을/를 다시 눌러 주세요.` 와 오프라인 판을 `role="alert"` 로 보인다. 들어오기 실패 때 넣은 값을 입력 칸에 남긴다. 연결이 돌아와도 자동으로 다시 보내지 않는다. 그룹 페이지에서는 나가기·지우기 가운데 하나를 처리하는 동안 둘 다 비활성이다. 나가기·그룹 지우기의 진행 중 표시는 확인 창에서 확인을 누른 뒤부터다(PRD N절 Q-fortune-calendar-46).
> - 확인 창(REQ-fortune-calendar-060): `role="dialog"`·`aria-modal="true"` 창이고 열릴 때 초점을 창 제목으로, 닫힐 때 누른 버튼으로 돌려준다. 버튼은 `취소` 와 `나가기`/`지우기` 둘이고 취소가 먼저다. 창 문장은 그 동작의 결과를 사실대로 적는다.
>
> | 경우 | 창 제목 | 창 문장 | 더하는 문장 |
> |---|---|---|---|
> | 나가기 | 그룹에서 나갈까요? | 나가면 모든 동료의 화면에서 나와의 궁합이 사라져요. | 멤버로 남은 만든 사람이면 `내가 나가도 그룹은 남은 동료끼리 남고, 그 뒤에는 누구도 그룹을 지울 수 없어요.`(REQ-fortune-calendar-050). 이 그룹의 그룹 상세를 산 구매(결제 확인·환불 안 됨)가 있으면 `산 그룹 상세는 나간 때의 동료로 내 결과 페이지에 남아요.`(REQ-fortune-calendar-063) |
> | 그룹 지우기 | 그룹을 지울까요? | 지우면 모든 동료의 화면에서 이 그룹이 사라지고 되돌릴 수 없어요. | 이 그룹의 그룹 상세를 산 구매가 있으면 `산 그룹 상세는 지운 때의 동료로 내 결과 페이지에 남아요.`(REQ-fortune-calendar-052·054) |
>
> - 혼자인 그룹(REQ-fortune-calendar-031·059): 간단판 목록 자리에 `지금 그룹에 동료가 없어요. 아래 초대 링크를 보내 동료를 초대해 보세요.` 와 초대 링크를 보이고, 아래쪽 초대 링크 자리는 그리지 않는다(같은 링크를 두 번 그리지 않는다, PRD N절 Q-fortune-calendar-45 의 읽기). 그룹 상세 구매 버튼은 어디에도 없다. 이미 연 판이나 열기 전 판이 있으면 그 자리는 UXDR-0008 대로 보인다.
> - 가득 참·그룹 없음: 들어오기 화면은 가득 찬 그룹에 보낸 뒤 폼 자리에 `이 그룹은 10명이 모두 들어와 더 들어갈 수 없어요.` 만 보이고 다시 시도 버튼을 두지 않는다. 넣은 입력은 저장하지 않는다. 지워진 그룹과 없는 그룹은 가르지 않고 `이 그룹은 없어요. 지워졌거나 주소가 맞지 않아요.` 만 보인다. 두 문구 모두 멤버 표시·수를 담지 않는다.
> - 처음 들어온 기기 안내(REQ-fortune-calendar-061): 들어오기 화면의 그룹이 있다는 문구 바로 아래, 입력 폼 앞에 `이미 이 그룹에 들어왔다면 처음 들어온 기기에서 그룹을 열어 주세요. 여기서 다시 들어오면 새 동료로 한 번 더 들어가게 돼요.` 를 둔다.
> - 들어오기 화면과 그룹 페이지·그룹 상세 결제 화면은 `<meta name="robots" content="noindex">` 를 단다. 한국어가 아닌 언어 경로의 그룹 주소·초대 링크는 화면을 그리지 않고 한국어 경로로 옮긴다(REQ-fortune-calendar-057).
> - 그룹 상세 결제 복귀: 결제가 확인된 때 그 그룹이 있고 결제한 멤버가 그 그룹의 멤버면 그룹 페이지(UX-fortune-calendar-07)의 산 해 자리로, 그룹이 지워졌거나 결제한 멤버가 나갔으면 그 멤버의 한국어 결과 페이지의 남은 그룹 상세 자리(UX-fortune-calendar-09)로 보낸다. 어느 쪽이든 그 자리 맨 위에 UXDR-0005 의 결제 확인 문구를 보인다.
> - 남은 그룹 상세는 결과 페이지의 그룹 자리 아래에 그룹·산 해마다 판 하나씩 쌓고 그룹 주소로 가는 링크를 두지 않는다. 소유 쿠키를 가진 브라우저의 한국어 결과 페이지 응답에만 담는다.

### 5.13 UXDR-0008: 그룹 상세를 해와 상관없는 축 부분과 해마다의 요령 부분으로 나눠 놓고, 남은 그룹 상세는 그룹·해마다 판 하나로 보인다

- 출처: `decisions/uxdr/0008-group-deep-year-split-and-kept-panels.md` (승인 blob `6e71a9bca783858f277901da1904f836075f10f3`)

Decision 절 원문:

> **결정**: 그룹 페이지의 내 기준 그룹 상세 자리는 위에 동료마다 축별 점수·축별 풀이 카드(축 부분)를, 그 아래 해 하나의 `<YYYY>년 같이 일하는 요령` 자리(요령 부분)를 두고, 연 해가 하나라도 있으면 축 부분을 늘 열어 둔 채 요령 부분만 그 해의 구매 기록에 따라 사지 않은 표시·열기 전·연 뒤로 바꾸며, 지난해는 그 해의 요령만 다시 보이고, 결과 페이지의 남은 그룹 상세는 그룹·해마다 축 부분과 그 해 요령을 한 카드에 담은 판 하나로 보인다.
>
> 부연:
>
> | 이 멤버 기준 구매 기록 | 축 부분 | 요령 부분(지금 해) |
> |---|---|---|
> | 연 해 없음, 지금 해 구매 없음(결제 확인 전·환불됨만 있음 포함) | 축 부분과 요령 부분 대신 소개·담긴 것(축별 점수·축별 풀이·같이 일하는 요령)·`<YYYY>년 그룹 상세 구매하기 · 1,000원`. 혼자인 그룹이면 자리를 그리지 않는다(UXDR-0007) | 없음 |
> | 연 해 없음, 지금 해 열기 전 | 축 부분과 요령 부분 대신 열기 전 표시. 목차는 세 항목 | 없음 |
> | 연 해 있음, 지금 해 연 뒤 | 동료 카드마다 축 점수 줄·축별 풀이 | 동료마다 그 해 요령 |
> | 연 해 있음(지난해), 지금 해 구매 없음 | 동료 카드마다 축 점수 줄·축별 풀이(연 판과 같은 문자열) | 소개 한 줄과 `<YYYY>년 그룹 상세 구매하기 · 1,000원`(멤버 2명 이상일 때만). 요령 문장은 응답에 없다 |
> | 연 해 있음(지난해), 지금 해 열기 전 | 위와 같다 | 열기 전 표시. 목차는 `같이 일하는 요령` 한 항목 |
> | 동료 0명(산 뒤 모두 나감) | 축 부분 자리에 동료가 모두 떠났다는 문구. 동료 카드가 없다 | 그리지 않는다 |
>
> - 구매 버튼은 동료마다 두지 않고 요령 부분 하나에 둔다. 그룹 상세는 멤버 기준·해 하나를 사는 단건이라 버튼이 여럿이면 동료마다 따로 사는 것으로 읽힐 수 있다(analysis.md N절).
> - 지난해 목록 머리말은 `지난해 같이 일하는 요령` 이고 이 멤버 기준으로 산 지난해(결제 확인·환불 안 됨)가 최근부터 `<YYYY>년` 으로 보인다. 해를 고르면 목록 바로 아래에 그 해의 요령 부분(같은 Key `tips_area`)이 열람 시각에 따라 열기 전 또는 연 뒤로 보인다. 축 부분은 위에 이미 있어 되풀이하지 않는다. 연 해가 하나도 없는 채 지난해 구매만 열기 전이면 고른 자리의 열기 전 목차는 세 항목이고 열면 축 부분이 위에 열린다.
> - 동료 카드와 요령 줄은 간단판 목록과 같은 동료 번호 순이다. 산 뒤 들어온 동료는 추가 결제 없이 더해지고 지난해 요령에도 더해진다(PRD N절 Q-fortune-calendar-30). 나간 동료와 결과를 지운 동료는 빠진다.
> - 동료가 모두 떠났다는 문구: 그룹 페이지는 `동료가 모두 떠나 보여 줄 궁합이 없어요. 새 동료가 들어오면 여기에 더해져요.`, 남은 그룹 상세는 `동료가 모두 떠나 보여 줄 궁합이 없어요.` 다(남은 상세에는 새 동료가 더해지지 않는다, REQ-fortune-calendar-062·063).
> - 남은 그룹 상세 판: 제목 `<YYYY>년 내 기준 그룹 상세`, 그룹 줄 `<YYYY>년 <M>월 <D>일에 만든 그룹 · 지워진 그룹`(또는 `· 내가 나온 그룹`), 판이 남은 까닭 문장, 동료마다 카드(축 점수 줄·축별 풀이·그 해 요령). 판은 해가 최근인 것부터 쌓고 같은 해면 그룹을 만든 날짜가 최근인 것부터다. 열지 않은 판은 그 판 자리 안에서 열기 전 표시를 보이고 목차는 세 항목이다. 새해 구매 버튼과 새해 요령 자리는 없다(REQ-fortune-calendar-047).

### 5.14 UXDR-0009: 시안 원본을 html-file 에서 Claude Design 캔버스로 옮기고 화면·상태와 문구는 그대로 둔다

- 출처: `decisions/uxdr/0009-claude-design-canvas.md` (승인 blob `91ac3cf0038f46c41fce19c48a30ab2c519625db`)

Decision 절 원문:

> **결정**: 화면 명세 아홉 장이 정한 화면·상태를 Claude Design 캔버스 하나에 390×844 아트보드 하나씩(`UX-fortune-calendar-NN.<상태>.dc.html`)으로 옮기고, 지난 스냅샷에 있던 49개는 요소 구조·`data-ux-key`·보이는 문구·중립 토큰 값을 html-file 원본과 같게 두며, html-file 원본 디렉토리는 지운다. 이번 반복에 Q-fortune-calendar-53 답(REQ-fortune-calendar-065)으로 더한 UX-fortune-calendar-07 confirm-last 하나를 더해 50개다.
>
> 부연:
>
> - 캔버스: `screens/source.json` 의 `tool_ref.url`. 반복마다 새 캔버스를 만들지 않고 이 캔버스를 고친다.
> - 아트보드 배치: 화면마다 한 줄, 줄 안에서 상태를 화면 명세 상태 절 순서(default → loading → empty → error → offline → 추가 상태)로 놓는다. 화면 명세의 상태 이름과 아트보드 파일 이름의 상태 자리가 같다. 상태 절이 `na:` 인 상태는 아트보드를 두지 않는다.
> - 토큰: html-file 의 `tokens.css`·`screens.css` 값을 아트보드마다 `<helmet><style>` 안으로 옮겼다. 회수 경로가 아트보드·`canvas.json`·런타임만 받으므로 따로 둔 CSS 파일은 렌더에 닿지 않아서다. 색·글꼴·간격 값은 바꾸지 않았다(Q-fortune-calendar-54 답대로).
> - 런타임 문법(`{{…}}`)은 쓰지 않는다. Key 요소의 문구는 명세 문구를 그대로 적어 검사기가 정적 소스로 대조한다(claude-design.md 3절 4).
> - 시안의 점선 칸(`기존 …`)과 앱 머리줄은 위치를 보이는 자리표시이고 구현 문구가 아니다. 이 규칙은 html-file 때와 같다.
> - 상태 PNG 는 L1 이 회수한 아트보드를 렌더해 같은 파일 이름(`screens/UX-fortune-calendar-NN.<상태>.png`)으로 다시 찍는다.
