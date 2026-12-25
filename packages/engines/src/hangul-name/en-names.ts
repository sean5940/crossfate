/**
 * 자주 쓰는 영어 이름의 한글 적기다. 첫 자리는 「외래어 표기법」 에 맞춘 꼴이고 둘째 자리는 널리 쓰는 꼴이다.
 * 한 줄에 이름 하나씩 `이름 첫째 둘째` 로 적는다.
 * 국립국어원 용례와 우리말샘에서 낱말을 찾아보고, 없으면 그 언어의 표기 규정으로 옮긴다.
 */
const GIVEN = `
aaliyah 알리야
aaron 에런 아론
abby 애비
abel 에이블 아벨
abigail 애비게일
ada 에이다
adam 애덤 아담
adele 아델
adrian 에이드리언 아드리안
agatha 애거사 아가사
aiden 에이든
aisha 아이샤
alan 앨런
alana 얼래나 알라나
albert 앨버트
alejandro 알레한드로
alex 앨릭스 알렉스
alexa 얼렉사 알렉사
alexander 앨릭샌더 알렉산더
alexandra 앨릭샌드라 알렉산드라
alexis 얼렉시스 알렉시스
alfred 앨프리드 알프레드
alice 앨리스
alicia 얼리샤 알리시아
alina 얼리나 알리나
alison 앨리슨
allison 앨리슨
alyssa 얼리사 알리사
amanda 어맨다 아만다
amber 앰버
amelia 어밀리아 아멜리아
amos 에이머스
amy 에이미
ana 아나
andrea 앤드리아 안드레아
andrew 앤드루 앤드류
andy 앤디
angel 에인절 엔젤
angela 앤절라 안젤라
angelina 앤젤리나 안젤리나
ann 앤
anna 애나 안나
anne 앤
annie 애니
anthony 앤서니 안소니
antonio 안토니오
april 에이프릴
aria 아리아
ariana 아리아나
arjun 아르준
arthur 아서
ashley 애슐리
aubrey 오브리
audrey 오드리
aurora 오로라
austin 오스틴
autumn 오텀
ava 에이바
avery 에이버리
barbara 바버라 바바라
beatrice 비어트리스 베아트리스
bella 벨라
ben 벤
benjamin 벤저민 벤자민
beth 베스
bethany 베서니 베다니
betty 베티
bill 빌
billy 빌리
blake 블레이크
bob 밥
bobby 보비 바비
bodhi 보디
brad 브래드
bradley 브래들리
brandon 브랜던 브랜든
brenda 브렌다
brian 브라이언
brianna 브리애나 브리아나
brittany 브리트니
brody 브로디
brooke 브룩
brooklyn 브루클린
bruce 브루스
bryan 브라이언
caleb 케일럽
cameron 캐머런 카메론
camila 커밀라 카밀라
carl 칼
carla 칼라
carlos 카를로스
carol 캐럴 캐롤
caroline 캐럴라인 캐롤라인
carter 카터
catherine 캐서린
cecilia 서실리아 세실리아
charles 찰스
charlie 찰리
charlotte 샬럿 샬롯
chase 체이스
chelsea 첼시
chloe 클로이
chris 크리스
christian 크리스천 크리스티안
christina 크리스티나
christine 크리스틴
christopher 크리스토퍼
cindy 신디
claire 클레어
clara 클라라
clarence 클래런스
colin 콜린
connor 코너
cooper 쿠퍼
cora 코라
courtney 코트니
craig 크레이그
crystal 크리스털 크리스탈
cynthia 신시아
daisy 데이지
damian 데이미언 다미안
damon 데이먼
dan 댄
daniel 대니얼 다니엘
daniela 다니엘라
danielle 대니엘 다니엘
danny 대니
dante 단테
david 데이비드
dean 딘
deborah 데버라 데보라
delilah 딜라일라
dennis 데니스
derek 데릭
diana 다이애나
diane 다이앤
diego 디에고
dominic 도미닉
donald 도널드
donna 도나
dorothy 도러시 도로시
douglas 더글러스
duncan 덩컨
dylan 딜런
eddie 에디
edward 에드워드
elaine 일레인
eleanor 엘리너
elena 엘레나
eli 일라이
eliana 엘리아나
elias 일라이어스 엘리아스
elijah 일라이자
elizabeth 엘리자베스
ella 엘라
ellen 엘런 엘렌
ellie 엘리
elliot 엘리엇
emily 에밀리
emma 엠마
eric 에릭
erica 에리카
erin 에린
esme 에스메
esther 에스터 에스더
ethan 이선 이든
eugene 유진
eva 에바
evan 에번 에반
evelyn 에벌린 에블린
everly 에벌리
ezra 에즈라
faith 페이스
fatou 파투
felix 필릭스 펠릭스
fiona 피오나
frances 프랜시스
francis 프랜시스
frank 프랭크
fred 프레드
gabriel 게이브리얼 가브리엘
gabriella 가브리엘라
gary 게리
gavin 개빈
gemma 제마 젬마
genesis 제너시스
geoffrey 제프리
george 조지
georgia 조지아
gerald 제럴드
gianna 지아나
gideon 기디언 기드온
gilbert 길버트
giselle 지젤
gloria 글로리아
gordon 고든
grace 그레이스
graham 그레이엄
grant 그랜트
grayson 그레이슨
greg 그레그
gregory 그레고리
gustavo 구스타보
hailey 헤일리
hannah 해나 한나
hans 한스
harold 해럴드
harper 하퍼
harrison 해리슨
harry 해리
hazel 헤이즐
heather 헤더
heidi 하이디
helen 헬렌
henry 헨리
holly 홀리
howard 하워드
hudson 허드슨
hugh 휴
hugo 휴고
hunter 헌터
ian 이언 이안
igor 이고르
ingrid 잉그리드
irene 아이린
iris 아이리스
isaac 아이작
isabel 이저벨 이사벨
isabella 이저벨라 이사벨라
isaiah 아이제이아
isla 아일라
ivan 아이번 이반
ivy 아이비
jack 잭
jackson 잭슨
jacob 제이컵 제이콥
jada 제이다
jade 제이드
jake 제이크
james 제임스
jamie 제이미
jane 제인
janet 재닛 자넷
jasmine 재스민 자스민
jason 제이슨
javier 하비에르
jayden 제이든
jeff 제프
jeffrey 제프리
jennifer 제니퍼
jenny 제니
jeremy 제러미 제레미
jerry 제리
jesse 제시
jessica 제시카
jill 질
jim 짐
joan 조앤
joanna 조애나 조안나
joe 조
joel 조엘
john 존
johnny 조니
jonathan 조너선 조나단
jordan 조던
jorge 호르헤
jose 호세
joseph 조지프 조셉
josh 조시
joshua 조슈아
josiah 조사이아
joy 조이
juan 후안
judy 주디
julia 줄리아
julian 줄리언 줄리안
julie 줄리
june 준
justin 저스틴
karen 캐런 카렌
kate 케이트
katherine 캐서린
kathleen 캐슬린
katie 케이티
kayla 케일라
keith 키스
kelly 켈리
ken 켄
kenneth 케네스
kevin 케빈
kim 킴
kimberly 킴벌리
kyle 카일
kylie 카일리
larry 래리
laura 로라
lauren 로런 로렌
layla 레일라
leah 리아
leo 리오 레오
leon 리언 레온
leonard 레너드 레오나드
levi 리바이
lewis 루이스
liam 리엄 리암
lillian 릴리언 릴리안
lily 릴리
lincoln 링컨
linda 린다
lisa 리사
logan 로건
louis 루이스
louise 루이즈
lucas 루커스 루카스
lucy 루시
luis 루이스
luke 루크
luna 루나
luther 루서 루터
lydia 리디아
mackenzie 매켄지
madeline 매들린
madison 매디슨
marcus 마커스
margaret 마거릿 마가렛
maria 마리아
marie 마리
marilyn 매릴린 마릴린
mark 마크
martha 마사
martin 마틴
mary 메리
mason 메이슨
mateo 마테오
matt 맷
matthew 매슈 매튜
maya 마야
megan 메건
melanie 멜라니
melissa 멀리사 멜리사
mia 미아
michael 마이클
michelle 미셸
miguel 미겔
mike 마이크
mila 밀라
miles 마일스
molly 몰리
monica 모니카
naomi 네이오미 나오미
natalia 나탈리아
natalie 내털리 나탈리
nathan 네이선
nathaniel 너새니얼 나다니엘
nicholas 니컬러스 니콜라스
nick 닉
nicole 니콜
nigel 나이절
noah 노아
nora 노라
olive 올리브
oliver 올리버
olivia 올리비아
oscar 오스카
owen 오언 오웬
paige 페이지
pamela 패멀라 파멜라
patricia 퍼트리샤 패트리샤
patrick 패트릭
paul 폴
paula 폴라
penelope 퍼넬러피 페넬로페
percival 퍼시벌
peter 피터
philip 필립
phoebe 피비
pierre 피에르
quinn 퀸
rachel 레이철 레이첼
rahul 라훌
ralph 랠프
raven 레이븐
raymond 레이먼드
rebecca 리베카 레베카
richard 리처드
riley 라일리
robert 로버트
robin 로빈
roger 로저
ronald 로널드
rosalie 로절리 로잘리
rose 로즈
rosemary 로즈메리
roy 로이
ruby 루비
russell 러셀
ruth 루스
ryan 라이언
sadie 세이디
sam 샘
samantha 서맨사 사만다
samuel 새뮤얼 사무엘
sandra 샌드라 산드라
sanjay 산제이
sara 세라 사라
sarah 세라 사라
savannah 서배나 사바나
scarlett 스칼릿 스칼렛
scott 스콧
sean 숀
sebastian 서배스천 세바스찬
serena 세리나
sharon 섀런 샤론
shawn 숀
sheila 실라 쉴라
sienna 시에나
silas 사일러스
simon 사이먼
skylar 스카일러
sloane 슬론
sofia 소피아
sophia 소피아
sophie 소피
stella 스텔라
stephanie 스테퍼니 스테파니
stephen 스티븐
steve 스티브
steven 스티븐
stuart 스튜어트
summer 서머 썸머
susan 수전 수잔
sydney 시드니
tabitha 태비사 타비타
taylor 테일러
teresa 터리사 테레사
terry 테리
theo 시오 테오
theodore 시어도어
thomas 토머스 토마스
tiffany 티퍼니 티파니
tim 팀
timothy 티머시 티모시
tina 티나
tom 톰
tony 토니
tyler 타일러
vanessa 버네사 바네사
victor 빅터
victoria 빅토리아
vincent 빈센트
violet 바이얼릿 바이올렛
virginia 버지니아
walter 월터
wendy 웬디
william 윌리엄
willow 윌로
wyatt 와이엇
xavier 제이비어 자비에르
yusuf 유수프
zachary 재커리
zoe 조이
zoey 조이
`;

