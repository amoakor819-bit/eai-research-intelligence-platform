import React from 'react';
import { RegionalResearchNode } from './spatialData';
import { ErrorBoundary } from '../common/ErrorBoundary';
import { InteractiveResearchGlobe } from './InteractiveResearchGlobe';

export interface LazyResearchGlobeProps {
  onSelectNode?: (node: RegionalResearchNode) => void;
  selectedNodeId?: string;
  onNavigateToEvidence?: (node: RegionalResearchNode) => void;
  compact?: boolean;
}

export const LazyResearchGlobe: React.FC<LazyResearchGlobeProps> = (props) => {
  return (
    <ErrorBoundary fallbackTitle="Spatial Intelligence 2D Mode Active">
      <InteractiveResearchGlobe {...props} />
    </ErrorBoundary>
  );
};

export default LazyResearchGlobe;
