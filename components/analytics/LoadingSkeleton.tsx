'use client'

import { Card, CardContent, CardHeader } from '@/components/ui/card'

export function LoadingSkeleton() {
  return (
    <Card>
      <CardHeader>
        <div className="h-6 bg-muted rounded w-1/3 shimmer" />
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="h-8 bg-muted rounded w-1/2 shimmer" />
          <div className="h-4 bg-muted rounded w-3/4 shimmer" />
        </div>
      </CardContent>
    </Card>
  )
}

export function StatCardSkeleton() {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div className="h-4 bg-muted rounded w-24 shimmer" />
        <div className="h-8 w-8 bg-muted rounded-lg shimmer" />
      </CardHeader>
      <CardContent>
        <div className="h-8 bg-muted rounded w-32 mb-2 shimmer" />
        <div className="h-3 bg-muted rounded w-20 shimmer" />
      </CardContent>
    </Card>
  )
}

