/** 지역을 고르는 칸이 브라우저에서 쓰는 자료의 꼴이다. */
export interface Region {
  id: number;
  name: string;
  /** 보내는 글에 넣는 이름이다. */
  sendName: string;
  /** 네 자리 시각이다. `1845` */
  moonrise: string;
}

export interface RegionGroup {
  name: string;
  places: readonly Region[];
}
