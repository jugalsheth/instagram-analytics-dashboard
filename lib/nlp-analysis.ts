import { InstagramMedia } from './store'

export interface SentimentAnalysis {
  score: number
  comparative: number
  label: 'positive' | 'neutral' | 'negative'
  words: string[]
}

export interface TopicAnalysis {
  topics: string[]
  keywords: string[]
  themes: string[]
}

export interface ContentInsight {
  sentiment: SentimentAnalysis
  topics: TopicAnalysis
  readability: number
  wordCount: number
  emotion: string
}

export interface MLInsights {
  overallSentiment: 'positive' | 'neutral' | 'negative'
  averageSentimentScore: number
  topTopics: Array<{ topic: string; frequency: number }>
  topKeywords: Array<{ keyword: string; frequency: number }>
  contentQuality: number
  engagementPredictors: Array<{ factor: string; impact: number }>
  recommendations: string[]
}

// Enhanced positive and negative word lists with fitness/social media context
const POSITIVE_WORDS = new Set([
  // General positive
  'great', 'excellent', 'amazing', 'wonderful', 'fantastic', 'awesome', 'love', 'best', 'good',
  'happy', 'joy', 'beautiful', 'perfect', 'brilliant', 'outstanding', 'superb', 'marvelous',
  'delightful', 'pleased', 'glad', 'grateful', 'thankful', 'excited', 'thrilled', 'proud',
  'success', 'achievement', 'win', 'victory', 'celebration', 'congratulations', 'incredible',
  'stunning', 'gorgeous', 'impressive', 'remarkable', 'exceptional', 'magnificent',
  // Fitness/wellness positive
  'gains', 'strong', 'progress', 'improve', 'transform', 'motivate', 'inspire', 'achieve',
  'dedicated', 'committed', 'discipline', 'consistency', 'growth', 'better', 'health', 'fitness',
  'proud', 'accomplish', 'grind', 'hustle', 'determined', 'powerful', 'energized', 'pumped',
  // Social/engagement positive
  'thank', 'appreciate', 'support', 'community', 'together', 'friends', 'family', 'special',
  'blessed', 'grateful', 'honored', 'excited', 'hype', 'fire', 'epic', 'legendary'
])

const NEGATIVE_WORDS = new Set([
  // General negative
  'bad', 'terrible', 'awful', 'horrible', 'worst', 'hate', 'disappointed', 'sad', 'angry',
  'frustrated', 'annoyed', 'upset', 'worried', 'afraid', 'scared', 'fear', 'failure', 'lose',
  'defeat', 'problem', 'issue', 'error', 'mistake', 'wrong', 'broken', 'damaged', 'ugly',
  'disgusting', 'pathetic', 'ridiculous', 'stupid', 'foolish', 'waste', 'regret', 'sorry',
  'unfortunate', 'disaster', 'crisis', 'emergency', 'danger', 'threat', 'pain', 'hurt',
  // Fitness/wellness negative
  'skip', 'lazy', 'excuse', 'quitting', 'giving', 'weak', 'failure', 'struggle', 'hard',
  'difficult', 'painful', 'injured', 'hurt', 'tired', 'exhausted', 'stuck', 'plateau'
])

/**
 * Simple sentiment analysis (browser-compatible)
 */
export function analyzeSentiment(text: string): SentimentAnalysis {
  if (!text || text.trim().length === 0) {
    return {
      score: 0,
      comparative: 0,
      label: 'neutral',
      words: [],
    }
  }

  const words = text.toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2)

  let positiveCount = 0
  let negativeCount = 0
  const sentimentWords: string[] = []

  words.forEach((word) => {
    if (POSITIVE_WORDS.has(word)) {
      positiveCount++
      sentimentWords.push(word)
    } else if (NEGATIVE_WORDS.has(word)) {
      negativeCount++
      sentimentWords.push(word)
    }
  })

  const score = positiveCount - negativeCount
  const comparative = words.length > 0 ? score / words.length : 0

  let label: 'positive' | 'neutral' | 'negative' = 'neutral'
  if (score > 2 || (score > 0 && comparative > 0.1)) label = 'positive'
  else if (score < -2 || (score < 0 && comparative < -0.1)) label = 'negative'

  return {
    score,
    comparative,
    label,
    words: sentimentWords,
  }
}

