/** 이름 읽기 시험의 자료다. 이름 글자만 둔다. */
const words = (text: string): string[] => text.trim().split(/\s+/);

/** 한국 이름이 아닌 흔한 이름이다. 미국에서 흔한 이름을 모았다. */
export const NOT_KOREAN = words(`
liam noah oliver james elijah mateo theodore henry lucas william benjamin levi sebastian jack ezra michael daniel leo owen samuel hudson alexander asher luca ethan john
david jackson joseph mason luke matthew julian dylan elias jacob maverick gabriel logan aiden thomas isaac miles grayson santiago anthony wyatt carter jayden ezekiel
caleb cooper josiah charles christopher isaiah nolan cameron nathan joshua kai waylon angel lincoln andrew roman adrian aaron wesley ian thiago axel brooks bennett
weston rowan christian theo beau eli silas jonathan ryan leonardo walker jaxon micah everett robert enzo parker jeremiah jose colton luka easton landon jordan amir gael
austin adam jameson august xavier myles dominic damian nicholas jace carson atlas adriel kayden hunter river greyson emmett harrison vincent milo jasper giovanni jonah
zion connor sawyer arthur ryder archer lorenzo declan emiliano luis diego george evan jaxson carlos graham juan kingston nathaniel matteo legend malachi jason leon
dawson bryson amari calvin ivan chase cole ashton ace arlo dean brayden jude hayden max matias rhett jayce elliott alan braxton kaiden zachary jesus emmanuel adonis
charlie judah tyler elliot antonio emilio camden stetson maxwell ryker justin kevin messiah finn bentley ayden zayden felix nicolas miguel maddox beckett tate caden
beckham andres alejandro alex jesse brody tucker jett barrett knox hayes peter timothy joel edward griffin xander oscar victor abraham brandon abel richard callum riley
patrick karter malakai eric grant israel milan gavin rafael tatum kairo elian kyrie louis lukas javier nico avery rory aziel ismael jeremy zayn cohen simon marcus steven
mark dallas tristan lane blake paul paxton bryce nash crew kash kenneth omar colt lennox king walter emerson phoenix jaylen derek muhammad ellis kaleb preston jorge zane
kayson cade tobias otto kaden remington atticus finley holden jax cash martin ronan maximiliano malcolm romeo josue francisco bodhi cyrus koa angelo aidan jensen erick
hendrix warren bryan cody leonel onyx ali andre jaziel clayton saint dante reid casey brian gideon niko maximus colter kyler brady zyaire cristian cayden harvey cruz
dakota damien manuel anderson cairo colin joaquin ezequiel karson callan briggs khalil wade jared fernando ari colson kylian archie banks bowen kade daxton jaden rhys
sonny zander eduardo iker sullivan bradley raymond odin spencer stephen prince jay lawson travis sergio desmond johnathan corbin ricardo hector jaiden quinton roberto
trevor dalton hugo ruben cesar armani frank donovan raiden marshall winston gunner kameron wilder orion rodrigo conrad fabian collin edwin edgar troy jaime erik garrett
royal nehemiah pedro reed damon shane alijah gage philip julius trey royce keegan mohamed cassius olivia emma charlotte amelia sophia mia isabella ava evelyn luna harper
sofia camila eleanor elizabeth violet scarlett emily hazel lily gianna aurora penelope aria nora chloe ellie mila layla abigail ella isla eliana nova madison zoe ivy
grace lucy willow emilia naomi victoria stella elena hannah valentina maya zoey delilah leah lainey lillian paisley genesis madelyn sadie sophie leilani addison natalie
josephine alice ruby claire kinsley everly emery adeline kennedy maeve audrey autumn athena eden iris anna eloise jade maria caroline brooklyn quinn aaliyah vivian
liliana gabriella hailey sarah savannah cora madeline natalia ariana lydia lyla clara allison aubrey millie melody ayla serenity bella skylar josie lucia daisy raelynn
eva juniper samantha elliana eliza rylee nevaeh hadley alaia julia amara rose ashley remi georgia adalynn melanie amira margaret piper brielle mary freya cecilia esther
arya sienna summer peyton sage valerie magnolia emersyn catalina margot everleigh alina sloane brianna oakley valeria blakely kehlani oaklynn ximena isabel juliette
amaya elsie isabelle alana june reagan faith wren mckenna jasmine ember juliana daniela hallie camille teagan aspen margaux olive kaia adelyn cordelia lila selena
catherine saylor sara molly rosalie amy arabella lilah iyla nicole phoebe elaina ana jordyn tessa kylie londyn gracie jocelyn harlow trinity mckenzie nyla callie octavia
vera alani ariella genevieve eve vivienne ada alaina gemma norah izabella lucille noelle wrenley maisie annie zara daphne payton aliyah journee brynlee ariel kimberly
presley harmony aitana mariana kendall rebecca hope makayla london adaline laila lilly reese alivia ruth diana alayna rachel sutton angela elise lola celeste oakleigh
evangeline jayla fiona sydney morgan kayla leila mariah melissa michelle anastasia paige taylor alora delaney nayeli cataleya palmer andrea collins raegan ariyah brooke
gabriela miriam elle marley jane charlee jennifer katherine kali myla veronica lennon heidi thea blair luciana gwendolyn esme annabelle esmeralda maggie camryn lana
poppy adelaide stephanie lia scarlet camilla alessandra cali helen alessia vanessa aniyah jacqueline hattie noa mckinley miley amani ophelia frances leighton alexandria
nadia lena mabel jessica juliet lauren talia keira haven madilyn kira allie malia aileen skye joy ainsley fatima laura nina kelsey regina joanna april felicity gia
ryleigh mira danna carmen raven danielle bianca patricia linda barbara susan karen lisa nancy betty sandra donna carol amanda deborah sharon cynthia dorothy kathleen
shirley brenda pamela christine debra carolyn janet heather diane julie joyce kelly christina joan virginia judith megan cheryl teresa martha gloria janice kathryn ann
judy amber jean denise marilyn beverly brittany theresa alexis doris lori tiffany ronald gary larry scott gregory dennis jerry douglas kyle harold carl gerald keith
roger terry lawrence sean joe billy bruce ralph roy eugene bobby johnny randy howard russell alfredo alma alyson amelie angelica angelique annabel annette antoinette
armando arnold beatriz becky bernadette bernard bertha bessie bethany blanche bonnie bridget caitlin candace candice carla carrie cassandra cassidy cathy chad chandler
charlene chester chantal clarissa claude claudia clifford clinton colleen constance corey courtney cristina curtis cyndi darlene darrell darren dawn deanna debbie della
desiree devin devon dexter diamond dolores dominique doreen dwayne dwight earl edith edna eileen elisa elisabeth elsa elvira erika erma ernest estelle ethel eunice faye
felicia floyd frederick freda gail gene geneva gerard gertrude ginger gina giselle glenn greta gretchen guadalupe gwen herbert herman hilda hillary ida ingrid irma
jaclyn janelle janie jasmin jeanette jeannie jeffery jenna jerome jodi johnnie jolene juanita kara kari karl katelyn kathy katrina kay kendra kenny kerry kirk kirsten
krista kristen kristina kristin kurt lance latoya leroy leslie lester leticia lindsay lindsey lloyd lois lonnie loretta lorraine lynn marcella marcia marcos marsha
marvin maureen maurice maxine melba melinda meredith mildred milton mindy misty mitchell monique muriel myra myrtle nadine natasha neil nelson norma norman pablo
`);

