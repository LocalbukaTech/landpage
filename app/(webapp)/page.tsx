import type {Metadata} from 'next';
import {HomeFeed} from './_components/HomeFeed';
import {HomeGuide} from './_components/HomeGuide';
import {fetchBlogs} from '@/lib/blog-server';

export const metadata: Metadata = {
  title: {absolute: 'LocalBuka - Find Bukas, Restaurants and Food Videos'},
  description:
    'Watch food videos from Nigerian cooks and diners, find bukas and restaurants near you, and read guides to local dishes on LocalBuka.',
};

export default async function HomePage() {
  const posts = (await fetchBlogs(1, 4))?.docs ?? [];

  return (
    <HomeGuide posts={posts.map(({slug, title}) => ({slug, title}))}>
      <HomeFeed />
    </HomeGuide>
  );
}
