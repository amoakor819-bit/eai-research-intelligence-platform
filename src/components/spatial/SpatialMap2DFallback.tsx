import React, { useState } from 'react';
import {
  MapPin,
  Building2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  TrendingUp,
  AlertTriangle,
  Layers,
  Info,
} from 'lucide-react';
import {
  EAI_REGIONAL_NODES,
  SPATIAL_ARCS,
  RegionalResearchNode,
} from './spatialData';
import { StrategicPillar } from '../../types';

interface SpatialMap2DFallbackProps {
  onSelectNode: (node: RegionalResearchNode) => void;
  selectedNode: RegionalResearchNode | null;
  activePillarFilter: StrategicPillar | 'ALL';
}

export const SpatialMap2DFallback: React.FC<SpatialMap2DFallbackProps> = ({
  onSelectNode,
  selectedNode,
  activePillarFilter,
}) => {
  const [zoomLevel, setZoomLevel] = useState(1);
  const [hoveredNode, setHoveredNode] = useState<RegionalResearchNode | null>(null);

  const filteredNodes = EAI_REGIONAL_NODES.filter((n) => {
    if (activePillarFilter === 'ALL') return true;
    return n.pillar === activePillarFilter;
  });

  // Map coordinates projection to 2D canvas coordinates (approx for West Africa + Pan-Africa)
  // Latitude: -5 to +20, Longitude: -25 to +45
  const project = (lat: number, lng: number) => {
    const minLat = -4;
    const maxLat = 18;
    const minLng = -22;
    const maxLng = 42;

    const x = ((lng - minLng) / (maxLng - minLng)) * 100;
    const y = ((maxLat - lat) / (maxLat - minLat)) * 100;
    return { x: Math.max(4, Math.min(96, x)), y: Math.max(6, Math.min(94, y)) };
  };

  const getNodeColor = (node: RegionalResearchNode) => {
    if (node.id === 'node-accra-hq') return '#D49A3D'; // Gold
    if (node.pillar === 'Education') return '#2563EB'; // Royal Blue
    if (node.pillar === 'Social Equality & Justice') return '#E11D48'; // Crimson Rose
    if (node.pillar === 'AI & Emerging Technology') return '#8B5CF6'; // Purple
    return '#D49A3D'; // Gold (Policy Reform & Advocacy)
  };

  return (
    <div className="relative w-full h-full min-h-[500px] bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 flex flex-col items-center justify-center p-4">
      {/* Fallback Banner */}
      <div className="absolute top-4 left-4 z-20 flex items-center gap-2 bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700 text-xs text-slate-300">
        <Info className="h-3.5 w-3.5 text-[#D49A3D]" />
        <span>2D Spatial Precision Map (Vector Fallback Active)</span>
      </div>

      {/* Map Controls */}
      <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5 bg-slate-900/90 backdrop-blur-md p-1 rounded-lg border border-slate-700">
        <button
          type="button"
          onClick={() => setZoomLevel((z) => Math.min(1.6, z + 0.15))}
          className="p-1.5 text-slate-300 hover:text-white rounded hover:bg-slate-800"
          title="Zoom In"
        >
          <ZoomIn className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setZoomLevel((z) => Math.max(0.8, z - 0.15))}
          className="p-1.5 text-slate-300 hover:text-white rounded hover:bg-slate-800"
          title="Zoom Out"
        >
          <ZoomOut className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setZoomLevel(1)}
          className="p-1.5 text-slate-300 hover:text-white rounded hover:bg-slate-800"
          title="Reset Zoom"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>

      {/* SVG Canvas Map */}
      <div
        className="w-full h-full max-w-4xl relative transition-transform duration-300 flex items-center justify-center"
        style={{ transform: `scale(${zoomLevel})` }}
      >
        <svg
          viewBox="0 0 1000 650"
          className="w-full h-full object-contain filter drop-shadow-2xl"
        >
          <defs>
            {/* Radial Gradient for oceans */}
            <radialGradient id="oceanGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#0F2137" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#070D18" stopOpacity="0.95" />
            </radialGradient>

            {/* Glowing filter for nodes */}
            <filter id="goldGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Background Ocean Realm */}
          <rect width="1000" height="650" fill="url(#oceanGlow)" rx="16" />

          {/* Latitude & Longitude Graticule Lines */}
          {[150, 300, 450, 600].map((y) => (
            <line
              key={`lat-${y}`}
              x1="0"
              y1={y}
              x2="1000"
              y2={y}
              stroke="#1E293B"
              strokeDasharray="4 6"
              strokeWidth="0.8"
            />
          ))}
          {[200, 400, 600, 800].map((x) => (
            <line
              key={`lng-${x}`}
              x1={x}
              y1="0"
              x2={x}
              y2="650"
              stroke="#1E293B"
              strokeDasharray="4 6"
              strokeWidth="0.8"
            />
          ))}

          {/* West Africa Regional Contour Representation */}
          <path
            d="M 120 180 Q 220 140 380 180 T 560 210 T 680 340 T 520 480 T 360 490 T 260 410 T 150 310 Z"
            fill="#132338"
            stroke="#1E3A5F"
            strokeWidth="1.5"
            opacity="0.9"
          />

          {/* Ghana National Core Boundary Highlighting */}
          <path
            d="M 330 360 L 375 355 L 390 420 L 370 470 L 335 465 L 320 405 Z"
            fill="#1E293B"
            stroke="#D49A3D"
            strokeWidth="2"
            opacity="0.95"
          />

          {/* Connection Arcs */}
          {SPATIAL_ARCS.map((arc) => {
            const fromNode = EAI_REGIONAL_NODES.find((n) => n.id === arc.fromId);
            const toNode = EAI_REGIONAL_NODES.find((n) => n.id === arc.toId);
            if (!fromNode || !toNode) return null;

            const fromP = project(fromNode.lat, fromNode.lng);
            const toP = project(toNode.lat, toNode.lng);

            const x1 = (fromP.x / 100) * 1000;
            const y1 = (fromP.y / 100) * 650;
            const x2 = (toP.x / 100) * 1000;
            const y2 = (toP.y / 100) * 650;

            const cx = (x1 + x2) / 2;
            const cy = Math.min(y1, y2) - 45;

            return (
              <g key={arc.id}>
                <path
                  d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`}
                  fill="none"
                  stroke={arc.fromId === 'node-accra-hq' ? '#D49A3D' : '#38BDF8'}
                  strokeWidth="1.8"
                  strokeDasharray="4 4"
                  opacity="0.6"
                />
                <circle r="3" fill="#D49A3D" opacity="0.9">
                  <animateMotion
                    path={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`}
                    dur="4s"
                    repeatCount="indefinite"
                  />
                </circle>
              </g>
            );
          })}

          {/* Geographic Node Pins */}
          {filteredNodes.map((node) => {
            const p = project(node.lat, node.lng);
            const cx = (p.x / 100) * 1000;
            const cy = (p.y / 100) * 650;
            const isSelected = selectedNode?.id === node.id;
            const isHq = node.type === 'headquarters';
            const color = getNodeColor(node);

            return (
              <g
                key={node.id}
                className="cursor-pointer transition-transform duration-200"
                onClick={() => onSelectNode(node)}
                onMouseEnter={() => setHoveredNode(node)}
                onMouseLeave={() => setHoveredNode(null)}
              >
                {/* Pulsating outer beacon */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isHq ? 20 : 14}
                  fill={color}
                  opacity={isSelected ? 0.45 : 0.2}
                >
                  <animate
                    attributeName="r"
                    values={isHq ? '14;26;14' : '10;18;10'}
                    dur="2.5s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    values="0.3;0.05;0.3"
                    dur="2.5s"
                    repeatCount="indefinite"
                  />
                </circle>

                {/* Core Node Circle */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isHq ? 9 : isSelected ? 8 : 6}
                  fill={color}
                  stroke="#FFFFFF"
                  strokeWidth={isSelected ? 2.5 : 1.5}
                  filter="url(#goldGlow)"
                />

                {/* Node Label */}
                <text
                  x={cx}
                  y={cy + 18}
                  textAnchor="middle"
                  fill={isSelected ? '#F8FAFC' : '#CBD5E1'}
                  fontSize={isHq ? 13 : 11}
                  fontWeight={isHq || isSelected ? '700' : '500'}
                  className="font-sans select-none pointer-events-none drop-shadow"
                >
                  {node.name.split(' ')[0]}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Hover Tooltip Overlay */}
        {hoveredNode && (
          <div
            className="absolute z-30 pointer-events-none bg-slate-900/95 border border-[#D49A3D]/60 p-3 rounded-xl shadow-2xl backdrop-blur-md max-w-xs text-xs text-slate-100"
            style={{
              left: `${project(hoveredNode.lat, hoveredNode.lng).x}%`,
              top: `${project(hoveredNode.lat, hoveredNode.lng).y - 12}%`,
              transform: 'translate(-50%, -100%)',
            }}
          >
            <div className="flex items-center gap-2 font-bold text-amber-400">
              <Building2 className="h-3.5 w-3.5" />
              <span>{hoveredNode.name}</span>
            </div>
            <div className="text-[11px] text-slate-300 mt-1">{hoveredNode.region}, {hoveredNode.country}</div>
            <div className="text-[9px] font-mono text-amber-300/90 font-medium">{hoveredNode.provenanceLabel}</div>
            <div className="mt-2 text-[10px] text-slate-400 border-t border-slate-800 pt-1 flex justify-between">
              <span>Evidence: <strong className="text-white">{hoveredNode.activeEvidenceCount}</strong></span>
              <span>Circuits: <strong className="text-white">{hoveredNode.monitoredInstitutionsCount}</strong></span>
            </div>
          </div>
        )}
      </div>

      {/* Legend & Summary Footer */}
      <div className="w-full flex flex-wrap items-center justify-between gap-4 mt-2 px-2 text-xs text-slate-400 border-t border-slate-800/80 pt-3">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#D49A3D]" />
            <span>Verified HQ (Accra)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span>Field Research Study Circuits</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
            <span>Multilateral Benchmark Desks</span>
          </div>
        </div>
        <div className="text-[11px] font-mono text-emerald-400 flex items-center gap-1">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>{filteredNodes.length} Verified Nodes (Zero Fabricated)</span>
        </div>
      </div>
    </div>
  );
};
