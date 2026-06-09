-- 插入情绪盲盒数据（假设用户已存在）

INSERT INTO boxes (user_id, content, emotion_type, is_public, allow_reply, is_featured, view_count, reply_count)
SELECT
  id,
  '今天考试终于结束了！感觉整个人都轻松了，这段时间真的很焦虑，现在终于可以好好休息一下了～',
  'happy',
  TRUE,
  TRUE,
  TRUE,
  10,
  3
FROM users WHERE username = '小太阳'
LIMIT 1;

INSERT INTO boxes (user_id, content, emotion_type, is_public, allow_reply, is_featured, view_count, reply_count)
SELECT
  id,
  '最近总觉得自己什么都做不好，身边的人都很优秀，只有我还在原地踏步，好迷茫...',
  'lost',
  TRUE,
  TRUE,
  TRUE,
  15,
  5
FROM users WHERE username = '小太阳'
LIMIT 1;

INSERT INTO boxes (user_id, content, emotion_type, is_public, allow_reply, is_featured, view_count, reply_count)
SELECT
  id,
  '收到一封意外的鼓励信，真的很感动，原来还有人在乎我，谢谢这个温暖的世界！',
  'happy',
  TRUE,
  TRUE,
  TRUE,
  8,
  2
FROM users WHERE username = '小太阳'
LIMIT 1;

INSERT INTO boxes (user_id, content, emotion_type, is_public, allow_reply, is_featured, view_count, reply_count)
SELECT
  id,
  '今天又被导师批评了，感觉自己的研究方向完全错了，不知道该怎么办...',
  'anxious',
  TRUE,
  TRUE,
  TRUE,
  20,
  6
FROM users WHERE username = '小太阳'
LIMIT 1;

INSERT INTO boxes (user_id, content, emotion_type, is_public, allow_reply, is_featured, view_count, reply_count)
SELECT
  id,
  '终于找到志同道合的朋友了，我们一起努力学习，互相鼓励！',
  'happy',
  TRUE,
  TRUE,
  TRUE,
  12,
  4
FROM users WHERE username = '小太阳'
LIMIT 1;

INSERT INTO boxes (user_id, content, emotion_type, is_public, allow_reply, is_featured, view_count, reply_count)
SELECT
  id,
  '最近天气很好，心情也跟着变好了，准备去公园走走～',
  'happy',
  TRUE,
  TRUE,
  TRUE,
  6,
  1
FROM users WHERE username = '小太阳'
LIMIT 1;
