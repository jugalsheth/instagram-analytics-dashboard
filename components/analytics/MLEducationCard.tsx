'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Info, BookOpen, TrendingUp, BarChart3, Target, AlertCircle } from 'lucide-react'
import { useState } from 'react'

interface MLEducationCardProps {
  title: string
  metric: string
  value: number | string
  explanation: string
  calculation: string
  interpretation: string
  significance?: string
  examples?: string[]
}

export function MLEducationCard({
  title,
  metric,
  value,
  explanation,
  calculation,
  interpretation,
  significance,
  examples
}: MLEducationCardProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <Card className="border-2">
      <CardHeader 
        className="cursor-pointer hover:bg-muted/50 transition-colors"
        onClick={() => setIsOpen(!isOpen)}
      >
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Info className="w-5 h-5 text-primary" />
            {title}
          </div>
          <div className="text-2xl font-bold">{value}</div>
        </CardTitle>
        <CardDescription>{metric}</CardDescription>
      </CardHeader>
      {isOpen && (
        <CardContent className="space-y-4">
            <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                <BookOpen className="w-4 h-4" />
                What This Means
              </h4>
              <p className="text-sm">{explanation}</p>
            </div>

            <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg border border-green-200 dark:border-green-800">
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                How It&apos;s Calculated
              </h4>
              <p className="text-sm font-mono text-xs bg-muted p-2 rounded">{calculation}</p>
            </div>

            <div className="p-4 bg-purple-50 dark:bg-purple-950 rounded-lg border border-purple-200 dark:border-purple-800">
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                How to Interpret
              </h4>
              <p className="text-sm">{interpretation}</p>
            </div>

            {significance && (
              <div className="p-4 bg-yellow-50 dark:bg-yellow-950 rounded-lg border border-yellow-200 dark:border-yellow-800">
                <h4 className="font-semibold mb-2 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  Statistical Significance
                </h4>
                <p className="text-sm">{significance}</p>
              </div>
            )}

            {examples && examples.length > 0 && (
              <div className="p-4 bg-muted rounded-lg">
                <h4 className="font-semibold mb-2">Examples</h4>
                <ul className="text-sm space-y-1 list-disc list-inside">
                  {examples.map((example, idx) => (
                    <li key={idx}>{example}</li>
                  ))}
                </ul>
              </div>
            )}
        </CardContent>
      )}
    </Card>
  )
}

/**
 * Comprehensive ML/NLP Education Component
 */
