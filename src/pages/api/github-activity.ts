import type { NextApiRequest, NextApiResponse } from 'next';
import snapshot from '../../../public/data/github-activity.json' with { type: 'json' };
import type { GitHubActivity } from '../../data/githubActivity';
import { fetchActivity } from '../../../scripts/update-github-activity.mjs';

export default async function handler(_request: NextApiRequest, response: NextApiResponse<GitHubActivity>) {
  try {
    const activity = await fetchActivity(process.env.GITHUB_TOKEN);
    response.setHeader('Cache-Control', 'public, s-maxage=60');
    response.status(200).json(activity);
  } catch {
    // API failures must remain visible to the next request instead of caching old data.
    response.setHeader('Cache-Control', 'no-store');
    response.status(200).json(snapshot);
  }
}