/** 미국 인구조사(2010)의 흔한 성 200위다. */
export const US_SURNAMES = words(`
smith johnson williams brown jones garcia miller davis rodriguez martinez hernandez lopez gonzalez wilson anderson thomas taylor moore jackson martin
lee perez thompson white harris sanchez clark ramirez lewis robinson walker young allen king wright scott torres nguyen hill flores
green adams nelson baker hall rivera campbell mitchell carter roberts gomez phillips evans turner diaz parker cruz edwards collins reyes
stewart morris morales murphy cook rogers gutierrez ortiz morgan cooper peterson bailey reed kelly howard ramos kim cox ward richardson
watson brooks chavez wood james bennett gray mendoza ruiz hughes price alvarez castillo sanders patel myers long ross foster jimenez
powell jenkins perry russell sullivan bell coleman butler henderson barnes gonzales fisher vasquez simmons romero jordan patterson alexander hamilton graham
reynolds griffin wallace moreno west cole hayes bryant herrera gibson ellis tran medina aguilar stevens murray ford castro marshall owens
harrison fernandez mcdonald woods washington kennedy wells vargas henry chen freeman webb tucker guzman burns crawford olson simpson porter hunter
gordon mendez silva shaw snyder mason dixon munoz hunt hicks holmes palmer wagner black robertson boyd rose stone salazar fox
warren mills meyer rice schmidt garza daniels ferguson nichols stephens soto weaver ryan gardner payne grant dunn kelley spencer hawkins
`);

