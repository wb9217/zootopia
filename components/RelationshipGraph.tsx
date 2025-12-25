
import React, { useMemo, useState, useEffect } from 'react';
import { Relationship, Agent } from '../types';

interface RelationshipGraphProps {
  agent: Agent;
  others: Agent[];
  onSelect?: (id: string) => void;
}

const RelationshipGraph: React.FC<RelationshipGraphProps> = ({ agent, others, onSelect }) => {
  const width = 340;
  const height = 240;
  const centerX = width / 2;
  const centerY = height / 2;
  const innerRadius = 30; 
  const outerRadius = 85; 
  const nodeRadius = 18;  

  const [clickedNodeId, setClickedNodeId] = useState<string | null>(null);

  useEffect(() => {
    if (clickedNodeId) {
      const timer = setTimeout(() => setClickedNodeId(null), 250);
      return () => clearTimeout(timer);
    }
  }, [clickedNodeId]);

  const getRelationColor = (type: string, value: number) => {
    if (value < 0) return '#ef4444';
    switch (type) {
      case 'Family': return '#fbbf24';
      case 'Lover': return '#ec4899';
      case 'CloseFriend': return '#22d3ee';
      case 'Friend': return '#10b981';
      default: return '#64748b';
    }
  };

  // 1. Stable positions: Only include agents that actually exist in the current simulation
  const nodePositions = useMemo(() => {
    const validRels = agent.relationships.filter(rel => others.some(o => o.id === rel.targetId));
    if (validRels.length === 0) return [];

    const sortedRels = [...validRels].sort((a, b) => a.targetId.localeCompare(b.targetId));
    const count = sortedRels.length;

    return sortedRels.map((rel, i) => {
      const angle = (i * (360 / count) - 90) * (Math.PI / 180);
      return {
        id: rel.targetId,
        x: centerX + outerRadius * Math.cos(angle),
        y: centerY + outerRadius * Math.sin(angle),
        rel: rel
      };
    });
  }, [agent.id, agent.relationships, others, centerX, centerY, outerRadius]);

  // 2. Full Topology: Connections between all active nodes
  const interConnections = useMemo(() => {
    if (nodePositions.length < 2) return [];
    const connections: Array<{id: string, x1: number, y1: number, x2: number, y2: number, color: string}> = [];
    
    for (let i = 0; i < nodePositions.length; i++) {
      for (let j = i + 1; j < nodePositions.length; j++) {
        const nodeA = nodePositions[i];
        const nodeB = nodePositions[j];
        
        const agentA = others.find(o => o.id === nodeA.id);
        if (!agentA) continue;

        const relAB = agentA.relationships.find(r => r.targetId === nodeB.id);
        if (relAB) {
          connections.push({
            id: `inter-${nodeA.id}-${nodeB.id}`,
            x1: nodeA.x,
            y1: nodeA.y,
            x2: nodeB.x,
            y2: nodeB.y,
            color: getRelationColor(relAB.type, relAB.value)
          });
        }
      }
    }
    return connections;
  }, [nodePositions, others]);

  const handleNodeClick = (id: string) => {
    setClickedNodeId(id);
    if (onSelect) {
      setTimeout(() => onSelect(id), 150);
    }
  };

  return (
    <div className="bg-black/40 rounded-xl p-1 border border-white/5 overflow-hidden shadow-inner relative group select-none h-[240px]">
      <div className="absolute top-2 left-3 flex gap-2 z-10 pointer-events-none">
         <span className="text-[8px] font-black text-slate-600 uppercase tracking-tighter">Sociogram_v7.1_Stable_Fix</span>
      </div>
      
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="mx-auto block overflow-visible">
        <defs>
          <pattern id={`pat-core-${agent.id}`} x="0" y="0" width="1" height="1" patternUnits="objectBoundingBox">
            <rect width="100%" height="100%" fill="#1e293b" />
            <image href={agent.avatar} x="0" y="0" width={innerRadius * 2} height={innerRadius * 2} />
          </pattern>
          
          {nodePositions.map((node) => {
            const target = others.find(o => o.id === node.id);
            if (!target) return null;
            return (
              <pattern key={`pat-${node.id}`} id={`pat-node-${node.id}`} x="0" y="0" width="1" height="1" patternUnits="objectBoundingBox">
                <rect width="100%" height="100%" fill="#1e293b" />
                <image href={target.avatar} x="0" y="0" width={nodeRadius * 2} height={nodeRadius * 2} />
              </pattern>
            );
          })}

          <filter id="nodeGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        <circle cx={centerX} cy={centerY} r={outerRadius} fill="none" stroke="rgba(255,255,255,0.02)" strokeWidth="0.5" strokeDasharray="2 6" />

        {interConnections.map((conn) => (
          <line 
            key={conn.id}
            x1={conn.x1} y1={conn.y1}
            x2={conn.x2} y2={conn.y2}
            stroke={conn.color}
            strokeWidth="0.5"
            strokeOpacity="0.1"
          />
        ))}

        {nodePositions.map((node) => {
          const color = getRelationColor(node.rel.type, node.rel.value);
          const strokeWidth = 0.5 + (Math.abs(node.rel.value) / 100);

          return (
            <g key={`line-group-${node.id}`}>
              <line 
                x1={centerX} y1={centerY} 
                x2={node.x} y2={node.y} 
                stroke={color} 
                strokeWidth={strokeWidth} 
                strokeOpacity="0.2"
              />
            </g>
          );
        })}

        {nodePositions.map((node) => {
          const target = others.find(o => o.id === node.id);
          const color = getRelationColor(node.rel.type, node.rel.value);
          const isClicked = clickedNodeId === node.id;
          if (!target) return null;

          return (
            <g 
              key={`node-group-${node.id}`} 
              className="cursor-pointer"
              onClick={() => handleNodeClick(node.id)}
            >
              <circle cx={node.x} cy={node.y} r={nodeRadius + 8} fill="transparent" />
              <g 
                style={{ 
                   transform: `scale(${isClicked ? 1.3 : 1})`,
                   transformOrigin: `${node.x}px ${node.y}px`,
                   transition: 'transform 0.15s cubic-bezier(0.34, 1.56, 0.64, 1)'
                }}
              >
                <circle cx={node.x} cy={node.y} r={nodeRadius + 1.5} fill="#0a0a0c" stroke={color} strokeWidth="1.2" strokeOpacity="0.5" />
                <circle cx={node.x} cy={node.y} r={nodeRadius} fill={`url(#pat-node-${node.id})`} />
                
                <g transform={`translate(${node.x}, ${node.y + nodeRadius + 11})`}>
                  <text textAnchor="middle" className="fill-slate-300 text-[8px] font-bold tracking-tighter">
                    {target.name}
                  </text>
                  <text textAnchor="middle" y="7" className="text-[6px] font-black uppercase tracking-tighter" style={{ fill: color }}>
                    {node.rel.label}
                  </text>
                </g>
              </g>
            </g>
          );
        })}

        <g filter="url(#nodeGlow)">
          <circle cx={centerX} cy={centerY} r={innerRadius + 4} fill="none" stroke="#3b82f6" strokeWidth="1" strokeOpacity="0.1" className="thinking-glow" />
          <circle cx={centerX} cy={centerY} r={innerRadius} fill={`url(#pat-core-${agent.id})`} stroke="#3b82f6" strokeWidth="1.5" />
        </g>
      </svg>
    </div>
  );
};

export default RelationshipGraph;
