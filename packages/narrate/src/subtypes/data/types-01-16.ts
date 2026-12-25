/**
 * 유형 키 앞 열여섯 개(`TYPE_KEYS` 의 0~15번)의 세부형 문장 자료.
 * 로캘마다 유형 키 하나에 세부형 1·2 문장 묶음을 차례로 둔다.
 *
 * 묶음마다 성격·재물 목록은 길이 7 이다. slot 0 이 제목줄, 1 이 설명(두 문장), 2~6 이 짚을 점이다.
 * 세부형 1 은 가르는 소축 값이 낮은 쪽, 2 는 높은 쪽 이야기다.
 * 열여섯 유형이 모두 세부형 둘로 나뉜다. 가르는 소축은 `packages/axes/src/subtypes.generated.ts` 가 정한다.
 */

import type { TypeKey } from "@crossfate/axes";

import type { BaseNarrateLocale } from "../../rich/locales";
import type { SubtypeSentenceSet } from "../subtype-sentences";

type Pair = readonly [SubtypeSentenceSet, SubtypeSentenceSet];

function set(personality: string[], wealth: string[]): SubtypeSentenceSet {
  return { personality, wealth };
}

// ───── 1. 발산-순환-속전-확장-만기 (B2: 1 모으는 힘 / 2 순환시키는 힘) ─────

const K01: Pair = [
  set(
    [
      "왁자지껄하게 놀고 와서 그날의 표 한 장까지 챙겨 두는 사람이에요.",
      "같이 놀던 사람이 버리려는 것도 아깝다고 가방에 넣어 와요. 집에는 여행지에서 받은 지도와 냅킨이 상자째 있어요.",
      "한번 친해진 사람의 연락처는 몇 년이 지나도 안 지워요.",
      "재미있는 얘기를 들으면 적어 뒀다가 다음 모임에서 꺼내요.",
      "뷔페에 가면 뭐부터 먹을지 순서를 정해서 끝까지 먹어요.",
      "안 입는 옷을 내놓으려다가 다시 옷장에 걸어요.",
      "친구들이 옛날 사진을 찾을 때 다 나한테 물어봐요.",
    ],
    [
      "들어온 돈을 신나게 쓰면서도 한 귀퉁이는 꼭 남기는 사람이에요.",
      "크게 번 달에는 한턱내고 남은 돈을 따로 옮겨 놔요. 다음 달 벌이가 시원찮으면 그 돈을 조금씩 꺼내 써요.",
      "잔돈이 생기면 저금통에 넣는 버릇이 있어요.",
      "할인 쿠폰은 쓸 데가 없어도 일단 모아 둬요.",
      "부업으로 번 돈은 본업 통장과 섞지 않아요.",
      "휴지나 세제는 쌀 때 몇 달 치를 들여놔요.",
      "여행에서 쓰고 남은 외국 돈을 서랍에 모아 놨어요.",
    ],
  ),
  set(
    [
      "좋은 게 생기면 제일 먼저 주변에 돌리는 사람이에요.",
      "맛있는 걸 먹으면 그 자리에서 친구한테 가게 이름을 보내요. 책도 다 읽으면 책장에 꽂지 않고 누구한테 줘요.",
      "아는 사람끼리 서로 소개해 주다가 모임이 하나 생겼어요.",
      "선물 받은 과자는 그날 사무실에서 다 나눠 먹어요.",
      "이사할 때마다 짐이 절반으로 줄어요.",
      "재미있는 얘기를 들으면 그날 안에 세 사람한테는 전해요.",
      "빌려준 물건이 지금 누구 집에 있는지 몰라요.",
    ],
    [
      "번 돈을 묵혀 두지 않고 다음 일에 바로 쓰는 사람이에요.",
      "일 하나를 끝내고 받은 돈으로 새 장비를 사거나 배우러 다녀요. 통장이 비는 달도 있지만 그 돈으로 벌인 일이 여러 개예요.",
      "안 쓰는 물건은 바로 팔아서 다른 걸 사요.",
      "친구가 가게를 열면 첫날에 가서 매상을 올려 줘요.",
      "선물 받은 상품권은 일주일을 못 넘겨요.",
      "여럿이 먹은 밥값을 먼저 내고 나중에 받아요.",
      "월급날과 카드값 나가는 날이 거의 붙어 있어요.",
    ],
  ),
];

const E01: Pair = [
  set(
    [
      "You come home from a loud night out with even the ticket stub in your pocket.",
      "If a friend is about to toss something, you say it's a waste and put it in your bag. At home you have a whole box of maps and napkins from places you've been.",
      "Once you've made a friend, you never delete their number, even years later.",
      "When you hear a funny story, you write it down and bring it out at the next get-together.",
      "At a buffet, you plan what to eat first and see it through to the end.",
      "You take out clothes to give away and hang them right back up.",
      "When friends want an old photo, you're the one they all ask.",
    ],
    [
      "You enjoy spending what comes in, but you always leave a corner of it untouched.",
      "After a big month, you treat everyone and move what's left somewhere separate. If the next month is slow, you draw on it little by little.",
      "Loose change goes straight into your coin jar.",
      "You hang on to discount coupons even when you have no use for them yet.",
      "You keep side-job money apart from your main account.",
      "When tissue and detergent are cheap, you stock up for months.",
      "You have a drawer of foreign cash left over from trips.",
    ],
  ),
  set(
    [
      "When you get hold of something good, you pass it around first.",
      "One great bite and you're sending a friend the name of the place. When you finish a book, you hand it to someone instead of shelving it.",
      "You kept introducing people you know to one another until it became a club.",
      "Snacks you're given get shared around the office the same day.",
      "Every time you move house, you own half as much.",
      "A funny story reaches at least three people before your day is over.",
      "You have no idea whose house the things you lent out are in now.",
    ],
    [
      "You don't let money sit; it goes right into the next thing.",
      "You take the pay from one job and buy new gear or sign up for a class. Some months leave your account empty, but that money has started several projects.",
      "You sell what you don't use right away and buy something else.",
      "When a friend opens a shop, you're there on day one to buy something.",
      "A gift card never lasts a week with you.",
      "You cover the whole table's dinner and collect from people later.",
      "Your payday and your card bill are practically back to back.",
    ],
  ),
];

// ───── 2. 발산-순환-속전-확장-조기 (A4: 1 정리한 뒤 꺼냄 / 2 바로 말함) ─────

