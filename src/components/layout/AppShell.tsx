import { useTranslation } from 'react-i18next';
import { ItemCatalog } from '../catalog/ItemCatalog';
import { FloorPlanEditor } from '../editor/FloorPlanEditor';
import { InspectorPanel } from '../inspector/InspectorPanel';
import { Scene3D } from '../view3d/Scene3D';
import { Toolbar } from './Toolbar';
import './AppShell.css';

export function AppShell() {
  const { t } = useTranslation();

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1>{t('app.title')}</h1>
          <p>{t('app.subtitle')}</p>
        </div>
      </header>

      <div className="app-body">
        <Toolbar />
        <ItemCatalog />
        <main className="workspace">
          <FloorPlanEditor />
          <Scene3D />
        </main>
        <InspectorPanel />
      </div>
    </div>
  );
}
