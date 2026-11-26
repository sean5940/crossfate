# 유형 그림

32 유형마다 예전 일러스트 한 쌍이 있다. 화면용 `<그림 이름>.webp` 와 공유 이미지용 `<그림 이름>.jpg` 다.
공유 이미지를 그리는 satori 가 웹피를 못 읽어 jpg 를 따로 둔다. 그림 이름은 `packages/narrate/src/typeNames.ts` 의
유형 이름 대응을 따른다(Product ADR-0051).

파일은 커밋 `e7968547^` 의 같은 파일을 바이트 그대로 되살린 것이다. 다시 인코딩·압축·크기 변형을 하지 않는다.

그림을 바꿀 때는 `node scripts/import-type-art.mjs <그림 폴더>` 로만 넣는다. 스크립트가 64장을 옮기고
`apps/web/lib/design/type-art.manifest.json` 과 `apps/web/lib/artVersion.ts` 의 해시를 다시 쓴다.
`--check` 를 붙이면 쓰지 않고 디스크와 같은지만 본다.

- 32 쌍이 다 서야 넣는다. 일부만 바꿔 내보내지 않는다.
- 파일 머리가 webp(`RIFF`…`WEBP`)·jpg(`FF D8 FF`)가 아니면 넣지 않는다.
- 그림은 1년 캐시라 판 값(`?v=`)이 바뀌어야 새 그림이 나간다. 해시를 손으로 고치지 않는다.
