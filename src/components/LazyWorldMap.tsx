'use client';
import dynamic from 'next/dynamic';

const WorldMap = dynamic(() => import('./WorldMap'), {
  ssr: false,
  loading: () => <div className="map-loading" aria-busy="true" style={{ minHeight: 320 }} />,
});
export default WorldMap;