/**
 * Extract topics and keywords from text (browser-compatible)
 */
export function extractTopics(text: string): TopicAnalysis {
  if (!text || text.trim().length === 0) {
    return { topics: [], keywords: [], themes: [] }
  }

  // Extract hashtags
  const hashtagRegex = /#[\w]+/g
  const hashtags = text.match(hashtagRegex)?.map((h) => h.substring(1)) || []

  // Extract words (excluding common stop words)
  const stopWords = new Set([
    'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with',
    'by', 'from', 'as', 'is', 'was', 'are', 'were', 'be', 'been', 'being', 'have', 'has',
    'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'must',
    'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me',
    'him', 'her', 'us', 'them', 'my', 'your', 'his', 'her', 'its', 'our', 'their'
  ])

  const words = text
    .toLowerCase()
    .replace(/[^\w\s#]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 3 && !stopWords.has(w))

  // Count word frequencies
  const wordFreq: Record<string, number> = {}
  words.forEach((word) => {
    wordFreq[word] = (wordFreq[word] || 0) + 1
  })

  // Get top keywords
  const topKeywords = Object.entries(wordFreq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([word]) => word)

  // Extract topics (nouns - simplified heuristic: capitalized words and longer words)
  const topics = words
    .filter((w) => w.length > 5)
    .slice(0, 5)

  // Extract themes (common patterns)
  const themes = hashtags.slice(0, 5)

  return {
    topics,
    keywords: [...new Set([...topKeywords, ...hashtags])].slice(0, 10),
    themes,
  }
}

/**
 * Calculate readability score (simplified Flesch Reading Ease)
 */
export function calculateReadability(text: string): number {
  if (!text || text.trim().length === 0) return 0

  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0)
  const words = text.split(/\s+/).filter((w) => w.length > 0)

  if (sentences.length === 0 || words.length === 0) return 0

  const avgWordsPerSentence = words.length / sentences.length
  const avgSyllablesPerWord = words.reduce((sum, word) => {
    return sum + countSyllables(word)
  }, 0) / words.length

  // Simplified Flesch Reading Ease Score
  const score = 206.835 - (1.015 * avgWordsPerSentence) - (84.6 * avgSyllablesPerWord)

  return Math.max(0, Math.min(100, score))
}

function countSyllables(word: string): number {
  word = word.toLowerCase()
  if (word.length <= 3) return 1

  word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '')
  word = word.replace(/^y/, '')

  const matches = word.match(/[aeiouy]{1,2}/g)
  return matches ? matches.length : 1
}

/**
 * Analyze content for a single post
 */
export function analyzeContent(caption?: string): ContentInsight {
  const text = caption || ''

  const sentiment = analyzeSentiment(text)
  const topics = extractTopics(text)
  const readability = calculateReadability(text)
  const wordCount = text.split(/\s+/).filter((w) => w.length > 0).length

  let emotion = 'neutral'
  if (sentiment.score > 5) emotion = 'very_positive'
  else if (sentiment.score > 2) emotion = 'positive'
  else if (sentiment.score < -5) emotion = 'very_negative'
  else if (sentiment.score < -2) emotion = 'negative'

  return {
    sentiment,
    topics,
    readability,
    wordCount,
    emotion,
  }
}

/**
 * Generate ML-powered insights from all media
 */
