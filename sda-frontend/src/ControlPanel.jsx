import SolutionPanelPage from './SolutionPanelPage';
import cp from './assets/cp.jpg';

function ControlPanel() {
  return (
    <SolutionPanelPage
      panelType="controlpanel"
      fallbackTitle="Control Panels"
      fallbackImage={cp}
      fallbackAlt="Control panel"
    />
  );
}

export default ControlPanel;
