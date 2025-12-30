import { NextRequest, NextResponse } from 'next/server'
import { fetchInstagramProfile } from '@/lib/instagram'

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
    const profile = await fetchInstagramProfile(accessToken, userId)
    return NextResponse.json(profile)
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to fetch profile' },
      { status: 500 }
    )
  }
}

