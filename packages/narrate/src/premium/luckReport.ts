/**
 * 인생 흐름 상세 리포트.
 *
 * 무료 화면은 구간마다 한 줄만 준다. 값을 받으려면 그보다 확실히 깊어야
 * 한다. 구간마다 재물과 관계와 일이 각각 어떻게 움직이는지, 무엇을 하고
 * 무엇을 미뤄야 하는지까지 적는다.
 */

import type { AllReadings, TenGod } from "@crossfate/engines";

export interface LuckChapterDetail {
  fromAge: number;
  toAge: number;
  current: boolean;
  headline: string;
  /** 그 구간의 성격. */
  overview: string;
  /** 영역별로 어떻게 움직이는지. */
  wealth: string;
  relation: string;
  work: string;
  /** 그 구간에 할 것. */
  todo: string;
  /** 그 구간에 미룰 것. */
  avoid: string;
}

export interface LuckReport {
  chapters: LuckChapterDetail[];
  /** 흐름이 크게 바뀌는 자리. */
  turningPoints: Array<{ age: number; note: string }>;
  /** 지금 구간에 대한 요약. */
  now: string | null;
}

interface Detail {
  overview: string;
  wealth: string;
  relation: string;
  work: string;
  todo: string;
  avoid: string;
}

/**
 * 십신마다 그 구간이 어떤 모양인지 적어 둔다.
 *
 * 용어는 밖으로 내보내지 않는다. 읽는 사람에게 필요한 것은 이름이 아니라
 * 그 구간에 무슨 일이 생기느냐다.
 *
 * 무료 화면의 인생 흐름(fortune.ts)과 같은 문장을 쓰지 않는다. 같은 말을
 * 한 번 더 보여 주면 값을 받고 줄 것이 없다. 주어는 사람으로 둔다. 나쁜
 * 말 뒤에 "다만", "대신"으로 달래는 말을 붙이지 않는다.
 *
 * 같은 십신이 3~12세 구간에도 걸리므로 월급, 회의, 결혼처럼 어른에게만
 * 맞는 장면은 피한다. "윗사람", "들어오는 돈"처럼 나이를 가리지 않는 말을 쓴다.
 */
