import { Navigation } from '@/components/Navigation'

export default function NLPInsightsLayout({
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

