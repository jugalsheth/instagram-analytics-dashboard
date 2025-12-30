'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { LayoutDashboard, BarChart3, Users, Hash, Sparkles, Instagram, Brain } from 'lucide-react'
import { Button } from '@/components/ui/button'

const navItems = [
  {
    title: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    title: 'Content Analytics',
    href: '/analytics',
    icon: BarChart3,
  },
  {
    title: 'Audience',
    href: '/audience',
    icon: Users,
  },
  {
    title: 'Hashtags',
    href: '/hashtags',
    icon: Hash,
  },
  {
    title: 'NLP Insights',
    href: '/nlp-insights',
    icon: Brain,
  },
  {
    title: 'Insights',
    href: '/insights',
    icon: Sparkles,
  },
]

export function Navigation() {
  const pathname = usePathname()

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="instagram-gradient p-2 rounded-lg">
              <Instagram className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg">Instagram Analytics</span>
          </Link>
          
          <div className="flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              return (
                <Link key={item.href} href={item.href}>
                  <Button
                    variant={isActive ? 'secondary' : 'ghost'}
                    className={cn(
                      'gap-2',
                      isActive && 'bg-secondary'
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="hidden md:inline">{item.title}</span>
                  </Button>
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </nav>
  )
}

