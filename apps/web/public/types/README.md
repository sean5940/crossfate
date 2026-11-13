# 유형 그림

32 유형마다 SVG 한 장(`<그림 이름>.svg`)이 있다. 그림 이름은 `packages/narrate/src/typeNames.ts` 의
유형 이름 대응을 따른다. 결과 화면·궁합 카드·유형 해설·공유 이미지가 같은 파일을 쓴다(ADR-0029 2.10).

파일은 `node scripts/import-type-art.mjs <SVG 폴더>` 로만 넣는다. 스크립트가 아래 규칙을 보고
`apps/web/lib/design/type-emblems.sha256.json` 과 `apps/web/lib/artVersion.ts` 의 해시를 다시 쓴다.

- 칠 색(`fill`·`stroke`·`stop-color`)은 `apps/web/lib/design/pastel-tokens.ts` 의 값만 쓴다.
- `filter`·`mask`·`opacity`·`xlink:href`·외부 주소 `href` 를 쓰지 않는다. 공유 이미지를 그리는 satori 가 못 그린다.
- 남색 원·별·달 장식을 두지 않는다. 바탕은 ink 면에 peach·lilac 빛이다(UXDR-0022).
- 32장이 다 서야 넣는다. 일부만 바꿔 내보내지 않는다.
