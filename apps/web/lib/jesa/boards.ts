/**
 * 상 네 개에 무엇을 어느 줄에 놓는지다. 줄 안의 차례는 차리는 사람이 볼 때의 왼쪽부터다.
 * 자리의 근거는 `content/jesa/sources.ts` 에 있고, 자료가 자리를 말하지 않는 줄에는 `note` 를 단다.
 */
export const DISH_KINDS = [
  "rice", "soup", "cup", "spoon", "noodles", "jeon", "jeok", "fish", "tteok", "tang_meat", "tang_veg", "tang_fish", "po", "namul", "soy", "kimchi", "sikhye",
  "jujube", "chestnut", "pear", "persimmon", "apple", "sweets", "tteokguk", "songpyeon", "gui", "fruit",
] as const;
export type DishKind = (typeof DISH_KINDS)[number];

export const BOARD_KEYS = ["gije", "seol", "chuseok", "small"] as const;
export type BoardKey = (typeof BOARD_KEYS)[number];

export type RowNote = "free_row" | "free_fruit" | "free_all" | "more_people";

export interface BoardRow {
  dishes: readonly DishKind[];
  /** 한 줄이 이름 하나를 함께 쓴다. 탕 세 그릇이 그렇다. */
  together?: "tang";
  /** 자리를 못 박지 않는 줄이거나 곁들이는 줄이다. 그림 바로 아래에 글로 적는다. */
  note?: RowNote;
}

export const BOARDS: Readonly<Record<BoardKey, readonly BoardRow[]>> = {
  gije: [
    { dishes: ["rice", "spoon", "cup", "soup"] },
    { dishes: ["noodles", "jeon", "jeok", "fish", "tteok"] },
    { dishes: ["tang_meat", "tang_veg", "tang_fish"], together: "tang" },
    { dishes: ["po", "namul", "soy", "kimchi", "sikhye"], note: "free_row" },
    { dishes: ["jujube", "chestnut", "pear", "persimmon", "sweets"], note: "free_fruit" },
  ],
  seol: [{ dishes: ["spoon", "cup", "tteokguk"] }, { dishes: ["gui", "namul", "kimchi"] }, { dishes: ["chestnut", "apple", "pear", "persimmon"], note: "free_all" }],
  chuseok: [{ dishes: ["spoon", "cup", "songpyeon"] }, { dishes: ["gui", "namul", "kimchi"] }, { dishes: ["chestnut", "apple", "pear", "persimmon"], note: "free_all" }],
  small: [{ dishes: ["rice", "cup", "soup"] }, { dishes: ["namul", "gui", "fruit"], note: "more_people" }],
};