const K02: Pair = [
  set(
    [
      "잘 떠들다가도 중요한 말은 한 박자 쉬었다가 꺼내는 사람이에요.",
      "농담은 술술 나오는데 진짜 속마음은 며칠 생각하고 말해요. 서운한 일이 있으면 할 말을 휴대전화에 적어 보고 만나요.",
      "단체 대화방에 긴 글을 쓰다가 지우고 짧게 보내요.",
      "발표 전날에는 거울 앞에서 첫 문장을 여러 번 해 봐요.",
      "친구가 고민을 털어놓으면 다음 날 생각해 봤다며 연락해요.",
      "말다툼이 커질 것 같으면 내일 얘기하자고 해요.",
      "가게에서 불편한 일이 있으면 집에 와서 글로 남겨요.",
    ],
    [
      "돈 얘기는 종이에 한번 적어 보고 나서 입에 올리는 사람이에요.",
      "일감이 여러 군데서 들어오면 받을 돈과 날짜를 줄 세워 봐요. 금액을 물어보면 하루만 달라고 하고 다음 날 답을 줘요.",
      "빌려준 돈을 돌려 달라는 말을 몇 번이나 고쳐 써요.",
      "연봉 얘기를 하러 갈 때 할 말을 메모해서 들고 가요.",
      "비싼 걸 산 날에는 왜 샀는지 설명할 말부터 떠올려요.",
      "같이 여행 간 친구들과 쓴 돈을 표로 만들어서 보내요.",
      "값을 깎을 때 다른 가게 가격을 미리 적어 가요.",
    ],
  ),
  set(
    [
      "떠오른 말이 생각보다 먼저 나와 있는 사람이에요.",
      "좋으면 좋다고 싫으면 싫다고 그 자리에서 말해요. 말하고 나서 아차 싶을 때는 사과도 그 자리에서 해요.",
      "영화를 보고 나오면서 벌써 감상을 다 말해 버려요.",
      "발표 원고는 안 쓰고 올라가서 떠오르는 대로 해요.",
      "친구 머리 모양이 바뀌면 만나자마자 알아봐요.",
      "깜짝 파티를 준비하다가 본인한테 먼저 들켜요.",
      "회의가 조용해지면 못 참고 제일 먼저 입을 열어요.",
    ],
    [
      "받고 싶은 값을 그 자리에서 부르고 바로 일을 시작하는 사람이에요.",
      "이만큼은 받아야 한다는 말이 어렵지 않아요. 말이 빨라서 좋은 자리를 잡을 때도 있고 너무 싸게 부를 때도 있어요.",
      "이번 달에 얼마를 벌었는지 친구한테 그냥 말해요.",
      "계산이 틀리면 가게를 나오기 전에 얘기해요.",
      "밥을 사겠다는 말이 먼저 나와서 지갑이 자주 얇아져요.",
      "빌려준 돈은 생각난 김에 바로 달라고 해요.",
      "물건을 팔 때 좋은 점도 흠도 묻기 전에 다 말해요.",
    ],
  ),
];

const E02: Pair = [
  set(
    [
      "You chat away easily, but you pause a beat before anything that matters.",
      "Jokes roll right out, while what you really feel takes you a few days to say. If something hurt you, you draft it on your phone before you meet.",
      "You type a long message to the group, delete it, and send a short one.",
      "The night before a talk, you rehearse the first line in front of the mirror.",
      "When a friend tells you a problem, you get back to them the next day with what you've been thinking.",
      "If an argument is about to grow, you suggest talking tomorrow.",
      "When something goes wrong at a store, you write to them from home.",
    ],
    [
      "You put money matters on paper before you say them out loud.",
      "When jobs come in from several places, you line up the amounts and the dates. If someone asks your rate, you ask for a day and answer the next morning.",
      "You rewrite the message asking for your money back several times.",
      "You go into a pay talk with notes on what to say.",
      "The day you buy something pricey, you're already thinking how to explain it.",
      "After a trip with friends, you send everyone a table of who paid what.",
      "Before you haggle, you jot down what other stores charge.",
    ],
  ),
  set(
    [
      "Your words are out before the thought has finished.",
      "If you like it you say so, and if you don't you say that too, right there. When you realize you went too far, the apology comes just as fast.",
      "You've given your whole review of a movie before you're out of the theater.",
      "You skip the script and go up to speak with whatever comes to mind.",
      "You notice a friend's new haircut the second you meet.",
      "When you plan a surprise party, the guest of honor finds out from you.",
      "When a meeting goes silent, you can't stand it and speak up first.",
    ],
    [
      "You name the price you want on the spot and get straight to work.",
      "Saying what you need to be paid isn't hard for you. Talking fast sometimes gets you a good deal and sometimes has you asking too little.",
      "You just tell friends how much you made this month.",
      "If the bill is wrong, you say so before you leave the shop.",
      "Your offer to buy dinner comes out first, so your wallet is often thin.",
      "You ask for a loan back the moment you remember it.",
      "When you sell something, you list its good points and its flaws before anyone asks.",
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
      "할 말은 다 하고 나서 혼자 연습하러 가는 사람이에요.",
      "회의에서 의견을 분명하게 말하고 일은 혼자 방에서 끝내요. 옆에 누가 있으면 집중이 안 돼서 이른 아침에 나와요.",
      "운동은 여럿이 하는 종목보다 혼자 뛰는 게 맞아요.",
      "공부 모임에 들어도 진짜 공부는 집에 와서 해요.",
      "칭찬을 들은 날에도 축하 자리는 짧게 끝내요.",
      "말하는 중간에 끊기면 나중에 글로 다시 보내요.",
      "쉬는 날 하루는 휴대전화를 무음으로 돌려놔요.",
    ],
    [
      "혼자 갈고닦은 재주 하나로 크게 버는 달이 있는 사람이에요.",
      "일이 몰리면 문을 닫고 밤새 해서 한꺼번에 돈을 받아요. 받고 나면 며칠 쉬면서 혼자 갖고 싶던 걸 사요.",
      "일에 쓰는 도구에는 값을 안 따지고 돈을 써요.",
      "번 돈으로 혼자 쓸 작업 자리를 꾸몄어요.",
      "벌이가 뜸한 달에는 사람을 덜 만나면서 버텨요.",
      "일감은 전화보다 메일로 받는 게 편해요.",
      "충동구매는 거의 밤에 혼자 화면을 보다가 해요.",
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
      "아는 사람이 물어다 준 일로 돈을 버는 사람이에요.",
      "밥 먹다가 나온 얘기가 다음 달 일감이 돼요. 번 돈도 같이 일한 사람들과 먹고 마시는 데 먼저 나가요.",
      "일이 끝난 날에는 다 같이 고기를 먹으러 가요.",
      "솜씨를 알아봐 준 손님이 다른 손님을 데려와요.",
      "벌이가 뜸한 달일수록 사람을 더 만나러 다녀요.",
      "친구가 좋다고 한 장비를 따라 산 적이 많아요.",
      "같이 배우자는 말에 수강료를 바로 내요.",
    ],
  ),
];

