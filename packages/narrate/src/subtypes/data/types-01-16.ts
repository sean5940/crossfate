/**
 * 유형 키 앞 열여섯 개(`TYPE_KEYS` 의 0~15번)의 세부형 문장 자료.
 * 로캘마다 유형 키 하나에 세부형 1·2 문장 묶음을 차례로 둔다.
 *
 * 묶음마다 성격·재물 목록은 길이 7 이다. slot 0 이 제목줄, 1 이 설명(두 문장), 2~6 이 짚을 점이다.
 * 세부형 1 은 가르는 소축 값이 낮은 쪽, 2 는 높은 쪽 이야기다.
 * 열여섯 유형이 모두 세부형 둘로 나뉜다. 가르는 소축은 `packages/axes/src/subtypes.generated.ts` 가 정한다.
 */

import type { TypeKey } from "@crossfate/axes";

import type { NarrateLocale } from "../../timing";
import type { SubtypeSentenceSet } from "../subtype-sentences";

type Pair = readonly [SubtypeSentenceSet, SubtypeSentenceSet];

function set(personality: string[], wealth: string[]): SubtypeSentenceSet {
  return { personality, wealth };
}

// ───── 1. 발산-순환-속전-확장-만기 (A3: 1 한곳에 오래 머묾 / 2 새 곳으로 옮겨 다님) ─────

const K01: Pair = [
  set(
    [
      "늘 가던 곳에서 늘 보던 사람들과 떠들 때 가장 신나는 사람이에요.",
      "단골집에 들어서면 사장님부터 옆자리 손님까지 다 아는 얼굴이에요. 처음 가는 동네에서는 말수가 눈에 띄게 줄어요.",
      "약속 장소를 정하라고 하면 지난번에 갔던 집을 또 말해요.",
      "이사한 지 오래된 동네 친구들과 아직도 매달 모여요.",
      "여행을 가도 숙소 한 곳을 잡고 며칠씩 묵어요.",
      "모임이 없어질 것 같으면 먼저 연락을 돌려서 붙잡아요.",
      "자리 배치가 바뀐 첫 주에는 일이 손에 잘 안 잡혀요.",
    ],
    [
      "수입이 들쭉날쭉해도 돈 쓰는 가게는 늘 같은 사람이에요.",
      "많이 번 달이면 단골집에 가서 평소보다 비싼 걸 시켜요. 못 번 달에도 가게를 바꾸지 않고 시키는 양만 줄여요.",
      "은행 앱은 처음 만든 것 하나를 지금까지 써요.",
      "더 싼 통신사가 있다는 말을 들어도 옮기기가 귀찮아요.",
      "일감이 끊긴 달에는 예전에 일했던 곳부터 연락해 봐요.",
      "목돈이 들어오면 지금 사는 집을 고치는 데 먼저 써요.",
      "포인트는 한 가게에만 수북하게 쌓여 있어요.",
    ],
  ),
  set(
    [
      "낯선 곳에 떨어뜨려 놓아도 하루면 친구를 만드는 사람이에요.",
      "환경이 바뀌면 오히려 말도 걸음도 빨라져요. 같은 곳에 오래 있으면 좀이 쑤셔서 다음에 갈 곳을 찾아봐요.",
      "약속 장소를 정하라고 하면 아무도 안 가 본 동네를 말해요.",
      "새 모임에 나간 첫날 뒤풀이까지 남아요.",
      "여행 가면 하루마다 숙소를 옮겨도 지치지 않아요.",
      "퇴근길에 일부러 안 가 본 골목으로 돌아가요.",
      "이직이나 이사를 앞두면 걱정보다 설레는 마음이 커요.",
    ],
    [
      "돈이 생기면 가 본 적 없는 곳부터 떠올리는 사람이에요.",
      "많이 번 달에는 여행이나 새로 배우는 일에 돈이 나가요. 못 번 달이 오면 하던 일에 매달리지 않고 다른 일감을 찾아 나서요.",
      "교통비와 숙박비가 옷값보다 많이 나가는 달이 잦아요.",
      "혜택이 좋은 카드가 나오면 바로 갈아타요.",
      "일하는 곳이 바뀔 때마다 버는 액수도 크게 달라졌어요.",
      "목돈이 들어오면 비행기표 값부터 찾아봐요.",
      "가게마다 회원 가입을 해 둬서 포인트가 조금씩 흩어져 있어요.",
    ],
  ),
];

