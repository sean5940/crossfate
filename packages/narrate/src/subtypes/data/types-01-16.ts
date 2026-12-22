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
      "카드값 나가는 날은 월급 들어온 다음 날로 맞춰 뒀어요.",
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

// ───── 5. 발산-순환-만전-확장-만기 (A3: 1 한곳에 오래 머묾 / 2 새 곳으로 옮겨 다님) ─────

const K05: Pair = [
  set(
    [
      "동네를 떠나지 않으면서 그 동네 사람을 다 사귀는 사람이에요.",
      "슈퍼에 우유 하나 사러 나갔다가 아는 얼굴을 만나 한참 서서 얘기해요. 새 동네로 이사하면 정이 붙기까지 몇 달이 걸려요.",
      "산책길이 정해져 있어서 발이 알아서 가요.",
      "좋아하는 노래 한 곡을 한 달 내내 틀어 놔요.",
      "동호회를 하나 들면 회원이 다 바뀌도록 남아 있어요.",
      "가게에 가면 늘 앉던 창가 쪽이 비었는지부터 살펴요.",
      "집에 손님을 부르는 게 밖에서 만나는 것보다 좋아요.",
    ],
    [
      "버는 돈은 널뛰어도 사는 곳과 쓰는 물건은 오래가는 사람이에요.",
      "돈이 많이 들어온 달에도 살던 집과 타던 차를 바꾸지 않아요. 익숙한 살림에 하나씩 더하는 데 돈을 써요.",
      "가구 하나를 사면 십 년은 쓴다고 생각해요.",
      "장은 늘 같은 시장에서 보고 덤을 받아 와요.",
      "적게 번 달에는 집에서 해 먹는 밥으로 버텨요.",
      "이사 비용이 아까워서 계약을 여러 번 이어 갔어요.",
      "값이 올라도 쓰던 화장품을 계속 사요.",
    ],
  ),
  set(
    [
      "어제와 다른 풍경을 봐야 말문이 트이는 사람이에요.",
      "처음 보는 사람 옆에 앉아서 고향 얘기부터 꺼내요. 낯익은 곳에만 있으면 표정이 심심해져요.",
      "산책할 때마다 일부러 다른 길을 골라요.",
      "노래 목록을 매주 새로 갈아 끼워요.",
      "동호회를 서너 군데 돌아다니며 조금씩 다 해 봤어요.",
      "가구 위치를 철마다 바꿔야 집이 덜 답답해요.",
      "버스를 잘못 타도 짜증 내지 않고 내린 곳을 구경해요.",
    ],
    [
      "지갑이 두둑해지면 사는 환경부터 바꿔 보고 싶은 사람이에요.",
      "돈이 많이 들어온 달에는 안 해 본 취미나 안 가 본 식당에 돈을 써요. 적게 번 달에는 가진 걸 팔아서 새로 시작할 돈을 만들어요.",
      "가구는 중고로 사서 쓰다가 금방 되팔아요.",
      "장을 볼 때마다 가는 마트가 달라요.",
      "한 달 살기에 쓸 돈을 따로 떼어 둔 적이 있어요.",
      "계약이 끝날 때마다 다른 동네 집값을 알아봐요.",
      "새로 나온 맛이 보이면 값을 안 보고 집어요.",
    ],
  ),
];

const E05: Pair = [
  set(
    [
      "You never leave the neighborhood, and you know everyone in it.",
      "You go out for a carton of milk and end up standing and talking with someone you know. When you do move, it takes months before the new place feels like yours.",
      "Your walking route is so fixed that your feet know the way.",
      "You play one favorite song for a whole month.",
      "Once you join a club, you're still there after every other member has changed.",
      "At a restaurant, you check first whether your usual window seat is free.",
      "You'd rather have people over than meet them out.",
    ],
    [
      "Your earnings leap around, but your home and your things last for years.",
      "Even in a month with plenty coming in, you keep the same home and the same car. You spend on adding one thing at a time to what you're used to.",
      "When you buy a piece of furniture, you expect to use it for ten years.",
      "You shop at the same market every time and come home with a little extra thrown in.",
      "In a low month, you get by on meals cooked at home.",
      "Moving costs seemed such a waste that you've renewed your lease several times.",
      "Even when the price goes up, you keep buying the same skincare.",
    ],
  ),
  set(
    [
      "You need a different view from yesterday's before the words start flowing.",
      "You sit down beside a stranger and open with where you grew up. Keep you somewhere familiar and your face goes bored.",
      "You pick a different route on purpose every time you take a walk.",
      "You swap out your whole playlist every week.",
      "You've drifted through three or four clubs and tried a bit of each.",
      "You have to rearrange the furniture every season or the house feels stuffy.",
      "Get on the wrong bus and you don't get annoyed; you look around wherever you got off.",
    ],
    [
      "When your wallet fills up, you want to change your surroundings first.",
      "In a month with plenty coming in, you pay for a hobby or a restaurant you've never tried. In a low month, you sell what you own to fund a fresh start.",
      "You buy furniture secondhand and resell it before long.",
      "The supermarket you go to is different every time.",
      "You've set money aside just to live somewhere else for a month.",
      "Each time a lease ends, you look up rents in another part of town.",
      "When you see a new flavor on the shelf, you grab it without checking the price.",
    ],
  ),
];

// ───── 6. 발산-순환-만전-확장-조기 (B1: 1 고르게 / 2 몰렸다 비었다) ─────