const E04: Pair = [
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
      "Some months, one skill you polished alone brings in a lot at once.",
      "When work piles up, you shut the door, work through the night, and get paid in one go. Then you rest a few days and buy something you'd been wanting for yourself.",
      "You don't count the cost when it comes to tools for your work.",
      "You used what you earned to set up a work corner just for you.",
      "In a slow month, you get by on seeing fewer people.",
      "You'd rather get job requests by email than by phone.",
      "Your impulse buys mostly happen at night, alone with a screen.",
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
      "You earn from jobs that people you know bring your way.",
      "Something that came up over dinner turns into next month's work. What you earn goes first to eating and drinking with the people you worked with.",
      "The day a job wraps up, you all go out for barbecue.",
      "A customer who noticed your skill brings along another customer.",
      "The slower the month, the more people you go out to meet.",
      "You've often bought gear just because a friend swore by it.",
      "When someone says let's learn it together, you pay the class fee right away.",
    ],
  ),
];

// ───── 5. 발산-순환-만전-확장-만기 (A1: 1 혼자 있어야 충전 / 2 사람을 만나야 충전) ─────

const K05: Pair = [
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
      "여럿이 있을 때 쓴 만큼 혼자 있는 시간에도 돈을 쓰는 사람이에요.",
      "모임이 몰린 달이 지나면 혼자 묵을 숙소를 하루 잡아요. 그래서 바쁜 달과 쉬는 달 모두 나가는 돈이 적지 않아요.",
      "조용한 자리가 있는 카페라면 커피값이 비싸도 가요.",
      "사람 많은 시간을 피하려고 택시를 타요.",
      "목돈이 들어오면 혼자 떠날 여행부터 알아봐요.",
      "한 달에 하루는 혼자 영화를 두 편 이어서 봐요.",
      "번 돈의 큰 몫이 책과 음반으로 나간 해가 있어요.",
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
      "돈이 들어오면 누구와 쓸지부터 떠올리는 사람이에요.",
      "보너스가 들어온 주에 벌써 여럿이 갈 식당을 잡아요. 그렇게 만난 사람이 나중에 일거리를 건네준 적도 있어요.",
      "카드 명세서에 밥집 이름이 줄줄이 찍혀 있어요.",
      "큰 상을 놓고 여럿이 먹을 수 있게 식탁부터 바꿨어요.",
      "경조사가 겹친 달에는 월급이 금방 바닥나요.",
      "친구들과 돈을 모아 별장처럼 쓸 방을 빌린 적이 있어요.",
      "선물을 고르다 보면 처음 정한 값을 꼭 넘겨요.",
    ],
  ),
];

const E05: Pair = [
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
      "You spend on time with people, and then you spend on time alone.",
      "After a month packed with gatherings, you book a room for one night by yourself. So money goes out in busy months and in quiet ones.",
      "If a café has a quiet corner, you go even when the coffee is pricey.",
      "You take a cab just to skip the crowded hours.",
      "When a lump sum comes in, you look up a solo trip first.",
      "One day a month, you watch two movies in a row by yourself.",
      "There was a year when much of what you earned went to books and records.",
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
      "When money comes in, your first thought is who to spend it with.",
      "The week a bonus lands, you've already booked a table for a crowd. Someone you met that way once handed you a job later on.",
      "Your card statement is one restaurant after another.",
      "The first furniture you replaced was the table, so more people could eat at it.",
      "In a month of back-to-back weddings and birthdays, your pay runs out fast.",
      "You and your friends once pooled money to rent a getaway place.",
      "Whenever you choose a gift, you end up over the amount you set.",
    ],
  ),
];

// ───── 6. 발산-순환-만전-확장-조기 (A1: 1 혼자 있어야 충전 / 2 사람을 만나야 충전) ─────

const K06: Pair = [
  set(
    [
      "축제에 가면 실컷 놀고 다음 날은 커튼을 치고 쉬는 사람이에요.",
      "이 모임 저 모임에 얼굴을 비추면서도 연달아 이틀은 안 나가요. 약속과 약속 사이에 빈 저녁이 하나는 있어야 해요.",
      "모임 중간에 바람 쐬러 혼자 나갔다가 들어와요.",
      "새로 배우고 싶은 건 많은데 배우는 건 혼자 영상을 보면서 해요.",
      "기차에서는 창가에 앉아서 이어폰을 껴요.",
      "손님이 온다고 하면 언제 가는지도 슬쩍 물어봐요.",
      "아침에 일어나서 한 시간은 아무하고도 말하고 싶지 않아요.",
    ],
    [
      "여기저기서 번 돈을 집에 틀어박혀 노는 데 쓰는 사람이에요.",
      "일은 여러 사람과 벌이고 쉬는 데 드는 돈은 온전히 나한테 써요. 새로 산 게임기나 소파 때문에 한 달이 빠듯한 적도 있어요.",
      "좋은 이불과 베개에는 돈이 안 아까워요.",
      "배달 음식을 일 인분만 시키느라 배달비가 더 나와요.",
      "혼자 들을 강의를 여러 개 사 놨어요.",
      "수입이 들어온 날에도 축하는 집에서 조용히 해요.",
      "바쁜 철이 끝나면 며칠 치 장을 한 번에 봐 둬요.",
    ],
  ),
  set(
    [
      "약속이 세 개 겹쳐도 다 들렀다 오는 사람이에요.",
      "모임 하나에서 만난 사람을 다른 모임에 데려가요. 빈 저녁이 생기면 누가 시간 되는지 이름을 훑어 내려가요.",
      "모임이 끝나 가면 근처에 아는 집이 있다며 사람들을 붙잡아요.",
      "새로 배우고 싶은 게 생기면 같이 다닐 사람부터 찾아요.",
      "기차 옆자리 사람과 내릴 때까지 얘기한 적이 있어요.",
      "손님이 가려고 하면 과일을 더 깎아 와요.",
      "아침부터 단체 대화방에 인사를 남겨요.",
    ],
    [
      "사람 만나는 자리에서 돈도 벌고 돈도 쓰는 사람이에요.",
      "행사나 모임을 열어서 돈을 벌고 그 돈으로 다음 모임을 열어요. 사람이 많이 온 달은 넉넉하고 적게 온 달은 빠듯해요.",
      "입장권은 늘 두 장씩 사고 같이 갈 사람을 찾아요.",
      "배달 음식은 여러 집 것을 시켜 놓고 사람을 불러요.",
      "회비 내는 모임이 몇 개인지 세어 봐야 알아요.",
      "수입이 들어온 날에는 친구들한테 어디냐고 물어요.",
      "바쁜 철이 끝나면 같이 고생한 사람들과 여행을 가요.",
    ],
  ),
];

