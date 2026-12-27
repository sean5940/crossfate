/**
 * 일본어 말마디다. 히라가나 뒤에 한자나 가타카나가 오는 자리, 두 이름을 잇는 「と」 뒤, 조건을 말하는 「れば」 뒤에서 나눈다.
 * 한자 앞에 붙은 「お」 는 떼지 않는다.
 */
const JA_PHRASE = /(?:\u304a(?=[\u4e00-\u9fff]))?.*?(?:[\u3041-\u309f](?=[\u30a1-\u30fa\u4e00-\u9fff])|[\u30a1-\u30fc\u4e00-\u9fff]\u3068|\u308c\u3070|.$)/g;

/** 띄어 쓰지 않는 일본어의 짧은 글을 줄이 바뀌어도 되는 자리에서 나눈다. 다른 언어의 글은 한 덩어리로 낸다. */
export function jaPhrases(text: string): readonly string[] {
  return text.match(JA_PHRASE) ?? [text];
}
