-- =============================================
-- EduGame MN — Supabase Database Setup Script
-- БҮХ SQL-г сонгоод → Run дарна уу (1 удаа)
-- =============================================

-- 1. Custom types
CREATE TYPE user_role AS ENUM ('student', 'teacher', 'supervisor');
CREATE TYPE difficulty_level AS ENUM ('easy', 'medium', 'hard');
CREATE TYPE question_type AS ENUM ('multiple_choice', 'text_input');
CREATE TYPE friendship_status AS ENUM ('pending', 'accepted');
CREATE TYPE leaderboard_period AS ENUM ('all_time', 'monthly', 'weekly', 'daily');

-- 2. Schools table
CREATE TABLE public.schools (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    aimag TEXT NOT NULL,
    duureg TEXT NOT NULL,
    type TEXT
);

-- 3. Users table
CREATE TABLE public.users (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    public_id VARCHAR(7) UNIQUE NOT NULL,
    role user_role NOT NULL DEFAULT 'student',
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    country TEXT DEFAULT 'Монгол Улс',
    aimag TEXT NOT NULL,
    duureg TEXT NOT NULL,
    school_id UUID REFERENCES public.schools(id) ON DELETE SET NULL,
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

-- 4. Courses table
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

-- 5. Lessons table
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

-- 6. Questions table
CREATE TABLE public.questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lesson_id UUID REFERENCES public.lessons(id) ON DELETE CASCADE NOT NULL,
    type question_type NOT NULL DEFAULT 'multiple_choice',
    question_text TEXT NOT NULL,
    options JSONB,
    correct_answer TEXT NOT NULL,
    difficulty difficulty_level NOT NULL DEFAULT 'medium',
    time_limit_seconds INT DEFAULT 30,
    explanation TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Game sessions table
CREATE TABLE public.game_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE NOT NULL,
    lesson_id UUID REFERENCES public.lessons(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'in_progress',
    started_at TIMESTAMPTZ DEFAULT NOW(),
    ended_at TIMESTAMPTZ,
    paused_at TIMESTAMPTZ,
    current_question_idx INT DEFAULT 0,
    answers JSONB DEFAULT '[]'::jsonb,
    score INT DEFAULT 0,
    xp_earned INT DEFAULT 0
);

-- 8. Leaderboard entries table
CREATE TABLE public.leaderboard_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE,
    period leaderboard_period NOT NULL,
    score BIGINT DEFAULT 0,
    rank INT,
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, course_id, period)
);

-- 9. Friendships table
CREATE TABLE public.friendships (
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    friend_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    status friendship_status NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY(user_id, friend_id)
);

-- 10. User history table
CREATE TABLE public.user_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    session_id UUID REFERENCES public.game_sessions(id) ON DELETE CASCADE NOT NULL,
    played_at TIMESTAMPTZ DEFAULT NOW(),
    score INT NOT NULL,
    xp_earned INT NOT NULL,
    accuracy NUMERIC(5,2)
);

-- 11. Auto-create user trigger (signup үед автоматаар public.users мөр үүсгэх)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
DECLARE
  v_public_id VARCHAR(7);
  v_school_id UUID;
  v_school_name TEXT;
  v_role user_role;
BEGIN
  LOOP
    v_public_id := floor(random() * 9000000 + 1000000)::text;
    BEGIN
      EXIT WHEN NOT EXISTS (SELECT 1 FROM public.users WHERE public_id = v_public_id);
    END;
  END LOOP;

  IF (new.raw_user_meta_data->>'role') IN ('student', 'teacher', 'supervisor') THEN
    v_role := (new.raw_user_meta_data->>'role')::user_role;
  ELSE
    v_role := 'student'::user_role;
  END IF;

  v_school_name := new.raw_user_meta_data->>'school';
  IF v_school_name IS NOT NULL AND v_school_name != '' THEN
    SELECT id INTO v_school_id FROM public.schools
    WHERE name = v_school_name
      AND aimag = (new.raw_user_meta_data->>'aimag')
      AND duureg = (new.raw_user_meta_data->>'duureg')
    LIMIT 1;

    IF v_school_id IS NULL THEN
      INSERT INTO public.schools (name, aimag, duureg, type)
      VALUES (v_school_name, COALESCE(new.raw_user_meta_data->>'aimag', ''),
              COALESCE(new.raw_user_meta_data->>'duureg', ''), 'ЕБС')
      RETURNING id INTO v_school_id;
    END IF;
  END IF;

  INSERT INTO public.users (id, public_id, role, first_name, last_name, country,
    aimag, duureg, school_id, grade, group_class)
  VALUES (new.id, v_public_id, v_role,
    COALESCE(new.raw_user_meta_data->>'first_name', ''),
    COALESCE(new.raw_user_meta_data->>'last_name', ''),
    COALESCE(new.raw_user_meta_data->>'country', 'Монгол Улс'),
    COALESCE(new.raw_user_meta_data->>'aimag', ''),
    COALESCE(new.raw_user_meta_data->>'duureg', ''),
    v_school_id,
    NULLIF(new.raw_user_meta_data->>'grade', '')::INT,
    new.raw_user_meta_data->>'group_class');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 12. Storage bucket (PDF uploads)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('pdfs', 'pdfs', true, 52428800, ARRAY['application/pdf']::text[])
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Allow teachers to upload pdfs"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'pdfs' AND
  (auth.uid() IN (SELECT id FROM public.users WHERE role IN ('teacher', 'supervisor'))));

CREATE POLICY "Allow public read access to pdfs"
ON storage.objects FOR SELECT TO public
USING (bucket_id = 'pdfs');

-- 13. Row Level Security
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leaderboard_entries ENABLE ROW LEVEL SECURITY;

-- 14. Policies
CREATE POLICY "Public courses are viewable by everyone." ON public.courses
    FOR SELECT USING (is_public = true);
CREATE POLICY "Users are viewable by everyone." ON public.users
    FOR SELECT USING (true);
CREATE POLICY "Users can update their own profile." ON public.users
    FOR UPDATE USING (auth.uid() = id);

-- 15. PostgREST schema cache refresh (mandatory)
NOTIFY pgrst, 'reload schema';