const E01: Pair = [
  set(
    [
      "You're at your most fun in the usual place with the usual crowd.",
      "Walk into your regular spot and you know everyone, from the owner to the next table. In a neighborhood you've never been to, you go noticeably quiet.",
      "Asked to pick a place to meet, you name the one you went to last time.",
      "You still meet up every month with friends from a neighborhood you left long ago.",
      "Even on a trip, you book one place and stay put for days.",
      "When a group seems about to fall apart, you're the one who messages everyone to keep it going.",
      "The first week after the desks are rearranged, you can't quite settle into work.",
    ],
    [
      "Your income jumps around, but the shops you spend it in never change.",
      "In a good month you go to your regular place and order something pricier. In a bad month you keep the same place and simply order less.",
      "You still use the first banking app you ever signed up for.",
      "Even when you hear of a cheaper phone plan, switching feels like too much trouble.",
      "When work dries up, you call the places you used to work for first.",
      "When a lump sum comes in, it goes into fixing up the home you already live in.",
      "All your loyalty points are piled up at one single store.",
    ],
  ),
  set(
    [
      "Drop you somewhere unfamiliar and you'll have a friend within a day.",
      "A change of scenery makes you talk faster and walk faster. Stay in one place too long and you get restless and start looking up where to go next.",
      "Asked to pick a place to meet, you name a part of town nobody has tried.",
      "On your first day with a new group, you stay right through the after-party.",
      "Changing hotels every night on a trip doesn't tire you out.",
      "On the way home from work, you turn down streets you've never walked on purpose.",
      "Before a move or a new job, you feel more excited than worried.",
    ],
    [
      "When you have money, the first thing you think of is somewhere you've never been.",
      "In a good month your money goes to trips and learning new things. In a bad month you don't cling to the old job but head out to find different work.",
      "There are many months when fares and hotels cost you more than clothes.",
      "When a card with better perks comes out, you switch right away.",
      "Each time you changed workplaces, what you earned changed a lot too.",
      "When a lump sum comes in, you look up plane tickets first.",
      "You've signed up at every store, so your points are scattered a few at a time.",
    ],
  ),
];

// ───── 2. 발산-순환-속전-확장-조기 (B1: 1 고르게 / 2 몰렸다 비었다) ─────

const K02: Pair = [
  set(
    [
      "하루도 빠짐없이 비슷한 만큼 떠들고 움직이는 사람이에요.",
      "월요일이나 금요일이나 목소리 크기가 같아요. 신나는 일이 생겨도 밤을 새우지 않고 다음 날 몫을 남겨 둬요.",
      "아침에 일어나는 시간이 주말에도 크게 다르지 않아요.",
      "단체 대화방에 매일 한두 마디씩은 꼭 남겨요.",
      "운동을 시작하면 무리하지 않고 정한 요일을 지켜요.",
      "친구들은 언제 연락해도 받는 사람이라고 말해요.",
      "마감이 있는 일은 날마다 조금씩 나눠서 끝내요.",
    ],
    [
      "크게 벌 때가 있어도 다달이 들어오는 돈부터 챙기는 사람이에요.",
      "번 돈이 늘었다 줄었다 해도 매달 받는 고정 수입 하나는 놓지 않아요. 큰 건을 따낸 달에도 원래 하던 일을 그만두지 않아요.",
      "월급날이 언제인지 물으면 바로 대답할 수 있어요.",
      "일을 고를 때 한 번에 많이 주는 곳보다 매달 주는 곳에 마음이 가요.",
      "정기 결제일은 월급 들어온 다음 날로 맞춰 뒀어요.",
      "부수입이 생겨도 없는 돈으로 치고 한 달을 계획해요.",
      "입금이 하루만 늦어도 바로 확인 전화를 해요.",
    ],
  ),
  set(
    [
      "불붙은 날에는 아무도 못 말리고 꺼진 날에는 연락이 끊기는 사람이에요.",
      "한번 꽂히면 며칠 밤을 새우며 주변 사람까지 끌어들여요. 다 끝나고 나면 이틀쯤 이불 밖으로 안 나와요.",
      "이번 주에는 약속이 다섯 개인데 다음 주에는 하나도 없어요.",
      "단체 대화방에 백 줄을 쏟아 낸 다음 며칠씩 조용해요.",
      "운동을 끊으면 첫 주에 매일 가고 셋째 주부터 뜸해져요.",
      "하고 있는 일이 뭐냐고 물으면 서너 개를 한꺼번에 말해요.",
      "마감 전날이 되어야 손이 제일 빨라져요.",
    ],
    [
      "들어올 때는 여기저기서 한꺼번에 들어오고 빌 때는 텅 비는 사람이에요.",
      "본업 말고도 돈 들어오는 데가 두세 군데 있어서 달마다 액수가 달라요. 많이 들어온 달을 기준으로 살다가 다음 달에 놀라기도 해요.",
      "작년에 제일 많이 번 달과 적게 번 달이 몇 배나 차이 나요.",
      "통장에 찍힌 입금자 이름이 달마다 달라요.",
      "아는 사람 부탁으로 시작한 일이 꽤 큰돈이 된 적이 있어요.",
      "한 달 생활비가 얼마냐고 물으면 그때그때 다르다고 답해요.",
      "큰돈이 들어올 예정이면 입금 전에 이미 쓸 약속을 잡아요.",
    ],
  ),
];

