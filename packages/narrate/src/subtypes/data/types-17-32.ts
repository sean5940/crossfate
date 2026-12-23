/**
 * 유형 키 뒤 열여섯 개(`TYPE_KEYS` 의 16~31번)의 세부형 문장 자료. 열여섯 유형이 모두 세부형 둘로 나뉜다.
 * 로캘마다 유형 키 하나에 세부형 1·2 문장 묶음을 차례로 둔다.
 *
 * 묶음마다 성격·재물 목록은 길이 7 이다. slot 0 이 제목줄, 1 이 설명(두 문장), 2~6 이 짚을 점이다.
 * 세부형 1 은 가르는 소축 값이 낮은 쪽, 2 는 높은 쪽 이야기다.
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

// ───── 19. 축적-순환-속전-심화-만기 (A1: 1 혼자 있어야 충전 / 2 사람을 만나야 충전) ─────

const K19: Pair = [
  set(
    [
      "하루 종일 한마디도 안 해도 심심하지 않은 사람이에요.",
      "혼자 하는 일에 빠지면 해가 지는 줄도 몰라요. 불을 켜고 나서야 점심을 걸렀다는 걸 알아요.",
      "엘리베이터에 누가 타고 있으면 다음 걸 기다려요.",
      "쉬는 날 약속은 한 달 전에 잡아야 마음의 준비가 돼요.",
      "좋아하는 영화는 혼자 여러 번 봐요.",
      "단체 대화방 알림은 거의 다 꺼 놨어요.",
      "생각할 게 있으면 설거지를 하거나 방을 닦아요.",
    ],
    [
      "말없이 벌고 말없이 한 번에 쓰는 사람이에요.",
      "혼자 오래 판 일이 돈이 되는 달이 있어요. 그런 달에는 아무한테도 말하지 않고 갖고 싶던 걸 하나 사요.",
      "택배 상자가 와도 뭘 샀는지 식구들이 몰라요.",
      "밥값은 아끼면서 좋아하는 분야 책은 비싸도 사요.",
      "벌이가 준 달에는 집에서 안 나가는 걸로 버텨요.",
      "혼자 쓰는 방의 책상만큼은 제일 좋은 걸로 샀어요.",
      "돈을 크게 쓴 날에는 잠자리에서 혼자 계산을 다시 해 봐요.",
    ],
  ),
  set(
    [
      "말수는 적어도 사람들 틈에 앉아 있어야 힘이 나는 사람이에요.",
      "모임에서는 주로 듣고 웃는 쪽이에요. 별말을 안 했는데도 집에 갈 때는 올 때보다 얼굴이 밝아요.",
      "조용한 집보다 식구들 소리가 들리는 방에서 일이 잘돼요.",
      "친한 친구 한 명과는 하루에도 몇 번씩 문자를 해요.",
      "쉬는 날에 아무 연락이 없으면 괜히 동네를 한 바퀴 돌아요.",
      "좋아하는 영화는 친구를 데려가서 한 번 더 봐요.",
      "생각할 게 있으면 말 잘 들어 주는 사람을 찾아가요.",
    ],
    [
      "가까운 사람과 있을 때 지갑이 스르르 열리는 사람이에요.",
      "혼자서는 천 원도 고민하면서 친구와 있으면 계산서를 먼저 집어요. 그런 달이 지나면 한동안 집밥만 먹어요.",
      "아끼는 후배가 이사하면 살림살이를 하나 사 줘요.",
      "일감은 오래 알고 지낸 사람이 조용히 건네줘요.",
      "벌이가 준 달에는 친구들이 밥을 사 줘요.",
      "말로 못 한 고마움을 선물로 표현하느라 돈이 들어요.",
      "친구가 하는 가게가 있으면 멀어도 거기서 사요.",
    ],
  ),
];

const E19: Pair = [
  set(
    [
      "You can go a whole day without a word and not be bored.",
      "Once you're lost in something of your own, you don't notice the sun going down. You turn on the light and only then realize you skipped lunch.",
      "If someone is already in the elevator, you wait for the next one.",
      "Plans for a day off need a month's notice so you can brace yourself.",
      "You watch a movie you love many times by yourself.",
      "You've muted nearly every group chat.",
      "When you have something to think over, you do the dishes or mop the floor.",
    ],
    [
      "You earn without a word and spend all at once without a word.",
      "Some months, a thing you've dug into alone for years pays off. In those months, you tell no one and buy one thing you've been wanting.",
      "A package arrives and your family has no idea what you bought.",
      "You save on meals but will pay a lot for a book on your favorite subject.",
      "In a lean month, you get by simply by not leaving the house.",
      "The desk in your own room is the one thing you bought the best of.",
      "After spending a lot, you lie in bed and do the math again.",
    ],
  ),
  set(
    [
      "You don't say much, but you need to sit among people to feel alive.",
      "In a group, you're mostly the one listening and laughing. You hardly said a thing, yet your face is brighter going home than coming.",
      "You work better in a room where you can hear your family than in a silent house.",
      "There's one close friend you text several times a day.",
      "If nobody gets in touch on your day off, you take a lap around the neighborhood for no reason.",
      "You bring a friend to see a movie you love a second time.",
      "When you have something to think over, you go find a good listener.",
    ],
    [
      "Your wallet slides open when you're with people you're close to.",
      "Alone you hesitate over a dollar, but with a friend you grab the bill first. After a month like that, you eat at home for a while.",
      "When a younger friend you care about moves, you buy them something for the house.",
      "Work comes to you quietly, from someone you've known for years.",
      "In a lean month, your friends are the ones who buy you dinner.",
      "You spend money on gifts to say the thanks you can't put into words.",
      "If a friend runs a shop, you buy there even when it's far.",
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

// ───── 21. 축적-순환-만전-확장-만기 (B1: 1 고르게 / 2 몰렸다 비었다) ─────

const K21: Pair = [
  set(
    [
      "어제와 비슷한 오늘을 조용히 좋아하는 사람이에요.",
      "일어나는 시간도 산책하는 길도 거의 정해져 있어요. 갑자기 일정이 바뀌면 겉으로는 괜찮다고 하고 속으로 하루를 다시 짜요.",
      "하루에 할 일을 세 개만 적고 세 개를 다 해요.",
      "새 일은 하던 일 옆에 조금씩 붙여서 늘려 가요.",
      "주말에도 평일과 같은 시간에 눈이 떠져요.",
      "책은 매일 밤 몇 쪽씩 정해 놓고 읽어요.",
      "들뜬 자리보다 늘 하던 저녁 식사가 더 좋아요.",
    ],
    [
      "들어오는 날이 정해진 돈으로 하고 싶은 걸 하나씩 하는 사람이에요.",
      "월급은 일정하게 들어오고 그 안에서 쓸 곳이 달마다 바뀌어요. 이번 달은 배우는 데 쓰고 다음 달은 집에 쓰는 식이에요.",
      "돈이 들어오는 날짜에 맞춰서 큰 물건을 사요.",
      "한 번에 크게 버는 일보다 매달 조금씩 버는 일을 골라요.",
      "프리랜서로 일할 때도 달마다 받는 계약을 좋아해요.",
      "용돈을 주 단위로 나눠 놓고 그 주에 다 써요.",
      "월급날이 하루만 늦어도 바로 알아차려요.",
    ],
  ),
  set(
    [
      "며칠을 몰아서 하고 며칠을 푹 쉬는 사람이에요.",
      "마음이 붙은 주에는 밥때도 잊고 매달려요. 그 주가 지나면 전화도 안 받고 이불 속에서 지내요.",
      "하루에 할 일을 열 개 적고 어떤 날은 다 하고 어떤 날은 하나도 안 해요.",
      "여러 일을 한꺼번에 벌였다가 한꺼번에 끝내요.",
      "주말에는 해가 중천에 떠야 일어나요.",
      "책은 하룻밤에 한 권을 다 읽고 한 달을 쉬어요.",
      "조용히 지내다가 어느 날 갑자기 바다를 보러 가요.",
    ],
    [
      "큰돈이 들어오는 달과 한 푼도 없는 달을 다 살아 본 사람이에요.",
      "일이 끝나야 돈이 들어와서 달력에 빈칸이 많아요. 들어온 날에는 밀린 걸 다 사고 남은 돈으로 다음 일까지 버텨요.",
      "월세는 넉넉한 달에 몇 달 치를 미리 내요.",
      "맡은 일 세 개의 돈이 같은 주에 몰려서 들어온 적이 있어요.",
      "빈 달이 길어지면 안 쓰는 물건을 꺼내서 팔아요.",
      "올해 얼마를 벌었는지는 연말이 돼야 알아요.",
      "돈이 없는 달에도 크게 걱정하는 티를 안 내요.",
    ],
  ),
];

const E21: Pair = [
  set(
    [
      "You quietly like a today that looks a lot like yesterday.",
      "Your wake-up time and your walking route hardly change. If plans shift suddenly, you say it's fine and rebuild the whole day in your head.",
      "You write down only three things to do in a day and do all three.",
      "You take on new things a little at a time, right next to what you already do.",
      "Even on weekends, your eyes open at the weekday hour.",
      "You read a set number of pages every night.",
      "You like your usual dinner better than any big night out.",
    ],
    [
      "With money that comes on a set day, you do the things you want one by one.",
      "Your pay is steady, and where it goes changes every month. This month it's a class, and next month it's the house.",
      "You time big purchases to the date your pay comes in.",
      "You choose work that pays a little every month over one big payout.",
      "Even as a freelancer, you like contracts that pay monthly.",
      "You split your spending money by the week and use it all up in that week.",
      "If payday is even a day late, you notice right away.",
    ],
  ),
  set(
    [
      "You go hard for a few days and then rest completely for a few.",
      "In a week when something grabs you, you even forget to eat. When that week ends, you ignore the phone and stay under the covers.",
      "You list ten things for the day, and some days you do them all and some days none.",
      "You start several things at once and finish them all at once.",
      "On weekends, you get up when the sun is high.",
      "You read a whole book in one night and then don't read for a month.",
      "You live quietly until one day you're suddenly off to see the ocean.",
    ],
    [
      "You've lived through months with a big payout and months with nothing.",
      "Money comes only when the job is done, so your calendar has many blanks. The day it lands, you buy what you've put off and stretch the rest until the next job.",
      "In a good month, you pay several months of rent ahead.",
      "Payment for three jobs once arrived in the same week.",
      "When the dry spell drags on, you dig out things you don't use and sell them.",
      "You don't know what you made this year until the year is over.",
      "Even in a month with no money, you don't let the worry show.",
    ],
  ),
];

// ───── 18. 축적-순환-속전-확장-조기 (A1: 1 혼자 있어야 충전 / 2 사람을 만나야 충전) ─────

const K18: Pair = [
  set(
    [
      "친구도 애인도 좋지만 혼자 있는 시간이 있어야 마음이 놓이는 사람이에요.",
      "가까운 사람 곁에서 잘 웃다가도 어느 순간 혼자가 되고 싶어져요. 그 시간이 지나면 더 다정한 모습으로 돌아와요.",
      "애인과 보내는 주말이 이어지면 평일 저녁 하루는 혼자 보내고 싶어요.",
      "친구들 단체 대화방은 읽기만 하고 답은 한참 뒤에 달아요.",
      "깊은 이야기를 나눈 날일수록 집에 와서 한참 가만히 있어요.",
      "여행지에서 반나절은 각자 다니자고 먼저 말해요.",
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
      "말은 적어도 곁에 사람이 있어야 마음이 차오르는 사람이에요.",
      "가까운 사람 옆에 앉아 듣기만 해도 일주일을 버틸 힘이 생겨요. 혼자 있는 날이 길어지면 쉽게 가라앉아요.",
      "애인과 보내는 주말이 이어져도 평일 저녁에 친구를 또 불러요.",
      "친구들 단체 대화방엔 읽자마자 답을 달아요.",
      "깊은 이야기를 나눈 날일수록 집에 와서도 계속 연락을 이어 가요.",
      "여행지에서도 일행과 떨어지지 않고 같은 데를 다녀요.",
      "사람이 많은 연말 모임에서 구석에 앉아 끝까지 남아 있어요.",
    ],
    [
      "친한 사람들과 돈을 쓸 때 가장 흥이 나는 사람이에요.",
      "수입이 몰려 들어오면 친구나 애인과 함께 쓰는 데 먼저 나눠요. 같이 쓴 기억이 남아야 돈이 제값을 했다고 느껴요.",
      "모임에서 크게 한턱을 내고 나면 다음 모임이 더 기다려져요.",
      "애인 선물도 친구 선물도 고르는 시간이 즐거워서 자주 사요.",
      "친구들과 여행 경비를 나누면 혼자 쓸 용돈은 따로 안 빼도 불안하지 않아요.",
      "돈이 몰렸다 비는 달에도 사람 만나는 횟수는 줄이지 않으려 해요.",
      "큰돈이 들어오면 가까운 사람들한테 제일 먼저 소식을 전해요.",
    ],
  ),
];

const E18: Pair = [
  set(
    [
      "You love your friends and your partner, but your mind only settles when you have time alone.",
      "You laugh easily beside someone close, then at some point you want to be alone. After that time, you come back even warmer.",
      "After weekends with your partner pile up, you want one weeknight to yourself.",
      "You read the friends' group chat and reply a long while later.",
      "The deeper the conversation you had, the longer you sit quietly at home afterward.",
      "On a trip, you're the one who suggests going separate ways for half a day.",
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
      "You say little, but you feel full only with someone by your side.",
      "Just sitting beside someone close and listening gets you through the week. When days alone stretch on, you sink easily.",
      "Even when weekends with your partner stack up, you call a friend over on weeknights too.",
      "In the friends' group chat, you reply as soon as you read.",
      "The deeper the conversation you had, the more you keep texting at home afterward.",
      "On a trip, you stay with the others and see the same places they do.",
      "At a crowded year-end party, you sit in the corner and stay to the very end.",
    ],
    [
      "You're happiest when you spend money with the people you're close to.",
      "When income piles up, you share it first by spending with friends or your partner. Only when there's a memory of spending together does the money feel well spent.",
      "After treating everyone at a get-together, you look forward to the next one even more.",
      "You enjoy picking gifts for your partner and friends so much that you buy often.",
      "When you split a trip with friends, you don't feel anxious without separate pocket money.",
      "Even in a month when money comes and goes, you try not to cut back on seeing people.",
      "When a big sum arrives, the first thing you do is tell the people close to you.",
    ],
  ),
];

// ───── 24. 축적-순환-만전-심화-조기 (A2: 1 지켜보다 들어감 / 2 먼저 움직임) ─────

const K24: Pair = [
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

const E24: Pair = [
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

// ───── 23. 축적-순환-만전-심화-만기 (A1: 1 혼자 있어야 충전 / 2 사람을 만나야 충전) ─────

const K23: Pair = [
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

const E23: Pair = [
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

// ───── 27. 축적-축적-속전-심화-만기 (A1: 1 혼자 있어야 충전 / 2 사람을 만나야 충전) ─────

const K27: Pair = [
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

const E27: Pair = [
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

// ───── 28. 축적-축적-속전-심화-조기 (A1: 1 혼자 있어야 충전 / 2 사람을 만나야 충전) ─────

const K28: Pair = [
  set(
    [
      "혼자 노는 법을 아주 많이 아는 사람이에요.",
      "방문을 닫고 책이나 퍼즐을 펴면 금세 다른 세상이에요. 누가 부르면 대답은 하는데 한참 뒤에야 나와요.",
      "쉬는 시간에 교실에 남아서 그림을 그리던 쪽이에요.",
      "밥을 같이 먹자는 말에 이미 먹었다고 한 적이 있어요.",
      "도착했다고 바로 들어가지 않고 건물을 한 바퀴 돌아요.",
      "산책할 때는 아는 사람이 적은 길로 가요.",
      "꼭 필요한 말만 적은 쪽지를 책상에 남겨요.",
    ],
    [
      "아무도 모르게 저금통을 꽉 채워 놓는 사람이에요.",
      "한 가지에만 돈을 쓰고 나머지는 손도 안 대요. 쓸 일이 별로 없어서 모으려고 애쓰지 않아도 모여요.",
      "혼자 하는 놀이는 대부분 돈이 안 들어요.",
      "이미 있는 책을 다시 읽느라 새 책은 잘 안 사요.",
      "가계부에 나만 아는 표시로 적어 놔요.",
      "선물로 돈을 받으면 어디에 쓸지 말하지 않고 넣어 둬요.",
      "친구들이 다 산 물건도 나한테 필요 없으면 안 사요.",
    ],
  ),
  set(
    [
      "낯을 가리면서도 친한 친구 옆에는 꼭 붙어 있는 사람이에요.",
      "여럿 앞에서는 말이 없는데 단짝 앞에서는 수다쟁이가 돼요. 그 친구를 만난 날은 피곤했던 것도 잊어버려요.",
      "쉬는 시간마다 옆 반 친구를 만나러 가던 쪽이에요.",
      "밥은 말이 없더라도 누구와 같이 먹어야 맛있어요.",
      "도착하면 아는 얼굴부터 찾아서 그 옆에 앉아요.",
      "산책하자고 부르면 자다가도 일어나서 나가요.",
      "하고 싶은 말이 있으면 친구 귀에 대고 작게 말해요.",
    ],
    [
      "친한 사람이 모은다고 하면 옆에서 조용히 따라 모으는 사람이에요.",
      "단짝과 같은 날 저금통을 사서 누가 먼저 채우나 보기로 했어요. 혼자였으면 벌써 뜯었을 저금통이 아직 그대로예요.",
      "과자는 둘이 하나를 사서 나눠 먹어요.",
      "친구가 싸게 사는 곳을 알려 주면 거기서만 사요.",
      "저금한 돈을 헐려다가 같이 모으는 사람 얼굴이 떠올라요.",
      "가족과 같이 쓰는 통장에 매달 내 몫을 넣어요.",
      "친구 생일 선물값은 석 달 전부터 따로 떼어 놔요.",
    ],
  ),
];

const E28: Pair = [
  set(
    [
      "You know a great many ways to have fun alone.",
      "Close the door, open a book or a puzzle, and you're in another world. If someone calls, you answer but come out much later.",
      "You were the one who stayed in the classroom at recess to draw.",
      "You've told someone you already ate when they asked you to join them.",
      "When you arrive, you circle the building once before you go in.",
      "For a walk, you take the path where you'll meet the fewest people you know.",
      "You leave notes on the desk with only the words that are needed.",
    ],
    [
      "You fill a piggy bank to the brim without anyone knowing.",
      "You spend on just one thing and never touch the rest. There's so little you need that it adds up without trying.",
      "Most of the things you do for fun alone cost nothing.",
      "You reread the books you have, so you seldom buy a new one.",
      "Your account book is written in marks only you understand.",
      "When you're given money as a gift, you put it away without saying what it's for.",
      "Even if all your friends bought one, you skip it if you don't need it.",
    ],
  ),
  set(
    [
      "You're shy with strangers but always right beside your close friend.",
      "You're silent in a group and a chatterbox with your best friend. On a day you see them, you forget you were ever tired.",
      "You were the one who went to see a friend in the next classroom at every recess.",
      "Food tastes better with someone there, even if nobody talks.",
      "When you arrive, you look for a face you know and sit next to it.",
      "If someone calls you out for a walk, you'll get up from a nap to go.",
      "When you have something to say, you whisper it in your friend's ear.",
    ],
    [
      "When someone close starts saving, you quietly start too.",
      "You and your best friend bought piggy banks on the same day to see who'd fill one first. Alone you'd have broken into yours by now, but it's still whole.",
      "The two of you buy one snack and split it.",
      "When a friend tells you where it's cheap, you shop only there.",
      "When you're about to dip into savings, you picture the person saving with you.",
      "You put your share into the family account every month.",
      "You start setting money aside for a friend's birthday three months ahead.",
    ],
  ),
];

// ───── 30. 축적-축적-만전-확장-조기 (A1: 1 혼자 있어야 충전 / 2 사람을 만나야 충전) ─────

const K30: Pair = [
  set(
    [
      "하루 일과가 끝나면 혼자 문을 닫아야 힘이 차는 사람이에요.",
      "낮에 사람들과 일한 만큼 저녁에는 연락을 줄여요. 조용한 저녁을 보내야 다음 날 다시 사람들 앞에 앉을 수 있어요.",
      "하루 종일 회의를 하고 나면 이어폰을 끼고 말 없이 걷고 싶어요.",
      "퇴근 후 회식 제안이 두 번 이어지면 한쪽은 정중히 빠져요.",
      "혼자 이것저것 찾아보다가 새벽이 된 적이 많아요.",
      "주말 약속이 연달아 잡히면 하루는 아무도 안 만나는 날로 비워 둬요.",
      "사무실에서 크게 웃고 난 날일수록 집에서는 말이 없어져요.",
    ],
    [
      "혼자 보내는 저녁이 많아서 돈이 저절로 남는 사람이에요.",
      "약속이 없는 주에는 장 본 돈 말고는 나가는 게 없어요. 남은 돈은 밤에 혼자 앉아서 저금 통장으로 옮겨요.",
      "무료 강의와 빌린 책으로 배우는 게 여러 개예요.",
      "돈을 어디에 얼마나 모았는지는 나만 알아요.",
      "값을 견줄 때는 점원 없이 혼자 천천히 봐요.",
      "모임 회비가 아까운 달에는 조용히 한 번 쉬어요.",
      "한 사람 몫만 요리해서 버리는 음식이 없어요.",
    ],
  ),
  set(
    [
      "조용히 앉아 있어도 사람들 속에 있을 때 힘이 나는 사람이에요.",
      "점심시간부터 퇴근 후 약속까지 사람이 이어져도 지치지 않아요. 혼자 야근하는 날엔 눈에 띄게 처져요.",
      "하루 종일 회의를 하고 나서도 퇴근길에 같이 걸을 사람을 찾아요.",
      "회식 제안이 두 번 이어져도 둘 다 간다고 해요.",
      "일 잘하는 사람이라는 말보다 같이 일하면 편하다는 말이 더 좋아요.",
      "주말 약속이 연달아 잡혀도 오히려 몸이 가벼워져요.",
      "새로 배울 게 생기면 여럿이 듣는 수업을 골라요.",
    ],
    [
      "사람들과 어울리면서 아끼는 법을 하나씩 배워 오는 사람이에요.",
      "친구 여럿과 돈을 모으면 혼자일 때보다 거르는 달이 적어요. 만나는 자리는 집이나 공원으로 잡아서 저금을 지켜요.",
      "묶음으로 산 물건은 이웃과 나눠 가져요.",
      "친구가 안 쓰는 물건을 받아 와서 잘 써요.",
      "같이 저금하는 친구들과 만기 날에 밥을 먹어요.",
      "모임 비용을 맡으면 십 원까지 맞춰서 나눠요.",
      "가족에게 모은 액수를 알려 주고 칭찬받는 걸 좋아해요.",
    ],
  ),
];

const E30: Pair = [
  set(
    [
      "You only recharge when you shut the door by yourself at the end of the day.",
      "The more you've worked with people in the daytime, the less you're in touch in the evening. A quiet evening is what lets you sit down with them again the next day.",
      "After a full day of meetings, you want to put in earphones and walk without a word.",
      "When a second after-work dinner is proposed in a row, you politely skip one.",
      "You've often looked up one thing after another alone until dawn.",
      "When weekend plans stack up, you keep one day completely free of people.",
      "The harder you laughed in the office, the quieter you are at home.",
    ],
    [
      "You spend so many evenings alone that money is left over by itself.",
      "In a week with no plans, nothing goes out except the groceries. At night, you sit down alone and move what's left into savings.",
      "You're learning several things from free lectures and borrowed books.",
      "Only you know how much you've saved and where.",
      "You compare prices slowly on your own, with no clerk around.",
      "In a month when club dues feel like a waste, you quietly sit one out.",
      "You cook for exactly one, so no food gets thrown away.",
    ],
  ),
  set(
    [
      "Even sitting quietly, you get your energy from being among people.",
      "People from lunch through to after-work plans don't tire you out. On a day you stay late alone, you visibly sag.",
      "After a full day of meetings, you still look for someone to walk home with.",
      "When a second after-work dinner is proposed in a row, you say yes to both.",
      "You'd rather hear that you're easy to work with than that you're good at your job.",
      "When weekend plans stack up, your body feels lighter instead of heavier.",
      "When there's something new to learn, you choose a class with other people in it.",
    ],
    [
      "You mix with people and come home with one more way to save.",
      "Saving with a few friends, you skip fewer months than you would alone. You meet at home or in the park so your savings stay put.",
      "When you buy in bulk, you share it out with the neighbors.",
      "You take things your friends don't use and get good wear out of them.",
      "On the day a savings plan ends, you have a meal with the friends who saved with you.",
      "Put in charge of a group's costs, you split them to the last cent.",
      "You like telling your family what you've saved and hearing well done.",
    ],
  ),
];

// ───── 29. 축적-축적-만전-확장-만기 (A1: 1 혼자 있어야 충전 / 2 사람을 만나야 충전) ─────

const K29: Pair = [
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

const E29: Pair = [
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

// ───── 25. 축적-축적-속전-확장-만기 (A2: 1 지켜보다 들어감 / 2 먼저 움직임) ─────

const K25: Pair = [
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

const E25: Pair = [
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

// ───── 22. 축적-순환-만전-확장-조기 (C2: 1 갈등을 피함 / 2 갈등을 마주함) ─────

const K22: Pair = [
  set(
    [
      "싸울 것 같으면 슬그머니 자리를 비우는 사람이에요.",
      "서운한 일이 있어도 괜찮다고 말하고 방에 들어가요. 며칠 지나면 정말 괜찮아져서 말할 때를 놓쳐요.",
      "애인이 화난 것 같으면 좋아하는 간식부터 사 와요.",
      "단체 대화방에서 말다툼이 나면 휴대폰을 덮어 둬요.",
      "거절해야 할 때는 바쁘다는 말로 돌려서 해요.",
      "식구들이 언성을 높이면 산책을 나가요.",
      "친구 둘이 다투면 둘 다한테 맞다고 해 줘요.",
    ],
    [
      "돈 얘기로 얼굴 붉히느니 조금 손해 보는 사람이에요.",
      "받을 돈이 늦어져도 재촉하는 문자를 썼다가 지워요. 그러다 들어온 돈은 공돈 같아서 금방 써 버려요.",
      "밥값을 나눌 때 계산이 안 맞으면 내가 더 내요.",
      "식당에서 주문이 잘못 나와도 그냥 먹어요.",
      "값을 깎아 달라는 말을 못 해서 부르는 대로 내요.",
      "같이 사는 사람과 생활비 얘기를 자꾸 다음 주로 미뤄요.",
      "친구가 권한 모임 회비를 거절 못 해서 몇 달을 냈어요.",
    ],
  ),
  set(
    [
      "조용한 목소리로 할 말은 꼭 하는 사람이에요.",
      "서운한 일이 있으면 그 주 안에 얘기 좀 하자고 해요. 큰소리를 내지 않는데도 듣는 사람이 자세를 고쳐 앉아요.",
      "애인이 화난 것 같으면 뭐 때문인지 바로 물어봐요.",
      "대화방에서 오해가 생기면 전화를 걸어서 풀어요.",
      "거절해야 할 때는 못 한다고 첫마디에 말해요.",
      "식구들이 언성을 높이면 가운데 앉아서 한 사람씩 말하게 해요.",
      "친구가 잘못했다고 생각하면 둘만 있을 때 말해 줘요.",
    ],
    [
      "돈 얘기일수록 얼굴을 보고 하는 사람이에요.",
      "받을 돈이 늦어지면 날짜를 정해 달라고 해요. 제때 들어온 돈으로 사고 싶던 걸 마음 편히 사요.",
      "밥값을 나눌 때 계산이 틀리면 그 자리에서 다시 해요.",
      "주문한 것과 다른 게 나오면 조용히 직원을 불러요.",
      "일을 맡기 전에 얼마를 받는지부터 물어봐요.",
      "같이 사는 사람과 한 달에 한 번 생활비 얘기를 해요.",
      "안 쓰는 회비는 총무에게 말하고 그달에 끊어요.",
    ],
  ),
];

const E22: Pair = [
  set(
    [
      "When a fight seems to be coming, you quietly slip out.",
      "Even when you're hurt, you say it's okay and go to your room. After a few days it really is okay, and the time to bring it up has passed.",
      "If your partner seems mad, you start by bringing home their favorite snack.",
      "When an argument breaks out in a group chat, you put your phone face down.",
      "When you need to refuse, you get around it by saying you're busy.",
      "When voices rise at home, you go out for a walk.",
      "When two friends fight, you tell them both they're right.",
    ],
    [
      "You'd rather lose a little than have an ugly talk about money.",
      "When someone is late paying you, you write a reminder and then delete it. Once the money does come, it feels like a windfall and you spend it fast.",
      "If the split on a dinner bill doesn't add up, you cover the gap.",
      "When the restaurant brings the wrong dish, you just eat it.",
      "You can't bring yourself to ask for a discount, so you pay what they say.",
      "You keep pushing the talk about living costs to next week.",
      "You couldn't say no to a friend's club, so you paid the dues for months.",
    ],
  ),
  set(
    [
      "In a quiet voice, you always say what needs to be said.",
      "When you're hurt, you ask to talk before the week is out. You never raise your voice, yet the other person sits up straight.",
      "If your partner seems mad, you ask right away what it's about.",
      "When a chat leads to a misunderstanding, you pick up the phone and clear it up.",
      "When you need to refuse, you say you can't in your very first sentence.",
      "When voices rise at home, you sit in the middle and have people talk one at a time.",
      "If you think a friend was wrong, you tell them when it's just the two of you.",
    ],
    [
      "The more it's about money, the more you want to talk face to face.",
      "When someone is late paying you, you ask them to name a date. With money that arrives on time, you buy what you wanted with an easy mind.",
      "If the split on a dinner bill is off, you redo it right at the table.",
      "When you get something you didn't order, you quietly call the server over.",
      "Before you take on a job, you ask what it pays.",
      "Once a month, you sit down with whoever you live with and talk about living costs.",
      "When you stop using a membership, you tell them and end it that month.",
    ],
  ),
];

// ───── 31. 축적-축적-만전-심화-만기 (C3: 1 오래 이어 감 / 2 짧고 강하게) ─────

const K31: Pair = [
  set(
    [
      "한 사람을 아주 오래 좋아하는 사람이에요.",
      "연애를 시작하면 몇 해는 훌쩍 지나가요. 둘이 가는 식당도 앉는 자리도 거의 정해져 있어요.",
      "말없이 나란히 앉아 있는 저녁을 제일 좋아해요.",
      "처음 받은 편지를 아직 서랍에 넣어 뒀어요.",
      "기념일보다 매일 하는 안부 전화를 더 챙겨요.",
      "연락이 끊겼던 옛 친구와도 어제 본 것처럼 얘기해요.",
      "좋아하는 가수가 십 년 넘게 안 바뀌었어요.",
    ],
    [
      "적은 돈을 아주 오래 모으는 사람이에요.",
      "처음 만든 통장을 아직도 써요. 중간에 한 번도 안 깨서 언제 시작했는지 가물가물해요.",
      "물건을 살 때 십 년 뒤에도 쓸지 생각해 봐요.",
      "애인과 같이 모으는 통장에는 둘 다 손을 안 대요.",
      "가전은 고장 날 때까지 쓰고 고쳐서 또 써요.",
      "단골 미용실도 단골 세탁소도 바꾼 적이 없어요.",
      "선물은 오래 쓸 수 있는 걸로 하나만 사요.",
    ],
  ),
  set(
    [
      "한번 빠지면 그 사람 생각만 하는 사람이에요.",
      "겉은 덤덤한데 속은 하루 종일 들떠 있어요. 몇 달을 그렇게 뜨겁게 보내고 나면 혼자 조용히 식어요.",
      "좋아하는 사람이 생기면 잠이 확 줄어요.",
      "짧게 만난 사람인데도 몇 년째 기억나는 이름이 있어요.",
      "매일 하는 전화보다 한 번 만날 때 온종일 같이 있는 게 좋아요.",
      "끝난 사이는 사진까지 그날 다 지워요.",
      "노래 하나에 꽂히면 그 주 내내 그것만 들어요.",
    ],
    [
      "마음먹은 석 달 동안 무섭게 모으는 사람이에요.",
      "목표가 생기면 커피도 끊고 약속도 끊어요. 금액을 채우고 나면 다음 목표가 생길 때까지 저금이 멈춰요.",
      "모으는 기간을 짧게 잡아야 끝까지 가요.",
      "좋아하는 사람 선물 때문에 한 달 내내 도시락을 쌌어요.",
      "새 취미에 필요한 돈을 한 계절 만에 다 모았어요.",
      "식은 취미의 장비는 바로 팔아서 저금해요.",
      "만기가 긴 적금은 들어 놓고 자꾸 날짜를 세요.",
    ],
  ),
];

const E31: Pair = [
  set(
    [
      "You love one person for a very long time.",
      "Once you start dating someone, years slip by. The two of you have your restaurant and even your table.",
      "Your favorite evenings are the ones spent side by side without talking.",
      "The first letter you ever got from them is still in your drawer.",
      "You care more about the daily call than about anniversaries.",
      "Even with an old friend you lost touch with, you talk as if you met yesterday.",
      "Your favorite singer hasn't changed in over ten years.",
    ],
    [
      "You save small amounts for a very long time.",
      "You still use the first account you ever opened. You've never once broken into it, so you barely recall when it began.",
      "Before you buy something, you ask if you'll still use it in ten years.",
      "Neither you nor your partner touches the account you save in together.",
      "You run an appliance until it breaks, then fix it and use it some more.",
      "You've never switched hairdressers or dry cleaners.",
      "For a gift, you buy just one thing, something that will last.",
    ],
  ),
  set(
    [
      "Once you fall for someone, they're all you think about.",
      "You look calm, but inside you're giddy all day long. After a few months at that heat, you cool down quietly on your own.",
      "When you start to like someone, you suddenly sleep much less.",
      "There's someone you saw only briefly whose name you still remember years later.",
      "You'd rather spend one whole day together than talk on the phone every night.",
      "When it's over, you delete everything that day, photos included.",
      "When a song grabs you, it's all you play that week.",
    ],
    [
      "For the three months you set your mind to it, you save like crazy.",
      "With a goal in sight, you give up coffee and going out. Once you hit the number, you stop saving until the next goal turns up.",
      "You only make it to the end if the saving period is short.",
      "You once packed lunch for a whole month to buy a present for someone you liked.",
      "You saved up everything a new hobby needed in a single season.",
      "When a hobby goes cold, you sell the gear right away and bank the money.",
      "If you sign up for a long savings plan, you keep counting the days left.",
    ],
  ),
];

// ───── 32. 축적-축적-만전-심화-조기 (C1: 1 천천히 마음을 엶 / 2 마음이 가면 바로 다가감) ─────

const K32: Pair = [
  set(
    [
      "좋아하게 되기까지 시간이 한참 걸리는 사람이에요.",
      "처음 몇 달은 그냥 아는 사람으로 지내요. 어느 날 문득 그 사람을 기다리고 있는 나를 보고 알아차려요.",
      "소개받은 자리에서는 다음에 또 보자는 말을 아껴요.",
      "집에 누구를 초대하기까지 일 년쯤 걸려요.",
      "별명으로 부르는 사이가 되면 그때부터 장난을 쳐요.",
      "상대가 너무 빨리 다가오면 답장이 느려져요.",
      "어릴 때 이야기는 정말 친해진 다음에 꺼내요.",
    ],
    [
      "새로 나온 것에는 지갑을 천천히 여는 사람이에요.",
      "처음 가는 가게에서는 제일 작은 것 하나만 사 봐요. 몇 번 써 보고 믿음이 가면 그 집 물건만 사요.",
      "친해지기 전에는 돈 이야기를 꺼내지 않아요.",
      "새 은행을 쓸 때는 적은 돈만 넣고 몇 달을 봐요.",
      "남이 좋다고 한 물건도 한 철 지나서 사요.",
      "선물은 상대를 오래 보고 나서 꼭 맞는 걸 골라요.",
      "연애 초반에는 비싼 선물을 주고받는 게 부담스러워요.",
    ],
  ),
  set(
    [
      "조용하다가도 좋아하는 사람 앞에서는 먼저 말을 거는 사람이에요.",
      "마음이 가면 며칠을 못 참고 밥 먹자고 해요. 평소 말수를 아는 친구들은 그 얘기를 듣고 깜짝 놀라요.",
      "마음에 드는 사람한테는 처음 본 날 연락처를 물어봐요.",
      "새로 사귄 친구를 그 주에 집으로 불러요.",
      "좋아한다는 말을 돌려서 하지 못해요.",
      "답장이 늦게 와도 먼저 한 번 더 보내요.",
      "만난 지 며칠 안 된 사람에게 어릴 때 이야기를 해요.",
    ],
    [
      "평소엔 아끼다가 좋아하는 사람 앞에서만 통이 커지는 사람이에요.",
      "나한테 쓸 때는 싼 걸 찾으면서 그 사람 것은 좋은 걸 사요. 저금은 그대로 두고 내 용돈을 줄여서 메워요.",
      "마음에 드는 물건은 처음 본 날 사고 오래 써요.",
      "사귄 지 얼마 안 돼서 같이 모으자고 말해 봤어요.",
      "선물을 사 놓고 기념일까지 못 기다려서 미리 줘요.",
      "첫 만남의 밥값은 내가 내고 싶어서 지갑을 먼저 꺼내요.",
      "좋아하는 사람이 다니는 가게에 나도 단골이 됐어요.",
    ],
  ),
];

const E32: Pair = [
  set(
    [
      "It takes you quite a while to come to like someone.",
      "For the first few months, they're just someone you know. Then one day you catch yourself waiting for them, and it hits you.",
      "When you're set up with someone, you're slow to say let's meet again.",
      "It takes about a year before you invite anyone to your place.",
      "Once you're on nickname terms, that's when you start joking around.",
      "If someone comes on too fast, your replies slow down.",
      "You bring up your childhood only after you've become truly close.",
    ],
    [
      "You're slow to open your wallet for anything new.",
      "At a shop you've never been to, you buy just the smallest thing. If you trust it after a few uses, you buy only from them.",
      "You don't bring up money until you know someone well.",
      "With a new bank, you put in a little and watch for a few months.",
      "Even when others rave about something, you buy it a season later.",
      "You pick a gift that fits exactly, after knowing the person a long time.",
      "Early in a relationship, trading expensive presents makes you uneasy.",
    ],
  ),
  set(
    [
      "You're quiet, but with someone you like you're the first to speak.",
      "When you're drawn to someone, you can't last more than a few days before asking them to dinner. Friends who know how little you talk are amazed to hear it.",
      "If you like someone, you ask for their number the day you meet.",
      "You have a new friend over to your place that same week.",
      "You can't say I like you in a roundabout way.",
      "Even if their reply is slow, you send one more message first.",
      "You tell childhood stories to someone you met only days ago.",
    ],
    [
      "You're careful with money, except around someone you like.",
      "You look for the cheap one for yourself and the nice one for them. You leave your savings alone and make up for it out of your own spending money.",
      "When you love a thing, you buy it the day you see it and use it for years.",
      "You once suggested saving together when you'd only just started dating.",
      "You buy a present and can't wait for the day, so you hand it over early.",
      "You want to pay on a first date, so your wallet is out before theirs.",
      "You became a regular at a shop because someone you like goes there.",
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
    "축적-축적-속전-심화-만기": K27,
    "축적-축적-속전-심화-조기": K28,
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
    "축적-축적-속전-심화-만기": E27,
    "축적-축적-속전-심화-조기": E28,
    "축적-축적-만전-확장-만기": E29,
    "축적-축적-만전-확장-조기": E30,
    "축적-축적-만전-심화-만기": E31,
    "축적-축적-만전-심화-조기": E32,
  },
};
