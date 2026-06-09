-- 启用 UUID 扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 用户表
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE,
    phone VARCHAR(20) UNIQUE,
    student_id VARCHAR(50) UNIQUE,
    username VARCHAR(50) NOT NULL,
    password_hash VARCHAR(255),
    avatar_url VARCHAR(500),
    school VARCHAR(100),
    grade VARCHAR(20),
    is_frozen BOOLEAN DEFAULT FALSE,
    role VARCHAR(20) DEFAULT 'user', -- 'user' or 'admin'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 情绪盲盒表
CREATE TABLE boxes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    images TEXT[], -- 图片URL数组
    emotion_type VARCHAR(20) DEFAULT 'neutral', -- happy, sad, anxious, lost, angry, neutral
    is_public BOOLEAN DEFAULT TRUE,
    allow_reply BOOLEAN DEFAULT TRUE,
    is_featured BOOLEAN DEFAULT FALSE, -- 精选标记
    view_count INTEGER DEFAULT 0,
    reply_count INTEGER DEFAULT 0,
    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 回复表
CREATE TABLE replies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    box_id UUID REFERENCES boxes(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    like_count INTEGER DEFAULT 0,
    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 点赞表
CREATE TABLE likes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reply_id UUID REFERENCES replies(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE (reply_id, user_id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 管理员登录日志表
CREATE TABLE admin_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    admin_id UUID REFERENCES users(id),
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建索引
CREATE INDEX idx_public_boxes ON boxes (is_public, is_deleted, created_at DESC);
CREATE INDEX idx_featured_boxes ON boxes (is_featured, is_deleted);
CREATE INDEX idx_user_boxes ON boxes (user_id, is_deleted);
CREATE INDEX idx_box_replies ON replies (box_id, is_deleted, created_at);
CREATE INDEX idx_user_replies ON replies (user_id, is_deleted);
CREATE INDEX idx_reply_likes ON likes (reply_id);
CREATE INDEX idx_user_likes ON likes (user_id);

-- 创建更新时间戳的触发器函数
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 为所有表添加更新时间戳触发器
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_boxes_updated_at BEFORE UPDATE ON boxes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_replies_updated_at BEFORE UPDATE ON replies
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 创建增量函数
CREATE OR REPLACE FUNCTION increment_box_view_count(box_id UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE boxes SET view_count = view_count + 1 WHERE id = box_id;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION increment_box_reply_count(box_id UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE boxes SET reply_count = reply_count + 1 WHERE id = box_id;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION decrement_box_reply_count(box_id UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE boxes SET reply_count = GREATEST(reply_count - 1, 0) WHERE id = box_id;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION increment_reply_like_count(reply_id UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE replies SET like_count = like_count + 1 WHERE id = reply_id;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION decrement_reply_like_count(reply_id UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE replies SET like_count = GREATEST(like_count - 1, 0) WHERE id = reply_id;
END;
$$ LANGUAGE plpgsql;

-- 启用 Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE boxes ENABLE ROW LEVEL SECURITY;
ALTER TABLE replies ENABLE ROW LEVEL SECURITY;
ALTER TABLE likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_logs ENABLE ROW LEVEL SECURITY;

-- users 表策略：管理员可读写，用户可读所有人和写自己
CREATE POLICY "users_select_all" ON users FOR SELECT USING (true);
CREATE POLICY "users_insert_own" ON users FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "users_update_own" ON users FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "users_delete_own" ON users FOR DELETE USING (auth.uid() = id);

-- boxes 表策略：所有人可读公开盲盒，创建者可读写自己的盲盒
CREATE POLICY "boxes_select_public" ON boxes FOR SELECT USING (is_public = true AND is_deleted = false);
CREATE POLICY "boxes_select_own" ON boxes FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "boxes_insert_own" ON boxes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "boxes_update_own" ON boxes FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "boxes_delete_own" ON boxes FOR DELETE USING (auth.uid() = user_id);

-- replies 表策略：所有人可读未删除回复，创建者可读写自己的回复
CREATE POLICY "replies_select_all" ON replies FOR SELECT USING (is_deleted = false);
CREATE POLICY "replies_insert_own" ON replies FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "replies_update_own" ON replies FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "replies_delete_own" ON replies FOR DELETE USING (auth.uid() = user_id);

-- likes 表策略：所有人可读，只能操作自己的点赞
CREATE POLICY "likes_select_all" ON likes FOR SELECT USING (true);
CREATE POLICY "likes_insert_own" ON likes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "likes_delete_own" ON likes FOR DELETE USING (auth.uid() = user_id);

-- admin_logs 表策略：仅管理员可读写
CREATE POLICY "admin_logs_admin" ON admin_logs FOR ALL USING (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);
