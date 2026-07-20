import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

interface QueryRequest {
  query: string;
}

interface Article {
  id: string;
  title: string;
  content: string;
  category: string;
  source: string;
  published_at: string;
  tickers: string[];
}

interface Analysis {
  sentiment: string;
  summary: string;
  key_insights: string[];
  market_impact: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { query }: QueryRequest = await req.json();

    if (!query || query.trim().length === 0) {
      throw new Error('Query cannot be empty');
    }

    const relevantArticles = await findRelevantArticles(supabase, query);
    
    const response = generateResponse(query, relevantArticles);
    const context = relevantArticles.map(a => `${a.title}: ${a.content.slice(0, 200)}...`).join('\n\n');

    const { data: savedQuery, error: insertError } = await supabase
      .from('user_queries')
      .insert({
        query_text: query,
        response: response,
        relevant_articles: relevantArticles.map(a => a.id),
        context_used: context.slice(0, 1000),
      })
      .select()
      .single();

    if (insertError) {
      throw insertError;
    }

    return new Response(
      JSON.stringify(savedQuery),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error) {
    console.error('Error processing query:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  }
});

async function findRelevantArticles(supabase: any, query: string): Promise<Array<Article & { analysis?: Analysis }>> {
  const queryLower = query.toLowerCase();
  const keywords = extractKeywords(queryLower);

  const { data: articles, error } = await supabase
    .from('news_articles')
    .select(`
      *,
      analysis:news_analysis(*)
    `)
    .order('published_at', { ascending: false })
    .limit(50);

  if (error || !articles) {
    return [];
  }

  const scoredArticles = articles.map((article: any) => {
    let score = 0;
    const titleLower = article.title.toLowerCase();
    const contentLower = article.content.toLowerCase();
    const fullText = `${titleLower} ${contentLower}`;

    keywords.forEach((keyword: string) => {
      if (titleLower.includes(keyword)) score += 3;
      if (contentLower.includes(keyword)) score += 1;
    });

    if (article.tickers && Array.isArray(article.tickers)) {
      article.tickers.forEach((ticker: string) => {
        if (queryLower.includes(ticker.toLowerCase())) {
          score += 5;
        }
      });
    }

    if (article.analysis && Array.isArray(article.analysis) && article.analysis.length > 0) {
      const analysis = article.analysis[0];
      if (queryLower.includes(analysis.sentiment)) score += 2;
    }

    return {
      ...article,
      analysis: Array.isArray(article.analysis) && article.analysis.length > 0 ? article.analysis[0] : undefined,
      score,
    };
  });

  scoredArticles.sort((a: any, b: any) => b.score - a.score);

  return scoredArticles.filter((a: any) => a.score > 0).slice(0, 5);
}

function extractKeywords(query: string): string[] {
  const stopWords = ['what', 'are', 'the', 'is', 'in', 'on', 'at', 'to', 'for', 'of', 'and', 'or', 'about', 'any', 'how', 'why', 'when', 'where', 'which', 'who', 'do', 'does', 'did'];
  const words = query.toLowerCase().split(/\s+/);
  return words.filter(word => word.length > 3 && !stopWords.includes(word));
}

function generateResponse(query: string, articles: Array<Article & { analysis?: Analysis }>): string {
  if (articles.length === 0) {
    return "I couldn't find any relevant articles in the database to answer your query. Try adding more financial news articles or rephrasing your question.";
  }

  const queryLower = query.toLowerCase();
  let response = '';

  if (queryLower.includes('trend') || queryLower.includes('latest')) {
    response = buildTrendResponse(articles);
  } else if (queryLower.includes('sentiment') || queryLower.includes('positive') || queryLower.includes('negative') || queryLower.includes('bullish') || queryLower.includes('bearish')) {
    response = buildSentimentResponse(articles);
  } else if (queryLower.includes('summar')) {
    response = buildSummaryResponse(articles);
  } else if (queryLower.includes('company') || queryLower.includes('companies')) {
    response = buildCompanyResponse(articles);
  } else if (queryLower.includes('earnings')) {
    response = buildEarningsResponse(articles);
  } else {
    response = buildGeneralResponse(articles, query);
  }

  return response;
}

function buildTrendResponse(articles: Array<Article & { analysis?: Analysis }>): string {
  const categories = new Map<string, number>();
  const sentiments = { positive: 0, negative: 0, neutral: 0 };

  articles.forEach(article => {
    categories.set(article.category, (categories.get(article.category) || 0) + 1);
    if (article.analysis) {
      sentiments[article.analysis.sentiment as keyof typeof sentiments]++;
    }
  });

  const topCategory = Array.from(categories.entries()).sort((a, b) => b[1] - a[1])[0];
  const dominantSentiment = Object.entries(sentiments).sort((a, b) => b[1] - a[1])[0];

  return `Based on ${articles.length} recent articles, the most active sector is **${topCategory[0]}** with ${topCategory[1]} article(s). The overall market sentiment is **${dominantSentiment[0]}** (${dominantSentiment[1]} out of ${articles.length} articles).\n\nKey headlines:\n${articles.slice(0, 3).map(a => `• ${a.title} (${a.source})`).join('\n')}\n\nThe current news cycle suggests ${dominantSentiment[0] === 'positive' ? 'optimistic' : dominantSentiment[0] === 'negative' ? 'cautious' : 'mixed'} market conditions in the ${topCategory[0]} sector.`;
}

function buildSentimentResponse(articles: Array<Article & { analysis?: Analysis }>): string {
  const withAnalysis = articles.filter(a => a.analysis);
  if (withAnalysis.length === 0) {
    return `Found ${articles.length} relevant article(s), but none have sentiment analysis yet. Please analyze the articles first.`;
  }

  const positive = withAnalysis.filter(a => a.analysis?.sentiment === 'positive');
  const negative = withAnalysis.filter(a => a.analysis?.sentiment === 'negative');
  const neutral = withAnalysis.filter(a => a.analysis?.sentiment === 'neutral');

  let response = `**Sentiment Analysis Summary** (${withAnalysis.length} articles analyzed):\n\n`;
  response += `✅ Positive: ${positive.length} article(s) (${Math.round(positive.length / withAnalysis.length * 100)}%)\n`;
  response += `⚠️ Neutral: ${neutral.length} article(s) (${Math.round(neutral.length / withAnalysis.length * 100)}%)\n`;
  response += `❌ Negative: ${negative.length} article(s) (${Math.round(negative.length / withAnalysis.length * 100)}%)\n\n`;

  if (positive.length > 0) {
    response += `**Most Positive:** ${positive[0].title}\n`;
    if (positive[0].analysis?.market_impact) {
      response += `Impact: ${positive[0].analysis.market_impact}\n\n`;
    }
  }

  if (negative.length > 0) {
    response += `**Most Concerning:** ${negative[0].title}\n`;
    if (negative[0].analysis?.market_impact) {
      response += `Impact: ${negative[0].analysis.market_impact}`;
    }
  }

  return response;
}

function buildSummaryResponse(articles: Array<Article & { analysis?: Analysis }>): string {
  let response = `**Summary of ${articles.length} Relevant Articles:**\n\n`;
  
  articles.slice(0, 5).forEach((article, idx) => {
    response += `${idx + 1}. **${article.title}** (${article.source})\n`;
    if (article.analysis?.summary) {
      response += `   ${article.analysis.summary}\n`;
    } else {
      response += `   ${article.content.slice(0, 150)}...\n`;
    }
    response += `\n`;
  });

  return response;
}

function buildCompanyResponse(articles: Array<Article & { analysis?: Analysis }>): string {
  const companies = new Set<string>();
  const tickers = new Set<string>();

  articles.forEach(article => {
    if (article.tickers) {
      article.tickers.forEach(ticker => tickers.add(ticker));
    }
    if (article.analysis?.key_entities?.companies) {
      article.analysis.key_entities.companies.forEach(company => companies.add(company));
    }
  });

  let response = `**Company Mentions in Recent News:**\n\n`;
  
  if (tickers.size > 0) {
    response += `Tickers: ${Array.from(tickers).join(', ')}\n\n`;
  }

  if (companies.size > 0) {
    response += `Companies: ${Array.from(companies).join(', ')}\n\n`;
  }

  response += `**Related Articles:**\n`;
  articles.slice(0, 3).forEach((article, idx) => {
    response += `${idx + 1}. ${article.title}\n`;
  });

  return response;
}

function buildEarningsResponse(articles: Array<Article & { analysis?: Analysis }>): string {
  const earningsArticles = articles.filter(a => 
    a.category === 'earnings' || 
    a.content.toLowerCase().includes('earnings') ||
    a.title.toLowerCase().includes('earnings')
  );

  if (earningsArticles.length === 0) {
    return "No specific earnings reports found in the recent news. The available articles cover other financial topics.";
  }

  let response = `**Earnings Report Summary (${earningsArticles.length} article(s)):**\n\n`;
  
  earningsArticles.slice(0, 5).forEach((article, idx) => {
    response += `${idx + 1}. **${article.title}**\n`;
    if (article.analysis) {
      response += `   Sentiment: ${article.analysis.sentiment}\n`;
      if (article.analysis.key_insights.length > 0) {
        response += `   Key Insight: ${article.analysis.key_insights[0]}\n`;
      }
    }
    response += `\n`;
  });

  return response;
}

function buildGeneralResponse(articles: Array<Article & { analysis?: Analysis }>, query: string): string {
  let response = `Based on your query "${query}", I found ${articles.length} relevant article(s):\n\n`;
  
  articles.slice(0, 3).forEach((article, idx) => {
    response += `**${idx + 1}. ${article.title}**\n`;
    response += `Source: ${article.source} | Category: ${article.category}\n`;
    
    if (article.analysis) {
      response += `Sentiment: ${article.analysis.sentiment}\n`;
      if (article.analysis.summary) {
        response += `${article.analysis.summary}\n`;
      }
    } else {
      response += `${article.content.slice(0, 150)}...\n`;
    }
    response += `\n`;
  });

  return response;
}