const DETAILS: Record<TenGod, Detail> = {
  비견: {
    overview:
      "기대던 사람에게서 떨어져 나와 혼자 서게 돼요. 누가 대신 정해 주지 않으니 잘돼도 못돼도 다 내 몫이에요.",
    wealth:
      "들어오는 돈이 늘어도 사람 만나는 데 나가는 돈이 같이 늘어요. 이때 빌려준 돈은 못 받는다고 생각하고 빌려주세요.",
    relation:
      "처지가 비슷한 친구들이 곁에 모여요. 서로 힘이 되다가도 몫을 나눌 때 서운한 일이 생겨요.",
    work: "혼자 맡아 굴리는 일이 잘 맞아요. 여럿이 나눠 하는 팀에서는 속도가 안 맞아 답답해해요.",
    todo: "혼자 결정해야 하는데 미뤄 둔 일이 있으면 이때 끝내세요.",
    avoid: "남의 일에 이름을 빌려주는 것. 사람이 다 좋아 보이는 때라 판단이 무뎌져요.",
  },
  겁재: {
    overview:
      "같은 걸 노리는 사람과 자주 부딪혀요. 얻는 것도 잃는 것도 사람을 통해 와서 일은 빨리 굴러가는데 손에 남는 게 적어요.",
    wealth:
      "크게 벌고 크게 써요. 이때 모은 돈은 따로 묶어 두지 않으면 다음 열 해까지 잘 안 남아요.",
    relation: "친한 사람과 돈이나 자리를 두고 얼굴 붉힐 일이 생겨요.",
    work: "경쟁자가 있어야 실력이 늘어요. 그만큼 쉽게 지치니 쉬는 날을 일정에 먼저 넣어 두세요.",
    todo: "들어오는 돈의 일부를 바로 손 못 대는 곳에 떼어 두세요.",
    avoid: "가까운 사람과 돈 얽히는 일. 공동 구매나 큰돈 빌려주기도 여기에 들어가요.",
  },
  식신: {
    overview:
      "억지로 밀어붙이지 않아도 결과가 나와요. 하는 일이 즐거우니 표정이 편해지고 그 얼굴을 보고 사람이 모여요.",
    wealth:
      "수입이 꾸준하게 자리를 잡아요. 급하게 불리려 하기보다 지금 들어오는 게 끊기지 않게 지키는 편이 나아요.",
    relation: "만나는 사람이 편해요. 오래 볼 사람을 이때 만나는 경우가 많아요.",
    work: "만들고 보여 주는 일이 잘 맞아요. 글이나 요리나 디자인처럼 결과물이 눈에 보이는 일이면 더 좋아요.",
    todo: "미뤄 둔 작업을 실제로 만들어 내놓으세요. 이때 낸 것이 오래 남아요.",
    avoid: "지금이 편하다고 다음 일을 준비하지 않는 것.",
  },
  상관: {
    overview:
      "하던 방식을 뒤집고 싶어져요. 재주가 가장 잘 드러나는 때이면서 윗사람과 가장 많이 부딪히는 때예요.",
    wealth:
      "새로 벌인 일에서 돈이 들어와요. 들어오는 달과 안 들어오는 달이 크게 갈리니 꼭 나가는 돈을 작게 잡아 두세요.",
    relation: "말이 세게 나가서 사이가 틀어지기 쉬워요. 맞는 말이어도 사람을 잃으면 소용이 없어요.",
    work: "실력은 확실히 알려져요. 윗사람과는 자주 의견이 부딪혀요.",
    todo: "하고 싶던 일을 시작하세요. 새로 벌이는 일이 가장 잘 풀리는 때예요.",
    avoid: "화난 채로 보내는 메시지. 이때 끊긴 관계는 다시 잇기 어려워요.",
  },
  정재: {
    overview:
      "하는 만큼 조금씩 쌓이는 게 눈에 보여요. 매일 비슷한 날이 이어져서 지루하다고 느낄 수 있어요.",
    wealth: "정해진 수입이 조금씩 불어나요. 이때 모은 돈이 평생 쓰는 돈의 밑천이 돼요.",
    relation: "만나던 사람과 사이가 굳어져요. 오래 갈 약속을 하는 일이 이때 많이 생겨요.",
    work: "지금 있는 곳에서 믿음이 쌓여요. 옮기기보다 머무는 쪽이 이득이에요.",
    todo: "오래 묶어 두는 저축을 이때 시작하세요. 작게 시작해도 끝까지 가는 게 중요해요.",
    avoid: "빨리 버는 방법을 좇는 일. 이 시기와 맞지 않아 손해 보기 쉬워요.",
  },
  편재: {
    overview:
      "기회가 여러 번 오고 쓰는 돈도 같이 커져요. 챙기지 않으면 지나고 나서 뭐가 남았는지 모르게 돼요.",
    wealth: "하던 일 말고 다른 데서 들어오는 돈이 늘어요. 도는 속도가 빠른 만큼 새는 것도 빨라요.",
    relation: "아는 사람이 부쩍 늘어요. 깊은 사이보다 넓은 사이가 많아지는 때예요.",
    work: "여러 가지를 한꺼번에 굴리게 돼요. 한 가지를 깊게 파기보다 넓히는 쪽이 맞아요.",
    todo: "들어온 돈에서 정해 둔 비율만큼 먼저 떼어 두세요.",
    avoid: "규모를 키우려고 내는 빚. 돈이 도는 게 멈추면 그대로 짐이 돼요.",
  },
  정관: {
    overview:
      "남들이 알아보는 이름이 붙어요. 규칙대로 성실하게 해 온 사람이 그 값을 인정받는 때예요.",
    wealth: "자리가 오르면서 수입도 따라 올라요. 크게 늘지는 않아도 끊기지 않아요.",
    relation: "소개로 만나거나 격식을 갖춘 인연이 잘 맞아요. 애매하던 관계도 이때 사귈지 말지가 정해져요.",
    work: "속한 곳 안에서 평가가 올라가요. 학교나 회사처럼 체계가 있는 곳에서 빛을 봐요.",
    todo: "자격증이나 직함처럼 오래 남는 걸 이때 따 두세요.",
    avoid: "규칙을 돌아가는 일. 이때는 작은 편법도 크게 걸려요.",
  },
  편관: {
    overview:
      "버티는 것만으로도 벅찬 날이 많아요. 이 열 해를 지나고 나면 웬만한 압박에는 눈 하나 깜짝하지 않게 돼요.",
    wealth: "나가는 돈이 먼저고 들어오는 돈이 뒤따라요. 모으기보다 버티는 데 쓰는 때예요.",
    relation: "기대오는 사람은 늘고 내가 기댈 곳은 줄어요. 혼자 감당하는 일이 많아져요.",
    work: "무거운 역할을 맡게 돼요. 이때 버틴 경험이 다음 열 해에 큰 힘이 돼요.",
    todo: "잠과 운동부터 챙기세요. 이때 몸이 상하면 다음 열 해까지 끌고 가요.",
    avoid: "무리하게 일을 벌이는 것. 지금은 있는 걸 지키는 때예요.",
  },
  정인: {
    overview:
      "겉으로는 조용한데 안에서는 다음 열 해에 쓸 것이 쌓이고 있어요. 결과는 이 시기가 끝난 뒤에 나와요.",
    wealth: "돈이 크게 늘지 않아요. 새는 돈도 적어서 걱정할 일은 별로 없어요.",
    relation: "챙겨 주는 윗사람이 나타나요. 부탁하면 실제로 도와주는 사람이 이때 생겨요.",
    work: "익히고 자격을 갖추는 데 시간이 가요. 당장 눈에 띄는 성과는 적어요.",
    todo: "공부나 자격증에 시간을 쓰세요. 이때 배운 게 가장 오래 써먹혀요.",
    avoid: "성과를 조급하게 재는 일. 원래 결과가 늦게 나오는 때예요.",
  },
  편인: {
    overview:
      "한 가지를 붙잡으면 몇 달이고 파고들어요. 그만큼 외롭다고 느끼는 날도 많아져요.",
    wealth: "돈 도는 속도가 느려져요. 새로 벌이기보다 있는 지출을 줄이는 편이 나아요.",
    relation: "만나는 사람이 줄어요. 곁에 끝까지 남는 사람이 누군지 보이는 때예요.",
    work: "좁고 깊은 분야로 들어가요. 남들이 안 하는 일에서 자리가 생겨요.",
    todo: "혼자 파고들 주제 하나를 정하세요. 이때 쌓은 깊이가 오래 가요.",
    avoid: "외로운 김에 사람을 끊는 결정. 이 시기에는 생각이 한쪽으로 쏠려요.",
  },
};

