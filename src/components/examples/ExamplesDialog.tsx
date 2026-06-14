import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { EXAMPLE_PROJECTS } from '../../lib/examples';
import { useFloorPlanStore } from '../../store/floorPlanStore';
import './ExamplesDialog.css';

type ExamplesDialogProps = {
  open: boolean;
  onClose: () => void;
};

export function ExamplesDialog({ open, onClose }: ExamplesDialogProps) {
  const { t } = useTranslation();
  const loadExample = useFloorPlanStore((state) => state.loadExample);
  const [pendingId, setPendingId] = useState<string | null>(null);

  if (!open) return null;

  const handleLoad = (id: string) => {
    const example = EXAMPLE_PROJECTS.find((entry) => entry.id === id);
    if (!example) return;
    if (pendingId !== id) {
      setPendingId(id);
      return;
    }
    loadExample(example.plan, t(example.labelKey));
    setPendingId(null);
    onClose();
  };

  return (
    <div className="examples-dialog__backdrop" onClick={onClose}>
      <div className="examples-dialog" onClick={(event) => event.stopPropagation()}>
        <header>
          <h2>{t('examples.title')}</h2>
          <p>{t('examples.subtitle')}</p>
        </header>
        <div className="examples-dialog__grid">
          {EXAMPLE_PROJECTS.map((example) => (
            <button
              key={example.id}
              type="button"
              className={pendingId === example.id ? 'example-card example-card--confirm' : 'example-card'}
              onClick={() => handleLoad(example.id)}
            >
              <strong>{t(example.labelKey)}</strong>
              <span>{t(example.descriptionKey)}</span>
              <small>
                {example.plan.walls.length} {t('examples.walls')} · {example.plan.openings.length}{' '}
                {t('examples.openings')} · {example.plan.items.length} {t('examples.items')}
              </small>
              {pendingId === example.id && <em>{t('examples.confirm')}</em>}
            </button>
          ))}
        </div>
        <footer>
          <button type="button" className="examples-dialog__close" onClick={onClose}>
            {t('actions.close')}
          </button>
        </footer>
      </div>
    </div>
  );
}