export function generateMLInsights(media: InstagramMedia[]): MLInsights {
  if (media.length === 0) {
    return {
      overallSentiment: 'neutral',
      averageSentimentScore: 0,
      topTopics: [],
      topKeywords: [],
      contentQuality: 0,
      engagementPredictors: [],
      recommendations: [],
    }
  }

  const analyses = media.map((item) => analyzeContent(item.caption))

  const avgSentimentScore = analyses.reduce((sum, a) => sum + a.sentiment.comparative, 0) / analyses.length
  let overallSentiment: 'positive' | 'neutral' | 'negative' = 'neutral'
  if (avgSentimentScore > 0.1) overallSentiment = 'positive'
  else if (avgSentimentScore < -0.1) overallSentiment = 'negative'

  const topicFreq: Record<string, number> = {}
  const keywordFreq: Record<string, number> = {}

  analyses.forEach((analysis) => {
    analysis.topics.topics.forEach((topic) => {
      topicFreq[topic] = (topicFreq[topic] || 0) + 1
    })
    analysis.topics.keywords.forEach((keyword) => {
      keywordFreq[keyword] = (keywordFreq[keyword] || 0) + 1
    })
  })

  const topTopics = Object.entries(topicFreq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([topic, frequency]) => ({ topic, frequency }))

  const topKeywords = Object.entries(keywordFreq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([keyword, frequency]) => ({ keyword, frequency }))

  const avgReadability = analyses.reduce((sum, a) => sum + a.readability, 0) / analyses.length
  const avgWordCount = analyses.reduce((sum, a) => sum + a.wordCount, 0) / analyses.length
  const contentQuality = Math.min(100, (avgReadability * 0.5 + Math.min(avgWordCount / 5, 50)))

  const engagementPredictors: Array<{ factor: string; impact: number }> = []

  const highEngagementPosts = media
    .map((item, i) => ({
      item,
      analysis: analyses[i],
      engagement: (item.like_count || 0) + (item.comments_count || 0),
    }))
    .sort((a, b) => b.engagement - a.engagement)
    .slice(0, Math.max(1, Math.floor(media.length * 0.2)))

  if (highEngagementPosts.length > 0) {
    const avgSentimentHighEngagement = highEngagementPosts.reduce(
      (sum, p) => sum + p.analysis.sentiment.comparative,
      0
    ) / highEngagementPosts.length

    const avgReadabilityHighEngagement = highEngagementPosts.reduce(
      (sum, p) => sum + p.analysis.readability,
      0
    ) / highEngagementPosts.length

    if (avgSentimentHighEngagement > avgSentimentScore + 0.1) {
      engagementPredictors.push({
        factor: 'Positive sentiment',
        impact: Math.round((avgSentimentHighEngagement - avgSentimentScore) * 100),
      })
    }

    if (avgReadabilityHighEngagement > avgReadability + 5) {
      engagementPredictors.push({
        factor: 'Readability',
        impact: Math.round((avgReadabilityHighEngagement - avgReadability) * 0.5),
      })
    }
  }

  const recommendations: string[] = []

  if (overallSentiment === 'negative' && avgSentimentScore < -0.2) {
    recommendations.push('Consider using more positive language in your captions to improve engagement')
  }

  if (avgReadability < 30) {
    recommendations.push('Your captions may be too complex. Try using simpler language for better readability')
  }

  if (topTopics.length > 0) {
    recommendations.push(
      `Focus on topics like ${topTopics.slice(0, 3).map((t) => t.topic).join(', ')} which appear frequently in your content`
    )
  }

  if (avgWordCount < 10) {
    recommendations.push(
      'Longer captions (50-150 words) tend to perform better. Consider adding more context to your posts'
    )
  } else if (avgWordCount > 300) {
    recommendations.push(
      'Very long captions may reduce engagement. Try to keep captions concise (under 200 words)'
    )
  }

  if (topKeywords.length > 0 && !topKeywords.some((k) => k.keyword.startsWith('#'))) {
    recommendations.push(
      'Consider adding relevant hashtags to increase discoverability and reach'
    )
  }

  return {
    overallSentiment,
    averageSentimentScore: avgSentimentScore,
    topTopics,
    topKeywords,
    contentQuality,
    engagementPredictors,
    recommendations,
  }
}