const E06: Pair = [
  set(
    [
      "You go all out at a festival and spend the next day resting behind closed curtains.",
      "You show your face at one gathering after another, but never two days running. There has to be an empty evening between plans.",
      "Halfway through a party, you step out alone for air and come back in.",
      "There's a lot you want to learn, and you learn it from videos by yourself.",
      "On a train, you take the window seat and put your earphones in.",
      "When guests are coming, you casually ask when they'll be leaving.",
      "For the first hour of the morning, you don't want to talk to anyone.",
    ],
    [
      "You earn here and there, then spend it on holing up at home.",
      "You work with all kinds of people, but what you spend on rest is all for you. A new game console or sofa has made a month tight before.",
      "You never regret paying for good bedding.",
      "You order delivery for one, so the delivery fee costs you extra.",
      "You've bought a stack of courses to take on your own.",
      "Even on the day you get paid, you celebrate quietly at home.",
      "When the busy season ends, you buy days' worth of groceries in one trip.",
    ],
  ),
  set(
    [
      "With three plans on the same day, you still stop by all of them.",
      "You take people from one circle along to another. When an evening opens up, you scroll through names to see who's free.",
      "When a party winds down, you hold everyone back with a place you know nearby.",
      "When you want to learn something new, you look for someone to go with first.",
      "You once talked with the person next to you on a train until it was time to get off.",
      "When guests get up to go, you bring out more fruit.",
      "You're saying good morning in the group chat first thing.",
    ],
    [
      "You make money where people gather, and you spend it there too.",
      "You earn from putting on an event and use that to put on the next. Months with a big turnout are comfortable, and small ones are tight.",
      "You always buy two tickets and then find someone to go with.",
      "You order from several places at once and call people over.",
      "You'd have to count to know how many clubs you pay dues to.",
      "The day money comes in, you're asking friends where they are.",
      "When the busy season ends, you travel with the people who got through it with you.",
    ],
  ),
];

// ───── 7. 발산-순환-만전-심화-만기 (A1: 1 혼자 있어야 충전 / 2 사람을 만나야 충전) ─────

const K07: Pair = [
  set(
    [
      "무대에 서는 날보다 혼자 연습하는 날이 훨씬 많은 사람이에요.",
      "사람들 앞에서는 여유 있게 웃고 떠들어요. 그 뒤에는 불 꺼진 연습실에서 혼자 보낸 저녁이 있어요.",
      "강연이 끝나면 인사를 나누고 뒷문으로 조용히 나와요.",
      "한 가지를 파고들 때는 답장이 며칠씩 늦어요.",
      "오래 다닌 식당에서는 구석 자리에 앉아요.",
      "여럿이 등산을 가면 혼자 조금 뒤에서 걸어요.",
      "내 얘기를 많이 한 날에는 집에 와서 음악만 들어요.",
    ],
    [
      "버는 돈이 출렁여도 혼자 하는 공부에는 계속 돈을 쓰는 사람이에요.",
      "한 분야의 책과 재료가 방 안에 쌓여 있어요. 오래 익힌 솜씨가 팔린 달에는 들인 돈이 한꺼번에 돌아와요.",
      "작업에 빠진 달에는 밥값이 줄고 재료비가 늘어요.",
      "큰돈이 들어와도 가족한테만 말해요.",
      "비싼 악기나 카메라를 사 놓고 혼자 흐뭇해해요.",
      "손님을 많이 받기보다 오래 걸리는 일을 하나 맡아요.",
      "빈 달을 넘기려고 혼자 할 수 있는 일을 하나 더 익혔어요.",
    ],
  ),
  set(
    [
      "같은 걸 좋아하는 사람을 만나면 밤을 새우는 사람이에요.",
      "한 가지를 오래 했는데 그동안 곁에 늘 같이하는 사람이 있었어요. 모르는 게 생기면 책보다 선배한테 먼저 달려가요.",
      "강연이 끝나면 청중과 섞여서 한참 더 얘기해요.",
      "배운 걸 가르쳐 주다가 내가 더 많이 알게 돼요.",
      "오래 다닌 식당에서는 주방까지 들어가서 인사해요.",
      "여럿이 등산을 가면 맨 뒷사람과 속도를 맞춰 얘기하며 걸어요.",
      "내 얘기를 많이 한 날에는 신이 나서 잠이 안 와요.",
    ],
    [
      "오래 사귄 사람들 덕에 끊겼던 일이 다시 이어지는 사람이에요.",
      "손님이 뚝 끊긴 달에도 예전 동료가 전화를 걸어 와요. 돈이 들어오면 그 사람들한테 밥부터 사요.",
      "스승의 날마다 선물값을 넉넉하게 잡아 둬요.",
      "모임 사람들과 같이 쓸 연습실에 달마다 돈을 내요.",
      "큰돈이 들어오면 도와준 사람을 한 명씩 떠올려요.",
      "제자나 후배 밥값으로 나가는 돈이 꽤 돼요.",
      "빈 달을 넘기려고 아는 사람 가게 일을 거들어요.",
    ],
  ),
];

