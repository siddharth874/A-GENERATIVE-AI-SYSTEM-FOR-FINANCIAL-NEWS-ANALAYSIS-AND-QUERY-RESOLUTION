export interface Database {
  public: {
    Tables: {
      news_articles: {
        Row: NewsArticle;
        Insert: Omit<NewsArticle, 'id' | 'created_at'>;
        Update: Partial<Omit<NewsArticle, 'id' | 'created_at'>>;
      };
      news_analysis: {
        Row: NewsAnalysis;
        Insert: Omit<NewsAnalysis, 'id' | 'created_at'>;
        Update: Partial<Omit<NewsAnalysis, 'id' | 'created_at'>>;
      };
      user_queries: {
        Row: UserQuery;
        Insert: Omit<UserQuery, 'id' | 'created_at'>;
        Update: Partial<Omit<UserQuery, 'id' | 'created_at'>>;
      };
    };
  };
}

export interface NewsArticle {
  id: string;
  title: string;
  content: string;
  source: string;
  author: string;
  published_at: string;
  url: string;
  category: string;
  tickers: string[];
  created_at: string;
}

export interface NewsAnalysis {
  id: string;
  article_id: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  sentiment_score: number;
  key_entities: {
    companies?: string[];
    people?: string[];
    locations?: string[];
  };
  summary: string;
  key_insights: string[];
  market_impact: string;
  created_at: string;
}

export interface UserQuery {
  id: string;
  query_text: string;
  response: string;
  relevant_articles: string[];
  context_used: string;
  created_at: string;
}

export interface ArticleWithAnalysis extends NewsArticle {
  analysis?: NewsAnalysis;
}
