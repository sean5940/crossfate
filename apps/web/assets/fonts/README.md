# 신년 화면 글꼴

원본은 Google Fonts 저장소(`google/fonts` 의 `ofl/`)에서 2026-12-22 에 받았다. 세 글꼴 모두 SIL OFL 1.1 이고 라이선스 글은 `OFL-*.txt` 다.

| 파일 | 원본 | 쓰는 곳 |
|---|---|---|
| `hahmlet-var.woff2` | Hahmlet 가변(굵기 100~900) | 화면 제목 |
| `gothic-a1-400.woff2`·`-500`·`-700` | Gothic A1 | 화면 본문 |
| `noto-serif-kr-700-branches.ttf` | Noto Serif KR 굵기 700 | 낙관의 지지 열두 글자. 화면과 공유 이미지 |
| `hahmlet-700-og-title.ttf` | Hahmlet 굵기 700 | 공유 이미지 제목 「2027 신년 운세」와 ASCII |

woff2 는 `pyftsubset` 으로 완성형 한글 2,350자, 자모, 라틴·라틴 확장, 문장 부호만 남겼다. 그 밖의 글자는 다음 순위 글꼴로 그린다.
