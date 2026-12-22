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

// ───── 2. 발산-순환-속전-확장-조기 (D1: 1 조직 안 / 2 간섭 없이 밖에서) ─────

const K02: Pair = [
  set(
    [
      "여럿이 한 팀으로 움직일 때 목소리가 제일 커지는 사람이에요.",
      "맡은 자리가 정해지면 그 안에서 분위기를 띄우고 일을 벌여요. 소속이 없는 시기에는 아침부터 할 일을 못 찾고 서성여요.",
      "단체 티셔츠를 맞추자는 말을 먼저 꺼내요.",
      "회사 행사에서 사회를 맡은 적이 여러 번이에요.",
      "다른 부서 사람 이름까지 금방 외워요.",
      "새로 해 보고 싶은 일이 생기면 윗사람한테 자주 들고 가요.",
      "동료가 그만두는 날에는 송별회를 앞장서서 준비해요.",
    ],
    [
      "월급이 꼬박꼬박 들어와야 마음 놓고 쓰는 사람이에요.",
      "다음 달에도 들어올 돈이 있으니 이번 달 통장을 거의 비워요. 상여금이 나온 달에는 동료들 밥값까지 내요.",
      "회사에서 주는 할인 혜택은 하나도 빼놓지 않고 써요.",
      "성과급이 걸린 일에는 제일 먼저 손을 들어요.",
      "한 달 가운데 월급날 저녁에 약속이 제일 많아요.",
      "직장을 고를 때 회사 규모와 복지부터 봐요.",
      "일을 쉬는 달에도 쓰던 버릇이 남아서 카드값에 놀라요.",
    ],
  ),
  set(
    [
      "시키는 일보다 내가 벌인 일에서 눈이 반짝이는 사람이에요.",
      "하고 싶은 게 떠오르면 허락을 구하기 전에 사람부터 모아요. 누가 옆에서 순서를 정해 주면 금세 재미를 잃어요.",
      "회의가 길어지면 먼저 나가서 해 보겠다고 해요.",
      "명함에 적힌 일 말고도 벌여 놓은 일이 두세 개예요.",
      "출근 시간이 정해진 자리에서는 오래 못 버텨요.",
      "처음 만난 사람한테도 같이 뭘 해 보자는 얘기를 꺼내요.",
      "규칙이 많은 모임에 가면 내가 새 모임을 하나 만들어요.",
    ],
    [
      "내 이름을 걸고 번 돈이라야 신이 나는 사람이에요.",
      "벌인 일이 잘되면 몇 달 치가 한꺼번에 들어와요. 들어온 돈은 다음에 벌일 일과 같이할 사람들한테 금방 나가요.",
      "버는 돈이 적어도 내 마음대로 할 수 있는 자리를 골라요.",
      "일감은 대부분 놀다가 만난 사람한테서 와요.",
      "값을 부를 때 윗사람에게 물어볼 일이 없어서 편해요.",
      "장비를 먼저 사 놓고 일을 찾은 적이 있어요.",
      "벌이가 없는 달에도 작업실 월세는 꼬박꼬박 나가요.",
    ],
  ),
];

