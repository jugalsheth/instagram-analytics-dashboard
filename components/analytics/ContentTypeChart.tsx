'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'
import { InstagramMedia } from '@/lib/store'
import { formatNumber } from '@/lib/utils'

interface ContentTypeChartProps {
  media: InstagramMedia[]
}

const COLORS = ['#F58529', '#DD2A7B', '#8134AF', '#515BD4']

export function ContentTypeChart({ media }: ContentTypeChartProps) {
  const typeStats = media.reduce((acc, item) => {
    const type = item.media_type.replace('_', ' ')
    if (!acc[type]) {
      acc[type] = { count: 0, totalEngagement: 0 }
    }
    acc[type].count++
    acc[type].totalEngagement += (item.like_count || 0) + (item.comments_count || 0)
    return acc
  }, {} as Record<string, { count: number; totalEngagement: number }>)

  const chartData = Object.entries(typeStats).map(([name, stats]) => ({
    name,
    value: stats.count,
    engagement: stats.totalEngagement,
    avgEngagement: Math.round(stats.totalEngagement / stats.count),
  }))

  return (
    <Card className="border-2">
      <CardHeader>
        <CardTitle>Content Type Breakdown</CardTitle>
        <CardDescription>Distribution of your content by type</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              outerRadius={100}
              fill="#8884d8"
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip 
              content={({ active, payload }) => {
                if (active && payload && payload[0]) {
                  const data = payload[0].payload
                  return (
                    <div className="bg-background border border-border rounded-lg p-3 shadow-lg">
                      <p className="font-semibold">{data.name}</p>
                      <p className="text-sm text-muted-foreground">
                        Posts: {data.value}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Avg Engagement: {formatNumber(data.avgEngagement)}
                      </p>
                    </div>
                  )
                }
                return null
              }}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

