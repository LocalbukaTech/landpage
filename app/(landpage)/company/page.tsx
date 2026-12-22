import type { Metadata } from 'next'
import { LandingPageClient } from '@/components/layout/landing-page-client'

export const metadata: Metadata = {
  title: 'Find Local Food Without the Guesswork',
  description:
    'LocalBuka helps you decide what and where to eat. Discover bukas and restaurants near you, see what other diners share and connect with food lovers.',
}

const page = () => {
  return (
    <LandingPageClient/>
  )
}

export default page