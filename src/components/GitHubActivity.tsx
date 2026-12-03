import snapshot from '../../public/data/github-activity.json';
import { isGitHubActivity, type GitHubActivity as Activity } from '../data/githubActivity';
import { useSnapshot } from '../hooks/useSnapshot';
import GitHubHeatmap from './GitHubHeatmap';
import { contributionOpacities } from './githubHover';
import styles from '../styles/stats.module.css';

// The raw CDN can briefly serve an older copy than the one bundled at build time.
const newest = (latest: unknown, current: Activity) =>
  isGitHubActivity(latest) && Date.parse(latest.updatedAt) >= Date.parse(current.updatedAt) ? latest : current;

export default function GitHubActivity() {
  const activity = useSnapshot<Activity>('public/data/github-activity.json', snapshot, newest);

  return (
    <details open className={`${styles.section} ${styles.githubActivity}`}>
      <summary><h2 id="github-activity-title">GitHub activity</h2></summary>
      <p className={styles.githubTotals}>
        <strong>{activity.totalContributions.toLocaleString('en')}</strong> contributions in {activity.year}
      </p>
      <GitHubHeatmap activity={activity} />
      <div className={styles.githubLegend} aria-label="Contribution intensity, from less to more">
        <span>less</span>
        <svg width="88" height="12" viewBox="0 0 88 12" aria-hidden="true">
          {[0, 1, 2, 3, 4].map(level => <rect key={level} x={level * 19} width="12" height="12" rx="2" opacity={contributionOpacities[level]} data-level={level} />)}
        </svg>
        <span>more</span>
      </div>
      <div className={styles.githubFooter}>
        <a href="https://github.com/dragmakex" target="_blank" rel="noopener noreferrer">github.com/dragmakex <span aria-hidden="true">↗</span></a>
      </div>
    </details>
  );
}