const K06: Pair = [
  set(
    [
      "떠들썩하게 놀아도 정한 시간이 되면 일어나는 사람이에요.",
      "모임에서 제일 크게 웃다가도 막차 시간 전에는 가방을 챙겨요. 내일도 오늘만큼 놀 수 있어야 한다고 생각해요.",
      "친구 만나는 날을 한 달에 몇 번으로 정해 뒀어요.",
      "빨래와 청소를 하는 요일이 따로 있어요.",
      "책을 읽으면 하루에 몇 쪽씩 꾸준히 넘겨요.",
      "좋은 일이 있어도 나쁜 일이 있어도 밥은 제때 먹어요.",
      "연락이 뜸해지지 않게 생일마다 안부를 챙겨요.",
    ],
    [
      "들어오는 돈이 출렁여도 한 달 쓰는 돈은 일정한 사람이에요.",
      "많이 번 달의 돈을 남겨서 적게 번 달에 채워 넣어요. 스스로에게 월급을 주듯 매달 같은 액수만 꺼내 써요.",
      "생활비 통장에는 늘 비슷한 액수가 들어 있어요.",
      "적은 돈이라도 매주 들어오는 일을 하나 갖고 있어요.",
      "외식은 한 주에 몇 번까지라고 정해 놨어요.",
      "보너스를 열두 달로 나눠서 쓴 적이 있어요.",
      "일을 맡을 때 언제 입금되는지를 가장 먼저 물어요.",
    ],
  ),
  set(
    [
      "한 달 놀 것을 사흘에 몰아서 노는 사람이에요.",
      "사람을 만나기 시작하면 아침부터 밤까지 약속을 줄줄이 붙여요. 그러고는 한동안 전화도 안 받고 푹 쉬어요.",
      "빨래가 산처럼 쌓이면 하루 날을 잡아 다 해치워요.",
      "책 한 권을 하룻밤에 끝내고 몇 달은 안 읽어요.",
      "끼니를 거르다가 한 번에 두 끼를 먹을 때가 있어요.",
      "벌여 놓은 일이 많아서 어제 뭘 했는지 헷갈려요.",
      "기분이 좋은 날에는 연락처를 뒤져 여러 명한테 전화해요.",
    ],
    [
      "한 번 벌 때 크게 벌고 다음 벌이까지 그 돈으로 버티는 사람이에요.",
      "바쁜 철에 몇 달 치를 벌고 한가한 철에는 거의 안 벌어요. 이쪽 일이 끊기면 저쪽 일을 끌어와서 메워요.",
      "한 해 수입을 물으면 어림잡아 말할 수밖에 없어요.",
      "지난 한 해 동안 돈을 준 사람이 다섯 명은 넘어요.",
      "큰돈이 들어온 주에는 외식이 부쩍 늘어요.",
      "카드값이 많이 나온 달 다음에는 거의 안 쓰는 달이 와요.",
      "취미로 하던 일을 돈 받고 해 준 적이 있어요.",
    ],
  ),
];

const E06: Pair = [
  set(
    [
      "However loud the party, you get up to leave at the time you set.",
      "You laugh the hardest in the room and still have your bag packed before the last train. You want to be able to have just as much fun tomorrow.",
      "You've settled on how many times a month you see friends.",
      "You have fixed days for laundry and for cleaning.",
      "When you read, you get through a steady few pages a day.",
      "On good days and bad days alike, you eat your meals on time.",
      "You send a birthday message every year so nobody drifts away.",
    ],
    [
      "The money coming in sways, but what you spend each month stays level.",
      "You hold back money from a big month to fill in a small one. You take out the same amount every month, as if paying yourself a salary.",
      "Your everyday account always holds about the same amount.",
      "You keep one job that pays weekly, even if it doesn't pay much.",
      "You've set a limit on how many times you eat out in a week.",
      "You've divided a bonus by twelve and spent it over the year.",
      "When you take on work, the first thing you ask is when you'll be paid.",
    ],
  ),
  set(
    [
      "You pack a month's worth of fun into three days.",
      "Once you start seeing people, you line up plans from morning to night. Then for a while you don't even answer the phone and just rest.",
      "When laundry is piled like a mountain, you set aside one day and finish it all.",
      "You finish a book in one night, then don't read for months.",
      "You sometimes skip meals and then eat two at once.",
      "You have so much going on that you mix up what you did yesterday.",
      "On a good-mood day, you scroll your contacts and call several people.",
    ],
    [
      "You earn big when you earn, and live on that until the next time.",
      "In busy season you make several months' pay, and in slow season almost nothing. When one kind of work stops, you pull in another to cover it.",
      "Asked about your yearly income, you can only give a rough guess.",
      "More than five different people paid you over the past year.",
      "In a week when big money arrives, you eat out a lot more.",
      "After a month with a huge card bill comes a month when you hardly spend.",
      "You've been paid for something you used to do just as a hobby.",
    ],
  ),
];

// ───── 7. 발산-순환-만전-심화-만기 (A1: 1 혼자 있어야 충전 / 2 사람을 만나야 충전) ─────

const K07: Pair = [
  set(
    [
      "앞에 서면 빛나는데 끝나면 뒷문으로 조용히 빠져나가는 사람이에요.",
      "발표나 공연처럼 남들 앞에 서는 일을 잘 해내요. 박수를 받고 나면 아무도 모르는 카페에 가서 한 시간쯤 앉아 있어요.",
      "취미 하나를 깊게 파는데 대부분 혼자 하는 일이에요.",
      "영화는 혼자 봐야 내용이 온전히 들어와요.",
      "모임 전날보다 모임 다음 날을 비워 두는 게 중요해요.",
      "사람을 좋아하지만 한집에 오래 묵는 손님은 버거워요.",
      "말을 많이 한 날에는 밤에 음악도 틀지 않아요.",
    ],
    [
      "돈이 넉넉한 달에 혼자 몰두할 거리를 사는 사람이에요.",
      "많이 번 달이면 취미 장비처럼 혼자 오래 쓸 물건을 골라요. 적게 번 달에는 약속을 줄이고 있는 장비로 놀아요.",
      "비싼 물건을 샀다는 얘기를 남한테 잘 안 해요.",
      "모임 회비보다 책값이나 재료비가 더 나가요.",
      "수입이 줄면 혼자 며칠 고민하고 나서 가족한테 말해요.",
      "값이 조금 더 나가도 조용한 가게를 골라요.",
      "여행 경비를 줄여야 하면 동행을 구하지 않고 날짜를 줄여요.",
    ],
  ),
  set(
    [
      "좋아하는 걸 같이 좋아해 줄 사람이 있어야 신이 나는 사람이에요.",
      "취미 하나를 깊게 파면서 주변 사람까지 가르쳐서 데려와요. 연습도 여럿이 모여서 할 때 두 배로 오래 해요.",
      "공연이 끝나면 같이 본 사람과 한참 얘기해야 집에 가요.",
      "혼자 간 전시에서는 금방 보고 나와 버려요.",
      "힘든 한 주를 보내고 나면 금요일에 꼭 누굴 만나요.",
      "집에 손님이 며칠 묵으면 떠나는 날 아쉬워요.",
      "잠이 안 오면 누워 있지 않고 친구한테 연락해요.",
    ],
    [
      "번 돈이 사람 만나는 비용으로 나갈 때 아깝지 않은 사람이에요.",
      "많이 번 달이면 표를 여러 장 끊어서 친구들을 데려가요. 적게 번 달에도 돈 안 드는 공원 모임을 만들어서 얼굴을 봐요.",
      "같이 배우자고 친구 수강료까지 내준 적이 있어요.",
      "재료비보다 뒤풀이 값이 더 나와요.",
      "수입이 줄면 아는 사람들한테 바로 말하고 일감을 물어봐요.",
      "값이 조금 더 나가도 여럿이 앉기 좋은 가게를 골라요.",
      "여행 경비를 줄여야 하면 인원을 늘려서 나눠 내요.",
    ],
  ),
];

