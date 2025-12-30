'use client'

import { useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useAppStore } from '@/lib/store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { StatCardSkeleton } from '@/components/analytics/LoadingSkeleton'
import { generateEnhancedMLInsights, generateSimpleRecommendations } from '@/lib/ml-predictions'
import { Sparkles, TrendingUp, Target, BarChart3, Brain, CheckCircle2, XCircle, AlertCircle, BookOpen } from 'lucide-react'
import { motion } from 'framer-motion'
import { formatNumber } from '@/lib/utils'
import { MLNLPEducation } from '@/components/analytics/MLEducationCard'

export default function NLPInsightsPage() {
  const router = useRouter()
  const { credentials, media, isLoading } = useAppStore()

  useEffect(() => {
    if (!credentials.accessToken && !credentials.userId && media.length === 0) {
        router.push('/setup')
    }
  }, [credentials, media, router])

  const mlInsights = useMemo(() => {
    if (!media || media.length === 0) return null
    return generateEnhancedMLInsights(media)
  }, [media])

  if (!credentials.accessToken && !credentials.userId && media.length === 0) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-pink-50 dark:from-slate-950 dark:via-purple-950 dark:to-pink-950">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
            <div className="instagram-gradient p-2 rounded-xl">
              <Brain className="w-6 h-6 text-white" />
            </div>
            Advanced NLP & ML Insights
          </h1>
          <p className="text-muted-foreground">
            Machine learning predictions and statistical analysis of your content performance
          </p>
        </div>

        {isLoading ? (
          <div className="grid gap-6">
            <StatCardSkeleton />
            <StatCardSkeleton />
          </div>
        ) : mlInsights ? (
          <div className="grid gap-6">
            {/* Performance Predictions */}
            <Card className="border-2 border-purple-300 dark:border-purple-700">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  Performance Predictions
                  </CardTitle>
                  <CardDescription>
                  ML-powered predictions for your next post based on content analysis
                  </CardDescription>
                </CardHeader>
                <CardContent>
                <div className="grid md:grid-cols-3 gap-4 mb-6">
                  <div className="p-4 bg-purple-50 dark:bg-purple-950 rounded-lg border border-purple-200 dark:border-purple-800">
                    <div className="text-sm text-muted-foreground mb-1">Predicted Engagement</div>
                    <div className="text-3xl font-bold mb-2">
                      {formatNumber(mlInsights.performancePredictions.nextPostPrediction.predictedEngagement)}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Confidence: {mlInsights.performancePredictions.nextPostPrediction.confidence.toFixed(1)}%
                    </div>
                    <p className="text-xs italic text-muted-foreground mt-2">
                      <strong>Calculation:</strong> Multiple linear regression using cleaned data (outliers removed). 
                      Based on: Sentiment score, readability, caption length, hashtag count, question marks, exclamation marks, and topic diversity.
                      Model R²: {(mlInsights.statisticalModels.engagementModel.rSquared * 100).toFixed(1)}% - 
                      {mlInsights.statisticalModels.engagementModel.rSquared > 0.7 ? ' Excellent predictive power' : 
                       mlInsights.statisticalModels.engagementModel.rSquared > 0.5 ? ' Good predictive power' : 
                       ' Moderate predictive power'}.
                    </p>
                  </div>
                  <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
                    <div className="text-sm text-muted-foreground mb-1">Predicted Views</div>
                    <div className="text-3xl font-bold mb-2">
                      {mlInsights.performancePredictions.nextPostPrediction.predictedViews > 0
                        ? formatNumber(mlInsights.performancePredictions.nextPostPrediction.predictedViews)
                        : 'N/A'}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {mlInsights.performancePredictions.nextPostPrediction.predictedViews > 0 
                        ? `Model R²: ${(mlInsights.statisticalModels.viewsModel.rSquared * 100).toFixed(1)}%`
                        : 'Insufficient views data'}
                    </div>
                    <p className="text-xs italic text-muted-foreground mt-2">
                      <strong>Calculation:</strong> {mlInsights.statisticalModels.viewsModel.calculationMethod}
                      {mlInsights.statisticalModels.viewsModel.outliersRemoved !== undefined && mlInsights.statisticalModels.viewsModel.outliersRemoved > 0 && 
                        ` Viral posts with extreme views removed to prevent skewed predictions.`}
                    </p>
                      </div>
                  <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg border border-green-200 dark:border-green-800">
                    <div className="text-sm text-muted-foreground mb-1">Predicted Reach</div>
                    <div className="text-3xl font-bold mb-2">
                      {mlInsights.performancePredictions.nextPostPrediction.predictedReach > 0
                        ? formatNumber(mlInsights.performancePredictions.nextPostPrediction.predictedReach)
                        : 'N/A'}
                      </div>
                    <div className="text-xs text-muted-foreground">
                      {mlInsights.performancePredictions.nextPostPrediction.predictedReach > 0
                        ? `Model R²: ${(mlInsights.statisticalModels.reachModel.rSquared * 100).toFixed(1)}%`
                        : 'Insufficient reach data'}
                    </div>
                    <p className="text-xs italic text-muted-foreground mt-2">
                      <strong>Calculation:</strong> {mlInsights.statisticalModels.reachModel.calculationMethod}
                      {mlInsights.statisticalModels.reachModel.outliersRemoved !== undefined && mlInsights.statisticalModels.reachModel.outliersRemoved > 0 && 
                        ` Viral posts with extreme reach removed to prevent skewed predictions.`}
                    </p>
                  </div>
                </div>

                {/* Key Factors */}
                <div className="mt-6">
                  <h3 className="font-semibold mb-3">Key Performance Factors</h3>
                  <div className="grid md:grid-cols-2 gap-3">
                    {mlInsights.performancePredictions.nextPostPrediction.factors.map((factor, idx) => (
                      <div key={idx} className="p-3 bg-muted rounded-lg">
                        <div className="flex justify-between items-center">
                          <span className="font-medium">{factor.factor}</span>
                          <span className={`text-sm ${factor.direction === 'positive' ? 'text-green-600' : 'text-red-600'}`}>
                            {factor.direction === 'positive' ? '↑' : '↓'} {((factor.impact * 100).toFixed(1))}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                  </div>
                </CardContent>
              </Card>

            {/* Statistical Models */}
            <Card className="border-2 border-blue-300 dark:border-blue-700">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  Statistical Model Metrics
                  </CardTitle>
                  <CardDescription>
                  R-squared, p-values, and statistical significance of ML models
                  </CardDescription>
                </CardHeader>
                <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Engagement Model */}
                  <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
                    <h3 className="font-semibold mb-3">Engagement Prediction Model</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">R² (Coefficient of Determination):</span>
                        <span className="font-bold">{(mlInsights.statisticalModels.engagementModel.rSquared * 100).toFixed(2)}%</span>
                      </div>
                      <div className="text-xs text-muted-foreground mb-2">
                        Measures how well the model explains variation. {mlInsights.statisticalModels.engagementModel.rSquared > 0.7 ? 'Excellent fit!' : mlInsights.statisticalModels.engagementModel.rSquared > 0.5 ? 'Good fit.' : 'Moderate fit.'}
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">P-value:</span>
                        <span className={`font-bold ${mlInsights.statisticalModels.engagementModel.pValue < 0.05 ? 'text-green-600' : mlInsights.statisticalModels.engagementModel.pValue < 0.1 ? 'text-yellow-600' : 'text-red-600'}`}>
                          {mlInsights.statisticalModels.engagementModel.pValue.toFixed(4)}
                        </span>
                      </div>
                      <div className="text-xs text-muted-foreground mb-2">
                        Statistical significance. {mlInsights.statisticalModels.engagementModel.pValue < 0.01 ? 'Highly significant (p<0.01)' : mlInsights.statisticalModels.engagementModel.pValue < 0.05 ? 'Significant (p<0.05)' : mlInsights.statisticalModels.engagementModel.pValue < 0.1 ? 'Marginally significant (p<0.1)' : 'Not significant (p≥0.1)'}
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Standard Error:</span>
                        <span className="font-bold">{mlInsights.statisticalModels.engagementModel.standardError.toFixed(2)}</span>
                      </div>
                      <div className="text-xs text-muted-foreground mb-2">
                        Average prediction error. Lower = more precise predictions.
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">95% Confidence Interval:</span>
                        <span className="font-bold">
                          [{mlInsights.statisticalModels.engagementModel.confidenceInterval[0].toFixed(0)}, {' '}
                          {mlInsights.statisticalModels.engagementModel.confidenceInterval[1].toFixed(0)}]
                        </span>
                      </div>
                      <div className="text-xs text-muted-foreground mb-2">
                        Range where true value likely falls (95% confidence).
                      </div>
                      {mlInsights.statisticalModels.engagementModel.outliersRemoved !== undefined && mlInsights.statisticalModels.engagementModel.outliersRemoved > 0 && (
                        <div className="mt-2 p-2 bg-yellow-50 dark:bg-yellow-950 rounded border border-yellow-200 dark:border-yellow-800">
                          <div className="text-xs font-medium text-yellow-800 dark:text-yellow-200">
                            ⚠️ Outliers Removed: {mlInsights.statisticalModels.engagementModel.outliersRemoved} ({mlInsights.statisticalModels.engagementModel.outliersPercentage?.toFixed(1)}%)
                          </div>
                          <div className="text-xs text-yellow-700 dark:text-yellow-300 mt-1">
                            Viral posts removed using IQR method to prevent skewed predictions. Model uses {mlInsights.statisticalModels.engagementModel.sampleSize} of {mlInsights.statisticalModels.engagementModel.originalSampleSize} posts.
                          </div>
                        </div>
                      )}
                    </div>
                    <p className="text-xs italic text-muted-foreground mt-4">
                      {mlInsights.statisticalModels.engagementModel.calculationMethod}
                    </p>
                    
                    {/* Feature Coefficients */}
                    <div className="mt-4">
                      <h4 className="font-medium mb-2 text-sm">Feature Coefficients (p-values):</h4>
                      <div className="space-y-1 text-xs">
                        {Object.entries(mlInsights.statisticalModels.engagementModel.coefficients)
                          .sort((a, b) => Math.abs(b[1].value) - Math.abs(a[1].value))
                          .slice(0, 5)
                          .map(([name, coeff]) => (
                            <div key={name} className="flex justify-between">
                              <span className="capitalize">{name.replace(/_/g, ' ')}:</span>
                              <span>
                                {coeff.value.toFixed(3)} 
                                <span className={`ml-2 ${coeff.pValue < 0.05 ? 'text-green-600' : coeff.pValue < 0.1 ? 'text-yellow-600' : 'text-red-600'}`}>
                                  (p={coeff.pValue.toFixed(3)}, {coeff.significance})
                                </span>
                              </span>
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>

                  {/* Views Model */}
                  {mlInsights.statisticalModels.viewsModel.rSquared > 0 && (
                    <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg border border-green-200 dark:border-green-800">
                      <h3 className="font-semibold mb-3">Views Prediction Model</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">R²:</span>
                          <span className="font-bold">{(mlInsights.statisticalModels.viewsModel.rSquared * 100).toFixed(2)}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">P-value:</span>
                          <span className={`font-bold ${mlInsights.statisticalModels.viewsModel.pValue < 0.05 ? 'text-green-600' : 'text-yellow-600'}`}>
                            {mlInsights.statisticalModels.viewsModel.pValue.toFixed(4)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Standard Error:</span>
                          <span className="font-bold">{mlInsights.statisticalModels.viewsModel.standardError.toFixed(2)}</span>
                        </div>
                        {mlInsights.statisticalModels.viewsModel.outliersRemoved !== undefined && mlInsights.statisticalModels.viewsModel.outliersRemoved > 0 && (
                          <div className="mt-2 p-2 bg-yellow-50 dark:bg-yellow-950 rounded border border-yellow-200 dark:border-yellow-800">
                            <div className="text-xs font-medium text-yellow-800 dark:text-yellow-200">
                              ⚠️ Outliers Removed: {mlInsights.statisticalModels.viewsModel.outliersRemoved} ({mlInsights.statisticalModels.viewsModel.outliersPercentage?.toFixed(1)}%)
                            </div>
                          </div>
                        )}
                      </div>
                      <p className="text-xs italic text-muted-foreground mt-4">
                        {mlInsights.statisticalModels.viewsModel.calculationMethod}
                      </p>
                    </div>
                  )}

                  {/* Reach Model */}
                  {mlInsights.statisticalModels.reachModel.rSquared > 0 && (
                    <div className="p-4 bg-orange-50 dark:bg-orange-950 rounded-lg border border-orange-200 dark:border-orange-800">
                      <h3 className="font-semibold mb-3">Reach Prediction Model</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">R²:</span>
                          <span className="font-bold">{(mlInsights.statisticalModels.reachModel.rSquared * 100).toFixed(2)}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">P-value:</span>
                          <span className={`font-bold ${mlInsights.statisticalModels.reachModel.pValue < 0.05 ? 'text-green-600' : 'text-yellow-600'}`}>
                            {mlInsights.statisticalModels.reachModel.pValue.toFixed(4)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Standard Error:</span>
                          <span className="font-bold">{mlInsights.statisticalModels.reachModel.standardError.toFixed(2)}</span>
                        </div>
                        {mlInsights.statisticalModels.reachModel.outliersRemoved !== undefined && mlInsights.statisticalModels.reachModel.outliersRemoved > 0 && (
                          <div className="mt-2 p-2 bg-yellow-50 dark:bg-yellow-950 rounded border border-yellow-200 dark:border-yellow-800">
                            <div className="text-xs font-medium text-yellow-800 dark:text-yellow-200">
                              ⚠️ Outliers Removed: {mlInsights.statisticalModels.reachModel.outliersRemoved} ({mlInsights.statisticalModels.reachModel.outliersPercentage?.toFixed(1)}%)
                            </div>
                          </div>
                        )}
                      </div>
                      <p className="text-xs italic text-muted-foreground mt-4">
                        {mlInsights.statisticalModels.reachModel.calculationMethod}
                      </p>
                    </div>
                  )}

                  {/* Classification Model */}
                  <div className="p-4 bg-purple-50 dark:bg-purple-950 rounded-lg border border-purple-200 dark:border-purple-800">
                    <h3 className="font-semibold mb-3">Content Classification Model</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Pseudo R² (McFadden&apos;s):</span>
                        <span className="font-bold">{(mlInsights.statisticalModels.classificationModel.rSquared * 100).toFixed(2)}%</span>
                      </div>
                      <div className="text-xs text-muted-foreground mb-2">
                        Measures classification accuracy. Higher = better at distinguishing high/medium/low performers.
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">P-value (Likelihood Ratio):</span>
                        <span className="font-bold">{mlInsights.statisticalModels.classificationModel.pValue.toFixed(4)}</span>
                      </div>
                      <div className="text-xs text-muted-foreground mb-2">
                        Significance of classification model. Lower = more reliable classifications.
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Standard Error:</span>
                        <span className="font-bold">{mlInsights.statisticalModels.classificationModel.standardError.toFixed(3)}</span>
                      </div>
                      <div className="text-xs text-muted-foreground mb-2">
                        Classification uncertainty. Lower = more confident in classifications.
                      </div>
                    </div>
                    <p className="text-xs italic text-muted-foreground mt-4">
                      {mlInsights.statisticalModels.classificationModel.calculationMethod}
                    </p>
                  </div>
                  </div>
                </CardContent>
              </Card>

            {/* What Works / Doesn't Work */}
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="border-2 border-green-300 dark:border-green-700">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
                    What Works
                  </CardTitle>
                  <CardDescription>
                    High-performing content patterns and characteristics. Posts classified as &quot;high_performer&quot; based on engagement, views, and reach scores.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {mlInsights.contentClassification.whatWorks.length > 0 ? (
                    <div className="space-y-4">
                      {mlInsights.contentClassification.whatWorks.slice(0, 5).map((item, idx) => (
                        <div key={idx} className="p-3 bg-green-50 dark:bg-green-950 rounded-lg border border-green-200 dark:border-green-800">
                          <div className="flex justify-between items-start mb-2">
                            <span className="font-medium capitalize">{item.category.replace(/_/g, ' ')}</span>
                            <span className="text-sm font-bold text-green-600">
                              {(item.probability * 100).toFixed(0)}% confidence
                            </span>
                          </div>
                          {item.keyFactors.length > 0 && (
                            <div className="mt-2 space-y-1">
                              <div className="text-xs font-medium text-muted-foreground">Key Factors:</div>
                              {item.keyFactors.slice(0, 3).map((factor, fIdx) => (
                                <div key={fIdx} className="text-xs flex items-center gap-2">
                                  <span className={factor.impact === 'positive' ? 'text-green-600' : 'text-red-600'}>
                                    {factor.impact === 'positive' ? '✓' : '✗'}
                                  </span>
                                  <span>{factor.factor}: {factor.value}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground text-center py-8">No high-performing content identified</p>
                  )}
                </CardContent>
              </Card>

              <Card className="border-2 border-red-300 dark:border-red-700">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                    What Doesn&apos;t Work
                  </CardTitle>
                  <CardDescription>
                    Low-performing content patterns to avoid. Posts classified as &quot;low_performer&quot; with actionable recommendations for improvement.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {mlInsights.contentClassification.whatDoesntWork.length > 0 ? (
                    <div className="space-y-4">
                      {mlInsights.contentClassification.whatDoesntWork.slice(0, 5).map((item, idx) => (
                        <div key={idx} className="p-3 bg-red-50 dark:bg-red-950 rounded-lg border border-red-200 dark:border-red-800">
                          <div className="flex justify-between items-start mb-2">
                            <span className="font-medium capitalize">{item.category.replace(/_/g, ' ')}</span>
                            <span className="text-sm font-bold text-red-600">
                              {(item.probability * 100).toFixed(0)}% confidence
                            </span>
                          </div>
                          {item.keyFactors.length > 0 && (
                            <div className="mt-2 space-y-1">
                              <div className="text-xs font-medium text-muted-foreground">Key Issues:</div>
                              {item.keyFactors.slice(0, 3).map((factor, fIdx) => (
                                <div key={fIdx} className="text-xs flex items-center gap-2">
                                  <span className={factor.impact === 'positive' ? 'text-green-600' : 'text-red-600'}>
                                    {factor.impact === 'positive' ? '✓' : '✗'}
                                  </span>
                                  <span>{factor.factor}: {factor.value}</span>
                                </div>
                              ))}
                            </div>
                          )}
                          {item.recommendations.length > 0 && (
                            <div className="mt-2">
                              <div className="text-xs font-medium text-muted-foreground mb-1">Recommendations:</div>
                              <ul className="text-xs space-y-1 list-disc list-inside">
                                {item.recommendations.slice(0, 2).map((rec, rIdx) => (
                                  <li key={rIdx}>{rec}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground text-center py-8">No low-performing content identified</p>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Success Patterns */}
              <Card className="border-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                  Success Patterns
                  </CardTitle>
                  <CardDescription>
                  Content patterns with highest success rates
                  </CardDescription>
                </CardHeader>
                <CardContent>
                {mlInsights.contentClassification.patterns.length > 0 ? (
                  <div className="grid md:grid-cols-3 gap-4">
                    {mlInsights.contentClassification.patterns.map((pattern, idx) => (
                      <div key={idx} className="p-4 bg-muted rounded-lg">
                        <div className="font-semibold mb-2">{pattern.pattern}</div>
                        <div className="text-2xl font-bold mb-1">
                          {(pattern.successRate * 100).toFixed(1)}%
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Success rate (n={pattern.sampleSize} posts)
                        </div>
                        <div className="mt-2 w-full bg-muted-foreground/20 rounded-full h-2">
                          <div
                            className="instagram-gradient h-2 rounded-full transition-all duration-500"
                            style={{ width: `${pattern.successRate * 100}%` }}
                          />
                        </div>
                        <p className="text-xs italic text-muted-foreground mt-2">
                          <strong>Calculation:</strong> Success Rate = (High performers with pattern / Total posts with pattern) × 100
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          <strong>Interpretation:</strong> {pattern.successRate > 0.7 ? 'Excellent pattern - most posts with this characteristic perform well.' :
                           pattern.successRate > 0.5 ? 'Good pattern - majority of posts with this characteristic perform well.' :
                           pattern.successRate > 0.3 ? 'Moderate pattern - some posts with this characteristic perform well.' :
                           'Weak pattern - few posts with this characteristic perform well.'}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-8">No patterns identified</p>
                )}
                </CardContent>
              </Card>

            {/* Feature Importance */}
            <Card className="border-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  Feature Importance
                </CardTitle>
                <CardDescription>
                  Most influential factors in content performance
                </CardDescription>
              </CardHeader>
              <CardContent>
                {mlInsights.featureImportance.length > 0 ? (
                  <div className="space-y-3">
                    {mlInsights.featureImportance.map((feature, idx) => (
                      <div key={idx} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-medium capitalize">{feature.feature.replace(/_/g, ' ')}</span>
                          <div className="flex items-center gap-4">
                            <span className="text-sm text-muted-foreground">
                              Correlation: {feature.correlation > 0 ? '+' : ''}{(feature.correlation * 100).toFixed(1)}%
                            </span>
                            <span className="text-sm font-bold">
                              Importance: {(feature.importance * 100).toFixed(1)}%
                            </span>
                          </div>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div
                            className="instagram-gradient h-2 rounded-full transition-all duration-500"
                            style={{ width: `${feature.importance * 100}%` }}
                          />
                        </div>
                        <div className="text-xs space-y-1">
                          <p className="italic text-muted-foreground">
                            <strong>Importance:</strong> Calculated from absolute value of regression coefficients. Higher = more impact on predictions.
                          </p>
                          <p className="italic text-muted-foreground">
                            <strong>Correlation:</strong> {feature.correlation > 0.5 ? 'Strong positive' : feature.correlation > 0.1 ? 'Moderate positive' : feature.correlation > -0.1 ? 'Weak' : feature.correlation > -0.5 ? 'Moderate negative' : 'Strong negative'} relationship with engagement. 
                            {feature.correlation > 0 ? ' Increasing this factor increases engagement.' : feature.correlation < 0 ? ' Increasing this factor decreases engagement.' : ' No clear relationship.'}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-8">No feature data available</p>
                )}
              </CardContent>
            </Card>

            {/* Outlier Removal Summary */}
            {(mlInsights.statisticalModels.engagementModel.outliersRemoved !== undefined && mlInsights.statisticalModels.engagementModel.outliersRemoved > 0) ||
             (mlInsights.statisticalModels.viewsModel.outliersRemoved !== undefined && mlInsights.statisticalModels.viewsModel.outliersRemoved > 0) ||
             (mlInsights.statisticalModels.reachModel.outliersRemoved !== undefined && mlInsights.statisticalModels.reachModel.outliersRemoved > 0) ? (
              <Card className="border-2 border-yellow-300 dark:border-yellow-700">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                    Data Quality: Outlier Removal Summary
                  </CardTitle>
                  <CardDescription>
                    How viral posts were handled to improve prediction accuracy
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 bg-yellow-50 dark:bg-yellow-950 rounded-lg border border-yellow-200 dark:border-yellow-800">
                      <h4 className="font-semibold mb-2">Why Remove Outliers?</h4>
                      <p className="text-sm mb-2">
                        Viral posts with extremely high engagement (10x-1000x typical posts) can skew ML models, 
                        making predictions less accurate for your typical content. By removing outliers, we ensure 
                        predictions are based on your normal posting patterns.
                      </p>
                      <p className="text-sm">
                        <strong>Method Used:</strong> IQR (Interquartile Range) - Posts outside Q1-1.5×IQR to Q3+1.5×IQR are considered outliers.
                      </p>
                    </div>
                    
                    <div className="grid md:grid-cols-3 gap-4">
                      {mlInsights.statisticalModels.engagementModel.outliersRemoved !== undefined && mlInsights.statisticalModels.engagementModel.outliersRemoved > 0 && (
                        <div className="p-3 bg-muted rounded-lg">
                          <div className="font-medium mb-1">Engagement Model</div>
                          <div className="text-2xl font-bold">{mlInsights.statisticalModels.engagementModel.outliersRemoved}</div>
                          <div className="text-xs text-muted-foreground">
                            outliers removed ({mlInsights.statisticalModels.engagementModel.outliersPercentage?.toFixed(1)}%)
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">
                            Using {mlInsights.statisticalModels.engagementModel.sampleSize} of {mlInsights.statisticalModels.engagementModel.originalSampleSize} posts
                          </div>
                        </div>
                      )}
                      {mlInsights.statisticalModels.viewsModel.outliersRemoved !== undefined && mlInsights.statisticalModels.viewsModel.outliersRemoved > 0 && (
                        <div className="p-3 bg-muted rounded-lg">
                          <div className="font-medium mb-1">Views Model</div>
                          <div className="text-2xl font-bold">{mlInsights.statisticalModels.viewsModel.outliersRemoved}</div>
                          <div className="text-xs text-muted-foreground">
                            outliers removed ({mlInsights.statisticalModels.viewsModel.outliersPercentage?.toFixed(1)}%)
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">
                            Using {mlInsights.statisticalModels.viewsModel.sampleSize} of {mlInsights.statisticalModels.viewsModel.originalSampleSize} posts
                          </div>
                        </div>
                      )}
                      {mlInsights.statisticalModels.reachModel.outliersRemoved !== undefined && mlInsights.statisticalModels.reachModel.outliersRemoved > 0 && (
                        <div className="p-3 bg-muted rounded-lg">
                          <div className="font-medium mb-1">Reach Model</div>
                          <div className="text-2xl font-bold">{mlInsights.statisticalModels.reachModel.outliersRemoved}</div>
                          <div className="text-xs text-muted-foreground">
                            outliers removed ({mlInsights.statisticalModels.reachModel.outliersPercentage?.toFixed(1)}%)
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">
                            Using {mlInsights.statisticalModels.reachModel.sampleSize} of {mlInsights.statisticalModels.reachModel.originalSampleSize} posts
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
                      <h4 className="font-semibold mb-2">Impact on Predictions</h4>
                      <p className="text-sm">
                        Predictions are now based on your typical content performance, not skewed by viral posts. 
                        This makes the ML models more accurate for forecasting your next post&apos;s performance. 
                        The models use cleaned data (outliers removed) for both training and prediction calculations.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : null}

            {/* Simple Summary: Do&apos;s and Don&apos;ts */}
            <Card className="border-2 border-primary">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-primary" />
                  Simple Summary: What You Should Do (and What to Avoid)
                </CardTitle>
                <CardDescription>
                  Easy-to-understand recommendations based on your content analysis
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Do's */}
                  <div className="space-y-3">
                    <h3 className="font-semibold text-lg flex items-center gap-2 text-green-600 dark:text-green-400">
                      <CheckCircle2 className="w-5 h-5" />
                      What You Should Do
                    </h3>
                    <ul className="space-y-2">
                      {generateSimpleRecommendations(mlInsights).dos.map((rec, idx) => (
                        <li key={idx} className="flex items-start gap-2 p-3 bg-green-50 dark:bg-green-950 rounded-lg border border-green-200 dark:border-green-800">
                          <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                          <span className="text-sm">{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Don&apos;ts */}
                  <div className="space-y-3">
                    <h3 className="font-semibold text-lg flex items-center gap-2 text-red-600 dark:text-red-400">
                      <XCircle className="w-5 h-5" />
                      What You Should Avoid
                    </h3>
                    <ul className="space-y-2">
                      {generateSimpleRecommendations(mlInsights).donts.map((rec, idx) => (
                        <li key={idx} className="flex items-start gap-2 p-3 bg-red-50 dark:bg-red-950 rounded-lg border border-red-200 dark:border-red-800">
                          <XCircle className="w-4 h-4 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                          <span className="text-sm">{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
                  <p className="text-sm text-blue-800 dark:text-blue-200">
                    <strong>How these recommendations were created:</strong> These simple tips are generated by analyzing your top-performing and low-performing posts. 
                    We look at what features (sentiment, readability, caption length, hashtags) are most important for your content, 
                    identify patterns that work well, and translate them into easy-to-follow advice.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* ML/NLP Education Section */}
            <MLNLPEducation />
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <Brain className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <p className="text-muted-foreground">
                No insights available. Upload your CSV data to get ML-powered predictions and analysis.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
