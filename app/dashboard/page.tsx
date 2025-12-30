'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAppStore } from '@/lib/store'
import { StatCard } from '@/components/analytics/StatCard'
import { StatCardSkeleton } from '@/components/analytics/LoadingSkeleton'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { fetchInstagramProfile, fetchInstagramMedia } from '@/lib/instagram'
import { formatNumber } from '@/lib/utils'
import { 
  Users, 
  UserPlus, 
  Image as ImageIcon, 
  TrendingUp, 
  Instagram,
  Settings,
  ExternalLink
} from 'lucide-react'
import { motion } from 'framer-motion'
import Image from 'next/image'
import Link from 'next/link'

export default function DashboardPage() {
  const router = useRouter()
  const { toast } = useToast()
  const { credentials, profile, media, dataSource, setProfile, setMedia, setLoading, isLoading } = useAppStore()
  const [engagementRate, setEngagementRate] = useState<number>(0)

  useEffect(() => {
    // Allow access if CSV data is loaded or API credentials exist
    if (!credentials.accessToken && !credentials.userId && dataSource !== 'csv' && media.length === 0) {
      router.push('/setup')
      return
    }

    // Only load data if API credentials exist and no media data exists
    if (credentials.accessToken && credentials.userId && dataSource !== 'csv' && media.length === 0) {
      loadData()
    }

    // Calculate engagement rate from media data (works for both API and CSV)
    if (media.length > 0) {
      const totalEngagement = media.reduce((sum, item) => {
        const likes = item.like_count || 0
        const comments = item.comments_count || 0
        return sum + likes + comments
      }, 0)
      const avgEngagement = totalEngagement / media.length
      // Calculate average engagement per post (no follower dependency)
      const avgEngagementPerPost = avgEngagement
      setEngagementRate(avgEngagementPerPost)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [credentials.accessToken, credentials.userId, dataSource, media.length, profile])

  const loadData = async () => {
    if (!credentials.accessToken || !credentials.userId) return

    setLoading(true)
    try {
      const [profileData, mediaData] = await Promise.all([
        fetchInstagramProfile(credentials.accessToken!, credentials.userId!),
        fetchInstagramMedia(credentials.accessToken!, credentials.userId!, 12),
      ])

      setProfile(profileData)
      setMedia(mediaData)

      // Calculate average engagement per post
      if (mediaData.length > 0) {
        const totalEngagement = mediaData.reduce((sum, item) => {
          const likes = item.like_count || 0
          const comments = item.comments_count || 0
          return sum + likes + comments
        }, 0)
        const avgEngagement = totalEngagement / mediaData.length
        setEngagementRate(avgEngagement)
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to load dashboard data',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  // Allow access if CSV data exists or API credentials exist
  if (!credentials.accessToken && !credentials.userId && dataSource !== 'csv' && media.length === 0) {
    return null
  }

  const bestPost = media.length > 0 
    ? media.reduce((best, current) => {
        const currentEngagement = (current.like_count || 0) + (current.comments_count || 0)
        const bestEngagement = (best.like_count || 0) + (best.comments_count || 0)
        return currentEngagement > bestEngagement ? current : best
      }, media[0])
    : null

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-pink-50 dark:from-slate-950 dark:via-purple-950 dark:to-pink-950">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
              <div className="instagram-gradient p-2 rounded-xl">
                <Instagram className="w-6 h-6 text-white" />
              </div>
              Dashboard
            </h1>
            {profile && (
              <p className="text-muted-foreground">
                Welcome back, @{profile.username}
              </p>
            )}
          </div>
          <div className="flex gap-2">
            <Link href="/setup">
              <Button variant="outline">
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </Button>
            </Link>
            <Button variant="instagram" onClick={loadData} disabled={isLoading}>
              Refresh
            </Button>
          </div>
        </div>

        {/* Profile Stats */}
        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
            {[...Array(4)].map((_, i) => (
              <StatCardSkeleton key={i} />
            ))}
          </div>
        ) : profile ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-8">
            <StatCard
              title="Total Posts"
              value={profile.media_count}
              icon={ImageIcon}
              calculationMethod="Total number of posts in your account"
            />
            <StatCard
              title="Avg Engagement"
              value={Math.round(media.reduce((sum, item) => sum + (item.like_count || 0) + (item.comments_count || 0), 0) / media.length)}
              icon={TrendingUp}
              calculationMethod="Average likes + comments per post"
            />
            <StatCard
              title="Total Engagement"
              value={media.reduce((sum, item) => sum + (item.like_count || 0) + (item.comments_count || 0), 0)}
              icon={TrendingUp}
              calculationMethod="Sum of all likes and comments across all posts"
            />
          </div>
        ) : null}

        {/* Recent Posts Grid */}
        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="aspect-square bg-muted rounded-2xl shimmer" />
            ))}
          </div>
        ) : media.length > 0 ? (
          <>
            <Card className="mb-8 border-2">
              <CardHeader>
                <CardTitle>Recent Posts</CardTitle>
                <CardDescription>Your latest Instagram content</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {media.slice(0, 9).map((item, index) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                    >
                      <Card className="overflow-hidden group cursor-pointer hover:shadow-xl transition-all duration-300 border-2">
                        <div className="relative aspect-square">
                          <Image
                            src={item.media_url}
                            alt={item.caption || 'Instagram post'}
                            fill
                            className="object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-colors duration-300 flex items-center justify-center">
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-white text-center">
                              <div className="text-2xl font-bold">{formatNumber(item.like_count || 0)}</div>
                              <div className="text-sm">likes</div>
                              <div className="text-2xl font-bold mt-2">{formatNumber(item.comments_count || 0)}</div>
                              <div className="text-sm">comments</div>
                            </div>
                          </div>
                        </div>
                        <CardContent className="p-4">
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {item.caption || 'No caption'}
                          </p>
                          <a
                            href={item.permalink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-primary mt-2 inline-flex items-center gap-1 hover:underline"
                            onClick={(e) => e.stopPropagation()}
                          >
                            View on Instagram <ExternalLink className="w-3 h-3" />
                          </a>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Best Performing Post */}
            {bestPost && (
              <Card className="border-2 border-yellow-300 dark:border-yellow-700">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                    Best Performing Post
                  </CardTitle>
                  <CardDescription>
                    Your most engaging content from recent posts
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col md:flex-row gap-6">
                    <div className="relative w-full md:w-64 h-64 rounded-2xl overflow-hidden">
                      <Image
                        src={bestPost.media_url}
                        alt={bestPost.caption || 'Best post'}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 space-y-4">
                      <div>
                        <p className="text-sm text-muted-foreground mb-2">Caption</p>
                        <p className="line-clamp-3">{bestPost.caption || 'No caption'}</p>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-2xl font-bold">{formatNumber(bestPost.like_count || 0)}</p>
                          <p className="text-sm text-muted-foreground">Likes</p>
                        </div>
                        <div>
                          <p className="text-2xl font-bold">{formatNumber(bestPost.comments_count || 0)}</p>
                          <p className="text-sm text-muted-foreground">Comments</p>
                        </div>
                        <div>
                          <p className="text-2xl font-bold">
                            {formatNumber((bestPost.like_count || 0) + (bestPost.comments_count || 0))}
                          </p>
                          <p className="text-sm text-muted-foreground">Total Engagement</p>
                        </div>
                        <div>
                          <p className="text-2xl font-bold">{bestPost.media_type}</p>
                          <p className="text-sm text-muted-foreground">Type</p>
                        </div>
                      </div>
                      <a
                        href={bestPost.permalink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block"
                      >
                        <Button variant="instagram">
                          View Post <ExternalLink className="w-4 h-4 ml-2" />
                        </Button>
                      </a>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">No posts found</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