const E07: Pair = [
  set(
    [
      "You shine up front, then slip out the back door once it's over.",
      "You do well at anything in front of an audience, like a talk or a show. After the applause, you go sit for an hour in a café where nobody knows you.",
      "You go deep into one hobby, and it's mostly something you do alone.",
      "You have to watch a movie by yourself to take it all in.",
      "Keeping the day after a party free matters more to you than the day before.",
      "You like people, but a guest who stays for days wears you down.",
      "After a day of heavy talking, you don't even play music at night.",
    ],
    [
      "In a rich month, you buy something you can lose yourself in alone.",
      "When you've earned a lot, you pick things you'll use by yourself for years, like hobby gear. When you've earned little, you cut plans and play with the gear you have.",
      "You rarely tell others you've bought something expensive.",
      "Books and materials cost you more than club dues do.",
      "When your income drops, you mull it over alone for days before telling your family.",
      "You choose the quiet restaurant even if it costs a little more.",
      "If you have to trim a travel budget, you shorten the trip rather than look for company.",
    ],
  ),
  set(
    [
      "You get excited when there's someone to love the same thing with you.",
      "You go deep into one hobby and end up teaching the people around you until they join. You practice twice as long when it's with a group.",
      "After a show, you need a long talk with whoever watched it with you before you go home.",
      "At an exhibition by yourself, you're in and out in no time.",
      "After a hard week, you always meet someone on Friday.",
      "When a guest stays for a few days, you're sorry on the day they leave.",
      "When you can't sleep, you message a friend instead of lying there.",
    ],
    [
      "You never regret what you earn going toward time with people.",
      "In a good month, you buy several tickets and bring friends along. In a poor month, you set up a free picnic in the park so you can still see everyone.",
      "You've paid a friend's class fee just so you could learn together.",
      "The after-party costs you more than the materials do.",
      "When your income drops, you tell people right away and ask if they know of any work.",
      "You choose the restaurant with room for a big group even if it costs a little more.",
      "If you have to trim a travel budget, you invite more people and split it.",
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

// ───── 9. 발산-축적-속전-확장-만기 (A1: 1 혼자 있어야 충전 / 2 사람을 만나야 충전) ─────

const K09: Pair = [
  set(
    [
      "먼저 말을 거는 쪽이면서 먼저 자리를 뜨는 쪽이기도 한 사람이에요.",
      "처음 만난 사람들 사이에서 어색함을 깨는 역할을 도맡아요. 한두 시간이 지나면 시계를 보면서 집에 갈 핑계를 찾아요.",
      "버스에서는 아는 사람을 봐도 못 본 척할 때가 있어요.",
      "점심시간 가운데 며칠은 혼자 먹어요.",
      "전화가 오면 받지 않고 문자로 무슨 일인지 물어요.",
      "약속이 취소됐다는 연락을 받으면 속으로 반가워요.",
      "여럿이 간 여행에서도 아침 산책은 혼자 나가요.",
    ],
    [
      "사람들과 어울리면서도 지갑은 조용히 닫아 두는 사람이에요.",
      "모임에는 가도 1차까지만 있다가 나와서 돈이 덜 들어요. 집에서 보내는 저녁이 많아 통장이 저절로 불어나요.",
      "약속 없는 주말에는 한 푼도 안 쓰고 지나가요.",
      "혼자 밥을 먹을 때는 싼 걸로 간단히 때워요.",
      "통장 잔액은 가까운 사람한테도 말하지 않아요.",
      "쇼핑은 점원이 말을 걸지 않는 온라인이 편해요.",
      "돈 모으는 모임에 들기보다 혼자 자동이체를 걸어 둬요.",
    ],
  ),
  set(
    [
      "모르는 사람이 많은 곳일수록 눈이 반짝이는 사람이에요.",
      "한 사람만 알고 간 모임에서 나올 때는 열 명과 아는 사이예요. 집에 바로 가기 아쉬워서 꼭 한 군데 더 들르자고 해요.",
      "버스에서 아는 사람을 보면 옆자리까지 옮겨 가요.",
      "점심을 혼자 먹게 되면 다른 부서에라도 전화해요.",
      "문자로 해도 될 얘기를 전화로 해요.",
      "약속이 취소되면 바로 다른 사람한테 연락을 돌려요.",
      "여럿이 간 여행에서 방을 같이 쓰자고 먼저 말해요.",
    ],
    [
      "사람들 속에 섞여 놀면서도 모을 돈은 챙겨 두는 사람이에요.",
      "월급이 들어오면 저금부터 하고 남은 돈으로 사람들을 만나요. 친구들과 같이 모으면 혼자일 때보다 오래가요.",
      "약속이 많은 주에는 돈 안 드는 만남으로 바꿔 봐요.",
      "여럿이 사면 싸지는 물건은 사람을 모아서 사요.",
      "저금 목표를 친구한테 말해 두고 서로 확인해요.",
      "동네 사람들이 알려 준 할인 정보로 장을 봐요.",
      "친구들과 여행 갈 돈을 매달 같이 모아요.",
    ],
  ),
];

const E09: Pair = [
  set(
    [
      "You're the first to say hello and also the first to leave.",
      "Among people who've just met, breaking the ice always falls to you. After an hour or two, you're checking the time and looking for an excuse to go home.",
      "On the bus, you sometimes pretend not to see someone you know.",
      "You eat lunch alone a few days a week.",
      "When a call comes in, you let it ring and text to ask what it's about.",
      "When someone cancels on you, you're secretly glad.",
      "Even on a group trip, you take the morning walk by yourself.",
    ],
    [
      "You mix with everyone while quietly keeping your wallet shut.",
      "You go to the gathering but leave after the first stop, so it costs less. With so many evenings at home, your savings grow by themselves.",
      "A weekend with no plans goes by without you spending a cent.",
      "When you eat alone, you settle for something cheap and simple.",
      "You don't tell even close people how much you have in the bank.",
      "You like shopping online, where no clerk comes up to talk.",
      "You'd rather set up your own automatic transfer than join a savings group.",
    ],
  ),
  set(
    [
      "The more strangers in the room, the brighter your eyes get.",
      "You arrive at a party knowing one person and leave knowing ten. Going straight home feels like a waste, so you always suggest one more stop.",
      "If you spot someone you know on the bus, you move over to sit beside them.",
      "If you're about to eat lunch alone, you call someone, even from another department.",
      "You phone people about things a text would cover.",
      "When a plan falls through, you message other people right away.",
      "On a group trip, you're the one who suggests sharing a room.",
    ],
    [
      "You play in the thick of the crowd and still put your savings away.",
      "When your pay arrives, you save first and see people with what's left. Saving together with friends lasts longer for you than saving alone.",
      "In a week full of plans, you switch some of them to ones that cost nothing.",
      "If something is cheaper in bulk, you round up people and buy it together.",
      "You tell a friend your savings goal, and the two of you check on each other.",
      "You do your grocery shopping on discounts the neighbors told you about.",
      "You and your friends put money aside every month for a trip together.",
    ],
  ),
];

// ───── 10. 발산-축적-속전-확장-조기 (D2: 1 한 우물 / 2 여러 갈래) ─────

const K10: Pair = [
  set(
    [
      "누구를 만나든 결국 좋아하는 한 가지 얘기로 돌아오는 사람이에요.",
      "처음 보는 사람한테도 요즘 빠져 있는 걸 신나게 설명해요. 관심사가 몇 년째 그대로라 친구들이 외울 정도예요.",
      "자기소개를 하면 한 줄로 끝나요.",
      "배우던 걸 중간에 그만둔 적이 거의 없어요.",
      "선물을 고르기 쉬운 사람이라는 말을 들어요.",
      "여러 일을 한꺼번에 시키면 하나씩 달라고 말해요.",
      "좋아하는 분야에서 모르는 게 생기면 친구들이 나부터 찾아요.",
    ],
    [
      "한 가지 일로 벌고 한 통장에 모으는 사람이에요.",
      "부업을 권유받아도 지금 하는 일에서 더 받는 쪽을 골라요. 저금도 여러 개로 쪼개지 않고 하나를 끝까지 채워요.",
      "가계부 항목이 다섯 줄을 넘지 않아요.",
      "만기까지 채운 적금이 해약한 적금보다 많아요.",
      "취미에 쓰는 돈도 한 가지에만 들어가요.",
      "사고 싶은 게 생기면 그거 하나만 보고 몇 달을 아껴요.",
      "자격증도 지금 하는 일에 쓸 것만 돈 내고 따요.",
    ],
  ),
  set(
    [
      "만나는 사람마다 다른 모습으로 기억하는 사람이에요.",
      "운동 모임 친구와 독서 모임 친구가 서로를 몰라요. 새로운 게 눈에 들어오면 하던 것 옆에 하나를 더 얹어요.",
      "자기소개를 하면 직업 말고도 할 말이 여러 개예요.",
      "배우다 만 악기나 언어가 두어 개 있어요.",
      "무슨 선물을 좋아할지 모르겠다는 말을 들어요.",
      "한 가지 일만 며칠 하면 딴 일이 하고 싶어져요.",
      "친구 문제를 들으면 엉뚱한 분야 얘기로 답을 찾아 줘요.",
    ],
    [
      "버는 데도 여러 곳이고 모으는 통장도 여러 개인 사람이에요.",
      "본업 옆에 작은 일거리를 두고 거기서 번 돈은 따로 모아요. 통장마다 이름을 붙여 두고 채워지는 걸 봐요.",
      "가계부 항목이 스무 줄 가까이 돼요.",
      "작은 적금 여러 개를 서로 다른 달에 타게 해 놨어요.",
      "취미마다 한 달에 쓸 돈을 조금씩 정해 놨어요.",
      "안 쓰는 물건을 팔아서 생긴 돈도 저금해요.",
      "이것저것 배워 둔 덕에 돈 주고 맡길 일이 적어요.",
    ],
  ),
];

const E10: Pair = [
  set(
    [
      "Whoever you're talking to, you always come back to the one thing you love.",
      "You happily explain what you're into to someone you've just met. Your interest hasn't changed in years, so your friends could recite it.",
      "Your self-introduction is over in one line.",
      "You've almost never quit something you were learning halfway.",
      "People say you're easy to buy presents for.",
      "Handed several jobs at once, you ask for them one at a time.",
      "When friends need someone to ask about your subject, they come to you first.",
    ],
    [
      "You earn from one job and save in one account.",
      "When someone suggests a side job, you'd rather get paid more at the one you have. You don't split your savings either but fill one pot to the end.",
      "Your budget never runs past five lines.",
      "You've seen more savings plans through to the end than you've broken early.",
      "Even your hobby money goes to a single hobby.",
      "When you want something, you cut back for months with only that one thing in mind.",
      "You only pay for certificates you'll use in the work you already do.",
    ],
  ),
  set(
    [
      "Everyone who meets you remembers a different version of you.",
      "Your workout friends and your book club friends have never heard of each other. When something new catches your eye, you add it next to what you're already doing.",
      "When you introduce yourself, you have several things to say besides your job.",
      "There are a couple of instruments or languages you left half learned.",
      "People tell you they have no idea what present you'd like.",
      "After a few days on just one task, you're itching to do another.",
      "When a friend has a problem, you find the answer in some unrelated field.",
    ],
    [
      "You earn from several places and save in several accounts.",
      "You keep a small job beside your main one and save what it brings in separately. You give each account a name and watch them fill.",
      "Your budget has close to twenty lines.",
      "You've arranged several small savings plans to pay out in different months.",
      "You've set a small monthly allowance for each of your hobbies.",
      "Even the money from selling things you don't use goes into savings.",
      "You've picked up so many skills that there's little you have to pay others to do.",
    ],
  ),
];

// ───── 11. 발산-축적-속전-심화-만기 (A1: 1 혼자 있어야 충전 / 2 사람을 만나야 충전) ─────

const K11: Pair = [
  set(
    [
      "할 말은 다 하고 나서 혼자 연습하러 가는 사람이에요.",
      "회의에서 의견을 분명하게 말하고 일은 혼자 방에서 끝내요. 옆에 누가 있으면 집중이 안 돼서 이른 아침에 나와요.",
      "운동은 여럿이 하는 종목보다 혼자 뛰는 게 맞아요.",
      "공부 모임에 들어도 진짜 공부는 집에 와서 해요.",
      "칭찬을 들은 날에도 축하 자리는 짧게 끝내요.",
      "말하는 중간에 끊기면 나중에 글로 다시 보내요.",
      "쉬는 날 하루는 휴대전화를 무음으로 돌려놔요.",
    ],
    [
      "돈 관리를 아무한테도 안 맡기고 직접 하는 사람이에요.",
      "월급이 들어오면 조용한 시간에 앉아서 어디에 얼마를 둘지 나눠요. 남이 얼마를 모았는지 들어도 내 계획은 안 바꿔요.",
      "월말마다 혼자 앉아서 쓴 돈을 다 적어 봐요.",
      "구독 하나를 끊을 때도 몇 달 쓴 기록을 살펴봐요.",
      "커피는 사 마시지 않고 집에서 내려 와요.",
      "혼자 사는 데 필요한 것만 사서 집이 단출해요.",
      "목표 액수를 채운 날에는 혼자 맛있는 걸 먹어요.",
    ],
  ),
  set(
    [
      "옆에서 봐 주는 사람이 있을 때 실력이 가장 잘 나오는 사람이에요.",
      "연습한 걸 바로 누군가한테 보여 주고 반응을 들어요. 혼자 붙잡고 있으면 늘어지던 일이 같이 하면 하루 만에 끝나요.",
      "운동은 같이 뛰는 사람이 있어야 빠지지 않아요.",
      "공부 모임을 직접 만들어서 사람을 모은 적이 있어요.",
      "칭찬을 들은 날에는 축하 자리를 직접 만들어요.",
      "막히는 문제가 있으면 옆 사람 의자부터 끌어당겨요.",
      "쉬는 날에도 같이 일하는 사람들과 만나서 놀아요.",
    ],
    [
      "같이 아끼는 사람이 있을 때 돈이 제일 잘 모이는 사람이에요.",
      "동료와 도시락을 싸 와서 나눠 먹으며 점심값을 아껴요. 누가 얼마를 모았다는 얘기를 들으면 나도 더 넣고 싶어져요.",
      "저금 내기를 하면 꼭 이기고 싶어요.",
      "구독은 가족이나 친구와 묶어서 나눠 내요.",
      "커피값을 아끼려고 동료들과 커피 기계를 같이 샀어요.",
      "돈 관리 요령은 책보다 아는 사람한테 듣고 배웠어요.",
      "목표 액수를 채운 날에는 가까운 사람한테 밥을 사요.",
    ],
  ),
];

const E11: Pair = [
  set(
    [
      "You say everything you have to say, then go off to practice alone.",
      "You speak plainly in the meeting and finish the work by yourself in a room. You can't focus with someone beside you, so you come in early in the morning.",
      "Running alone suits you better than team sports.",
      "Even when you join a study group, the real studying happens at home.",
      "On a day you've been praised, you still keep the celebration short.",
      "If you get cut off while talking, you send the rest in writing later.",
      "One day off a week, your phone stays on silent.",
    ],
    [
      "You handle your own money and don't hand it over to anyone.",
      "When your pay arrives, you sit down at a quiet hour and decide how much goes where. Hearing how much others have saved doesn't change your plan.",
      "At the end of each month, you sit alone and write down everything you spent.",
      "Before canceling even one subscription, you go over months of use.",
      "You brew your coffee at home rather than buy it.",
      "You only buy what one person needs, so your home is spare.",
      "On the day you reach a savings goal, you eat something good by yourself.",
    ],
  ),
  set(
    [
      "Your skills come out best when someone is there watching.",
      "You show what you've practiced to someone right away and listen to what they say. Work that drags when you're alone gets done in a day with company.",
      "You need a running partner or you start skipping.",
      "You've started a study group yourself and recruited the members.",
      "On a day you've been praised, you organize the celebration yourself.",
      "When you're stuck on a problem, you pull your chair over to the next desk.",
      "Even on days off, you hang out with the people you work with.",
    ],
    [
      "Your savings grow fastest when someone is cutting back with you.",
      "You and a coworker bring packed lunches and share them to save on eating out. When you hear how much someone has saved, you want to put in more too.",
      "When you make a savings bet, you really want to win it.",
      "You split subscriptions with family or friends on a shared plan.",
      "You and your coworkers went in on a coffee machine to save on coffee.",
      "You learned how to manage money from people you know rather than from books.",
      "On the day you reach a savings goal, you buy dinner for someone close.",
    ],
  ),
];

// ───── 12. 발산-축적-속전-심화-조기 (A1: 1 혼자 있어야 충전 / 2 사람을 만나야 충전) ─────

const K12: Pair = [
  set(
    [
      "밖에서는 시원시원한데 집 현관을 닫는 순간이 제일 좋은 사람이에요.",
      "할 말이 있으면 바로 하고 용건이 끝나면 바로 돌아서요. 쉬는 날 계획을 물으면 집에서 할 일 목록이 나와요.",
      "이동할 때는 옆 사람과 떠들기보다 창밖을 봐요.",
      "미용실에서 말을 걸지 않는 자리를 고르고 싶어요.",
      "방문 약속 없이 누가 찾아오면 없는 척한 적이 있어요.",
      "취미 용품이 방 한쪽을 차지하고 있어요.",
      "말싸움을 한 날에는 혼자 걸어야 화가 풀려요.",
    ],
    [
      "집에서 잘 지내는 덕에 돈 나갈 일이 적은 사람이에요.",
      "배달 음식도 잘 안 시키고 냉장고에 있는 걸로 해 먹어요. 혼자 쓰는 물건은 고장 날 때까지 써요.",
      "택시보다 혼자 걷는 길이 좋아서 교통비가 덜 들어요.",
      "큰 물건을 살 때도 매장에 혼자 가서 보고 와요.",
      "돈 얘기가 길어지는 모임은 슬쩍 빠져나와요.",
      "비상금이 어디에 있는지 나만 알아요.",
      "집에 두고 오래 즐길 물건 하나를 사려고 반년을 모아요.",
    ],
  ),
  set(
    [
      "집에 있다가도 누가 부르면 오 분 만에 나가는 사람이에요.",
      "현관에 신발을 벗자마자 다시 나갈 일이 생겨요. 쉬는 날 계획을 물으면 만날 사람 이름이 줄줄이 나와요.",
      "이동하는 동안 옆 사람과 얘기하다가 내릴 곳을 놓쳐요.",
      "미용실 원장님과 가족 얘기까지 나누는 사이예요.",
      "지나가다 들렀다는 친구를 제일 반겨요.",
      "취미 용품을 사면 같이할 사람 몫까지 챙겨요.",
      "말싸움을 한 날에는 다른 친구한테 털어놔야 화가 풀려요.",
    ],
    [
      "자주 나가 놀면서도 쓸 돈의 끝을 정해 두는 사람이에요.",
      "나갈 때는 쓸 만큼만 현금으로 챙겨서 나가요. 돈이 떨어지면 친구들을 집으로 불러 라면을 끓여요.",
      "택시는 방향이 같은 사람을 모아서 나눠 타요.",
      "큰 물건을 살 때는 잘 아는 친구를 데려가서 값을 깎아요.",
      "모임 총무를 맡아서 남은 회비까지 알뜰하게 챙겨요.",
      "비상금이 얼마인지 친한 친구 한 명은 알고 있어요.",
      "친구와 같이 쓸 물건을 사려고 반씩 돈을 모아요.",
    ],
  ),
];

const E12: Pair = [
  set(
    [
      "You're breezy out in the world, but your favorite moment is closing your own front door.",
      "You say what you need to, and when the business is done you turn right around. Ask about your day off and you'll give a list of things to do at home.",
      "On the way somewhere, you look out the window rather than chat with the person beside you.",
      "You wish you could pick the salon chair where nobody makes small talk.",
      "You've pretended not to be home when someone dropped by unannounced.",
      "Your hobby gear has taken over one side of your room.",
      "After an argument, you need to walk alone before you cool down.",
    ],
    [
      "You're so content at home that there's little reason for money to leave.",
      "You rarely order in and cook with whatever is in the fridge. Things only you use stay in service until they break.",
      "You like walking alone better than taking a cab, so you spend less on getting around.",
      "Even for a big purchase, you go to the store and look by yourself.",
      "When talk of money drags on at a gathering, you slip away.",
      "Nobody but you knows where your emergency cash is.",
      "You'll save for half a year to buy one thing you can enjoy at home for ages.",
    ],
  ),
  set(
    [
      "You can be settled in at home and still be out the door five minutes after someone calls.",
      "Your shoes are barely off before there's a reason to go out again. Ask about your day off and you'll reel off the names of people you're seeing.",
      "You get so caught up talking on the way that you miss your stop.",
      "You and your hairdresser even talk about each other's families.",
      "Nobody makes you happier than a friend who was just passing by.",
      "When you buy hobby gear, you get some for whoever will join you.",
      "After an argument, you need to tell another friend all about it before you cool down.",
    ],
    [
      "You go out often, but you decide beforehand where the spending stops.",
      "You leave home with just the cash you mean to spend. When it runs out, you invite friends over and cook instant noodles.",
      "You round up people going the same way and share the cab.",
      "For a big purchase, you bring a friend who knows the product and bargain the price down.",
      "You take on being the group's treasurer and look after every bit of leftover dues.",
      "One close friend knows how much you keep for emergencies.",
      "You and a friend each save half to buy something you'll both use.",
    ],
  ),
];

// ───── 13. 발산-축적-만전-확장-만기 (A1: 1 혼자 있어야 충전 / 2 사람을 만나야 충전) ─────

const K13: Pair = [
  set(
    [
      "결혼식에서는 누구보다 크게 박수 치고 돌아오는 길은 혼자 가는 사람이에요.",
      "동창회에 가면 테이블마다 돌면서 인사해요. 집에 가는 길에는 같은 방향인 사람이 있어도 따로 가고 싶어요.",
      "사진은 여럿이 찍은 것보다 혼자 찍은 풍경이 많아요.",
      "생일에 큰 파티를 열어 준다고 하면 조금 부담스러워요.",
      "도서관이나 공원 벤치에 나만 아는 자리가 있어요.",
      "이틀 연속 손님을 치르면 셋째 날은 늦잠을 자요.",
      "같이 사는 사람이 외출하면 집이 갑자기 넓어진 것 같아요.",
    ],
    [
      "축의금은 챙기면서 나한테 드는 돈은 조용히 줄이는 사람이에요.",
      "사람 노릇에 드는 돈은 달마다 정해 두고 넘기지 않아요. 혼자 있을 때는 전깃불 하나까지 끄고 다녀요.",
      "옷은 유행을 묻지 않고 오래 입을 걸 혼자 골라요.",
      "누가 돈 버는 방법을 알려 준다고 해도 혼자 찾아보기 전엔 안 믿어요.",
      "공짜 전시나 산책으로 주말을 보내면 뿌듯해요.",
      "저금한 액수가 늘어도 자랑하지 않고 혼자 웃어요.",
      "단체로 사는 선물값은 내고 고르는 일은 맡겨요.",
    ],
  ),
  set(
    [
      "결혼식에 가면 끝까지 남아서 뒷정리까지 돕는 사람이에요.",
      "동창회에 가면 다음 모임 날짜까지 받아 놔야 일어나요. 집에 가는 길에도 같은 방향인 사람과 붙어서 와요.",
      "휴대전화 사진첩에 여럿이 찍은 사진이 가득해요.",
      "생일에는 아는 사람을 다 불러 놓고 싶어요.",
      "도서관보다 사람 소리가 들리는 카페에서 일이 잘돼요.",
      "이틀 연속 손님을 치르고도 또 언제 오냐고 물어요.",
      "같이 사는 사람이 늦게 들어오면 몇 번이나 문을 쳐다봐요.",
    ],
    [
      "사람 만나는 돈을 쓰려고 다른 데서 단단히 아끼는 사람이에요.",
      "내 옷은 몇 년째 그대로인데 친구 생일은 안 빠뜨려요. 모아 둔 돈을 헐 때도 사람들과 관련된 일일 때가 많아요.",
      "옷은 친구와 바꿔 입거나 물려받아서 입어요.",
      "아는 사람이 저금 비결을 말하면 바로 따라 해 봐요.",
      "음식을 한 가지씩 싸 오는 모임을 자주 열어요.",
      "저금한 액수가 목표에 닿으면 가족한테 먼저 말해요.",
      "단체 선물을 살 때 돈을 걷고 고르는 일까지 다 맡아요.",
    ],
  ),
];

const E13: Pair = [
  set(
    [
      "At a wedding you clap louder than anyone, and then you make the trip home alone.",
      "At a school reunion, you go around greeting every table. On the way home, you'd rather go separately even if someone is headed your way.",
      "Your photos are more often scenery you shot alone than group pictures.",
      "The idea of someone throwing you a big birthday party feels a bit much.",
      "You have a spot only you know about, in a library or on a park bench.",
      "After hosting guests two days in a row, you sleep in on the third.",
      "When the person you live with goes out, the house suddenly feels bigger.",
    ],
    [
      "You never miss a wedding gift, while quietly cutting what you spend on yourself.",
      "You set a monthly amount for social obligations and don't go over it. When you're alone, you turn off every last light.",
      "You choose clothes by yourself, to last, without asking what's in style.",
      "When someone offers a way to make money, you don't believe it until you've looked it up yourself.",
      "You feel proud of a weekend spent on a free exhibition or a walk.",
      "When your savings grow, you don't brag; you just smile to yourself.",
      "You chip in for a group gift and leave the choosing to someone else.",
    ],
  ),
  set(
    [
      "At a wedding you stay to the end and even help clean up.",
      "At a school reunion, you won't get up until the next date is set. You stick with whoever is going your way all the way home.",
      "Your phone is full of pictures with lots of people in them.",
      "On your birthday, you want to invite everyone you know.",
      "You work better in a café with voices around you than in a library.",
      "After hosting guests two days in a row, you ask when they're coming back.",
      "When the person you live with is late, you keep glancing at the door.",
    ],
    [
      "You cut hard everywhere else so you can spend on seeing people.",
      "Your clothes haven't changed in years, but you never skip a friend's birthday. When you do break into your savings, it's often for something to do with people.",
      "You swap clothes with friends or wear hand-me-downs.",
      "When someone you know shares a saving trick, you try it right away.",
      "You often host potlucks where everyone brings a dish.",
      "When your savings hit the target, you tell your family first.",
      "For a group gift, you collect the money and do the choosing too.",
    ],
  ),
];

// ───── 14. 발산-축적-만전-확장-조기 (B1: 1 고르게 / 2 몰렸다 비었다) ─────

const K14: Pair = [
  set(
    [
      "약속 시간에 늘 십 분 먼저 와서 손을 흔드는 사람이에요.",
      "밝은 얼굴로 매일 같은 시간에 나타나요. 갑자기 신나서 무리하거나 갑자기 사라지는 일이 거의 없어요.",
      "아침마다 하는 일의 순서가 몇 년째 같아요.",
      "친구들과 만나는 요일이 정해져 있어서 따로 묻지 않아요.",
      "하루 걸음 수를 채우는 걸 빼먹지 않아요.",
      "일기나 메모를 짧게라도 날마다 써요.",
      "갑자기 일정이 두 개 겹치면 하나는 다음 주로 미뤄요.",
    ],
    [
      "월급날과 저금하는 날이 해가 바뀌어도 그대로인 사람이에요.",
      "매달 비슷한 돈이 들어오고 그 가운데 같은 몫을 떼어 놔요. 몇 년 뒤에 얼마가 모일지 지금 말할 수 있어요.",
      "출근한 날만큼 받는 일이 성과로 받는 일보다 편해요.",
      "공과금을 늦게 낸 적이 한 번도 없어요.",
      "장보기 예산이 매주 거의 똑같이 나와요.",
      "동전이 생기면 집에 있는 통에 넣어요.",
      "월급이 오르면 저금하는 액수도 딱 그만큼 올려요.",
    ],
  ),
  set(
    [
      "한가할 때는 한없이 느긋하다가 일이 터지면 날아다니는 사람이에요.",
      "행사가 있는 주에는 전화를 하루에 수십 통씩 해요. 끝난 다음 주에는 뭘 할지 몰라서 심심해해요.",
      "아침에 일어나는 시간이 날마다 달라요.",
      "친구 만나는 일이 한 주에 몰려서 몸이 두 개면 좋겠어요.",
      "평소에 안 걷다가 어느 날 몇 시간을 걸어요.",
      "방학 숙제를 개학 전날에 다 했던 기억이 있어요.",
      "일정 두 개가 겹치면 둘 다 가려고 뛰어다녀요.",
    ],
    [
      "돈이 뭉텅이로 들어온 날에 뭉텅이로 저금하는 사람이에요.",
      "버는 액수가 달마다 달라서 많이 번 달에 몇 달 치를 넣어 놔요. 벌이가 뜸한 달에는 저금을 쉬어도 헐지는 않아요.",
      "수당이나 상금이 들어온 날에 통장 숫자가 확 뛰어요.",
      "공과금을 한꺼번에 여러 달 치 낸 적이 있어요.",
      "세일하는 날에 생필품을 반년 치 사다 놔요.",
      "남는 시간에 하는 일로 번 돈은 손대지 않고 쌓아 둬요.",
      "저금한 날짜를 보면 들쭉날쭉해도 액수는 커요.",
    ],
  ),
];

const E14: Pair = [
  set(
    [
      "You're always ten minutes early, waving from the meeting spot.",
      "You turn up at the same time each day with the same bright face. You almost never overdo it in a burst or vanish without warning.",
      "Your morning routine has gone in the same order for years.",
      "You and your friends have a fixed day to meet, so nobody has to ask.",
      "You never miss your daily step count.",
      "You write in a diary or jot a note every day, even a short one.",
      "If two plans suddenly clash, you move one to next week.",
    ],
    [
      "Your payday and your savings day stay the same year after year.",
      "About the same money comes in each month, and you set aside the same share of it. You can say today how much you'll have in a few years.",
      "You're more at ease being paid for days worked than paid by results.",
      "You've never once paid a utility bill late.",
      "Your grocery total comes out nearly the same every week.",
      "When you get coins, they go into a jar at home.",
      "When your salary goes up, you raise your savings by exactly that much.",
    ],
  ),
  set(
    [
      "You're endlessly relaxed when it's quiet, and you fly when something breaks loose.",
      "In the week of an event, you make dozens of calls a day. The week after, you're bored and don't know what to do with yourself.",
      "The time you wake up is different every day.",
      "All your friend dates land in the same week and you wish there were two of you.",
      "You hardly walk at all, and then one day you walk for hours.",
      "You remember doing all your vacation homework the day before school started.",
      "When two plans clash, you run back and forth to make both.",
    ],
    [
      "When a chunk of money comes in, a chunk goes into savings that day.",
      "What you earn differs by the month, so in a big one you put away several months' worth. In a slow month you may skip saving, but you don't break into it.",
      "Your balance leaps on days when an allowance or prize money arrives.",
      "You've paid several months of utility bills in one go.",
      "On a sale day, you stock up on half a year of household supplies.",
      "What you earn in your spare time piles up untouched.",
      "The dates of your deposits are all over the place, but the amounts are large.",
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

// ───── 16. 발산-축적-만전-심화-조기 (A4: 1 정리한 뒤 꺼냄 / 2 바로 말함) ─────

const K16: Pair = [
  set(
    [
      "웃고 떠들면서도 정작 속상한 얘기는 며칠 뒤에 꺼내는 사람이에요.",
      "기분이 상하면 말수가 줄고 혼자 이유를 찾아봐요. 무슨 말을 할지 다 정해지면 차분하게 얘기를 시작해요.",
      "괜찮냐고 물으면 일단 괜찮다고 답해요.",
      "고백이나 사과를 하기 전에 할 말을 여러 번 연습해요.",
      "영화를 보고 나서 감상을 물으면 내일 말해 준다고 해요.",
      "문자를 썼다 지웠다 하다가 못 보낸 적이 많아요.",
      "내가 화났다는 걸 상대가 한참 뒤에야 알아요.",
    ],
    [
      "돈 때문에 서운한 게 있어도 셈부터 끝내고 말하는 사람이에요.",
      "못 받은 돈이 있으면 날짜와 액수를 적어 놓고 말할 때를 골라요. 갖고 싶은 게 있어도 가족한테 바로 말하지 않고 돈부터 모아요.",
      "월급을 올려 달라는 말을 하기까지 반년이 걸렸어요.",
      "비싸다고 느끼면 말없이 가게를 나와요.",
      "돈을 모으는 이유를 물으면 나중에 알려 준다고 해요.",
      "선물 받은 물건이 마음에 안 들어도 내색하지 않아요.",
      "가족과 돈 문제를 상의하기 전에 종이에 써서 가져가요.",
    ],
  ),
  set(
    [
      "좋으면 좋다 싫으면 싫다가 얼굴보다 입에서 먼저 나오는 사람이에요.",
      "서운한 일이 생기면 헤어지기 전에 말하고 풀어요. 담아 두면 잠이 안 와서 밤에라도 전화를 걸어요.",
      "괜찮냐고 물으면 안 괜찮은 이유까지 바로 말해요.",
      "고마운 마음이 들면 듣는 사람이 쑥스러울 만큼 표현해요.",
      "영화를 보는 중에도 옆 사람한테 감상을 속삭여요.",
      "문자를 보내고 나서야 오타를 발견해요.",
      "친구들은 내 기분을 맞히려고 애쓸 필요가 없다고 해요.",
    ],
    [
      "돈 얘기를 어려워하지 않고 그날 바로 꺼내는 사람이에요.",
      "빌려준 돈은 약속한 날에 달라고 말해요. 갖고 싶은 게 생기면 가족한테 알리고 언제까지 모을지 같이 정해요.",
      "월급이 적다고 느끼면 면담 자리에서 바로 말해요.",
      "비싸다고 느끼면 깎아 줄 수 있는지 물어봐요.",
      "얼마를 모았는지 물으면 숫자까지 말해 줘요.",
      "계산서가 틀리면 그 자리에서 고쳐 달라고 해요.",
      "돈을 아끼는 중이라고 말하고 비싼 약속은 거절해요.",
    ],
  ),
];

const E16: Pair = [
  set(
    [
      "You laugh and chat along, yet bring up what actually hurt you days later.",
      "When you're upset, you talk less and look for the reason on your own. Once you've settled what to say, you calmly begin.",
      "Asked if you're okay, you say you are, at least at first.",
      "Before you confess or apologize, you rehearse the words many times.",
      "Asked what you thought of a movie, you promise to answer tomorrow.",
      "You've often typed and deleted a message until you never sent it.",
      "The other person finds out you were angry long after the fact.",
    ],
    [
      "Even when money leaves you hurt, you finish the math before you speak.",
      "If someone owes you, you note the date and amount and choose your moment. When you want something, you don't tell your family right away but start saving first.",
      "It took you half a year to ask for a raise.",
      "When something seems too expensive, you walk out of the shop without a word.",
      "Asked why you're saving, you say you'll tell them later.",
      "You don't let it show when you don't like a present.",
      "Before talking money with your family, you write it on paper and bring it along.",
    ],
  ),
  set(
    [
      "Whether you like it or hate it, it's out of your mouth before it reaches your face.",
      "When something hurts you, you say so and clear it up before you part. If you hold it in you can't sleep, so you'll call even at night.",
      "Asked if you're okay, you go straight to why you're not.",
      "When you're grateful, you say it so warmly that the other person blushes.",
      "You whisper what you think to the person beside you while the movie is still on.",
      "You only find the typos after you've hit send.",
      "Friends say they never have to guess what mood you're in.",
    ],
    [
      "Talking about money isn't hard for you, and you bring it up the same day.",
      "When you've lent money, you ask for it on the day you agreed. When you want something, you tell your family and settle together on when you'll have saved enough.",
      "If you think your pay is low, you say so right there in the review.",
      "When something seems too expensive, you ask if they can lower the price.",
      "Asked how much you've saved, you give the actual number.",
      "If the bill is wrong, you ask them to fix it on the spot.",
      "You tell people you're saving up and turn down expensive plans.",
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
    "발산-순환-만전-확장-만기": K05,
    "발산-순환-만전-확장-조기": K06,
    "발산-순환-만전-심화-만기": K07,
    "발산-순환-만전-심화-조기": K08,
    "발산-축적-속전-확장-만기": K09,
    "발산-축적-속전-확장-조기": K10,
    "발산-축적-속전-심화-만기": K11,
    "발산-축적-속전-심화-조기": K12,
    "발산-축적-만전-확장-만기": K13,
    "발산-축적-만전-확장-조기": K14,
    "발산-축적-만전-심화-만기": K15,
    "발산-축적-만전-심화-조기": K16,
  },
  en: {
    "발산-순환-속전-확장-만기": E01,
    "발산-순환-속전-확장-조기": E02,
    "발산-순환-속전-심화-만기": E03,
    "발산-순환-속전-심화-조기": E04,
    "발산-순환-만전-확장-만기": E05,
    "발산-순환-만전-확장-조기": E06,
    "발산-순환-만전-심화-만기": E07,
    "발산-순환-만전-심화-조기": E08,
    "발산-축적-속전-확장-만기": E09,
    "발산-축적-속전-확장-조기": E10,
    "발산-축적-속전-심화-만기": E11,
    "발산-축적-속전-심화-조기": E12,
    "발산-축적-만전-확장-만기": E13,
    "발산-축적-만전-확장-조기": E14,
    "발산-축적-만전-심화-만기": E15,
    "발산-축적-만전-심화-조기": E16,
  },
};
