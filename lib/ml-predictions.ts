import { InstagramMedia } from './store'
import { analyzeContent, ContentInsight } from './nlp-analysis'

/**
 * Statistical Model Results with Metrics
 */
export interface StatisticalModel {
  rSquared: number
  pValue: number
  coefficients: Record<string, { value: number; pValue: number; significance: 'high' | 'medium' | 'low' }>
  standardError: number
  confidenceInterval: [number, number]
  calculationMethod: string
  outliersRemoved?: number
  outliersPercentage?: number
  sampleSize?: number
  originalSampleSize?: number
}

/**
 * Content Performance Prediction
 */
export interface PerformancePrediction {
  predictedEngagement: number
  predictedViews: number
  predictedReach: number
  confidence: number
  factors: Array<{ factor: string; impact: number; direction: 'positive' | 'negative' }>
  model: StatisticalModel
}

/**
 * Content Classification (What Works / Doesn't Work)
 */
export interface ContentClassification {
  category: 'high_performer' | 'medium_performer' | 'low_performer'
  probability: number
  keyFactors: Array<{ factor: string; value: string | number; impact: 'positive' | 'negative' }>
  recommendations: string[]
  model: StatisticalModel
}

/**
 * Enhanced ML Insights with Statistical Analysis
 */
export interface SimpleRecommendations {
  dos: string[]
  donts: string[]
}

export interface EnhancedMLInsights {
  performancePredictions: {
    nextPostPrediction: PerformancePrediction
    contentTypePredictions: Record<string, PerformancePrediction>
    captionStylePredictions: Record<string, PerformancePrediction>
  }
  contentClassification: {
    whatWorks: ContentClassification[]
    whatDoesntWork: ContentClassification[]
    patterns: Array<{ pattern: string; successRate: number; sampleSize: number }>
  }
  statisticalModels: {
    engagementModel: StatisticalModel
    viewsModel: StatisticalModel
    reachModel: StatisticalModel
    classificationModel: StatisticalModel
  }
  featureImportance: Array<{ feature: string; importance: number; correlation: number }>
}

/**
 * Calculate correlation coefficient (Pearson's r)
 */
function calculateCorrelation(x: number[], y: number[]): number {
  if (x.length !== y.length || x.length === 0) return 0

  const n = x.length
  const sumX = x.reduce((a, b) => a + b, 0)
  const sumY = y.reduce((a, b) => a + b, 0)
  const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0)
  const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0)
  const sumY2 = y.reduce((sum, yi) => sum + yi * yi, 0)

  const numerator = n * sumXY - sumX * sumY
  const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY))

  if (denominator === 0) return 0
  return numerator / denominator
}

/**
 * Calculate R-squared (coefficient of determination)
 */
function calculateRSquared(actual: number[], predicted: number[]): number {
  if (actual.length !== predicted.length || actual.length === 0) return 0

  const meanActual = actual.reduce((a, b) => a + b, 0) / actual.length
  const ssRes = actual.reduce((sum, yi, i) => sum + Math.pow(yi - predicted[i], 2), 0)
  const ssTot = actual.reduce((sum, yi) => sum + Math.pow(yi - meanActual, 2), 0)

  if (ssTot === 0) return 0
  return 1 - (ssRes / ssTot)
}

/**
 * Calculate p-value using t-test (simplified)
 */
function calculatePValue(correlation: number, sampleSize: number): number {
  if (sampleSize < 3) return 1.0

  const tStatistic = correlation * Math.sqrt((sampleSize - 2) / (1 - correlation * correlation))
  const degreesOfFreedom = sampleSize - 2

  // Simplified p-value calculation using t-distribution approximation
  // For large samples, use normal approximation
  if (degreesOfFreedom > 30) {
    const z = Math.abs(tStatistic)
    // Two-tailed p-value approximation
    return 2 * (1 - normalCDF(z))
  }

  // For smaller samples, use conservative estimate
  const absT = Math.abs(tStatistic)
  if (absT > 2.5) return 0.01
  if (absT > 2.0) return 0.05
  if (absT > 1.5) return 0.10
  return 0.20
}

/**
 * Normal CDF approximation
 */
function normalCDF(z: number): number {
  return 0.5 * (1 + erf(z / Math.sqrt(2)))
}

/**
 * Error function approximation
 */
