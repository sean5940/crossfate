/**
 * 유형 이름.
 *
 * 처음에는 이름씨 넷과 꾸밈말 여덟을 곱해 서른두 가지를 만들었다. 조합으로
 * 찍어내니 "뒤섞인 바람"처럼 기계로 만든 티가 나고, 무엇보다 이름씨가
 * 넷뿐이라 같은 낱말이 여덟 번씩 돌아왔다.
 *
 * 서른두 가지에 각각 고유한 이름을 지었다. 사람들이 "나는 무엇"이라고
 * 말할 수 있어야 결과가 밖으로 나간다. 나중에 그림을 붙일 때도 이름 하나에
 * 그림 하나가 맞아떨어진다.
 *
 * 열쇠는 성향, 재물, 관계, 일, 시기 다섯 축의 방향을 이어 붙인 것이다.
 */

export interface TypeName {
  name: string;
  /** 유형을 한 줄로 풀어 쓴 것. */
  blurb: string;
  /**
   * 그림 파일 이름.
   *
   * `apps/web/public/types/` 아래에 이 이름으로 넣으면 도형 문양 대신
   * 그림이 나온다. 없으면 문양이 그대로 쓰인다. 서른두 장을 한 번에
   * 만들지 않아도 되도록 파일 유무로 갈린다.
   */
  art: string;
}

