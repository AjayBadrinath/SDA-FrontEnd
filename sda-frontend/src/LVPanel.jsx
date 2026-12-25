import SolutionPanelPage from './SolutionPanelPage';
import lp from './assets/mcc.jpg';

function LVPanel() {
  return (
    <SolutionPanelPage
      panelType="lvpanel"
      fallbackTitle="LV Panels"
      fallbackImage={lp}
      fallbackAlt="LV panel"
    />
  );
}

export default LVPanel;
