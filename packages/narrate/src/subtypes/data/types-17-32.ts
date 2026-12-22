/**
 * 유형 키 뒤 열여섯 개(`TYPE_KEYS` 의 16~31번) 가운데 나눌 수 있는 대유형의 세부형 문장 자료.
 * 로캘마다 유형 키 하나에 세부형 1·2 문장 묶음을 차례로 둔다.
 *
 * 묶음마다 성격·재물 목록은 길이 7 이다. slot 0 이 제목줄, 1 이 설명(두 문장), 2~6 이 짚을 점이다.
 * 세부형 1 은 가르는 소축 값이 낮은 쪽, 2 는 높은 쪽 이야기다.
 * 나눌 수 없는 대유형(`축적-축적-속전-심화-만기`·`축적-축적-속전-심화-조기`)에는 자료를 두지 않는다.
 * 가르는 소축은 `packages/axes/src/subtypes.generated.ts` 가 정한다.
 */

import type { TypeKey } from "@crossfate/axes";

import type { NarrateLocale } from "../../timing";
import type { SubtypeSentenceSet } from "../subtype-sentences";

type Pair = readonly [SubtypeSentenceSet, SubtypeSentenceSet];

function set(personality: string[], wealth: string[]): SubtypeSentenceSet {
  return { personality, wealth };
}

// ───── 17. 축적-순환-속전-확장-만기 (A1: 1 혼자 있어야 충전 / 2 사람을 만나야 충전) ─────

const K17: Pair = [
  set(
    [
      "회식 자리에서 제일 먼저 집에 갈 방법을 찾는 사람이에요.",
      "자리에는 끝까지 앉아 있는데 마음은 벌써 현관에 가 있어요. 다음 날 아침 한 줄 안부에는 오히려 길게 답해요.",
      "점심은 혼자 먹는 날이 하루는 있어야 오후를 버텨요.",
      "단체 대화방에서는 읽기만 하고 따로 온 메시지에만 답해요.",
      "회의에서 하고 싶던 말을 퇴근길에야 정리해 낼 때가 많아요.",
      "팀 행사가 이어지는 주에는 금요일 저녁 약속을 일부러 비워 둬요.",
      "동료가 이름을 먼저 외워 불러 주면 낯을 풀기까지 시간이 훨씬 줄어요.",
    ],
    [
      "사람 만날 일이 적은데도 통장은 이상하게 빨리 비는 편이에요.",
      "회식비는 아끼는데 택배 상자는 매주 와요. 혼자 있는 시간에 쓰는 돈이 모이면 생각보다 커요.",
      "밤에 휴대폰으로 장바구니를 채우고 아침에 정말 샀는지 확인하는 일이 있어요.",
      "월급날 이틀 뒤에 이미 구독료와 할부가 빠져나가 있어요.",
      "부업은 번역이나 글쓰기처럼 혼자 하는 일이 벌이가 돼요.",
      "수당이 크게 들어온 달에는 취미 장비부터 사고 나서 후회해요.",
      "자동이체 날짜를 월급날 바로 다음 날로 모아 두면 한 달이 편해져요.",
    ],
  ),
  set(
    [
      "사람 많은 자리도 버티고 마지막 한 시간쯤은 즐기는 사람이에요.",
      "회식에서 말수는 적어도 옆자리 한 사람과는 꽤 오래 얘기해요. 집에 와서야 피곤이 한꺼번에 몰려와요.",
      "아는 얼굴이 두세 명만 있어도 회식 분위기에 금방 섞여요.",
      "한 사람과 길게 얘기하는 자리라면 시간 가는 줄 몰라요.",
      "발표가 끝나고 나면 뒤풀이에 한 번쯤은 남아 있어요.",
      "새 팀에 오면 첫 주만 조용하고 셋째 주쯤엔 농담도 던져요.",
      "사람 만난 날은 집에서 한 시간만 멍하니 있으면 다시 괜찮아져요.",
    ],
    [
      "벌이가 들쭉날쭉한 달에도 사람 만나는 데 쓰는 돈은 줄이지 못해요.",
      "회식과 모임에 쓰는 돈이 통장을 가장 크게 흔들어요. 한턱낸 달이 지나면 한동안 뜸하게 살아요.",
      "친구 생일이 몰린 달에는 선물값만으로 월급 일부가 사라져요.",
      "회식 2차 계산을 맡았다가 다음 주 점심을 도시락으로 때운 적이 있어요.",
      "동료와 같이 하는 소소한 부업이 혼자 할 때보다 꾸준히 이어져요.",
      "모임 회비를 한 번에 모아서 정산하면 새는 돈이 눈에 띄게 줄어요.",
      "한 달에 모임에 쓸 상한을 정해 두면 월말이 훨씬 가벼워요.",
    ],
  ),
];

const E17: Pair = [
  set(
    [
      "At a company dinner, you start looking for the quickest way home.",
      "You stay in your seat until the end, but your mind is already at the front door. The next morning, a one-line check-in from a coworker gets a surprisingly long reply.",
      "You need at least one lunch a week eaten alone to get through the afternoon.",
      "In the team chat you only read along and answer only the messages sent to you directly.",
      "What you wanted to say in the meeting finally comes together on the commute home.",
      "In a week full of team events, you deliberately leave Friday night empty.",
      "When a coworker learns your name early and uses it, you warm up much faster.",
    ],
    [
      "Even with few social plans, your account drains faster than you'd expect.",
      "You skimp on dinners out, but a delivery box arrives every week. The money you spend alone adds up to more than you think.",
      "You fill your cart on your phone at night and check in the morning whether you actually paid.",
      "Two days after payday, the subscriptions and installments have already come out.",
      "Side jobs you do alone, like translating or writing, are the ones that actually earn.",
      "In a month with a big bonus, you buy hobby gear first and regret it later.",
      "Setting every automatic payment for the day after payday makes the month calmer.",
    ],
  ),
  set(
    [
      "You can sit through a crowded gathering and even enjoy its last hour.",
      "You may not say much at a company dinner, but you'll talk with the person beside you for quite a while. The tiredness only hits all at once when you get home.",
      "With two or three familiar faces there, you blend into the mood quickly.",
      "Give you one long conversation with one person and time disappears.",
      "After a presentation, you usually stay for at least a little of the after-party.",
      "On a new team you're quiet the first week and cracking jokes by the third.",
      "After a day with people, one quiet hour at home and you're fine again.",
    ],
    [
      "Even in a month when income is uneven, you can't cut back on what you spend to see people.",
      "Dinners and gatherings shake your account the most. After a month of picking up the tab, you live quietly for a while.",
      "In a month crowded with friends' birthdays, gifts alone swallow part of your pay.",
      "You once covered the second round and ate a packed lunch the whole next week.",
      "A small side job you do with a coworker lasts longer than one you do alone.",
      "Collecting group dues in one go and settling up at once visibly cuts the leaks.",
      "Setting a monthly cap for gatherings makes the end of the month much lighter.",
    ],
  ),
];

// ───── 18. 축적-순환-속전-확장-조기 (D1: 1 조직 안 / 2 간섭 없이 밖에서) ─────

const K18: Pair = [
  set(
    [
      "맡은 자리가 분명할 때 조용히 제 몫을 해내는 사람이에요.",
      "누가 무슨 일을 하는지 정해져 있으면 마음 놓고 일해요. 순서가 없는 자리에서는 눈치를 보느라 말이 더 줄어요.",
      "새 일을 받으면 전에 쓰던 양식부터 찾아봐요.",
      "윗사람이 방향을 정해 주면 그다음은 혼자서도 잘해요.",
      "모임에서 회장은 싫어도 서기는 맡아 본 적이 있어요.",
      "출근 시간이 정해진 생활이 자유로운 생활보다 잘 맞아요.",
      "회사 이름이 적힌 명함을 내밀 때 마음이 든든해요.",
    ],
    [
      "월급은 꼬박꼬박 받는데 쓰는 달과 안 쓰는 달이 크게 다른 사람이에요.",
      "회사에서 나오는 상여금이 그해 살림을 좌우해요. 상여금이 나온 달에 크게 쓰고 나머지 달은 월급 안에서 살아요.",
      "회사 복지 포인트는 남기지 않고 다 써요.",
      "연말정산으로 돌려받은 돈은 한 달도 안 가요.",
      "혼자 장사를 해 보라는 말을 들으면 손사래부터 쳐요.",
      "승진하고 받은 첫 월급으로 큰 물건을 산 적이 있어요.",
      "일을 쉬는 동안에는 줄어드는 잔액 때문에 잠을 설쳐요.",
    ],
  ),
  set(
    [
      "옆에서 지켜보는 사람이 없을 때 제일 잘하는 사람이에요.",
      "일을 맡으면 끝낼 때까지 아무도 안 물어봤으면 좋겠어요. 중간에 자꾸 확인하면 말없이 표정부터 굳어요.",
      "정해진 양식을 보면 내 방식으로 바꾸고 싶어요.",
      "보고할 사람이 많은 일은 시작하기 전부터 지쳐요.",
      "남들이 쉬는 시간에 일하고 남들이 일할 때 쉬는 게 편해요.",
      "조용히 혼자 준비한 일을 다 끝낸 다음에야 알려요.",
      "직함으로 불리는 것보다 이름으로 불리는 게 좋아요.",
    ],
    [
      "월급보다 내가 따로 번 돈에 더 신나는 사람이에요.",
      "혼자 맡은 일이 잘되면 한 달에 몇 달 치를 벌어요. 일이 없는 달에는 모아 둔 걸 헐어서 버텨요.",
      "단가를 내가 정할 수 있는 일이면 밤을 새워도 괜찮아요.",
      "일한 값이 언제 들어올지 달력에 따로 적어 둬요.",
      "작업에 쓸 도구를 사는 돈은 아깝지 않아요.",
      "월급이 올라도 간섭이 늘면 그만둘 생각을 해요.",
      "크게 벌었던 달을 기준으로 살다가 다음 달에 놀란 적이 있어요.",
    ],
  ),
];