const E07: Pair = [
  set(
    [
      "For every day you're on stage, there are many more you practice alone.",
      "In front of people, you laugh and talk with ease. Behind that are evenings you spent alone in a dim practice room.",
      "After giving a talk, you say your goodbyes and leave quietly by the back door.",
      "When you're deep into something, your replies run days late.",
      "At the restaurant you've gone to for years, you sit in the corner.",
      "On a group hike, you walk a little behind the others by yourself.",
      "After a day of talking a lot about yourself, you go home and just listen to music.",
    ],
    [
      "Your income swings, but you keep paying for what you study on your own.",
      "Books and materials on one subject are stacked up in your room. In a month when that long practice sells, what you put in comes back all at once.",
      "In a month you're lost in a project, you spend less on food and more on supplies.",
      "Even when a large sum comes in, you only tell your family.",
      "You buy an expensive instrument or camera and enjoy it all by yourself.",
      "You take one job that lasts a long time rather than a lot of customers.",
      "To get through empty months, you learned one more thing you can do alone.",
    ],
  ),
  set(
    [
      "When you meet someone who loves the same thing, you're up all night.",
      "You've stuck with one thing for years, and there was always someone doing it beside you. When you don't know something, you run to a mentor before a book.",
      "After giving a talk, you mingle with the audience and keep going.",
      "You teach what you've learned and end up learning more yourself.",
      "At the restaurant you've gone to for years, you go into the kitchen to say hi.",
      "On a group hike, you match the slowest walker's pace and chat along the way.",
      "After a day of talking a lot about yourself, you're too excited to sleep.",
    ],
    [
      "Work that dried up starts again thanks to people you've known for years.",
      "Even in a month when customers vanish, an old coworker calls. When money comes in, you buy those people a meal first.",
      "You set aside a generous amount for gifts to your old teachers.",
      "You chip in every month for a practice room your group shares.",
      "When a large sum comes in, you think of everyone who helped, one by one.",
      "A fair amount goes to buying meals for students and juniors.",
      "To get through empty months, you help out at a friend's shop.",
    ],
  ),
];

// ───── 8. 발산-순환-만전-심화-조기 (A1: 1 혼자 있어야 충전 / 2 사람을 만나야 충전) ─────

const K08: Pair = [
  set(
    [
      "반에서 제일 웃기던 아이인데 집에서는 말이 없던 사람이에요.",
      "학교나 회사에서는 다들 나를 활달하다고 해요. 가족은 방에서 몇 시간째 안 나오는 나를 더 잘 알아요.",
      "어릴 때부터 혼자 만들고 고치는 걸 좋아했어요.",
      "점심을 빨리 먹고 남은 시간에 혼자 한 바퀴 걸어요.",
      "같이 듣는 수업에서도 맨 끝자리에 앉아야 귀에 들어와요.",
      "집에 도착하기 전 차 안에서 잠깐 혼자 앉아 있어요.",
      "친한 친구와 있어도 말없이 각자 할 일을 하는 게 좋아요.",
    ],
    [
      "일찍 번 돈으로 나만의 방부터 마련한 사람이에요.",
      "용돈을 받던 때부터 혼자 모으고 혼자 한 번에 썼어요. 지금도 많이 버는 달과 적게 버는 달을 아무한테도 말하지 않아요.",
      "취미에 쓰는 돈이 얼마인지 물으면 말을 돌려요.",
      "잘 번 달에는 작업에 쓸 의자나 조명을 바꿔요.",
      "돈이 떨어지면 외출을 줄이고 집에 있는 걸로 놀아요.",
      "혼자 하는 부업으로 몇 달 치 생활비를 번 적이 있어요.",
      "영화관도 식당도 일 인 자리가 있는 곳에 돈을 써요.",
    ],
  ),
  set(
    [
      "쉬는 시간마다 책상 둘레에 사람이 모이던 사람이에요.",
      "어릴 때부터 친구 집에서 자고 오는 날이 많았어요. 지금도 혼자 있는 방보다 북적이는 거실에서 책을 읽어요.",
      "만들고 고치는 일도 누가 옆에서 말을 걸어 줘야 재미있어요.",
      "점심을 먹고 나면 커피를 사러 갈 사람을 모아요.",
      "같이 듣는 수업에서 옆자리 사람과 필기를 바꿔 봐요.",
      "집에 도착할 때까지 친구와 통화하면서 걸어요.",
      "말없이 있는 친구한테도 자꾸 말을 붙여요.",
    ],
    [
      "일찍부터 어른들 틈에서 돈 버는 법을 배운 사람이에요.",
      "학생 때 친구들과 물건을 팔아 본 적이 있어요. 번 돈은 그날 같이 나눠 쓰고 다음 날 또 팔 걸 찾았어요.",
      "취미에 쓰는 돈은 같이하는 사람이 늘수록 커져요.",
      "잘 번 달에는 가족을 다 데리고 외식해요.",
      "돈이 떨어지면 친구 집에서 저녁을 얻어먹어요.",
      "아는 사람 부탁으로 한 일이 두 번째 수입이 됐어요.",
      "싸게 파는 게 있으면 친구들 것까지 같이 사 둬요.",
    ],
  ),
];

const E08: Pair = [
  set(
    [
      "You were the funniest kid in class and barely spoke at home.",
      "At school or at work, everyone calls you lively. Your family knows better the you who hasn't left the bedroom in hours.",
      "Since you were little, you've loved making and fixing things alone.",
      "You finish lunch fast and use the rest of the break for a walk by yourself.",
      "Even in a shared class, you have to sit at the very end to take it in.",
      "You sit alone in the car for a bit before going into the house.",
      "Even with a close friend, you like it when you each do your own thing in silence.",
    ],
    [
      "You started earning early and got yourself a room of your own first.",
      "Even back when you had an allowance, you saved it alone and spent it alone in one go. You still tell no one which months were good and which were thin.",
      "When someone asks what your hobby costs, you change the subject.",
      "After a good month, you upgrade the chair or the lamp you work by.",
      "When money runs out, you stay in and have fun with what's at home.",
      "You once made months of living costs from a side job you did alone.",
      "You give your money to theaters and restaurants with seats for one.",
    ],
  ),
  set(
    [
      "At every break, people used to gather around your desk.",
      "Growing up, you often slept over at friends' houses. You still read in a busy living room rather than alone in your bedroom.",
      "Making and fixing things is only fun when someone is there talking to you.",
      "After lunch, you round up people for a coffee run.",
      "In a shared class, you swap notes with the person next to you.",
      "You walk home on the phone with a friend until you reach the door.",
      "You keep talking even to the friend who likes to sit in silence.",
    ],
    [
      "You learned how to earn early, in the company of grown-ups.",
      "You and your friends sold things together as students. You split the money and spent it that day, then looked for something else to sell the next.",
      "The more people join your hobby, the more it costs you.",
      "After a good month, you take the whole family out to eat.",
      "When money runs out, you have dinner at a friend's place.",
      "A favor for someone you know turned into your second income.",
      "When something is on sale, you pick up your friends' share too.",
    ],
  ),
];

// ───── 9. 발산-축적-속전-확장-만기 (A4: 1 정리한 뒤 꺼냄 / 2 바로 말함) ─────