/** 소리 규칙이 어긋나는 흔한 이름과 일본 이름의 로마자 적기다. */
const MORE_GIVEN = `
abraham 에이브러햄
adelaide 애들레이드
aidan 에이든
aiko 아이코
aileen 에일린
akira 아키라
alba 알바
alessandra 알레산드라
alexandria 알렉산드리아
alistair 앨리스터
allan 앨런
ami 아미
andre 앙드레 안드레
angelo 앤절로 안젤로
angus 앵거스
anita 애니타 아니타
annabel 애너벨
annabelle 애너벨
antoinette 앙투아네트
antony 앤터니
ari 아리
ariadne 아리아드네
armand 아먼드 아르망
arnold 아널드 아놀드
ashton 애슈턴
averie 에이버리
axel 액설
ayumi 아유미
barrett 배럿
beatriz 베아트리스
beau 보
beckham 베컴
bernadette 버너뎃
bertrand 버트런드
bianca 비앵카 비앙카
blythe 블라이드
bo 보
boris 보리스
bradford 브래드퍼드
brendan 브렌던
bridget 브리짓
bush 부시
cairo 카이로
caitlyn 케이틀린
calliope 칼리오페
calvin 캘빈
camilla 커밀라 카밀라
candace 캔디스
carole 캐럴 캐롤
carolyn 캐럴린 캐롤린
cary 케리
cassandra 커샌드라 카산드라
charlene 샬린
cheryl 셰릴
clare 클레어
claude 클로드
claudia 클로디아 클라우디아
clementine 클레먼타인
clifford 클리퍼드
cohen 코언 코헨
constance 콘스턴스
corinne 커린 코린
cornelius 코닐리어스
cruise 크루즈
dallas 댈러스
dalton 돌턴
damien 데이미언
dana 데이나 다나
daphne 대프니
darius 데리어스 다리우스
darrell 대럴
darryl 대릴
daryl 대릴
debra 데브라
delaney 딜레이니
denise 데니즈 드니스
desiree 데지레
desmond 데즈먼드
diamond 다이아몬드
dianne 다이앤
donal 도널
donovan 도너번 도노반
doug 더그
drew 드루
duane 두에인 드웨인
duke 듀크
dulce 둘세
eden 이든
edgar 에드거
edie 이디
edith 이디스 에디스
edwin 에드윈
eileen 아일린
eliot 엘리엇
eliott 엘리엇
elisabeth 엘리자베스
elise 엘리스
elliott 엘리엇
emanuel 이매뉴얼 엠마누엘
emery 에머리
emmanuel 이매뉴얼 엠마누엘
enzo 엔초 엔조
ernest 어니스트
eula 율라
evangeline 이밴절린 에반젤린
everett 에버렛
ezekiel 이지키얼 에제키엘
farrah 파라
faye 페이
felicity 펄리시티 펠리시티
francois 프랑수아
frederic 프레더릭
frederick 프레더릭
gabrielle 개브리엘 가브리엘
gareth 개러스
garrett 개릿
genevieve 제너비브 제네비브
geoff 제프
georgina 조지나
geraldine 제럴딘
gerard 제라드
gertrude 거트루드
gina 지나
giovanni 조반니
hadley 해들리
hana 하나
harriet 해리엇
haruka 하루카
haruki 하루키
haruto 하루토
heinrich 하인리히
heinz 하인츠
hilary 힐러리
hillary 힐러리
himari 히마리
hinata 히나타
hiro 히로
hiroshi 히로시
hiroto 히로토
horace 호러스
hubert 휴버트
imogen 이머전
ira 아이라
isabelle 이저벨 이사벨
israel 이즈리얼 이스라엘
ivor 아이버
jaclyn 재클린
jacqueline 재클린
jacques 자크
jakob 제이컵 야코프
jameson 제이미슨
jamieson 제이미슨
janelle 저넬 자넬
janice 재니스
jared 재러드
jay 제이
jean 진 장
jeanette 저넷 자넷
jeannette 지넷
jeffery 제프리
jensen 젠슨
jeremiah 제러마이아 예레미야
jericho 제리코
joanne 조앤
jocelyn 조슬린
johan 요한
jon 존
jonas 조너스 요나스
josephine 조지핀
juanita 후아니타
jude 주드
julianne 줄리앤
juliet 줄리엣
juliette 줄리엣
julius 줄리어스
junko 준코
kairo 카이로
kaito 가이토
kaleb 케일럽
kaori 가오리
katelyn 케이틀린
kazuki 가즈키
keegan 키건
keiko 게이코
keira 키라
kendall 켄들
kenichi 겐이치
kenji 겐지
kenta 겐타
keon 키온
kieran 키런
kirsten 커스틴
klaus 클라우스
koa 코아
koji 고지
kristen 크리스틴
kumiko 구미코
kyoko 교코
laurel 로럴
laurence 로런스 로렌스
laurent 로랑
lawrence 로런스 로렌스
leandro 레안드로
leann 리앤
leigh 리
leland 릴런드
lena 리나 레나
leona 리오나 레오나
leonardo 레오나르도 리어나도
leroy 리로이
lila 라일라
lilah 라일라
lindsay 린지
lindsey 린지
lionel 라이어널 리오넬
london 런던
lorenzo 로렌초 로렌조
lou 루
louie 루이
lyla 라일라
madelyn 매들린
madilyn 매들린
maeve 메이브
malcolm 맬컴 말콤
marc 마크
marcia 마샤
marco 마르코 마코
marcos 마르코스
margot 마고
mariah 머라이어
marian 메리언
marianne 메리앤
mariko 마리코
marion 매리언
marisa 머리사 마리사
marjorie 마저리
marsha 마샤
masato 마사토
matteo 마테오
matthias 마티아스
mckenna 매케나
mckenzie 매켄지
mckinley 매킨리
megumi 메구미
melinda 멀린다 멜린다
meredith 메러디스
micah 마이카
michel 미셸
michiko 미치코
miley 마일리
minami 미나미
miriam 미리엄
moran 모런
moses 모지스 모세
nadine 네이딘
naoki 나오키
naoko 나오코
natasha 너태샤 나타샤
neal 닐
neil 닐
nicolas 니컬러스 니콜라스
nina 니나
noa 노아
noam 노엄
nolan 놀런 놀란
norah 노라
noriko 노리코
ophelia 오필리아
oswald 오즈월드
otto 오토
paisley 페이즐리
pascal 파스칼
philippe 필리프
phoenix 피닉스
piper 파이퍼
quentin 퀜틴
raelynn 레일린
ramsey 램지
randal 랜들
randall 랜들
randolph 랜돌프
raphael 래피얼 라파엘
raquel 라켈
reagan 레이건
reggie 레지
regina 리자이나 레지나
reid 리드
ren 렌
rene 르네 러네이
renee 러네이 르네
reuben 루번
rhys 리스
riku 리쿠
rin 린
rob 롭
rochelle 로셸
roderick 로더릭
roland 롤런드
ronan 로넌
rosa 로사
rosemarie 로즈메리
rosie 로지
rowan 로언
ruben 루빈 루벤
rudolph 루돌프
ryo 료
sakura 사쿠라
satoshi 사토시
saul 솔
scarlet 스칼릿 스칼렛
selena 설리나 셀레나
seymour 시모어
sheryl 셰릴
shota 쇼타
silvia 실비아
sloan 슬론
solomon 솔로몬
sonia 소냐
sonya 소냐
soren 쇠렌 소렌
sota 소타
sue 수
susanna 수재나
susie 수지
suzanne 수잰 수잔
tai 타이
takashi 다카시
takeshi 다케시
tamara 태머라 타마라
taro 다로
tatum 테이텀
teo 테오
terence 테런스
teri 테리
terrance 테런스
terrence 테런스
theresa 터리사 테레사
tobias 터바이어스 토비아스
tomoko 도모코
travis 트래비스
trey 트레이
tyrone 타이론
una 우나
valentine 밸런타인
valerie 밸러리 발레리
vaughn 본
virgil 버질
vivian 비비언 비비안
vivien 비비언
wendell 웬들
werner 베르너
whitney 휘트니
wilder 와일더
wolf 울프
wolfgang 볼프강
yasmin 야스민
yoko 요코
yoshiko 요시코
yui 유이
yuki 유키
yuko 유코
yumi 유미
yumiko 유미코
yuta 유타
yuto 유토
yvette 이베트
yvonne 이본
zahra 자라
zander 잰더
zeus 제우스
`;