const E02: Pair = [
  set(
    [
      "You talk and move about the same amount every single day.",
      "Your voice is as loud on Monday as it is on Friday. Even when something exciting comes up, you don't stay up all night but save some for tomorrow.",
      "You get up at almost the same time on weekends too.",
      "You leave at least a line or two in the group chat every day.",
      "When you take up exercise, you don't overdo it and stick to your set days.",
      "Friends say you're the one who picks up whenever they call.",
      "You finish work with a deadline by doing a little of it each day.",
    ],
    [
      "You sometimes earn big, but you look after the money that comes in monthly first.",
      "Your earnings rise and fall, yet you never let go of one steady source. Even in a month when you land something big, you don't quit your usual work.",
      "Ask you when payday is and you can answer on the spot.",
      "When choosing work, you lean toward the one that pays monthly over the one that pays a lot once.",
      "You've set your automatic payments for the day after your salary arrives.",
      "Even when side income shows up, you plan the month as if it weren't there.",
      "If a payment is even one day late, you call to check.",
    ],
  ),
  set(
    [
      "On a day you're fired up nobody can stop you, and on a day you're not, nobody can reach you.",
      "Once something grabs you, you stay up for nights and pull everyone around you in. When it's over, you don't leave your blankets for about two days.",
      "You have five plans this week and none at all the next.",
      "You pour a hundred lines into the group chat, then go silent for days.",
      "When you join a gym, you go daily the first week and rarely by the third.",
      "Ask what you're working on and you list three or four things at once.",
      "Your hands are fastest the day before a deadline.",
    ],
    [
      "When money comes, it comes from everywhere at once, and when it stops, it stops completely.",
      "Besides your main job you have two or three other sources, so the total is different every month. You live by the good month and get a shock in the next one.",
      "Your best month last year was several times bigger than your worst.",
      "The names on your incoming transfers change from month to month.",
      "A favor you did for someone you know once turned into serious money.",
      "Asked what you spend in a month, you say it depends.",
      "When a big payment is on its way, you've made plans to spend it before it lands.",
    ],
  ),
];

// ───── 3. 발산-순환-속전-심화-만기 (A3: 1 한곳에 오래 머묾 / 2 새 곳으로 옮겨 다님) ─────

