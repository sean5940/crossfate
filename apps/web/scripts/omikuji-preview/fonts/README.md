# 미리보기 그림 글꼴

`../render.mts` 가 공유 미리보기 PNG 를 그릴 때 쓰는 글꼴 두 벌의 출처와 라이선스다. 이 폴더에는 글꼴 파일을 두지 않는다.
스크립트는 개발 의존으로 받은 `@fontsource/*` 패키지의 woff 를 `node_modules` 에서 바로 읽는다. 저장소에 바이너리를 복사해 두지 않아도 되고 판을 올릴 때 `package.json` 한 줄만 바꾸면 된다. satori 가 woff2 를 읽지 못해 woff 를 쓴다.

| 쓰는 곳 | 글꼴 | 패키지(개발 의존) | 읽는 파일 | 라이선스 |
|---|---|---|---|---|
| 시조 세 줄·재 상태 제목 | Nanum Brush Script (Copyright 2010 NHN Corporation, Sandoll Communications 디자인) | `@fontsource/nanum-brush-script` 5.3.0 | `files/nanum-brush-script-korean-400-normal.woff`, `files/nanum-brush-script-latin-400-normal.woff` | SIL Open Font License 1.1 |
| 단계 이름·낙관·아래 표기 | Gowun Dodum (Copyright 2021 The Gowun Dodum Project Authors) | `@fontsource/gowun-dodum` 5.3.0 | `files/gowun-dodum-korean-400-normal.woff`, `files/gowun-dodum-latin-400-normal.woff` | SIL Open Font License 1.1 |

- 라이선스 전문은 각 패키지의 `LICENSE` 파일에 있다(`node_modules/@fontsource/<이름>/LICENSE`). OFL 은 글꼴을 그림에 넣어 배포하는 것을 허용하고 글꼴 파일 자체를 팔지만 않으면 된다.
- 결과 PNG 에는 글꼴 파일이 들어가지 않고 글자 모양만 그려진다.

## 다시 그리는 법

```
corepack pnpm --filter @crossfate/web omikuji:previews
```

- 기본 출력은 `apps/web/public/omikuji/og/<판>/` 이다. 다른 폴더로 그려 보려면 `-- --out <폴더>` 를 붙인다.
- 문구 풀(`apps/web/content/omikuji/verses.ko.ts`)을 고치면 같은 커밋에서 다시 그린다. `omikuji preview assets match pool` 시험이 `manifest.json` 해시와 지금 풀을 견줘 막는다.
- 수묵화 원본은 `../ink/<단계>.png` 에 둔다(satori 가 webp 를 못 읽어 PNG 원본을 쓴다). 원본이 없는 단계는 빈 화선지로 그리고 스크립트가 「수묵화 없이 그림」 한 줄을 낸다.
- 입력 해시는 수묵화 파일 이름만 본다. 원본 그림을 넣거나 바꾼 뒤에는 시험이 오래된 PNG 를 못 잡으니 꼭 다시 돌린다. 운영에 이미 나간 그림을 바꿀 때는 `OMIKUJI_PREVIEW_VERSION`(`apps/web/server/omikuji/paths.ts`)을 올려 메신저의 이미지 주소 캐시를 피한다.
