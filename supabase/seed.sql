-- 插入管理员账号（密码: admin123，实际使用时需要修改）
INSERT INTO users (phone, username, password_hash, role) VALUES
('13800000000', '管理员', '$2a$10$xYourHashedPasswordHere', 'admin');

-- 插入示例情绪盲盒数据
INSERT INTO boxes (user_id, content, emotion_type, is_public, allow_reply, view_count, reply_count) VALUES
(
    (SELECT id FROM users WHERE username = '示例用户' LIMIT 1),
    '今天考试终于结束了！感觉整个人都轻松了，这段时间真的很焦虑，现在终于可以好好休息一下了～',
    'happy',
    TRUE,
    TRUE,
    10,
    3
),
(
    (SELECT id FROM users WHERE username = '示例用户' LIMIT 1),
    '最近总觉得自己什么都做不好，身边的人都很优秀，只有我还在原地踏步，好迷茫...',
    'lost',
    TRUE,
    TRUE,
    15,
    5
),
(
    (SELECT id FROM users WHERE username = '示例用户' LIMIT 1),
    '收到一封意外的鼓励信，真的很感动，原来还有人在乎我，谢谢这个温暖的世界！',
    'happy',
    TRUE,
    TRUE,
    8,
    2
),
(
    (SELECT id FROM users WHERE username = '示例用户' LIMIT 1),
    '今天又被导师批评了，感觉自己的研究方向完全错了，不知道该怎么办...',
    'anxious',
    TRUE,
    TRUE,
    20,
    6
);

-- 插入示例回复数据
INSERT INTO replies (box_id, user_id, content, like_count) VALUES
((SELECT id FROM boxes ORDER BY created_at LIMIT 1), (SELECT id FROM users WHERE username = '示例用户2' LIMIT 1), '恭喜恭喜！好好放松一下吧，你一定付出了很多努力！', 5),
((SELECT id FROM boxes ORDER BY created_at LIMIT 1), (SELECT id FROM users WHERE username = '示例用户3' LIMIT 1), '考试结束就是新的开始，相信你会有更好的未来～', 3),
((SELECT id FROM boxes ORDER BY created_at OFFSET 1 LIMIT 1), (SELECT id FROM users WHERE username = '示例用户' LIMIT 1), '每个人都有自己的节奏，不要太和别人比较，你已经很棒了！', 8),
((SELECT id FROM boxes ORDER BY created_at OFFSET 2 LIMIT 1), (SELECT id FROM users WHERE username = '示例用户' LIMIT 1), '世界真的很温暖，你值得被爱！', 4);