const K03: Pair = [
  set(
    [
      "한 직장 한 팀에 오래 있으면서 그 안에서 목소리가 커지는 사람이에요.",
      "회사에서 누가 언제 들어왔는지까지 꿰고 있어요. 다들 어려워하는 선배한테도 편하게 농담을 건네요.",
      "점심은 늘 같은 사람들과 같은 식당에서 먹어요.",
      "새로 온 사람이 길을 물으면 건물 구석구석까지 알려 줘요.",
      "출근길을 몇 년째 한 번도 바꾸지 않았어요.",
      "부서를 옮기라는 말을 들은 날에는 밤잠을 설쳐요.",
      "책상 위 물건이 놓인 순서까지 늘 똑같아요.",
    ],
    [
      "버는 돈이 달마다 달라도 버는 장소는 바꾸지 않는 사람이에요.",
      "실적이 좋은 달과 나쁜 달을 다 겪으면서도 같은 일터에 남아요. 오래 다닌 덕에 언제쯤 다시 돈이 들어올지 감이 와요.",
      "연봉을 더 준다는 제안을 받고도 옮기지 않은 적이 있어요.",
      "오래 거래한 손님이 한 해 수입의 큰 몫을 차지해요.",
      "성과급을 받으면 늘 가던 가게에서 같은 물건을 새것으로 바꿔요.",
      "수입이 줄어든 달에도 자주 가던 밥집에는 꼭 들러요.",
      "일에 쓰는 도구는 고쳐 쓰느라 수리비가 더 든 적도 있어요.",
    ],
  ),
  set(
    [
      "일하는 곳이 바뀔수록 솜씨가 빨리 느는 사람이에요.",
      "하는 일은 한결같은데 일하는 곳은 자주 바뀌었어요. 새 팀에 들어간 첫 주에 벌써 회의에서 의견을 내요.",
      "출장 얘기가 나오면 제일 먼저 가겠다고 해요.",
      "같은 책상에 한 해를 앉아 있으면 몸이 근질거려요.",
      "일이 막히면 노트북을 들고 다른 카페로 옮겨요.",
      "전 직장 동료들이 여러 회사에 흩어져 있어요.",
      "낯선 사람 앞에서 하는 발표가 아는 사람 앞보다 편해요.",
    ],
    [
      "일터를 옮길 때마다 버는 돈의 앞자리가 달라지는 사람이에요.",
      "한 가지 기술을 들고 여러 곳을 다니며 돈을 벌어요. 옮기는 사이에 한두 달 비는 건 원래 그런 거라고 여겨요.",
      "이력서를 해마다 새로 고쳐 둬요.",
      "다른 도시에서 들어온 일감도 교통비만 맞으면 받아요.",
      "성과급을 받으면 가 보고 싶던 곳으로 떠나요.",
      "수입이 줄어든 달에는 다른 회사 공고부터 열어 봐요.",
      "짐이 될 만한 물건에는 돈을 잘 안 써요.",
    ],
  ),
];

const E03: Pair = [
  set(
    [
      "You stay with one workplace and one team, and your voice there grows with the years.",
      "You know exactly who joined the company and when. You joke easily even with the senior everyone else tiptoes around.",
      "You eat lunch with the same people at the same restaurant.",
      "When a newcomer asks for directions, you explain every corner of the building.",
      "You haven't changed your route to work in years.",
      "The day you're told to move departments, you lose sleep.",
      "Even the things on your desk always sit in the same order.",
    ],
    [
      "What you earn changes by the month, but where you earn it doesn't.",
      "You've been through good months and bad ones and stayed at the same workplace. After so long there, you can sense when money will start coming in again.",
      "You once turned down an offer that paid more because you didn't want to move.",
      "Customers you've dealt with for years make up a large part of your yearly income.",
      "When a performance bonus comes, you go to your usual store and replace something with a new one of the same.",
      "Even in a leaner month, you still stop by the diner you always go to.",
      "You've spent more on repairing a work tool than a new one would have cost.",
    ],
  ),
  set(
    [
      "The more your workplace changes, the faster your skills grow.",
      "The work you do has stayed the same while the places you do it kept changing. In your first week on a new team, you're already speaking up in meetings.",
      "When a business trip comes up, you volunteer first.",
      "After a year at the same desk, you start to itch.",
      "When work gets stuck, you pick up your laptop and move to another café.",
      "Your former coworkers are scattered across many companies.",
      "Presenting to strangers is easier for you than presenting to people you know.",
    ],
    [
      "Every time you change workplaces, your pay moves to a new bracket.",
      "You carry one skill to many places and earn from it. A gap of a month or two between them seems perfectly normal to you.",
      "You update your résumé every year.",
      "You'll take work from another city as long as the travel cost makes sense.",
      "When a performance bonus comes, you leave for somewhere you've been wanting to see.",
      "In a leaner month, you open other companies' job listings first.",
      "You rarely spend on things that would be a burden to carry around.",
    ],
  ),
];

// ───── 4. 발산-순환-속전-심화-조기 (A1: 1 혼자 있어야 충전 / 2 사람을 만나야 충전) ─────

