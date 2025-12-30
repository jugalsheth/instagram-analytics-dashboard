'use client'

import { useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useAppStore } from '@/lib/store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { StatCardSkeleton } from '@/components/analytics/LoadingSkeleton'
import { extractHashtags, formatNumber } from '@/lib/utils'
import { Hash, TrendingUp } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function HashtagsPage() {
  const router = useRouter()
  const { credentials, media, isLoading } = useAppStore()

  useEffect(() => {
    if (!credentials.accessToken && !credentials.userId && media.length === 0) {
      router.push('/setup')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [credentials, router])

  const hashtagStats = useMemo(() => {
    if (!media || media.length === 0) return []

    const hashtagMap = new Map<string, { count: number; totalEngagement: number; posts: number }>()

    media.forEach((item) => {
      if (item.caption) {
        const hashtags = extractHashtags(item.caption)
        const engagement = (item.like_count || 0) + (item.comments_count || 0)
        
        hashtags.forEach((tag) => {
          const normalizedTag = tag.toLowerCase()
          const existing = hashtagMap.get(normalizedTag) || { count: 0, totalEngagement: 0, posts: 0 }
          hashtagMap.set(normalizedTag, {
            count: existing.count + 1,
            totalEngagement: existing.totalEngagement + engagement,
            posts: existing.posts + 1,
          })
        })
      }
    })

    return Array.from(hashtagMap.entries())
      .map(([tag, stats]) => ({
        tag: tag.substring(1), // Remove # symbol
        count: stats.count,
        avgEngagement: Math.round(stats.totalEngagement / stats.posts),
        totalEngagement: stats.totalEngagement,
        posts: stats.posts,
      }))
      .sort((a, b) => b.totalEngagement - a.totalEngagement)
      .slice(0, 20)
  }, [media])

  const topHashtags = hashtagStats.slice(0, 10)

  if (!credentials.accessToken && !credentials.userId && media.length === 0) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-pink-50 dark:from-slate-950 dark:via-purple-950 dark:to-pink-950">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
            <div className="instagram-gradient p-2 rounded-xl">
              <Hash className="w-6 h-6 text-white" />
            </div>
            Hashtag Analysis
          </h1>
          <p className="text-muted-foreground">
            Analyze hashtag performance and discover top-performing tags
          </p>
        </div>

        {isLoading ? (
          <div className="grid gap-6">
            <StatCardSkeleton />
          </div>
        ) : hashtagStats.length > 0 ? (
          <>
            <Card className="mb-8 border-2">
              <CardHeader>
                <CardTitle>Top Hashtags by Engagement</CardTitle>
                <CardDescription>
                  Your most engaging hashtags based on total engagement
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={topHashtags} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis type="number" tick={{ fontSize: 12 }} />
                    <YAxis 
                      dataKey="tag" 
                      type="category" 
                      tick={{ fontSize: 12 }}
                      width={120}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--background))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                      formatter={(value: any) => formatNumber(value)}
                    />
                    <Bar dataKey="totalEngagement" fill="#DD2A7B" radius={[0, 8, 8, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-2 gap-6">
              <Card className="border-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Top Performing Hashtags
                  </CardTitle>
                  <CardDescription>
                    Hashtags with highest average engagement
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {hashtagStats
                      .sort((a, b) => b.avgEngagement - a.avgEngagement)
                      .slice(0, 10)
                      .map((stat, index) => (
                        <div key={stat.tag} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-mono text-muted-foreground">#{index + 1}</span>
                            <span className="font-medium">#{stat.tag}</span>
                          </div>
                          <div className="text-right">
                            <div className="font-semibold">{formatNumber(stat.avgEngagement)}</div>
                            <div className="text-xs text-muted-foreground">{stat.posts} posts</div>
                          </div>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="border-2">
                <CardHeader>
                  <CardTitle>Hashtag Recommendations</CardTitle>
                  <CardDescription>
                    Suggested hashtags based on your niche
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                      Based on your top-performing hashtags, here are some recommendations:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {hashtagStats.slice(0, 5).map((stat) => (
                        <div
                          key={stat.tag}
                          className="px-3 py-1 bg-gradient-to-r from-[#F58529] to-[#DD2A7B] text-white rounded-full text-sm font-medium"
                        >
                          #{stat.tag}
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg">
                      <p className="text-sm text-blue-800 dark:text-blue-200">
                        <strong>Tip:</strong> Use a mix of popular and niche hashtags. 
                        Popular tags increase reach, while niche tags improve engagement quality.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <Hash className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <p className="text-muted-foreground mb-2">No hashtags found</p>
              <p className="text-sm text-muted-foreground">
                Add hashtags to your Instagram posts to see analytics here
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

