import { InstagramMedia } from './store'
import { analyzeContent, ContentInsight } from './nlp-analysis'

export interface AdvancedMLInsights {
  contentStrategy: {
    optimalCaptionLength: number
    optimalPostingFrequency: string
    bestContentType: string
    captionStyleScore: number
  }
  engagementAnalysis: {
    avgEngagementRate: number
    topEngagementFactors: Array<{ factor: string; correlation: number; impact: 'high' | 'medium' | 'low' }>
    engagementTrend: 'increasing' | 'decreasing' | 'stable'
    peakEngagementDays: string[]
  }
  contentQuality: {
    readabilityScore: number
    captionDiversity: number
    hashtagEffectiveness: number
    callToActionUsage: number
  }
  audienceAlignment: {
    sentimentMatch: number
    topicConsistency: number
    nicheAlignment: number
  }
  recommendations: Array<{
    priority: 'high' | 'medium' | 'low'
    category: string
    title: string
    description: string
    actionableSteps: string[]
  }>
  predictions: {
    estimatedNextPostEngagement: number
    growthPotential: number
    improvementAreas: string[]
  }
}

/**
 * Enhanced ML-powered insights generator
 */
export function generateAdvancedMLInsights(media: InstagramMedia[]): AdvancedMLInsights {
  if (media.length === 0) {
    return getEmptyInsights()
  }

  const analyses = media.map((item) => analyzeContent(item.caption))
  const engagementData = media.map((item, i) => ({
    item,
    analysis: analyses[i],
    engagement: (item.like_count || 0) + (item.comments_count || 0),
    engagementScore: calculateEngagementScore(item),
    timestamp: new Date(item.timestamp),
  }))

  // Content Strategy Analysis
  const captionLengths = analyses.map((a) => a.wordCount)
  const optimalCaptionLength = Math.round(
    captionLengths.reduce((sum, len) => sum + len, 0) / captionLengths.length
  )

  const postingFrequency = calculatePostingFrequency(engagementData.map((d) => d.timestamp))
  
  const contentTypePerformance = analyzeContentTypePerformance(media, engagementData)
  const bestContentType = contentTypePerformance.bestType

  const captionStyleScore = calculateCaptionStyleScore(analyses)

  // Engagement Analysis
  const avgEngagementScore = engagementData.reduce((sum, d) => sum + d.engagementScore, 0) / engagementData.length
  
  const topEngagementFactors = identifyEngagementFactors(engagementData, analyses)
  
  const engagementTrend = calculateEngagementTrend(engagementData)
  
  const peakEngagementDays = calculatePeakEngagementDays(engagementData)

  // Content Quality
  const readabilityScore = analyses.reduce((sum, a) => sum + a.readability, 0) / analyses.length
  const captionDiversity = calculateCaptionDiversity(analyses)
  const hashtagEffectiveness = calculateHashtagEffectiveness(media, engagementData)
  const callToActionUsage = calculateCTAUsage(analyses)

  // Audience Alignment
  const sentimentMatch = calculateSentimentMatch(analyses, engagementData)
  const topicConsistency = calculateTopicConsistency(analyses)
  const nicheAlignment = calculateNicheAlignment(analyses)

  // Generate Smart Recommendations
  const recommendations = generateSmartRecommendations({
    avgEngagementScore,
    readabilityScore,
    captionDiversity,
    hashtagEffectiveness,
    contentTypePerformance,
    engagementTrend,
    optimalCaptionLength,
    analyses,
    media,
  })

  // Predictions
  const estimatedNextPostEngagement = estimateNextPostEngagement(engagementData)
  const growthPotential = calculateGrowthPotential(engagementData, avgEngagementScore)
  const improvementAreas = identifyImprovementAreas({
    readabilityScore,
    hashtagEffectiveness,
    captionDiversity,
    engagementScore: avgEngagementScore,
  })

  return {
    contentStrategy: {
      optimalCaptionLength,
      optimalPostingFrequency: postingFrequency,
      bestContentType,
      captionStyleScore,
    },
    engagementAnalysis: {
      avgEngagementRate: avgEngagementScore,
      topEngagementFactors,
      engagementTrend,
      peakEngagementDays,
    },
    contentQuality: {
      readabilityScore: Math.round(readabilityScore),
      captionDiversity: Math.round(captionDiversity * 100),
      hashtagEffectiveness: Math.round(hashtagEffectiveness * 100),
      callToActionUsage: Math.round(callToActionUsage * 100),
    },
    audienceAlignment: {
      sentimentMatch: Math.round(sentimentMatch * 100),
      topicConsistency: Math.round(topicConsistency * 100),
      nicheAlignment: Math.round(nicheAlignment * 100),
    },
    recommendations,
    predictions: {
      estimatedNextPostEngagement: Math.round(estimatedNextPostEngagement),
      growthPotential: Math.round(growthPotential * 100),
      improvementAreas,
    },
  }
}

