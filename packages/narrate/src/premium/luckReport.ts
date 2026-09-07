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
 */
const DETAILS: Record<TenGod, Detail> = {
  비견: {
    overview:
      "기대던 것에서 떨어져 혼자 서는 구간입니다. 누가 대신 결정해 주지 않고, 결정한 값도 온전히 자기 몫으로 돌아옵니다.",
    wealth:
      "들어오는 돈이 늘어도 나가는 자리가 같이 늘어납니다. 사람과 얽힌 지출이 특히 커요. 빌려주는 돈은 대체로 돌아오지 않는 구간입니다.",
    relation:
      "비슷한 처지의 사람이 곁에 모입니다. 힘이 되기도 하고 몫을 나누게 되기도 해요. 오래된 관계보다 새로 만난 쪽에서 일이 생깁니다.",
    work:
      "맡은 일의 범위가 넓어집니다. 혼자 굴리는 형태가 잘 맞고, 여럿이 나눠 하는 자리에서는 답답함을 느껴요.",
    todo: "혼자 판단해야 하는 일을 미루지 말고 이 구간에 처리하세요.",
    avoid: "동업과 보증. 사람이 좋아 보이는 구간이라 판단이 무뎌집니다.",
  },
  겁재: {
    overview:
      "경쟁이 붙는 구간입니다. 얻는 것도 잃는 것도 사람을 통해 옵니다. 속도는 빠르지만 남는 것을 지키기가 어려워요.",
    wealth:
      "크게 벌리고 크게 씁니다. 이 구간에 모은 것은 다음 구간까지 잘 남지 않아요. 따로 떼어 묶어두는 장치가 필요합니다.",
    relation:
      "가까운 사람과 이해가 엇갈리기 쉽습니다. 돈이나 자리를 두고 부딪히는 일이 생겨요.",
    work: "경쟁이 있는 자리에서 실력이 올라옵니다. 다만 소모도 그만큼 큽니다.",
    todo: "버는 대로 일부를 손 못 대는 곳에 옮겨두세요.",
    avoid: "가까운 사람과 돈을 섞는 일.",
  },
  식신: {
    overview:
      "만드는 것이 그대로 값이 되는 구간입니다. 여유가 붙고 사람도 자연스럽게 모입니다. 무리하지 않아도 결과가 나와요.",
    wealth: "꾸준한 수입이 자리를 잡습니다. 급하게 불리기보다 흐름을 유지하는 편이 낫습니다.",
    relation: "인연이 편안하게 이어집니다. 오래 갈 사람을 이 구간에 만나는 일이 잦아요.",
    work: "손에서 나오는 결과물이 평가로 이어집니다. 만들고 내보이는 일과 궁합이 좋습니다.",
    todo: "미뤄둔 것을 실제로 만들어 내보이세요. 이 구간에 낸 것이 오래 남습니다.",
    avoid: "안주. 편한 만큼 다음 판을 준비하지 않게 됩니다.",
  },
  상관: {
    overview:
      "판을 흔드는 구간입니다. 기존 방식이 답답해지고 재능이 크게 드러납니다. 대신 부딪히는 일도 늘어요.",
    wealth: "새로 벌인 일에서 돈이 붙습니다. 다만 들쭉날쭉해서 고정비를 낮게 두어야 합니다.",
    relation: "말이 세게 나가 관계가 상하기 쉽습니다. 옳은 말이 관계를 지켜주지는 않아요.",
    work: "윗사람과 부딪히기 쉽습니다. 대신 실력으로는 확실히 드러나는 구간입니다.",
    todo: "하고 싶던 것을 시작하세요. 이 구간이 가장 잘 굴러갑니다.",
    avoid: "감정이 실린 말. 이 구간에 끊긴 관계는 잘 이어지지 않습니다.",
  },
  정재: {
    overview:
      "차곡차곡 쌓이는 구간입니다. 큰 변동 없이 성실함이 그대로 자산이 됩니다. 지루해 보여도 남는 것은 이쪽이에요.",
    wealth: "정해진 수입이 안정적으로 불어납니다. 이 구간에 모은 것이 인생 전체의 바탕이 됩니다.",
    relation: "관계가 자리를 잡습니다. 결혼이나 살림을 합치는 일이 이 구간에 잦아요.",
    work: "맡은 자리에서 신뢰가 쌓입니다. 옮기기보다 머무는 편이 이득입니다.",
    todo: "장기로 묶는 자산을 이 구간에 만들어 두세요.",
    avoid: "빠른 수익을 좇는 일. 이 구간의 성질과 어긋나 손실이 납니다.",
  },
  편재: {
    overview:
      "돈이 크게 도는 구간입니다. 기회가 여럿 오고 씀씀이도 커집니다. 관리하지 않으면 지나간 뒤에 남는 것이 적어요.",
    wealth: "본업 밖에서 들어오는 돈이 늘어납니다. 회전이 빠른 만큼 새는 자리도 빠릅니다.",
    relation: "사람이 넓게 붙습니다. 깊이보다 수가 느는 구간이에요.",
    work: "여러 갈래를 동시에 굴리게 됩니다. 한 우물을 파기보다 넓히는 쪽이 맞습니다.",
    todo: "들어온 돈의 일부를 정해진 비율로 떼어 두세요.",
    avoid: "규모를 키우는 빚. 회전이 멈추면 그대로 부담이 됩니다.",
  },
  정관: {
    overview:
      "이름과 자리가 붙는 구간입니다. 직책이나 자격처럼 밖에서 알아보는 것이 손에 들어옵니다.",
    wealth: "수입이 지위를 따라 올라갑니다. 크지 않지만 끊기지 않아요.",
    relation: "공식적인 관계가 정리됩니다. 소개나 절차를 거친 인연이 잘 맞습니다.",
    work: "규칙 안에서 인정받습니다. 조직이 있는 자리에서 값이 오릅니다.",
    todo: "자격이나 직책처럼 남는 것을 이 구간에 만들어 두세요.",
    avoid: "규칙을 우회하는 일. 이 구간에는 특히 크게 걸립니다.",
  },
  편관: {
    overview:
      "책임이 무거워지는 구간입니다. 힘든 만큼 지나고 나면 그릇이 달라져요. 버티는 것 자체가 성과인 시기입니다.",
    wealth: "지출이 앞서고 수입이 따라옵니다. 이 구간에는 모으기보다 버티는 데 씁니다.",
    relation: "기대는 사람이 늘고 기댈 곳은 줄어듭니다. 혼자 감당하는 일이 많아져요.",
    work: "압박이 세지는 자리에 서게 됩니다. 견디면 다음 구간에 값이 붙습니다.",
    todo: "몸과 마음을 관리하세요. 이 구간의 소모가 다음 구간을 좌우합니다.",
    avoid: "무리한 확장. 지금은 지키는 구간입니다.",
  },
  정인: {
    overview:
      "배우고 채우는 구간입니다. 겉으로는 조용하지만 안에서 준비가 쌓입니다. 결과는 다음 구간에 나와요.",
    wealth: "크게 늘지 않습니다. 대신 새는 자리도 적어요.",
    relation: "돌봐주는 사람이 나타납니다. 윗사람의 도움이 실제로 닿는 구간입니다.",
    work: "익히고 자격을 갖추는 데 시간이 갑니다. 당장의 성과는 더디게 보여요.",
    todo: "배움과 자격에 시간을 쓰세요. 이 구간의 투자가 가장 오래 갑니다.",
    avoid: "조급하게 성과를 재는 일. 이 구간은 원래 더디게 보입니다.",
  },
  편인: {
    overview:
      "혼자 깊이 들어가는 구간입니다. 남다른 관점이 생기는 대신 고립감도 함께 옵니다.",
    wealth: "흐름이 느려집니다. 새로 벌이기보다 있는 것을 정리하는 편이 낫습니다.",
    relation: "사람과 거리가 생깁니다. 관계가 줄어드는 것이 나쁜 일만은 아니에요.",
    work: "전문 분야로 파고듭니다. 남들이 안 하는 자리에서 값이 생깁니다.",
    todo: "혼자 파고들 주제를 정하세요. 이 구간에 쌓은 깊이가 오래 갑니다.",
    avoid: "사람을 끊는 결정. 고립감이 판단을 흐리는 구간입니다.",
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
        note: "밖으로 벌리던 흐름이 안으로 접히는 자리입니다. 이때 벌여둔 것을 정리하지 않으면 다음 구간이 무거워져요.",
      });
    } else if (inward.has(before) && outward.has(after)) {
      shifts.push({
        age: raw[i]!.fromAge,
        note: "안에서 쌓던 것이 밖으로 나가는 자리입니다. 그동안 준비한 것을 이때 꺼내야 값이 됩니다.",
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
      ? `지금은 ${current.fromAge}세부터 ${current.toAge}세까지 이어지는 구간을 지나고 있습니다. ${current.todo}`
      : null,
  };
}
