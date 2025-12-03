-- Create database
CREATE DATABASE autodeploy;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Connect to database 
\c autodeploy


CREATE TABLE users (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(60) NOT NULL, 
    created_at TIMESTAMPZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE projects (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    repo_name VARCHAR(200) NOT NULL,
    repo_url VARCHAR(500) NOT NULL,
    branch VARCHAR(100) DEFAULT 'main',
    image_name VARCHAR(500)
    created_at TIMESTAMPZ WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT unique_user_repo UNIQUE (user_id, repo_url)
);

