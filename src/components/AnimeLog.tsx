import bundled, { latestMal } from '../data/mal';
import { useSnapshot } from '../hooks/useSnapshot';
import styles from '../styles/stats.module.css';

export default function AnimeLog() {
  const mal = useSnapshot('src/data/mal.json', bundled, latestMal);

  return <details open className={styles.section}>
    <summary><h2>anime &amp; manga</h2></summary>
    <dl className={styles.lenslyNumbers}>
      <div><dt>anime hours watched</dt><dd>{mal.hours.anime.toLocaleString('en-US')}</dd></div>
      <div><dt>manga hours read</dt><dd>{mal.hours.manga.toLocaleString('en-US')}</dd></div>
    </dl>
    {['anime', 'manga', 'character'].map(kind => {
      const entries = mal.favorites.filter(entry => entry.kind === kind);
      return entries.length > 0 && <div key={kind} className="mt-6"><h3>favorite {kind === 'character' ? 'characters' : kind}</h3>
        <ul className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(6rem,1fr))] gap-3">{entries.map(entry => <li key={entry.url}>
          <a className="block" href={entry.url}><img className="aspect-[7/11] w-full rounded-xl object-cover" width="140" height="220" loading="lazy" src={entry.image} alt={entry.title} /></a></li>)}</ul></div>;
    })}
    <details className="mt-6"><summary className="cursor-pointer font-tisa_bold">currently watching ({mal.watching.length})</summary>
      <ul className="mt-2 space-y-1 text-[.85em]">{mal.watching.map(entry => <li key={entry.url}><a className="hover:underline" href={entry.url}>{entry.title}</a> · ep {entry.episodes}/{entry.total || '?'}</li>)}</ul>
    </details>
    <h3 className="mt-6">recent list updates</h3>
    <div className={styles.updates} style={{ '--rows': Math.min(mal.activity.length, 3) } as React.CSSProperties}>
      <div className={styles.updatesTrack} style={{ animationDuration: `${mal.activity.length * 4}s` }}>
        {[0, 1].map(copy => <ul key={copy} className={copy === 1 ? styles.duplicate : undefined} inert={copy === 1}>
          {mal.activity.map(entry => <li key={entry.url}><a href={entry.url}>{entry.title}</a><span>{entry.status}</span></li>)}
        </ul>)}
      </div>
    </div>
  </details>;
}
