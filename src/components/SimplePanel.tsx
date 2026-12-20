import React, { useMemo } from 'react';
import { FieldType, getFieldDisplayName, PanelProps } from '@grafana/data';
import { RibbonOptions } from 'types';
import { css, cx } from '@emotion/css';
import { useStyles2, useTheme2 } from '@grafana/ui';
import { PanelDataErrorView } from '@grafana/runtime';

interface Props extends PanelProps<RibbonOptions> {}

interface RibbonSegment {
  name: string;
  value: number;
  displayValue: string;
  color: string;
}

const getStyles = () => {
  return {
    wrapper: css`
      font-family: Open Sans;
      position: relative;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    `,
    segment: css`
      min-height: 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 12px;
      box-sizing: border-box;
      color: #fff;
      overflow: hidden;
      transition: flex-grow 150ms ease;
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.35);
    `,
    label: css`
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-weight: 600;
    `,
    value: css`
      margin-left: 12px;
      flex-shrink: 0;
      font-variant-numeric: tabular-nums;
    `,
  };
};

export const RibbonPanel: React.FC<Props> = ({ options, data, width, height, fieldConfig, id }) => {
  const theme = useTheme2();
  const styles = useStyles2(getStyles);

  const segments = useMemo<RibbonSegment[]>(() => {
    const items: RibbonSegment[] = [];
    const names = new Map<string, number>();

    data.series.forEach((frame, frameIndex) => {
      frame.fields.forEach((field) => {
        if (field.type !== FieldType.number) {
          return;
        }

        const values = field.values;
        let value: number | undefined;
        for (let index = values.length - 1; index >= 0; index--) {
          const candidate = values[index];
          if (typeof candidate === 'number' && Number.isFinite(candidate)) {
            value = candidate;
            break;
          }
        }

        if (value === undefined || value === 0) {
          return;
        }

        let name = getFieldDisplayName(field, frame, data.series);
        if (!name || name === field.name) {
          name = frame.name || field.name || `Series ${frameIndex + 1}`;
        }
        const count = (names.get(name) ?? 0) + 1;
        names.set(name, count);
        if (count > 1) {
          name = `${name} (${count})`;
        }

        const displayValue = field.display ? field.display(value).text : String(value);
        items.push({
          name,
          value,
          displayValue,
          color:
            field.config.color?.fixedColor
              ? theme.visualization.getColorByName(field.config.color.fixedColor)
              : '',
        });
      });
    });

    items.sort((a, b) => Math.abs(b.value) - Math.abs(a.value));
    items.forEach((item, index) => {
      if (!item.color) {
        item.color = theme.visualization.palette[index % theme.visualization.palette.length];
      }
    });

    return items;
  }, [data.series, theme]);

  if (segments.length === 0) {
    return <PanelDataErrorView fieldConfig={fieldConfig} panelId={id} data={data} needsStringField />;
  }

  const gap = options.gap ?? 2;

  return (
    <div
      className={cx(
        styles.wrapper,
        css`
          width: ${width}px;
          height: ${height}px;
          gap: ${gap}px;
        `
      )}
    >
      {segments.map((segment) => (
        <div
          key={segment.name}
          className={styles.segment}
          data-testid="ribbon-panel-segment"
          title={`${segment.name}: ${segment.displayValue}`}
          style={{
            flexGrow: Math.abs(segment.value),
            flexBasis: 0,
            backgroundColor: segment.color,
          }}
        >
          {(options.showLabels ?? true) && <span className={styles.label}>{segment.name}</span>}
          {(options.showValues ?? true) && <span className={styles.value}>{segment.displayValue}</span>}
        </div>
      ))}
    </div>
  );
};
