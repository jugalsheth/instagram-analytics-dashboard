import { Navigation } from '@/components/Navigation'

export default function InsightsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <Navigation />
      {children}
    </>
  )
}

