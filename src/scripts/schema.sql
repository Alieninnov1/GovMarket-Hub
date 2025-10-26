-- GovMarket Hub Database Schema

-- Create database (run this separately)
-- CREATE DATABASE govmarket_hub;

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Stakeholders table
CREATE TABLE stakeholders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    identity JSONB NOT NULL,
    profile JSONB NOT NULL,
    participation JSONB NOT NULL,
    preferences JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Proposals table
CREATE TABLE proposals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(50) NOT NULL CHECK (category IN ('infrastructure', 'research', 'community', 'education', 'other')),
    status VARCHAR(50) NOT NULL CHECK (status IN ('draft', 'submitted', 'under_review', 'approved', 'rejected', 'funded', 'completed')),
    funding JSONB NOT NULL,
    author JSONB NOT NULL,
    supporters JSONB DEFAULT '[]'::jsonb,
    ai_analysis JSONB,
    tags TEXT[] DEFAULT '{}',
    attachments JSONB DEFAULT '[]'::jsonb,
    external_links JSONB DEFAULT '[]'::jsonb,
    deadline TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Markets table
CREATE TABLE markets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    type VARCHAR(20) NOT NULL CHECK (type IN ('qv', 'qf', 'hybrid')),
    status VARCHAR(20) NOT NULL CHECK (status IN ('active', 'paused', 'completed', 'cancelled')),
    config JSONB NOT NULL,
    participants JSONB DEFAULT '[]'::jsonb,
    proposals TEXT[] DEFAULT '{}',
    results JSONB,
    timeline JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Resources table
CREATE TABLE resources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    type VARCHAR(50) NOT NULL CHECK (type IN ('funding', 'expertise', 'infrastructure', 'data', 'community')),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    value JSONB NOT NULL,
    availability JSONB NOT NULL,
    provider JSONB NOT NULL,
    requirements JSONB NOT NULL,
    metadata JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Votes table
CREATE TABLE votes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    market_id UUID REFERENCES markets(id) ON DELETE CASCADE,
    proposal_id UUID REFERENCES proposals(id) ON DELETE CASCADE,
    stakeholder_id UUID REFERENCES stakeholders(id) ON DELETE CASCADE,
    vote_weight DECIMAL(10,4) NOT NULL,
    contribution DECIMAL(18,8) NOT NULL,
    confidence DECIMAL(3,2) NOT NULL CHECK (confidence >= 0 AND confidence <= 1),
    reasoning TEXT,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    transaction_hash VARCHAR(66)
);

-- Credit balances table
CREATE TABLE credit_balances (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    stakeholder_id UUID REFERENCES stakeholders(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    balance DECIMAL(18,8) NOT NULL,
    currency VARCHAR(10) NOT NULL,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Credit exchanges table
CREATE TABLE credit_exchanges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    stakeholder_id UUID REFERENCES stakeholders(id) ON DELETE CASCADE,
    from_credit VARCHAR(50) NOT NULL,
    to_resource UUID REFERENCES resources(id) ON DELETE CASCADE,
    amount DECIMAL(18,8) NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_stakeholders_wallet_address ON stakeholders USING GIN ((identity->>'walletAddress'));
CREATE INDEX idx_stakeholders_github_username ON stakeholders USING GIN ((identity->>'githubUsername'));
CREATE INDEX idx_proposals_category ON proposals(category);
CREATE INDEX idx_proposals_status ON proposals(status);
CREATE INDEX idx_proposals_author_id ON proposals USING GIN ((author->>'stakeholderId'));
CREATE INDEX idx_proposals_created_at ON proposals(created_at);
CREATE INDEX idx_markets_type ON markets(type);
CREATE INDEX idx_markets_status ON markets(status);
CREATE INDEX idx_markets_created_at ON markets(created_at);
CREATE INDEX idx_votes_market_id ON votes(market_id);
CREATE INDEX idx_votes_proposal_id ON votes(proposal_id);
CREATE INDEX idx_votes_stakeholder_id ON votes(stakeholder_id);
CREATE INDEX idx_resources_type ON resources(type);
CREATE INDEX idx_resources_provider_id ON resources USING GIN ((provider->>'stakeholderId'));

-- Create triggers for updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_stakeholders_updated_at BEFORE UPDATE ON stakeholders
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_proposals_updated_at BEFORE UPDATE ON proposals
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_markets_updated_at BEFORE UPDATE ON markets
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_resources_updated_at BEFORE UPDATE ON resources
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
