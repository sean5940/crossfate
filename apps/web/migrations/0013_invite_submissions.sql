-- 같은 초대에 같은 입력으로 낸 제출을 궁합 하나로 모은다(ADR-0060 2.2).
-- input_key 는 정규화한 폼 값의 지문("v1:" + sha256 hex)이고 원문 값은 담지 않는다.
-- 추가만 하는 표라 옛 코드는 이 표를 읽지 않는다.
CREATE TABLE IF NOT EXISTS invite_submissions (
  invite_id  TEXT NOT NULL,
  input_key  TEXT NOT NULL,
  match_id   TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (invite_id, input_key)
);