function getEmptyInsights(): AdvancedMLInsights {
  return {
    contentStrategy: {
      optimalCaptionLength: 0,
      optimalPostingFrequency: 'N/A',
      bestContentType: 'N/A',
      captionStyleScore: 0,
    },
    engagementAnalysis: {
      avgEngagementRate: 0,
      topEngagementFactors: [],
      engagementTrend: 'stable',
      peakEngagementDays: [],
    },
    contentQuality: {
      readabilityScore: 0,
      captionDiversity: 0,
      hashtagEffectiveness: 0,
      callToActionUsage: 0,
    },
    audienceAlignment: {
      sentimentMatch: 0,
      topicConsistency: 0,
      nicheAlignment: 0,
    },
    recommendations: [],
    predictions: {
      estimatedNextPostEngagement: 0,
      growthPotential: 0,
      improvementAreas: [],
    },
  }
}

function calculateEngagementScore(item: InstagramMedia): number {
  // Calculate engagement score (likes + comments) without follower dependency
  const engagement = (item.like_count || 0) + (item.comments_count || 0)
  return engagement
}

function calculatePostingFrequency(timestamps: Date[]): string {
  if (timestamps.length < 2) return 'Not enough data'
  
  timestamps.sort((a, b) => a.getTime() - b.getTime())
  const intervals: number[] = []
  
  for (let i = 1; i < timestamps.length; i++) {
    const diff = (timestamps[i].getTime() - timestamps[i - 1].getTime()) / (1000 * 60 * 60 * 24) // days
    intervals.push(diff)
  }
  
  const avgInterval = intervals.reduce((sum, d) => sum + d, 0) / intervals.length
  
  if (avgInterval < 1) return 'Multiple times per day'
  if (avgInterval < 2) return 'Daily'
  if (avgInterval < 4) return 'Every 2-3 days'
  if (avgInterval < 7) return 'Few times per week'
  return 'Weekly or less'
}

function analyzeContentTypePerformance(
  media: InstagramMedia[],
  engagementData: Array<{ item: InstagramMedia; engagementScore: number }>
): { bestType: string; typeStats: Record<string, { avgEngagement: number; count: number }> } {
  const typeStats: Record<string, { totalEngagement: number; count: number }> = {}
  
  engagementData.forEach((data) => {
    const type = data.item.media_type
    if (!typeStats[type]) {
      typeStats[type] = { totalEngagement: 0, count: 0 }
    }
    typeStats[type].totalEngagement += data.engagementScore
    typeStats[type].count++
  })
  
  const avgStats = Object.entries(typeStats).map(([type, stats]) => ({
    type,
    avgEngagement: stats.totalEngagement / stats.count,
    count: stats.count,
  }))
  
  const best = avgStats.sort((a, b) => b.avgEngagement - a.avgEngagement)[0]
  
  return {
    bestType: best?.type || 'N/A',
    typeStats: Object.fromEntries(
      avgStats.map((s) => [s.type, { avgEngagement: s.avgEngagement, count: s.count }])
    ),
  }
}

