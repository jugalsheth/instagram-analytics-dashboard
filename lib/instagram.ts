import { InstagramProfile, InstagramMedia } from './store'

const BASE_URL = 'https://graph.instagram.com'

export interface InstagramApiError {
  error: {
    message: string
    type: string
    code: number
    error_subcode?: number
  }
}

export async function fetchInstagramProfile(
  accessToken: string,
  userId: string
): Promise<InstagramProfile> {
  const fields = 'id,username,followers_count,follows_count,media_count,profile_picture_url'
  const url = `${BASE_URL}/${userId}?fields=${fields}&access_token=${accessToken}`

  const response = await fetch(url)

  if (!response.ok) {
    const error: InstagramApiError = await response.json()
    throw new Error(error.error?.message || 'Failed to fetch profile')
  }

  return response.json()
}

export async function fetchInstagramMedia(
  accessToken: string,
  userId: string,
  limit: number = 25
): Promise<InstagramMedia[]> {
  const fields = 'id,caption,media_type,media_url,permalink,timestamp,like_count,comments_count'
  const url = `${BASE_URL}/${userId}/media?fields=${fields}&limit=${limit}&access_token=${accessToken}`

  const response = await fetch(url)

  if (!response.ok) {
    const error: InstagramApiError = await response.json()
    throw new Error(error.error?.message || 'Failed to fetch media')
  }

  const data = await response.json()
  return data.data || []
}

export async function fetchMediaInsights(
  accessToken: string,
  mediaId: string
): Promise<{
  engagement?: number
  impressions?: number
  reach?: number
  saved?: number
}> {
  const metrics = 'engagement,impressions,reach,saved'
  const url = `${BASE_URL}/${mediaId}/insights?metric=${metrics}&access_token=${accessToken}`

  const response = await fetch(url)

  if (!response.ok) {
    // Insights might not be available for all media
    return {}
  }

  const data = await response.json()
  const insights: any = {}

  if (data.data) {
    data.data.forEach((item: any) => {
      insights[item.name] = item.values?.[0]?.value || 0
    })
  }

  return insights
}

export async function fetchUserInsights(
  accessToken: string,
  userId: string
): Promise<{
  follower_count?: number[]
  impressions?: number[]
  reach?: number[]
  profile_views?: number[]
}> {
  const metrics = 'follower_count,impressions,reach,profile_views'
  const url = `${BASE_URL}/${userId}/insights?metric=${metrics}&period=day&access_token=${accessToken}`

  const response = await fetch(url)

  if (!response.ok) {
    return {}
  }

  const data = await response.json()
  const insights: any = {}

  if (data.data) {
    data.data.forEach((item: any) => {
      insights[item.name] = item.values?.map((v: any) => v.value) || []
    })
  }

  return insights
}

export async function testConnection(accessToken: string, userId: string): Promise<boolean> {
  try {
    await fetchInstagramProfile(accessToken, userId)
    return true
  } catch (error) {
    console.error('Connection test failed:', error)
    return false
  }
}