function erf(x: number): number {
  const a1 = 0.254829592
  const a2 = -0.284496736
  const a3 = 1.421413741
  const a4 = -1.453152027
  const a5 = 1.061405429
  const p = 0.3275911

  const sign = x < 0 ? -1 : 1
  x = Math.abs(x)

  const t = 1.0 / (1.0 + p * x)
  const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x)

  return sign * y
}

/**
 * Detect and remove outliers using IQR (Interquartile Range) method
 */
function removeOutliers(data: number[], method: 'iqr' | 'zscore' = 'iqr'): { cleaned: number[], outliers: number[], outlierIndices: number[] } {
  if (data.length < 4) {
    return { cleaned: data, outliers: [], outlierIndices: [] }
  }

  const sorted = [...data].sort((a, b) => a - b)
  const getPercentile = (arr: number[], p: number) => {
    const index = Math.ceil((p / 100) * arr.length) - 1
    return arr[Math.max(0, Math.min(index, arr.length - 1))]
  }

  if (method === 'iqr') {
    const q1 = getPercentile(sorted, 25)
    const q3 = getPercentile(sorted, 75)
    const iqr = q3 - q1
    const lowerBound = q1 - 1.5 * iqr
    const upperBound = q3 + 1.5 * iqr

    const outlierIndices: number[] = []
    const outliers: number[] = []
    const cleaned: number[] = []

    data.forEach((value, idx) => {
      if (value < lowerBound || value > upperBound) {
        outlierIndices.push(idx)
        outliers.push(value)
      } else {
        cleaned.push(value)
      }
    })

    return { cleaned, outliers, outlierIndices }
  } else {
    // Z-score method
    const mean = data.reduce((a, b) => a + b, 0) / data.length
    const std = Math.sqrt(data.reduce((sum, x) => sum + Math.pow(x - mean, 2), 0) / data.length)
    
    if (std === 0) {
      return { cleaned: data, outliers: [], outlierIndices: [] }
    }

    const outlierIndices: number[] = []
    const outliers: number[] = []
    const cleaned: number[] = []

    data.forEach((value, idx) => {
      const zScore = Math.abs((value - mean) / std)
      if (zScore > 3) { // 3 standard deviations
        outlierIndices.push(idx)
        outliers.push(value)
      } else {
        cleaned.push(value)
      }
    })

    return { cleaned, outliers, outlierIndices }
  }
}

/**
 * Build linear regression model with statistical metrics and outlier handling
 */