function calculateCaptionStyleScore(analyses: ContentInsight[]): number {
  // Score based on readability, sentiment, and length balance
  const avgReadability = analyses.reduce((sum, a) => sum + a.readability, 0) / analyses.length
  const avgSentiment = analyses.reduce((sum, a) => sum + (a.sentiment.comparative + 1) / 2, 0) / analyses.length // normalize to 0-1
  const avgWordCount = analyses.reduce((sum, a) => sum + a.wordCount, 0) / analyses.length
  const wordCountScore = Math.min(1, avgWordCount / 100) // Optimal around 100 words
  
  return Math.round((avgReadability * 0.4 + avgSentiment * 0.3 + wordCountScore * 0.3) * 100)
}

function identifyEngagementFactors(
  engagementData: Array<{ analysis: ContentInsight; engagementScore: number }>,
  analyses: ContentInsight[]
): Array<{ factor: string; correlation: number; impact: 'high' | 'medium' | 'low' }> {
  const top20Percent = engagementData
    .sort((a, b) => b.engagementScore - a.engagementScore)
    .slice(0, Math.max(1, Math.floor(engagementData.length * 0.2)))
  
  const factors: Array<{ factor: string; correlation: number; impact: 'high' | 'medium' | 'low' }> = []
  
  // Sentiment correlation
  const avgSentimentHigh = top20Percent.reduce((sum, d) => sum + d.analysis.sentiment.comparative, 0) / top20Percent.length
  const avgSentimentAll = analyses.reduce((sum, a) => sum + a.sentiment.comparative, 0) / analyses.length
  if (avgSentimentHigh > avgSentimentAll) {
    const diff = (avgSentimentHigh - avgSentimentAll) * 100
    factors.push({
      factor: 'Positive Sentiment',
      correlation: Math.min(100, Math.max(0, diff)),
      impact: diff > 20 ? 'high' : diff > 10 ? 'medium' : 'low',
    })
  }
  
  // Readability correlation
  const avgReadabilityHigh = top20Percent.reduce((sum, d) => sum + d.analysis.readability, 0) / top20Percent.length
  const avgReadabilityAll = analyses.reduce((sum, a) => sum + a.readability, 0) / analyses.length
  if (avgReadabilityHigh > avgReadabilityAll + 5) {
    const diff = avgReadabilityHigh - avgReadabilityAll
    factors.push({
      factor: 'High Readability',
      correlation: Math.min(100, diff * 2),
      impact: diff > 15 ? 'high' : diff > 10 ? 'medium' : 'low',
    })
  }
  
  // Caption length correlation
  const avgLengthHigh = top20Percent.reduce((sum, d) => sum + d.analysis.wordCount, 0) / top20Percent.length
  const avgLengthAll = analyses.reduce((sum, a) => sum + a.wordCount, 0) / analyses.length
  if (Math.abs(avgLengthHigh - avgLengthAll) > 20) {
    factors.push({
      factor: avgLengthHigh > avgLengthAll ? 'Longer Captions' : 'Shorter Captions',
      correlation: Math.min(100, Math.abs(avgLengthHigh - avgLengthAll) / 2),
      impact: Math.abs(avgLengthHigh - avgLengthAll) > 50 ? 'high' : 'medium',
    })
  }
  
  return factors.sort((a, b) => b.correlation - a.correlation).slice(0, 5)
}

function calculateEngagementTrend(
  engagementData: Array<{ timestamp: Date; engagementScore: number }>
): 'increasing' | 'decreasing' | 'stable' {
  if (engagementData.length < 3) return 'stable'
  
  engagementData.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())
  const recent = engagementData.slice(-Math.floor(engagementData.length / 2))
  const older = engagementData.slice(0, Math.floor(engagementData.length / 2))
  
  const recentAvg = recent.reduce((sum, d) => sum + d.engagementScore, 0) / recent.length
  const olderAvg = older.reduce((sum, d) => sum + d.engagementScore, 0) / older.length
  
  const diff = ((recentAvg - olderAvg) / olderAvg) * 100
  
  if (diff > 10) return 'increasing'
  if (diff < -10) return 'decreasing'
  return 'stable'
}