const E18: Pair = [
  set(
    [
      "When your role is clear, you quietly get your part done.",
      "You can settle into work once it's decided who does what. Where nothing is in order, you're so busy reading the room that you say even less.",
      "When you're given something new, you look for the template used last time.",
      "Once someone senior sets the direction, you do well alone from there.",
      "You'd hate to be president of a club, but you've been its secretary.",
      "A life with set hours suits you better than a free-form one.",
      "Handing over a card with your company's name on it makes you feel secure.",
    ],
    [
      "Your pay arrives like clockwork, but what you spend swings from month to month.",
      "The company bonus decides how the year goes at home. You spend big the month it lands and live within your salary for the rest.",
      "You use up your employee perks down to the last point.",
      "A tax refund doesn't last you a month.",
      "When someone suggests running your own shop, you wave the idea away.",
      "You've bought something big with your first paycheck after a promotion.",
      "Between jobs, the shrinking balance keeps you up at night.",
    ],
  ),
  set(
    [
      "You do your best work when nobody is watching.",
      "Once a job is yours, you'd like nobody to ask about it until it's done. If they keep checking, you say nothing but your face goes stiff.",
      "Show you a set form and you want to redo it your own way.",
      "Work with a lot of people to report to tires you out before it begins.",
      "You like working while others rest and resting while others work.",
      "You prepare something alone and tell people only once it's finished.",
      "You'd rather be called by your name than by your title.",
    ],
    [
      "Money you made on your own excites you more than your salary.",
      "When a solo job goes well, you make several months' worth in one. When there's no work, you get by on what you've put away.",
      "If you can set the rate yourself, you don't mind working through the night.",
      "You keep a separate calendar of when each payment is due to you.",
      "You never regret money spent on tools for your work.",
      "Even with a raise, you think of quitting if it comes with more meddling.",
      "You've lived as if every month were your best one, then got a shock the next.",
    ],
  ),
];

// ───── 19. 축적-순환-속전-심화-만기 (A2: 1 지켜보다 들어감 / 2 먼저 움직임) ─────

const K19: Pair = [
  set(
    [
      "남이 먼저 해 본 얘기를 다 듣고 나서야 움직이는 사람이에요.",
      "새로 나온 앱도 주변 사람 절반이 쓸 때쯤 깔아요. 늦게 시작한 만큼 처음에 헤매는 일은 적어요.",
      "처음 가는 식당에서는 옆자리가 뭘 먹는지 먼저 봐요.",
      "게임을 배울 때 한 판은 구경만 하겠다고 해요.",
      "수업에서 질문이 있어도 다른 사람이 물어보길 기다려요.",
      "춤추는 자리에서는 벽 쪽에 서서 박자만 맞춰요.",
      "마음에 드는 사람이 생겨도 몇 달은 티를 안 내요.",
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
      "말없이 있다가 제일 먼저 자리에서 일어나는 사람이에요.",
      "하겠다는 말도 없이 이미 시작해 놓은 일이 많아요. 주변에서는 언제 했냐고 묻고 본인은 머쓱하게 웃어요.",
      "처음 가는 식당에서도 메뉴판을 보자마자 골라요.",
      "게임 규칙은 설명을 듣기보다 한 판 져 보면서 익혀요.",
      "새 앱이 나오면 그날 깔아서 이것저것 눌러 봐요.",
      "길을 묻는 외국인을 보면 말은 서툴러도 먼저 다가가요.",
      "마음에 드는 사람이 생기면 짧은 문자라도 먼저 보내요.",
    ],
    [
      "돈이 되겠다 싶으면 조용히 먼저 해 보는 사람이에요.",
      "남들이 물어볼 때쯤이면 벌써 한 번 벌어 봤거나 잃어 봤어요. 그래서 많이 남은 달과 텅 빈 달이 번갈아 와요.",
      "새 제품은 나온 첫 주에 사서 써 봐요.",
      "일감이 보이면 조건을 다 묻기 전에 한다고 답해요.",
      "한정 판매 시간에 맞춰 알람을 켜 둬요.",
      "벌이가 줄어들 것 같으면 그 주에 다른 일을 알아봐요.",
      "안 맞는 물건을 사서 되판 적이 여러 번이에요.",
    ],
  ),
];

const E19: Pair = [
  set(
    [
      "You move only after hearing from everyone who tried it first.",
      "You install a new app around the time half the people you know are using it. Starting late means you rarely fumble at the beginning.",
      "In a new restaurant, you check what the next table is eating first.",
      "When learning a game, you ask to just watch the first round.",
      "Even with a question in class, you wait for someone else to ask it.",
      "Where there's dancing, you stand by the wall and keep time with your foot.",
      "When you like someone, you don't let on for months.",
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
      "You sit there saying nothing, and then you're the first one up.",
      "You've often started something before telling anyone you would. People ask when you did it, and you give an awkward smile.",
      "Even in a new restaurant, you choose as soon as you see the menu.",
      "You learn a game by losing a round, not by listening to the rules.",
      "When a new app comes out, you install it that day and press every button.",
      "If a tourist looks lost, you go up to them even if your words come out clumsy.",
      "When you like someone, you send the first text, even a short one.",
    ],
    [
      "If something looks like it could pay, you quietly try it first.",
      "By the time others ask about it, you've already made or lost some money on it. That's why flush months and empty months take turns.",
      "You buy a new product the week it comes out and try it yourself.",
      "When you see a job, you say yes before asking all the terms.",
      "You set an alarm for limited sales.",
      "If your income looks set to drop, you start looking for other work that week.",
      "You've bought the wrong thing and resold it more than a few times.",
    ],
  ),
];

// ───── 20. 축적-순환-속전-심화-조기 (A1: 1 혼자 있어야 충전 / 2 사람을 만나야 충전) ─────

