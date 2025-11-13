-- Create enum for user roles
CREATE TYPE public.app_role AS ENUM ('admin', 'client');

-- Create profiles table
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text UNIQUE NOT NULL,
  full_name text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create user_roles table
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer function to check roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Life Stages table
CREATE TABLE public.life_stages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  order_index int,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.life_stages ENABLE ROW LEVEL SECURITY;

-- Life Stage Detailed Information
CREATE TABLE public.life_stage_details (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  life_stage_id uuid REFERENCES public.life_stages(id) ON DELETE CASCADE,
  detail_key text NOT NULL,
  detail_value text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.life_stage_details ENABLE ROW LEVEL SECURITY;

-- Indicators table
CREATE TABLE public.indicators (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  category text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.indicators ENABLE ROW LEVEL SECURITY;

-- Detailed Indicators by Life Stage
CREATE TABLE public.detailed_indicators (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  life_stage_id uuid REFERENCES public.life_stages(id) ON DELETE CASCADE,
  indicator_id uuid REFERENCES public.indicators(id) ON DELETE CASCADE,
  weight numeric(5,2),
  threshold_value numeric(10,2),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.detailed_indicators ENABLE ROW LEVEL SECURITY;

-- Personal Details
CREATE TABLE public.personal_details (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  date_of_birth date,
  gender text,
  address text,
  phone text,
  disability_type text,
  disability_percentage numeric(5,2),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id)
);

ALTER TABLE public.personal_details ENABLE ROW LEVEL SECURITY;

-- Reflection Questions
CREATE TABLE public.reflection_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_text text NOT NULL,
  question_type text,
  life_stage_id uuid REFERENCES public.life_stages(id),
  indicator_id uuid REFERENCES public.indicators(id),
  order_index int,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.reflection_questions ENABLE ROW LEVEL SECURITY;

-- Reflection Answers
CREATE TABLE public.reflection_answers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  question_id uuid REFERENCES public.reflection_questions(id) ON DELETE CASCADE,
  answer_value text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, question_id)
);

ALTER TABLE public.reflection_answers ENABLE ROW LEVEL SECURITY;

-- Attribution Forms
CREATE TABLE public.attribution_forms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  allocation_amount numeric(12,2),
  allocation_bracket text,
  allocation_date date,
  status text DEFAULT 'pending',
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.attribution_forms ENABLE ROW LEVEL SECURITY;

-- Day to Day Balance Planner
CREATE TABLE public.balance_planner (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  date date NOT NULL,
  income numeric(12,2),
  expenses numeric(12,2),
  balance numeric(12,2),
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.balance_planner ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- RLS Policies for user_roles
CREATE POLICY "Users can view own roles"
  ON public.user_roles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all roles"
  ON public.user_roles FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for life_stages
CREATE POLICY "Anyone can view life stages"
  ON public.life_stages FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage life stages"
  ON public.life_stages FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for life_stage_details
CREATE POLICY "Anyone can view life stage details"
  ON public.life_stage_details FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage life stage details"
  ON public.life_stage_details FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for indicators
CREATE POLICY "Anyone can view indicators"
  ON public.indicators FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage indicators"
  ON public.indicators FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for detailed_indicators
CREATE POLICY "Anyone can view detailed indicators"
  ON public.detailed_indicators FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage detailed indicators"
  ON public.detailed_indicators FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for personal_details
CREATE POLICY "Users can view own personal details"
  ON public.personal_details FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own personal details"
  ON public.personal_details FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own personal details"
  ON public.personal_details FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all personal details"
  ON public.personal_details FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for reflection_questions
CREATE POLICY "Anyone can view reflection questions"
  ON public.reflection_questions FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage reflection questions"
  ON public.reflection_questions FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for reflection_answers
CREATE POLICY "Users can view own reflection answers"
  ON public.reflection_answers FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own reflection answers"
  ON public.reflection_answers FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own reflection answers"
  ON public.reflection_answers FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all reflection answers"
  ON public.reflection_answers FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for attribution_forms
CREATE POLICY "Users can view own attribution forms"
  ON public.attribution_forms FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own attribution forms"
  ON public.attribution_forms FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can manage all attribution forms"
  ON public.attribution_forms FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for balance_planner
CREATE POLICY "Users can view own balance planner"
  ON public.balance_planner FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own balance planner"
  ON public.balance_planner FOR ALL
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all balance planners"
  ON public.balance_planner FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

-- Trigger for updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_life_stages_updated_at BEFORE UPDATE ON public.life_stages
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_life_stage_details_updated_at BEFORE UPDATE ON public.life_stage_details
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_indicators_updated_at BEFORE UPDATE ON public.indicators
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_detailed_indicators_updated_at BEFORE UPDATE ON public.detailed_indicators
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_personal_details_updated_at BEFORE UPDATE ON public.personal_details
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_reflection_answers_updated_at BEFORE UPDATE ON public.reflection_answers
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_attribution_forms_updated_at BEFORE UPDATE ON public.attribution_forms
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_balance_planner_updated_at BEFORE UPDATE ON public.balance_planner
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();