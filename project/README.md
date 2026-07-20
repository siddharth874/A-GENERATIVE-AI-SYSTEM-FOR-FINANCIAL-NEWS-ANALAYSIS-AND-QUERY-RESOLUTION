# FinanceAI - Financial News Analysis System

A comprehensive Generative AI system for financial news analysis and query resolution, powered by Supabase and React.

## Features

### 1. News Dashboard
- **Add Financial News**: Submit articles with title, content, source, author, category, and related stock tickers
- **Automatic AI Analysis**: Each article is automatically analyzed for:
  - Sentiment analysis (positive, negative, neutral)
  - Key entity extraction (companies, people, locations)
  - AI-generated summary
  - Key insights extraction
  - Market impact assessment
- **Filter by Category**: View news by stocks, crypto, forex, commodities, economy, earnings, or all categories
- **Visual Sentiment Indicators**: Color-coded cards showing sentiment at a glance

### 2. AI Query Assistant
- **Natural Language Queries**: Ask questions about financial news in plain English
- **Intelligent Response Generation**: AI analyzes your query and searches through all articles to provide relevant answers
- **Multiple Query Types Supported**:
  - Trend analysis: "What are the latest trends in tech stocks?"
  - Sentiment analysis: "Any bearish news about major banks?"
  - Summaries: "Summarize recent crypto market movements"
  - Company mentions: "What companies reported positive earnings?"
  - General questions: "Tell me about recent economic news"
- **Query History**: View all your previous queries and responses
- **Context-Aware Responses**: Responses reference specific articles and provide detailed insights

## Technology Stack

- **Frontend**: React 18 with TypeScript
- **Styling**: Tailwind CSS
- **Database**: Supabase PostgreSQL
- **Backend**: Supabase Edge Functions (Deno)
- **Icons**: Lucide React
- **Build Tool**: Vite

## Database Schema

### Tables

1. **news_articles**: Stores financial news articles
   - Article metadata (title, content, source, author, URL)
   - Publication date
   - Category and related stock tickers

2. **news_analysis**: Stores AI-generated analysis
   - Sentiment and sentiment score
   - Key entities (companies, people, locations)
   - AI-generated summary
   - Key insights array
   - Market impact assessment

3. **user_queries**: Stores user queries and responses
   - Query text
   - AI-generated response
   - Relevant article references
   - Context used for response

## Edge Functions

### 1. analyze-news
Analyzes financial news articles using advanced sentiment analysis and entity extraction:
- Sentiment detection using keyword analysis
- Entity extraction (companies, people, locations)
- Automatic summary generation
- Market impact assessment
- Key insights identification

### 2. query-news
Handles user queries using Retrieval-Augmented Generation (RAG):
- Keyword extraction from queries
- Relevance scoring across all articles
- Context-aware response generation
- Multiple response types (trends, sentiment, summaries, company info, earnings)
- Intelligent article matching

## Getting Started

1. The application is already configured with Supabase
2. Visit the application to start using it immediately
3. Add your first financial news article using the "Add News" button
4. Watch as AI automatically analyzes the article
5. Use the Query Assistant to ask questions about your news database

## Usage Guide

### Adding News Articles

1. Click "Add News" button on the News Dashboard
2. Fill in the article details:
   - Title (required)
   - Content (required)
   - Source (e.g., Bloomberg, Reuters)
   - Author
   - URL
   - Category
   - Stock tickers (comma-separated)
3. Click "Add Article & Analyze"
4. The system will save the article and automatically run AI analysis

### Querying the News

1. Navigate to "AI Query Assistant" tab
2. Type your question in natural language
3. Click Send or press Enter
4. View the AI-generated response with references to relevant articles
5. Check query history to see previous questions and answers

## Example Queries

- "What are the latest trends in tech stocks?"
- "Summarize recent crypto market movements"
- "What companies reported positive earnings?"
- "Any bearish news about major banks?"
- "Show me positive sentiment articles about AI"
- "What's the market impact of recent economic news?"

## Security

- Row Level Security (RLS) enabled on all tables
- Public read access for articles and analysis
- Service role authentication for write operations
- Secure edge function deployment

## Performance

- Full-text search indexing on articles
- Optimized queries with proper indexes
- Efficient relevance scoring algorithm
- Response caching in query history

## Future Enhancements

- Real-time news feed integration
- Advanced NLP models for better analysis
- Custom alert system for specific keywords
- Export functionality for reports
- Multi-language support
- Time-series analysis for trend tracking
- Integration with financial data APIs
