import { NextRequest, NextResponse } from 'next/server'
import { fetchUserInsights } from '@/lib/instagram'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const accessToken = searchParams.get('accessToken')
  const userId = searchParams.get('userId')

  if (!accessToken || !userId) {
    return NextResponse.json(
      { error: 'Missing accessToken or userId' },
      { status: 400 }
    )
  }

  try {
    const insights = await fetchUserInsights(accessToken, userId)
    return NextResponse.json(insights)
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to fetch insights' },
      { status: 500 }
    )
  }
}