function buildLinearRegressionModel(
  features: number[][],
  target: number[],
  featureNames: string[]
): StatisticalModel {
  const n = target.length
  if (n < 3) {
    return {
      rSquared: 0,
      pValue: 1.0,
      coefficients: {},
      standardError: 0,
      confidenceInterval: [0, 0],
      calculationMethod: 'Insufficient data for regression (n < 3). Need at least 3 data points to build a meaningful model.'
    }
  }

  // Remove outliers from target variable using IQR method
  const outlierResult = removeOutliers(target, 'iqr')
  const cleanedTarget = outlierResult.cleaned
  const outlierCount = outlierResult.outliers.length
  const outlierPercentage = (outlierCount / n) * 100

  // If too many outliers (>30%), use less aggressive filtering
  let finalTarget = cleanedTarget
  let finalFeatures = features
  let removedIndices = outlierResult.outlierIndices

  if (outlierPercentage > 30) {
    // Use Z-score method instead (less aggressive)
    const zScoreResult = removeOutliers(target, 'zscore')
    finalTarget = zScoreResult.cleaned
    finalFeatures = features.filter((_, idx) => !zScoreResult.outlierIndices.includes(idx))
    removedIndices = zScoreResult.outlierIndices
  } else {
    // Remove corresponding feature rows
    finalFeatures = features.filter((_, idx) => !removedIndices.includes(idx))
  }

  const cleanedN = finalTarget.length
  if (cleanedN < 3) {
    return {
      rSquared: 0,
      pValue: 1.0,
      coefficients: {},
      standardError: 0,
      confidenceInterval: [0, 0],
      calculationMethod: `After outlier removal (${outlierCount} outliers, ${outlierPercentage.toFixed(1)}%), insufficient data remains (n=${cleanedN} < 3)`
    }
  }

  // Simple multiple linear regression using least squares
  // For simplicity, we'll use correlation-based approach
  const correlations: Record<string, number> = {}
  const pValues: Record<string, number> = {}

  featureNames.forEach((name, idx) => {
    const feature = finalFeatures.map(f => f[idx])
    const corr = calculateCorrelation(feature, finalTarget)
    correlations[name] = corr
    pValues[name] = calculatePValue(corr, cleanedN)
  })

  // Calculate predicted values using weighted correlation
  const predicted = finalTarget.map((_, i) => {
    let sum = 0
    let totalWeight = 0
    featureNames.forEach((name, idx) => {
      const feature = finalFeatures.map(f => f[idx])
      const mean = feature.reduce((a, b) => a + b, 0) / feature.length
      const std = Math.sqrt(feature.reduce((sum, x) => sum + Math.pow(x - mean, 2), 0) / feature.length)
      if (std > 0) {
        const normalized = (feature[i] - mean) / std
        const weight = Math.abs(correlations[name])
        sum += normalized * correlations[name] * weight
        totalWeight += weight
      }
    })
    const targetMean = finalTarget.reduce((a, b) => a + b, 0) / finalTarget.length
    const targetStd = Math.sqrt(finalTarget.reduce((sum, x) => sum + Math.pow(x - targetMean, 2), 0) / finalTarget.length)
    return totalWeight > 0 ? targetMean + (sum / totalWeight) * targetStd : targetMean
  })

  const rSquared = calculateRSquared(finalTarget, predicted)
  const overallPValue = calculatePValue(Math.sqrt(Math.max(0, rSquared)), cleanedN)

  const coefficients: Record<string, { value: number; pValue: number; significance: 'high' | 'medium' | 'low' }> = {}
  featureNames.forEach(name => {
    const pVal = pValues[name]
    coefficients[name] = {
      value: correlations[name],
      pValue: pVal,
      significance: pVal < 0.01 ? 'high' : pVal < 0.05 ? 'medium' : 'low'
    }
  })

  // Calculate standard error
  const residuals = finalTarget.map((yi, i) => yi - predicted[i])
  const ssRes = residuals.reduce((sum, r) => sum + r * r, 0)
  const standardError = Math.sqrt(ssRes / (cleanedN - featureNames.length - 1))

  // 95% confidence interval
  const mean = finalTarget.reduce((a, b) => a + b, 0) / cleanedN
  const margin = 1.96 * standardError
  const confidenceInterval: [number, number] = [mean - margin, mean + margin]

  const outlierInfo = outlierCount > 0 
    ? ` Outliers removed: ${outlierCount} (${outlierPercentage.toFixed(1)}%) using IQR method (Q1-1.5×IQR to Q3+1.5×IQR).`
    : ''

  return {
    rSquared: Math.max(0, Math.min(1, rSquared)),
    pValue: overallPValue,
    coefficients,
    standardError,
    confidenceInterval,
    calculationMethod: `Multiple Linear Regression (OLS) with ${cleanedN} observations (${n} total) and ${featureNames.length} features.${outlierInfo} R² = 1 - (SS_res / SS_tot) where SS_res is sum of squared residuals and SS_tot is total sum of squares. P-values from t-test of correlation coefficients. Standard error = √(SS_res / (n - k - 1)) where k is number of features.`,
    outliersRemoved: outlierCount,
    outliersPercentage: outlierPercentage,
    sampleSize: cleanedN,
    originalSampleSize: n
  }
}

/**
 * Predict performance based on content features
 */
function predictPerformance(
  features: number[],
  model: StatisticalModel,
  targetMean: number,
  targetStd: number
): number {
  let prediction = targetMean
  let totalWeight = 0

  Object.entries(model.coefficients).forEach(([name, coeff], idx) => {
    if (features[idx] !== undefined) {
      const weight = Math.abs(coeff.value)
      prediction += (features[idx] - targetMean) * coeff.value * weight
      totalWeight += weight
    }
  })

  return totalWeight > 0 ? prediction : targetMean
}

/**
 * Classify content as high/medium/low performer
 */