export function MLNLPEducation() {
  return (
    <Card className="border-2 border-primary">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookOpen className="w-5 h-5" />
          Understanding ML & NLP Metrics
        </CardTitle>
        <CardDescription>
          Comprehensive guide to machine learning and natural language processing metrics used in this analysis
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* R-Squared */}
        <div className="p-4 bg-muted rounded-lg">
          <h3 className="font-semibold mb-2">R² (R-Squared / Coefficient of Determination)</h3>
          <p className="text-sm mb-2">
            <strong>What it measures:</strong> How well the model explains the variation in your data. 
            Ranges from 0 to 1 (or 0% to 100%).
          </p>
          <p className="text-sm mb-2">
            <strong>Calculation:</strong> R² = 1 - (SS_res / SS_tot) where:
          </p>
          <ul className="text-xs space-y-1 list-disc list-inside ml-4 mb-2">
            <li>SS_res = Sum of Squared Residuals (errors between predicted and actual values)</li>
            <li>SS_tot = Total Sum of Squares (variance in the actual data)</li>
          </ul>
          <p className="text-sm mb-2">
            <strong>Interpretation:</strong>
          </p>
          <ul className="text-xs space-y-1 list-disc list-inside ml-4">
            <li><strong>0.7-1.0 (70-100%):</strong> Excellent model fit - the model explains most of the variation</li>
            <li><strong>0.5-0.7 (50-70%):</strong> Good model fit - the model explains a significant portion</li>
            <li><strong>0.3-0.5 (30-50%):</strong> Moderate fit - model has some predictive power</li>
            <li><strong>0.0-0.3 (0-30%):</strong> Poor fit - model doesn&apos;t explain much variation</li>
          </ul>
          <p className="text-xs italic mt-2 text-muted-foreground">
            <strong>Note:</strong> Higher R² doesn&apos;t always mean better - it could indicate overfitting. 
            We use outlier removal to prevent this.
          </p>
        </div>

        {/* P-Value */}
        <div className="p-4 bg-muted rounded-lg">
          <h3 className="font-semibold mb-2">P-Value (Statistical Significance)</h3>
          <p className="text-sm mb-2">
            <strong>What it measures:</strong> The probability that the observed relationship occurred by chance. 
            Lower p-values indicate stronger evidence of a real relationship.
          </p>
          <p className="text-sm mb-2">
            <strong>Calculation:</strong> Derived from t-test statistic: t = r × √((n-2)/(1-r²)) where r is correlation coefficient.
          </p>
          <p className="text-sm mb-2">
            <strong>Interpretation (Standard thresholds):</strong>
          </p>
          <ul className="text-xs space-y-1 list-disc list-inside ml-4">
            <li><strong>p &lt; 0.01:</strong> Highly significant - very strong evidence (99% confidence)</li>
            <li><strong>p &lt; 0.05:</strong> Significant - strong evidence (95% confidence)</li>
            <li><strong>p &lt; 0.10:</strong> Marginally significant - moderate evidence (90% confidence)</li>
            <li><strong>p ≥ 0.10:</strong> Not significant - weak or no evidence</li>
          </ul>
          <p className="text-xs italic mt-2 text-muted-foreground">
            <strong>Example:</strong> If &quot;Sentiment Score&quot; has p=0.003, there&apos;s only a 0.3% chance the relationship 
            between sentiment and engagement is due to random chance - it&apos;s a real, significant factor.
          </p>
        </div>

        {/* Standard Error */}
        <div className="p-4 bg-muted rounded-lg">
          <h3 className="font-semibold mb-2">Standard Error</h3>
          <p className="text-sm mb-2">
            <strong>What it measures:</strong> The average distance that predicted values fall from the actual values. 
            Lower standard error = more precise predictions.
          </p>
          <p className="text-sm mb-2">
            <strong>Calculation:</strong> SE = √(SS_res / (n - k - 1)) where:
          </p>
          <ul className="text-xs space-y-1 list-disc list-inside ml-4 mb-2">
            <li>SS_res = Sum of squared residuals</li>
            <li>n = number of observations</li>
            <li>k = number of features</li>
          </ul>
          <p className="text-sm">
            <strong>Interpretation:</strong> If standard error is 50, predictions are typically within ±50 units of actual values. 
            Smaller is better - it means the model is more precise.
          </p>
        </div>

        {/* Confidence Interval */}
        <div className="p-4 bg-muted rounded-lg">
          <h3 className="font-semibold mb-2">95% Confidence Interval</h3>
          <p className="text-sm mb-2">
            <strong>What it measures:</strong> The range where we&apos;re 95% confident the true value lies.
          </p>
          <p className="text-sm mb-2">
            <strong>Calculation:</strong> CI = mean ± (1.96 × standard_error)
          </p>
          <p className="text-sm">
            <strong>Interpretation:</strong> If predicted engagement is 1000 with CI [800, 1200], 
            we&apos;re 95% confident the actual value will be between 800 and 1200. Narrower intervals = more precise predictions.
          </p>
        </div>

        {/* Outlier Removal */}
        <div className="p-4 bg-muted rounded-lg">
          <h3 className="font-semibold mb-2">Outlier Detection & Removal</h3>
          <p className="text-sm mb-2">
            <strong>Why it matters:</strong> Viral posts with extremely high engagement can skew predictions. 
            We remove outliers to get more accurate predictions for typical posts.
          </p>
          <p className="text-sm mb-2">
            <strong>Method Used:</strong> IQR (Interquartile Range) Method
          </p>
          <ul className="text-xs space-y-1 list-disc list-inside ml-4 mb-2">
            <li>Calculate Q1 (25th percentile) and Q3 (75th percentile)</li>
            <li>Calculate IQR = Q3 - Q1</li>
            <li>Remove values outside: [Q1 - 1.5×IQR, Q3 + 1.5×IQR]</li>
          </ul>
          <p className="text-sm mb-2">
            <strong>Example:</strong> If typical posts get 50-200 engagement, but one viral post got 50,000, 
            that viral post would be removed as an outlier to prevent it from skewing predictions.
          </p>
          <p className="text-xs italic mt-2 text-muted-foreground">
            <strong>Note:</strong> We only remove outliers if they represent less than 30% of data. 
            If more than 30% are outliers, we use a less aggressive method (Z-score with threshold of 3).
          </p>
        </div>

        {/* Feature Importance */}
        <div className="p-4 bg-muted rounded-lg">
          <h3 className="font-semibold mb-2">Feature Importance & Correlation</h3>
          <p className="text-sm mb-2">
            <strong>Feature Importance:</strong> How much each factor (sentiment, readability, etc.) contributes to predictions. 
            Calculated from regression coefficients - higher absolute value = more important.
          </p>
          <p className="text-sm mb-2">
            <strong>Correlation:</strong> Measures the strength and direction of relationship:
          </p>
          <ul className="text-xs space-y-1 list-disc list-inside ml-4">
            <li><strong>+1.0:</strong> Perfect positive correlation (as one increases, other increases)</li>
            <li><strong>+0.5 to +0.9:</strong> Strong positive correlation</li>
            <li><strong>+0.1 to +0.5:</strong> Weak to moderate positive correlation</li>
            <li><strong>0:</strong> No correlation</li>
            <li><strong>-0.1 to -0.5:</strong> Weak to moderate negative correlation</li>
            <li><strong>-0.5 to -0.9:</strong> Strong negative correlation</li>
            <li><strong>-1.0:</strong> Perfect negative correlation</li>
          </ul>
        </div>

        {/* Content Classification */}
        <div className="p-4 bg-muted rounded-lg">
          <h3 className="font-semibold mb-2">Content Classification (What Works/Doesn&apos;t Work)</h3>
          <p className="text-sm mb-2">
            <strong>How it works:</strong> Posts are classified into High/Medium/Low performers based on:
          </p>
          <ul className="text-xs space-y-1 list-disc list-inside ml-4 mb-2">
            <li>Engagement score (likes + comments)</li>
            <li>Views/Impressions (if available)</li>
            <li>Reach (if available)</li>
            <li>Content features (sentiment, readability, etc.)</li>
          </ul>
          <p className="text-sm mb-2">
            <strong>Probability Score:</strong> Confidence level (0-100%) that a post belongs to its category. 
            Higher probability = more confident classification.
          </p>
          <p className="text-sm">
            <strong>Thresholds:</strong> Determined using percentiles - top 25% = high performer, 
            bottom 25% = low performer, middle 50% = medium performer.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}

