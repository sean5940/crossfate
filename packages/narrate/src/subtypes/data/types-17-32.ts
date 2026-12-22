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
      "밤에 휴대폰으로 장바구니를 채우고 아침에 결제했는지 확인하는 일이 있어요.",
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
      "사고 싶은 물건의 후기를 몇 주씩 읽어요. 마음을 정하고 나면 비싼 것도 그날 바로 결제해요.",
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
      "작은 결제가 쌓이는 줄 모르고 지내다 월말에 놀라는 사람이에요.",
      "구독 서비스와 앱 내 결제가 하나씩 늘어서 어느새 매달 정해진 몫이 빠져나가요. 쓰는 만큼 만족하는지는 한참 뒤에야 따져 봐요.",
      "해지하려던 무료 체험이 유료로 넘어가 있는 일이 한두 번이 아니에요.",
      "간편결제 앱 잔액이 어디로 새는지 내역을 열어 보면 놀라요.",
      "분기에 한 번 구독 목록을 훑어서 안 쓰는 것부터 끊으면 한 달 치 밥값이 남아요.",
      "큰돈 쓸 일이 없는 달에도 자잘한 결제로 예산의 반이 사라져요.",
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
      "온라인 모임 후원이나 응원 결제는 망설임 없이 해요.",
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

export const SUBTYPE_SENTENCES_17_32: Readonly<
  Record<NarrateLocale, Readonly<Partial<Record<TypeKey, readonly [SubtypeSentenceSet, SubtypeSentenceSet]>>>>
> = {
  ko: {
    "축적-순환-속전-확장-만기": K17,
    "축적-순환-속전-확장-조기": K18,
    "축적-순환-속전-심화-만기": K19,
    "축적-순환-속전-심화-조기": K20,
  },
  en: {
    "축적-순환-속전-확장-만기": E17,
    "축적-순환-속전-확장-조기": E18,
    "축적-순환-속전-심화-만기": E19,
    "축적-순환-속전-심화-조기": E20,
  },
};