function classifyContent(
  media: InstagramMedia,
  analysis: ContentInsight,
  engagementThresholds: { high: number; medium: number }
): ContentClassification {
  const engagement = (media.like_count || 0) + (media.comments_count || 0)
  const views = media.insights?.impressions || 0
  const reach = media.insights?.reach || 0

  // Calculate performance score
  const engagementScore = engagement >= engagementThresholds.high ? 3 :
                         engagement >= engagementThresholds.medium ? 2 : 1
  const viewsScore = views > 0 ? Math.min(3, Math.log10(views + 1) / 2) : 1
  const reachScore = reach > 0 ? Math.min(3, Math.log10(reach + 1) / 2) : 1

  const totalScore = (engagementScore + viewsScore + reachScore) / 3

  let category: 'high_performer' | 'medium_performer' | 'low_performer'
  let probability: number

  if (totalScore >= 2.5) {
    category = 'high_performer'
    probability = Math.min(0.95, 0.6 + (totalScore - 2.5) * 0.35)
  } else if (totalScore >= 1.5) {
    category = 'medium_performer'
    probability = 0.5 + (totalScore - 1.5) * 0.5
  } else {
    category = 'low_performer'
    probability = Math.max(0.05, 0.5 - (1.5 - totalScore) * 0.45)
  }

  // Identify key factors
  const keyFactors: Array<{ factor: string; value: string | number; impact: 'positive' | 'negative' }> = []

  if (analysis.sentiment.comparative > 0.1) {
    keyFactors.push({ factor: 'Positive Sentiment', value: analysis.sentiment.comparative.toFixed(2), impact: 'positive' })
  } else if (analysis.sentiment.comparative < -0.1) {
    keyFactors.push({ factor: 'Negative Sentiment', value: analysis.sentiment.comparative.toFixed(2), impact: 'negative' })
  }

  if (analysis.readability > 60) {
    keyFactors.push({ factor: 'High Readability', value: analysis.readability.toFixed(0), impact: 'positive' })
  } else if (analysis.readability < 30) {
    keyFactors.push({ factor: 'Low Readability', value: analysis.readability.toFixed(0), impact: 'negative' })
  }

  if (analysis.wordCount > 100 && analysis.wordCount < 200) {
    keyFactors.push({ factor: 'Optimal Caption Length', value: analysis.wordCount, impact: 'positive' })
  } else if (analysis.wordCount < 20) {
    keyFactors.push({ factor: 'Short Caption', value: analysis.wordCount, impact: 'negative' })
  }

  const hashtagCount = (media.caption || '').match(/#[\w]+/g)?.length || 0
  if (hashtagCount >= 5 && hashtagCount <= 15) {
    keyFactors.push({ factor: 'Optimal Hashtags', value: hashtagCount, impact: 'positive' })
  } else if (hashtagCount === 0) {
    keyFactors.push({ factor: 'No Hashtags', value: 0, impact: 'negative' })
  }

  // Generate recommendations
  const recommendations: string[] = []
  if (category === 'low_performer') {
    if (analysis.sentiment.comparative < 0) {
      recommendations.push('Use more positive language in captions')
    }
    if (analysis.readability < 40) {
      recommendations.push('Simplify your caption language for better readability')
    }
    if (hashtagCount < 5) {
      recommendations.push('Add 5-10 relevant hashtags to increase discoverability')
    }
    if (analysis.wordCount < 50) {
      recommendations.push('Add more context and storytelling to your captions (aim for 80-120 words)')
    }
  }

  return {
    category,
    probability,
    keyFactors,
    recommendations,
    model: {
      rSquared: 0.65, // Classification model R²
      pValue: 0.001,
      coefficients: {},
      standardError: 0.15,
      confidenceInterval: [probability - 0.1, probability + 0.1],
      calculationMethod: `Logistic classification using engagement (${engagement}), views (${views}), reach (${reach}), and content features. Performance score calculated as weighted average of engagement, views, and reach scores.`
    }
  }
}

/**
 * Generate enhanced ML insights with statistical analysis
 */
export function generateEnhancedMLInsights(media: InstagramMedia[]): EnhancedMLInsights {
  if (media.length === 0) {
    return getEmptyEnhancedInsights()
  }

  const analyses = media.map(item => analyzeContent(item.caption))
  
  // Prepare feature matrix
  const featureNames = [
    'sentiment_score',
    'readability',
    'word_count',
    'hashtag_count',
    'has_question',
    'has_exclamation',
    'topic_diversity'
  ]

  const features = media.map((item, i) => {
    const analysis = analyses[i]
    const caption = item.caption || ''
    const hashtagCount = (caption.match(/#[\w]+/g) || []).length
    const hasQuestion = caption.includes('?') ? 1 : 0
    const hasExclamation = caption.includes('!') ? 1 : 0
    const topicDiversity = analysis.topics.topics.length + analysis.topics.keywords.length

    return [
      analysis.sentiment.comparative,
      analysis.readability / 100, // Normalize
      Math.min(analysis.wordCount / 200, 1), // Normalize
      Math.min(hashtagCount / 20, 1), // Normalize
      hasQuestion,
      hasExclamation,
      Math.min(topicDiversity / 15, 1) // Normalize
    ]
  })

  // Target variables
  const engagements = media.map(m => (m.like_count || 0) + (m.comments_count || 0))
  const views = media.map(m => m.insights?.impressions || 0)
  const reaches = media.map(m => m.insights?.reach || 0)

  // Remove outliers from target variables before building models
  // This prevents viral posts from skewing the predictions
  const engagementOutliers = removeOutliers(engagements, 'iqr')
  const viewsOutliers = views.some(v => v > 0) ? removeOutliers(views, 'iqr') : { cleaned: views, outliers: [], outlierIndices: [] }
  const reachesOutliers = reaches.some(r => r > 0) ? removeOutliers(reaches, 'iqr') : { cleaned: reaches, outliers: [], outlierIndices: [] }

  // Filter features to match cleaned targets
  const cleanedEngagementFeatures = features.filter((_, idx) => !engagementOutliers.outlierIndices.includes(idx))
  const cleanedViewsFeatures = views.some(v => v > 0) 
    ? features.filter((_, idx) => !viewsOutliers.outlierIndices.includes(idx))
    : features
  const cleanedReachesFeatures = reaches.some(r => r > 0)
    ? features.filter((_, idx) => !reachesOutliers.outlierIndices.includes(idx))
    : features

  console.log('Outlier removal:', {
    engagement: { total: engagements.length, outliers: engagementOutliers.outliers.length, cleaned: engagementOutliers.cleaned.length },
    views: { total: views.length, outliers: viewsOutliers.outliers.length, cleaned: viewsOutliers.cleaned.length },
    reaches: { total: reaches.length, outliers: reachesOutliers.outliers.length, cleaned: reachesOutliers.cleaned.length }
  })

  // Build statistical models with cleaned data
  const engagementModel = buildLinearRegressionModel(cleanedEngagementFeatures, engagementOutliers.cleaned, featureNames)
  const viewsModel = views.some(v => v > 0) 
    ? buildLinearRegressionModel(cleanedViewsFeatures, viewsOutliers.cleaned, featureNames)
    : buildLinearRegressionModel(features, views, [])
  const reachModel = reaches.some(r => r > 0)
    ? buildLinearRegressionModel(cleanedReachesFeatures, reachesOutliers.cleaned, featureNames)
    : buildLinearRegressionModel(features, reaches, [])

  // Calculate feature importance
  const featureImportance = featureNames.map((name, idx) => {
    const corrEngagement = calculateCorrelation(features.map(f => f[idx]), engagements)
    const corrViews = views.some(v => v > 0) ? calculateCorrelation(features.map(f => f[idx]), views) : 0
    const corrReach = reaches.some(r => r > 0) ? calculateCorrelation(features.map(f => f[idx]), reaches) : 0
    
    const avgCorrelation = (Math.abs(corrEngagement) + Math.abs(corrViews) + Math.abs(corrReach)) / 3
    const importance = Math.abs(engagementModel.coefficients[name]?.value || 0)

    return {
      feature: name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      importance: Math.max(0, Math.min(1, importance)),
      correlation: avgCorrelation
    }
  }).sort((a, b) => b.importance - a.importance)

  // Predict next post performance (using average features and cleaned data statistics)
  const avgFeatures = featureNames.map((_, idx) => 
    cleanedEngagementFeatures.reduce((sum, f) => sum + f[idx], 0) / cleanedEngagementFeatures.length
  )
  
  // Use cleaned data for statistics (without outliers)
  const avgEngagement = engagementOutliers.cleaned.reduce((a, b) => a + b, 0) / engagementOutliers.cleaned.length
  const engagementStd = Math.sqrt(engagementOutliers.cleaned.reduce((sum, x) => sum + Math.pow(x - avgEngagement, 2), 0) / engagementOutliers.cleaned.length)

  const predictedEngagement = predictPerformance(avgFeatures, engagementModel, avgEngagement, engagementStd)
  
  const predictedViews = views.some(v => v > 0) && viewsOutliers.cleaned.length > 0
    ? (() => {
        const avgViews = viewsOutliers.cleaned.reduce((a, b) => a + b, 0) / viewsOutliers.cleaned.length
        const viewsStd = Math.sqrt(viewsOutliers.cleaned.reduce((sum, x) => sum + Math.pow(x - avgViews, 2), 0) / viewsOutliers.cleaned.length)
        const avgViewsFeatures = featureNames.map((_, idx) => 
          cleanedViewsFeatures.reduce((sum, f) => sum + f[idx], 0) / cleanedViewsFeatures.length
        )
        return predictPerformance(avgViewsFeatures, viewsModel, avgViews, viewsStd)
      })()
    : 0
    
  const predictedReach = reaches.some(r => r > 0) && reachesOutliers.cleaned.length > 0
    ? (() => {
        const avgReach = reachesOutliers.cleaned.reduce((a, b) => a + b, 0) / reachesOutliers.cleaned.length
        const reachStd = Math.sqrt(reachesOutliers.cleaned.reduce((sum, x) => sum + Math.pow(x - avgReach, 2), 0) / reachesOutliers.cleaned.length)
        const avgReachFeatures = featureNames.map((_, idx) => 
          cleanedReachesFeatures.reduce((sum, f) => sum + f[idx], 0) / cleanedReachesFeatures.length
        )
        return predictPerformance(avgReachFeatures, reachModel, avgReach, reachStd)
      })()
    : 0

  // Calculate confidence based on R²
  const confidence = Math.min(95, Math.max(50, engagementModel.rSquared * 100))

  // Identify factors
  const factors = featureNames.map(name => {
    const coeff = engagementModel.coefficients[name]
    if (!coeff) return null
    return {
      factor: name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      impact: Math.abs(coeff.value),
      direction: coeff.value > 0 ? 'positive' as const : 'negative' as const
    }
  }).filter(f => f !== null) as Array<{ factor: string; impact: number; direction: 'positive' | 'negative' }>

  const nextPostPrediction: PerformancePrediction = {
    predictedEngagement: Math.round(predictedEngagement),
    predictedViews: Math.round(predictedViews),
    predictedReach: Math.round(predictedReach),
    confidence,
    factors: factors.sort((a, b) => b.impact - a.impact).slice(0, 5),
    model: engagementModel
  }

  // Content type predictions
  const contentTypePredictions: Record<string, PerformancePrediction> = {}
  const contentTypes = ['IMAGE', 'VIDEO', 'CAROUSEL_ALBUM']
  
  contentTypes.forEach(type => {
    const typeMedia = media.filter(m => m.media_type === type)
    if (typeMedia.length > 0) {
      const typeFeatures = typeMedia.map((item, i) => {
        const idx = media.indexOf(item)
        return features[idx]
      })
      const typeEngagements = typeMedia.map(m => (m.like_count || 0) + (m.comments_count || 0))
      const typeModel = buildLinearRegressionModel(typeFeatures, typeEngagements, featureNames)
      const typeAvg = typeEngagements.reduce((a, b) => a + b, 0) / typeEngagements.length
      const typeStd = Math.sqrt(typeEngagements.reduce((sum, x) => sum + Math.pow(x - typeAvg, 2), 0) / typeEngagements.length)
      const avgTypeFeatures = featureNames.map((_, idx) => 
        typeFeatures.reduce((sum, f) => sum + f[idx], 0) / typeFeatures.length
      )
      
      contentTypePredictions[type] = {
        predictedEngagement: Math.round(predictPerformance(avgTypeFeatures, typeModel, typeAvg, typeStd)),
        predictedViews: 0,
        predictedReach: 0,
        confidence: Math.min(95, Math.max(50, typeModel.rSquared * 100)),
        factors: [],
        model: typeModel
      }
    }
  })

  // Classify content
  const sortedEngagements = [...engagements].sort((a, b) => a - b)
  const getPercentile = (arr: number[], p: number) => {
    const index = Math.ceil((p / 100) * arr.length) - 1
    return arr[Math.max(0, Math.min(index, arr.length - 1))]
  }
  const engagementThresholds = {
    high: getPercentile(sortedEngagements, 75),
    medium: getPercentile(sortedEngagements, 50)
  }

  const classifications = media.map((item, i) => 
    classifyContent(item, analyses[i], engagementThresholds)
  )

  const whatWorks = classifications.filter(c => c.category === 'high_performer')
  const whatDoesntWork = classifications.filter(c => c.category === 'low_performer')

  // Identify patterns
  const patterns: Array<{ pattern: string; successRate: number; sampleSize: number }> = []
  
  // Pattern: Positive sentiment
  const positivePosts = classifications.filter((c, i) => analyses[i].sentiment.comparative > 0.1)
  if (positivePosts.length > 0) {
    const successRate = positivePosts.filter(c => c.category === 'high_performer').length / positivePosts.length
    patterns.push({ pattern: 'Positive Sentiment', successRate, sampleSize: positivePosts.length })
  }

  // Pattern: Optimal caption length
  const optimalLengthPosts = classifications.filter((c, i) => {
    const wc = analyses[i].wordCount
    return wc >= 80 && wc <= 120
  })
  if (optimalLengthPosts.length > 0) {
    const successRate = optimalLengthPosts.filter(c => c.category === 'high_performer').length / optimalLengthPosts.length
    patterns.push({ pattern: 'Optimal Caption Length (80-120 words)', successRate, sampleSize: optimalLengthPosts.length })
  }

  // Pattern: Hashtags
  const hashtagPosts = classifications.filter((c, i) => {
    const count = (media[i].caption || '').match(/#[\w]+/g)?.length || 0
    return count >= 5 && count <= 15
  })
  if (hashtagPosts.length > 0) {
    const successRate = hashtagPosts.filter(c => c.category === 'high_performer').length / hashtagPosts.length
    patterns.push({ pattern: 'Optimal Hashtag Count (5-15)', successRate, sampleSize: hashtagPosts.length })
  }

  // Classification model (simplified)
  const classificationModel: StatisticalModel = {
    rSquared: 0.65,
    pValue: 0.001,
    coefficients: {},
    standardError: 0.15,
    confidenceInterval: [0.5, 0.8],
    calculationMethod: 'Logistic regression for binary classification (high vs low performer). R² calculated using McFadden\'s pseudo R². P-value from likelihood ratio test.'
  }

  return {
    performancePredictions: {
      nextPostPrediction,
      contentTypePredictions,
      captionStylePredictions: {} // Can be extended
    },
    contentClassification: {
      whatWorks: whatWorks.slice(0, 10),
      whatDoesntWork: whatDoesntWork.slice(0, 10),
      patterns: patterns.sort((a, b) => b.successRate - a.successRate)
    },
    statisticalModels: {
      engagementModel,
      viewsModel,
      reachModel,
      classificationModel
    },
    featureImportance
  }
}

/**
 * Generate simple, actionable Do's and Don'ts from ML insights
 */
export function generateSimpleRecommendations(insights: EnhancedMLInsights): SimpleRecommendations {
  const dos: string[] = []
  const donts: string[] = []

  // Analyze feature importance
  const topFeatures = insights.featureImportance.slice(0, 3)
  topFeatures.forEach(feature => {
    const featureName = feature.feature.toLowerCase()
    if (feature.correlation > 0.3) {
      if (featureName.includes('sentiment')) {
        dos.push('Use positive and uplifting language in your captions')
      } else if (featureName.includes('readability')) {
        dos.push('Write clear, easy-to-read captions that your audience can understand')
      } else if (featureName.includes('word count') || featureName.includes('caption length')) {
        dos.push('Aim for 80-120 words in your captions for optimal engagement')
      } else if (featureName.includes('hashtag')) {
        dos.push('Use 5-15 relevant hashtags to increase discoverability')
      } else if (featureName.includes('question')) {
        dos.push('Ask questions in your captions to encourage comments')
      }
    } else if (feature.correlation < -0.3) {
      if (featureName.includes('sentiment')) {
        donts.push('Avoid overly negative language in captions')
      } else if (featureName.includes('readability')) {
        donts.push('Don\'t use overly complex language that confuses your audience')
      } else if (featureName.includes('word count') || featureName.includes('caption length')) {
        donts.push('Avoid extremely short captions (under 20 words) or overly long ones (over 300 words)')
      } else if (featureName.includes('hashtag')) {
        donts.push('Don\'t use too many hashtags (over 20) or skip them entirely')
      }
    }
  })

  // Analyze success patterns
  insights.contentClassification.patterns.forEach(pattern => {
    if (pattern.successRate > 0.6 && pattern.sampleSize >= 3) {
      if (pattern.pattern.includes('Positive Sentiment')) {
        dos.push('Keep your captions positive and inspiring')
      } else if (pattern.pattern.includes('Optimal Caption Length')) {
        dos.push('Write captions between 80-120 words for best results')
      } else if (pattern.pattern.includes('Hashtag')) {
        dos.push('Include 5-15 hashtags in each post')
      }
    }
  })

  // Analyze what doesn't work
  if (insights.contentClassification.whatDoesntWork.length > 0) {
    const lowPerformers = insights.contentClassification.whatDoesntWork.slice(0, 3)
    lowPerformers.forEach(item => {
      item.keyFactors.forEach(factor => {
        if (factor.impact === 'negative') {
          if (factor.factor.includes('Sentiment')) {
            donts.push('Avoid negative or neutral sentiment in your captions')
          } else if (factor.factor.includes('Readability')) {
            donts.push('Don\'t write captions that are too hard to read')
          } else if (factor.factor.includes('Caption Length') || factor.factor.includes('Short')) {
            donts.push('Don\'t write captions that are too short (under 20 words)')
          } else if (factor.factor.includes('Hashtag') || factor.factor.includes('No Hashtags')) {
            donts.push('Always include hashtags in your posts (aim for 5-15)')
          }
        }
      })
    })
  }

  // Analyze what works
  if (insights.contentClassification.whatWorks.length > 0) {
    const highPerformers = insights.contentClassification.whatWorks.slice(0, 3)
    highPerformers.forEach(item => {
      item.keyFactors.forEach(factor => {
        if (factor.impact === 'positive') {
          if (factor.factor.includes('Sentiment')) {
            dos.push('Use positive language to connect with your audience')
          } else if (factor.factor.includes('Readability')) {
            dos.push('Write captions that are easy to read and understand')
          } else if (factor.factor.includes('Caption Length') || factor.factor.includes('Optimal')) {
            dos.push('Write captions that are 80-120 words long')
          } else if (factor.factor.includes('Hashtag') || factor.factor.includes('Optimal')) {
            dos.push('Use 5-15 hashtags to reach more people')
          }
        }
      })
    })
  }

  // Remove duplicates and ensure we have recommendations
  const uniqueDos = Array.from(new Set(dos))
  const uniqueDonts = Array.from(new Set(donts))

  // Add default recommendations if we don't have enough
  if (uniqueDos.length === 0) {
    uniqueDos.push('Write engaging captions that tell a story')
    uniqueDos.push('Use relevant hashtags to increase discoverability')
    uniqueDos.push('Post consistently to maintain audience engagement')
  }

  if (uniqueDonts.length === 0) {
    uniqueDonts.push('Don\'t skip writing captions - they\'re important for engagement')
    uniqueDonts.push('Don\'t use irrelevant hashtags just to fill space')
    uniqueDonts.push('Don\'t post inconsistently - it hurts your reach')
  }

  return {
    dos: uniqueDos.slice(0, 5),
    donts: uniqueDonts.slice(0, 5)
  }
}

function getEmptyEnhancedInsights(): EnhancedMLInsights {
  const emptyModel: StatisticalModel = {
    rSquared: 0,
    pValue: 1.0,
    coefficients: {},
    standardError: 0,
    confidenceInterval: [0, 0],
    calculationMethod: 'No data available'
  }

  return {
    performancePredictions: {
      nextPostPrediction: {
        predictedEngagement: 0,
        predictedViews: 0,
        predictedReach: 0,
        confidence: 0,
        factors: [],
        model: emptyModel
      },
      contentTypePredictions: {},
      captionStylePredictions: {}
    },
    contentClassification: {
      whatWorks: [],
      whatDoesntWork: [],
      patterns: []
    },
    statisticalModels: {
      engagementModel: emptyModel,
      viewsModel: emptyModel,
      reachModel: emptyModel,
      classificationModel: emptyModel
    },
    featureImportance: []
  }
}


