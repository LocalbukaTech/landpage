import type {Metadata} from 'next';

export const metadata: Metadata = {
  title: 'Contact Us',
  description:
    'Contact the LocalBuka team about finding restaurants, listing your buka, partnerships, your account or creator communities.',
};

export default function ContactLayout({children}: {children: React.ReactNode}) {
  return <>{children}</>;
}
