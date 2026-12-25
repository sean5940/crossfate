/** 입춘 쪽의 이름과 검색에 나가는 글이다. 해와 날짜는 지금 때를 따라간다. */

/** 글을 고친 날이다. 구조화 데이터의 `dateModified` 가 이 값이다. */
export const IPCHUN_UPDATED = "2026-12-26";

export const IPCHUN_TEXTS = {
  /** 바닥글처럼 해가 바뀌어도 그대로 둘 자리의 이름이다. */
  name: "입춘첩",
  /** 빌드 때 한 번 만드는 목록(llms.txt)에 쓰는 이름이다. */
  listName: "입춘 날짜와 입춘대길 입춘첩 인쇄",
  heading: "{year}년 입춘 날짜와 입춘첩",
  title: "{year}년 입춘 날짜와 시간, 입춘대길 입춘첩 인쇄",
  description: "{year}년 입춘은 {date} {weekday} {clock:이에요}. 대문에 붙이는 입춘대길 건양다경을 A4로 뽑거나 가족에게 보내요. 글귀의 뜻과 붙이는 법도 적었어요.",
  /** 받은 사람이 대화방에서 읽는 제목이다. */
  sentTitle: "입춘대길 건양다경, {year}년 입춘은 {date}",
  shareTitle: "입춘첩\n뽑아 붙이기",
  shareLine: "입춘대길 건양다경",
  /** 다른 쪽이 이 쪽을 부르는 링크 글이다. */
  entry: "입춘첩 뽑아서 붙이기",
} as const;
