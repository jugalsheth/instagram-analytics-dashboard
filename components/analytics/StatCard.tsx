'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatNumber } from '@/lib/utils'
import { motion } from 'framer-motion'
import { LucideIcon } from 'lucide-react'

interface StatCardProps {
  title: string
  value: number | string
  change?: number
  icon: LucideIcon
  formatValue?: (value: number) => string
  calculationMethod?: string
}

export function StatCard({ title, value, icon: Icon, change, formatValue = formatNumber, calculationMethod }: StatCardProps) {
  const displayValue = typeof value === 'number' ? formatValue(value) : value
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="relative overflow-hidden border-2 hover:shadow-xl transition-all duration-300 group">
        <div className="absolute inset-0 instagram-gradient opacity-0 group-hover:opacity-5 transition-opacity duration-300" />
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {title}
          </CardTitle>
          <div className="instagram-gradient p-2 rounded-lg">
            <Icon className="h-4 w-4 text-white" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold mb-1">{displayValue}</div>
          {change !== undefined && (
            <p className={`text-xs ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {change >= 0 ? '+' : ''}{change.toFixed(1)}% from last period
            </p>
          )}
          {calculationMethod && (
            <p className="text-xs text-muted-foreground mt-2 italic">
              {calculationMethod}
            </p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}

