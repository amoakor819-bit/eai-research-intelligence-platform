import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import * as THREE from 'three';
import {
  Maximize2,
  Minimize2,
  RotateCcw,
  Play,
  Pause,
  ZoomIn,
  ZoomOut,
  Layers,
  Filter,
  ShieldCheck,
  Building2,
  TrendingUp,
  AlertTriangle,
  X,
  Compass,
  ArrowRight,
  ExternalLink,
  BookOpen,
  Scale,
  Microscope,
  Info,
} from 'lucide-react';
import {
  EAI_REGIONAL_NODES,
  SPATIAL_ARCS,
  SPATIAL_DATA_INTEGRITY_STATEMENT,
  RegionalResearchNode,
} from './spatialData';
import { SpatialMap2DFallback } from './SpatialMap2DFallback';
import { StrategicPillar } from '../../types';
import { STRATEGIC_PILLARS } from '../../data/strategicPillars';

// Utility to check WebGL availability
function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

// Convert geographic coordinates (latitude, longitude) to 3D Cartesian coordinates
function latLngToVector3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

// Generate procedural earth texture with continents and oceans matching EAI navy & gold
function createProceduralEarthTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    return new THREE.CanvasTexture(canvas);
  }

  // Deep EAI Navy Oceans
  ctx.fillStyle = '#0F2137';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle coordinate grid / graticules
  ctx.strokeStyle = '#1E3A5F';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 6]);

  // Latitude lines
  for (let lat = -80; lat <= 80; lat += 20) {
    const y = ((90 - lat) / 180) * canvas.height;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  // Longitude lines
  for (let lng = -180; lng <= 180; lng += 30) {
    const x = ((lng + 180) / 360) * canvas.width;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Draw continental landmass silhouettes (Stylized vector contours)
  ctx.fillStyle = '#162842';
  ctx.strokeStyle = '#27446B';
  ctx.lineWidth = 2;

  // Africa continent approximate polygon projection
  // Lat: 37N to 35S, Lng: 17W to 51E
  // Convert lat/lng to canvas x/y
  const toXY = (lat: number, lng: number): [number, number] => [
    ((lng + 180) / 360) * canvas.width,
    ((90 - lat) / 180) * canvas.height,
  ];

  const africaPoints: [number, number][] = [
    [37, 10], [35, -5], [31, -10], [21, -17], [14, -17], [5, -10], [4, 9],
    [-4, 12], [-12, 13], [-22, 14], [-34, 18], [-34, 26], [-28, 32], [-15, 40],
    [-4, 40], [11, 51], [12, 44], [28, 34], [31, 32], [32, 25], [37, 10],
  ];

  ctx.beginPath();
  africaPoints.forEach(([lat, lng], idx) => {
    const [x, y] = toXY(lat, lng);
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Europe & Mediterranean
  const europePoints: [number, number][] = [
    [36, -9], [43, -9], [48, -5], [54, 8], [58, 20], [60, 30], [50, 40],
    [45, 30], [40, 25], [38, 20], [36, -5],
  ];
  ctx.beginPath();
  europePoints.forEach(([lat, lng], idx) => {
    const [x, y] = toXY(lat, lng);
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Americas (Simplified western hemisphere backdrop)
  const northAmericaPoints: [number, number][] = [
    [50, -125], [60, -100], [55, -60], [30, -80], [20, -100], [30, -120],
  ];
  ctx.beginPath();
  northAmericaPoints.forEach(([lat, lng], idx) => {
    const [x, y] = toXY(lat, lng);
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const southAmericaPoints: [number, number][] = [
    [10, -75], [5, -50], [-20, -40], [-50, -70], [-15, -75], [0, -80],
  ];
  ctx.beginPath();
  southAmericaPoints.forEach(([lat, lng], idx) => {
    const [x, y] = toXY(lat, lng);
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Asia (Simplified eastern landmass)
  const asiaPoints: [number, number][] = [
    [40, 50], [60, 80], [65, 140], [35, 120], [10, 105], [20, 75], [30, 60],
  ];
  ctx.beginPath();
  asiaPoints.forEach(([lat, lng], idx) => {
    const [x, y] = toXY(lat, lng);
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Highlight Ghana National Region in Gold
  const [ghanaX, ghanaY] = toXY(7.5, -1.0);
  ctx.fillStyle = 'rgba(212, 154, 61, 0.45)';
  ctx.beginPath();
  ctx.arc(ghanaX, ghanaY, 18, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#D49A3D';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}

export interface InteractiveResearchGlobeProps {
  onSelectNode?: (node: RegionalResearchNode) => void;
  selectedNodeId?: string;
  onNavigateToEvidence?: (node: RegionalResearchNode) => void;
  compact?: boolean;
}

export const InteractiveResearchGlobe: React.FC<InteractiveResearchGlobeProps> = ({
  onSelectNode,
  selectedNodeId,
  onNavigateToEvidence,
  compact = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Check WebGL availability
  const [webGLAvailable] = useState<boolean>(() => isWebGLAvailable());

  // Component States
  const [selectedNode, setSelectedNode] = useState<RegionalResearchNode | null>(() => {
    if (selectedNodeId) {
      return EAI_REGIONAL_NODES.find((n) => n.id === selectedNodeId) || null;
    }
    return EAI_REGIONAL_NODES.find((n) => n.id === 'node-accra-hq') || null;
  });
  const [hoveredNode, setHoveredNode] = useState<RegionalResearchNode | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [autoRotate, setAutoRotate] = useState<boolean>(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return false;
    }
    return true;
  });
  const [activePillarFilter, setActivePillarFilter] = useState<StrategicPillar | 'ALL'>('ALL');
  const [showArcs, setShowArcs] = useState<boolean>(true);
  const [showAtmosphere, setShowAtmosphere] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showProvenanceModal, setShowProvenanceModal] = useState<boolean>(false);

  // References for Three.js state
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const globeGroupRef = useRef<THREE.Group | null>(null);
  const markersGroupRef = useRef<THREE.Group | null>(null);
  const arcsGroupRef = useRef<THREE.Group | null>(null);
  const animFrameIdRef = useRef<number | null>(null);

  // Interaction References
  const isDraggingRef = useRef<boolean>(false);
  const previousPointerPositionRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const rotationVelocityRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const targetRotationRef = useRef<{ x: number; y: number }>({ x: 0.12, y: -0.15 });
  const cameraDistanceRef = useRef<number>(compact ? 5.2 : 4.4);
  const targetCameraDistanceRef = useRef<number>(compact ? 5.2 : 4.4);
  const raycasterRef = useRef<THREE.Raycaster>(new THREE.Raycaster());
  const mousePosRef = useRef<THREE.Vector2>(new THREE.Vector2(-1000, -1000));
  const interactiveMeshesRef = useRef<Map<THREE.Object3D, RegionalResearchNode>>(new Map());

  // Filtered nodes
  const filteredNodes = useMemo(() => {
    if (activePillarFilter === 'ALL') return EAI_REGIONAL_NODES;
    return EAI_REGIONAL_NODES.filter((n) => n.pillar === activePillarFilter);
  }, [activePillarFilter]);

  // Pillar statistics
  const pillarStats = useMemo(() => {
    const totalEvidence = EAI_REGIONAL_NODES.reduce((acc, n) => acc + n.activeEvidenceCount, 0);
    const totalCircuits = EAI_REGIONAL_NODES.reduce((acc, n) => acc + n.monitoredInstitutionsCount, 0);
    const elevatedAlerts = EAI_REGIONAL_NODES.filter((n) => n.policyAlertLevel !== 'normal').length;
    return { totalEvidence, totalCircuits, elevatedAlerts, totalNodes: EAI_REGIONAL_NODES.length };
  }, []);

  // Node selection handler
  const handleNodeSelect = useCallback(
    (node: RegionalResearchNode) => {
      setSelectedNode(node);
      onSelectNode?.(node);

      // Smoothly orient globe towards the selected node
      // Lat / Lng to target rotation
      const targetY = -((node.lng + 90) * (Math.PI / 180));
      const targetX = (node.lat * Math.PI) / 180;
      targetRotationRef.current = { x: targetX, y: targetY };
    },
    [onSelectNode]
  );

  // Camera reset handler: focus smoothly on Ghana (lat 7N, lng -1W)
  const handleResetCamera = useCallback(() => {
    targetRotationRef.current = { x: 0.12, y: -0.15 };
    targetCameraDistanceRef.current = compact ? 5.2 : 4.4;
    rotationVelocityRef.current = { x: 0, y: 0 };
    setAutoRotate(true);
    const accra = EAI_REGIONAL_NODES.find((n) => n.id === 'node-accra-hq');
    if (accra) {
      setSelectedNode(accra);
      onSelectNode?.(accra);
    }
  }, [compact, onSelectNode]);

  // Zoom helpers
  const handleZoomIn = () => {
    targetCameraDistanceRef.current = Math.max(2.8, targetCameraDistanceRef.current - 0.6);
  };

  const handleZoomOut = () => {
    targetCameraDistanceRef.current = Math.min(7.5, targetCameraDistanceRef.current + 0.6);
  };

  // Sync selectedNodeId prop
  useEffect(() => {
    if (selectedNodeId) {
      const match = EAI_REGIONAL_NODES.find((n) => n.id === selectedNodeId);
      if (match && match.id !== selectedNode?.id) {
        setSelectedNode(match);
      }
    }
  }, [selectedNodeId, selectedNode]);

  // Main Three.js Scene Setup & Render Loop
  useEffect(() => {
    if (!webGLAvailable || !canvasRef.current || !containerRef.current) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;
    const width = container.clientWidth || 800;
    const height = container.clientHeight || 550;

    // 1. Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, cameraDistanceRef.current);
    cameraRef.current = camera;

    // 3. Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    rendererRef.current = renderer;

    // 4. Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xd49a3d, 1.8);
    dirLight1.position.set(5, 4, 3);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x38bdf8, 1.2);
    dirLight2.position.set(-5, -2, -3);
    scene.add(dirLight2);

    // 5. Globe Group
    const globeGroup = new THREE.Group();
    globeGroup.rotation.x = targetRotationRef.current.x;
    globeGroup.rotation.y = targetRotationRef.current.y;
    scene.add(globeGroup);
    globeGroupRef.current = globeGroup;

    const globeRadius = 1.6;

    // Earth Sphere
    const earthGeometry = new THREE.SphereGeometry(globeRadius, 64, 64);
    const earthTexture = createProceduralEarthTexture();
    const earthMaterial = new THREE.MeshStandardMaterial({
      map: earthTexture,
      roughness: 0.7,
      metalness: 0.1,
    });
    const earthMesh = new THREE.Mesh(earthGeometry, earthMaterial);
    globeGroup.add(earthMesh);

    // Subtle atmospheric outer glow sphere
    const atmosphereGeometry = new THREE.SphereGeometry(globeRadius * 1.025, 48, 48);
    const atmosphereMaterial = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.12,
      wireframe: false,
    });
    const atmosphereMesh = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
    globeGroup.add(atmosphereMesh);

    // Outer faint aura
    const haloGeometry = new THREE.SphereGeometry(globeRadius * 1.12, 32, 32);
    const haloMaterial = new THREE.MeshBasicMaterial({
      color: 0xd49a3d,
      transparent: true,
      opacity: 0.05,
      side: THREE.BackSide,
    });
    const haloMesh = new THREE.Mesh(haloGeometry, haloMaterial);
    globeGroup.add(haloMesh);

    // 6. Markers Group
    const markersGroup = new THREE.Group();
    globeGroup.add(markersGroup);
    markersGroupRef.current = markersGroup;

    // 7. Arcs Group
    const arcsGroup = new THREE.Group();
    globeGroup.add(arcsGroup);
    arcsGroupRef.current = arcsGroup;

    // Clean up mapping
    interactiveMeshesRef.current.clear();

    // Populate 3D Markers
    filteredNodes.forEach((node) => {
      const pos = latLngToVector3(node.lat, node.lng, globeRadius);
      const isHq = node.type === 'headquarters';

      // Marker Color matching EAI 4 canonical pillars
      let nodeColor = 0xd49a3d; // Warm Gold (Policy Reform & Advocacy)
      if (node.pillar === 'Education') nodeColor = 0x2563eb; // Royal Blue
      else if (node.pillar === 'Social Equality & Justice') nodeColor = 0xe11d48; // Crimson Rose
      else if (node.pillar === 'AI & Emerging Technology') nodeColor = 0x8b5cf6; // Purple
      else if (node.pillar === 'Policy Reform & Advocacy') nodeColor = 0xd49a3d; // Gold

      // Pin base sphere
      const markerGeom = new THREE.SphereGeometry(isHq ? 0.048 : 0.035, 16, 16);
      const markerMat = new THREE.MeshBasicMaterial({ color: nodeColor });
      const markerMesh = new THREE.Mesh(markerGeom, markerMat);
      markerMesh.position.copy(pos);
      markerMesh.userData = { nodeId: node.id };
      markersGroup.add(markerMesh);

      // Register interactive mesh for raycasting
      interactiveMeshesRef.current.set(markerMesh, node);

      // Light beam projecting outward from node
      const normal = pos.clone().normalize();
      const beamHeight = isHq ? 0.22 : 0.14;
      const beamGeom = new THREE.CylinderGeometry(0.006, 0.012, beamHeight, 8);
      const beamMat = new THREE.MeshBasicMaterial({
        color: nodeColor,
        transparent: true,
        opacity: isHq ? 0.85 : 0.65,
      });
      const beamMesh = new THREE.Mesh(beamGeom, beamMat);
      beamMesh.position.copy(pos.clone().add(normal.clone().multiplyScalar(beamHeight / 2)));
      beamMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
      markersGroup.add(beamMesh);

      // Top glowing beacon
      const beaconGeom = new THREE.SphereGeometry(isHq ? 0.024 : 0.018, 12, 12);
      const beaconMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const beaconMesh = new THREE.Mesh(beaconGeom, beaconMat);
      beaconMesh.position.copy(pos.clone().add(normal.clone().multiplyScalar(beamHeight)));
      markersGroup.add(beaconMesh);

      // Register beacon mesh for raycasting as well
      interactiveMeshesRef.current.set(beaconMesh, node);
    });

    // Populate Connection Arcs
    SPATIAL_ARCS.forEach((arc) => {
      const fromNode = EAI_REGIONAL_NODES.find((n) => n.id === arc.fromId);
      const toNode = EAI_REGIONAL_NODES.find((n) => n.id === arc.toId);
      if (!fromNode || !toNode) return;

      const p1 = latLngToVector3(fromNode.lat, fromNode.lng, globeRadius);
      const p2 = latLngToVector3(toNode.lat, toNode.lng, globeRadius);

      // Compute elevated control point for smooth curve
      const midPoint = p1.clone().add(p2).multiplyScalar(0.5);
      const distance = p1.distanceTo(p2);
      const elevation = globeRadius + distance * 0.28;
      const controlPoint = midPoint.normalize().multiplyScalar(elevation);

      const curve = new THREE.QuadraticBezierCurve3(p1, controlPoint, p2);
      const points = curve.getPoints(36);
      const arcGeom = new THREE.BufferGeometry().setFromPoints(points);

      const isHqArc = arc.fromId === 'node-accra-hq';
      const arcMat = new THREE.LineBasicMaterial({
        color: isHqArc ? 0xd49a3d : 0x38bdf8,
        transparent: true,
        opacity: isHqArc ? 0.65 : 0.4,
      });

      const arcLine = new THREE.Line(arcGeom, arcMat);
      arcsGroup.add(arcLine);
    });

    // Resize Observer
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: newW, height: newH } = entry.contentRect;
        if (newW > 0 && newH > 0 && cameraRef.current && rendererRef.current) {
          cameraRef.current.aspect = newW / newH;
          cameraRef.current.updateProjectionMatrix();
          rendererRef.current.setSize(newW, newH);
        }
      }
    });
    resizeObserver.observe(container);

    // Pointer Event Handlers
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      isDraggingRef.current = true;
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      previousPointerPositionRef.current = { x: clientX, y: clientY };
      rotationVelocityRef.current = { x: 0, y: 0 };
    };

    const onPointerMove = (e: MouseEvent | TouchEvent) => {
      const rect = canvas.getBoundingClientRect();
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

      // Update normalized mouse coordinates for raycasting
      mousePosRef.current.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      mousePosRef.current.y = -((clientY - rect.top) / rect.height) * 2 + 1;

      // Handle drag rotation
      if (isDraggingRef.current && globeGroupRef.current) {
        const deltaX = clientX - previousPointerPositionRef.current.x;
        const deltaY = clientY - previousPointerPositionRef.current.y;

        const sensitivity = 0.005;
        rotationVelocityRef.current = {
          x: deltaY * sensitivity,
          y: deltaX * sensitivity,
        };

        targetRotationRef.current.x += rotationVelocityRef.current.x;
        targetRotationRef.current.y += rotationVelocityRef.current.y;

        // Clamp latitude rotation to avoid flipping upside down
        targetRotationRef.current.x = Math.max(
          -Math.PI / 2.5,
          Math.min(Math.PI / 2.5, targetRotationRef.current.x)
        );

        previousPointerPositionRef.current = { x: clientX, y: clientY };
      }
    };

    const onPointerUp = () => {
      isDraggingRef.current = false;
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const zoomSpeed = 0.002;
      targetCameraDistanceRef.current = Math.max(
        2.8,
        Math.min(7.5, targetCameraDistanceRef.current + e.deltaY * zoomSpeed)
      );
    };

    // Canvas click selection
    const onClick = (e: MouseEvent) => {
      if (!cameraRef.current || !globeGroupRef.current) return;
      const rect = canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycasterRef.current.setFromCamera(new THREE.Vector2(x, y), cameraRef.current);
      const meshes = Array.from(interactiveMeshesRef.current.keys());
      const intersects = raycasterRef.current.intersectObjects(meshes, false);

      if (intersects.length > 0) {
        const hitMesh = intersects[0].object;
        const matchedNode = interactiveMeshesRef.current.get(hitMesh);
        if (matchedNode) {
          handleNodeSelect(matchedNode);
        }
      }
    };

    canvas.addEventListener('mousedown', onPointerDown);
    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', onPointerUp);
    canvas.addEventListener('touchstart', onPointerDown, { passive: true });
    window.addEventListener('touchmove', onPointerMove, { passive: true });
    window.addEventListener('touchend', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('click', onClick);

    // Accessible Keyboard Navigation
    const onKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') return;

      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        targetRotationRef.current.y -= 0.12;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        targetRotationRef.current.y += 0.12;
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        targetRotationRef.current.x = Math.max(-1.1, targetRotationRef.current.x - 0.08);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        targetRotationRef.current.x = Math.min(1.1, targetRotationRef.current.x + 0.08);
      } else if (e.key === '+' || e.key === '=') {
        targetCameraDistanceRef.current = Math.max(2.8, targetCameraDistanceRef.current - 0.4);
      } else if (e.key === '-' || e.key === '_') {
        targetCameraDistanceRef.current = Math.min(7.5, targetCameraDistanceRef.current + 0.4);
      } else if (e.key === 'r' || e.key === 'R') {
        targetRotationRef.current = { x: 0.12, y: -0.15 };
        targetCameraDistanceRef.current = compact ? 5.2 : 4.4;
      } else if (e.key === 'Escape') {
        setSelectedNode(null);
        setShowProvenanceModal(false);
      } else if (e.key === ' ') {
        e.preventDefault();
        setAutoRotate((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    // Animation & Render Loop
    let lastTime = performance.now();
    const renderLoop = (currentTime: number) => {
      animFrameIdRef.current = requestAnimationFrame(renderLoop);

      const deltaTime = (currentTime - lastTime) / 1000;
      lastTime = currentTime;

      if (!globeGroupRef.current || !cameraRef.current || !rendererRef.current) return;

      // Auto rotation when not dragging
      if (autoRotate && !isDraggingRef.current) {
        targetRotationRef.current.y += 0.0025;
      }

      // Smooth damping interpolation
      globeGroupRef.current.rotation.x +=
        (targetRotationRef.current.x - globeGroupRef.current.rotation.x) * 0.1;
      globeGroupRef.current.rotation.y +=
        (targetRotationRef.current.y - globeGroupRef.current.rotation.y) * 0.1;

      // Smooth camera distance interpolation
      cameraDistanceRef.current +=
        (targetCameraDistanceRef.current - cameraDistanceRef.current) * 0.1;
      cameraRef.current.position.z = cameraDistanceRef.current;

      // Atmospheric pulsating
      if (atmosphereMesh && showAtmosphere) {
        atmosphereMesh.rotation.y += 0.001;
      }

      // Raycasting for hover tooltip
      raycasterRef.current.setFromCamera(mousePosRef.current, cameraRef.current);
      const meshes = Array.from(interactiveMeshesRef.current.keys());
      const intersects = raycasterRef.current.intersectObjects(meshes, false);

      if (intersects.length > 0 && !isDraggingRef.current) {
        const hitMesh = intersects[0].object;
        const matchedNode = interactiveMeshesRef.current.get(hitMesh);
        if (matchedNode) {
          setHoveredNode(matchedNode);
          canvas.style.cursor = 'pointer';

          // Project 3D coordinate to screen coordinates for tooltip
          const pos3D = hitMesh.getWorldPosition(new THREE.Vector3());
          pos3D.project(cameraRef.current);
          const rect = canvas.getBoundingClientRect();
          const screenX = ((pos3D.x + 1) * rect.width) / 2;
          const screenY = ((-pos3D.y + 1) * rect.height) / 2;
          setTooltipPos({ x: screenX, y: screenY });
        }
      } else {
        setHoveredNode(null);
        canvas.style.cursor = isDraggingRef.current ? 'grabbing' : 'grab';
      }

      rendererRef.current.render(scene, cameraRef.current);
    };

    animFrameIdRef.current = requestAnimationFrame(renderLoop);

    // Clean up on unmount
    return () => {
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
      resizeObserver.disconnect();
      canvas.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('mouseup', onPointerUp);
      canvas.removeEventListener('touchstart', onPointerDown);
      window.removeEventListener('touchmove', onPointerMove);
      window.removeEventListener('touchend', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('click', onClick);
      window.removeEventListener('keydown', onKeyDown);

      // Dispose Three.js objects
      earthGeometry.dispose();
      earthMaterial.dispose();
      earthTexture.dispose();
      atmosphereGeometry.dispose();
      atmosphereMaterial.dispose();
      haloGeometry.dispose();
      haloMaterial.dispose();
      renderer.dispose();
    };
  }, [webGLAvailable, filteredNodes, showAtmosphere, autoRotate, handleNodeSelect]);

  // If WebGL is unavailable, render the robust 2D SVG/Canvas fallback
  if (!webGLAvailable) {
    return (
      <SpatialMap2DFallback
        onSelectNode={handleNodeSelect}
        selectedNode={selectedNode}
        activePillarFilter={activePillarFilter}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative w-full rounded-2xl overflow-hidden bg-gradient-to-b from-slate-950 via-[#0A1626] to-[#070D18] border border-slate-800 shadow-2xl transition-all ${
        isFullscreen
          ? 'fixed inset-0 z-50 rounded-none h-screen w-screen'
          : compact
          ? 'h-[420px]'
          : 'h-[620px] lg:h-[700px]'
      }`}
    >
      {/* 3D Canvas */}
      <canvas
        ref={canvasRef}
        className="w-full h-full block cursor-grab active:cursor-grabbing focus:outline-none"
      />

      {/* Top Left: Operational HUD Header */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-2 max-w-sm pointer-events-none">
        <div className="bg-slate-900/90 backdrop-blur-md px-3.5 py-2.5 rounded-xl border border-slate-800 shadow-lg pointer-events-auto">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span className="font-serif font-bold text-xs text-white">
              EAI Spatial Intelligence Sphere
            </span>
            <span className="text-[10px] font-mono text-[#D49A3D] bg-[#D49A3D]/10 px-1.5 py-0.5 rounded border border-[#D49A3D]/30">
              WebGL 3D
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1 leading-snug">
            Interactive visualization of EAI research clusters, field evidence circuits, and Pan-African statutory partnerships.
          </p>
        </div>

        {/* Real-time KPI Badges */}
        <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
          <div className="bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-lg border border-slate-800 text-[10px] text-slate-300 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D49A3D]" />
            <span>Monitored Clusters: <strong className="text-white font-mono">{pillarStats.totalNodes}</strong></span>
          </div>
          <div className="bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-lg border border-slate-800 text-[10px] text-slate-300 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>Verified Evidence: <strong className="text-white font-mono">{pillarStats.totalEvidence}</strong></span>
          </div>
          <div className="bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-lg border border-slate-800 text-[10px] text-slate-300 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
            <span>School Circuits: <strong className="text-white font-mono">{pillarStats.totalCircuits}</strong></span>
          </div>
        </div>
      </div>

      {/* Top Right: Interactive Controls */}
      <div className="absolute top-4 right-4 z-10 flex items-center gap-2 pointer-events-auto">
        {/* Auto Rotate Toggle */}
        <button
          type="button"
          onClick={() => setAutoRotate(!autoRotate)}
          className={`p-2 rounded-xl border backdrop-blur-md transition-all shadow-md ${
            autoRotate
              ? 'bg-[#D49A3D]/20 border-[#D49A3D] text-[#D49A3D]'
              : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:text-white'
          }`}
          title={autoRotate ? 'Pause Rotation' : 'Auto Rotate'}
        >
          {autoRotate ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </button>

        {/* Zoom Controls */}
        <div className="flex items-center bg-slate-900/80 backdrop-blur-md rounded-xl border border-slate-800 p-0.5">
          <button
            type="button"
            onClick={handleZoomIn}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800/80 transition-colors"
            title="Zoom In"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800/80 transition-colors"
            title="Zoom Out"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
        </div>

        {/* Reset View Button */}
        <button
          type="button"
          onClick={handleResetCamera}
          className="p-2 bg-slate-900/80 backdrop-blur-md border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white rounded-xl shadow-md transition-colors"
          title="Reset View to Ghana HQ"
        >
          <RotateCcw className="h-4 w-4" />
        </button>

        {/* Provenance & Integrity Audit */}
        <button
          type="button"
          onClick={() => setShowProvenanceModal(true)}
          className="p-2 bg-slate-900/80 backdrop-blur-md border border-slate-800 hover:border-emerald-500/50 text-emerald-400 hover:text-emerald-300 rounded-xl shadow-md transition-colors"
          title="Data Provenance & Spatial Integrity Audit"
        >
          <ShieldCheck className="h-4 w-4" />
        </button>

        {/* Fullscreen Toggle */}
        <button
          type="button"
          onClick={() => setIsFullscreen(!isFullscreen)}
          className="p-2 bg-slate-900/80 backdrop-blur-md border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white rounded-xl shadow-md transition-colors"
          title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
        >
          {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </button>
      </div>

      {/* Bottom Center: Strategic Pillar Filter Pills */}
      <div className="absolute bottom-4 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-900/90 backdrop-blur-md p-1.5 rounded-xl border border-slate-800 shadow-xl pointer-events-auto max-w-full overflow-x-auto">
          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider px-2 font-bold hidden sm:inline">
            Filter:
          </span>
          <button
            type="button"
            onClick={() => setActivePillarFilter('ALL')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
              activePillarFilter === 'ALL'
                ? 'bg-[#D49A3D] text-slate-950 shadow-xs'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            All Clusters ({EAI_REGIONAL_NODES.length})
          </button>

          {STRATEGIC_PILLARS.map((pillar) => {
            const isSelected = activePillarFilter === pillar.id;
            return (
              <button
                key={pillar.id}
                type="button"
                onClick={() => setActivePillarFilter(pillar.id)}
                className={`px-2 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-slate-100 text-slate-900 shadow-xs'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                {pillar.shortName}
              </button>
            );
          })}
        </div>

        {/* Rotation Hint */}
        <div className="hidden md:flex items-center gap-1.5 text-[10px] font-mono text-slate-500 bg-slate-950/60 px-3 py-1.5 rounded-lg border border-slate-900 pointer-events-auto">
          <Compass className="h-3 w-3 text-slate-400" />
          <span>Drag to rotate • Scroll to zoom • Click node to inspect</span>
        </div>
      </div>

      {/* Hover Tooltip Follower */}
      {hoveredNode && !selectedNode && (
        <div
          className="absolute z-30 pointer-events-none -translate-x-1/2 -translate-y-full mb-3"
          style={{ left: `${tooltipPos.x}px`, top: `${tooltipPos.y}px` }}
        >
          <div className="bg-slate-900/95 backdrop-blur-md border border-[#D49A3D]/70 px-3 py-2 rounded-xl shadow-2xl text-xs text-slate-100 min-w-[200px] space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-amber-400 flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5" />
                {hoveredNode.name}
              </span>
              <span
                className={`text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded ${
                  hoveredNode.policyAlertLevel === 'critical'
                    ? 'bg-rose-950 text-rose-300 border border-rose-800'
                    : hoveredNode.policyAlertLevel === 'elevated'
                    ? 'bg-amber-950 text-amber-300 border border-amber-800'
                    : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                }`}
              >
                {hoveredNode.policyAlertLevel}
              </span>
            </div>
            <div className="text-[11px] text-slate-300">
              {hoveredNode.region}, {hoveredNode.country}
            </div>
            <div className="text-[9px] font-mono text-amber-300/90 font-medium">
              {hoveredNode.provenanceLabel}
            </div>
            <div className="text-[10px] text-slate-400 border-t border-slate-800 pt-1 flex justify-between">
              <span>Evidence: <strong className="text-white">{hoveredNode.activeEvidenceCount}</strong></span>
              <span>Circuits: <strong className="text-white">{hoveredNode.monitoredInstitutionsCount}</strong></span>
            </div>
          </div>
        </div>
      )}

      {/* Selected Node Detailed Inspection Card (Bottom Right / Side Sheet) */}
      {selectedNode && (
        <div className="absolute right-4 bottom-16 sm:bottom-4 z-20 w-80 sm:w-96 max-w-[calc(100vw-2rem)] bg-slate-900/95 backdrop-blur-xl border border-slate-700/80 rounded-2xl shadow-2xl p-4 text-slate-200 transition-all animate-in fade-in slide-in-from-right-4">
          <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span
                  className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded font-bold ${
                    selectedNode.type === 'headquarters'
                      ? 'bg-[#D49A3D]/20 text-[#D49A3D] border border-[#D49A3D]/40'
                      : selectedNode.type === 'external_benchmark'
                      ? 'bg-blue-950 text-blue-300 border border-blue-800'
                      : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                  }`}
                >
                  {selectedNode.type === 'headquarters'
                    ? 'Operating HQ'
                    : selectedNode.type === 'external_benchmark'
                    ? 'External Benchmark'
                    : 'Field Study Circuit'}
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  {selectedNode.region}, {selectedNode.country}
                </span>
              </div>
              <h3 className="font-serif font-bold text-base text-white">
                {selectedNode.name}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setSelectedNode(null)}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              title="Close Panel"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Details Body */}
          <div className="py-3 space-y-3 text-xs">
            {/* Provenance Classification Badge */}
            <div className="bg-slate-950/80 p-2.5 rounded-xl border border-slate-800/80 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 font-bold flex items-center gap-1.5">
                  <ShieldCheck className="h-3 w-3 text-emerald-400" />
                  Provenance Classification
                </span>
                <span className="text-[9px] font-mono text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded">
                  {selectedNode.provenance.replace(/_/g, ' ')}
                </span>
              </div>
              <div className="text-[11px] font-semibold text-slate-200">
                {selectedNode.provenanceLabel}
              </div>
              <p className="text-[10px] text-slate-400 leading-snug">
                {selectedNode.provenanceNote}
              </p>
            </div>

            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold block mb-1">
                Pillar Mandate:
              </span>
              <p className="text-slate-300 leading-snug font-medium">
                {selectedNode.primaryFocus}
              </p>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80">
              {selectedNode.summary}
            </p>

            {/* Statutory Grounding */}
            <div className="text-[10px] text-slate-400 flex items-start gap-1.5 border-t border-slate-800/60 pt-2">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                <strong>Statutory:</strong> {selectedNode.statutoryGrounding}
              </span>
            </div>

            {/* Node Metrics Grid */}
            <div className="grid grid-cols-3 gap-2 border-t border-slate-800/60 pt-2">
              {selectedNode.keyMetrics.map((km, idx) => (
                <div key={idx} className="bg-slate-950/40 p-2 rounded-lg border border-slate-800/40 text-center">
                  <div className="text-[10px] text-slate-400 truncate">{km.label}</div>
                  <div className="text-xs font-mono font-bold text-[#D49A3D] mt-0.5">{km.value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
            <span className="text-[10px] font-mono text-slate-400">
              Attribution: <strong className="text-slate-300">{selectedNode.researchTeamAttribution}</strong>
            </span>
            {onNavigateToEvidence && (
              <button
                type="button"
                onClick={() => onNavigateToEvidence(selectedNode)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D49A3D] hover:bg-[#C28B32] text-slate-950 text-xs font-bold transition-colors shadow-xs"
              >
                <span>Explore Evidence</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Spatial Data Provenance & Integrity Statement Modal */}
      {showProvenanceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl max-w-xl w-full p-6 space-y-4 text-slate-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-amber-400">
                <ShieldCheck className="h-5 w-5 text-emerald-400" />
                <h3 className="font-serif font-bold text-base text-white">
                  {SPATIAL_DATA_INTEGRITY_STATEMENT.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowProvenanceModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs leading-relaxed">
              <div className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                <div className="font-bold text-amber-300 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#D49A3D]" />
                  Verified Operating Location (Headquarters)
                </div>
                <p className="text-slate-300">
                  {SPATIAL_DATA_INTEGRITY_STATEMENT.headquarters}
                </p>
              </div>

              <div className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                <div className="font-bold text-emerald-300 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  Field Research Circuits & Observatories
                </div>
                <p className="text-slate-300">
                  {SPATIAL_DATA_INTEGRITY_STATEMENT.fieldCircuits}
                </p>
              </div>

              <div className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                <div className="font-bold text-blue-300 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-blue-500" />
                  Documented Multilateral Frameworks & Benchmarks
                </div>
                <p className="text-slate-300">
                  {SPATIAL_DATA_INTEGRITY_STATEMENT.continentalPartners}
                </p>
              </div>

              <div className="text-[11px] text-slate-400 border-t border-slate-800 pt-2 flex items-center justify-between">
                <span>Verification Audit Cycle: {SPATIAL_DATA_INTEGRITY_STATEMENT.lastVerified}</span>
                <span className="text-emerald-400 font-mono flex items-center gap-1">
                  <ShieldCheck className="h-3 w-3" />
                  Zero Fabricated Locations
                </span>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setShowProvenanceModal(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition-colors"
              >
                Close Audit Inspection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InteractiveResearchGlobe;
