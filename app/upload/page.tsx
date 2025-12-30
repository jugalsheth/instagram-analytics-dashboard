'use client'

import { CSVUpload } from '@/components/csv/CSVUpload'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Upload, Sparkles, BarChart3, TrendingUp, Info, CheckCircle2, ArrowRight } from 'lucide-react'
import { motion } from 'framer-motion'

export default function UploadPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-pink-50 dark:from-slate-950 dark:via-purple-950 dark:to-pink-950">
      <div className="container mx-auto px-4 py-16 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="instagram-gradient p-3 rounded-2xl">
              <Upload className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold">Upload Instagram Data</h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Upload your Instagram data CSV for advanced analytics powered by NLP and machine learning
          </p>
        </motion.div>

        <div className="space-y-6">
          {/* Instructions Card */}
          <Card className="border-2 border-blue-300 dark:border-blue-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Info className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                Getting Started: What to Upload & What to Expect
              </CardTitle>
              <CardDescription>
                New to this? Here&apos;s everything you need to know
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Upload className="w-4 h-4" />
                  What to Upload
                </h3>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span><strong>Your Instagram data export CSV file</strong> - You can download this from Instagram Settings → Your Activity → Download Your Information</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span><strong>File format:</strong> CSV (Comma Separated Values) - usually named something like &quot;Dec-31-2024_Dec-28-2025_2323812394754552.csv&quot;</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span><strong>File size:</strong> Up to 10MB (most Instagram exports are well under this)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span><strong>What should be in the CSV:</strong> Your posts&apos; captions, likes, comments, timestamps, media URLs, and any insights data (views, reach, impressions) if available</span>
                  </li>
                </ul>
              </div>

              <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg border border-green-200 dark:border-green-800">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <ArrowRight className="w-4 h-4" />
                  What You&apos;ll Get in Return
                </h3>
                <div className="grid md:grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="font-medium mb-2">📊 Analytics Dashboard</p>
                    <ul className="space-y-1 text-muted-foreground">
                      <li>• Overall performance metrics</li>
                      <li>• Content type breakdown</li>
                      <li>• Engagement trends over time</li>
                      <li>• Best performing posts</li>
                    </ul>
                  </div>
                  <div>
                    <p className="font-medium mb-2">🤖 AI-Powered Insights</p>
                    <ul className="space-y-1 text-muted-foreground">
                      <li>• Sentiment analysis of captions</li>
                      <li>• Topic extraction & keywords</li>
                      <li>• Content quality scores</li>
                      <li>• Personalized recommendations</li>
                    </ul>
                  </div>
                  <div>
                    <p className="font-medium mb-2">📈 Machine Learning Predictions</p>
                    <ul className="space-y-1 text-muted-foreground">
                      <li>• Predictions for your next post</li>
                      <li>• What works vs. what doesn&apos;t</li>
                      <li>• Success pattern analysis</li>
                      <li>• Feature importance rankings</li>
                    </ul>
                  </div>
                  <div>
                    <p className="font-medium mb-2">📝 Simple Do&apos;s &amp; Don&apos;ts</p>
                    <ul className="space-y-1 text-muted-foreground">
                      <li>• Easy-to-follow recommendations</li>
                      <li>• What to avoid in your content</li>
                      <li>• Actionable tips based on your data</li>
                      <li>• Plain English explanations</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-yellow-50 dark:bg-yellow-950 rounded-lg border border-yellow-200 dark:border-yellow-800">
                <h3 className="font-semibold mb-2">💡 Pro Tips</h3>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  <li>• The more posts in your CSV, the better the insights (we recommend at least 20-30 posts)</li>
                  <li>• Posts with captions, likes, and comments provide the most valuable data</li>
                  <li>• If your CSV has insights data (views, reach), you&apos;ll get even more detailed predictions</li>
                  <li>• Don&apos;t worry about the exact format - our system automatically detects and maps common Instagram export formats</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          <CSVUpload />

          <div className="grid md:grid-cols-3 gap-4 mt-8">
            <Card className="border-2">
              <CardHeader>
                <div className="instagram-gradient w-12 h-12 rounded-xl flex items-center justify-center mb-4">
                  <BarChart3 className="w-6 h-6 text-white" />
                </div>
                <CardTitle className="text-lg">Advanced Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Get comprehensive insights into your content performance with detailed metrics and visualizations
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="border-2">
              <CardHeader>
                <div className="instagram-gradient w-12 h-12 rounded-xl flex items-center justify-center mb-4">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <CardTitle className="text-lg">NLP Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Sentiment analysis, topic extraction, and keyword insights powered by natural language processing
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="border-2">
              <CardHeader>
                <div className="instagram-gradient w-12 h-12 rounded-xl flex items-center justify-center mb-4">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <CardTitle className="text-lg">ML Insights</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Machine learning-powered recommendations to optimize your content strategy and engagement
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