function calculatePeakEngagementDays(
  engagementData: Array<{ timestamp: Date; engagementScore: number }>
): string[] {
  const dayEngagement: Record<number, { total: number; count: number }> = {}
  
  engagementData.forEach((data) => {
    const day = data.timestamp.getDay()
    if (!dayEngagement[day]) {
      dayEngagement[day] = { total: 0, count: 0 }
    }
    dayEngagement[day].total += data.engagementScore
    dayEngagement[day].count++
  })
  
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const avgByDay = Object.entries(dayEngagement).map(([day, stats]) => ({
    day: parseInt(day),
    avg: stats.total / stats.count,
  }))
  
  return avgByDay
    .sort((a, b) => b.avg - a.avg)
    .slice(0, 3)
    .map((d) => dayNames[d.day])
}

function calculateCaptionDiversity(analyses: ContentInsight[]): number {
  const allTopics = new Set<string>()
  const allKeywords = new Set<string>()
  
  analyses.forEach((a) => {
    a.topics.topics.forEach((t) => allTopics.add(t.toLowerCase()))
    a.topics.keywords.forEach((k) => allKeywords.add(k.toLowerCase()))
  })
  
  // Diversity score: more unique topics/keywords = higher diversity
  const topicDiversity = Math.min(1, allTopics.size / (analyses.length * 2))
  const keywordDiversity = Math.min(1, allKeywords.size / (analyses.length * 5))
  
  return (topicDiversity + keywordDiversity) / 2
}

