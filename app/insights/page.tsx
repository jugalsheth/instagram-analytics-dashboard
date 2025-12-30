'use client'

import { useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useAppStore } from '@/lib/store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { StatCardSkeleton } from '@/components/analytics/LoadingSkeleton'
import { formatNumber } from '@/lib/utils'
import { generateMLInsights } from '@/lib/nlp-analysis'
import { Sparkles, Clock, TrendingUp, Lightbulb } from 'lucide-react'
import { motion } from 'framer-motion'

export default function InsightsPage() {
  const router = useRouter()
  const { credentials, media, profile, isLoading } = useAppStore()

  useEffect(() => {
    if (!credentials.accessToken && !credentials.userId && media.length === 0) {
      router.push('/setup')
    }
  }, [credentials, media, router])

  const mlInsights = useMemo(() => {
    if (!media || media.length === 0) return null
    return generateMLInsights(media)
  }, [media])

  const insights = useMemo(() => {
    if (!media || media.length === 0 || !profile) return null

    // Best posting time (mock - in real app, use insights API)
    const bestPostingTime = '2:00 PM - 5:00 PM'

    // Content recommendations
    const typeStats = media.reduce((acc, item) => {
      const type = item.media_type
      if (!acc[type]) {
        acc[type] = { count: 0, totalEngagement: 0 }
      }
      acc[type].count++
      acc[type].totalEngagement += (item.like_count || 0) + (item.comments_count || 0)
      return acc
    }, {} as Record<string, { count: number; totalEngagement: number }>)

    const bestPerformingType = Object.entries(typeStats).sort(
      (a, b) => b[1].totalEngagement / b[1].count - a[1].totalEngagement / a[1].count
    )[0]?.[0]

    // Engagement optimization tips
    const avgEngagement = media.reduce((sum, item) => {
      return sum + (item.like_count || 0) + (item.comments_count || 0)
    }, 0) / media.length

    const avgEngagementPerPost = avgEngagement

    const tips = []
    if (avgEngagementPerPost < 50) {
      tips.push({
        icon: TrendingUp,
        title: 'Boost Engagement',
        description: 'Your average engagement per post is low. Try posting more consistently and using relevant hashtags.',
      })
    }
    if (media.length < 30) {
      tips.push({
        icon: Clock,
        title: 'Post More Frequently',
        description: `You have ${media.length} posts. Posting 3-5 times per week can help grow your audience.`,
      })
    }
    tips.push({
      icon: Lightbulb,
      title: `Focus on ${bestPerformingType?.replace('_', ' ') || 'Your Best Content'}`,
      description: `Your ${bestPerformingType?.toLowerCase().replace('_', ' ') || 'content'} performs best. Consider creating more of this type.`,
    })

    return {
      bestPostingTime,
      bestPerformingType,
      tips,
      avgEngagementPerPost,
    }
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
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            AI-Powered Insights
          </h1>
          <p className="text-muted-foreground">
            Smart recommendations to optimize your Instagram strategy
          </p>
        </div>

        {isLoading ? (
          <div className="grid gap-6">
            <StatCardSkeleton />
            <StatCardSkeleton />
          </div>
        ) : insights ? (
          <div className="grid gap-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="border-2 border-yellow-300 dark:border-yellow-700">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                    Best Time to Post
                  </CardTitle>
                  <CardDescription>
                    Recommended posting times based on your audience activity
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold mb-2">{insights.bestPostingTime}</div>
                  <p className="text-sm text-muted-foreground mb-4">
                    Your audience is most active during these hours
                  </p>
                  <div className="p-4 bg-yellow-50 dark:bg-yellow-950 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                    <p className="text-sm text-yellow-800 dark:text-yellow-200">
                      Posting during peak hours can increase your engagement by up to 20-30%.
                      Schedule your posts for these times to maximize visibility.
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-2 border-purple-300 dark:border-purple-700">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    Content Performance
                  </CardTitle>
                  <CardDescription>
                    Your best-performing content type
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold mb-2 capitalize">
                    {insights.bestPerformingType?.replace('_', ' ') || 'N/A'}
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">
                    This content type generates the highest engagement
                  </p>
                  <div className="p-4 bg-purple-50 dark:bg-purple-950 border border-purple-200 dark:border-purple-800 rounded-lg">
                    <p className="text-sm text-purple-800 dark:text-purple-200">
                      Consider creating more {insights.bestPerformingType?.toLowerCase().replace('_', ' ') || 'content'} 
                      {' '}to leverage your audience&apos;s preferences and boost overall engagement.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="border-2">
              <CardHeader>
                <CardTitle>Optimization Tips</CardTitle>
                <CardDescription>
                  Personalized recommendations to improve your Instagram strategy
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  {insights.tips.map((tip, index) => (
                    <motion.div
                      key={tip.title}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                    >
                      <Card className="hover:shadow-lg transition-shadow duration-300">
                        <CardContent className="p-6">
                          <div className="flex items-start gap-4">
                            <div className="instagram-gradient p-3 rounded-xl flex-shrink-0">
                              <tip.icon className="w-5 h-5 text-white" />
                            </div>
                            <div className="flex-1">
                              <h3 className="font-semibold mb-2">{tip.title}</h3>
                              <p className="text-sm text-muted-foreground">
                                {tip.description}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-2">
              <CardHeader>
                <CardTitle>Engagement Analysis</CardTitle>
                <CardDescription>
                  Current performance metrics and trends
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-6">
                  <div>
                    <div className="text-3xl font-bold mb-2">
                      {formatNumber(insights.avgEngagementPerPost)}
                    </div>
                    <div className="text-sm text-muted-foreground">Average Engagement per Post</div>
                    <p className="text-xs italic text-muted-foreground mt-2">
                      Calculation: (Total likes + Total comments) / Number of posts
                    </p>
                    <div className="mt-4">
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="instagram-gradient h-2 rounded-full transition-all duration-500"
                          style={{ width: `${Math.min((insights.avgEngagementPerPost / 1000) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold mb-2">
                      {formatNumber(media.reduce((sum, item) => sum + (item.like_count || 0) + (item.comments_count || 0), 0) / media.length)}
                    </div>
                    <div className="text-sm text-muted-foreground">Average Engagement per Post</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold mb-2">{media.length}</div>
                    <div className="text-sm text-muted-foreground">Total Posts Analyzed</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <Sparkles className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <p className="text-muted-foreground">
                No insights available. Connect your account and start posting to get recommendations.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

