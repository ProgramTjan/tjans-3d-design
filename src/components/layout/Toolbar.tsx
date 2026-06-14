import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import i18n, { type SupportedLanguage, supportedLanguages } from '../../i18n';
import {
  defaultProjectFileName,
  downloadProjectFile,
  ProjectFileError,
  projectDisplayName,
  readProjectFileFromInput,
} from '../../lib/projectFile';
import { useFloorPlanStore } from '../../store/floorPlanStore';
import type { Tool } from '../../store/floorPlanStore';
import { ExamplesDialog } from '../examples/ExamplesDialog';
import './Toolbar.css';

const languageLabels: Record<SupportedLanguage, string> = {
  nl: 'NL',
  en: 'EN',
};

type Feedback = {
  kind: 'success' | 'error';
  message: string;
};

export function Toolbar() {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [examplesOpen, setExamplesOpen] = useState(false);

  const plan = useFloorPlanStore((state) => state.plan);
  const activeTool = useFloorPlanStore((state) => state.activeTool);
  const selection = useFloorPlanStore((state) => state.selection);
  const projectFileName = useFloorPlanStore((state) => state.projectFileName);
  const historyPast = useFloorPlanStore((state) => state.historyPast);
  const historyFuture = useFloorPlanStore((state) => state.historyFuture);
  const setActiveTool = useFloorPlanStore((state) => state.setActiveTool);
  const removeSelection = useFloorPlanStore((state) => state.removeSelection);
  const resetPlan = useFloorPlanStore((state) => state.resetPlan);
  const loadPlan = useFloorPlanStore((state) => state.loadPlan);
  const undo = useFloorPlanStore((state) => state.undo);
  const redo = useFloorPlanStore((state) => state.redo);
  const resetViewport = useFloorPlanStore((state) => state.resetViewport);

  const tools: Tool[] = ['select', 'wall', 'shape', 'place', 'pan'];

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 4000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const handleSave = useCallback(() => {
    const fileName = projectFileName ?? defaultProjectFileName(plan.name);
    downloadProjectFile(plan, fileName);
    setFeedback({
      kind: 'success',
      message: t('file.saved', { name: projectDisplayName(fileName) || fileName }),
    });
  }, [plan, projectFileName, t]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();
        handleSave();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSave]);

  const handleLoadClick = () => fileInputRef.current?.click();

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const loadedPlan = await readProjectFileFromInput(file);
      loadPlan(loadedPlan, file.name);
      setFeedback({
        kind: 'success',
        message: t('file.loaded', { name: projectDisplayName(file.name) || file.name }),
      });
    } catch (error) {
      const message =
        error instanceof ProjectFileError ? error.message : t('file.errorUnknown');
      setFeedback({ kind: 'error', message: t('file.errorLoad', { message }) });
    }
  };

  const handleReset = () => {
    if (plan.walls.length === 0 || window.confirm(t('file.resetConfirm'))) {
      resetPlan();
      setFeedback(null);
    }
  };

  return (
    <>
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
          <span className="toolbar__label">{t('actions.project')}</span>
          <div className="toolbar__button-group toolbar__button-group--stack">
            <button type="button" className="toolbar__button" onClick={handleSave}>
              {t('actions.save')}
            </button>
            <button type="button" className="toolbar__button" onClick={handleLoadClick}>
              {t('actions.load')}
            </button>
            <button type="button" className="toolbar__button" onClick={() => setExamplesOpen(true)}>
              {t('actions.examples')}
            </button>
            <input
              ref={fileInputRef}
              className="toolbar__file-input"
              type="file"
              accept=".json,.tjans.json,application/json"
              onChange={(event) => void handleFileChange(event)}
            />
          </div>
          {projectFileName && (
            <span className="toolbar__status toolbar__status--muted">
              {projectDisplayName(projectFileName)}
            </span>
          )}
          {feedback && (
            <span
              className={
                feedback.kind === 'error'
                  ? 'toolbar__feedback toolbar__feedback--error'
                  : 'toolbar__feedback'
              }
            >
              {feedback.message}
            </span>
          )}
        </div>

        <div className="toolbar__section">
          <span className="toolbar__label">{t('actions.tools')}</span>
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

        <div className="toolbar__section">
          <span className="toolbar__label">{t('actions.history')}</span>
          <div className="toolbar__button-group">
            <button type="button" className="toolbar__button" disabled={historyPast.length === 0} onClick={undo}>
              {t('actions.undo')}
            </button>
            <button type="button" className="toolbar__button" disabled={historyFuture.length === 0} onClick={redo}>
              {t('actions.redo')}
            </button>
          </div>
        </div>

        <div className="toolbar__section toolbar__section--grow">
          <span className="toolbar__status">{t('status.walls', { count: plan.walls.length })}</span>
          <span className="toolbar__status toolbar__status--muted">
            {t('status.openings', { count: plan.openings.length })}
          </span>
          <span className="toolbar__status toolbar__status--muted">
            {t('status.items', { count: plan.items.length })}
          </span>
          <span className="toolbar__status toolbar__status--muted">
            {t('status.shapes', { count: plan.shapes.length })}
          </span>
          {selection && (
            <span className="toolbar__status toolbar__status--muted">
              {t('status.selectedType', { type: t(`selection.${selection.type}`) })}
            </span>
          )}
        </div>

        <div className="toolbar__section">
          <button
            type="button"
            className="toolbar__button"
            disabled={!selection}
            onClick={removeSelection}
          >
            {t('actions.delete')}
          </button>
          <button type="button" className="toolbar__button" onClick={resetViewport}>
            {t('actions.resetView')}
          </button>
          <button type="button" className="toolbar__button toolbar__button--danger" onClick={handleReset}>
            {t('actions.reset')}
          </button>
        </div>
      </aside>

      <ExamplesDialog open={examplesOpen} onClose={() => setExamplesOpen(false)} />
    </>
  );
}