/** 미국 인구조사(2010)에서 흔한 성 200위 안의 성이다. 위에 이름으로 이미 있는 것과 한국 성과 겹치는 것은 뺐다. */
const US_SURNAMES = `
adams 애덤스 아담스
aguilar 아길라르
allen 앨런
alvarez 알바레스
anderson 앤더슨
bailey 베일리
baker 베이커
barnes 반스
bell 벨
bennett 베넷
black 블랙
boyd 보이드
brooks 브룩스
brown 브라운
bryant 브라이언트
burns 번스
butler 버틀러
campbell 캠벨
castillo 카스티요
castro 카스트로
chavez 차베스
chen 천 첸
clark 클라크
cole 콜
coleman 콜먼
collins 콜린스
cook 쿡
cox 콕스
crawford 크로퍼드
cruz 크루스 크루즈
daniels 대니얼스
davis 데이비스
diaz 디아스 디아즈
dixon 딕슨
dunn 던
edwards 에드워즈
ellis 엘리스
evans 에번스 에반스
ferguson 퍼거슨
fernandez 페르난데스
fisher 피셔
flores 플로레스
ford 포드
foster 포스터
fox 폭스
freeman 프리먼
garcia 가르시아
gardner 가드너
garza 가르사
gibson 깁슨
gomez 고메스 고메즈
gonzales 곤살레스 곤잘레스
gonzalez 곤살레스 곤잘레스
gray 그레이
green 그린
griffin 그리핀
gutierrez 구티에레스
guzman 구스만
hall 홀
hamilton 해밀턴
harris 해리스
hawkins 호킨스
hayes 헤이스
henderson 헨더슨
hernandez 에르난데스
herrera 에레라
hicks 힉스
hill 힐
holmes 홈스
hughes 휴스
hunt 헌트
jenkins 젱킨스
jimenez 히메네스
johnson 존슨
jones 존스
kelley 켈리
kennedy 케네디
king 킹
long 롱
lopez 로페스 로페즈
marshall 마셜
martinez 마르티네스
mcdonald 맥도널드
medina 메디나
mendez 멘데스
mendoza 멘도사
meyer 마이어
miller 밀러
mills 밀스
mitchell 미첼
moore 무어
morales 모랄레스
moreno 모레노
morgan 모건
morris 모리스
munoz 무뇨스
murphy 머피
murray 머리 머레이
myers 마이어스
nelson 넬슨
nguyen 응우옌
nichols 니컬스
olson 올슨
ortiz 오르티스
owens 오언스
palmer 파머
parker 파커
patel 파텔
patterson 패터슨
payne 페인
perez 페레스
perry 페리
peterson 피터슨
phillips 필립스
porter 포터
powell 파월
price 프라이스
ramirez 라미레스
ramos 라모스
reed 리드
reyes 레예스
reynolds 레이놀즈
rice 라이스
richardson 리처드슨
rivera 리베라
roberts 로버츠
robertson 로버트슨
robinson 로빈슨
rodriguez 로드리게스
rogers 로저스
romero 로메로
ross 로스
ruiz 루이스
salazar 살라사르
sanchez 산체스
sanders 샌더스
schmidt 슈밋 슈미트
shaw 쇼
silva 실바
simmons 시먼스 시몬스
simpson 심프슨 심슨
smith 스미스
snyder 스나이더
soto 소토
spencer 스펜서
stephens 스티븐스
stevens 스티븐스
stewart 스튜어트
stone 스톤
sullivan 설리번
thompson 톰프슨 톰슨
torres 토레스
tran 쩐
tucker 터커
turner 터너
vargas 바르가스
vasquez 바스케스
wagner 와그너
walker 워커
wallace 월리스
ward 워드
warren 워런
washington 워싱턴
watson 왓슨
weaver 위버
webb 웨브 웹
wells 웰스
west 웨스트
white 화이트
williams 윌리엄스
wilson 윌슨
wood 우드
woods 우즈
wright 라이트
young 영
`;