const E02: Pair = [
  set(
    [
      "Your voice is loudest when you're moving as part of a team.",
      "Give you a set role and you lift the mood and get things going from inside it. Between jobs, you wander around from morning on, unsure what to do.",
      "You're the one who suggests matching team shirts.",
      "You've hosted the company event more than a few times.",
      "You quickly learn the names of people in other departments too.",
      "When there's something new you want to try, you keep taking it to your boss.",
      "When a coworker leaves, you take charge of the farewell party.",
    ],
    [
      "You spend freely as long as a salary keeps coming in.",
      "There's more money due next month, so you nearly empty the account this month. When a bonus lands, you pay for your coworkers' meals too.",
      "You use every single discount your company offers.",
      "When a job has a bonus attached, your hand goes up first.",
      "Payday evening is the busiest night on your calendar.",
      "When choosing a workplace, you look at its size and benefits first.",
      "In a month without work, your old spending habits stay and the card bill shocks you.",
    ],
  ),
  set(
    [
      "Your eyes light up over things you started, not things you were told to do.",
      "When an idea comes to you, you gather people before you ask permission. If someone sets the steps for you, you lose interest fast.",
      "When a meeting drags on, you offer to go out and just try it.",
      "Besides the job on your card, you have two or three things of your own going.",
      "You don't last long anywhere with fixed hours.",
      "Even to someone you've just met, you suggest doing something together.",
      "If a club has too many rules, you start a new one yourself.",
    ],
    [
      "Money excites you when you earned it under your own name.",
      "When something you started goes well, months' worth comes in at once. It soon goes out again to your next idea and the people joining you.",
      "You choose the place where you can do things your way even if you earn less.",
      "Most of your work comes from people you met while having fun.",
      "You like naming a price without having to check with a boss.",
      "You've bought the equipment first and looked for the work afterward.",
      "Even in a month with no income, the rent on your workspace still goes out.",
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

// ───── 4. 발산-순환-속전-심화-조기 (A2: 1 지켜보다 들어감 / 2 먼저 움직임) ─────

const K04: Pair = [
  set(
    [
      "떠들썩하게 어울려도 새 일은 남이 해 본 얘기를 듣고 시작하는 사람이에요.",
      "새로 나온 앱도 주변 사람 절반이 쓸 때쯤 깔아요. 늦게 시작한 만큼 처음에 헤매는 일은 적어요.",
      "처음 가는 식당에서는 옆자리에 뭐가 맛있는지 먼저 물어봐요.",
      "게임을 배울 때 한 판은 구경하면서 훈수만 둬요.",
      "모임에서 말은 많아도 하겠다고 손드는 건 서너 번째예요.",
      "춤추는 자리에서는 박수로 흥을 돋우다가 뒤늦게 들어가요.",
      "마음에 드는 사람이 생기면 그 사람 친구들한테 먼저 물어보고 다녀요.",
    ],
    [
      "오래 구경만 하다가 어느 날 한 번에 큰돈을 쓰는 사람이에요.",
      "사고 싶은 물건의 후기를 몇 주씩 읽어요. 마음을 정하고 나면 비싼 것도 그날 바로 주문해요.",
      "새 제품은 한 번 고쳐서 나온 다음에 사요.",
      "일감을 받기 전에 그 일을 해 본 사람한테 물어봐요.",
      "가격이 내려가길 기다리다가 품절된 적이 있어요.",
      "벌이가 줄어드는 게 보여도 몇 달은 상황을 지켜봐요.",
      "중고 물건은 판매자 글을 끝까지 읽고 나서야 연락해요.",
    ],
  ),
  set(
    [
      "다들 의견을 나누는 사이에 벌써 해 보고 있는 사람이에요.",
      "하겠다고 말한 날 바로 시작해 놓은 일이 많아요. 주변에서 언제 했냐고 물으면 신나서 처음부터 들려줘요.",
      "처음 가는 식당에서도 메뉴판을 보자마자 골라요.",
      "게임 규칙은 설명을 듣기보다 한 판 져 보면서 익혀요.",
      "새 앱이 나오면 그날 깔아서 친구들한테 써 보라고 해요.",
      "길을 묻는 외국인을 보면 말은 서툴러도 먼저 다가가요.",
      "마음에 드는 사람이 생기면 그날 연락처를 물어봐요.",
    ],
    [
      "돈이 되겠다 싶으면 남보다 먼저 해 보는 사람이에요.",
      "남들이 물어볼 때쯤이면 벌써 한 번 벌어 봤거나 잃어 봤어요. 그래서 많이 남은 달과 텅 빈 달이 번갈아 와요.",
      "새 제품은 나온 첫 주에 사서 써 봐요.",
      "일감이 보이면 조건을 다 묻기 전에 한다고 답해요.",
      "한정 판매 시간에 맞춰 알람을 켜 둬요.",
      "벌이가 줄어들 것 같으면 그 주에 다른 일을 알아봐요.",
      "안 맞는 물건을 사서 되판 적이 여러 번이에요.",
    ],
  ),
];

const E04: Pair = [
  set(
    [
      "You're loud in a crowd, but you start new things only after hearing from someone who tried.",
      "You install a new app around the time half the people you know are using it. Starting late means you rarely fumble at the beginning.",
      "In a new restaurant, you ask the next table what's good first.",
      "When learning a game, you spend the first round watching and calling out advice.",
      "You talk plenty in a group, but you're the third or fourth to raise a hand for a job.",
      "Where there's dancing, you clap everyone on and join in late.",
      "When you like someone, you go around asking their friends about them first.",
    ],
    [
      "You browse for ages and then spend a lot in one day.",
      "You read reviews of something you want for weeks. Once you've decided, you pay that very day, even if it's expensive.",
      "You buy a new product only after its first round of fixes.",
      "Before accepting a job, you ask someone who has done it.",
      "You've waited for a price to drop until the thing sold out.",
      "Even when you can see your income shrinking, you watch how it goes for a few months.",
      "With second-hand goods, you read the seller's post to the end before writing.",
    ],
  ),
  set(
    [
      "While everyone trades opinions, you're already trying it out.",
      "You've often started something the same day you said you would. When people ask when you did it, you happily tell the story from the top.",
      "Even in a new restaurant, you choose as soon as you see the menu.",
      "You learn a game by losing a round, not by listening to the rules.",
      "When a new app comes out, you install it that day and tell your friends to try it.",
      "If a tourist looks lost, you go up to them even if your words come out clumsy.",
      "When you like someone, you ask for their number that day.",
    ],
    [
      "If something looks like it could pay, you try it before others do.",
      "By the time others ask about it, you've already made or lost some money on it. That's why flush months and empty months take turns.",
      "You buy a new product the week it comes out and try it yourself.",
      "When you see a job, you say yes before asking all the terms.",
      "You set an alarm for limited sales.",
      "If your income looks set to drop, you start looking for other work that week.",
      "You've bought the wrong thing and resold it more than a few times.",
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

// ───── 7. 발산-순환-만전-심화-만기 (A3: 1 한곳에 오래 머묾 / 2 새 곳으로 옮겨 다님) ─────

const K07: Pair = [
  set(
    [
      "한동네에서 오래 놀아서 어딜 가도 인사할 사람이 있는 사람이에요.",
      "같은 연습실에 몇 년째 나가면서 새로 온 사람을 챙겨요. 장소가 바뀐다는 소식을 들으면 며칠은 서운해해요.",
      "공연을 보러 가면 늘 앉던 줄을 골라요.",
      "동창 모임은 해마다 같은 집으로 잡아요.",
      "산책길에 만나는 강아지 이름을 거의 다 알아요.",
      "외국에 나간 친구가 돌아오면 제일 먼저 나를 찾아와요.",
      "짐을 싸는 날보다 집에 돌아오는 날이 더 신나요.",
    ],
    [
      "번 돈을 늘 다니던 동네 안에서 쓰는 사람이에요.",
      "많이 번 달에는 오래 다닌 공방이나 연습실에 몇 달 치를 미리 내요. 적게 번 달에도 그 회비만은 남겨 둬요.",
      "다음에 내도 된다고 말해 주는 단골 가게가 있어요.",
      "오래된 악기나 카메라를 고쳐 쓰는 데 돈을 들여요.",
      "같은 사람들이 해마다 일감을 다시 맡겨요.",
      "동네 축제나 후배 공연에 후원금을 내요.",
      "이사할 돈이 생겨도 같은 동네 안에서 집을 알아봐요.",
    ],
  ),
  set(
    [
      "배우고 싶은 게 있으면 사는 도시까지 바꾸는 사람이에요.",
      "하나를 깊게 파는데 선생님도 연습하는 곳도 여러 번 바뀌었어요. 낯선 곳에서 첫인사를 나눌 때 목소리가 제일 밝아요.",
      "공연을 보러 다른 도시까지 당일로 다녀와요.",
      "어느 도시에 가도 하룻밤 재워 줄 친구가 있어요.",
      "여행 가방을 다 풀지 않고 방 한쪽에 세워 둬요.",
      "살아 본 동네 얘기를 시작하면 한 시간이 모자라요.",
      "새 작업실을 구하면 첫 주에 이웃을 다 불러 모아요.",
    ],
    [
      "떠난 곳에서 벌고 다시 떠나는 데 쓰는 사람이에요.",
      "많이 번 달에는 배우러 갈 곳의 표와 숙소부터 잡아요. 적게 번 달에는 가까운 도시에서 할 수 있는 일을 구해요.",
      "다른 나라 동전이 서랍에 종류별로 남아 있어요.",
      "보증금을 넣고 빼는 일이 잦아서 통장 잔액이 크게 오르내려요.",
      "가구는 빌려 쓰고 악기나 장비만 제값을 주고 사요.",
      "옮겨 간 곳마다 짧게 할 일자리를 금방 찾아요.",
      "한 해 쓴 돈을 더해 보면 차비가 제일 커요.",
    ],
  ),
];

const E07: Pair = [
  set(
    [
      "You've been around one neighborhood so long that there's always someone to greet.",
      "You've gone to the same studio for years, and you look after the newcomers. When you hear it's moving, you're sad about it for days.",
      "At a show, you book the row you always sit in.",
      "You hold the class reunion at the same restaurant every year.",
      "You know the names of nearly all the dogs on your walking route.",
      "When a friend comes back from abroad, you're the first one they visit.",
      "The day you come home excites you more than the day you pack.",
    ],
    [
      "You spend what you earn in the same few streets you've always gone to.",
      "In a good month, you pay months ahead at the workshop or studio you've used for years. In a poor month, you still set that fee aside.",
      "There's a shop that knows you well enough to say you can pay next time.",
      "You put money into repairing an old instrument or camera.",
      "The same people come back to you with work every year.",
      "You chip in for the neighborhood festival or a younger friend's show.",
      "Even with money to move, you look at homes in the same neighborhood.",
    ],
  ),
  set(
    [
      "If there's something you want to learn, you'll even change cities for it.",
      "You go deep into one thing, but your teachers and practice rooms have changed many times. Your voice is brightest when you're saying hello somewhere new.",
      "You go to another city and back in a day to see a show.",
      "Whatever city you visit, there's a friend who'll put you up for the night.",
      "You leave your suitcase half unpacked in a corner of the room.",
      "Once you start on the places you've lived, an hour isn't enough.",
      "When you get a new workspace, you have all the neighbors over in the first week.",
    ],
    [
      "You earn in the place you've gone to and spend it on leaving again.",
      "In a good month, you book the fare and the room for wherever you'll learn next. In a poor month, you find work you can do in a nearby city.",
      "You have a drawer with coins from several countries.",
      "You put down deposits and get them back so often that your balance jumps up and down.",
      "You rent your furniture and pay full price only for instruments or gear.",
      "Wherever you move, you find short-term work quickly.",
      "Add up your year and fares are the biggest cost.",
    ],
  ),
];

// ───── 8. 발산-순환-만전-심화-조기 (A2: 1 지켜보다 들어감 / 2 먼저 움직임) ─────

const K08: Pair = [
  set(
    [
      "신나서 따라나서면서도 맨 앞에는 잘 안 서는 사람이에요.",
      "횡단보도 신호가 바뀌어도 양쪽을 다 본 다음에 발을 떼요. 일행이 먼저 간 길을 보고 어디로 갈지 정해요.",
      "놀이공원에서 무서운 기구는 남들이 내려오는 얼굴을 보고 타요.",
      "엘리베이터에서 내릴 때 앞사람을 먼저 보내요.",
      "조별 과제에서 분위기는 띄우면서 역할은 남는 걸 맡아요.",
      "새로 온 동료가 어떤 사람인지 며칠 보고 나서 농담을 걸어요.",
      "찬물에 들어갈 때 발끝부터 천천히 적셔요.",
    ],
    [
      "돈이 들어와도 한동안 그대로 두고 쓸 곳을 살피는 사람이에요.",
      "쓸 때가 되면 미뤄 둔 걸 몰아서 사요. 그래서 조용한 달과 요란한 달이 뚜렷하게 나뉘어요.",
      "여행 표를 늦게 끊어서 비싸게 산 적이 있어요.",
      "값을 먼저 부르지 않고 상대가 부르길 기다려요.",
      "새 가게가 생기면 사람들 반응을 듣고 나서 가요.",
      "보너스를 어디에 쓸지 정하는 데 한 계절이 걸려요.",
      "경매나 추첨은 구경만 하고 끝날 때가 많아요.",
    ],
  ),
  set(
    [
      "앞장서서 길을 내고 뒤를 돌아보며 손짓하는 사람이에요.",
      "다 같이 망설일 때 첫 번째로 문을 열어요. 안이 괜찮으면 큰 소리로 들어오라고 불러요.",
      "놀이공원에 가면 제일 무서운 기구부터 타요.",
      "엘리베이터 단추 앞에 서서 층을 대신 눌러 줘요.",
      "조별 과제에서 자료 폴더를 먼저 만들어 놔요.",
      "새로 온 동료한테 첫날 점심을 같이 먹자고 해요.",
      "찬물에 들어갈 때 한 번에 뛰어들어요.",
    ],
    [
      "돈이 들어온 날에 벌써 쓸 데가 정해져 있는 사람이에요.",
      "들어올 돈을 믿고 미리 사 둔 게 있어요. 예상이 맞으면 넉넉하고 빗나가면 다음 달까지 졸라매요.",
      "여행 표는 반년 전에 끊어 놔서 싸게 가요.",
      "값을 물어보면 내가 먼저 금액을 불러요.",
      "새 가게가 문을 연 날에 가서 줄을 서요.",
      "보너스 소식을 들은 날에 살 물건을 골라 놔요.",
      "중고 거래 글이 올라오면 첫 번째로 연락해요.",
    ],
  ),
];

const E08: Pair = [
  set(
    [
      "You're excited to come along, but you seldom stand at the very front.",
      "Even when the light turns green, you check both ways before stepping out. You see which way the others went and then decide where to go.",
      "At a theme park, you study the faces of people getting off a scary ride before you get on.",
      "Leaving an elevator, you let the others off first.",
      "In a group project, you keep the mood up and take whichever part is left.",
      "You watch a new coworker for a few days before you start joking with them.",
      "You get into cold water slowly, toes first.",
    ],
    [
      "When money comes in, you let it sit while you look around for a use.",
      "When it's time to spend, you buy everything you'd put off in one go. So your quiet months and loud months are easy to tell apart.",
      "You've booked travel so late that you paid more for it.",
      "You don't name a price first; you wait for the other side to.",
      "When a new shop opens, you hear what people say before you go.",
      "It takes you a whole season to decide what to do with a bonus.",
      "At auctions and raffles, you usually end up only watching.",
    ],
  ),
  set(
    [
      "You break the trail, then turn around and wave everyone on.",
      "While everyone hesitates, you open the door first. If it looks fine inside, you call out loudly for the rest to come in.",
      "At a theme park, you start with the scariest ride.",
      "You stand by the elevator buttons and press floors for people.",
      "In a group project, you've set up the shared folder before anyone asks.",
      "You invite a new coworker to lunch on their first day.",
      "You get into cold water with a single jump.",
    ],
    [
      "The day money arrives, you already know where it's going.",
      "You've bought things early, counting on what was coming. If you guessed right you're comfortable, and if not you tighten your belt into the next month.",
      "You book travel half a year ahead and go cheaply.",
      "When someone asks about price, you say the number first.",
      "You go stand in line the day a new shop opens.",
      "You've picked what to buy the day you hear about a bonus.",
      "When a second-hand listing goes up, you're the first to message.",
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

// ───── 10. 발산-축적-속전-확장-조기 (B4: 1 일찍부터 돈이 붙음 / 2 나중에 크게 붙음) ─────

const K10: Pair = [
  set(
    [
      "또래 모임에서 제일 먼저 어른 노릇을 하는 사람이에요.",
      "어릴 때부터 어른들 사이에 끼어 스스럼없이 얘기했어요. 친구들이 처음 해 보는 일도 먼저 겪어 봐서 자주 불려 다녀요.",
      "친구가 첫 집을 구하는 날에 따라가 준 적이 있어요.",
      "동갑내기보다 서너 살 위 사람들과 더 잘 놀아요.",
      "어릴 때 심부름을 도맡아서 시장 사람들이 얼굴을 알아요.",
      "모임에서 돈을 걷는 총무는 늘 내 차지예요.",
      "후배가 고민을 들고 오면 먼저 겪은 얘기를 술술 들려줘요.",
    ],
    [
      "첫 월급을 받은 달부터 통장이 불어나는 사람이에요.",
      "남들이 일자리를 찾기 시작할 때 이미 저금을 하고 있어요. 일찍 모아 둔 돈이 두고두고 살림의 밑천이 돼요.",
      "세뱃돈을 모은 통장이 아직 남아 있어요.",
      "첫 보증금을 부모님 도움 없이 내려고 해요.",
      "일찍 번 만큼 친구들에게 밥을 사는 날도 많아요.",
      "모은 돈을 여러 통장에 나눠 둬서 한 번에 안 써요.",
      "그 나이에 벌써 그만큼 모았냐는 말을 들어요.",
    ],
  ),
  set(
    [
      "이것저것 해 보며 얼굴을 넓히다가 천천히 자리를 잡는 사람이에요.",
      "당장 돈이 안 되는 자리에도 웃으면서 나가요. 그렇게 사귄 사람들이 몇 년 뒤에 일을 같이 하자고 연락해 와요.",
      "또래가 앞서가도 축하 자리에 제일 먼저 나가요.",
      "나이 어린 동료한테도 가르쳐 달라고 먼저 말해요.",
      "처음 했던 일과 요즘 하는 일이 많이 달라요.",
      "동창회에 가면 제일 많이 변했다는 말을 들어요.",
      "뒤늦게 배운 운동에서 어린 사람들과도 금방 친해져요.",
    ],
    [
      "해가 갈수록 돈 모이는 속도가 빨라지는 사람이에요.",
      "처음 몇 해는 저금해도 티가 잘 안 나요. 벌이가 느는 만큼 저금액을 올려서 뒤로 갈수록 잔액이 훌쩍 커져요.",
      "처음 만든 통장의 잔액을 다시 보면 웃음이 나요.",
      "친구가 먼저 집을 샀다고 해도 내 저금 날짜를 지켜요.",
      "월급이 오른 달에 자동이체 금액부터 고쳐요.",
      "배우느라 쓴 돈을 몇 년 지나서 벌이로 되찾아요.",
      "한 번에 큰돈을 만들자는 얘기에는 손을 저어요.",
    ],
  ),
];

const E10: Pair = [
  set(
    [
      "Among people your age, you're the first to act like the grown-up.",
      "Since you were little, you've sat among adults and chatted freely. You've already been through what your friends are trying for the first time, so they often call you along.",
      "You've gone with a friend on the day they found their first place.",
      "You have more fun with people three or four years older than with your own age.",
      "You ran so many errands as a kid that the market stallholders know your face.",
      "Collecting the group's money always ends up being your job.",
      "When someone younger brings you a worry, you easily tell them how it went for you.",
    ],
    [
      "Your savings start growing the month you get your first paycheck.",
      "By the time others start looking for work, you're already saving. What you put away early stays the base of your household for years.",
      "You still have the account where you kept your childhood gift money.",
      "You mean to cover your first deposit without help from your parents.",
      "You earned early, so you've also bought your friends a lot of meals.",
      "You keep your savings in several accounts so you don't spend them at once.",
      "People ask how you've saved that much already at your age.",
    ],
  ),
  set(
    [
      "You try this and that, get to know everyone, and slowly find your place.",
      "You show up smiling even where there's no money in it yet. Years later, the people you met there call to ask you to work with them.",
      "Even when someone your age gets ahead, you're first to arrive at the celebration.",
      "You ask even younger coworkers to teach you.",
      "What you do these days is very different from what you did first.",
      "At a class reunion, people say you've changed the most.",
      "In a sport you took up late, you quickly make friends with younger people.",
    ],
    [
      "Your savings grow faster with every year that passes.",
      "For the first few years, you save and it hardly shows. You raise the amount as your income grows, so the balance leaps later on.",
      "You smile when you look back at the balance of your first account.",
      "Even when a friend buys a home first, you keep to your own savings date.",
      "In a month with a raise, you change your automatic transfer first.",
      "What you spent on learning, you earn back a few years on.",
      "When someone talks about making big money at once, you wave it off.",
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

// ───── 16. 발산-축적-만전-심화-조기 (C1: 1 천천히 마음을 엶 / 2 마음이 가면 바로 다가감) ─────

const K16: Pair = [
  set(
    [
      "누구와도 잘 웃지만 마음을 주는 데는 몇 달이 걸리는 사람이에요.",
      "모임에서는 제일 떠들썩한데 좋아하는 사람 앞에서는 장난만 쳐요. 같은 사람을 여러 번 만나 보고 나서야 속얘기를 꺼내요.",
      "소개받은 사람한테 바로 연락하지 않고 며칠을 보내요.",
      "친구로 오래 지낸 사람한테 뒤늦게 설렌 적이 있어요.",
      "관심 있냐는 질문을 받으면 웃으면서 말을 돌려요.",
      "처음 사귄 친구가 집에 오라고 하면 한 번은 미뤄요.",
      "사귀자는 말보다 같이 장 보러 가자는 말을 먼저 해요.",
    ],
    [
      "마음이 확실해질 때까지 지갑도 천천히 여는 사람이에요.",
      "만난 지 얼마 안 된 사람과는 커피 한 잔 값이면 충분하다고 여겨요. 오래 볼 사람이라는 생각이 들면 모아 둔 돈에서 선물값을 꺼내요.",
      "처음 본 물건은 사진만 찍어 두고 나와요.",
      "새로 든 모임에는 첫 달 회비만 내고 지켜봐요.",
      "애인과 같이 쓰는 통장 얘기는 일 년쯤 지나야 꺼내요.",
      "마음에 드는 가방도 세 번은 보러 가고 나서 사요.",
      "첫눈에 반해서 산 물건이 집에 거의 없어요.",
    ],
  ),
  set(
    [
      "마음에 드는 사람이 생기면 그날 친구들이 다 아는 사람이에요.",
      "좋아하는 티가 말투와 걸음에서 바로 나요. 헤어지고 집에 가는 길에 벌써 다음에 갈 곳을 보내요.",
      "새 친구를 사귀면 일주일 내내 그 사람 얘기만 해요.",
      "드라마 첫 회가 재밌으면 그날 밤에 끝까지 봐요.",
      "좋아하는 가수가 생기면 사흘 만에 노래를 다 외워요.",
      "먼저 고백한 횟수가 고백받은 횟수보다 많아요.",
      "금방 달아올랐다가 금방 식어서 머쓱했던 적도 있어요.",
    ],
    [
      "평소에는 아끼다가 반한 것 앞에서 지갑이 열리는 사람이에요.",
      "좋아하는 사람이 생긴 달에는 저금이 눈에 띄게 줄어요. 설레는 마음이 가라앉으면 줄어든 만큼 다시 채워 넣어요.",
      "만난 지 한 달 된 날에도 선물을 챙겨요.",
      "첫눈에 든 물건은 가게를 나갔다가도 십 분 뒤에 돌아와서 사요.",
      "데이트에 쓸 돈을 따로 떼어 둬야 저금을 안 건드려요.",
      "새 취미에 빠지면 첫 주에 장비를 다 맞춰요.",
      "흥미가 식은 취미의 장비는 팔아서 다시 통장에 넣어요.",
    ],
  ),
];

const E16: Pair = [
  set(
    [
      "You laugh with anyone, but it takes you months to give your heart.",
      "You're the loudest one at a party, yet around someone you like you only joke. You open up about yourself after you've met the same person many times.",
      "When you're introduced to someone, you let a few days pass before writing.",
      "You've fallen, long after the fact, for someone who'd been a friend for years.",
      "Asked if you're interested in someone, you smile and change the subject.",
      "When a new friend invites you home, you put it off once.",
      "You suggest going grocery shopping together before you suggest dating.",
    ],
    [
      "You open your wallet slowly too, until you're sure how you feel.",
      "With someone you've just met, you think the price of a coffee is enough. Once you feel they're here to stay, you take gift money out of your savings.",
      "When you see something for the first time, you take a photo and leave.",
      "In a new club, you pay for the first month and see how it goes.",
      "You bring up a shared account with your partner only after a year or so.",
      "Even a bag you love, you go and see three times before buying.",
      "There's hardly anything at home that you bought on first sight.",
    ],
  ),
  set(
    [
      "When you like someone, all your friends know by the end of the day.",
      "It shows right away in how you talk and walk. On the way home from a date, you're already sending ideas for the next place to go.",
      "When you make a new friend, you talk about nobody else all week.",
      "If the first episode is good, you finish the whole series that night.",
      "When you find a singer you love, you know every song in three days.",
      "You've confessed your feelings more often than you've been confessed to.",
      "You've warmed up fast and cooled off fast, and felt awkward about it.",
    ],
    [
      "You're careful most days, but your wallet opens for what you fall for.",
      "In a month when you like someone, your savings shrink noticeably. Once the flutter settles, you put back what went missing.",
      "You get a present even for the one-month mark.",
      "If you love something at first sight, you leave the shop and come back ten minutes later to buy it.",
      "You have to set date money aside so you don't touch your savings.",
      "When a new hobby grabs you, you have all the gear by the end of the first week.",
      "When you lose interest in a hobby, you sell the gear and put the money back in the bank.",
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
