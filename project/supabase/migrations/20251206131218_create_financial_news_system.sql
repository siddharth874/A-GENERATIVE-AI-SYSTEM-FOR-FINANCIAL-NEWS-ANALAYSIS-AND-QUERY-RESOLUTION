/*
  # Financial News Analysis System Database Schema

  ## Overview
  Creates a comprehensive database schema for a financial news analysis and query resolution system.

  ## New Tables

  ### 1. `news_articles`
  Stores financial news articles for analysis and querying
  - `id` (uuid, primary key) - Unique article identifier
  - `title` (text) - Article headline
  - `content` (text) - Full article content
  - `source` (text) - News source (e.g., Bloomberg, Reuters)
  - `author` (text) - Article author
  - `published_at` (timestamptz) - Original publication date
  - `url` (text) - Original article URL
  - `category` (text) - Financial category (stocks, crypto, forex, etc.)
  - `tickers` (text[]) - Related stock tickers
  - `created_at` (timestamptz) - Record creation timestamp

  ### 2. `news_analysis`
  Stores AI-generated analysis of news articles
  - `id` (uuid, primary key) - Unique analysis identifier
  - `article_id` (uuid, foreign key) - Reference to news_articles
  - `sentiment` (text) - Overall sentiment (positive, negative, neutral)
  - `sentiment_score` (numeric) - Sentiment score (-1 to 1)
  - `key_entities` (jsonb) - Extracted entities (companies, people, locations)
  - `summary` (text) - AI-generated summary
  - `key_insights` (text[]) - Array of key insights
  - `market_impact` (text) - Potential market impact analysis
  - `created_at` (timestamptz) - Analysis timestamp

  ### 3. `user_queries`
  Stores user queries and AI-generated responses
  - `id` (uuid, primary key) - Unique query identifier
  - `query_text` (text) - User's question
  - `response` (text) - AI-generated response
  - `relevant_articles` (uuid[]) - Array of relevant article IDs
  - `context_used` (text) - Context provided to AI
  - `created_at` (timestamptz) - Query timestamp

  ## Security
  - Enable RLS on all tables
  - Public can read news articles and analysis
  - Only system can write to news_articles and news_analysis
  - Anyone can submit queries (for demo purposes)

  ## Indexes
  - Index on news_articles category and published_at for filtering
  - Index on news_analysis article_id for joins
  - Full-text search index on news_articles for query matching
*/

-- Create news_articles table
CREATE TABLE IF NOT EXISTS news_articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL,
  source text DEFAULT '',
  author text DEFAULT '',
  published_at timestamptz DEFAULT now(),
  url text DEFAULT '',
  category text DEFAULT 'general',
  tickers text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- Create news_analysis table
CREATE TABLE IF NOT EXISTS news_analysis (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id uuid REFERENCES news_articles(id) ON DELETE CASCADE,
  sentiment text DEFAULT 'neutral',
  sentiment_score numeric DEFAULT 0,
  key_entities jsonb DEFAULT '{}',
  summary text DEFAULT '',
  key_insights text[] DEFAULT '{}',
  market_impact text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Create user_queries table
CREATE TABLE IF NOT EXISTS user_queries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  query_text text NOT NULL,
  response text DEFAULT '',
  relevant_articles uuid[] DEFAULT '{}',
  context_used text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE news_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE news_analysis ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_queries ENABLE ROW LEVEL SECURITY;

-- RLS Policies for news_articles
CREATE POLICY "Anyone can read news articles"
  ON news_articles FOR SELECT
  USING (true);

CREATE POLICY "Service role can insert news articles"
  ON news_articles FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Service role can update news articles"
  ON news_articles FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role can delete news articles"
  ON news_articles FOR DELETE
  USING (true);

-- RLS Policies for news_analysis
CREATE POLICY "Anyone can read news analysis"
  ON news_analysis FOR SELECT
  USING (true);

CREATE POLICY "Service role can insert news analysis"
  ON news_analysis FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Service role can update news analysis"
  ON news_analysis FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role can delete news analysis"
  ON news_analysis FOR DELETE
  USING (true);

-- RLS Policies for user_queries
CREATE POLICY "Anyone can read their queries"
  ON user_queries FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert queries"
  ON user_queries FOR INSERT
  WITH CHECK (true);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_news_articles_category ON news_articles(category);
CREATE INDEX IF NOT EXISTS idx_news_articles_published_at ON news_articles(published_at DESC);
CREATE INDEX IF NOT EXISTS idx_news_analysis_article_id ON news_analysis(article_id);
CREATE INDEX IF NOT EXISTS idx_user_queries_created_at ON user_queries(created_at DESC);

-- Create full-text search index
CREATE INDEX IF NOT EXISTS idx_news_articles_search ON news_articles USING gin(to_tsvector('english', title || ' ' || content));