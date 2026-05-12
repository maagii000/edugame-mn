-- Trigger to insert into public.users after a user signs up via Supabase Auth

CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS trigger AS $$
DECLARE
  v_public_id VARCHAR(7);
  v_school_id UUID;
  v_school_name TEXT;
  v_role user_role;
BEGIN
  -- Generate unique 7-digit public_id (e.g. 1234567)
  LOOP
    v_public_id := floor(random() * 9000000 + 1000000)::text;
    BEGIN
      EXIT WHEN NOT EXISTS (SELECT 1 FROM public.users WHERE public_id = v_public_id);
    END;
  END LOOP;

  -- Parse Role
  IF (new.raw_user_meta_data->>'role') IN ('student', 'teacher', 'supervisor') THEN
    v_role := (new.raw_user_meta_data->>'role')::user_role;
  ELSE
    v_role := 'student'::user_role;
  END IF;

  -- Handle school lookup or insertion based on name, aimag, duureg
  v_school_name := new.raw_user_meta_data->>'school';
  IF v_school_name IS NOT NULL AND v_school_name != '' THEN
    SELECT id INTO v_school_id FROM public.schools 
    WHERE name = v_school_name 
      AND aimag = (new.raw_user_meta_data->>'aimag')
      AND duureg = (new.raw_user_meta_data->>'duureg')
    LIMIT 1;

    IF v_school_id IS NULL THEN
      INSERT INTO public.schools (name, aimag, duureg, type)
      VALUES (
        v_school_name, 
        COALESCE(new.raw_user_meta_data->>'aimag', ''), 
        COALESCE(new.raw_user_meta_data->>'duureg', ''),
        'ЕБС'
      ) RETURNING id INTO v_school_id;
    END IF;
  END IF;

  -- Insert user
  INSERT INTO public.users (
    id, 
    public_id,
    role,
    first_name, 
    last_name, 
    country,
    aimag,
    duureg,
    school_id,
    grade,
    group_class
  ) VALUES (
    new.id, 
    v_public_id,
    v_role,
    COALESCE(new.raw_user_meta_data->>'first_name', ''), 
    COALESCE(new.raw_user_meta_data->>'last_name', ''), 
    COALESCE(new.raw_user_meta_data->>'country', 'Монгол Улс'),
    COALESCE(new.raw_user_meta_data->>'aimag', ''),
    COALESCE(new.raw_user_meta_data->>'duureg', ''),
    v_school_id,
    NULLIF(new.raw_user_meta_data->>'grade', '')::INT,
    new.raw_user_meta_data->>'group_class'
  );

  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Update Users table RLS
DROP POLICY IF EXISTS "Users are viewable by everyone." ON public.users;
CREATE POLICY "Users are viewable by everyone." ON public.users
    FOR SELECT USING (true);

CREATE POLICY "Users can update their own profile." ON public.users
    FOR UPDATE USING (auth.uid() = id);

