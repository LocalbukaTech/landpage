import 'server-only';
import {API_BASE_URL} from '@/lib/api/client';
import type {TeamsListResponse} from '@/lib/api/services/teams.hooks';

/** Approved team members, or undefined so the page loads them in the browser. */
export async function fetchTeam(): Promise<TeamsListResponse | undefined> {
  try {
    const res = await fetch(
      `${API_BASE_URL}/teams?all=false&approved=true&size=50`,
      {next: {revalidate: 300}, signal: AbortSignal.timeout(10_000)},
    );
    if (!res.ok) return undefined;
    const body: TeamsListResponse = await res.json();
    // Private contact details must not end up in the page HTML
    return {
      ...body,
      data: {
        ...body.data,
        docs: body.data.docs.map((member) => ({
          ...member,
          phone: '',
          email: '',
        })),
      },
    };
  } catch (error) {
    console.error('Could not load the team', error);
    return undefined;
  }
}
