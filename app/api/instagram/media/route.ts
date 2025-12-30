import { NextRequest, NextResponse } from 'next/server'
import { fetchInstagramMedia, fetchMediaInsights } from '@/lib/instagram'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const accessToken = searchParams.get('accessToken')
  const userId = searchParams.get('userId')
  const limit = parseInt(searchParams.get('limit') || '25')

  if (!accessToken || !userId) {
    return NextResponse.json(
      { error: 'Missing accessToken or userId' },
      { status: 400 }
    )
  }

  try {
    const media = await fetchInstagramMedia(accessToken, userId, limit)
    
    // Optionally fetch insights for each media item
    // Note: This can be slow for many items, so we'll do it selectively
    const mediaWithInsights = await Promise.all(
      media.slice(0, 10).map(async (item) => {
        try {
          const insights = await fetchMediaInsights(accessToken, item.id)
          return { ...item, insights }
        } catch {
          return item
        }
      })
    )

    return NextResponse.json({
      data: [...mediaWithInsights, ...media.slice(10)],
    })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to fetch media' },
      { status: 500 }
    )
  }
}

