'use client';
import dynamic from 'next/dynamic';

const LineChart = dynamic(() => import('./LineChart'), {
  ssr: false,
  loading: () => <div aria-busy="true" style={{ minHeight: 320 }} />,
});
export default LineChart;
