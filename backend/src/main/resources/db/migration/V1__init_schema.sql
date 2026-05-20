-- TradeMentor AI - Initial Database Schema
-- V1: Core tables

-- Users table
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'APPRENTICE',
    trade_category VARCHAR(100),
    preferred_language VARCHAR(10) DEFAULT 'en',
    email_verified BOOLEAN DEFAULT FALSE,
    verification_token VARCHAR(255),
    reset_token VARCHAR(255),
    reset_token_expiry TIMESTAMP,
    refresh_token VARCHAR(500),
    profile_image_url VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- Projects table
CREATE TABLE projects (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    trade_category VARCHAR(100) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    difficulty VARCHAR(50) NOT NULL DEFAULT 'BEGINNER',
    status VARCHAR(50) NOT NULL DEFAULT 'ASSIGNED',
    required_tools TEXT[],
    safety_checklist TEXT[],
    estimated_duration_hours INTEGER,
    completion_percentage INTEGER DEFAULT 0,
    ai_notes TEXT,
    xp_reward INTEGER DEFAULT 100,
    due_date TIMESTAMP,
    completed_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_projects_user_id ON projects(user_id);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_trade_category ON projects(trade_category);

-- Field logs table
CREATE TABLE field_logs (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    project_id BIGINT REFERENCES projects(id) ON DELETE SET NULL,
    work_date DATE NOT NULL DEFAULT CURRENT_DATE,
    work_notes TEXT NOT NULL,
    hours_worked DECIMAL(4,2) NOT NULL,
    mistakes TEXT,
    tools_used TEXT[],
    safety_observations TEXT,
    photo_urls TEXT[],
    completion_status VARCHAR(50) DEFAULT 'IN_PROGRESS',
    ai_feedback TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_field_logs_user_id ON field_logs(user_id);
CREATE INDEX idx_field_logs_work_date ON field_logs(work_date);

-- AI Drills table
CREATE TABLE ai_drills (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    trade_category VARCHAR(100) NOT NULL,
    scenario_title VARCHAR(255) NOT NULL,
    scenario_description TEXT NOT NULL,
    symptoms TEXT[],
    options JSONB NOT NULL,
    correct_answer INTEGER NOT NULL,
    explanation TEXT NOT NULL,
    safety_notes TEXT,
    difficulty VARCHAR(50) NOT NULL DEFAULT 'BEGINNER',
    xp_reward INTEGER DEFAULT 50,
    is_template BOOLEAN DEFAULT FALSE,
    completed BOOLEAN DEFAULT FALSE,
    completed_at TIMESTAMP,
    time_taken_seconds INTEGER,
    score INTEGER,
    xp_earned INTEGER DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ai_drills_user_id ON ai_drills(user_id);
CREATE INDEX idx_ai_drills_trade_category ON ai_drills(trade_category);
CREATE INDEX idx_ai_drills_is_template ON ai_drills(is_template);
CREATE INDEX idx_ai_drills_difficulty ON ai_drills(difficulty);

-- Skills table
CREATE TABLE skills (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    skill_name VARCHAR(100) NOT NULL,
    score DECIMAL(5,2) DEFAULT 0,
    xp BIGINT DEFAULT 0,
    level INTEGER DEFAULT 1,
    progress_percentage DECIMAL(5,2) DEFAULT 0,
    last_updated TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, skill_name)
);

CREATE INDEX idx_skills_user_id ON skills(user_id);

-- Certifications table
CREATE TABLE certifications (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    certification_name VARCHAR(255) NOT NULL,
    description TEXT,
    badge_icon VARCHAR(100),
    awarded_date TIMESTAMP,
    status VARCHAR(50) NOT NULL DEFAULT 'LOCKED',
    required_xp INTEGER DEFAULT 0,
    required_skills JSONB,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_certifications_user_id ON certifications(user_id);
CREATE INDEX idx_certifications_status ON certifications(status);

-- XP History table
CREATE TABLE xp_history (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    action VARCHAR(255) NOT NULL,
    xp_gained INTEGER NOT NULL,
    source_type VARCHAR(100),
    source_id BIGINT,
    timestamp TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_xp_history_user_id ON xp_history(user_id);
CREATE INDEX idx_xp_history_timestamp ON xp_history(timestamp);

-- Leaderboard table
CREATE TABLE leaderboard (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    total_xp BIGINT DEFAULT 0,
    rank INTEGER,
    drills_completed INTEGER DEFAULT 0,
    projects_completed INTEGER DEFAULT 0,
    certifications_earned INTEGER DEFAULT 0,
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_leaderboard_total_xp ON leaderboard(total_xp DESC);
CREATE INDEX idx_leaderboard_rank ON leaderboard(rank);

-- AI Cache table (for token efficiency)
CREATE TABLE ai_response_cache (
    id BIGSERIAL PRIMARY KEY,
    cache_key VARCHAR(500) NOT NULL UNIQUE,
    response_data JSONB NOT NULL,
    trade_category VARCHAR(100),
    difficulty VARCHAR(50),
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ai_cache_key ON ai_response_cache(cache_key);
CREATE INDEX idx_ai_cache_expires ON ai_response_cache(expires_at);
