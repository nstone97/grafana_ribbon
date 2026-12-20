import { test, expect } from '@grafana/plugin-e2e';

test('should display "No data" in case panel data is empty', async ({
  gotoPanelEditPage,
  readProvisionedDashboard,
}) => {
  const dashboard = await readProvisionedDashboard({ fileName: 'dashboard.json' });
  const panelEditPage = await gotoPanelEditPage({ dashboard, id: '2' });
  await expect(panelEditPage.panel.locator).toContainText('No data');
});

test('should display proportional ribbon segments when data is passed to the panel', async ({
  panelEditPage,
  readProvisionedDataSource,
  page,
}) => {
  const ds = await readProvisionedDataSource({ fileName: 'datasources.yml' });
  await panelEditPage.datasource.set(ds.name);
  await panelEditPage.setVisualization('Ribbon_panel');
  await expect(page.getByTestId('ribbon-panel-segment').first()).toBeVisible();
  await expect(page.getByTestId('ribbon-panel-segment')).toHaveCount(2);
});

test('should allow labels and values to be hidden', async ({
  gotoPanelEditPage,
  readProvisionedDashboard,
  page,
}) => {
  const dashboard = await readProvisionedDashboard({ fileName: 'dashboard.json' });
  const panelEditPage = await gotoPanelEditPage({ dashboard, id: '1' });
  const options = panelEditPage.getCustomOptions('Ribbon_panel');
  const showLabels = options.getSwitch('Show labels');
  const showValues = options.getSwitch('Show values');

  await showLabels.uncheck();
  await showValues.uncheck();
  await expect(page.getByTestId('ribbon-panel-segment').first().locator('span')).toHaveCount(0);
});
