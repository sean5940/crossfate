/** 토정비결 괘 하나의 글. `months` 는 1월부터 12월까지다. */
export type TojeongReading = {
  overview: string;
  months: readonly [
    string, string, string, string, string, string,
    string, string, string, string, string, string,
  ];
};