function calculateHashtagEffectiveness(
  media: InstagramMedia[],
  engagementData: Array<{ item: InstagramMedia; engagementScore: number }>
): number {
  const postsWithHashtags = media.filter((m) => {
    const hashtags = (m.caption || '').match(/#[\w]+/g)
    return hashtags && hashtags.length > 0
  })
  
  if (postsWithHashtags.length === 0) return 0
  
  const hashtagPostsAvg = engagementData
    .filter((d) => {
      const hashtags = (d.item.caption || '').match(/#[\w]+/g)
      return hashtags && hashtags.length > 0
    })
    .reduce((sum, d) => sum + d.engagementScore, 0) / postsWithHashtags.length
  
  const noHashtagPosts = engagementData.filter((d) => {
    const hashtags = (d.item.caption || '').match(/#[\w]+/g)
    return !hashtags || hashtags.length === 0
  })
  
  if (noHashtagPosts.length === 0) return 1
  
  const noHashtagAvg = noHashtagPosts.reduce((sum, d) => sum + d.engagementScore, 0) / noHashtagPosts.length
  
  if (noHashtagAvg === 0) return 1
  return Math.min(1, hashtagPostsAvg / (noHashtagAvg * 1.2)) // 20% boost expected
}

function calculateCTAUsage(analyses: ContentInsight[]): number {
  const ctaPatterns = [
    /\b(follow|subscribe|like|comment|share|save|click|link|swipe|check|visit|dm|message)\b/gi,
    /\?/g, // Questions
    /!\s*$/gm, // Exclamations
    /\b(tell me|let me know|share|tag|mention)\b/gi,
  ]
  
  let postsWithCTA = 0
  analyses.forEach((a) => {
    const text = a.topics.keywords.join(' ') + ' ' + (a.topics.topics.join(' ') || '')
    const hasCTA = ctaPatterns.some((pattern) => pattern.test(text))
    if (hasCTA) postsWithCTA++
  })
  
  return postsWithCTA / analyses.length
}

function calculateSentimentMatch(
  analyses: ContentInsight[],
  engagementData: Array<{ analysis: ContentInsight; engagementScore: number }>
): number {
  // Correlation between positive sentiment and engagement
  const sentimentEngagementPairs = engagementData.map((d) => ({
    sentiment: d.analysis.sentiment.comparative,
    engagement: d.engagementScore,
  }))
  
  const avgSentiment = sentimentEngagementPairs.reduce((sum, p) => sum + p.sentiment, 0) / sentimentEngagementPairs.length
  const avgEngagement = sentimentEngagementPairs.reduce((sum, p) => sum + p.engagement, 0) / sentimentEngagementPairs.length
  
  let covariance = 0
  let varianceSentiment = 0
  
  sentimentEngagementPairs.forEach((p) => {
    covariance += (p.sentiment - avgSentiment) * (p.engagement - avgEngagement)
    varianceSentiment += Math.pow(p.sentiment - avgSentiment, 2)
  })
  
  if (varianceSentiment === 0) return 0.5
  
  const correlation = covariance / varianceSentiment
  return Math.max(0, Math.min(1, (correlation + 1) / 2)) // Normalize to 0-1
}

function calculateTopicConsistency(analyses: ContentInsight[]): number {
  const topicFrequency: Record<string, number> = {}
  
  analyses.forEach((a) => {
    a.topics.topics.forEach((topic) => {
      topicFrequency[topic.toLowerCase()] = (topicFrequency[topic.toLowerCase()] || 0) + 1
    })
  })
  
  const totalTopics = Object.values(topicFrequency).reduce((sum, count) => sum + count, 0)
  if (totalTopics === 0) return 0
  
  // Higher consistency = fewer unique topics with higher frequency
  const uniqueTopics = Object.keys(topicFrequency).length
  const maxFrequency = Math.max(...Object.values(topicFrequency))
  const consistency = maxFrequency / totalTopics // How much the top topic dominates
  
  return consistency
}

function calculateNicheAlignment(analyses: ContentInsight[]): number {
  // Check if topics are consistent (same niche)
  const allTopics = analyses.flatMap((a) => a.topics.topics.map((t) => t.toLowerCase()))
  const topicFrequency: Record<string, number> = {}
  
  allTopics.forEach((topic) => {
    topicFrequency[topic] = (topicFrequency[topic] || 0) + 1
  })
  
  const topTopics = Object.entries(topicFrequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([topic]) => topic)
  
  // If top 5 topics appear in >60% of posts, good niche alignment
  const postsWithTopTopics = analyses.filter((a) => {
    const postTopics = a.topics.topics.map((t) => t.toLowerCase())
    return topTopics.some((topTopic) => postTopics.includes(topTopic))
  }).length
  
  return postsWithTopTopics / analyses.length
}

function generateSmartRecommendations(params: any): Array<{
  priority: 'high' | 'medium' | 'low'
  category: string
  title: string
  description: string
  actionableSteps: string[]
}> {
  const recommendations: Array<{
    priority: 'high' | 'medium' | 'low'
    category: string
    title: string
    description: string
    actionableSteps: string[]
  }> = []
  
  // Engagement rate recommendations
  if (params.avgEngagementRate < 1) {
    recommendations.push({
      priority: 'high',
      category: 'Engagement',
      title: 'Boost Engagement Rate',
      description: 'Your engagement rate is below industry average. Focus on creating more engaging content.',
      actionableSteps: [
        'Use questions in captions to encourage comments',
        'Post during peak hours (2-5 PM)',
        'Respond to all comments within the first hour',
        'Use 5-10 relevant hashtags per post',
        'Create content that encourages saves (tips, tutorials)',
      ],
    })
  }
  
  // Caption length recommendations
  if (params.optimalCaptionLength < 50) {
    recommendations.push({
      priority: 'medium',
      category: 'Content',
      title: 'Optimize Caption Length',
      description: 'Longer captions (50-150 words) typically perform better on Instagram.',
      actionableSteps: [
        'Add context and storytelling to your captions',
        'Include a call-to-action in every post',
        'Share personal experiences or tips',
        'Aim for 80-120 words for optimal engagement',
      ],
    })
  } else if (params.optimalCaptionLength > 300) {
    recommendations.push({
      priority: 'low',
      category: 'Content',
      title: 'Consider Shorter Captions',
      description: 'Very long captions may reduce engagement. Keep them concise and scannable.',
      actionableSteps: [
        'Break long captions into shorter paragraphs',
        'Use line breaks for better readability',
        'Focus on the most important message',
        'Move detailed content to carousel posts',
      ],
    })
  }
  
  // Readability recommendations
  if (params.readabilityScore < 40) {
    recommendations.push({
      priority: 'high',
      category: 'Content Quality',
      title: 'Improve Caption Readability',
      description: 'Your captions may be too complex. Simpler language improves engagement.',
      actionableSteps: [
        'Use shorter sentences (15-20 words max)',
        'Avoid jargon and technical terms',
        'Break complex ideas into bullet points',
        'Use simple, everyday language',
      ],
    })
  }
  
  // Hashtag recommendations
  if (params.hashtagEffectiveness < 0.7) {
    recommendations.push({
      priority: 'medium',
      category: 'Discovery',
      title: 'Optimize Hashtag Strategy',
      description: 'Hashtags can significantly improve your reach and engagement.',
      actionableSteps: [
        'Use 5-10 hashtags per post (mix of popular and niche)',
        'Research hashtags used by competitors',
        'Create branded hashtags for your community',
        'Update hashtags based on trending topics',
        'Use hashtags relevant to your niche',
      ],
    })
  }
  
  // Content type recommendations
  if (params.contentTypePerformance.bestType) {
    recommendations.push({
      priority: 'medium',
      category: 'Content Strategy',
      title: `Focus on ${params.contentTypePerformance.bestType} Content`,
      description: `Your ${params.contentTypePerformance.bestType.toLowerCase()} posts perform best.`,
      actionableSteps: [
        `Create more ${params.contentTypePerformance.bestType.toLowerCase()} content`,
        'Analyze what makes your top-performing posts successful',
        'Maintain consistency in content type',
      ],
    })
  }
  
  // Posting frequency recommendations
  if (params.engagementTrend === 'decreasing') {
    recommendations.push({
      priority: 'high',
      category: 'Strategy',
      title: 'Adjust Posting Strategy',
      description: 'Engagement is trending downward. Consider changing your approach.',
      actionableSteps: [
        'Review and analyze your recent underperforming posts',
        'Try posting at different times',
        'Experiment with new content formats',
        'Engage more with your audience in comments',
      ],
    })
  }
  
  return recommendations
}

function estimateNextPostEngagement(
  engagementData: Array<{ timestamp: Date; engagementScore: number }>
): number {
  if (engagementData.length < 3) {
    const avg = engagementData.reduce((sum, d) => sum + d.engagementScore, 0) / engagementData.length
    return avg
  }
  
  // Use recent trend to estimate
  engagementData.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())
  const recent = engagementData.slice(-5)
  const recentAvg = recent.reduce((sum, d) => sum + d.engagementScore, 0) / recent.length
  
  return recentAvg
}

function calculateGrowthPotential(
  engagementData: Array<{ engagementScore: number }>,
  avgEngagementScore: number
): number {
  const topPosts = engagementData
    .map((d) => d.engagementScore)
    .sort((a, b) => b - a)
    .slice(0, Math.floor(engagementData.length * 0.1))
  
  if (topPosts.length === 0) return 0
  
  const topAvg = topPosts.reduce((sum, r) => sum + r, 0) / topPosts.length
  const potential = avgEngagementScore > 0 ? ((topAvg - avgEngagementScore) / avgEngagementScore) * 100 : 0
  
  return Math.max(0, Math.min(100, potential))
}

function identifyImprovementAreas(params: any): string[] {
  const areas: string[] = []
  
  if (params.readabilityScore < 50) areas.push('Caption Readability')
  if (params.hashtagEffectiveness < 0.7) areas.push('Hashtag Strategy')
  if (params.captionDiversity < 0.5) areas.push('Content Diversity')
  if (params.engagementScore < 50) areas.push('Overall Engagement')
  
  return areas.length > 0 ? areas : ['You\'re doing great! Maintain consistency.']
}