export const TYPE_NAMES: Record<string, TypeName> = {
  // 성향 발산 · 재물 순환
  "발산-순환-속전-확장-만기": {
    name: "구름을 딛는 매",
    blurb: "높이 떠서 멀리 보다가 한 번에 내리꽂는 기운",
    art: "bright-falcon.webp",
  },
  "발산-순환-속전-확장-조기": {
    name: "새벽의 제비",
    blurb: "이른 철에 먼저 날아와 바쁘게 오가는 기운",
    art: "dawn-swallow.webp",
  },
  "발산-순환-속전-심화-만기": {
    name: "노을빛 표범",
    blurb: "때를 기다렸다가 한 자리를 확실히 무는 기운",
    art: "dusk-leopard.webp",
  },
  "발산-순환-속전-심화-조기": {
    name: "불꽃 수탉",
    blurb: "일찍 울어 판을 깨우고 제 자리를 지키는 기운",
    art: "flame-rooster.webp",
  },
  "발산-순환-만전-확장-만기": {
    name: "저녁의 두루미",
    blurb: "천천히 다가가되 걸음이 넓게 뻗는 기운",
    art: "evening-crane.webp",
  },
  "발산-순환-만전-확장-조기": {
    name: "봄바람 나비",
    blurb: "가볍게 옮겨 다니며 넓게 인연을 트는 기운",
    art: "spring-butterfly.webp",
  },
  "발산-순환-만전-심화-만기": {
    name: "서리 맞은 학",
    blurb: "오래 서 있다가 늦은 철에 값이 오르는 기운",
    art: "frost-crane.webp",
  },
  "발산-순환-만전-심화-조기": {
    name: "아침의 사슴",
    blurb: "일찍 자리를 잡고 한 골짜기를 깊이 아는 기운",
    art: "morning-deer.webp",
  },

  // 성향 발산 · 재물 축적
  "발산-축적-속전-확장-만기": {
    name: "금빛 사자",
    blurb: "드러내면서도 쥔 것을 놓지 않는 기운",
    art: "golden-lion.webp",
  },
  "발산-축적-속전-확장-조기": {
    name: "이른 볕의 말",
    blurb: "일찍 달려 나가 자기 몫을 챙겨 두는 기운",
    art: "early-horse.webp",
  },
  "발산-축적-속전-심화-만기": {
    name: "옥빛 공작",
    blurb: "눈에 띄되 한 가지를 오래 다듬는 기운",
    art: "jade-peacock.webp",
  },
  "발산-축적-속전-심화-조기": {
    name: "첫 봄의 범",
    blurb: "일찍 힘을 드러내고 제 영역을 굳히는 기운",
    art: "first-tiger.webp",
  },
  "발산-축적-만전-확장-만기": {
    name: "늦가을 기러기",
    blurb: "무리를 이끌되 서두르지 않는 기운",
    art: "autumn-goose.webp",
  },
  "발산-축적-만전-확장-조기": {
    name: "아침 강의 잉어",
    blurb: "일찍 물살을 타고 넓은 데로 나가는 기운",
    art: "river-carp.webp",
  },
  "발산-축적-만전-심화-만기": {
    name: "겨울 소나무 까치",
    blurb: "한자리에 오래 앉아 늦게 크게 우는 기운",
    art: "winter-magpie.webp",
  },
  "발산-축적-만전-심화-조기": {
    name: "돌 위의 황금 벌",
    blurb: "일찍부터 부지런히 한 곳에 쌓는 기운",
    art: "stone-bee.webp",
  },

  // 성향 축적 · 재물 순환
  "축적-순환-속전-확장-만기": {
    name: "안개 속 여우",
    blurb: "조용히 보다가 결정적인 때에 움직이는 기운",
    art: "mist-fox.webp",
  },
  "축적-순환-속전-확장-조기": {
    name: "이슬 젖은 수달",
    blurb: "물길을 일찍 익혀 여기저기 잘 헤엄치는 기운",
    art: "dew-otter.webp",
  },
  "축적-순환-속전-심화-만기": {
    name: "밤의 부엉이",
    blurb: "혼자 파고들다 늦은 철에 눈이 밝아지는 기운",
    art: "night-owl.webp",
  },
  "축적-순환-속전-심화-조기": {
    name: "댓잎 그늘 고양이",
    blurb: "일찍 자기 자리를 정하고 거기서만 사는 기운",
    art: "bamboo-cat.webp",
  },
  "축적-순환-만전-확장-만기": {
    name: "구름 아래 담비",
    blurb: "느리게 열지만 발이 닿는 곳은 넓은 기운",
    art: "cloud-marten.webp",
  },
  "축적-순환-만전-확장-조기": {
    name: "봄 여울 다람쥐",
    blurb: "일찍 여러 곳에 나눠 묻어 두는 기운",
    art: "stream-squirrel.webp",
  },
  "축적-순환-만전-심화-만기": {
    name: "깊은 못의 구렁이",
    blurb: "오래 잠겨 있다가 늦게 크게 도는 기운",
    art: "deep-serpent.webp",
  },
  "축적-순환-만전-심화-조기": {
    name: "새벽 뜰의 두꺼비",
    blurb: "일찍 한자리를 잡고 조용히 불리는 기운",
    art: "dawn-toad.webp",
  },

  // 성향 축적 · 재물 축적
  "축적-축적-속전-확장-만기": {
    name: "무쇠빛 오소리",
    blurb: "말없이 파다가 늦게 큰 굴을 얻는 기운",
    art: "iron-badger.webp",
  },
  "축적-축적-속전-확장-조기": {
    name: "이른 서리 살쾡이",
    blurb: "일찍 야무지게 챙기고 넓게 살피는 기운",
    art: "frost-lynx.webp",
  },
  "축적-축적-속전-심화-만기": {
    name: "묵은 바위 거북",
    blurb: "느려 보여도 끝까지 남아 값을 받는 기운",
    art: "old-turtle.webp",
  },
  "축적-축적-속전-심화-조기": {
    name: "첫눈의 다람쥐",
    blurb: "일찍부터 모아 두고 한 나무를 지키는 기운",
    art: "snow-squirrel.webp",
  },
  "축적-축적-만전-확장-만기": {
    name: "산그늘 곰",
    blurb: "천천히 크게 자라 늦은 철에 산을 차지하는 기운",
    art: "mountain-bear.webp",
  },
  "축적-축적-만전-확장-조기": {
    name: "이른 들녘 소",
    blurb: "일찍 짐을 지고 넓은 밭을 다 가는 기운",
    art: "field-ox.webp",
  },
  "축적-축적-만전-심화-만기": {
    name: "천년 못의 조개",
    blurb: "오래 닫고 있다가 늦게 알맹이를 내는 기운",
    art: "pearl-clam.webp",
  },
  "축적-축적-만전-심화-조기": {
    name: "옛 뜰의 반딧불이",
    blurb: "작게 일찍 켜서 한자리를 오래 밝히는 기운",
    art: "garden-firefly.webp",
  },
};

/** 기운이 여러 갈래로 섞인 사람에게 붙이는 앞말. */
const MIXED_PREFIX = ["두 얼굴의", "뒤섞인", "겹쳐진"];

/**
 * 다섯 축의 방향으로 이름을 찾는다.
 *
 * 상반된 기운이 많으면 앞말을 붙여 그 사람의 특징을 이름에 담는다.
 */
export function typeNameFor(
  key: string,
  mixedCount: number,
): TypeName {
  const base = TYPE_NAMES[key] ?? TYPE_NAMES["발산-순환-속전-확장-만기"]!;
  if (mixedCount < 5) return base;

  const prefix = MIXED_PREFIX[mixedCount % MIXED_PREFIX.length]!;
  return {
    name: `${prefix} ${base.name}`,
    blurb: base.blurb,
    // 앞말이 붙어도 바탕이 되는 유형은 같으므로 그림은 그대로 쓴다.
    art: base.art,
  };
}

/** 서른두 가지가 빠짐없이 있는지 확인하려고 내보낸다. */
export const TYPE_KEYS = Object.keys(TYPE_NAMES);