const K04: Pair = [
  set(
    [
      "활발해 보여도 일과가 끝나면 혼자 문을 닫아야 힘이 차는 사람이에요.",
      "낮에는 앞장서서 일을 끌고 가는데 퇴근 후에는 연락을 줄여요. 조용한 저녁을 보내야 다음 날 다시 앞에 설 수 있어요.",
      "하루 종일 회의를 하고 나면 이어폰을 끼고 말 없이 걷고 싶어요.",
      "퇴근 후 회식 제안이 두 번 이어지면 한쪽은 정중히 빠져요.",
      "일 잘하는 사람이라는 말을 들어도 사실 혼자 정리하는 시간이 제일 좋아요.",
      "주말 약속이 연달아 잡히면 하루는 아무도 안 만나는 날로 비워 둬요.",
      "사무실에서 크게 웃고 난 날일수록 집에서는 말이 없어져요.",
    ],
    [
      "돈이 몰린 달에도 혼자 조용히 판단해서 쓰는 사람이에요.",
      "수입이 몰려 들어오면 동료한테 말하지 않고 혼자서 쓸 곳을 골라요. 같이 쓰자는 권유보다 내 계획이 먼저예요.",
      "성과급이 들어와도 회식을 크게 쏘기보다 혼자 쓸 곳을 정해요.",
      "동료가 같이 사자고 해도 혼자 비교해 보고 나서 정해요.",
      "큰돈이 움직이는 일일수록 사람들 모이는 자리 밖에서 결정해요.",
      "혼자 보낼 시간을 사는 데는 돈이 아깝지 않아요.",
      "돈이 몰렸다 비는 달에도 사람 없이 혼자 가계를 조용히 다시 짜요.",
    ],
  ),
  set(
    [
      "일하는 하루 내내 사람들 속에서 힘이 나는 사람이에요.",
      "점심시간부터 퇴근 후 약속까지 사람이 이어질수록 오히려 활기가 붙어요. 혼자 야근하는 날엔 눈에 띄게 처져요.",
      "하루 종일 회의를 하고 나서도 퇴근길에 누굴 불러서 한잔하고 싶어요.",
      "회식 제안이 두 번 이어져도 둘 다 간다고 해요.",
      "일 잘하는 사람이라는 말보다 같이 일하면 재밌다는 말이 더 좋아요.",
      "주말 약속이 연달아 잡혀도 오히려 몸이 가벼워져요.",
      "사무실에서 크게 웃고 난 날엔 집에 가서도 누구한테 전화를 걸어요.",
    ],
    [
      "돈이 몰린 달엔 사람들과 함께 쓰는 데서 기쁨을 느끼는 사람이에요.",
      "수입이 몰려 들어오면 동료들을 불러서 밥이든 술이든 한번 크게 써요. 같이 쓰고 나서 남는 얘기가 큰 보상이에요.",
      "성과급이 들어오면 팀 회식을 먼저 쏘고 나머지를 생각해요.",
      "동료가 같이 사자고 하면 이유를 따지기 전에 같이 산다고 해요.",
      "큰돈이 움직이는 일일수록 사람들 모인 자리에서 정해야 마음이 편해요.",
      "혼자 쓰는 돈보다 같이 쓰는 돈이 덜 아까워요.",
      "돈이 몰렸다 비는 달엔 사람들과 만나면서 다시 벌 구석을 찾아요.",
    ],
  ),
];

const E04: Pair = [
  set(
    [
      "You may look lively, but you only recharge when you shut the door once the workday ends.",
      "In the daytime you lead the way, and after work you cut back on contact. A quiet evening is what lets you step to the front again the next day.",
      "After a full day of meetings, you want to put in earphones and walk without a word.",
      "When a second after-work dinner is proposed in a row, you politely skip one.",
      "People call you good at your job, but the time you like best is sorting things out alone.",
      "When weekend plans stack up, you keep one day completely free of people.",
      "The harder you laughed in the office, the quieter you are at home.",
    ],
    [
      "Even in a month when money piles up, you quietly decide how to spend it by yourself.",
      "When income comes in a rush, you choose where it goes without telling coworkers. Your own plan comes before any invitation to spend together.",
      "Even when a performance bonus arrives, you pick something for yourself rather than treat the whole team.",
      "Even if a coworker suggests buying something together, you compare on your own before deciding.",
      "The bigger the money, the more you decide it away from the group.",
      "Paying for time alone never feels like a waste.",
      "Even in a month when money comes and goes, you quietly redo your budget by yourself.",
    ],
  ),
  set(
    [
      "You get your energy from being around people all through the workday.",
      "From lunch to after-work plans, the more people there are, the livelier you get. On a day you stay late alone, you visibly sag.",
      "After a full day of meetings, you still want to call someone for a drink on the way home.",
      "When a second after-work dinner is proposed in a row, you say yes to both.",
      "You'd rather hear that it's fun to work with you than that you're good at your job.",
      "When weekend plans stack up, your body feels lighter instead of heavier.",
      "On a day you laughed loudly in the office, you call someone as soon as you get home.",
    ],
    [
      "In a month when money piles up, you enjoy spending it with other people.",
      "When income comes in a rush, you call the coworkers over and treat them to a big meal or round. The stories that remain afterward are the real reward.",
      "When a performance bonus arrives, you treat the team first and think about the rest later.",
      "When a coworker suggests buying something together, you say yes before weighing it.",
      "The bigger the money, the more comfortable you are deciding it with people around.",
      "Money spent together stings less than money spent alone.",
      "In a month when money comes and goes, you look for the next way to earn by meeting people.",
    ],
  ),
];

