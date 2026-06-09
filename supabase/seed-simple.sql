-- 创建测试用户1
INSERT INTO users (phone, username, password_hash, role) VALUES
('13800000001', '小太阳', '$2a$10$dXJ3SW6G7P50lGmMkkmwe.20cQQubK3.HZWzG3YB1tlRy.fqvM/BGqDbe', 'user');

-- 创建测试用户2
INSERT INTO users (phone, username, password_hash, role) VALUES
('13800000002', '温暖的人', '$2a$10$dXJ3SW6G7P50lGmMkkmwe.20cQQubK3.HZWzG3YB1tlRy.fqvM/BGqDbe', 'user');

-- 创建测试用户3
INSERT INTO users (phone, username, password_hash, role) VALUES
('13800000003', '倾听者', '$2a$10$dXJ3SW6G7P50lGmMkkmwe.20cQQubK3.HZWzG3YB1tlRy.fqvM/BGqDbe', 'user');

-- 获取用户ID并插入情绪盲盒
DO $$
DECLARE
  user1_id UUID;
  user2_id UUID;
  user3_id UUID;
BEGIN
  SELECT id INTO user1_id FROM users WHERE username = '小太阳';
  SELECT id INTO user2_id FROM users WHERE username = '温暖的人';
  SELECT id INTO user3_id FROM users WHERE username = '倾听者';

  -- 插入情绪盲盒
  INSERT INTO boxes (user_id, content, emotion_type, is_public, allow_reply, is_featured, view_count, reply_count) VALUES
  (user1_id, '今天考试终于结束了！感觉整个人都轻松了，这段时间真的很焦虑，现在终于可以好好休息一下了～', 'happy', TRUE, TRUE, TRUE, 10, 3),
  (user2_id, '最近总觉得自己什么都做不好，身边的人都很优秀，只有我还在原地踏步，好迷茫...', 'lost', TRUE, TRUE, TRUE, 15, 5),
  (user3_id, '收到一封意外的鼓励信，真的很感动，原来还有人在乎我，谢谢这个温暖的世界！', 'happy', TRUE, TRUE, TRUE, 8, 2),
  (user1_id, '今天又被导师批评了，感觉自己的研究方向完全错了，不知道该怎么办...', 'anxious', TRUE, TRUE, TRUE, 20, 6),
  (user2_id, '终于找到志同道合的朋友了，我们一起努力学习，互相鼓励！', 'happy', TRUE, TRUE, TRUE, 12, 4),
  (user3_id, '最近天气很好，心情也跟着变好了，准备去公园走走～', 'happy', TRUE, TRUE, TRUE, 6, 1);
END $$;