/** 에스파냐어, 필리핀, 베트남, 중국 병음, 인도, 아랍어, 인도네시아와 말레이시아의 흔한 성과 이름이다. */
const WORLD = `
abbas 아바스
abdul 압둘
abdulaziz 압둘아지즈
abdullah 압둘라
acosta 아코스타
adi 아디
adil 아딜
aditya 아디티야
adnan 아드난
agarwal 아가르왈
agung 아궁
agus 아구스
ahmad 아흐마드 아마드
ahmed 아메드 아흐메드
aishwarya 아이슈와리야
ajay 아자이
ali 알리
ambani 암바니
amin 아민
amir 아미르
amrita 암리타
andres 안드레스
anh 아인 안
anjali 안잘리
ankit 앙킷 안킷
ansari 안사리
anurag 아누라그
anushka 아누슈카
anwar 안와르
aquino 아키노
archana 아르차나
arifin 아리핀
arroyo 아로요
arun 아룬
ashok 아쇼크
ayala 아얄라
ayman 아이만
ayu 아유
aziz 아지즈
azizah 아지자
azlan 아즐란
bachchan 바찬
bai 바이
bambang 밤방
banerjee 바네르지
bashar 바샤르
basu 바수
bautista 바우티스타
beyonce 비욘세
bhattacharya 바타차리아
bose 보스
budi 부디
budiono 부디오노
bui 부이
cabrera 카브레라
cai 차이
camille 카미유 카밀
campos 캄포스
cao 차오
cardenas 카르데나스
cervantes 세르반테스
chandra 찬드라
chatterjee 차터지
chau 쩌우
chawla 차울라
cheng 청
chi 치 찌
chiara 키아라
chopra 초프라
ciaran 키어런
contreras 콘트레라스
corazon 코라손
cortes 코르테스
cortez 코르테스
cui 추이
cuong 끄엉
dai 다이
dang 당
dat 닷
deepika 디피카
dela 델라
delacruz 델라크루스
delgado 델가도
deng 덩
desai 데사이
devi 데비
dewi 데위
dilip 딜립
dinesh 디네시
ding 딩
dinh 딘
domingo 도밍고
dominguez 도밍게스
don 돈
dong 둥 동
du 두
duc 득
dung 중
duong 즈엉
eduardo 에두아르도
emilio 에밀리오
enrique 엔리케
enriquez 엔리케스
ernesto 에르네스토
esha 에샤
esperanza 에스페란사
espinosa 에스피노사
espinoza 에스피노사
estrada 에스트라다
fahd 파드
faisal 파이살
fajar 파자르
fang 팡
farouk 파루크
faruk 파루크
felipe 펠리페
feng 펑
fernando 페르난도
figueroa 피게로아
francesca 프란체스카
francesco 프란체스코
fu 푸
fuad 푸아드
fuentes 푸엔테스
gandhi 간디
ganga 강가
gao 가오
ghassan 갓산
gil 길
gita 기타
giulia 줄리아
giuseppe 주세페
gowda 고다
guadalupe 과달루페
guerrero 게레로
gunawan 구나완
guo 궈
gupta 굽타
halim 할림
hamzah 함자
hanan 하난
hang 항
hanh 하인 한
haoyu 하오위
harish 하리시
hartono 하르토노
hasan 하산
hassan 하산
he 허
hema 헤마
hien 히엔
hieu 히에우
hisham 히샴
ho 호
hoa 호아
hoang 호앙
hu 후
huang 황
hui 후이
hung 훙 흥
huong 흐엉
husain 후사인
hussain 후사인
hussein 후세인
huynh 후인
ibrahim 이브라힘
idris 이드리스
indah 인다
indra 인드라
intan 인탄
irfan 이르판
isha 이샤
ismail 이스마일
jai 자이
jaime 하이메
jain 자인
jalal 잘랄
jamal 자말
jaya 자야
jesus 헤수스
jiahao 자하오
jiahui 자후이
jiang 장
jianguo 젠궈
jianhua 젠화
jiaqi 자치
jiayi 자이
jie 제
jingwen 징원
jingyi 징이
jo 조
joaquin 호아킨
joko 조코
joshi 조시
juana 후아나
juarez 후아레스
junjie 쥔제
jyoti 조티
ka 카
kalpana 칼파나
kamal 카말
kapoor 카푸르 커푸어
karan 카란
karim 카림
kartini 카르티니
kavita 카비타
kee 키 기
khalid 칼리드
khalil 칼릴
khan 칸
khanh 카인 칸
khanna 칸나 카나
khoa 코아
kiran 키란
krishna 크리슈나
krishnan 크리슈난
kumar 쿠마르
lakshmi 락슈미
lan 란
le 레
lestari 레스타리
li 리
liang 량
lihua 리화
lin 린
liu 류
lozano 로사노
lu 루
luo 뤄
luong 르엉
lupita 루피타
ly 리
mahathir 마하티르
mahmoud 마무드
mahmud 마흐무드
malik 말릭 말리크
manish 마니시
manmohan 만모한
manoj 마노지
manuel 마누엘
marquez 마르케스
mazin 마진
meera 미라
megawati 메가와티
meiling 메이링
mejia 메히아
menon 메논
mercado 메르카도
mira 미라
miranda 미란다
mirza 미르자
misra 미스라
mittal 미탈
modi 모디
mohamed 모하메드
mohammad 모하마드
mohammed 모하메드
mohan 모한
molina 몰리나
muhammad 무함마드 무하마드
mukesh 무케시
mukherjee 무케르지
mulyani 물랴니
murad 무라드
mustafa 무스타파
my 미
nabil 나빌
nadia 나디아
naidu 나이두
najib 나집
nan 낸 난
narendra 나렌드라
nasreen 나스린
navarro 나바로
naveen 나빈
nawal 나왈
neha 네하
nehru 네루
nga 응아
ngan 응언
ngo 응오
ngoc 응옥
nhi 니
nikhil 니킬
nirmala 니르말라
nisha 니샤
nitin 니틴
nugroho 누그로호
nunez 누녜스
nurul 누룰
obrien 오브라이언
ocampo 오캄포
omar 오마르
ortega 오르테가
osama 오사마
pablo 파블로
pacheco 파체코
padilla 파디야
padma 파드마
pandit 판디트
patil 파틸
pedro 페드로
pena 페냐
peng 펑
perea 페레아
pham 팜
phan 판
phil 필
phuc 푹
phuong 프엉
pooja 푸자
prabowo 프라보워
pradeep 프라디프
prasad 프라사드
preeti 프리티
priya 프리야
priyanka 프리양카
puja 푸자
putra 푸트라
putri 푸트리
qi 치
qian 첸
qiang 창
qin 친
qing 칭
quang 꽝
quynh 꾸인
rae 레이 래
rafael 라파엘
rahim 라힘
rahman 라만
rahmat 라맛
raj 라지
rajan 라잔
rajeev 라지브
rajendra 라젠드라
rajesh 라제시
rajiv 라지브
raman 라만
ramesh 라메시
rami 라미
ramon 라몬
rao 라오
raul 라울
ravi 라비
razak 라작
reddy 레디
rendra 렌드라
retno 레트노
ricardo 리카르도
rios 리오스
rizal 리살
roberto 로베르토
robles 로블레스
rodrigo 로드리고
rohan 로한
rojas 로하스
rosales 로살레스
rosario 로사리오
ruoxi 뤄시
saad 사드
said 사이드
salah 살라흐
salim 살림
salinas 살리나스
salman 살만
salvador 살바도르
sana 사나
sandhu 산두
sandoval 산도발
sania 사니아
santiago 산티아고
santos 산토스
saoirse 시어셔 시얼샤
satish 사티시
selim 셀림
selin 셀린
sergio 세르히오
serrano 세라노
setiawan 스티아완
shankar 샹카르
sharma 샤르마
shashi 샤시
shen 선
shetty 셰티
shilpa 실파
shruti 슈루티
shweta 슈웨타
sibal 시밸
sina 시나
sinead 시네이드
singh 싱
sinha 신하
siobhan 시본
siti 시티
solis 솔리스
sonali 소날리
sri 스리
su 수 쑤
suarez 수아레스
suharto 수하르토
sukarno 수카르노
sulaiman 술라이만
sultan 술탄
suman 수만
sundar 순다르
sunil 수닐
sunita 수니타
suresh 수레시
sushma 수슈마
susi 수시
susilo 수실로
tan 탄
tang 탕
tanjung 탄중
tariq 타리끄 타리크
tata 타타
taufiq 타우픽
thanh 타인 탄
thao 타오
thi 티
thu 투
thuy 투이
tian 톈
tolentino 톨렌티노
tong 퉁 통
trang 짱
trevino 트레비뇨
trinh 찐
trisha 트리샤
truong 쯔엉
tuan 뚜언 뚜안
tuyet 뚜옛
uday 우다이
umar 우마르
usama 우사마
usha 우샤
valdez 발데스
valencia 발렌시아
van 반 밴
vega 베가
velasquez 벨라스케스
velazquez 벨라스케스
vijay 비자이 비제이
vikram 비크람
villanueva 비야누에바
vinod 비노드
vivek 비벡
vo 보
vu 부
vy 비
wahid 와힛
walid 왈리드
wang 왕
wei 웨이
widodo 위도도
wijaya 위자야
wiranto 위란토
wulan 울란
xia 샤
xiao 샤오
xiaofeng 샤오펑
xiaohong 샤오훙
xiaoli 샤오리
xiaolong 샤오룽
xiaoming 샤오밍
xiaotong 샤오퉁
xiaowei 샤오웨이
xiaoyan 샤오옌
xiaoyu 샤오위
xie 셰
xin 신
xinyi 신이
xinyu 신위
xiuying 슈잉
xu 쉬
xuan 쉬안 쑤언
xue 쉐
xuemei 쉐메이
xueying 쉐잉
yao 야오
yasir 야시르
yasser 야세르
yifan 이판
yingying 잉잉
youssef 유수프
yuan 위안
yuhan 위한
yunus 유누스
yuqi 위치
yuting 위팅
yutong 위퉁
yuxin 위신
zahid 자힛
zainal 자이날
zainuddin 자이누딘
zamora 사모라
zeng 쩡
zhang 장
zhao 자오
zhen 전
zheng 정
zhihao 즈하오
zhiwei 즈웨이
zhiyuan 즈위안
zhong 중
zhou 저우
zhu 주
zihan 쯔한
zixuan 쯔쉬안
`;

export const ENGLISH_NAMES: ReadonlyMap<string, readonly string[]> = new Map(
  [GIVEN, MORE_GIVEN, US_SURNAMES, WORLD]
    .flatMap((text) => text.trim().split("\n"))
    .map((line) => {
      const [name, ...hangul] = line.split(" ");
      return [name!, hangul] as const;
    }),
);