const K09: Pair = [
  set(
    [
      "여럿 앞에서 말할 때도 순서를 세워서 말하는 사람이에요.",
      "하고 싶은 말이 세 가지면 손가락으로 꼽으면서 얘기해요. 사람들이 떠들고 난 뒤에 나온 얘기를 묶어 주는 일도 맡아요.",
      "축하 인사를 부탁받으면 카드에 써 가서 읽어요.",
      "화가 났을 때는 일단 물을 한 잔 마시고 말해요.",
      "문자를 보내기 전에 소리 내서 한번 읽어 봐요.",
      "질문을 받으면 잠깐 천장을 보다가 대답해요.",
      "중요한 부탁은 상대가 한가한 시간을 골라서 해요.",
    ],
    [
      "얼마를 모을지 문장으로 써 놓고 시작하는 사람이에요.",
      "새해가 되면 올해 모을 돈과 쓸 곳을 한 장에 적어요. 가족과 돈 얘기를 할 때도 그 종이를 펴 놓고 말해요.",
      "큰돈이 드는 일은 장단점을 적어 보고 나서 의논해요.",
      "영수증은 날짜대로 모아 두고 한 달에 한 번 훑어요.",
      "월급을 올려 달라는 말은 한 일을 적어 놓고 꺼내요.",
      "보험이나 약정은 모르는 말에 줄을 쳐 가며 읽어요.",
      "얼마 모았냐는 질문에는 잠깐 뜸을 들이고 돌려 말해요.",
    ],
  ),
  set(
    [
      "좋은 소식을 들으면 엘리베이터 안에서 벌써 전화하는 사람이에요.",
      "표정에 다 드러나서 숨기려고 해도 금방 들켜요. 회의에서 떠오른 생각은 다듬기 전에 던져 놓고 사람들과 고쳐 가요.",
      "축하 인사를 부탁받으면 바로 일어나서 한마디 해요.",
      "화가 나면 그 자리에서 말하고 십 분 뒤에는 웃고 있어요.",
      "긴 문자를 쓰느니 목소리를 녹음해서 보내요.",
      "질문이 끝나기도 전에 대답을 시작해요.",
      "처음 본 옷 가게 점원한테도 어울리냐고 물어봐요.",
    ],
    [
      "아끼자는 말을 먼저 꺼내서 주변까지 아끼게 하는 사람이에요.",
      "이번 달은 돈을 안 쓰겠다고 친구들한테 먼저 말해 놔요. 비싼 가게로 가자고 하면 싼 데로 가자고 바로 얘기해요.",
      "물건값이 이상하면 계산대에서 다시 봐 달라고 해요.",
      "깎아 줄 수 있냐는 말이 자연스럽게 나와요.",
      "저금한 얘기를 신나게 하다가 액수까지 말해 버려요.",
      "같이 사는 사람한테 이건 낭비라고 바로 말해요.",
      "안 쓰는 자동 납부를 찾으면 그날 전화해서 끊어요.",
    ],
  ),
];

const E09: Pair = [
  set(
    [
      "Even in front of a crowd, you say things in order.",
      "If you have three points to make, you count them off on your fingers. After everyone has had their say, you're the one who ties it all together.",
      "When you're asked to give a toast, you write it on a card and read it.",
      "When you're angry, you drink a glass of water before you speak.",
      "You read a text out loud once before you send it.",
      "When someone asks you a question, you look at the ceiling for a second and then answer.",
      "You save an important favor for a time when the other person isn't busy.",
    ],
    [
      "You write down how much you'll save before you start saving.",
      "Each New Year, you put your savings goal and spending plans on one page. When you talk money with your family, you spread that page out on the table.",
      "Before discussing anything expensive, you write out the pros and cons.",
      "You keep receipts by date and go through them once a month.",
      "You ask for a raise with a list of what you've done.",
      "You read insurance papers and contracts underlining the words you don't know.",
      "When someone asks how much you've saved, you pause and give a vague answer.",
    ],
  ),
  set(
    [
      "When you hear good news, you're on the phone before the elevator stops.",
      "Everything shows on your face, so you're caught the moment you try to hide it. You toss out a raw idea in a meeting and fix it together with everyone.",
      "When you're asked to give a toast, you stand right up and say a few words.",
      "When you're angry, you say so on the spot and are laughing ten minutes later.",
      "You'd rather send a voice message than type a long text.",
      "You start answering before the question is over.",
      "You ask a clerk you've never met whether the outfit suits you.",
    ],
    [
      "You're the one who says let's save, and the people around you end up saving too.",
      "You announce to friends early on that you're not spending this month. If they suggest an expensive place, you say right away that you'd like a cheaper one.",
      "If a price looks off, you ask the cashier to check it again.",
      "Asking for a discount comes naturally to you.",
      "You get so excited talking about your savings that the amount slips out.",
      "You tell the person you live with straight out when something is a waste.",
      "When you find an automatic charge you don't use, you call and cancel it that day.",
    ],
  ),
];

// ───── 10. 발산-축적-속전-확장-조기 (A1: 1 혼자 있어야 충전 / 2 사람을 만나야 충전) ─────

const K10: Pair = [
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

const E10: Pair = [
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

// ───── 11. 발산-축적-속전-심화-만기 (A2: 1 지켜보다 들어감 / 2 먼저 움직임) ─────

const K11: Pair = [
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
      "먼저 산 사람 얘기를 듣고 나서야 지갑을 여는 사람이에요.",
      "비싼 물건은 친구 집에 있는 걸 한참 써 보고 정해요. 그렇게 기다리는 동안 살 돈도 거의 모여 있어요.",
      "새 적금이 나와도 만기까지 넣어 본 사람을 찾아 물어봐요.",
      "세일 첫날에는 구경만 하고 마지막 날에 사요.",
      "모임에서 같이 사자고 하면 다음번에 끼겠다고 해요.",
      "이사할 동네는 계절이 바뀔 때마다 가 보고 골라요.",
      "값이 떨어진 걸 보고도 며칠 더 두고 봐요.",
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
      "모으기로 마음먹은 날 은행 문을 여는 시간에 가 있는 사람이에요.",
      "월급이 들어온 아침에 저금할 돈부터 옮겨요. 남들이 어디가 좋은지 고르는 동안 벌써 몇 달 치가 쌓여 있어요.",
      "세일이 시작되면 적어 둔 것만 얼른 사고 나와요.",
      "절약법을 들으면 그날 저녁부터 해 봐요.",
      "집에 있는 안 쓰는 물건을 주말마다 하나씩 팔아요.",
      "고장 난 건 비싸지기 전에 바로 고쳐요.",
      "계약이 끝나기 한참 전에 더 싼 집을 보러 다녀요.",
    ],
  ),
];

