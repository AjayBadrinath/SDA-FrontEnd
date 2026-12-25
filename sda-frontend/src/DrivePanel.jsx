import SolutionPanelPage from './SolutionPanelPage';
import dp from './assets/dp.jpg';

function DrivePanel() {
  return (
    <SolutionPanelPage
      panelType="drivepanel"
      fallbackTitle="Drive Panels"
      fallbackImage={dp}
      fallbackAlt="Drive panel"
    />
  );
}

export default DrivePanel;
