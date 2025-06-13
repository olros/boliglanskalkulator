import { ResponsiveBar } from '@nivo/bar';
import React from 'react';
import Card from './Card';

export interface YearlyBarChartData {
  year: string;
  principal: number;
  interest: number;
  remaining: number;
  [key: string]: string | number;
}

interface LoanYearlyStackedBarChartProps {
  data: YearlyBarChartData[];
  height?: number;
}

const colors = { principal: '#06b6d4', interest: '#f59e42', remaining: '#64748b' };

export default function LoanYearlyStackedBarChart({ data, height = 320 }: LoanYearlyStackedBarChartProps) {
  return (
    <Card className="p-2">
      <div style={{ height }}>
        <ResponsiveBar
          data={data}
          keys={['principal', 'interest']}
          indexBy="year"
          layout="vertical"
          margin={{ top: 20, right: 40, bottom: 40, left: 90 }}
          padding={0.3}
          groupMode="stacked"
          colors={({ id }) => colors[id as keyof typeof colors]}
          borderRadius={4}
          axisBottom={{
            tickSize: 5,
            tickPadding: 5,
            legend: 'Year',
            legendPosition: 'middle',
            legendOffset: 32,
          }}
          axisLeft={{
            tickSize: 5,
            tickPadding: 5,
            legend: 'Amount (kr)',
            legendPosition: 'middle',
            legendOffset: -60,
            format: (value) => value.toLocaleString('nb-NO'),
          }}
          enableLabel={false}
          tooltip={({ id, value, color, indexValue }) => (
            <div style={{ padding: 8, background: '#222', color: '#fff', borderRadius: 4 }}>
              <strong>{id}</strong> in year <strong>{indexValue}</strong>: <span style={{ color }}>{value.toLocaleString('nb-NO')} kr</span>
            </div>
          )}
          legends={[
            {
              dataFrom: 'keys',
              anchor: 'top-right',
              direction: 'column',
              justify: false,
              translateX: 40,
              translateY: 0,
              itemsSpacing: 4,
              itemWidth: 100,
              itemHeight: 20,
              itemDirection: 'left-to-right',
              symbolSize: 16,
              symbolShape: 'circle',
              effects: [
                {
                  on: 'hover',
                  style: {
                    itemTextColor: '#000',
                  },
                },
              ],
            },
          ]}
          theme={{
            axis: {
              ticks: {
                text: {
                  fill: '#fff',
                },
              },
              legend: {
                text: {
                  fill: '#fff',
                },
              },
            },
            legends: {
              text: {
                fill: '#fff',
              },
            },
          }}
        />
      </div>
    </Card>
  );
} 