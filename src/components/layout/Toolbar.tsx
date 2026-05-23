import { useTranslation } from 'react-i18next';
import i18n, { type SupportedLanguage, supportedLanguages } from '../../i18n';
import { useFloorPlanStore } from '../../store/floorPlanStore';
import type { Tool } from '../../store/floorPlanStore';
import './Toolbar.css';

const languageLabels: Record<SupportedLanguage, string> = {
  nl: 'NL',
  en: 'EN',
};

export function Toolbar() {
  const { t } = useTranslation();
  const activeTool = useFloorPlanStore((state) => state.activeTool);
  const selectedWallId = useFloorPlanStore((state) => state.selectedWallId);
  const wallsCount = useFloorPlanStore((state) => state.plan.walls.length);
  const setActiveTool = useFloorPlanStore((state) => state.setActiveTool);
  const removeWall = useFloorPlanStore((state) => state.removeWall);
  const resetPlan = useFloorPlanStore((state) => state.resetPlan);

  const tools: Tool[] = ['wall', 'select'];

  return (
    <aside className="toolbar">
      <div className="toolbar__section">
        <span className="toolbar__label">{t('actions.language')}</span>
        <div className="toolbar__button-group">
          {supportedLanguages.map((language) => (
            <button
              key={language}
              type="button"
              className={i18n.language === language ? 'toolbar__button is-active' : 'toolbar__button'}
              onClick={() => void i18n.changeLanguage(language)}
            >
              {languageLabels[language]}
            </button>
          ))}
        </div>
      </div>

      <div className="toolbar__section">
        <span className="toolbar__label">Tools</span>
        <div className="toolbar__button-group toolbar__button-group--stack">
          {tools.map((tool) => (
            <button
              key={tool}
              type="button"
              className={activeTool === tool ? 'toolbar__button is-active' : 'toolbar__button'}
              onClick={() => setActiveTool(tool)}
            >
              {t(`tools.${tool}`)}
            </button>
          ))}
        </div>
      </div>

      <div className="toolbar__section toolbar__section--grow">
        <span className="toolbar__status">{t('status.walls', { count: wallsCount })}</span>
        {selectedWallId && (
          <span className="toolbar__status toolbar__status--muted">
            {t('status.selected', { id: selectedWallId.slice(0, 8) })}
          </span>
        )}
      </div>

      <div className="toolbar__section">
        <button
          type="button"
          className="toolbar__button"
          disabled={!selectedWallId}
          onClick={() => selectedWallId && removeWall(selectedWallId)}
        >
          {t('actions.delete')}
        </button>
        <button type="button" className="toolbar__button toolbar__button--danger" onClick={resetPlan}>
          {t('actions.reset')}
        </button>
      </div>
    </aside>
  );
}
