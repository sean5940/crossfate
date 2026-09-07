/**
 * 유형 문양.
 *
 * 참고한 서비스는 유형마다 그린 그림을 붙인다. 우리는 그림을 그릴 수단이
 * 없으므로 다섯 축의 방향을 도형으로 옮겨 문양을 만든다. 서른두 가지가
 * 서로 다르게 보이고, 같은 유형이면 언제나 같은 모양이 나온다.
 *
 * 나중에 실제 그림을 붙이게 되면 이 값들을 그림 파일 이름으로 바꾸면 된다.
 * 화면 쪽은 문양을 그리는 방법을 몰라도 되게 값만 내보낸다.
 */

export interface EmblemSpec {
  /** 바탕색. 유형마다 다르다. */
  hue: number;
  /** 중심에서 뻗는 갈래 수. */
  rays: number;
  /** 갈래가 밖으로 뻗는지 안으로 모이는지. */
  outward: boolean;
  /** 중심 도형의 꼭짓점 수. 0이면 원이다. */
  corners: number;
  /** 바깥 테두리를 두르는가. */
  ring: boolean;
  /** 테두리를 점선으로 그리는가. */
  dashed: boolean;
  /** 중심의 밝기. 0에서 1 사이. */
  glow: number;
}

/**
 * 축 조합에서 문양을 만든다.
 *
 * 성향은 갈래가 뻗는 방향, 재물은 중심 도형, 관계는 갈래 수, 일은 테두리,
 * 시기는 색과 밝기를 맡는다. 다섯 축이 각각 다른 요소를 맡으므로 축 하나만
 * 달라도 문양이 눈에 띄게 바뀐다.
 */
export function emblemFor(key: string): EmblemSpec {
  const [temperament, wealth, relation, work, timing] = key.split("-");

  const outward = temperament === "발산";
  const circulating = wealth === "순환";
  const quick = relation === "속전";
  const broad = work === "확장";
  const late = timing === "만기";

  // 서른두 가지가 색으로도 갈리도록 축 조합을 각도로 편다.
  const bits =
    (outward ? 1 : 0) +
    (circulating ? 2 : 0) +
    (quick ? 4 : 0) +
    (broad ? 8 : 0) +
    (late ? 16 : 0);

  // 황금빛에서 시작해 서른두 갈래로 돌린다. 이웃한 유형끼리 색이 겹치지
  // 않도록 성긴 걸음으로 옮긴다.
  const hue = (42 + bits * 47) % 360;

  return {
    hue,
    rays: quick ? 12 : 8,
    outward,
    corners: circulating ? 0 : 6,
    ring: broad,
    dashed: !broad,
    glow: late ? 0.35 : 0.7,
  };
}

/** 유형 이름으로 문양을 찾을 수 있게 이름과 열쇠를 함께 낸다. */
export function emblemKeyOf(
  temperament: string,
  wealth: string,
  relation: string,
  work: string,
  timing: string,
): string {
  return `${temperament}-${wealth}-${relation}-${work}-${timing}`;
}