// ───── 8. 발산-순환-만전-심화-조기 (A1: 1 혼자 있어야 충전 / 2 사람을 만나야 충전) ─────

const K08: Pair = [
  set(
    [
      "친구도 애인도 좋지만 혼자 있는 시간이 있어야 마음이 정리되는 사람이에요.",
      "가까운 사람 곁에서도 활기차게 웃다가 어느 순간 혼자가 되고 싶어져요. 그 시간이 지나면 더 다정한 모습으로 돌아와요.",
      "애인과 보내는 주말이 이어지면 평일 저녁 하루는 혼자 보내고 싶어요.",
      "친구들 단체 대화방은 읽기만 하고 답은 한참 뒤에 달아요.",
      "깊은 이야기를 나눈 날일수록 집에 와서 한참 가만히 있어요.",
      "혼자 있다고 하면 무슨 일 있냐고 걱정하는 사람이 많아요.",
      "사람이 많은 연말 모임 뒤에는 며칠 연락을 쉬어야 회복돼요.",
    ],
    [
      "친한 사람과 돈을 쓰다가도 혼자 쓰는 시간이 따로 필요한 사람이에요.",
      "수입이 몰려 들어오면 친구나 애인과 쓰고 나서 남은 건 혼자만의 시간에 써요. 혼자 쓰는 몫을 챙겨 둬야 마음이 안 지쳐요.",
      "모임에서 크게 한턱을 내고 나면 며칠은 혼자 소박하게 지내요.",
      "애인 선물은 오래 고르고 내 것은 혼자 조용히 사요.",
      "친구들과 여행 경비를 나누고도 혼자 쓸 용돈은 따로 빼 둬요.",
      "돈이 몰렸다 비는 달엔 사람 만나는 횟수부터 조정해요.",
      "큰돈이 들어오면 사람들 몰래 먼저 혼자 계획을 세워요.",
    ],
  ),
  set(
    [
      "친구든 애인이든 곁에 사람이 있어야 마음이 차오르는 사람이에요.",
      "가까운 사람과 있을 때 가장 환하게 웃고 그 에너지로 일주일을 버텨요. 혼자 있는 날이 길어지면 쉽게 가라앉아요.",
      "애인과 보내는 주말이 이어져도 평일 저녁에 친구를 또 불러요.",
      "친구들 단체 대화방엔 읽자마자 답을 달아요.",
      "깊은 이야기를 나눈 날일수록 집에 와서도 계속 연락을 이어 가요.",
      "혼자 있는 시간이 길어지면 먼저 누구한테라도 연락해요.",
      "사람이 많은 연말 모임 뒤에는 오히려 더 놀고 싶어져요.",
    ],
    [
      "친한 사람들과 돈을 쓸 때 가장 흥이 나는 사람이에요.",
      "수입이 몰려 들어오면 친구나 애인과 함께 쓰는 데 먼저 나눠요. 같이 쓴 기억이 남아야 돈이 제값을 했다고 느껴요.",
      "모임에서 크게 한턱을 내고 나면 다음 모임이 더 기다려져요.",
      "애인 선물도 친구 선물도 고르는 시간이 즐거워서 자주 사요.",
      "친구들과 여행 경비를 나누면 혼자 쓸 용돈은 따로 안 빼도 불안하지 않아요.",
      "돈이 몰렸다 비는 달에도 사람 만나는 횟수는 줄이지 않으려 해요.",
      "큰돈이 들어오면 사람들한테 제일 먼저 소식을 전해요.",
    ],
  ),
];

