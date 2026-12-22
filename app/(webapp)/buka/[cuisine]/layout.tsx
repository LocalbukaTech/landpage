import type {Metadata} from 'next';
import {notFound} from 'next/navigation';

const CUISINE_NAMES: Record<string, string> = {
  'nigeria-cuisine': 'Nigerian',
  'yoruba-cuisine': 'Yoruba',
  'igbo-cuisine': 'Igbo',
  'hausa-cuisine': 'Hausa',
  'calabar-cuisine': 'Calabar',
  'edo-cuisine': 'Edo',
};

interface Props {
  children: React.ReactNode;
  params: Promise<{cuisine: string}>;
}

export async function generateMetadata({
  params,
}: Pick<Props, 'params'>): Promise<Metadata> {
  const name = CUISINE_NAMES[(await params).cuisine];
  if (!name) return {title: 'Page not found'};
  return {
    title: `${name} Restaurants and Bukas`,
    description: `Find restaurants and bukas that serve ${name} food near you, with addresses, ratings and reviews on LocalBuka.`,
  };
}

export default async function CuisineLayout({children, params}: Props) {
  if (!CUISINE_NAMES[(await params).cuisine]) notFound();
  return <>{children}</>;
}