const K20: Pair = [
  set(
    [
      "답장을 쓰기 전에 머릿속에서 세 번은 고쳐 쓰는 사람이에요.",
      "읽음 표시가 뜬 뒤 하루가 지나서야 긴 답을 보내기도 해요. 전화벨이 울리면 먼저 문자로 용건을 물어봐요.",
      "음성 메시지를 받으면 듣기 전에 숨부터 고르게 돼요.",
      "SNS 에는 올리는 일보다 남의 글을 조용히 읽는 날이 훨씬 많아요.",
      "초대받은 단체방은 알림을 끈 채로 몇 달씩 지내요.",
      "생일 축하 메시지에는 한 사람씩 따로 답장을 써서 보내요.",
      "영상 통화보다 글로 주고받는 대화가 훨씬 편해요.",
    ],
    [
      "작은 지출이 쌓이는 줄 모르고 지내다 월말에 놀라는 사람이에요.",
      "구독 서비스와 유료 앱이 하나씩 늘어서 어느새 매달 정해진 몫이 빠져나가요. 쓰는 만큼 만족하는지는 한참 뒤에야 따져 봐요.",
      "해지하려던 무료 체험이 유료로 넘어가 있는 일이 한두 번이 아니에요.",
      "충전해 둔 페이 잔액이 어디로 새는지 내역을 열어 보면 놀라요.",
      "분기에 한 번 구독 목록을 훑어서 안 쓰는 것부터 끊으면 한 달 치 밥값이 남아요.",
      "큰돈 쓸 일이 없는 달에도 자잘한 지출로 예산의 반이 사라져요.",
      "월급이 들어오면 구독료 합계부터 따로 적어 둬요.",
    ],
  ),
  set(
    [
      "연락이 뜸해도 마음은 꾸준히 가 있는 사람이에요.",
      "먼저 연락은 잘 못 해도 안부가 오면 반갑게 길게 답해요. 몇 달 만에 만나도 어제 본 듯이 말을 이어 가요.",
      "친한 친구에게는 하루에도 몇 번씩 사진과 농담을 보내요.",
      "단체방에서는 조용해도 개인 메시지로 가까운 사람 몇 명과는 매일 얘기해요.",
      "전화는 부담스러워해도 한번 연결되면 한 시간을 훌쩍 넘겨요.",
      "연락처에 저장된 사람은 많아도 먼저 연락하는 사람은 다섯 손가락 안이에요.",
      "답장이 늦은 날은 속으로 미안해서 이튿날 두 배로 길게 보내요.",
    ],
    [
      "마음 가는 사람에게 보내는 돈이 한 번에 커지는 사람이에요.",
      "평소에는 말이 적어도 가까운 사람의 일이라면 선물이나 송금을 먼저 해요. 그렇게 쓴 달에는 다음 지출을 한참 미뤄요.",
      "친구에게 받은 기프티콘의 답례는 늘 받은 것보다 크게 돌려줘요.",
      "생일을 앞두고 장바구니에 선물을 담아 놓고 오래 고민해요.",
      "온라인 모임 후원금은 망설임 없이 보내요.",
      "보낼 금액부터 정하고 메시지를 쓰는 습관이 있으면 덜 후회해요.",
      "가까운 사람 몫으로 쓰는 돈을 월 한도로 묶어 두면 마음이 편해요.",
    ],
  ),
];

const E20: Pair = [
  set(
    [
      "Before sending a reply, you rewrite it in your head at least three times.",
      "Sometimes a long answer only goes out a day after the message shows as read. When the phone rings, you text first to ask what it's about.",
      "When you get a voice message, you take a breath before you listen.",
      "On social media, you spend far more days quietly reading others' posts than posting.",
      "You leave group chats you were invited to muted for months.",
      "To birthday wishes, you write back to each person separately.",
      "Conversations in writing feel much easier than video calls.",
    ],
    [
      "Small charges pile up without you noticing, and the end of the month is a shock.",
      "Subscriptions and in-app purchases grow one at a time until a fixed slice leaves every month. Whether you're getting your money's worth is something you only check much later.",
      "More than once, a free trial you meant to cancel has turned into a paid plan.",
      "Open the history on your payment app and you're surprised where the balance leaked.",
      "Once a quarter, go through your subscription list and cancel the unused ones, and you keep a month's worth of meals.",
      "Even in months with no big expenses, small charges eat half your budget.",
      "When your pay arrives, the first thing you do is write down the subscription total.",
    ],
  ),
  set(
    [
      "Even when you're out of touch, your heart stays steadily with people.",
      "You're bad at reaching out first, but when someone checks in you answer warmly and at length. Even after months apart, you pick up as if you'd met yesterday.",
      "To close friends, you send photos and jokes several times a day.",
      "You're quiet in the group chat, but you talk daily with a few close people by direct message.",
      "Phone calls feel like a burden, but once connected you easily pass an hour.",
      "Plenty of people are saved in your contacts, yet you reach out first to fewer than five.",
      "On days you reply late, you feel sorry inside and write twice as long the next day.",
    ],
    [
      "Money sent to the people you care about can suddenly get big.",
      "You say little day to day, but when it concerns someone close, you send a gift or money first. After a month like that, you put off the next expense for a long while.",
      "When a friend sends you a gift voucher, you always return more than you received.",
      "Before a birthday, you put a gift in the cart and agonize over it for ages.",
      "You back an online community or cheer someone on with a payment without hesitating.",
      "Deciding the amount first and writing the message after leaves you with fewer regrets.",
      "Capping what you spend on close people at a monthly limit puts your mind at ease.",
    ],
  ),
];

// ───── 21. 축적-순환-만전-확장-만기 (A3: 1 한곳에 오래 머묾 / 2 새 곳으로 옮겨 다님) ─────

const K21: Pair = [
  set(
    [
      "한번 자리 잡은 곳에서 조용히 오래 버티는 사람이에요.",
      "책상 위 물건 놓는 자리까지 몇 년째 그대로예요. 말은 적어도 그곳 사정은 누구보다 잘 알아요.",
      "신발이 닳으면 똑같은 신발을 또 사요.",
      "멀리서 하는 모임은 가기 며칠 전부터 부담스러워요.",
      "같은 산이나 같은 바닷가를 해마다 찾아가요.",
      "낯선 침대에서 자고 온 다음 날은 하루가 멍해요.",
      "떠난 사람들 소식을 묻는 전화가 나한테 와요.",
    ],
    [
      "버는 돈은 오르내려도 일하는 곳은 잘 안 바꾸는 사람이에요.",
      "벌이가 준 해에도 하던 일을 붙들고 다시 오르길 기다려요. 많이 번 해에는 쓰던 물건을 같은 상표의 새것으로 바꿔요.",
      "이사 비용이 아까워서 불편한 집에서도 그냥 살아요.",
      "오래 거래한 사람이 부르는 값은 따지지 않고 받아들여요.",
      "해마다 돈이 마르는 달이 언제인지 이미 알고 있어요.",
      "수리비가 새 물건값만큼 나와도 고쳐서 써요.",
      "시장에 가면 몇십 년 된 가게부터 들러요.",
    ],
  ),
  set(
    [
      "소리 없이 짐을 싸서 다음 곳으로 떠나는 사람이에요.",
      "옮기겠다는 말을 꺼낼 때는 갈 곳까지 다 정해 놓은 뒤예요. 주변 사람들은 며칠 전에야 소식을 듣고 놀라요.",
      "방 안 가구 자리를 철마다 바꿔요.",
      "지도 앱에 가 보고 싶은 곳을 수백 군데 찍어 놨어요.",
      "한 동네에 삼 년쯤 살면 다른 동네가 궁금해져요.",
      "처음 타는 노선의 버스에서 창밖 보는 시간을 좋아해요.",
      "상자에서 꺼내지 않은 이삿짐이 아직 남아 있어요.",
    ],
    [
      "자리를 옮길 때마다 돈이 크게 들고 나는 사람이에요.",
      "새로 시작하는 곳에서 한몫 벌고 떠날 때 한몫 써요. 이삿짐 차를 부른 달에는 통장이 거의 바닥나요.",
      "버린 가구를 다시 사는 데 쓴 돈이 꽤 돼요.",
      "다른 도시에 있는 일감도 조건이 맞으면 받아요.",
      "계약 기간이 짧은 일을 이어서 할 때 벌이가 더 좋았어요.",
      "물건은 언제든 되팔 수 있는 걸로 골라요.",
      "여행지에서 산 물건값을 집에 와서야 계산해 봐요.",
    ],
  ),
];

const E21: Pair = [
  set(
    [
      "Once you've settled somewhere, you quietly stay for the long haul.",
      "Even the things on your desk have sat in the same spots for years. You say little, but you know how the place runs better than anyone.",
      "When your shoes wear out, you buy the very same pair.",
      "A gathering far away weighs on you days before it happens.",
      "You go back to the same mountain or the same beach each year.",
      "The day after sleeping in a strange bed, you're in a fog.",
      "You're the one people call for news of everybody who has left.",
    ],
    [
      "Your earnings go up and down, but you seldom change where you work.",
      "Even in a lean year, you hold on to the work you have and wait for it to pick up. In a good year, you replace your things with new ones from the same brand.",
      "You put up with an awkward home because moving costs too much.",
      "If you've dealt with someone for years, you accept their price without a fuss.",
      "You already know which month of the year your money dries up.",
      "You'll repair something even when it costs as much as a new one.",
      "At the market, you head first for the stall that's been there for decades.",
    ],
  ),
  set(
    [
      "You pack without a sound and leave for the next place.",
      "By the time you mention moving, you've already settled where to. People around you find out a few days before and are stunned.",
      "You rearrange the furniture in your room every season.",
      "You've pinned hundreds of places you want to see on your map app.",
      "After about three years in one neighborhood, you get curious about another.",
      "You love looking out the window on a bus line you've never taken.",
      "You still have boxes from your last move that you haven't opened.",
    ],
    [
      "Each time you move on, a lot of money comes in and goes out.",
      "You earn a good sum where you start fresh and spend a good sum when you leave. In a month with a moving truck, your account nearly hits bottom.",
      "You've spent quite a bit rebuying furniture you once threw out.",
      "You'll take a job in another city if the terms are right.",
      "You earned more when you went from one short contract to the next.",
      "You choose belongings you could resell at any time.",
      "You only add up what you bought on a trip once you're back home.",
    ],
  ),
];