const E08: Pair = [
  set(
    [
      "You love your friends and your partner, but your mind only settles when you have time alone.",
      "Even beside someone close you laugh brightly, then at some point you want to be alone. After that time, you come back even warmer.",
      "After weekends with your partner pile up, you want one weeknight to yourself.",
      "You read the friends' group chat and reply a long while later.",
      "The deeper the conversation you had, the longer you sit quietly at home afterward.",
      "Many people worry something is wrong when you say you're staying in alone.",
      "After a crowded year-end party, you need a few days off contact to recover.",
    ],
    [
      "You spend money with close people, but you also need a share for yourself.",
      "When income piles up, you spend it with friends or your partner first and put what's left into time alone. Keeping a share just for yourself keeps you from wearing out.",
      "After treating everyone at a get-together, you live simply and alone for a few days.",
      "You take ages choosing a gift for your partner and buy your own things quietly by yourself.",
      "Even after splitting a trip with friends, you keep pocket money aside to spend alone.",
      "In a month when money comes and goes, you adjust how often you meet people first.",
      "When a big sum arrives, you make a plan on your own before telling anyone.",
    ],
  ),
  set(
    [
      "You feel full only when someone, friend or partner, is by your side.",
      "You smile brightest around close people and get through the week on that energy. When days alone stretch on, you sink easily.",
      "Even when weekends with your partner stack up, you call a friend over on weeknights too.",
      "In the friends' group chat, you reply as soon as you read.",
      "The deeper the conversation you had, the more you keep texting at home afterward.",
      "When time alone gets long, you reach out to somebody first.",
      "After a crowded year-end party, you want to go out even more.",
    ],
    [
      "You're happiest when you spend money with the people you're close to.",
      "When income piles up, you share it first by spending with friends or your partner. Only when there's a memory of spending together does the money feel well spent.",
      "After treating everyone at a get-together, you look forward to the next one even more.",
      "You enjoy picking gifts for your partner and friends so much that you buy often.",
      "When you split a trip with friends, you don't feel anxious without separate pocket money.",
      "Even in a month when money comes and goes, you try not to cut back on seeing people.",
      "When a big sum arrives, the first thing you do is tell the people around you.",
    ],
  ),
];

// ───── 15. 발산-축적-만전-심화-만기 (A1: 1 혼자 있어야 충전 / 2 사람을 만나야 충전) ─────

const K15: Pair = [
  set(
    [
      "가족이나 오래된 친구 앞에서 활발하지만 힘은 혼자 있을 때 채우는 사람이에요.",
      "명절에 친척들이 모이면 분위기를 띄우고 다 같이 웃게 해 줘요. 집에 돌아오면 아무 말 없이 한참 누워 있어야 기운이 돌아와요.",
      "명절 연휴가 길면 중간에 하루는 혼자 산책을 나가요.",
      "가족 모임에서 말을 많이 한 날은 밤에 전화기를 꺼 두고 싶어요.",
      "오래 알고 지낸 친구도 한 달에 한두 번 만나는 게 딱 알맞아요.",
      "집들이를 하면 손님이 가고 나서 혼자 정리하는 시간이 제일 편해요.",
      "큰 행사를 치르고 난 뒤에는 며칠 조용히 지내야 나다워져요.",
    ],
    [
      "가족 행사나 모임에 쓰는 돈은 아끼지 않지만 혼자만의 몫도 따로 두는 사람이에요.",
      "명절이나 경조사에는 넉넉하게 챙기고 나머지는 차분히 모아요. 사람들 사이에서 쓴 만큼 혼자 쉬는 날에 쓸 돈도 따로 챙겨 둬요.",
      "경조사비는 미리 한 해 치를 따로 모아 두고 써요.",
      "집들이 같은 큰 모임 뒤에는 한동안 외식을 줄여서 균형을 맞춰요.",
      "혼자 쉴 수 있는 공간에 쓰는 돈은 우선순위가 높아요.",
      "가족 모임 회비는 낼 때 내고 나머지 지출은 혼자 정해요.",
      "모임이 많은 달엔 혼자 쉬는 날을 하나 정해 그날 쓸 몫을 지켜 둬요.",
    ],
  ),
  set(
    [
      "가족이나 오래된 친구 틈에 있을 때 가장 힘이 나는 사람이에요.",
      "명절에 친척들이 모이면 분위기를 띄우고 제일 늦게까지 남아 있어요. 집에 돌아와도 단체 대화방에서 한참 더 얘기해요.",
      "명절 연휴가 길어도 하루도 빠짐없이 누구든 만나요.",
      "가족 모임에서 말을 많이 한 날은 밤에도 전화로 이야기를 이어 가요.",
      "오래 알고 지낸 친구는 매주 만나도 얘깃거리가 남아요.",
      "집들이를 하면 손님이 가고 나서 허전해서 누구한테 전화해요.",
      "큰 행사를 치르고 난 뒤에는 그 여운으로 다시 모임을 잡아요.",
    ],
    [
      "가족 행사나 모임에 쓰는 돈을 아까워하지 않는 사람이에요.",
      "명절이나 경조사에는 넉넉하게 쓰고 사람들 사이에서 쓴 돈은 아쉬워하지 않아요. 나머지는 차분히 모아서 다음 모임을 준비해요.",
      "경조사비는 얼마가 들든 마음 가는 대로 챙겨요.",
      "집들이 같은 큰 모임 뒤에도 외식 약속이 빠지지 않아요.",
      "사람들이 모일 수 있는 공간에 쓰는 돈은 우선순위가 높아요.",
      "가족 모임 회비는 넉넉히 내고 모임 뒤풀이도 챙겨요.",
      "모임이 많은 달엔 다른 지출을 줄여서라도 사람 만나는 돈은 지켜요.",
    ],
  ),
];

