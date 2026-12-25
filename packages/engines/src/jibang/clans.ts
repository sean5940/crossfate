/**
 * 본관과 성의 한자다. 위키백과의 본관 항목(광주 김씨 하나는 신문 기사)과 한국민족문화대백과사전이 같은 글자로 적은 줄만 둔다.
 * 줄마다의 원문 조각은 `__tests__/clan-sources.json` 에 있고 시험이 모든 줄을 그 두 원문과 견준다.
 *
 * 한 글자만 틀려도 남의 지방이 된다. 한 곳에서만 본 본관은 넣지 않는다. 표에 없으면 화면이 한글 지방을 권한다.
 * 성은 첫소리가 바뀐 꼴(유·임·노·나·양·여·이)로 적는다.
 */
export interface Clan {
  seat: string;
  surname: string;
  seatHanja: string;
  surnameHanja: string;
}

/** 성마다 「본관 한자」 를 늘어놓은 표다. 열쇠는 「성 한자」 다. */
const ROWS: Readonly<Record<string, string>> = {
  "강 \u59dc": "진주 \u6649\u5dde",
  "고 \u9ad8": "장흥 \u9577\u8208, 제주 \u6fdf\u5dde",
  "공 \u5b54": "곡부 \u66f2\u961c, 창원 \u660c\u539f",
  "곽 \u90ed": "현풍 \u7384\u98a8",
  "구 \u5177": "능성 \u7dbe\u57ce",
  "권 \u6b0a": "안동 \u5b89\u6771",
  "김 \u91d1": "강릉 \u6c5f\u9675, 개성 \u958b\u57ce, 경주 \u6176\u5dde, 광산 \u5149\u5c71, 광주 \u5149\u5dde, 광주 \u5ee3\u5dde, 김녕 \u91d1\u5be7, 김해 \u91d1\u6d77, 도강 \u9053\u5eb7, 부안 \u6276\u5b89, 삼척 \u4e09\u965f, 상산 \u5546\u5c71, 서흥 \u745e\u8208, 선산 \u5584\u5c71, 수안 \u9042\u5b89, 수원 \u6c34\u539f, 안동 \u5b89\u6771, 양근 \u694a\u6839, 연안 \u5ef6\u5b89, 예안 \u79ae\u5b89, 울산 \u851a\u5c71, 의성 \u7fa9\u57ce, 장연 \u9577\u6df5, 전주 \u5168\u5dde, 청도 \u6df8\u9053, 청풍 \u6df8\u98a8, 풍산 \u8c4a\u5c71, 해평 \u6d77\u5e73",
  "나 \u7f85": "금성 \u9326\u57ce, 나주 \u7f85\u5dde",
  "남 \u5357": "영양 \u82f1\u967d, 의령 \u5b9c\u5be7",
  "노 \u76e7": "광주 \u5149\u5dde, 풍천 \u8c4a\u5ddd",
  "문 \u6587": "남평 \u5357\u5e73",
  "민 \u9594": "여흥 \u9a6a\u8208",
  "박 \u6734": "무안 \u52d9\u5b89, 밀성 \u5bc6\u57ce, 밀양 \u5bc6\u967d, 반남 \u6f58\u5357, 순천 \u9806\u5929, 영해 \u5be7\u6d77, 울산 \u851a\u5c71, 죽산 \u7af9\u5c71, 진원 \u73cd\u539f, 평주 \u5e73\u5dde, 함양 \u54b8\u967d",
  "방 \u65b9": "온양 \u6eab\u967d",
  "배 \u88f5": "분성 \u76c6\u57ce, 성주 \u661f\u5dde, 흥해 \u8208\u6d77",
  "백 \u767d": "남포 \u85cd\u6d66, 대흥 \u5927\u8208, 수원 \u6c34\u539f",
  "변 \u535e": "밀양 \u5bc6\u967d, 초계 \u8349\u6eaa",
  "변 \u908a": "원주 \u539f\u5dde",
  "서 \u5f90": "달성 \u9054\u57ce, 대구 \u5927\u4e18, 이천 \u5229\u5ddd",
  "성 \u6210": "창녕 \u660c\u5be7",
  "손 \u5b6b": "경주 \u6176\u5dde, 밀양 \u5bc6\u967d, 일직 \u4e00\u76f4",
  "송 \u5b8b": "야로 \u51b6\u7210, 여산 \u792a\u5c71, 은진 \u6069\u6d25",
  "신 \u613c": "거창 \u5c45\u660c",
  "신 \u7533": "고령 \u9ad8\u9748, 평산 \u5e73\u5c71",
  "신 \u8f9b": "영산 \u9748\u5c71",
  "심 \u6c88": "삼척 \u4e09\u965f, 청송 \u9751\u677e",
  "안 \u5b89": "광주 \u5ee3\u5dde, 순흥 \u9806\u8208, 안산 \u5b89\u5c71, 죽산 \u7af9\u5c71",
  "양 \u6881": "제주 \u6fdf\u5dde",
  "양 \u694a": "청주 \u6df8\u5dde",
  "어 \u9b5a": "함종 \u54b8\u5f9e",
  "엄 \u56b4": "영월 \u5be7\u8d8a",
  "오 \u5433": "고창 \u9ad8\u655e, 나주 \u7f85\u5dde, 동복 \u540c\u798f, 해주 \u6d77\u5dde, 화순 \u548c\u9806",
  "우 \u79b9": "단양 \u4e39\u967d",
  "원 \u5143": "원주 \u539f\u5dde",
  "유 \u5289": "강릉 \u6c5f\u9675",
  "유 \u516a": "고령 \u9ad8\u9748, 기계 \u675e\u6eaa",
  "유 \u67f3": "고흥 \u9ad8\u8208, 문화 \u6587\u5316, 선산 \u5584\u5c71, 전주 \u5168\u5dde, 정주 \u8c9e\u5dde, 진주 \u6649\u5dde, 풍산 \u8c4a\u5c71",
  "윤 \u5c39": "남원 \u5357\u539f, 무송 \u8302\u677e, 칠원 \u6f06\u539f, 파평 \u5761\u5e73, 함안 \u54b8\u5b89, 해남 \u6d77\u5357, 해평 \u6d77\u5e73",
  "이 \u674e": "경주 \u6176\u5dde, 고성 \u56fa\u57ce, 공주 \u516c\u5dde, 광산 \u5149\u5c71, 광주 \u5149\u5dde, 광주 \u5ee3\u5dde, 덕수 \u5fb7\u6c34, 벽진 \u78a7\u73cd, 성산 \u661f\u5c71, 성주 \u661f\u5dde, 양성 \u967d\u57ce, 여주 \u9a6a\u5dde, 연안 \u5ef6\u5b89, 영천 \u6c38\u5ddd, 용인 \u9f8d\u4ec1, 인천 \u4ec1\u5ddd, 재령 \u8f09\u5be7, 전의 \u5168\u7fa9, 전주 \u5168\u5dde, 진보 \u771e\u5bf6, 진성 \u771e\u57ce, 평창 \u5e73\u660c, 한산 \u97d3\u5c71, 함평 \u54b8\u5e73, 합천 \u965c\u5ddd",
  "임 \u6797": "나주 \u7f85\u5dde, 전주 \u5168\u5dde, 평택 \u5e73\u6fa4",
  "임 \u4efb": "장흥 \u9577\u8208, 풍천 \u8c4a\u5ddd",
  "장 \u5f35": "결성 \u7d50\u57ce, 덕수 \u5fb7\u6c34, 안동 \u5b89\u6771, 인동 \u4ec1\u540c",
  "전 \u5168": "나주 \u7f85\u5dde, 정선 \u65cc\u5584, 천안 \u5929\u5b89",
  "전 \u7530": "담양 \u6f6d\u967d",
  "정 \u912d": "경주 \u6176\u5dde, 광주 \u5149\u5dde, 나주 \u7f85\u5dde, 동래 \u6771\u840a, 연일 \u5ef6\u65e5, 온양 \u6eab\u967d, 진주 \u6649\u5dde, 청주 \u6df8\u5dde, 초계 \u8349\u6eaa, 하동 \u6cb3\u6771, 해주 \u6d77\u5dde",
  "정 \u4e01": "나주 \u7f85\u5dde, 영광 \u9748\u5149, 영성 \u9748\u57ce",
  "제 \u8af8": "칠원 \u6f06\u539f",
  "조 \u66fa": "남평 \u5357\u5e73, 창녕 \u660c\u5be7",
  "조 \u8d99": "배천 \u767d\u5ddd, 양주 \u694a\u5dde, 옥천 \u7389\u5ddd, 임천 \u6797\u5ddd, 평양 \u5e73\u58e4, 풍양 \u8c4a\u58e4, 한양 \u6f22\u967d, 함안 \u54b8\u5b89, 횡성 \u6a6b\u57ce",
  "주 \u5468": "상주 \u5c19\u5dde",
  "주 \u6731": "신안 \u65b0\u5b89",
  "지 \u6c60": "충주 \u5fe0\u5dde",
  "진 \u9673": "여양 \u9a6a\u967d",
  "차 \u8eca": "연안 \u5ef6\u5b89",
  "채 \u8521": "인천 \u4ec1\u5ddd, 평강 \u5e73\u5eb7",
  "천 \u5343": "영양 \u6f41\u967d",
  "최 \u5d14": "강릉 \u6c5f\u9675, 강화 \u6c5f\u83ef, 경주 \u6176\u5dde, 삭녕 \u6714\u5be7, 수원 \u6c34\u539f, 영천 \u6c38\u5ddd, 전주 \u5168\u5dde, 충주 \u5fe0\u5dde, 탐진 \u803d\u6d25, 해주 \u6d77\u5dde, 화순 \u548c\u9806",
  "하 \u6cb3": "진양 \u664b\u967d, 진주 \u6649\u5dde",
  "한 \u97d3": "청주 \u6df8\u5dde",
  "허 \u8a31": "김해 \u91d1\u6d77, 양천 \u967d\u5ddd",
  "홍 \u6d2a": "남양 \u5357\u967d, 풍산 \u8c4a\u5c71",
  "황 \u9ec3": "장수 \u9577\u6c34, 창원 \u660c\u539f, 평해 \u5e73\u6d77, 회덕 \u61f7\u5fb7",
};

export const CLANS: readonly Clan[] = Object.entries(ROWS).flatMap(([key, seats]) => {
  const [surname = "", surnameHanja = ""] = key.split(" ");
  return seats.split(", ").map((row) => {
    const [seat = "", seatHanja = ""] = row.split(" ");
    return { seat, surname, seatHanja, surnameHanja };
  });
});
