'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAppStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Instagram, BarChart3, TrendingUp, Zap, Shield, Smartphone } from 'lucide-react'
import { motion } from 'framer-motion'

export default function LandingPage() {
  const router = useRouter()
  const { credentials } = useAppStore()

  useEffect(() => {
    // If already authenticated, redirect to dashboard
    if (credentials.accessToken && credentials.userId) {
      router.push('/dashboard')
    }
  }, [credentials, router])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-pink-50 dark:from-slate-950 dark:via-purple-950 dark:to-pink-950">
      <div className="container mx-auto px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="instagram-gradient p-3 rounded-2xl">
              <Instagram className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-5xl font-bold text-gradient">Instagram Analytics</h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Unlock powerful insights into your Instagram performance with beautiful analytics and AI-powered recommendations
          </p>
          <div className="flex gap-4 justify-center">
            <Button
              size="lg"
              variant="instagram"
              className="text-lg px-8 py-6"
              onClick={() => router.push('/setup')}
            >
              Connect API
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="text-lg px-8 py-6 border-2"
              onClick={() => router.push('/upload')}
            >
              Upload CSV
            </Button>
          </div>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto mb-16">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card className="h-full hover:shadow-xl transition-all duration-300 border-2 hover:border-purple-300">
                <CardHeader>
                  <div className="instagram-gradient w-12 h-12 rounded-xl flex items-center justify-center mb-4">
                    {feature.icon}
                  </div>
                  <CardTitle>{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
              </Card>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="max-w-4xl mx-auto"
        >
          <Card className="glassmorphism border-2 border-purple-200 dark:border-purple-800">
            <CardHeader>
              <CardTitle className="text-2xl">Why Choose Our Dashboard?</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <div className="instagram-gradient w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Zap className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <strong>Real-time Analytics</strong>
                    <p className="text-sm text-muted-foreground">Track your performance metrics in real-time</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="instagram-gradient w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <TrendingUp className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <strong>AI-Powered Insights</strong>
                    <p className="text-sm text-muted-foreground">Get personalized recommendations to grow your account</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="instagram-gradient w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Shield className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <strong>Secure & Private</strong>
                    <p className="text-sm text-muted-foreground">Your data stays secure with encrypted storage</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="instagram-gradient w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Smartphone className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <strong>Mobile-First Design</strong>
                    <p className="text-sm text-muted-foreground">Beautiful experience on all devices</p>
                  </div>
                </li>
              </ul>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}

const features = [
  {
    icon: <BarChart3 className="w-6 h-6 text-white" />,
    title: 'Comprehensive Analytics',
    description: 'Track engagement, reach, impressions, and more with beautiful visualizations',
  },
  {
    icon: <TrendingUp className="w-6 h-6 text-white" />,
    title: 'Growth Tracking',
    description: 'Monitor follower growth, engagement trends, and content performance over time',
  },
  {
    icon: <Zap className="w-6 h-6 text-white" />,
    title: 'Smart Recommendations',
    description: 'AI-powered insights to optimize your posting strategy and maximize engagement',
  },
]