const E15: Pair = [
  set(
    [
      "You're lively around family and old friends, but you refill your energy alone.",
      "When relatives gather for the holiday, you lift the mood and get everyone laughing. Once home, you need to lie quietly for a long while before your energy returns.",
      "When a holiday break is long, you slip out for a solo walk partway through.",
      "After a day of talking a lot at a family gathering, you want to switch your phone off at night.",
      "Even with a friend you've known for years, once or twice a month is just right.",
      "After a housewarming, the time spent tidying up alone once the guests leave is the most comfortable.",
      "After a big event, you need a few quiet days before you feel like yourself again.",
    ],
    [
      "You don't skimp on family events, but you keep a share just for yourself.",
      "For holidays and family occasions, you're generous and save the rest calmly. As much as you spend among people, you also make sure to keep money for yourself.",
      "You set aside a year's worth of gift money ahead of time and spend from it.",
      "After a big get-together like a housewarming, you cut eating out for a while to balance things.",
      "Money spent on a space where you can rest alone ranks high.",
      "You pay family gathering dues when they're due and decide the rest of your spending alone.",
      "In a month with many gatherings, you pick one day to rest alone and protect the money set aside for it.",
    ],
  ),
  set(
    [
      "You get your strongest energy among family and old friends.",
      "When relatives gather for the holiday, you lift the mood and stay till the very end. Even after you get home, you keep chatting in the group chat.",
      "Even when a holiday break is long, you meet someone every single day.",
      "After a day of talking a lot at a family gathering, you keep going over the phone at night.",
      "With friends you've known for years, you still have things to talk about when you meet every week.",
      "After a housewarming, the quiet once the guests leave feels empty, so you call someone.",
      "After a big event, you set up another get-together on the afterglow.",
    ],
    [
      "You don't begrudge money spent on family events and gatherings.",
      "For holidays and family occasions, you spend generously and don't regret what you spend among people. You save the rest calmly and prepare for the next gathering.",
      "For gift money, you give however much your heart tells you.",
      "Even after a big get-together like a housewarming, the dinner plans don't stop.",
      "Money spent on a place where people can gather ranks high.",
      "You pay family gathering dues generously and cover the after-party too.",
      "In a month with many gatherings, you trim other spending to protect the money for seeing people.",
    ],
  ),
];

export const SUBTYPE_SENTENCES_01_16: Readonly<
  Record<NarrateLocale, Readonly<Partial<Record<TypeKey, Pair>>>>
> = {
  ko: {
    "발산-순환-속전-확장-만기": K01,
    "발산-순환-속전-확장-조기": K02,
    "발산-순환-속전-심화-만기": K03,
    "발산-순환-속전-심화-조기": K04,
    "발산-순환-만전-심화-조기": K08,
    "발산-축적-만전-심화-만기": K15,
  },
  en: {
    "발산-순환-속전-확장-만기": E01,
    "발산-순환-속전-확장-조기": E02,
    "발산-순환-속전-심화-만기": E03,
    "발산-순환-속전-심화-조기": E04,
    "발산-순환-만전-심화-조기": E08,
    "발산-축적-만전-심화-만기": E15,
  },
};
