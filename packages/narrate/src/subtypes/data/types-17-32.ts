/**
 * 유형 키 뒤 열여섯 개(`TYPE_KEYS` 의 16~31번) 가운데 나눌 수 있는 대유형의 세부형 문장 자료.
 * 로캘마다 유형 키 하나에 세부형 1·2 문장 묶음을 차례로 둔다.
 * 나눌 수 없는 대유형(`축적-순환-만전-심화-조기`·`축적-축적-속전-심화-조기`)에는 자료를 두지 않는다.
 * 세부형 1 은 가르는 소축 값이 낮은 쪽, 2 는 높은 쪽이다(`SUBTYPE_SPEC`).
 * 목록은 slot 순이다. 0 은 제목줄, 1 은 설명, 2~6 은 짚을 점이다.
 */

import type { TypeKey } from "@crossfate/axes";

import type { NarrateLocale } from "../../timing";
import type { SubtypeSentenceSet } from "../subtype-sentences";

export const SUBTYPE_SENTENCES_17_32: Readonly<
  Record<NarrateLocale, Readonly<Partial<Record<TypeKey, readonly [SubtypeSentenceSet, SubtypeSentenceSet]>>>>
> = {
  ko: {
    // 가르는 소축 A1(낮은 쪽이 혼자 충전하는 쪽). 직장·회식 장면.
    "축적-순환-속전-확장-만기": [
      {
        personality: [
          "회식 자리에서 제일 먼저 집에 갈 방법을 찾는 사람이에요.",
          "자리에는 끝까지 앉아 있는데 마음은 벌써 현관에 가 있어요. 다음 날 아침 한 줄 안부에는 오히려 길게 답해요.",
          "점심은 혼자 먹는 날이 하루는 있어야 오후를 버텨요.",
          "단체 대화방에서는 읽기만 하고 따로 온 메시지에만 답해요.",
          "회의에서 하고 싶던 말을 퇴근길에야 정리해 낼 때가 많아요.",
          "팀 행사가 이어지는 주에는 금요일 저녁 약속을 일부러 비워 둬요.",
          "동료가 이름을 먼저 외워 불러 주면 낯을 풀기까지 시간이 훨씬 줄어요.",
        ],
        wealth: [
          "사람 만날 일이 적은데도 통장은 이상하게 빨리 비는 편이에요.",
          "회식비는 아끼는데 택배 상자는 매주 와요. 혼자 있는 시간에 쓰는 돈이 모이면 생각보다 커요.",
          "밤에 휴대폰으로 장바구니를 채우고 아침에 결제했는지 확인하는 일이 있어요.",
          "월급날 이틀 뒤에 이미 구독료와 할부가 빠져나가 있어요.",
          "부업은 번역이나 글쓰기처럼 혼자 하는 일이 벌이가 돼요.",
          "수당이 크게 들어온 달에는 취미 장비부터 사고 나서 후회해요.",
          "자동이체 날짜를 월급날 바로 다음 날로 모아 두면 한 달이 편해져요.",
        ],
      },
      {
        personality: [
          "사람 많은 자리도 버티고 마지막 한 시간쯤은 즐기는 사람이에요.",
          "회식에서 말수는 적어도 옆자리 한 사람과는 꽤 오래 얘기해요. 집에 와서야 피곤이 한꺼번에 몰려와요.",
          "아는 얼굴이 두세 명만 있어도 회식 분위기에 금방 섞여요.",
          "한 사람과 길게 얘기하는 자리라면 시간 가는 줄 몰라요.",
          "발표가 끝나고 나면 뒤풀이에 한 번쯤은 남아 있어요.",
          "새 팀에 오면 첫 주만 조용하고 셋째 주쯤엔 농담도 던져요.",
          "사람 만난 날은 집에서 한 시간만 멍하니 있으면 다시 괜찮아져요.",
        ],
        wealth: [
          "벌이가 들쭉날쭉한 달에도 사람 만나는 데 쓰는 돈은 줄이지 못해요.",
          "회식과 모임에 쓰는 돈이 통장을 가장 크게 흔들어요. 한턱낸 달이 지나면 한동안 뜸하게 살아요.",
          "친구 생일이 몰린 달에는 선물값만으로 월급 일부가 사라져요.",
          "회식 2차 계산을 맡았다가 다음 주 점심을 도시락으로 때운 적이 있어요.",
          "동료와 같이 하는 소소한 부업이 혼자 할 때보다 꾸준히 이어져요.",
          "모임 회비를 한 번에 모아서 정산하면 새는 돈이 눈에 띄게 줄어요.",
          "한 달에 모임에 쓸 상한을 정해 두면 월말이 훨씬 가벼워요.",
        ],
      },
    ],
    // 가르는 소축 A1. 동창·동호회 모임 장면.
    "축적-순환-속전-확장-조기": [
      {
        personality: [
          "동창 모임 알림이 뜨면 가기 전부터 마음이 무거워지는 사람이에요.",
          "막상 가면 반가운 얼굴도 있는데 두 시간이 지나면 말수가 확 줄어요. 돌아오는 길에는 이어폰부터 꽂아요.",
          "동호회 단체 사진에서는 늘 가장자리 한 칸을 찾아 서요.",
          "처음 가는 모임은 도착 십 분 전에 근처를 한 바퀴 돌고 들어가요.",
          "대화가 한꺼번에 오가면 한 마디도 못 끼고 듣기만 하다 끝나요.",
          "모임 다음 날은 아무 약속도 없어야 마음이 놓여요.",
          "소수 정예로 만나는 모임이라야 마음에 있는 말을 꺼내요.",
        ],
        wealth: [
          "평소에는 거의 안 쓰다가 한 번 쓸 때 금액이 커지는 사람이에요.",
          "한 달 내내 점심을 도시락으로 때워도 마음에 든 장비는 일시불로 질러요. 그 뒤 한동안은 통장을 열어 보기도 싫어해요.",
          "택배를 뜯고 영수증을 접어 서랍에 넣어 두는 버릇이 있어요.",
          "세일 마지막 날까지 고민하다 끝내 한꺼번에 사는 일이 많아요.",
          "강의나 수업을 결제할 때 여러 개를 묶어서 사요.",
          "상여금이 들어온 주에 큰 지출이 몰려서 다음 달 초가 빠듯해져요.",
          "큰 지출 전에 이틀만 기다려 보면 살 것과 안 살 것이 선명하게 나뉘어요.",
        ],
      },
      {
        personality: [
          "처음에는 낯을 가려도 한 달만 지나면 모임의 단골이 되는 사람이에요.",
          "첫 모임에서는 구석에 앉아도 두 번째부터 먼저 인사를 건네요. 사람이 익으면 의외로 말이 많아져요.",
          "같은 동호회에 오래 나가면 총무 일을 맡게 되는 일이 있어요.",
          "아는 얼굴이 하나만 있어도 처음 간 자리가 훨씬 편해져요.",
          "모임이 끝나고 둘이 남아서 얘기하는 시간이 제일 길어요.",
          "단체방은 조용해도 직접 만나면 농담이 늘어요.",
          "새 모임에 나가기 전에는 약속 하루 전부터 마음을 먹어 두어야 해요.",
        ],
        wealth: [
          "사람 챙기느라 쓴 돈이 한 달 끝에 크게 보이는 사람이에요.",
          "동기 모임과 경조사가 겹치는 달에는 쓴 돈의 절반이 사람 몫이에요. 그 달을 지나면 한동안 지갑을 닫고 살아요.",
          "후배 밥을 사 주고 나서 영수증을 보면 한숨이 나와요.",
          "단체로 걷는 회비가 있으면 늘 먼저 내고 나중에 받아요.",
          "모임 장소로 정한 가게가 비싸도 말을 못 꺼내고 따라가요.",
          "모임 달력을 미리 보고 그달 예산을 짜면 새는 돈이 줄어요.",
          "정산 앱에 받을 돈을 바로 적어 두면 덜 아까워요.",
        ],
      },
    ],
    // 가르는 소축 A1. 가족·명절 장면.
    "축적-순환-속전-심화-만기": [
      {
        personality: [
          "가족 모임이 길어지면 슬그머니 방 안으로 들어가는 사람이에요.",
          "명절에는 친척 얼굴을 다 반기고 나서 혼자 산책할 시간을 따로 만들어요. 그 십 분이 없으면 이튿날 몸살이 와요.",
          "친척 안부 질문이 쏟아지면 대답은 짧아지고 표정은 굳어요.",
          "가족 단체방에는 이모티콘으로만 대답해요.",
          "집에 손님이 오면 인사만 하고 방에서 쉬다가 밥때에 나가요.",
          "부모님과 둘이 있을 때만 하고 싶은 얘기가 술술 나와요.",
          "명절 연휴 중 하루는 아무 일정도 없어야 남은 날을 버텨요.",
        ],
        wealth: [
          "큰 집안 행사가 돌아올 때마다 통장이 휘청하는 사람이에요.",
          "용돈과 선물 값은 그달 형편대로 쓰고 나중에 모자란 걸 알아요. 한 번 크게 쓰면 다음 달은 아끼며 살아요.",
          "명절 한 달 전에 경조사비 달력을 처음 열어 봐요.",
          "부모님 생신 선물을 고르다 며칠 만에 예산을 훌쩍 넘겨요.",
          "가족 여행비를 혼자 먼저 결제하고 정산은 한참 뒤에 받아요.",
          "집안 행사용 통장을 따로 만들어 두면 불안이 눈에 띄게 줄어요.",
          "한 해 집안 지출을 미리 적어 두면 그 달에 놀라지 않아요.",
        ],
      },
      {
        personality: [
          "집안 행사에서는 말이 적어도 챙기는 일을 은근히 도맡는 사람이에요.",
          "분위기를 이끌지는 않아도 부엌과 거실을 오가며 필요한 걸 먼저 알아채요. 조카나 어른과는 의외로 이야기가 길어져요.",
          "친척 어른 앞에서도 한 사람과 마주 앉으면 꽤 편하게 말해요.",
          "가족 사진을 찍을 때는 뒷줄이 아니라 아이 옆에 서요.",
          "명절 음식을 준비하며 나누는 대화가 제일 좋아요.",
          "연휴 마지막 날 저녁에야 집이 조용해졌다는 걸 실감해요.",
          "가까운 가족에게는 속 얘기를 먼저 꺼낼 때도 있어요.",
        ],
        wealth: [
          "가족에게 쓰는 돈이 늘 일정하게 나가는 사람이에요.",
          "부모님 용돈과 조카 선물처럼 정해진 가족 지출은 거르지 않아요. 그래서 남는 돈의 크기가 한 해 내내 비슷해요.",
          "월급날 부모님 계좌로 보내는 돈부터 먼저 이체해요.",
          "가족 모임 식사비를 나눠 내자는 말을 못 꺼내고 자주 계산해요.",
          "형제와 같이 내는 부모님 선물은 정산 앱 없이도 알아서 맞춰요.",
          "가족 지출만 따로 정리하면 개인 돈이 얼마인지 보여요.",
          "큰 행사 직후에는 한 달간 외식을 끊고 균형을 맞춰요.",
        ],
      },
    ],
    // 가르는 소축 A1. 메신저·연락 장면.
    "축적-순환-속전-심화-조기": [
      {
        personality: [
          "답장을 쓰기 전에 머릿속에서 세 번은 고쳐 쓰는 사람이에요.",
          "읽음 표시가 뜬 뒤 하루가 지나서야 긴 답을 보내기도 해요. 전화벨이 울리면 먼저 문자로 용건을 물어봐요.",
          "음성 메시지를 받으면 듣기 전에 숨부터 고르게 돼요.",
          "SNS 에는 올리는 일보다 남의 글을 조용히 읽는 날이 훨씬 많아요.",
          "초대받은 단체방은 알림을 끈 채로 몇 달씩 지내요.",
          "생일 축하 메시지에는 한 사람씩 따로 답장을 써서 보내요.",
          "영상 통화보다 글로 주고받는 대화가 훨씬 편해요.",
        ],
        wealth: [
          "작은 결제가 쌓이는 줄 모르고 지내다 월말에 놀라는 사람이에요.",
          "구독 서비스와 앱 내 결제가 하나씩 늘어서 어느새 매달 정해진 몫이 빠져나가요. 쓰는 만큼 만족하는지는 한참 뒤에야 따져 봐요.",
          "해지하려던 무료 체험이 유료로 넘어가 있는 일이 한두 번이 아니에요.",
          "간편결제 앱 잔액이 어디로 새는지 내역을 열어 보면 놀라요.",
          "분기에 한 번 구독 목록을 훑어서 안 쓰는 것부터 끊으면 한 달 치 밥값이 남아요.",
          "큰돈 쓸 일이 없는 달에도 자잘한 결제로 예산의 반이 사라져요.",
          "월급이 들어오면 구독료 합계부터 따로 적어 둬요.",
        ],
      },
      {
        personality: [
          "연락이 뜸해도 마음은 꾸준히 가 있는 사람이에요.",
          "먼저 연락은 잘 못 해도 안부가 오면 반갑게 길게 답해요. 몇 달 만에 만나도 어제 본 듯이 말을 이어 가요.",
          "친한 친구에게는 하루에도 몇 번씩 사진과 농담을 보내요.",
          "단체방에서는 조용해도 개인 메시지로 가까운 사람 몇 명과는 매일 얘기해요.",
          "전화는 부담스러워해도 한번 연결되면 한 시간을 훌쩍 넘겨요.",
          "연락처에 저장된 사람은 많아도 먼저 연락하는 사람은 다섯 손가락 안이에요.",
          "답장이 늦은 날은 속으로 미안해서 이튿날 두 배로 길게 보내요.",
        ],
        wealth: [
          "마음 가는 사람에게 보내는 돈이 한 번에 커지는 사람이에요.",
          "평소에는 말이 적어도 가까운 사람의 일이라면 선물이나 송금을 먼저 해요. 그렇게 쓴 달에는 다음 지출을 한참 미뤄요.",
          "친구에게 받은 기프티콘의 답례는 늘 받은 것보다 크게 돌려줘요.",
          "생일을 앞두고 장바구니에 선물을 담아 놓고 오래 고민해요.",
          "온라인 모임 후원이나 응원 결제는 망설임 없이 해요.",
          "보낼 금액부터 정하고 메시지를 쓰는 습관이 있으면 덜 후회해요.",
          "가까운 사람 몫으로 쓰는 돈을 월 한도로 묶어 두면 마음이 편해요.",
        ],
      },
    ],
    // 가르는 소축 E1(낮은 쪽이 자리를 일찍 잡는 쪽). 나이·시기 장면.
    "축적-순환-만전-확장-만기": [
      {
        personality: [
          "일찍 마음을 정하고 오래 한 길을 가는 사람이에요.",
          "스물 중반에 이미 할 일의 방향을 잡고 혼자 조용히 쌓아 와요. 주변이 흔들어도 정한 길은 쉽게 바꾸지 않아요.",
          "서른 앞뒤로 자기 분야에서 이름이 알려졌다는 말을 들어요.",
          "학교 다닐 때부터 혼자 하는 공부나 작업에 시간을 많이 썼어요.",
          "또래보다 일찍 집안일이나 직장 일을 맡아 어른 대접을 받았어요.",
          "일이 빨리 풀린 뒤 한동안은 오히려 멈춘 것 같은 시기도 와요.",
          "새로운 도전보다 이미 해 온 일을 깊게 파는 쪽이 마음 편해요.",
        ],
        wealth: [
          "일찍부터 벌어 온 돈이 의외로 손에 남아 있지 않은 사람이에요.",
          "첫 월급부터 꾸준히 들어온 돈이 크고 작은 지출로 모두 빠져나갔어요. 그래서 서른 즈음에야 통장을 처음 정리해 봐요.",
          "일찍 자리 잡은 덕에 한 번에 큰돈을 쓰는 것이 익숙해요.",
          "서른 전에 산 비싼 물건이 아직도 서랍 속에 있어요.",
          "또래보다 번 기간이 길어서 줄일 수 있는 지출도 많이 눈에 띄어요.",
          "수입이 늘어도 고정비가 같이 늘어서 남는 돈이 비슷해요.",
          "연봉이 오를 때마다 늘어난 돈의 절반은 바로 따로 옮겨 둬요.",
        ],
      },
      {
        personality: [
          "속도는 느려도 마흔 즈음 단단하게 자리 잡는 사람이에요.",
          "이십 대에는 조용히 준비만 하다 뒤늦게 길이 열려요. 서두르는 사람들 옆에서 흔들려도 자기 속도를 지켜요.",
          "친구들이 먼저 자리 잡는 걸 보며 속으로 오래 비교한 적이 있어요.",
          "사십 대에 들어서야 하고 싶은 일이 또렷해졌다고 말해요.",
          "오래 묵혀 둔 취미가 나이 들어 일이 되는 경우가 있어요.",
          "일찍 포기했다면 지금의 자리는 없었을 거라는 생각을 해요.",
          "늦게 시작한 일에서는 어느 순간 또래를 앞질러요.",
        ],
        wealth: [
          "돈이 늦게 오지만 한번 오면 크게 들어오는 사람이에요.",
          "이십 대에는 수입이 들쭉날쭉해서 늘 빠듯하게 지내요. 사십 대에 접어들면서 통장 숫자가 조금씩 달라져요.",
          "월급이 적던 시절에 아끼던 습관이 나중에 큰 힘이 돼요.",
          "또래가 집이나 차를 장만할 때 혼자 천천히 모으는 중이에요.",
          "벌이가 오르기 시작한 해에 큰 지출을 한꺼번에 하고 싶어져요.",
          "늦게 번 돈일수록 쓰는 법이 서툴러서 한 번쯤 크게 새요.",
          "수입이 오르는 해에는 쓰는 돈을 지난해에 맞춰 두면 훨씬 모여요.",
        ],
      },
    ],
    // 가르는 소축 A1(자르는 값 0). 여행·취미 장면.
    "축적-순환-만전-확장-조기": [
      {
        personality: [
          "여행도 취미도 혼자 할 때 제일 마음이 놓이는 사람이에요.",
          "일행이 있으면 일정을 맞추느라 지치고 혼자면 걷는 속도도 쉬는 시간도 마음대로예요. 사진 속에는 사람보다 풍경이 많아요.",
          "단체 여행 버스에서는 이어폰을 끼고 창밖만 봐요.",
          "새로 시작한 취미는 모임에 나가기 전에 영상으로 혼자 먼저 익혀요.",
          "숙소는 조용한 곳이 우선이고 위치는 그다음이에요.",
          "여행 중 하루는 아무 계획 없이 숙소에서 쉬는 날로 비워 둬요.",
          "여행지에서 말을 걸어 오는 사람이 반갑다가도 이십 분이 지나면 지쳐요.",
        ],
        wealth: [
          "혼자 즐기는 취미에 들어가는 돈이 조용히 커지는 사람이에요.",
          "재료비와 소모품이 하나씩 쌓여서 한 달 취미 비용이 월세 반을 넘기도 해요. 누구에게 보여 주려는 게 아니라서 줄일 이유를 못 찾아요.",
          "새 취미를 시작하면 입문용 세트부터 한꺼번에 주문해요.",
          "비행기표는 특가 알림이 뜨는 날 바로 끊고 일정은 나중에 맞춰요.",
          "혼자 가는 여행이라 숙소에는 아낌없이 쓰고 식비는 줄여요.",
          "취미 통장을 따로 두고 한 달에 정해 둔 만큼만 쓰면 죄책감이 줄어요.",
          "쓰다 만 장비를 한 번에 정리해 팔면 의외로 한 달 용돈이 돼요.",
        ],
      },
      {
        personality: [
          "혼자 있는 시간을 좋아하지만 여행에서 새 사람을 만나는 일도 즐기는 사람이에요.",
          "혼자 떠나도 게스트하우스 거실에서 누군가와 한두 시간은 이야기해요. 돌아올 때는 연락처가 몇 개 늘어 있어요.",
          "동호회에서 처음 만난 사람과도 한 시간만 같이 하면 말이 트여요.",
          "여행 일정의 절반은 계획대로 두고 절반은 만난 사람 얘기에 맞춰 바꿔요.",
          "취미 모임에서 장비 이야기가 나오면 갑자기 말이 많아져요.",
          "단체 사진을 찍자고 하면 마다하지 않고 가운데쯤 서요.",
          "여행 마지막 날 저녁에는 함께 다닌 사람과 오래 인사를 나눠요.",
        ],
        wealth: [
          "여행과 모임에 쓰는 돈이 즐거움과 같이 커지는 사람이에요.",
          "같이 가는 사람이 늘면 숙소와 식당 등급이 올라가고 영수증도 같이 길어져요. 즐겁게 쓴 달일수록 다음 달 초에 계산기를 오래 두드려요.",
          "여행 가서 만난 사람이 추천한 곳이라면 예산을 넘겨서라도 가요.",
          "여럿이 가는 여행은 총무를 맡아 먼저 카드로 긁고 나중에 정산해요.",
          "취미 모임 뒤풀이 비용이 재료비보다 더 많이 나가요.",
          "여행 전에 총예산을 일행과 먼저 정해 두면 마음이 편해요.",
          "돌아오는 비행기 안에서 이번 여행 지출을 바로 적어 두는 버릇이 도움이 돼요.",
        ],
      },
    ],
    // 가르는 소축 A1(자르는 값 -0.75). 집·주말·동네 장면.
    "축적-순환-만전-심화-만기": [
      {
        personality: [
          "주말에 집 밖으로 안 나가도 하나도 심심하지 않은 사람이에요.",
          "금요일 퇴근길에 장을 봐 두고 일요일 저녁까지 현관문을 열지 않는 주말이 제일 좋아요. 누가 불러도 이번 주는 쉬겠다는 말이 먼저 나와요.",
          "집 앞 편의점에서 아는 사람을 마주치면 모르는 척 지나가고 싶어요.",
          "약속이 취소됐다는 연락이 오면 내심 기뻐요.",
          "동네 모임 단체방은 들어가자마자 알림부터 꺼 둬요.",
          "초인종이 울리면 숨죽이고 누가 갔는지 확인해요.",
          "혼자 밥 먹고 혼자 영화 보는 하루를 일주일에 한 번은 꼭 가져야 해요.",
        ],
        wealth: [
          "집에서 보내는 시간이 길수록 집에 쓰는 돈이 늘어나는 사람이에요.",
          "집이 편해지는 물건을 하나씩 들이다 보면 어느새 방 하나가 가득 차요. 한번 빠진 돈은 월급이 들어와도 한동안 채워지지 않아요.",
          "주말 내내 집에 있으면 배달 앱을 세 번은 열어요.",
          "침구와 조명처럼 집 안 분위기를 바꾸는 물건에 아낌없이 써요.",
          "택배 상자를 뜯는 일이 주말 일과가 된 적이 있어요.",
          "배달 횟수를 주에 두 번으로 정해 두면 한 달 식비가 눈에 띄게 줄어요.",
          "집에 들일 물건은 장바구니에 사흘 두었다가 사면 반은 안 사게 돼요.",
        ],
      },
      {
        personality: [
          "집이 제일 편하지만 가까운 사람이 부르면 못 이기는 척 나오는 사람이에요.",
          "주말 계획은 집에서 쉬는 것으로 잡아 두고 친한 친구가 연락하면 어느새 현관을 나서 있어요. 돌아와서는 소파에 누워 그날 얘기를 곱씹어요.",
          "동네 단골 가게 사장님과는 안부를 주고받는 사이예요.",
          "이웃이 먼저 말을 걸면 어색해하면서도 한참 얘기를 이어 가요.",
          "집들이를 열면 준비하는 동안은 힘들어도 막상 손님이 오면 즐거워해요.",
          "일요일 저녁에는 한 주를 혼자 정리하는 시간이 꼭 필요해요.",
          "가까운 가족이나 친구와는 집에서 밤새 이야기해도 지치지 않아요.",
        ],
        wealth: [
          "집에서 쓰는 돈은 일정한데 가끔 한 번씩 크게 쓰는 사람이에요.",
          "평일 지출은 조용하지만 오랜만에 사람을 만나는 날은 계산이 커져요. 그런 날이 지나면 다시 일정한 소비로 돌아와요.",
          "집들이를 앞두고 음식과 소품에 예상보다 많이 써요.",
          "오랜만에 만난 친구 앞에서는 선뜻 계산서를 가져가요.",
          "월 고정비는 낮은데 가끔 몰리는 약속 때문에 통장이 흔들려요.",
          "만남이 많은 주 다음에는 일부러 지출 없는 날을 사흘 둬요.",
          "약속이 잡히면 그 자리에 쓸 금액부터 메모해 두면 속이 편해요.",
        ],
      },
    ],
    // 가르는 소축 A2(낮은 쪽이 지켜보다 들어가는 쪽). 새 프로젝트 합류 장면. 재물은 축적 쪽이다.
    "축적-축적-속전-확장-만기": [
      {
        personality: [
          "새 일이 시작되면 한 발 뒤에서 판이 어떻게 돌아가는지부터 보는 사람이에요.",
          "새 프로젝트에 투입되면 한 주 동안은 질문도 거의 없이 보고 듣기만 해요. 어디가 비는지 파악하고 나면 정확한 자리에 들어가요.",
          "회의에서 아무도 안 맡은 일이 있어도 누가 나설지 끝까지 지켜봐요.",
          "새 도구를 받으면 사용 후기를 몇 개 읽고 나서야 설치해요.",
          "일을 시작하면 시행착오 없이 한 번에 하고 싶어서 준비에 시간을 많이 써요.",
          "남들이 먼저 시작한 일에 나중에 들어가서 더 꼼꼼하게 마무리해요.",
          "손을 들기 전에 머릿속에서 일이 끝나는 장면까지 먼저 그려 봐요.",
        ],
        wealth: [
          "물건 하나를 사기 전에 후기를 끝까지 읽고 나서야 결제하는 사람이에요.",
          "비교 사이트를 열고 가격 추이를 한참 본 뒤에 가장 낮은 날을 노려 사요. 그래서 사고 나서 후회하는 일은 드물어요.",
          "장바구니에 담은 물건을 일주일 넘게 두었다가 그래도 필요하면 사요.",
          "새로 나온 상품은 반년쯤 지나 후기가 쌓인 뒤에야 살펴봐요.",
          "남들이 먼저 쓰고 만족한 걸 보고 나서 같은 걸 사요.",
          "대용량은 쓰는 속도부터 따져 보고 살지 말지 정해요.",
          "큰 결제 전에 가격 알림을 걸어 두면 마음 편하게 기다려요.",
        ],
      },
      {
        personality: [
          "조용한 편이지만 일이 보이면 시키기 전에 손부터 내미는 사람이에요.",
          "평소 말수는 적어도 새 프로젝트가 열리면 비어 있는 자리에 먼저 들어가 앉아요. 일을 맡고 나서 방법을 찾는 것을 크게 두려워하지 않아요.",
          "팀원이 막혀 있으면 부탁받기 전에 조용히 자료부터 정리해 건네요.",
          "처음 보는 도구도 일단 켜 보고 해 보면서 익혀요.",
          "회의에서 맡을 사람이 없을 때 남들보다 한 박자 먼저 수락해요.",
          "일을 벌여 놓고 나서 혼자 정리하는 밤이 잦아요.",
          "손은 먼저 나가도 속으로는 이게 맞는지 계속 되묻고 있어요.",
        ],
        wealth: [
          "쓸 때는 결단이 빨라도 큰 틀에서는 모으는 쪽이 이기는 사람이에요.",
          "마음에 드는 건 보자마자 결제하는데 월말에 보면 저축액은 계획대로예요. 자잘한 결제는 빨라도 큰 지출은 한 번 더 따져요.",
          "할인 문자가 오면 사야 할 물건 목록에서 바로 주문해요.",
          "월급날 저축액을 먼저 떼어 놓고 남은 돈으로 즉흥 소비를 해요.",
          "충동으로 산 물건은 한 달 안에 중고로 파는 일이 있어요.",
          "즉흥으로 쓰는 돈의 월 상한을 정해 두면 마음 놓고 질러요.",
          "큰돈이 드는 결정만은 하룻밤 자고 나서 확정해요.",
        ],
      },
    ],
    // KO-END
  },
  en: {
    "축적-순환-속전-확장-만기": [
      {
        personality: [
          "At a company dinner, you start looking for the quickest way home.",
          "You stay in your seat until the end, but your mind is already at the front door. The next morning, a one-line check-in from a coworker gets a surprisingly long reply.",
          "You need at least one lunch a week eaten alone to get through the afternoon.",
          "In the team chat you only read along and answer only the messages sent to you directly.",
          "What you wanted to say in the meeting finally comes together on the commute home.",
          "In a week full of team events, you deliberately leave Friday night empty.",
          "When a coworker learns your name early and uses it, you warm up much faster.",
        ],
        wealth: [
          "Even with few social plans, your account drains faster than you'd expect.",
          "You skimp on dinners out, but a delivery box arrives every week. The money you spend alone adds up to more than you think.",
          "You fill your cart on your phone at night and check in the morning whether you actually paid.",
          "Two days after payday, the subscriptions and installments have already come out.",
          "Side jobs you do alone, like translating or writing, are the ones that actually earn.",
          "In a month with a big bonus, you buy hobby gear first and regret it later.",
          "Setting every automatic payment for the day after payday makes the month calmer.",
        ],
      },
      {
        personality: [
          "You can sit through a crowded gathering and even enjoy its last hour.",
          "You may not say much at a company dinner, but you'll talk with the person beside you for quite a while. The tiredness only hits all at once when you get home.",
          "With two or three familiar faces there, you blend into the mood quickly.",
          "Give you one long conversation with one person and time disappears.",
          "After a presentation, you usually stay for at least a little of the after-party.",
          "On a new team you're quiet the first week and cracking jokes by the third.",
          "After a day with people, one quiet hour at home and you're fine again.",
        ],
        wealth: [
          "Even in a month when income is uneven, you can't cut back on what you spend to see people.",
          "Dinners and gatherings shake your account the most. After a month of picking up the tab, you live quietly for a while.",
          "In a month crowded with friends' birthdays, gifts alone swallow part of your pay.",
          "You once covered the second round and ate a packed lunch the whole next week.",
          "A small side job you do with a coworker lasts longer than one you do alone.",
          "Collecting group dues in one go and settling up at once visibly cuts the leaks.",
          "Setting a monthly cap for gatherings makes the end of the month much lighter.",
        ],
      },
    ],
    "축적-순환-속전-확장-조기": [
      {
        personality: [
          "When a reunion notification pops up, you feel heavy before you've even gone.",
          "Once you're there, some faces are a joy to see, but after two hours you've gone nearly silent. On the way home, the earbuds go in first.",
          "In a club group photo, you always look for a spot at the edge.",
          "For a first-time meetup, you walk around the block once ten minutes before arriving.",
          "When everyone talks at once, you can't get a word in and just listen until it ends.",
          "You only relax if the day after a gathering has nothing planned.",
          "You say what's really on your mind only in a small, hand-picked group.",
        ],
        wealth: [
          "You barely spend most of the time, then spend big when you finally do.",
          "You can eat a packed lunch all month and still pay in full for gear you love. For a while afterward you don't even want to open your bank app.",
          "You have a habit of folding the receipt and tucking it into a drawer after opening a package.",
          "You agonize until the last day of the sale and end up buying everything at once.",
          "When you sign up for classes, you buy several in one bundle.",
          "In the week a bonus arrives, big purchases pile up and early next month gets tight.",
          "Wait two days before a big purchase and what you want and what you don't become clear.",
        ],
      },
      {
        personality: [
          "You start out shy, but a month later you're a regular at the gathering.",
          "At the first meeting you sit in the corner, but from the second one you say hello first. Once people feel familiar, you turn out to talk a lot.",
          "Stay in the same club long enough and you end up handling its treasurer duties.",
          "Just one familiar face makes a first-time gathering far easier.",
          "The longest talks happen after the meeting ends, when just two of you are left.",
          "You're quiet in the group chat, but in person the jokes start coming.",
          "Before joining a new group, you have to start psyching yourself up the day before.",
        ],
        wealth: [
          "The money you spend looking after people looms large at the end of the month.",
          "In a month when reunions and weddings overlap, half of what you spend is for other people. After that month, you keep your wallet shut for a while.",
          "After buying a junior colleague a meal, the receipt makes you sigh.",
          "If there's a group fee being collected, you pay first and get paid back later.",
          "Even when the restaurant they picked is expensive, you can't say so and just follow along.",
          "Look at the gathering calendar early and plan that month's budget, and the leaks shrink.",
          "Writing down what you're owed in a splitting app right away makes it hurt less.",
        ],
      },
    ],
    "축적-순환-속전-심화-만기": [
      {
        personality: [
          "When a family gathering drags on, you quietly slip into another room.",
          "At the holidays, you greet every relative warmly, then carve out time to walk alone. Without those ten minutes, you'd be wiped out the next day.",
          "When relatives pile on questions about your life, your answers get short and your face stiffens.",
          "In the family group chat, you answer with emoji only.",
          "When guests come over, you say hello, rest in your room, and come out at mealtime.",
          "The things you want to say come easily only when you're alone with your parents.",
          "You need one day of the holiday break with nothing scheduled to get through the rest.",
        ],
        wealth: [
          "Every time a big family event comes around, your account staggers.",
          "You spend on allowances and gifts according to that month's mood and only later notice the shortfall. After one big spend, you pinch pennies the next month.",
          "You open the calendar of family occasions for the first time a month before the holiday.",
          "While choosing a birthday gift for your parents, you blow past the budget in a few days.",
          "You pay for the family trip first on your own and get reimbursed much later.",
          "Opening a separate account just for family events visibly lowers your anxiety.",
          "Writing out the year's family expenses ahead of time keeps that month from startling you.",
        ],
      },
      {
        personality: [
          "At family events you say little, yet quietly end up handling the details.",
          "You don't lead the mood, but you move between kitchen and living room and notice what's needed first. With nieces, nephews, or elders, the conversation runs surprisingly long.",
          "Even in front of elderly relatives, you speak quite comfortably when sitting across from just one person.",
          "For family photos, you stand beside the kids rather than in the back row.",
          "Your favorite talks happen while preparing the holiday food.",
          "It's only on the last evening of the break that you notice how quiet the house has become.",
          "With close family, you sometimes bring up what's on your mind first.",
        ],
        wealth: [
          "The money you spend on family goes out at a steady level.",
          "You never skip set family expenses like your parents' allowance and gifts for nieces. So the amount left over stays about the same all year.",
          "On payday, the first transfer you make is the one to your parents' account.",
          "You can't bring yourself to suggest splitting the bill at family meals, so you often pay.",
          "For a gift you give your parents with your siblings, you work out your share without any splitting app.",
          "Sorting family spending separately shows how much is really yours.",
          "Right after a big event, you cut out eating out for a month to even things up.",
        ],
      },
    ],
    "축적-순환-속전-심화-조기": [
      {
        personality: [
          "Before sending a reply, you rewrite it in your head at least three times.",
          "Sometimes a long answer only goes out a day after the message shows as read. When the phone rings, you text first to ask what it's about.",
          "When you get a voice message, you take a breath before you listen.",
          "On social media, you spend far more days quietly reading others' posts than posting.",
          "You leave group chats you were invited to muted for months.",
          "To birthday wishes, you write back to each person separately.",
          "Conversations in writing feel much easier than video calls.",
        ],
        wealth: [
          "Small charges pile up without you noticing, and the end of the month is a shock.",
          "Subscriptions and in-app purchases grow one at a time until a fixed slice leaves every month. Whether you're getting your money's worth is something you only check much later.",
          "More than once, a free trial you meant to cancel has turned into a paid plan.",
          "Open the history on your payment app and you're surprised where the balance leaked.",
          "Once a quarter, go through your subscription list and cancel the unused ones, and you keep a month's worth of meals.",
          "Even in months with no big expenses, small charges eat half your budget.",
          "When your pay arrives, the first thing you do is write down the subscription total.",
        ],
      },
      {
        personality: [
          "Even when you're out of touch, your heart stays steadily with people.",
          "You're bad at reaching out first, but when someone checks in you answer warmly and at length. Even after months apart, you pick up as if you'd met yesterday.",
          "To close friends, you send photos and jokes several times a day.",
          "You're quiet in the group chat, but you talk daily with a few close people by direct message.",
          "Phone calls feel like a burden, but once connected you easily pass an hour.",
          "Plenty of people are saved in your contacts, yet you reach out first to fewer than five.",
          "On days you reply late, you feel sorry inside and write twice as long the next day.",
        ],
        wealth: [
          "Money sent to the people you care about can suddenly get big.",
          "You say little day to day, but when it concerns someone close, you send a gift or money first. After a month like that, you put off the next expense for a long while.",
          "When a friend sends you a gift voucher, you always return more than you received.",
          "Before a birthday, you put a gift in the cart and agonize over it for ages.",
          "You back an online community or cheer someone on with a payment without hesitating.",
          "Deciding the amount first and writing the message after leaves you with fewer regrets.",
          "Capping what you spend on close people at a monthly limit puts your mind at ease.",
        ],
      },
    ],
    "축적-순환-만전-확장-만기": [
      {
        personality: [
          "You decide early and stay on one path for a long time.",
          "By your mid-twenties you've already set your direction and been building quietly on your own. Even when people around you waver, you don't easily change the path you chose.",
          "Around thirty, people start telling you your name is known in your field.",
          "Since school, you've put plenty of time into studying or working on your own.",
          "You took on household or work responsibilities earlier than your peers and were treated like an adult.",
          "After things take off fast, there comes a stretch where you feel stalled.",
          "Digging deeper into what you've already been doing feels better than taking on something new.",
        ],
        wealth: [
          "The money you've earned since early on has surprisingly little left to show.",
          "The pay that came in steadily from your first paycheck went out in small and large expenses. So it's only around thirty that you first sort through your account.",
          "Having settled early, you're used to spending big sums at once.",
          "The expensive thing you bought before thirty is still sitting in a drawer.",
          "You've been earning longer than your peers, so a lot of cuttable spending stands out.",
          "Income rises, but fixed costs rise with it, so what's left stays about the same.",
          "Every time your salary goes up, you move half the increase aside right away.",
        ],
      },
      {
        personality: [
          "You're slow, but you settle firmly around forty.",
          "In your twenties you only prepare quietly, and the road opens late. Beside people in a rush, you waver and still keep your own pace.",
          "You once spent a long time comparing yourself in secret as friends settled in first.",
          "You say it was only in your forties that what you want to do became clear.",
          "A hobby kept aside for years can become your work as you get older.",
          "You think that if you'd given up early, you wouldn't be where you are now.",
          "In work you started late, you overtake your peers at some point.",
        ],
        wealth: [
          "Money comes late for you, but once it comes, it comes in a big way.",
          "In your twenties your income is uneven and things are always tight. As you move into your forties, the number in your account slowly changes.",
          "The saving habits from the days of a small salary turn into a big strength later.",
          "While your peers buy a house or a car, you're slowly saving up on your own.",
          "In the year your income starts to climb, you feel like spending big all at once.",
          "The later the money comes, the clumsier you are at spending it, and it leaks hard at least once.",
          "In a year your income rises, keep spending at last year's level and you save much more.",
        ],
      },
    ],
    "축적-순환-만전-확장-조기": [
      {
        personality: [
          "Travel and hobbies feel best when you do them alone.",
          "With a group you wear yourself out matching schedules, but alone, your walking pace and rest stops are all yours. Your photos hold more scenery than people.",
          "On a group tour bus, you put in earbuds and watch only the window.",
          "A new hobby, you learn first on your own from videos before going to any meetup.",
          "A quiet room comes first when you pick a place to stay, and location comes second.",
          "On a trip, you set aside one day with no plan, just resting where you're staying.",
          "A stranger who strikes up a chat on the road is welcome, but after twenty minutes you're spent.",
        ],
        wealth: [
          "The money going into hobbies you enjoy alone grows quietly.",
          "Materials and supplies pile up one at a time until a month of hobby costs passes half your rent. It isn't to show anyone, so you can't find a reason to cut back.",
          "When you start a new hobby, you order the whole starter set at once.",
          "You book a flight the day a deal alert pops up and fit the schedule around it later.",
          "On a solo trip, you spend freely on where you sleep and trim the food budget.",
          "Keeping a separate hobby account and spending only the set amount each month eases the guilt.",
          "Selling off half-used gear in one go turns out to be a month's pocket money.",
        ],
      },
      {
        personality: [
          "You like time alone, but you also enjoy meeting new people while traveling.",
          "Even on a solo trip, you spend an hour or two talking with someone in the guesthouse lounge. By the time you head home, your contacts have grown by a few names.",
          "With a stranger from a club, one hour of doing something together is enough to get you talking.",
          "You keep half the itinerary as planned and rearrange the other half around what people you meet tell you.",
          "When gear comes up at a hobby meetup, you suddenly have a lot to say.",
          "If someone suggests a group photo, you don't refuse and stand somewhere near the middle.",
          "On the last evening of a trip, you take a long time saying goodbye to the people you traveled with.",
        ],
        wealth: [
          "The money you spend on trips and gatherings grows along with the fun.",
          "As more people join, the hotel and restaurant tiers go up and so do the receipts. The more fun a month was, the longer you tap the calculator early next month.",
          "If someone you met on a trip recommends a place, you go even if it blows the budget.",
          "On a group trip, you take the treasurer role, pay by card first, and settle up later.",
          "The after-party cost at hobby meetups ends up higher than the cost of the materials.",
          "Deciding the total budget with your travel group before you go puts your mind at ease.",
          "Writing down the trip's spending right away on the flight home is a habit that helps.",
        ],
      },
    ],
    "축적-순환-만전-심화-만기": [
      {
        personality: [
          "You can stay indoors all weekend and not be bored at all.",
          "Nothing beats a weekend where you shop on the way home Friday and don't open the front door until Sunday evening. Even when someone calls, \"I'm taking this week off\" is the first thing out of your mouth.",
          "If you run into someone you know at the convenience store downstairs, you'd rather walk past as if you hadn't seen them.",
          "When word comes that plans are canceled, you're secretly glad.",
          "As soon as you join the neighborhood group chat, you mute it.",
          "When the doorbell rings, you hold your breath and check whether whoever it was has gone.",
          "You need a day each week of eating alone and watching a movie alone.",
        ],
        wealth: [
          "The longer you spend at home, the more you spend on your home.",
          "Bring in one thing at a time that makes the place more comfortable, and before you know it a whole room is full. Once the money has gone, it stays low for a while even after payday.",
          "If you stay in all weekend, you open a delivery app three times.",
          "You spend freely on things that change the mood of a room, like bedding and lamps.",
          "There was a stretch when unboxing packages was your weekend routine.",
          "Setting delivery to twice a week visibly cuts your monthly food bill.",
          "Leave an item for the house in your cart for three days before buying and you'll skip half of them.",
        ],
      },
      {
        personality: [
          "Home is the most comfortable place, but when someone close calls, you come out with a show of reluctance.",
          "You plan the weekend as a rest at home, and before you know it, a close friend texts and you're out the door. Back home, you lie on the sofa and replay the day.",
          "You and the owner of your regular local shop trade greetings.",
          "When a neighbor speaks first, you feel awkward but keep the conversation going for a good while.",
          "Hosting a housewarming wears you out during preparation, but once the guests arrive you enjoy it.",
          "On Sunday evening, you absolutely need time to sort out the week alone.",
          "With close family or friends, you can talk through the night at home without tiring.",
        ],
        wealth: [
          "What you spend at home stays steady, but now and then you spend big.",
          "Weekday spending is quiet, but on the day you meet people after a long time, the bill gets big. After that day, you return to a steady pattern.",
          "Before a housewarming, you spend more on food and decor than you expected.",
          "Around a friend you haven't seen for a while, you readily take the check.",
          "Your monthly fixed costs are low, but a cluster of plans now and then rattles your account.",
          "After a week with lots of meetups, you deliberately leave three days with no spending.",
          "When plans are set, jotting down the amount for that outing first puts your mind at ease.",
        ],
      },
    ],
    "축적-축적-속전-확장-만기": [
      {
        personality: [
          "When something new starts, you first watch from a step back to see how it runs.",
          "When you're put on a new project, you barely ask a question for a week and only watch and listen. Once you've worked out where the gaps are, you step in at exactly the right spot.",
          "Even when no one has taken a task in a meeting, you watch to the end to see who'll step up.",
          "When you get a new tool, you read a few reviews before installing it.",
          "Once you start a job, you want to get it right the first time, so you spend a lot of time preparing.",
          "On work others started first, you join later and finish it more carefully.",
          "Before raising your hand, you picture the scene of the work being finished.",
        ],
        wealth: [
          "You read every review before paying for even one item.",
          "You open a comparison site, watch the price trend for a while, and aim for the lowest day. So you rarely regret a purchase afterward.",
          "You leave an item in your cart for over a week, and buy it only if you still need it.",
          "You look at a new product only after about six months, once reviews have piled up.",
          "You buy the same thing only after seeing others use it and be satisfied.",
          "With bulk packs, you first work out how fast you'd use them before deciding.",
          "Setting a price alert before a big purchase lets you wait with a calm mind.",
        ],
      },
      {
        personality: [
          "You're on the quiet side, but when you see work to be done, your hand goes out before anyone asks.",
          "You say little day to day, but when a new project opens, you sit down in the empty seat first. You're not too worried about finding the method after taking the job.",
          "When a teammate is stuck, you quietly sort the material and hand it over before being asked.",
          "Even a tool you've never seen, you just switch on and learn by doing.",
          "When no one is stepping up in a meeting, you accept a beat before everyone else.",
          "After taking on too much, you often spend nights sorting it out alone.",
          "Even while your hands move first, inside you keep asking yourself whether this is right.",
        ],
        wealth: [
          "You decide fast when you spend, but over the long run the saving side wins.",
          "You pay the moment you like something, yet at month's end your savings are on plan. Small purchases go quickly, but big expenses get a second look.",
          "When a sale text arrives, you order straight from your list of things to buy.",
          "On payday you set aside savings first and spend impulsively with what's left.",
          "Things you bought on impulse sometimes get resold within a month.",
          "Setting a monthly cap on impulse spending lets you buy without second thoughts.",
          "The one thing you always confirm only after sleeping on it is a decision that costs a lot.",
        ],
      },
    ],
    // EN-END
  },
};
