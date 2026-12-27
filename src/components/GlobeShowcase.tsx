import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  geoDistance,
  geoGraticule10,
  geoOrthographic,
  geoPath,
  type GeoPermissibleObjects,
} from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import worldData from 'world-atlas/countries-110m.json';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, MapPin, Sparkles, Video } from 'lucide-react';
import type { Participant } from '../types/participant';
import { buildGeoHubs, type GeoHub } from '../data/cityCoordinates';
import { PortraitImage } from './PortraitImage';

interface GlobeShowcaseProps {
  participants: Participant[];
  totalCountries: number;
  onSelectParticipant: (participant: Participant) => void;
  onOpenCatalog: (country?: string) => void;
}

interface ProjectedPin {
  hub: GeoHub;
  x: number;
  y: number;
  visible: boolean;
}

interface ExpandedPersonPin {
  key: string;
  hubId: string;
  person: Participant;
  anchorX: number;
  anchorY: number;
  x: number;
  y: number;
  isSpiderfied: boolean;
  isSelectedHub: boolean;
}

const EXPAND_ZOOM = 2.15;

// Connection arcs between key Casting Bridge hubs
const HUB_CONNECTIONS: [string, string][] = [
  ['London, UK', 'Paris, France'],
  ['London, UK', 'Los Angeles, USA'],
  ['London, UK', 'Dublin, Ireland'],
  ['Paris, France', 'Berlin, Germany'],
  ['Paris, France', 'Barcelona, Spain'],
  ['Berlin, Germany', 'Belgrade, Serbia'],
  ['Berlin, Germany', 'Tallinn, Estonia'],
  ['Berlin, Germany', 'Oslo, Norway'],
  ['Tallinn, Estonia', 'Helsinki, Finland'],
  ['Tallinn, Estonia', 'Moscow, Russia'],
  ['Berlin, Germany', 'Meppel, Netherlands'],
];

