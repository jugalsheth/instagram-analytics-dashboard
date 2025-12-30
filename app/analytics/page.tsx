'use client'

import { useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useAppStore } from '@/lib/store'
import { PostPerformanceChart } from '@/components/analytics/PostPerformanceChart'
import { ContentTypeChart } from '@/components/analytics/ContentTypeChart'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { StatCardSkeleton } from '@/components/analytics/LoadingSkeleton'
import { formatDate } from '@/lib/utils'
import { BarChart3, TrendingUp } from 'lucide-react'

export default function AnalyticsPage() {
  const router = useRouter()
  const { credentials, media, profile, isLoading } = useAppStore()

  useEffect(() => {
    if (!credentials.accessToken && !credentials.userId && media.length === 0) {
      router.push('/setup')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [credentials, router])

  const chartData = useMemo(() => {
    if (!media || media.length === 0) return []
    
    return media.slice(0, 20)
      .map(item => {
        // Validate timestamp
        const date = new Date(item.timestamp)
        const isValidDate = !isNaN(date.getTime())
        
        return {
          date: isValidDate ? item.timestamp : new Date().toISOString(),
          likes: item.like_count || 0,
          comments: item.comments_count || 0,
          engagement: (item.like_count || 0) + (item.comments_count || 0),
        }
      })
      .filter(item => {
        // Filter out invalid dates
        const date = new Date(item.date)
        return !isNaN(date.getTime())
      })
      .reverse()
  }, [media])

  const engagementByType = useMemo(() => {
    if (!media || !profile) return []
    
    const typeStats = media.reduce((acc, item) => {
      const type = item.media_type.replace('_', ' ')
      if (!acc[type]) {
        acc[type] = { count: 0, totalLikes: 0, totalComments: 0 }
      }
      acc[type].count++
      acc[type].totalLikes += item.like_count || 0
      acc[type].totalComments += item.comments_count || 0
      return acc
    }, {} as Record<string, { count: number; totalLikes: number; totalComments: number }>)

    return Object.entries(typeStats).map(([type, stats]) => {
      const avgLikes = stats.totalLikes / stats.count
      const avgComments = stats.totalComments / stats.count
      const avgEngagement = avgLikes + avgComments
      
      return {
        type,
        count: stats.count,
        avgEngagement: avgEngagement,
        avgLikes,
        avgComments,
      }
    })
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
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            Content Analytics
          </h1>
          <p className="text-muted-foreground">
            Deep dive into your content performance metrics
          </p>
        </div>

        {isLoading ? (
          <div className="grid gap-6">
            <StatCardSkeleton />
            <StatCardSkeleton />
          </div>
        ) : (
          <>
            {chartData.length > 0 && (
              <div className="mb-8">
                <PostPerformanceChart data={chartData} />
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-6 mb-8">
              {media.length > 0 && (
                <ContentTypeChart media={media} />
              )}

              <Card className="border-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Average Engagement by Type
                  </CardTitle>
                  <CardDescription>
                    Average engagement (likes + comments) for different content types
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {engagementByType.length > 0 ? (
                    <div className="space-y-4">
                      {engagementByType.map((stat) => {
                        const maxEngagement = Math.max(...engagementByType.map(s => s.avgEngagement))
                        const percentage = maxEngagement > 0 ? (stat.avgEngagement / maxEngagement) * 100 : 0
                        return (
                          <div key={stat.type} className="space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="font-medium">{stat.type}</span>
                              <span className="text-sm font-bold">
                                {Math.round(stat.avgEngagement)} total
                              </span>
                            </div>
                            <div className="w-full bg-muted rounded-full h-2">
                              <div
                                className="instagram-gradient h-2 rounded-full transition-all duration-500"
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                            <div className="text-xs text-muted-foreground flex justify-between">
                              <span>{stat.count} posts</span>
                              <span>
                                Avg: {Math.round(stat.avgLikes)} likes, {Math.round(stat.avgComments)} comments
                              </span>
                            </div>
                            <p className="text-xs italic text-muted-foreground">
                              Calculation: (Total likes + Total comments) / Number of posts
                            </p>
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <p className="text-muted-foreground text-center py-8">
                      No data available
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

