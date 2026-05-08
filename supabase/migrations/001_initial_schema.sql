-- Create custom types
CREATE TYPE user_role AS ENUM ('student', 'teacher', 'supervisor');
CREATE TYPE difficulty_level AS ENUM ('easy', 'medium', 'hard');
CREATE TYPE question_type AS ENUM ('multiple_choice', 'text_input');
CREATE TYPE friendship_status AS ENUM ('pending', 'accepted');
CREATE TYPE leaderboard_period AS ENUM ('all_time', 'monthly', 'weekly', 'daily');

-- users table (extends supabase auth.users)
CREATE TABLE public.users (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    public_id VARCHAR(7) UNIQUE NOT NULL,
    role user_role NOT NULL DEFAULT 'student',
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    country TEXT DEFAULT 'Монгол Улс',
    aimag TEXT NOT NULL,
    duureg TEXT NOT NULL,
    school_id UUID, -- We'll add FK after creating schools table
    grade INT CHECK (grade >= 1 AND grade <= 12),
    group_class TEXT,
    avatar_url TEXT,
    auth_provider TEXT,
    xp BIGINT DEFAULT 0,
    level INT DEFAULT 1,
    total_score BIGINT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    last_active_at TIMESTAMPTZ DEFAULT NOW()
);

-- schools table
CREATE TABLE public.schools (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    aimag TEXT NOT NULL,
    duureg TEXT NOT NULL,
    type TEXT
);

ALTER TABLE public.users ADD CONSTRAINT fk_school FOREIGN KEY (school_id) REFERENCES public.schools(id) ON DELETE SET NULL;

-- courses table
CREATE TABLE public.courses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    teacher_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    subject TEXT NOT NULL,
    grade INT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    is_public BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- lessons table
CREATE TABLE public.lessons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    chapter TEXT,
    topic TEXT,
    source_pdf_id TEXT,
    youtube_url_mn TEXT,
    youtube_url_en TEXT,
    ai_generated BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- questions table
CREATE TABLE public.questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lesson_id UUID REFERENCES public.lessons(id) ON DELETE CASCADE NOT NULL,
    type question_type NOT NULL DEFAULT 'multiple_choice',
    question_text TEXT NOT NULL,
    options JSONB, -- Array of strings for multiple choice
    correct_answer TEXT NOT NULL,
    difficulty difficulty_level NOT NULL DEFAULT 'medium',
    time_limit_seconds INT DEFAULT 30,
    explanation TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- game_sessions table
CREATE TABLE public.game_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE NOT NULL,
    lesson_id UUID REFERENCES public.lessons(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'in_progress', -- in_progress, paused, completed
    started_at TIMESTAMPTZ DEFAULT NOW(),
    ended_at TIMESTAMPTZ,
    paused_at TIMESTAMPTZ,
    current_question_idx INT DEFAULT 0,
    answers JSONB DEFAULT '[]'::jsonb, -- Array of user answers
    score INT DEFAULT 0,
    xp_earned INT DEFAULT 0
);

-- leaderboard_entries table
CREATE TABLE public.leaderboard_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE, -- NULL means global
    period leaderboard_period NOT NULL,
    score BIGINT DEFAULT 0,
    rank INT,
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, course_id, period)
);

-- friendships table
CREATE TABLE public.friendships (
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    friend_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    status friendship_status NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY(user_id, friend_id)
);

-- user_history table (tracks last 30 games per user)
CREATE TABLE public.user_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    session_id UUID REFERENCES public.game_sessions(id) ON DELETE CASCADE NOT NULL,
    played_at TIMESTAMPTZ DEFAULT NOW(),
    score INT NOT NULL,
    xp_earned INT NOT NULL,
    accuracy NUMERIC(5,2) -- e.g. 85.50 for 85.5%
);

-- RLS (Row Level Security) basics
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leaderboard_entries ENABLE ROW LEVEL SECURITY;

-- Allow reading public courses
CREATE POLICY "Public courses are viewable by everyone." ON public.courses
    FOR SELECT USING (is_public = true);

-- Allow reading all users
CREATE POLICY "Users are viewable by everyone." ON public.users
    FOR SELECT USING (true);
