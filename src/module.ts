import { PanelPlugin } from '@grafana/data';
import { RibbonOptions } from './types';
import { RibbonPanel } from './components/SimplePanel';

export const plugin = new PanelPlugin<RibbonOptions>(RibbonPanel).setPanelOptions((builder) => {
  return builder
    .addBooleanSwitch({
      path: 'showLabels',
      name: 'Show labels',
      defaultValue: true,
    })
    .addBooleanSwitch({
      path: 'showValues',
      name: 'Show values',
      defaultValue: true,
    })
    .addSliderInput({
      path: 'gap',
      name: 'Segment gap',
      defaultValue: 2,
      settings: {
        min: 0,
        max: 12,
        step: 1,
      },
    });
});
