import { Navigation } from '@/components/Navigation'

export default function HashtagsLayout({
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