// ───── 22. 축적-순환-만전-확장-조기 (A2: 1 지켜보다 들어감 / 2 먼저 움직임) ─────

const K22: Pair = [
  set(
    [
      "여럿이 움직일 때 맨 뒤에서 상황을 보는 사람이에요.",
      "횡단보도 신호가 바뀌어도 양쪽을 다 본 다음에 발을 떼요. 일행이 먼저 간 길을 보고 어디로 갈지 정해요.",
      "놀이공원에서 무서운 기구는 남들이 내려오는 얼굴을 보고 타요.",
      "엘리베이터에서 내릴 때 앞사람을 먼저 보내요.",
      "조별 과제에서 역할은 남는 걸 맡아요.",
      "새로 온 동료한테 말을 걸기까지 일주일은 걸려요.",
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
      "티 안 나게 앞장서서 길을 내는 사람이에요.",
      "다 같이 망설일 때 말없이 첫 번째로 문을 열어요. 뒤에 사람들이 따라오는 걸 보면 슬쩍 옆으로 비켜서요.",
      "놀이공원에 가면 제일 무서운 기구부터 타요.",
      "엘리베이터 단추 앞에 서서 층을 대신 눌러 줘요.",
      "조별 과제에서 자료 폴더를 먼저 만들어 놔요.",
      "새로 온 동료 책상에 간식을 먼저 놓아 둬요.",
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

const E22: Pair = [
  set(
    [
      "When a group sets off, you hang at the back and see how things look.",
      "Even when the light turns green, you check both ways before stepping out. You see which way the others went and then decide where to go.",
      "At a theme park, you study the faces of people getting off a scary ride before you get on.",
      "Leaving an elevator, you let the others off first.",
      "In a group project, you take whichever part is left.",
      "It takes you a week to start talking to a new coworker.",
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
      "You break the trail for others without making a show of it.",
      "While everyone hesitates, you silently open the door first. When you see people following, you quietly step aside.",
      "At a theme park, you start with the scariest ride.",
      "You stand by the elevator buttons and press floors for people.",
      "In a group project, you've set up the shared folder before anyone asks.",
      "You're the first to leave a snack on a new coworker's desk.",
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

// ───── 23. 축적-순환-만전-심화-만기 (A2: 1 지켜보다 들어감 / 2 먼저 움직임) ─────

const K23: Pair = [
  set(
    [
      "확신이 설 때까지 첫 줄도 안 쓰는 사람이에요.",
      "시험공부를 할 때 책을 펴기 전에 공부한 사람들 이야기부터 찾아 읽어요. 시작이 늦어도 한번 잡으면 끝까지 붙어 있어요.",
      "요리할 때 조리법을 처음부터 끝까지 읽고 불을 켜요.",
      "새 공책 첫 장을 비워 두고 둘째 장부터 써요.",
      "사진을 찍을 때 빛이 좋아질 때까지 기다려요.",
      "머리 모양을 바꾸려고 사진만 몇 달째 모으고 있어요.",
      "사과할 일이 생기면 상대 기분이 가라앉길 기다려요.",
    ],
    [
      "몇 해를 재 보다가 크게 벌거나 크게 쓰는 사람이에요.",
      "결정하기 전까지는 통장에 아무 움직임이 없어요. 마음이 서면 한 해 치 돈이 며칠 사이에 나가요.",
      "강의를 듣기 전에 무료로 볼 수 있는 부분을 다 봐요.",
      "내 작업물에 값을 붙여 파는 일을 몇 년째 미루고 있어요.",
      "비싼 가구는 매장에 네다섯 번 가서 앉아 보고 사요.",
      "값을 올려 받겠다는 말은 주변이 다 올린 뒤에 해요.",
      "가전을 바꾸려고 할인 행사를 두 번은 그냥 보내요.",
    ],
  ),
  set(
    [
      "혼자 방에서 벌써 세 번째 시도를 하고 있는 사람이에요.",
      "잘 안 된 결과물을 서랍에 쌓아 두고 다시 만들어요. 남한테 보여 줄 때는 이미 여러 번 고친 뒤예요.",
      "요리할 때 조리법은 만들다가 막히면 봐요.",
      "새 공책을 사면 그날 바로 몇 장을 채워요.",
      "사진은 일단 수십 장 찍고 나중에 골라요.",
      "머리 모양을 바꾸고 싶으면 그날 미용실에 가요.",
      "사과할 일이 생기면 그날 찾아가요.",
    ],
    [
      "값을 치르고 직접 겪어 봐야 배우는 사람이에요.",
      "재료부터 사 놓고 만드는 법은 나중에 익혀요. 만든 게 팔린 달에는 주머니가 두둑하고 실패한 달에는 빈손이에요.",
      "마음에 드는 강의가 있으면 첫 회를 듣자마자 전체 강의를 사요.",
      "내가 만든 물건에 처음부터 값을 붙여서 내놔요.",
      "비싼 가구도 사진만 보고 주문한 적이 있어요.",
      "일이 늘면 값을 올려 받겠다고 먼저 말해요.",
      "안 쓰게 된 재료가 창고에 한가득 있어요.",
    ],
  ),
];

const E23: Pair = [
  set(
    [
      "You don't write the first line until you're sure.",
      "Before you open a book to study, you look up how other people studied for the exam. You start late, but once you begin you stay with it to the end.",
      "When cooking, you read the whole recipe before turning on the stove.",
      "You leave the first page of a new notebook blank and start on the second.",
      "When taking a photo, you wait until the light gets better.",
      "You've been collecting pictures for a new haircut for months.",
      "When you owe an apology, you wait for the other person to calm down.",
    ],
    [
      "You weigh things up for years, then earn big or spend big.",
      "Until you decide, nothing moves in your account. Once you're set, a year's worth of money goes out in days.",
      "Before paying for a course, you watch every part that's free.",
      "You've put off selling your own work for years.",
      "You go sit on an expensive piece of furniture four or five times before buying it.",
      "You raise your rates only after everyone around you has.",
      "You let two sales go by before you replace an appliance.",
    ],
  ),
  set(
    [
      "Alone in your room, you're already on your third attempt.",
      "You pile the ones that didn't work in a drawer and make it again. By the time you show anyone, you've fixed it many times.",
      "When cooking, you only check the recipe once you get stuck.",
      "You fill several pages of a new notebook the day you buy it.",
      "You take dozens of photos first and choose later.",
      "When you want a new haircut, you're at the salon that day.",
      "When you owe an apology, you go and see the person that day.",
    ],
    [
      "You learn by paying for it and going through it yourself.",
      "You buy the materials first and learn how to use them later. In a month when what you made sells, your pockets are full, and when it flops, you're empty-handed.",
      "If you like a course, you pay right after the first lesson.",
      "You put a price on the things you make from the very first one.",
      "You've ordered expensive furniture just from a photo.",
      "When work picks up, you're the one to say your rate is going up.",
      "Your storage is full of materials you no longer use.",
    ],
  ),
];

// ───── 24. 축적-순환-만전-심화-조기 (A1: 1 혼자 있어야 충전 / 2 사람을 만나야 충전) ─────

const K24: Pair = [
  set(
    [
      "불 꺼진 거실에 혼자 앉아 있는 시간이 필요한 사람이에요.",
      "가족이 다 잠든 뒤에야 하고 싶은 일을 꺼내요. 그 한두 시간을 뺏기면 이튿날 내내 예민해요.",
      "주말 아침 전화는 울려도 안 받고 넘겨요.",
      "마트는 사람이 적은 늦은 시간에 가요.",
      "말없이 같이 있을 수 있는 사람을 편하게 여겨요.",
      "이어폰은 음악을 안 틀어도 꽂고 있어요.",
      "친척이 묵고 가면 배웅하자마자 방으로 들어가 누워요.",
    ],
    [
      "혼자 빠진 취미 하나에 버는 돈을 몰아 쓰는 사람이에요.",
      "밥값이나 옷값은 거의 안 드는데 수집품에는 돈을 안 아껴요. 벌이가 끊긴 달에는 모은 것 가운데 몇 개를 팔아요.",
      "밤에 혼자 하는 일감으로 버는 돈이 꽤 쏠쏠해요.",
      "선반을 채우려고 한 달 치 용돈을 하루에 쓴 적이 있어요.",
      "얼마를 썼는지 가족한테 절반만 말해요.",
      "넓은 집보다 혼자 쓸 방 하나에 돈을 더 내고 싶어요.",
      "돈이 떨어지면 약속을 안 잡고 가진 책을 다시 읽어요.",
    ],
  ),
  set(
    [
      "조용한 얼굴로 사람들 틈에 오래 앉아 있는 사람이에요.",
      "말은 거의 안 해도 옆에 누가 있어야 마음이 놓여요. 집에만 있던 날 저녁에는 괜히 편의점이라도 다녀와요.",
      "주말 아침에 전화가 오면 반가워서 벌떡 일어나요.",
      "마트에 같이 갈 사람을 찾느라 장보기를 미뤄요.",
      "친구가 집에서 각자 할 일을 하자고 부르면 바로 가요.",
      "혼자 보는 드라마보다 같이 보는 드라마가 더 재밌어요.",
      "친척이 묵고 가면 빈 방을 한참 들여다봐요.",
    ],
    [
      "혼자서는 안 쓰고 누가 옆에 있으면 지갑이 열리는 사람이에요.",
      "친구가 어울린다고 하면 비싼 옷도 그 자리에서 사요. 아무도 안 만난 달에는 돈이 이상할 만큼 남아요.",
      "아는 사람이 소개해 준 일감으로 버는 돈이 제일 커요.",
      "친구가 시작한 취미를 따라 하느라 장비값이 들었어요.",
      "사람을 만나러 가는 길에 빈손으로 간 적이 없어요.",
      "넓은 식탁을 놓고 싶어서 집에 돈을 들였어요.",
      "돈이 떨어져도 부르는 자리에는 차비만 들고 가요.",
    ],
  ),
];

const E24: Pair = [
  set(
    [
      "You need time sitting by yourself in the living room with the lights off.",
      "You take out what you really want to do once the whole family is asleep. Lose that hour or two and you're on edge all the next day.",
      "You let the phone ring out on weekend mornings.",
      "You go to the supermarket late, when hardly anyone is there.",
      "You feel comfortable with people you can be silent around.",
      "You keep your earphones in even with no music playing.",
      "When relatives leave after staying over, you go straight to your room and lie down.",
    ],
    [
      "You pour what you earn into one hobby you're lost in by yourself.",
      "Food and clothes cost you next to nothing, but you don't hold back on your collection. In a month with no income, you sell a few pieces of it.",
      "The work you do alone at night brings in a nice bit of money.",
      "You've spent a month's allowance in a day to fill a shelf.",
      "You tell your family about half of what you spent.",
      "You'd pay more for one room of your own than for a big house.",
      "When money runs out, you make no plans and reread the books you have.",
    ],
  ),
  set(
    [
      "You sit among people for hours with a quiet look on your face.",
      "You hardly speak, but you feel at ease only with someone nearby. After a day at home, you find an excuse to walk to the corner store in the evening.",
      "When the phone rings on a weekend morning, you jump up, glad to hear it.",
      "You put off grocery shopping until you find someone to go with.",
      "If a friend invites you over to each do your own thing, you go right away.",
      "A series is more fun for you with company than alone.",
      "When relatives leave after staying over, you stand looking at the empty room.",
    ],
    [
      "You don't spend alone, but your wallet opens when someone's beside you.",
      "If a friend says it suits you, you'll buy even expensive clothes on the spot. In a month when you saw nobody, an odd amount of money is left.",
      "Your best-paid jobs come through people you know.",
      "You paid for a lot of gear trying a hobby a friend had started.",
      "You've never gone to see someone empty-handed.",
      "You put money into your home because you wanted a big dining table.",
      "Even when you're broke, you show up where you're invited with just your bus fare.",
    ],
  ),
];

// ───── 25. 축적-축적-속전-확장-만기 (A1: 1 혼자 있어야 충전 / 2 사람을 만나야 충전) ─────

const K25: Pair = [
  set(
    [
      "카페 구석 자리에 앉아야 비로소 숨이 트이는 사람이에요.",
      "창가보다 벽을 등진 자리를 먼저 찾아요. 아는 얼굴이 들어오면 반가우면서도 고개를 살짝 숙여요.",
      "영화관은 평일 낮에 혼자 가는 게 제일 좋아요.",
      "직원이 다가와 도와준다고 하면 괜찮다고 하고 자리를 옮겨요.",
      "기차표를 살 때 옆자리가 빈 곳을 골라요.",
      "헬스장에서 아는 사람을 만나면 시간을 바꿔요.",
      "혼자 여행한 얘기를 할 때 말이 제일 길어져요.",
    ],
    [
      "혼자 조용히 쓰고 혼자 조용히 모으는 사람이에요.",
      "하루에 나를 위해 쓰는 돈은 커피 한 잔이면 충분해요. 나머지는 말없이 통장으로 옮겨 놓고 잊어버려요.",
      "저금하는 통장 이름을 나만 아는 말로 지어 놨어요.",
      "모임에서 빠지는 날에는 아낀 돈을 따로 옮겨 둬요.",
      "도서관에서 빌릴 수 있는 책은 사지 않아요.",
      "가격표를 천천히 볼 수 있는 온라인 가게가 편해요.",
      "누가 얼마 모았냐고 물으면 조금이라고만 말해요.",
    ],
  ),
  set(
    [
      "카페에 혼자 가도 주인과 몇 마디 나누고 오는 사람이에요.",
      "사람 소리가 적당히 들려야 책장이 넘어가요. 집에서 하면 한 시간 걸릴 일을 밖에서는 삼십 분에 끝내요.",
      "영화를 보고 나면 같이 얘기할 사람이 꼭 있어야 해요.",
      "직원이 다가와 말을 걸면 이것저것 물어봐요.",
      "기차 옆자리 어르신이 건네는 간식을 받고 얘기를 들어 드려요.",
      "헬스장에서 얼굴이 익은 사람한테 먼저 고개를 끄덕여요.",
      "여행지에서 만난 사람과 아직도 연락해요.",
    ],
    [
      "혼자 정한 저금 목표를 친구에게 슬쩍 알리는 사람이에요.",
      "보는 사람이 있어야 저금을 거르지 않아요. 친구와 얼마 모았는지 묻고 답하는 날이 한 달에 한 번 있어요.",
      "저금하는 통장을 가족과 같이 쓰면 더 잘 모여요.",
      "모임 장소를 정할 때 값이 싼 곳을 찾아서 올려요.",
      "책은 친구와 돌려 읽어서 반값만 들어요.",
      "시장에서 주인과 얘기하다가 덤을 받아 와요.",
      "아껴 쓰는 법을 물어보는 사람한테는 말이 길어져요.",
    ],
  ),
];

const E25: Pair = [
  set(
    [
      "You can finally breathe once you're in the corner seat of a café.",
      "You look for a seat with your back to the wall before one by the window. If someone you know walks in, you're glad and yet you lower your head a little.",
      "Your favorite way to see a film is alone on a weekday afternoon.",
      "When a shop assistant offers help, you say you're fine and move along.",
      "Booking a train, you choose a seat with nobody next to it.",
      "If you run into someone you know at the gym, you change your hours.",
      "You talk longest when you're telling people about a trip you took alone.",
    ],
    [
      "You spend quietly by yourself and save quietly by yourself.",
      "One cup of coffee is all you need to spend on yourself in a day. The rest you move into savings without a word and forget about.",
      "You've given your savings account a name only you understand.",
      "When you skip a gathering, you put away the money you saved.",
      "You don't buy a book you can borrow from the library.",
      "You like online shops, where you can take your time over the prices.",
      "If someone asks how much you've saved, you just say a little.",
    ],
  ),
  set(
    [
      "Even alone at a café, you come away having had a word with the owner.",
      "You turn the pages better with some voices around. What takes an hour at home, you finish in thirty minutes out.",
      "After a film, you need someone to talk it over with.",
      "When a shop assistant comes over, you ask about this and that.",
      "On the train, you accept a snack from the older person beside you and listen to their stories.",
      "You're the first to nod at a familiar face in the gym.",
      "You still keep in touch with someone you met on a trip.",
    ],
    [
      "You set a savings goal alone and then let a friend in on it.",
      "You don't skip a deposit when someone's watching. Once a month, you and a friend ask each other how much you've put away.",
      "You save better when the account is shared with family.",
      "When a group needs a place to meet, you find and post the cheap one.",
      "You swap books with friends, so they cost you half.",
      "You chat with stallholders at the market and come home with a little extra.",
      "You talk at length when someone asks how you save.",
    ],
  ),
];

// ───── 26. 축적-축적-속전-확장-조기 (B1: 1 고르게 / 2 몰렸다 비었다) ─────

const K26: Pair = [
  set(
    [
      "어제와 비슷한 오늘이 지나가면 만족하는 사람이에요.",
      "하루에 할 일을 조금씩 나눠서 같은 속도로 해요. 급하다고 재촉을 받아도 걸음이 빨라지지 않아요.",
      "약을 먹거나 물을 마시는 시간이 정해져 있어요.",
      "책은 매일 스무 쪽씩 읽어서 끝내요.",
      "설거지는 그릇이 쌓이기 전에 해요.",
      "자는 시간이 주말에도 거의 같아요.",
      "마감이 있는 일은 며칠 전에 다 끝내 놔요.",
    ],
    [
      "매달 같은 날에 같은 액수를 조용히 떼어 놓는 사람이에요.",
      "통장 숫자가 조금씩 오르는 걸 보면 마음이 편해요. 한 번에 많이 넣으려고 무리하다가 깨는 일은 안 해요.",
      "하루에 쓸 돈을 정해 놓고 남으면 다음 날로 넘겨요.",
      "세금이나 보험료를 다달이 나눠서 미리 모아 둬요.",
      "수입이 적어도 날짜가 정해진 일을 골라요.",
      "쌀이나 휴지는 떨어지기 일주일 전에 하나씩 사요.",
      "작년 이맘때 쓴 돈과 올해 쓴 돈이 거의 같아요.",
    ],
  ),
  set(
    [
      "며칠을 조용히 쉬다가 하루에 다 해치우는 사람이에요.",
      "손을 놓고 있는 것처럼 보여도 머릿속에서는 일이 굴러가요. 그러다 하루 날을 잡으면 밥도 거르고 끝을 봐요.",
      "물을 안 마시다가 저녁에 한 통을 비워요.",
      "책은 몇 달을 안 읽다가 하룻밤에 한 권을 끝내요.",
      "설거지는 쓸 그릇이 없을 때 해요.",
      "평일에 모자란 잠을 토요일에 몰아 자요.",
      "마감 전날 밤에 집중이 제일 잘돼요.",
    ],
    [
      "생길 때마다 뭉쳐서 넣어 두고 잊어버리는 사람이에요.",
      "매달 넣는 저금은 몇 번 못 가서 그만뒀어요. 큰돈이 들어온 날에 쓸 것만 빼고 전부 묶어 둬요.",
      "하루에 한 푼도 안 쓰는 날이 한 달에 열흘은 돼요.",
      "세금 낼 때가 되면 모아 둔 데서 한꺼번에 꺼내요.",
      "일이 몰리는 철에 한 해 저금을 거의 다 해요.",
      "쌀이나 휴지는 한 번에 가득 사서 쌓아 놔요.",
      "들어올 돈이 여러 군데로 나뉘어 있어서 날짜가 제각각이에요.",
    ],
  ),
];

const E26: Pair = [
  set(
    [
      "You're content when today goes by much like yesterday.",
      "You split the day's work into small parts and do them at one pace. Even when someone rushes you, your steps don't speed up.",
      "You have set times for taking your vitamins or drinking water.",
      "You finish books by reading twenty pages a day.",
      "You wash the dishes before they pile up.",
      "You go to bed at nearly the same time even on weekends.",
      "You're done with anything that has a deadline days ahead.",
    ],
    [
      "You quietly set aside the same amount on the same day each month.",
      "Watching the number creep up puts you at ease. You don't strain to put in a lot at once and then have to break into it.",
      "You set what you can spend in a day and carry over what's left.",
      "You save up for taxes and insurance bit by bit each month.",
      "You choose work with a fixed payday even if it pays less.",
      "You buy rice or toilet paper one at a time, a week before it runs out.",
      "What you spent this time last year and this year is almost the same.",
    ],
  ),
  set(
    [
      "You rest quietly for days and then finish everything in one.",
      "You may look idle, but the work is turning over in your head. Then you pick a day, skip your meals and see it through.",
      "You forget to drink water, then empty a whole bottle in the evening.",
      "You don't read for months and then finish a book in one night.",
      "You wash the dishes when there are none left to use.",
      "You make up on Saturday for the sleep you missed all week.",
      "You focus best the night before a deadline.",
    ],
    [
      "Whenever money turns up, you put it away in a lump and forget it.",
      "Monthly deposits never lasted you more than a few rounds. On the day a large sum lands, you lock away all but what you need.",
      "About ten days a month, you don't spend a single coin.",
      "When taxes are due, you take it all out of savings at once.",
      "You do nearly a whole year's saving in your busy season.",
      "You buy rice or toilet paper in bulk and stack it up.",
      "Your money comes from several places, each on a different date.",
    ],
  ),
];

// ───── 29. 축적-축적-만전-확장-만기 (A4: 1 정리한 뒤 꺼냄 / 2 바로 말함) ─────

const K29: Pair = [
  set(
    [
      "마음속 얘기를 꺼내기까지 몇 계절이 걸리는 사람이에요.",
      "힘든 일이 있었다는 걸 다 지나간 뒤에야 말해요. 들은 사람은 왜 그때 말 안 했냐고 서운해해요.",
      "일기장에는 적어도 가족한테는 말 안 한 일이 있어요.",
      "의견을 물으면 생각해 보고 알려 주겠다고 해요.",
      "선물이 정말 마음에 들어도 고맙다는 말만 짧게 해요.",
      "다툰 뒤에는 말보다 편지로 풀 때가 많아요.",
      "아픈 데가 있어도 옆 사람이 알아챌 때까지 가만히 있어요.",
    ],
    [
      "모은 돈도 돈 걱정도 혼자만 알고 있는 사람이에요.",
      "살림이 빠듯해도 가족한테 내색하지 않고 내 몫부터 줄여요. 고비를 넘기고 나서야 그런 일이 있었다고 말해요.",
      "값이 잘못 찍힌 걸 집에 와서 알아도 전화를 망설여요.",
      "갖고 싶은 게 뭐냐고 물으면 없다고 답해요.",
      "돈을 빌려 달라는 말을 평생 몇 번 안 해 봤어요.",
      "큰돈이 드는 계획은 다 모은 다음에 알려요.",
      "용돈을 올려 달라는 말을 못 해서 씀씀이를 줄였어요.",
    ],
  ),
  set(
    [
      "평소엔 조용해도 마음이 움직이면 그 자리에서 말하는 사람이에요.",
      "길게 말하지는 않아도 싫은 건 싫다고 짧게 말해요. 말하고 나면 금방 잊어버려서 뒤끝이 없어요.",
      "힘든 날에는 오늘 힘들었다고 먼저 말해요.",
      "의견을 물으면 한마디라도 바로 답해요.",
      "선물이 마음에 들면 그 자리에서 써 보고 웃어요.",
      "다툰 날 밤을 넘기지 않고 먼저 말을 걸어요.",
      "음식이 입에 안 맞으면 조심스럽게라도 얘기해요.",
    ],
    [
      "아끼고 있다는 걸 숨기지 않고 말하는 사람이에요.",
      "이번 달은 어렵다는 말을 미루지 않아요. 그 덕에 주변에서도 돈 드는 자리에 억지로 부르지 않아요.",
      "값이 잘못 찍히면 계산대 앞에서 바로 물어봐요.",
      "생일에 받고 싶은 걸 물으면 쓸 물건 이름을 말해요.",
      "돈을 빌려 달라는 부탁에는 안 된다고 그날 답해요.",
      "큰돈이 드는 계획은 모으기 시작할 때 가족한테 말해요.",
      "저금이 늘어난 날에는 기분 좋다고 티를 내요.",
    ],
  ),
];

const E29: Pair = [
  set(
    [
      "It takes you a few seasons to bring up what's in your heart.",
      "You mention a hard time only after it's all over. Whoever hears it is hurt that you didn't say so back then.",
      "There are things you've written in your diary but never told your family.",
      "Asked for your opinion, you say you'll think about it and let them know.",
      "Even when you truly love a present, all you say is a short thank you.",
      "After a fight, you often make up by letter rather than out loud.",
      "When something hurts, you keep still until the person beside you notices.",
    ],
    [
      "You keep both your savings and your money worries to yourself.",
      "When things are tight, you don't let your family see it and cut your own share first. You mention it only after you're through the worst.",
      "If you find at home that you were overcharged, you hesitate to call.",
      "Asked what you'd like to have, you say nothing at all.",
      "You've asked to borrow money only a few times in your life.",
      "You announce an expensive plan once you've saved it all.",
      "You couldn't ask for a bigger allowance, so you cut your spending.",
    ],
  ),
  set(
    [
      "You're usually quiet, but when something moves you, you say it right there.",
      "You don't go on about it, but if you dislike something you say so in a few words. Once it's said you soon forget it, so there are no hard feelings.",
      "On a hard day, you're the one to say that today was hard.",
      "Asked for your opinion, you answer right away, even if it's one line.",
      "If you like a present, you try it out on the spot and smile.",
      "You speak first before the night of a fight is over.",
      "If a dish isn't to your taste, you say so, however gently.",
    ],
    [
      "You don't hide that you're saving; you just say it.",
      "You don't put off telling people that this month is tight. Because of that, nobody drags you to things that cost money.",
      "If something is rung up wrong, you ask right there at the register.",
      "Asked what you want for your birthday, you name something you'll use.",
      "When someone asks to borrow money, you tell them no the same day.",
      "You tell your family about an expensive plan when you start saving for it.",
      "On a day your savings grow, you let everyone see you're pleased.",
    ],
  ),
];

// ───── 30. 축적-축적-만전-확장-조기 (C2: 1 다툼을 피함 / 2 그 자리에서 부딪혀 얘기) ─────

const K30: Pair = [
  set(
    [
      "목소리가 커지는 자리에서 슬며시 빠져나오는 사람이에요.",
      "둘이 다투는 걸 보면 물을 뜨러 간다며 일어나요. 내가 옳다고 생각해도 그만하자고 먼저 말해요.",
      "새치기를 당해도 한 걸음 물러서고 말아요.",
      "식당에서 다른 음식이 나와도 그냥 먹어요.",
      "의견이 다르면 나중에 생각해 보자고 하고 넘어가요.",
      "윗집이 시끄러워도 올라가지 않고 귀마개를 껴요.",
      "싫은 소리를 해야 할 때는 며칠을 끙끙 앓아요.",
    ],
    [
      "손해를 조금 보더라도 돈으로 다투지 않는 사람이에요.",
      "나눠 낸 돈이 안 맞으면 모자란 만큼 내가 채워 넣어요. 그렇게 나간 돈은 다음 주 간식값에서 빼요.",
      "환불이 까다로운 가게에서는 처음부터 안 사요.",
      "값을 깎지 못해서 싸게 파는 곳을 미리 찾아 둬요.",
      "빌려준 돈을 못 받으면 다음부터 안 빌려주고 끝내요.",
      "가족이 큰돈을 쓰자고 하면 반대한다는 말을 돌려서 해요.",
      "일한 값이 적게 들어와도 한 번은 그냥 넘어가요.",
    ],
  ),
  set(
    [
      "조용히 듣다가 아닌 건 아니라고 끝까지 말하는 사람이에요.",
      "언성을 높이지 않아도 물러서지 않아요. 얘기가 끝날 때까지 자리를 안 뜨고 결론을 보고 일어나요.",
      "새치기하는 사람한테 줄이 저쪽이라고 말해요.",
      "식당에서 다른 음식이 나오면 바꿔 달라고 해요.",
      "의견이 다르면 어디가 다른지 하나씩 물어봐요.",
      "윗집이 시끄러우면 직접 올라가서 얘기해요.",
      "친한 사이일수록 고쳤으면 하는 점을 얼굴 보고 말해요.",
    ],
    [
      "내 몫의 돈은 얼굴을 붉히더라도 챙기는 사람이에요.",
      "계산이 틀리면 영수증을 꺼내 놓고 처음부터 다시 맞춰요. 적은 돈이라도 넘어가 주지 않아서 새는 데가 없어요.",
      "환불이 안 된다고 하면 규정을 보여 달라고 해요.",
      "집 계약서는 고칠 줄을 짚어 가며 얘기해요.",
      "빌려준 돈을 안 갚으면 만나서 언제 줄지 정하고 와요.",
      "가족이 큰돈을 쓰자고 하면 왜 안 되는지 숫자로 말해요.",
      "일한 값이 적게 들어오면 그날 전화를 걸어요.",
    ],
  ),
];

const E30: Pair = [
  set(
    [
      "When voices rise, you quietly slip out of the room.",
      "If two people start to quarrel, you get up saying you need some water. Even when you think you're right, you're the first to say let's drop it.",
      "When someone cuts in line, you just take a step back.",
      "If the wrong dish arrives at a restaurant, you eat it anyway.",
      "When you disagree, you suggest thinking about it later and move on.",
      "If the upstairs neighbors are loud, you put in earplugs and don't go up.",
      "When you have to say something unpleasant, you agonize for days.",
    ],
    [
      "You'd sooner lose a little than fight over money.",
      "If a split bill comes up short, you make up the difference yourself. You then take it out of next week's snack money.",
      "You don't buy from a shop that's difficult about refunds in the first place.",
      "You can't haggle, so you find out beforehand where it's sold cheaply.",
      "If a loan isn't paid back, you simply never lend to that person again.",
      "When your family wants to spend big, you object in a roundabout way.",
      "If you're paid less than agreed, you let it go once.",
    ],
  ),
  set(
    [
      "You listen quietly, and then you say no and hold to it.",
      "You don't raise your voice, but you don't back down. You stay until the talk is finished and get up once it's settled.",
      "You tell someone cutting in that the line starts over there.",
      "If the wrong dish arrives at a restaurant, you ask them to change it.",
      "When you disagree, you ask point by point where you differ.",
      "If the upstairs neighbors are loud, you go up and talk to them.",
      "The closer you are, the more you say face to face what you'd like changed.",
    ],
    [
      "You look after your share of the money even if it gets awkward.",
      "When the sums are off, you lay out the receipts and go through them from the start. You don't let even small amounts slide, so nothing leaks.",
      "Told there are no refunds, you ask to see the policy.",
      "You go over a lease line by line, pointing to what should change.",
      "If a loan isn't paid back, you meet the person and settle on a date.",
      "When your family wants to spend big, you use numbers to say why not.",
      "If you're paid less than agreed, you call that same day.",
    ],
  ),
];

// ───── 31. 축적-축적-만전-심화-만기 (A1: 1 혼자 있어야 충전 / 2 사람을 만나야 충전) ─────

const K31: Pair = [
  set(
    [
      "혼자 오래 파고든 일을 아무한테도 말 안 하는 사람이에요.",
      "책상 앞에 앉으면 해가 지는 것도 몰라요. 누가 문을 두드리면 하던 생각이 끊겨서 한참 다시 앉아 있어요.",
      "식물이나 어항을 들여다보며 보내는 시간이 길어요.",
      "명함을 주고받는 자리에서는 음료부터 들고 서 있어요.",
      "아침에 아무도 없는 사무실에 제일 먼저 나가요.",
      "친구는 적어도 십 년 넘게 본 사이예요.",
      "내가 무슨 일을 하는지 친척들은 잘 몰라요.",
    ],
    [
      "아무도 모르게 오래 묶어 둔 돈이 있는 사람이에요.",
      "꾸미는 데 돈을 안 써서 주변에서는 형편이 빠듯한 줄 알아요. 통장을 본 사람은 은행 직원뿐이에요.",
      "점심은 집에서 싸 온 걸 자리에서 혼자 먹어요.",
      "혼자 할 수 있는 수리는 책을 보고 배워서 해요.",
      "살 물건을 적은 종이를 들고 가서 그것만 사 와요.",
      "연말에 한 해 쓴 돈을 혼자 앉아 다 더해 봐요.",
      "쉬는 날에 나가는 돈이 거의 없어요.",
    ],
  ),
  set(
    [
      "말수는 적어도 사람들 곁에서 힘을 얻는 사람이에요.",
      "혼자 며칠을 일하고 나면 사람 목소리가 그리워져요. 친구를 만나 한참 듣고 오면 막혔던 일이 풀려요.",
      "화분이 새잎을 내면 사진을 찍어 친구한테 보내요.",
      "명함을 받으면 뒷면에 나눈 얘기를 적어 둬요.",
      "작업실을 여럿이 나눠 쓰는 게 혼자 쓰는 것보다 좋아요.",
      "오래된 친구에게 새 친구를 소개해서 셋이 만나요.",
      "내가 오래 해 온 일을 배우겠다는 사람이 오면 반가워요.",
    ],
    [
      "모으는 재미를 옆 사람과 나누는 사람이에요.",
      "친한 사람과 같은 날에 같은 액수를 저금해요. 한쪽이 거르려고 하면 다른 쪽이 말려요.",
      "점심은 도시락을 싸 와서 동료들과 반찬을 나눠 먹어요.",
      "고장 난 물건은 손재주 있는 친구한테 밥을 사고 맡겨요.",
      "살 물건을 고를 때 먼저 써 본 친구한테 전화해요.",
      "연말에 가족과 둘러앉아 한 해 쓴 돈을 같이 봐요.",
      "쉬는 날에는 돈 안 드는 공원에 친구를 불러내요.",
    ],
  ),
];

const E31: Pair = [
  set(
    [
      "You tell nobody about the thing you've been digging into alone for years.",
      "Once you're at your desk, you don't notice the sun going down. A knock at the door breaks your train of thought, and it takes a long while to get back.",
      "You spend a lot of time gazing at your plants or a fish tank.",
      "Where people trade business cards, you pick up a drink first and stand there.",
      "You're the first in the office in the morning, while it's empty.",
      "You have few friends, but you've known them for over ten years.",
      "Your relatives don't really know what you do for work.",
    ],
    [
      "You have money tucked away for years that nobody knows about.",
      "You spend nothing on looks, so people assume you're hard up. The only person who has seen your account is the bank clerk.",
      "You eat a lunch from home alone at your desk.",
      "If you can repair it alone, you learn how from a book and do it.",
      "You take a written list to the shop and come back with only that.",
      "At year's end, you sit down alone and add up everything you spent.",
      "Almost no money leaves you on a day off.",
    ],
  ),
  set(
    [
      "You're a person of few words who gets energy from having people near.",
      "After working alone for days, you start to miss the sound of voices. You meet a friend, listen for a long while, and the thing you were stuck on comes loose.",
      "When your plant puts out a new leaf, you send a friend a photo.",
      "When you get a business card, you note on the back what you talked about.",
      "You'd rather share a studio with several people than have one alone.",
      "You introduce a new friend to an old one so the three of you can meet.",
      "You're delighted when someone wants to learn the thing you've done for years.",
    ],
    [
      "You share the fun of saving with the person beside you.",
      "You and someone close put away the same amount on the same day. When one of you is about to skip, the other steps in.",
      "You bring lunch from home and share the side dishes with coworkers.",
      "When something breaks, you buy a handy friend dinner and let them fix it.",
      "Before you buy something, you phone a friend who's already used it.",
      "At year's end, you sit down with your family and look at the year's spending together.",
      "On a day off, you call a friend out to the park, where it costs nothing.",
    ],
  ),
];

// ───── 32. 축적-축적-만전-심화-조기 (A2: 1 지켜보다 들어감 / 2 먼저 움직임) ─────

const K32: Pair = [
  set(
    [
      "돌다리를 두드려 보고도 하루 더 생각하는 사람이에요.",
      "배우고 싶은 게 생기면 일 년쯤 책으로만 읽어요. 첫 수업에 나갈 때는 이미 아는 게 꽤 많아요.",
      "운전면허를 따고도 한참 뒤에 운전을 시작했어요.",
      "눈이 온 날에는 남이 낸 발자국을 따라 걸어요.",
      "설명서가 있는 물건은 다 읽기 전에 전원을 안 켜요.",
      "부탁을 받으면 하루만 시간을 달라고 해요.",
      "모르는 번호로 온 전화는 검색해 보고 다시 걸어요.",
    ],
    [
      "저금할 곳 하나를 고르는 데 한 달이 걸리는 사람이에요.",
      "은행마다 이자를 표로 적어서 견줘 봐요. 한번 넣으면 만기까지 잊은 듯이 두고 살아요.",
      "계산대까지 갔다가 물건을 다시 놓고 온 적이 있어요.",
      "이웃이 고친 집을 구경하고 나서 우리 집 수리를 정해요.",
      "새로 생긴 할인 제도는 일 년 뒤에 신청해요.",
      "비싼 물건은 빌려서 써 본 다음에 사요.",
      "돈 버는 일은 준비가 끝날 때까지 주변에 말하지 않아요.",
    ],
  ),
  set(
    [
      "생각이 끝나는 순간 말없이 벌떡 일어나는 사람이에요.",
      "배우고 싶은 게 생기면 그 주에 도구를 꺼내 놓고 시작해요. 꾸준히 파고들다 보면 남들이 물으러 와요.",
      "운전면허를 딴 다음 날 가족을 태우고 나갔어요.",
      "눈이 온 날에는 아무도 안 밟은 데를 골라 걸어요.",
      "설명서는 접어 두고 조립부터 해 봐요.",
      "부탁을 받으면 대답보다 손이 먼저 나가요.",
      "고칠 게 보이면 주말까지 안 기다리고 그날 밤에 고쳐요.",
    ],
    [
      "모으겠다고 마음먹은 날 바로 첫 돈을 넣는 사람이에요.",
      "적은 돈이라도 먼저 넣어 놓고 더 좋은 곳은 나중에 찾아요. 일찍 시작한 덕에 또래보다 모은 기간이 길어요.",
      "아르바이트를 친구들보다 먼저 시작했어요.",
      "수리할 사람을 부르기 전에 직접 뜯어서 돈을 아껴요.",
      "새로 생긴 할인 제도는 첫날에 신청해요.",
      "물건값이 오른다는 소식을 들으면 그날 필요한 만큼 사 둬요.",
      "안 쓰는 물건은 눈에 띈 날 바로 팔아서 저금해요.",
    ],
  ),
];

const E32: Pair = [
  set(
    [
      "You test the bridge with a stick and then think it over one more day.",
      "When you want to learn something, you only read about it for a year or so. By the first lesson, you already know a fair amount.",
      "You started driving long after you got your license.",
      "On a snowy day, you walk in footprints someone else has made.",
      "You don't switch on a new device until you've read the whole manual.",
      "When someone asks a favor, you ask for a day to think.",
      "You look up an unknown number before you call it back.",
    ],
    [
      "It takes you a month to choose where to put your savings.",
      "You write each bank's interest in a table and compare. Once the money is in, you live as if you'd forgotten it until the term is up.",
      "You've gone all the way to the register and then put the thing back.",
      "You look at how a neighbor's renovation turned out before you decide on yours.",
      "You sign up for a new discount scheme a year after it starts.",
      "You borrow and try an expensive item before you buy one.",
      "You don't tell anyone about a way to earn until everything is ready.",
    ],
  ),
  set(
    [
      "The moment you're done thinking, you're on your feet without a word.",
      "When you want to learn something, you have the tools out and start that week. You keep digging until others come to you with questions.",
      "You took your family for a drive the day after you got your license.",
      "On a snowy day, you choose to walk where nobody has stepped.",
      "You put the manual aside and start assembling.",
      "When someone asks a favor, your hands move before you answer.",
      "When you spot something to fix, you do it that night and don't wait for the weekend.",
    ],
    [
      "The day you decide to save, you put in the first bit of money.",
      "You put in even a small sum first and look for a better place later. Because you started early, you've been saving longer than people your age.",
      "You had a part-time job before any of your friends.",
      "Before calling a repair person, you open it up yourself and save the money.",
      "You sign up for a new discount scheme on day one.",
      "When you hear prices are going up, you buy what you need that day.",
      "You sell things you don't use the day you notice them and save the money.",
    ],
  ),
];

export const SUBTYPE_SENTENCES_17_32: Readonly<
  Record<NarrateLocale, Readonly<Partial<Record<TypeKey, readonly [SubtypeSentenceSet, SubtypeSentenceSet]>>>>
> = {
  ko: {
    "축적-순환-속전-확장-만기": K17,
    "축적-순환-속전-확장-조기": K18,
    "축적-순환-속전-심화-만기": K19,
    "축적-순환-속전-심화-조기": K20,
    "축적-순환-만전-확장-만기": K21,
    "축적-순환-만전-확장-조기": K22,
    "축적-순환-만전-심화-만기": K23,
    "축적-순환-만전-심화-조기": K24,
    "축적-축적-속전-확장-만기": K25,
    "축적-축적-속전-확장-조기": K26,
    "축적-축적-만전-확장-만기": K29,
    "축적-축적-만전-확장-조기": K30,
    "축적-축적-만전-심화-만기": K31,
    "축적-축적-만전-심화-조기": K32,
  },
  en: {
    "축적-순환-속전-확장-만기": E17,
    "축적-순환-속전-확장-조기": E18,
    "축적-순환-속전-심화-만기": E19,
    "축적-순환-속전-심화-조기": E20,
    "축적-순환-만전-확장-만기": E21,
    "축적-순환-만전-확장-조기": E22,
    "축적-순환-만전-심화-만기": E23,
    "축적-순환-만전-심화-조기": E24,
    "축적-축적-속전-확장-만기": E25,
    "축적-축적-속전-확장-조기": E26,
    "축적-축적-만전-확장-만기": E29,
    "축적-축적-만전-확장-조기": E30,
    "축적-축적-만전-심화-만기": E31,
    "축적-축적-만전-심화-조기": E32,
  },
};