/** 흐름이 크게 바뀌는 자리를 짚는다. */
function findTurningPoints(
  chapters: LuckChapterDetail[],
  raw: NonNullable<AllReadings["saju"]["raw"]["luck"]>,
): Array<{ age: number; note: string }> {
  const shifts: Array<{ age: number; note: string }> = [];

  // 쌓는 기운에서 펼치는 기운으로, 또는 그 반대로 넘어가는 자리를 본다.
  const outward = new Set<TenGod>(["식신", "상관", "편재", "겁재"]);
  const inward = new Set<TenGod>(["정인", "편인", "정관", "편관"]);

  for (let i = 1; i < raw.length; i += 1) {
    const before = raw[i - 1]!.tenGod;
    const after = raw[i]!.tenGod;

    if (outward.has(before) && inward.has(after)) {
      shifts.push({
        age: raw[i]!.fromAge,
        note: "밖으로 벌이던 일을 거둬들이기 시작할 때예요. 이 나이 전에 벌여 둔 일을 줄여 두지 않으면 다음 열 해가 무거워요.",
      });
    } else if (inward.has(before) && outward.has(after)) {
      shifts.push({
        age: raw[i]!.fromAge,
        note: "그동안 준비한 걸 밖으로 꺼낼 때예요. 이때 안 꺼내면 준비한 게 서랍 속에 그대로 남아요.",
      });
    }
  }

  return shifts.slice(0, 3);
}

export function buildLuckReport(readings: AllReadings): LuckReport | null {
  const luck = readings.saju.raw.luck;
  if (!luck) return null;

  const nowFrom = readings.saju.raw.currentLuck?.fromAge;

  const chapters: LuckChapterDetail[] = luck.map((p) => {
    const d = DETAILS[p.tenGod];
    return {
      fromAge: p.fromAge,
      toAge: p.toAge,
      current: p.fromAge === nowFrom,
      headline: d.overview.split(".")[0] + ".",
      overview: d.overview,
      wealth: d.wealth,
      relation: d.relation,
      work: d.work,
      todo: d.todo,
      avoid: d.avoid,
    };
  });

  const current = chapters.find((c) => c.current) ?? null;

  return {
    chapters,
    turningPoints: findTurningPoints(chapters, luck),
    now: current
      ? `지금은 ${current.fromAge}~${current.toAge}세 구간이에요. 아래에서 '지금' 표시가 붙은 구간부터 읽어 보세요.`
      : null,
  };
}
