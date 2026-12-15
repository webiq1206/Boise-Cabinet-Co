import { CabinetStudio } from './CabinetStudio';
import { versionedSrc } from '@/lib/images/imageVersion';
import type { VisualizerFinish, VisualizerStyle } from '@/shared/doorVisualizerModel';

// Resolve sample URLs on the server, with a direct catalog route if scripting is unavailable.
export function FinishPicker({ finishes, styles }: { finishes: readonly VisualizerFinish[]; styles: readonly VisualizerStyle[] }) {
  if (!finishes.length || !styles.length) return null;
  const views = finishes.map((finish) => ({ ...finish, imageUrl: versionedSrc(finish.image), chipUrl: versionedSrc(finish.chip) }));
  return <>
    <CabinetStudio finishes={views} styles={styles} />
    <noscript><style>{".ks{display:none}"}</style><a className="text-link" href="/catalog/door-visualizer">Explore door styles and finishes</a></noscript>
  </>;
}
