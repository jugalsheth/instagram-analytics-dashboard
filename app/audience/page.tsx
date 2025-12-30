'use client'

import { useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useAppStore } from '@/lib/store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { StatCardSkeleton } from '@/components/analytics/LoadingSkeleton'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Users, TrendingUp } from 'lucide-react'

export default function AudiencePage() {
  const router = useRouter()
  const { credentials, profile, media, isLoading } = useAppStore()

  useEffect(() => {
    if (!credentials.accessToken && !credentials.userId && media.length === 0) {
      router.push('/setup')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [credentials, router])

  // Engagement trend over time
  const engagementTrendData = useMemo(() => {
    if (media.length === 0) return []
    
    return media.slice(0, 30).map(item => {
      const date = new Date(item.timestamp)
      return {
        date: date.toISOString().split('T')[0],
        engagement: (item.like_count || 0) + (item.comments_count || 0),
        views: item.insights?.impressions || 0,
        reach: item.insights?.reach || 0,
      }
    }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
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
              <Users className="w-6 h-6 text-white" />
            </div>
            Audience Insights
          </h1>
          <p className="text-muted-foreground">
            Understand your audience and growth metrics
          </p>
        </div>

        {isLoading ? (
          <div className="grid gap-6">
            <StatCardSkeleton />
          </div>
        ) : (
          <div className="grid gap-6">
            <Card className="border-2">
              <CardHeader>
                <CardTitle>Engagement Trend (Last 30 Posts)</CardTitle>
                <CardDescription>
                  Track engagement (likes + comments) over time
                </CardDescription>
              </CardHeader>
              <CardContent>
                {engagementTrendData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={engagementTrendData}>
                      <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                      <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--background))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px'
                        }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="engagement" 
                        stroke="#DD2A7B" 
                        strokeWidth={2}
                        dot={{ r: 3 }}
                        name="Engagement"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-muted-foreground text-center py-8">No data available</p>
                )}
                <p className="text-xs text-muted-foreground mt-4 italic">
                  Calculation: Sum of likes and comments for each post over time
                </p>
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-2 gap-6">
              <Card className="border-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Average Engagement
                  </CardTitle>
                  <CardDescription>
                    Your average engagement per post
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-4xl font-bold mb-2">
                    {media.length > 0 
                      ? Math.round(media.reduce((sum, item) => sum + (item.like_count || 0) + (item.comments_count || 0), 0) / media.length)
                      : 0}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {media.length > 0 && (
                      <>
                        {Math.round(media.reduce((sum, item) => sum + (item.like_count || 0), 0) / media.length)} avg likes, {' '}
                        {Math.round(media.reduce((sum, item) => sum + (item.comments_count || 0), 0) / media.length)} avg comments
                      </>
                    )}
                  </p>
                  <div className="mt-4 p-4 bg-muted rounded-lg">
                    <p className="text-sm">
                      Average engagement shows how well your content resonates with your audience.
                      Higher engagement indicates more compelling content.
                    </p>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2 italic">
                    Calculation: (Total likes + Total comments) / Number of posts
                  </p>
                </CardContent>
              </Card>

              <Card className="border-2">
                <CardHeader>
                  <CardTitle>Active Hours</CardTitle>
                  <CardDescription>
                    When your audience is most active (estimated)
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <p className="text-muted-foreground mb-4">
                      Active hours data requires Instagram Insights API access
                    </p>
                    <p className="text-sm text-muted-foreground">
                      This feature will show the best times to post based on when your audience is most active.
                      Connect your account with full permissions to enable this feature.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="border-2">
              <CardHeader>
                <CardTitle>Demographics</CardTitle>
                <CardDescription>
                  Audience breakdown by age, gender, and location
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-4">
                    Demographics data requires Instagram Insights API with extended permissions
                  </p>
                  <p className="text-sm text-muted-foreground">
                    This feature provides detailed audience insights including age groups, 
                    gender distribution, and top locations. Additional API permissions are required.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}