/** 널리 쓰는 적기로 적은 한국 이름이다. 로마자 표기법과 다른 것이 많다. */
export const WIDE_SPELLINGS: readonly (readonly [string, string])[] = words(`
Areum=아름 Baekhyun=백현 Beomgyu=범규 Bogum=보검 Boram=보람 Boyoung=보영 Chaewon=채원 Chaeyoung=채영 Changbin=창빈 Changkyun=창균 Chanwoo=찬우 Chanyeol=찬열 Chulsoo=철수
Daesung=대성 Dahyun=다현 Donghae=동해 Donghyuck=동혁 Dongwoo=동우 Dongwook=동욱 Doyoung=도영 Eunchae=은채 Eunhye=은혜 Eunji=은지 Eunjung=은정 Eunkyung=은경 Eunyoung=은영
Gaeul=가을 Geonwoo=건우 Gunwoo=건우 Haechan=해찬 Haerin=해린 Haneul=하늘 Hansol=한솔 Heechul=희철 Heejin=희진 Heeseung=희승 Heesoo=희수 Heeyoung=희영 Hoseok=호석
Hyein=혜인 Hyekyo=혜교 Hyeri=혜리 Hyeyoung=혜영 Hyojin=효진 Hyoyeon=효연 Hyunah=현아 Hyungwon=형원 Hyunjin=현진 Hyunjung=현정 Hyunsoo=현수 Hyunwoo=현우 Insoo=인수
Inyoung=인영 Jaehyun=재현 Jaemin=재민 Jaewook=재욱 Jaeyoung=재영 Jennie=제니 Jeonghan=정한 Jeongin=정인 Jeongyeon=정연 Jieun=지은 Jihoon=지훈 Jihye=지혜 Jihyo=지효
Jimin=지민 Jinwoo=진우 Jinyoung=진영 Jisoo=지수 Jisung=지성 Jiyong=지용 Jiyoung=지영 Jongdae=종대 Jongin=종인 Jongsuk=종석 Joohyun=주현 Jooheon=주헌 Joongki=중기
Joonyoung=준영 Jungkook=정국 Jungwon=정원 Jungyeon=정연 Junhee=준희 Junho=준호 Junmyeon=준면 Juyeon=주연 Kihyun=기현 Kyuhyun=규현 Kyunghee=경희 Kyungmin=경민 Kyungsoo=경수
Kyungsook=경숙 Leeseo=이서 Mijung=미정 Mikyung=미경 Minah=민아 Mingyu=민규 Minho=민호 Minhyuk=민혁 Minji=민지 Minjun=민준 Minseok=민석 Minyoung=민영 Misook=미숙
Miyeon=미연 Myungsoo=명수 Namjoon=남준 Nayeon=나연 Ryeowook=려욱 Sanghoon=상훈 Sangwoo=상우 Sehun=세훈 Seohyun=서현 Seojoon=서준 Seokjin=석진 Seokmin=석민 Seongmin=성민
Seulgi=슬기 Seungcheol=승철 Seungho=승호 Seunghyun=승현 Seungkwan=승관 Seungmin=승민 Seungwan=승완 Seungwoo=승우 Shinhye=신혜 Siwon=시원 Sohee=소희 Sojin=소진 Songyi=송이
Soobin=수빈 Soohyun=수현 Soojin=수진 Sookyung=수경 Soonyoung=순영 Sooyoung=수영 Soyeon=소연 Suhyun=수현 Sumin=수민 Sunghoon=성훈 Sungho=성호 Sungmin=성민 Sunmi=선미
Sunoo=선우 Sunyoung=선영 Taehyun=태현 Taehyung=태형 Taemin=태민 Taeyang=태양 Taeyeon=태연 Wonwoo=원우 Wonyoung=원영 Woobin=우빈 Wooyoung=우영 Yejin=예진 Yerim=예림
Yewon=예원 Yeonjun=연준 Yeonwoo=연우 Yonghwa=용화 Yoona=윤아 Yoonah=윤아 Yoongi=윤기 Yoonhee=윤희 Yoojung=유정 Youngbae=영배 Younghee=영희 Youngho=영호 Youngsoo=영수
Youngsook=영숙 Yujin=유진 Yumi=유미 Yunjin=윤진 Yura=유라 Yuri=유리
`).map((one) => one.split("=") as [string, string]);
