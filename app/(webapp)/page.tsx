import type {Metadata} from 'next';
import {HomeFeed} from './_components/HomeFeed';

export const metadata: Metadata = {
  title: {absolute: 'LocalBuka - Find Bukas, Restaurants and Food Videos'},
  description:
    'Watch food videos from Nigerian cooks and diners, find bukas and restaurants near you, and read guides to local dishes on LocalBuka.',
};

export default function HomePage() {
  return (
    <>
      <h1 className='sr-only'>LocalBuka food videos</h1>
      <HomeFeed />
    </>
  );
}