function pluralEn(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function GlobeShowcase({
  participants,
  totalCountries,
  onSelectParticipant,
  onOpenCatalog,
}: GlobeShowcaseProps) {
  const hubs = useMemo(() => buildGeoHubs(participants), [participants]);

  const [selectedHubId, setSelectedHubId] = useState<string | null>(null);
  const [hoveredHubId, setHoveredHubId] = useState<string | null>(null);
  const [isDraggingUI, setIsDraggingUI] = useState(false);
  const [zoomDisplay, setZoomDisplay] = useState(1.15);
  const [pins, setPins] = useState<ProjectedPin[]>([]);
  const [stageSize, setStageSize] = useState({ width: 720, height: 550 });

  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const viewRef = useRef({
    rotLon: -14,
    rotLat: -48,
    targetLon: -14,
    targetLat: -48,
    zoom: 1.15,
    targetZoom: 1.15,
    velLon: 0,
    velLat: 0,
    autoRotate: true,
    isDragging: false,
    dragDistance: 0,
    lastX: 0,
    lastY: 0,
    animatingToTarget: false,
  });

  const hoveredRef = useRef(hoveredHubId);
  hoveredRef.current = hoveredHubId;

  // Pre-decode TopoJSON once
  const geoAssets = useMemo(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const topo = worldData as any;
    const land = feature(topo, topo.objects.land);
    const borders = mesh(topo, topo.objects.countries, (a, b) => a !== b);
    const graticule = geoGraticule10();

    const hubByLabel = new Map(hubs.map((h) => [h.label, h]));
    const arcs = HUB_CONNECTIONS.map(([a, b]) => {
      const ha = hubByLabel.get(a);
      const hb = hubByLabel.get(b);
      if (!ha || !hb) return null;
      return {
        type: 'LineString' as const,
        coordinates: [
          [ha.lng, ha.lat],
          [hb.lng, hb.lat],
        ],
      };
    }).filter(Boolean);

    return { land, borders, graticule, arcs };
  }, [hubs]);

  const selectedHub = useMemo(
    () => hubs.find((h) => h.id === selectedHubId) || null,
    [hubs, selectedHubId]
  );

  const flyToHub = useCallback((hub: GeoHub) => {
    setSelectedHubId(hub.id);
    const v = viewRef.current;
    v.autoRotate = false;
    v.velLon = 0;
    v.velLat = 0;
    v.targetLon = -hub.lng;
    v.targetLat = -hub.lat;
    v.targetZoom = Math.max(v.targetZoom, 3.15);
    v.animatingToTarget = true;
  }, []);

  const handleResetView = useCallback(() => {
    setSelectedHubId(null);
    const v = viewRef.current;
    v.velLon = 0;
    v.velLat = 0;
    v.targetLon = -14;
    v.targetLat = -48;
    v.targetZoom = 1.15;
    v.animatingToTarget = true;
    v.autoRotate = true;
  }, []);

  // Main 60fps canvas render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    let rafId = 0;
    let width = stage.clientWidth || 720;
    let height = stage.clientHeight || 550;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      if (!stage || !canvas) return;
      width = stage.clientWidth || 720;
      height = stage.clientHeight || 550;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      setStageSize({ width, height });
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(stage);

    let frameCounter = 0;

    const render = () => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const v = viewRef.current;

      if (v.autoRotate && !v.isDragging && !v.animatingToTarget && !hoveredRef.current) {
        v.rotLon -= 0.14;
        v.targetLon = v.rotLon;
      }

      // Smooth release inertia after dragging
      if (!v.isDragging && !v.animatingToTarget && (Math.abs(v.velLon) > 0.01 || Math.abs(v.velLat) > 0.01)) {
        v.rotLon += v.velLon;
        v.rotLat = Math.max(-75, Math.min(75, v.rotLat + v.velLat));
        v.targetLon = v.rotLon;
        v.targetLat = v.rotLat;
        v.velLon *= 0.91;
        v.velLat *= 0.91;
      }

      // Smooth target interpolation (flyToHub / wheel zoom)
      if (v.animatingToTarget && !v.isDragging) {
        let dLon = ((v.targetLon - v.rotLon + 540) % 360) - 180;
        if (Number.isNaN(dLon)) dLon = 0;
        const dLat = v.targetLat - v.rotLat;
        const dZoom = v.targetZoom - v.zoom;

        v.rotLon += dLon * 0.12;
        v.rotLat += dLat * 0.12;
        v.zoom += dZoom * 0.14;

        if (Math.abs(dLon) < 0.08 && Math.abs(dLat) < 0.08 && Math.abs(dZoom) < 0.005) {
          v.rotLon = v.targetLon;
          v.rotLat = v.targetLat;
          v.zoom = v.targetZoom;
          v.animatingToTarget = false;
        }
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const baseRadius = Math.min(width, height) * 0.39;
      const r = baseRadius * v.zoom;
      const projection = geoOrthographic()
        .scale(r)
        .translate([cx, cy])
        .rotate([v.rotLon, v.rotLat, 0])
        .clipAngle(90);

      const pathGen = geoPath(projection, ctx);

      // Soft pale halo
      const halo = ctx.createRadialGradient(cx, cy, r * 0.88, cx, cy, r * 1.14);
      halo.addColorStop(0, 'rgba(229, 7, 76, 0.09)');
      halo.addColorStop(0.55, 'rgba(44, 40, 38, 0.05)');
      halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.14, 0, Math.PI * 2);
      ctx.fill();

      // Light porcelain sphere (same in light and dark site theme)
      const sphereGrad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.08, cx, cy, r);
      sphereGrad.addColorStop(0, '#FFFFFF');
      sphereGrad.addColorStop(0.68, '#F3F4F6');
      sphereGrad.addColorStop(1, '#E2E5EA');

      ctx.beginPath();
      pathGen({ type: 'Sphere' });
      ctx.fillStyle = sphereGrad;
      ctx.fill();

      // Graticule lines
      ctx.beginPath();
      pathGen(geoAssets.graticule as GeoPermissibleObjects);
      ctx.strokeStyle = 'rgba(44, 40, 38, 0.065)';
      ctx.lineWidth = 0.75;
      ctx.stroke();

      // Landmasses
      ctx.beginPath();
      pathGen(geoAssets.land as GeoPermissibleObjects);
      ctx.fillStyle = '#D4D7DC';
      ctx.fill();
      ctx.strokeStyle = '#9EA4AE';
      ctx.lineWidth = 0.85;
      ctx.stroke();

      // Country borders
      ctx.beginPath();
      pathGen(geoAssets.borders as GeoPermissibleObjects);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 0.7;
      ctx.stroke();

      // Connection arcs
      ctx.save();
      ctx.strokeStyle = 'rgba(229, 7, 76, 0.42)';
      ctx.lineWidth = 1.25;
      ctx.setLineDash([4, 4]);
      for (const arc of geoAssets.arcs) {
        if (!arc) continue;
        ctx.beginPath();
        pathGen(arc as GeoPermissibleObjects);
        ctx.stroke();
      }
      ctx.restore();

      // Outer rim
      ctx.beginPath();
      pathGen({ type: 'Sphere' });
      ctx.strokeStyle = 'rgba(44, 40, 38, 0.16)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.restore();

      frameCounter++;
      const hasInertia =
        !v.isDragging &&
        !v.animatingToTarget &&
        (Math.abs(v.velLon) > 0.01 || Math.abs(v.velLat) > 0.01);

      if (frameCounter % 2 === 0 || v.isDragging || v.animatingToTarget || hasInertia) {
        const centerGeo: [number, number] = [-v.rotLon, -v.rotLat];
        const nextPins: ProjectedPin[] = hubs.map((hub) => {
          const angularDist = geoDistance([hub.lng, hub.lat], centerGeo);
          const visible = angularDist < Math.PI / 2 - 0.05;
          const pt = projection([hub.lng, hub.lat]);
          if (!pt) return { hub, x: -999, y: -999, visible: false };
          const inBounds =
            pt[0] >= -24 && pt[0] <= width + 24 && pt[1] >= -24 && pt[1] <= height + 24;
          return {
            hub,
            x: pt[0],
            y: pt[1],
            visible: visible && inBounds,
          };
        });
        setPins(nextPins);
        setZoomDisplay(Number(v.zoom.toFixed(1)));
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [geoAssets, hubs]);

  // Rock-solid global mouse + touch drag listeners so spinning never stalls or drops
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const startDrag = (clientX: number, clientY: number) => {
      const v = viewRef.current;
      v.isDragging = true;
      v.dragDistance = 0;
      v.animatingToTarget = false;
      v.autoRotate = false;
      v.velLon = 0;
      v.velLat = 0;
      v.lastX = clientX;
      v.lastY = clientY;
      setIsDraggingUI(true);
    };

    const moveDrag = (clientX: number, clientY: number) => {
      const v = viewRef.current;
      if (!v.isDragging) return;
      const dx = clientX - v.lastX;
      const dy = clientY - v.lastY;
      v.dragDistance += Math.hypot(dx, dy);
      v.lastX = clientX;
      v.lastY = clientY;

      const sensitivity = 0.36 / Math.sqrt(v.zoom);
      const dLon = dx * sensitivity;
      const dLat = -dy * sensitivity;

      v.rotLon += dLon;
      v.rotLat = Math.max(-75, Math.min(75, v.rotLat + dLat));
      v.targetLon = v.rotLon;
      v.targetLat = v.rotLat;
      v.velLon = dLon * 0.7;
      v.velLat = dLat * 0.7;

      // If user drags significantly across zoomed globe, let nearest city auto-expand
      if (v.dragDistance > 28 && v.zoom >= EXPAND_ZOOM) {
        setSelectedHubId(null);
      }
    };

    const endDrag = () => {
      const v = viewRef.current;
      if (!v.isDragging) return;
      v.isDragging = false;
      setIsDraggingUI(false);
    };

    const onMouseDown = (e: MouseEvent) => {
      if (e.button !== 0) return;
      startDrag(e.clientX, e.clientY);
    };
    const onMouseMove = (e: MouseEvent) => moveDrag(e.clientX, e.clientY);
    const onMouseUp = () => endDrag();

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      startDrag(e.touches[0].clientX, e.touches[0].clientY);
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!viewRef.current.isDragging || e.touches.length !== 1) return;
      e.preventDefault();
      moveDrag(e.touches[0].clientX, e.touches[0].clientY);
    };
    const onTouchEnd = () => endDrag();

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const v = viewRef.current;
      v.autoRotate = false;
      v.velLon = 0;
      v.velLat = 0;
      const factor = e.deltaY < 0 ? 1.18 : 0.85;
      v.targetZoom = Math.min(6.0, Math.max(0.9, v.targetZoom * factor));
      v.animatingToTarget = true;
    };

    const onDblClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest('button')) return;
      const v = viewRef.current;
      v.autoRotate = false;
      v.targetZoom = v.zoom >= EXPAND_ZOOM ? 1.15 : 2.8;
      v.animatingToTarget = true;
    };

    stage.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    stage.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd);

    stage.addEventListener('wheel', onWheel, { passive: false });
    stage.addEventListener('dblclick', onDblClick);

    return () => {
      stage.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);

      stage.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);

      stage.removeEventListener('wheel', onWheel);
      stage.removeEventListener('dblclick', onDblClick);
    };
  }, []);

  const isExpandedMode = zoomDisplay >= EXPAND_ZOOM;

  // Choose the single focused hub to expand at zoom >= EXPAND_ZOOM so neighboring cities stay clean
  const expandedHubId = useMemo<string | null>(() => {
    if (!isExpandedMode) return null;
    const visiblePins = pins.filter((p) => p.visible);
    if (!visiblePins.length) return null;

    if (selectedHubId && visiblePins.some((p) => p.hub.id === selectedHubId)) {
      return selectedHubId;
    }

    const cx = stageSize.width / 2;
    const cy = stageSize.height / 2;
    let best = visiblePins[0];
    let bestDist = Infinity;
    for (const p of visiblePins) {
      const dist = (p.x - cx) ** 2 + (p.y - cy) ** 2;
      if (dist < bestDist) {
        bestDist = dist;
        best = p;
      }
    }
    return best.hub.id;
  }, [isExpandedMode, pins, selectedHubId, stageSize.width, stageSize.height]);

  // Compute spiderfied individual participant pins ONLY for expandedHubId
  const expandedPersons = useMemo<ExpandedPersonPin[]>(() => {
    if (!isExpandedMode || !expandedHubId) return [];
    const targetPin = pins.find((p) => p.visible && p.hub.id === expandedHubId);
    if (!targetPin) return [];

    const { hub, x, y } = targetPin;
    const count = hub.participants.length;
    const isSelectedHub = hub.id === selectedHubId;
    const clampX = (px: number) => Math.max(96, Math.min(stageSize.width - 96, px));
    const clampY = (py: number) => Math.max(44, Math.min(stageSize.height - 44, py));

    if (count === 1) {
      return [
        {
          key: `${hub.id}-${hub.participants[0].id}`,
          hubId: hub.id,
          person: hub.participants[0],
          anchorX: x,
          anchorY: y,
          x: clampX(x),
          y: clampY(y),
          isSpiderfied: false,
          isSelectedHub: true,
        },
      ];
    }

    const rx = Math.min(165, 114 + count * 8);
    const ry = Math.min(130, 78 + count * 8);
    return hub.participants.map((person, idx) => {
      const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / count;
      return {
        key: `${hub.id}-${person.id}`,
        hubId: hub.id,
        person,
        anchorX: x,
        anchorY: y,
        x: clampX(x + Math.cos(angle) * rx),
        y: clampY(y + Math.sin(angle) * ry),
        isSpiderfied: true,
        isSelectedHub: isSelectedHub || hub.id === expandedHubId,
      };
    });
  }, [isExpandedMode, expandedHubId, pins, selectedHubId, stageSize.width, stageSize.height]);

  return (
    <section className="showcase" aria-label="Interactive 3D globe of participants">
      <div className="wrap">
        <div className="showcase__top">
          <div>
            <p className="crumb">
              {pluralEn(participants.length, 'participant')} ·{' '}
              {pluralEn(totalCountries, 'country')} · {pluralEn(hubs.length, 'city')}
            </p>
            <h1 className="h1 showcase__title">
              Talents <span className="red">on the world map</span>
            </h1>
          </div>

          <div className="showcase__actions">
            <button
              type="button"
              className="btn btn--primary ch"
              onClick={() => onOpenCatalog()}
            >
              <span>Full catalog ({participants.length})</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>

        <div className="showcase__grid">
          <div
            ref={stageRef}
            className={`globe-stage ${isDraggingUI ? 'is-dragging' : ''}`}
            onDragStart={(e) => e.preventDefault()}
          >
            <canvas ref={canvasRef} className="globe-canvas" />

            {isExpandedMode && (
              <svg className="globe-spokes" aria-hidden="true">
                {expandedPersons
                  .filter((p) => p.isSpiderfied)
                  .map((p) => (
                    <line
                      key={`spoke-${p.key}`}
                      x1={p.anchorX}
                      y1={p.anchorY}
                      x2={p.x}
                      y2={p.y}
                      className={`globe-spoke ${p.isSelectedHub ? 'is-selected' : ''}`}
                    />
                  ))}
              </svg>
            )}

            <div className="globe-pins">
              {pins.map(({ hub, x, y, visible }) => {
                if (!visible) return null;
                if (isExpandedMode && hub.id === expandedHubId) return null;

                const isSelected = hub.id === selectedHubId;
                const isHovered = hub.id === hoveredHubId;
                const showLabel =
                  !isExpandedMode &&
                  (isSelected ||
                    isHovered ||
                    (zoomDisplay >= 1.75 && hub.participants.length >= 3) ||
                    hub.country === 'USA');

                return (
                  <button
                    key={hub.id}
                    type="button"
                    className={`globe-pin ${isSelected ? 'is-selected' : ''} ${
                      isHovered ? 'is-hovered' : ''
                    } ${hub.participants.length >= 2 ? 'is-major' : ''} ${
                      isExpandedMode ? 'is-dimmed' : ''
                    }`}
                    style={{
                      transform: `translate3d(${x}px, ${y}px, 0)`,
                    }}
                    onClick={() => {
                      if (viewRef.current.dragDistance > 6) return;
                      flyToHub(hub);
                    }}
                    onMouseEnter={() => setHoveredHubId(hub.id)}
                    onMouseLeave={() => setHoveredHubId(null)}
                    aria-label={`${hub.label}: ${pluralEn(hub.participants.length, 'participant')}`}
                  >
                    <span className="globe-pin__pulse" aria-hidden="true" />
                    <span className="globe-pin__dot">
                      {(isSelected || isHovered || hub.participants.length >= 2) && (
                        <span>{hub.participants.length}</span>
                      )}
                    </span>
                    {(showLabel || (isExpandedMode && isHovered)) && (
                      <span className="globe-pin__label">
                        {hub.city || hub.country} · {hub.participants.length}
                      </span>
                    )}
                  </button>
                );
              })}

              {isExpandedMode && expandedHubId && (
                <>
                  {pins.map(({ hub, x, y, visible }) => {
                    if (!visible || hub.id !== expandedHubId || hub.participants.length <= 1) {
                      return null;
                    }
                    return (
                      <button
                        key={`anchor-${hub.id}`}
                        type="button"
                        className="globe-anchor is-selected"
                        style={{ transform: `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)` }}
                        onClick={() => {
                          if (viewRef.current.dragDistance > 6) return;
                          flyToHub(hub);
                        }}
                        title={`${hub.label} (${hub.participants.length})`}
                        aria-label={`${hub.label}: ${hub.participants.length}`}
                      >
                        <span>{hub.city || hub.country}</span>
                      </button>
                    );
                  })}

                  {expandedPersons.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      className={`globe-person-pin ${item.isSelectedHub ? 'is-selected-hub' : ''}`}
                      style={{
                        transform: `translate3d(${item.x}px, ${item.y}px, 0) translate(-50%, -50%)`,
                      }}
                      onClick={() => {
                        if (viewRef.current.dragDistance > 6) return;
                        setSelectedHubId(item.hubId);
                        onSelectParticipant(item.person);
                      }}
                      aria-label={`Open profile: ${item.person.name}`}
                    >
                      <span className="globe-person-pin__avatar">
                        <span className="globe-person-pin__initials">
                          {getInitials(item.person.name)}
                        </span>
                      </span>
                      <span className="globe-person-pin__meta">
                        <span className="globe-person-pin__name">{item.person.name}</span>
                      </span>
                    </button>
                  ))}
                </>
              )}
            </div>
          </div>

          <aside className="spotlight" aria-live="polite">
            <AnimatePresence mode="wait">
              {selectedHub ? (
                <motion.div
                  key={selectedHub.id}
                  className="spotlight__inner"
                  initial={{ opacity: 0, x: 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.25 }}
                >
                  <div className="spotlight__head">
                    <div>
                      <span className="spotlight__eyebrow">Selected location</span>
                      <h2 className="spotlight__city">{selectedHub.label}</h2>
                      <span className="spotlight__coords">
                        {pluralEn(selectedHub.participants.length, 'participant')}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="spotlight__back"
                      onClick={handleResetView}
                    >
                      All cities
                    </button>
                  </div>

                  <div className="spotlight__list">
                    {selectedHub.participants.map((person) => {
                      const hasVideo = person.links.some((l) => Boolean(l.embedUrl));
                      return (
                        <button
                          key={person.id}
                          type="button"
                          className="spot-card"
                          onClick={() => onSelectParticipant(person)}
                        >
                          <div className="spot-card__avatar">
                            <PortraitImage photo={person.photos[0]} name={person.name} />
                          </div>
                          <div className="spot-card__info">
                            <span className="spot-card__role">{person.specialization}</span>
                            <strong className="spot-card__name">{person.name}</strong>
                            <span className="spot-card__langs">
                              {person.languages
                                .slice(0, 3)
                                .map((l) => l.name)
                                .join(' · ')}
                            </span>
                            {hasVideo && (
                              <span className="spot-card__tag">
                                <Video size={11} />
                                {person.mediaSectionTitle === 'Showreel' ? 'Showreel' : 'Video'}
                              </span>
                            )}
                          </div>
                          <ArrowRight size={16} className="spot-card__arrow" />
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    className="spotlight__catalog-btn ch"
                    onClick={() => onOpenCatalog(selectedHub.country)}
                  >
                    <span>Browse {selectedHub.country} in catalog</span>
                    <ArrowRight size={15} />
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="overview"
                  className="spotlight__inner"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="spotlight__head">
                    <div>
                      <span className="spotlight__eyebrow">
                        <Sparkles size={12} /> Interactive overview
                      </span>
                      <h2 className="spotlight__city">Choose a city</h2>
                    </div>
                  </div>

                  <div className="hub-directory">
                    {hubs.map((hub) => (
                      <button
                        key={hub.id}
                        type="button"
                        className="hub-row"
                        onClick={() => flyToHub(hub)}
                        onMouseEnter={() => setHoveredHubId(hub.id)}
                        onMouseLeave={() => setHoveredHubId(null)}
                      >
                        <span className="hub-row__pin">
                          <MapPin size={14} />
                        </span>
                        <span className="hub-row__name">{hub.label}</span>
                        <span className="hub-row__count">{hub.participants.length}</span>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </aside>
        </div>

        <div className="hub-strip" aria-label="Quick jump between cities">
          {hubs.slice(0, 10).map((hub) => (
            <button
              key={hub.id}
              type="button"
              className={`hub-pill ${hub.id === selectedHubId ? 'is-active' : ''}`}
              onClick={() => flyToHub(hub)}
            >
              <span>{hub.city || hub.country}</span>
              <strong>{hub.participants.length}</strong>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
