import type {Metadata} from 'next';

export const metadata: Metadata = {
  title: 'Food Communities',
  description:
    'Join food communities on LocalBuka to share recipes, swap restaurant tips and talk with other food lovers.',
};

export default function CommunityLayout({children}: {children: React.ReactNode}) {
  return <>{children}</>;
}