const E11: Pair = [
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
      "You open your wallet only after hearing from someone who bought it first.",
      "With anything expensive, you try out a friend's for a good while before deciding. By the time you're done waiting, you've nearly saved up for it.",
      "When a new savings plan comes out, you look for someone who has seen one through.",
      "You only browse on the first day of a sale and buy on the last.",
      "When the group wants to buy something together, you say you'll join next time.",
      "Before moving to a neighborhood, you visit it in every season.",
      "Even when you see a price fall, you wait a few more days.",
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
      "The day you decide to save, you're at the bank when it opens.",
      "On payday morning, you move your savings before anything else. While others compare where to put theirs, you already have months piled up.",
      "When a sale starts, you grab only what's on your list and leave.",
      "When you hear a way to cut costs, you try it that same evening.",
      "You sell one thing you don't use every weekend.",
      "You fix what's broken right away, before it gets expensive.",
      "You go looking at cheaper places long before your lease is up.",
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

// ───── 13. 발산-축적-만전-확장-만기 (A2: 1 지켜보다 들어감 / 2 먼저 움직임) ─────

const K13: Pair = [
  set(
    [
      "모임에서 분위기를 다 읽고 나서 입을 여는 사람이에요.",
      "처음 삼십 분은 누가 누구와 친한지 살펴요. 자리가 파악되면 그때부터 제일 많이 웃고 떠들어요.",
      "노래방에서는 앞사람들 노래를 듣고 나서 곡을 골라요.",
      "수영장에 가면 물 온도를 묻고 준비 운동부터 해요.",
      "새 취미는 하루 체험을 해 보고 등록해요.",
      "친구가 먼저 다녀온 여행지를 따라가는 편이에요.",
      "누가 나서는지 기다리다가 아무도 없으면 그제야 손을 들어요.",
    ],
    [
      "돈을 옮기기 전에 한 계절을 지켜보는 사람이에요.",
      "이자를 더 준다는 데가 있어도 지금 통장을 그대로 둬요. 주변에서 별일 없이 쓰는 걸 보고 나서 조금만 옮겨 봐요.",
      "가전제품은 쓰던 게 멈춘 다음에 알아봐요.",
      "같은 물건을 세 가게에서 보고 마지막에 사요.",
      "집을 살지 말지는 몇 년째 얘기만 하고 있어요.",
      "남들이 줄 서서 사는 물건은 줄이 없어진 뒤에 사요.",
      "여윳돈이 생겨도 반년은 그냥 통장에 둬요.",
    ],
  ),
  set(
    [
      "약속 장소에 제일 먼저 와서 자리를 잡아 놓는 사람이에요.",
      "사람들이 어디로 갈지 고민하면 앞장서서 걸어요. 가다가 길이 틀리면 웃으면서 돌아와요.",
      "노래방에 들어가자마자 첫 곡을 눌러요.",
      "수영장에 가면 제일 먼저 물에 들어가서 들어오라고 불러요.",
      "새 취미는 등록부터 하고 준비물은 다음 날 사요.",
      "아무도 안 가 본 여행지를 골라서 친구들한테 후기를 들려줘요.",
      "반장이나 모임 대표를 뽑을 때 먼저 하겠다고 한 적이 많아요.",
    ],
    [
      "남보다 한발 먼저 모으기 시작한 사람이에요.",
      "첫 월급을 받은 달부터 떼어 놓는 돈이 있었어요. 나중에 필요할 것 같으면 몇 년 앞서서 통장을 하나 만들어요.",
      "겨울옷은 여름에 사고 여름 이불은 겨울에 사요.",
      "가전제품은 고장 날 낌새가 보이면 싸게 팔 때 바꿔요.",
      "명절 기차표도 휴가 숙소도 열리는 날 잡아요.",
      "값이 오를 것 같은 생필품은 미리 채워 놔요.",
      "여윳돈이 생긴 날 바로 정기 예금에 넣어요.",
    ],
  ),
];

const E13: Pair = [
  set(
    [
      "You read the whole room before you open your mouth.",
      "For the first half hour, you watch who's close with whom. Once you've got a feel for it, you laugh and talk more than anyone.",
      "At karaoke, you listen to a few others before choosing your song.",
      "At the pool, you ask how cold it is and warm up first.",
      "You take a one-day trial before signing up for a new hobby.",
      "You tend to travel to places a friend has already been.",
      "You wait to see who steps up, and raise your hand only if no one does.",
    ],
    [
      "You watch for a whole season before you move your money.",
      "Even if another bank pays more interest, you leave your account where it is. Once people around you have used it without trouble, you move just a little.",
      "You look into a new appliance after the old one stops.",
      "You check the same item in three stores and buy it at the last.",
      "You've been talking for years about whether to buy a home.",
      "If people are lining up for something, you buy it once the line is gone.",
      "When you have extra money, you leave it in your account for half a year.",
    ],
  ),
  set(
    [
      "You're the first to arrive and you've already got the table.",
      "While people wonder which way to go, you start walking in front. If it turns out to be the wrong way, you laugh and come back.",
      "You put in the first song the moment you walk into karaoke.",
      "At the pool, you're first in the water, calling the others to join.",
      "You sign up for a new hobby first and buy the gear the next day.",
      "You choose a place none of your friends have been and tell them all about it.",
      "When a group needed a leader, you've often offered before anyone asked.",
    ],
    [
      "You started saving a step ahead of everyone else.",
      "You were setting money aside from the month of your first paycheck. If you think you'll need something later, you open an account for it years early.",
      "You buy winter clothes in summer and summer bedding in winter.",
      "At the first sign an appliance is failing, you replace it while there's a sale.",
      "You book holiday trains and vacation rooms the day they open.",
      "You stock up on basics when you think prices will rise.",
      "The day you have extra money, you put it in a fixed deposit.",
    ],
  ),
];

// ───── 14. 발산-축적-만전-확장-조기 (B2: 1 모으는 힘 / 2 순환시키는 힘) ─────

const K14: Pair = [
  set(
    [
      "사람도 물건도 한번 내 곁에 오면 오래 두는 사람이에요.",
      "초등학교 때 친구와 아직도 생일을 챙겨요. 새로운 사람을 만나도 옛 친구 모임은 빠지지 않아요.",
      "편지와 졸업장을 상자 하나에 모아 놨어요.",
      "들은 얘기를 잘 기억해서 몇 년 뒤에도 꺼내요.",
      "고장 난 물건도 고칠 수 있을 것 같아서 못 버려요.",
      "여행 가면 자석이나 엽서를 하나씩 사 와요.",
      "좋아하는 노래 목록이 몇 년째 길어지기만 해요.",
    ],
    [
      "통장 숫자가 늘어나는 걸 보는 재미로 사는 사람이에요.",
      "정해 둔 돈이 모이면 헐지 않고 새 통장을 또 만들어요. 사람들과 놀다 와도 그날 쓴 돈은 꼭 적고 자요.",
      "적금 만기가 되면 그대로 다시 넣어요.",
      "명절에 받은 돈은 봉투째 서랍에 넣어 둬요.",
      "포인트로 살 수 있는 건 포인트로만 사요.",
      "물건을 사면 상자와 보증서까지 다 보관해요.",
      "빈 병을 모아서 돈으로 바꾼 적이 있어요.",
    ],
  ),
  set(
    [
      "가진 걸 나눠 쓰면서 사람을 늘려 가는 사람이에요.",
      "우리 집 공구는 이웃들이 돌려 가며 써요. 반찬을 많이 만든 날에는 통에 담아 몇 집을 돌아요.",
      "안 입는 옷을 모아서 친구들과 바꿔 입는 날을 열어요.",
      "들은 정보는 바로 필요한 사람한테 넘겨줘요.",
      "고장 난 물건은 고칠 줄 아는 사람한테 줘 버려요.",
      "여행 가면 나눠 줄 간식을 가방 가득 사 와요.",
      "좋아하는 노래는 친구들과 목록을 같이 만들어 들어요.",
    ],
    [
      "모아 둔 돈에도 다음에 갈 자리를 정해 주는 사람이에요.",
      "저금이 어느 만큼 차면 집을 고치거나 배우는 데 옮겨 써요. 그러고 나면 다시 처음부터 채우기 시작해요.",
      "적금 만기가 되면 미뤄 둔 큰일 하나를 해치워요.",
      "명절에 받은 돈은 조카들 용돈으로 다시 나가요.",
      "안 보는 책은 팔고 그 돈으로 다른 책을 사요.",
      "가족 통장을 따로 만들어서 같이 넣고 같이 써요.",
      "잘 쓰고 되팔 수 있는 물건으로 골라서 사요.",
    ],
  ),
];

const E14: Pair = [
  set(
    [
      "Once a person or a thing comes into your life, you keep it for a long time.",
      "You still celebrate birthdays with a friend from grade school. You meet new people, but you never miss a night with the old ones.",
      "You keep your letters and diplomas together in one box.",
      "You remember what people tell you and bring it up years later.",
      "You can't throw out broken things because they might be fixable.",
      "You bring back a magnet or a postcard from every trip.",
      "Your list of favorite songs has only grown over the years.",
    ],
    [
      "Watching the number in your account go up is a real pleasure for you.",
      "When you reach your target, you leave it alone and open another account. Even after a night out, you write down what you spent before you sleep.",
      "When a savings plan matures, you put it all straight back in.",
      "Holiday cash goes into the drawer, envelope and all.",
      "If points can buy it, you only use points.",
      "You keep the box and the warranty for everything you buy.",
      "You've collected empty bottles and turned them in for cash.",
    ],
  ),
  set(
    [
      "You share what you have, and more people come into your life for it.",
      "Your toolbox makes the rounds of the neighborhood. On a day you cook too much, you pack it up and stop by several doors.",
      "You collect clothes nobody wears and host a swap with friends.",
      "When you hear something useful, you pass it right to whoever needs it.",
      "You give broken things to someone who knows how to fix them.",
      "You come back from a trip with a bag full of snacks to hand out.",
      "You and your friends build your playlists together.",
    ],
    [
      "Even the money you've saved has a next place to go.",
      "Once your savings reach a certain point, you move them into fixing the house or learning something. Then you start filling the account from zero again.",
      "When a savings plan matures, you take care of one big thing you'd put off.",
      "Holiday cash goes right back out to your nieces and nephews.",
      "You sell the books you're done with and buy others with that.",
      "You have a family account that everyone pays into and everyone uses.",
      "You choose things you can use well and then resell.",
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

// ───── 16. 발산-축적-만전-심화-조기 (A2: 1 지켜보다 들어감 / 2 먼저 움직임) ─────

const K16: Pair = [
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
      "살까 말까 하다가 안 산 돈이 그대로 모인 사람이에요.",
      "장바구니에 담아 둔 물건이 한 달 뒤에 보면 필요 없어져 있어요. 정말 필요한 것만 남으면 모아 둔 돈으로 제일 좋은 걸 사요.",
      "친구가 써 보고 괜찮다고 한 것만 따라 사요.",
      "처음 가는 가게에서는 제일 작은 걸 하나만 사 봐요.",
      "큰돈을 쓰기 전날에는 꼭 하룻밤 자고 생각해요.",
      "용돈을 올려 달라는 말도 형제가 먼저 하길 기다렸어요.",
      "은행 직원이 권하는 건 집에 가져와서 며칠 읽어 봐요.",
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
      "어릴 때 벌써 내 이름으로 된 통장을 채워 본 사람이에요.",
      "갖고 싶은 게 생기면 그날부터 얼마씩 모을지 세어 봐요. 목표를 채우면 쉬지 않고 바로 다음 걸 정해요.",
      "필요한 물건은 값이 쌀 때 먼저 사 놔요.",
      "단골이 되면 할인해 달라고 먼저 말해요.",
      "친구들보다 일찍 아르바이트를 시작했어요.",
      "용돈이 모자라면 집안일을 하겠다고 나섰어요.",
      "은행에 가면 이자가 더 붙는 게 있는지 먼저 물어봐요.",
    ],
  ),
];

const E16: Pair = [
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
      "Much of what you've saved is money you almost spent.",
      "A month later, half the things in your cart no longer seem necessary. When only the one you really need is left, you use your savings to get the best there is.",
      "You only buy what a friend has tried and liked.",
      "In a shop you've never been to, you buy just one small thing to start.",
      "Before spending a lot, you always sleep on it for a night.",
      "Even for a bigger allowance, you waited for your sibling to ask first.",
      "You take home whatever the bank clerk recommends and read it for days.",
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
      "You were filling up a bank account in your own name as a kid.",
      "When you want something, you work out that day how much to put away each time. Once you reach the goal, you pick the next one without a break.",
      "You buy what you'll need early, while it's cheap.",
      "Once you're a regular, you ask for a discount yourself.",
      "You started a part-time job earlier than your friends.",
      "When your allowance ran short, you offered to do chores.",
      "At the bank, you ask first if anything pays more interest.",
    ],
  ),
];

export const SUBTYPE_SENTENCES_01_16: Readonly<
  Record<BaseNarrateLocale, Readonly<Partial<Record<TypeKey, Pair>>>>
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
