import { memo, useCallback, useEffect, useRef, useState } from 'react';

type LabTab = 'canvas' | 'profiler' | 'realtime';

interface CanvasItem {
  id: string;
  kind: 'headline' | 'card' | 'badge' | 'orb';
  label: string;
  x: number;
  y: number;
  scale: number;
  color: string;
}

const PALETTE_COLORS = [
  { name: 'Amber Gold', hex: '#F59E0B' },
  { name: 'Electric Teal', hex: '#2DD4BF' },
  { name: 'Warm Gold', hex: '#FBBF24' },
  { name: 'Emerald', hex: '#34D399' },
];

const INITIAL_CANVAS_ITEMS: CanvasItem[] = [
  {
    id: 'node-headline',
    kind: 'headline',
    label: 'Senior React.js Craft',
    x: 42,
    y: 44,
    scale: 1,
    color: '#F59E0B',
  },
  {
    id: 'node-card',
    kind: 'card',
    label: 'Drag, Resize & Export PNG',
    x: 56,
    y: 132,
    scale: 1,
    color: '#2DD4BF',
  },
  {
    id: 'node-badge',
    kind: 'badge',
    label: 'Konva.js Inspired Stage',
    x: 260,
    y: 235,
    scale: 1,
    color: '#FBBF24',
  },
  {
    id: 'node-orb',
    kind: 'orb',
    label: 'Layer',
    x: 360,
    y: 62,
    scale: 1,
    color: '#34D399',
  },
];

/* -------------------------------------------------------------------------- */
/* Tab 1: Interactive Canvas Studio                                           */
/* -------------------------------------------------------------------------- */
function InteractiveCanvasLab() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState<CanvasItem[]>(INITIAL_CANVAS_ITEMS);
  const [selectedId, setSelectedId] = useState<string>('node-card');
  const [dragState, setDragState] = useState<{
    id: string;
    offsetX: number;
    offsetY: number;
  } | null>(null);
  const [exportSuccess, setExportSuccess] = useState(false);

  const selectedItem = items.find((item) => item.id === selectedId) || items[0];

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>, id: string) => {
    e.stopPropagation();
    const stageRect = stageRef.current?.getBoundingClientRect();
    const target = items.find((it) => it.id === id);
    if (!stageRect || !target) return;

    setSelectedId(id);
    // Bring to front on select
    setItems((prev) => {
      const rest = prev.filter((it) => it.id !== id);
      const current = prev.find((it) => it.id === id);
      return current ? [...rest, current] : prev;
    });

    setDragState({
      id,
      offsetX: e.clientX - stageRect.left - target.x,
      offsetY: e.clientY - stageRect.top - target.y,
    });
  };

  useEffect(() => {
    if (!dragState) return;

    const handlePointerMove = (e: PointerEvent) => {
      const stageRect = stageRef.current?.getBoundingClientRect();
      if (!stageRect) return;

      const rawX = e.clientX - stageRect.left - dragState.offsetX;
      const rawY = e.clientY - stageRect.top - dragState.offsetY;
      const clampedX = Math.max(12, Math.min(stageRect.width - 140, rawX));
      const clampedY = Math.max(12, Math.min(stageRect.height - 64, rawY));

      setItems((prev) =>
        prev.map((it) => (it.id === dragState.id ? { ...it, x: clampedX, y: clampedY } : it))
      );
    };

    const handlePointerUp = () => setDragState(null);

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [dragState]);

  const updateSelected = (patch: Partial<CanvasItem>) => {
    if (!selectedItem) return;
    setItems((prev) =>
      prev.map((it) => (it.id === selectedItem.id ? { ...it, ...patch } : it))
    );
  };

  const handleAddLayer = () => {
    const newId = `node-${Date.now()}`;
    const nextColor = PALETTE_COLORS[items.length % PALETTE_COLORS.length].hex;
    const newItem: CanvasItem = {
      id: newId,
      kind: 'badge',
      label: `Custom Layer ${items.length + 1}`,
      x: 40 + ((items.length * 28) % 220),
      y: 44 + ((items.length * 32) % 180),
      scale: 1,
      color: nextColor,
    };
    setItems((prev) => [...prev, newItem]);
    setSelectedId(newId);
  };

  const handleExportPng = () => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const width = Math.max(stageEl.clientWidth, 520);
    const height = Math.max(stageEl.clientHeight, 320);
    const canvas = document.createElement('canvas');
    canvas.width = width * 2;
    canvas.height = height * 2;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.scale(2, 2);
    ctx.fillStyle = '#080B12';
    ctx.fillRect(0, 0, width, height);

    // Subtle grid
    ctx.strokeStyle = 'rgba(66, 71, 83, 0.22)';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    items.forEach((item) => {
      ctx.save();
      ctx.translate(item.x, item.y);
      ctx.scale(item.scale, item.scale);

      if (item.kind === 'orb') {
        ctx.beginPath();
        ctx.arc(38, 38, 36, 0, Math.PI * 2);
        ctx.fillStyle = `${item.color}33`;
        ctx.fill();
        ctx.strokeStyle = item.color;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#F5F7FF';
        ctx.font = '600 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(item.label, 38, 43);
      } else {
        const boxWidth = item.kind === 'headline' ? 240 : 210;
        const boxHeight = item.kind === 'headline' ? 54 : 46;
        ctx.fillStyle = '#101522';
        ctx.strokeStyle = item.color;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(0, 0, boxWidth, boxHeight, 10);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#F5F7FF';
        ctx.font = item.kind === 'headline' ? '700 17px sans-serif' : '600 13px sans-serif';
        ctx.fillText(item.label, 14, item.kind === 'headline' ? 33 : 28);
      }
      ctx.restore();
    });

    const link = document.createElement('a');
    link.download = 'venkatesh-canvas-studio.png';
    link.href = canvas.toDataURL('image/png');
    link.click();

    setExportSuccess(true);
    setTimeout(() => setExportSuccess(false), 2400);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Interactive Stage */}
      <div className="lg:col-span-8 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-label text-label-sm text-on-surface-variant">
            Drag any node on the stage · Click to edit properties · Export as PNG
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAddLayer}
              className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-high border border-outline-variant px-3.5 py-1.5 font-label text-label-sm text-on-surface hover:border-electric-blue transition-colors whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                add
              </span>
              <span>Add Layer</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setItems(INITIAL_CANVAS_ITEMS);
                setSelectedId('node-card');
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-high border border-outline-variant px-3.5 py-1.5 font-label text-label-sm text-on-surface-variant hover:text-on-surface hover:border-outline transition-colors whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                restart_alt
              </span>
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div
          ref={stageRef}
          className="relative h-80 sm:h-96 rounded-xl bg-surface border border-outline-variant bg-grid-pattern overflow-hidden select-none touch-none"
        >
          {items.map((item) => {
            const isSelected = selectedItem?.id === item.id;
            return (
              <div
                key={item.id}
                onPointerDown={(e) => handlePointerDown(e, item.id)}
                style={{
                  transform: `translate(${item.x}px, ${item.y}px) scale(${item.scale})`,
                  transformOrigin: 'top left',
                  borderColor: item.color,
                }}
                className={`absolute top-0 left-0 cursor-grab active:cursor-grabbing transition-shadow ${
                  item.kind === 'orb'
                    ? 'w-20 h-20 rounded-full border-2 flex items-center justify-center bg-surface-container/80 backdrop-blur-sm'
                    : 'rounded-lg border bg-surface-container/95 px-4 py-2.5 backdrop-blur-sm'
                } ${isSelected ? 'ring-2 ring-cyan-highlight/70 shadow-lg' : ''}`}
              >
                {item.kind === 'headline' ? (
                  <span className="font-headline text-title-lg text-on-surface whitespace-nowrap">
                    {item.label}
                  </span>
                ) : item.kind === 'orb' ? (
                  <span className="font-label text-label-sm text-on-surface">{item.label}</span>
                ) : (
                  <span className="font-label text-label-md text-on-surface whitespace-nowrap">
                    {item.label}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Inspector Controls */}
      <div className="lg:col-span-4 rounded-xl bg-surface-container-low border border-outline-variant p-5 flex flex-col justify-between gap-5">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-outline-variant pb-3">
            <span className="font-title text-title-md text-on-surface">Layer Inspector</span>
            <span className="font-label text-label-sm text-cyan-highlight tabular-nums">
              {items.length} Layers
            </span>
          </div>

          {selectedItem && (
            <>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-on-surface-variant">Layer Text</span>
                <input
                  type="text"
                  value={selectedItem.label}
                  maxLength={32}
                  onChange={(e) => updateSelected({ label: e.target.value })}
                  className="w-full rounded bg-surface border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface focus:border-electric-blue focus:outline-none"
                />
              </label>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm text-on-surface-variant">Scale</span>
                  <span className="font-label text-label-sm text-on-surface tabular-nums">
                    {Math.round(selectedItem.scale * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0.75"
                  max="1.45"
                  step="0.05"
                  value={selectedItem.scale}
                  onChange={(e) => updateSelected({ scale: parseFloat(e.target.value) })}
                  className="w-full accent-electric-blue cursor-pointer"
                />
              </div>

              <div className="flex flex-col gap-2">
                <span className="font-label text-label-sm text-on-surface-variant">
                  Border Accent
                </span>
                <div className="flex items-center gap-2.5">
                  {PALETTE_COLORS.map((swatch) => (
                    <button
                      key={swatch.hex}
                      type="button"
                      aria-label={`Set color to ${swatch.name}`}
                      onClick={() => updateSelected({ color: swatch.hex })}
                      style={{ backgroundColor: swatch.hex }}
                      className={`w-7 h-7 rounded-full border-2 transition-transform ${
                        selectedItem.color === swatch.hex
                          ? 'border-on-surface scale-110'
                          : 'border-transparent opacity-80 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1 font-label text-label-sm text-on-surface-variant tabular-nums">
                <div className="rounded bg-surface border border-outline-variant px-3 py-2">
                  X: {Math.round(selectedItem.x)}px
                </div>
                <div className="rounded bg-surface border border-outline-variant px-3 py-2">
                  Y: {Math.round(selectedItem.y)}px
                </div>
              </div>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={handleExportPng}
          className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-5 py-3 font-body text-label-lg whitespace-nowrap transition-transform duration-micro hover:-translate-y-0.5 hover:bg-cyan-highlight hover:text-on-tertiary"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            {exportSuccess ? 'check' : 'download'}
          </span>
          <span>{exportSuccess ? 'Exported PNG' : 'Export Canvas PNG'}</span>
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Tab 2: Render & Memoization Profiler                                       */
/* -------------------------------------------------------------------------- */
interface ProfilerNodeProps {
  title: string;
  subtitle: string;
  staticProp: string;
}

const UnmemoizedNode = ({ title, subtitle, staticProp }: ProfilerNodeProps) => {
  const renders = useRef(0);
  renders.current += 1;

  return (
    <div className="rounded-lg bg-surface border border-outline-variant p-4 flex items-center justify-between gap-3">
      <div>
        <p className="font-title text-title-md text-on-surface">{title}</p>
        <p className="font-label text-label-sm text-on-surface-variant">
          {subtitle} · {staticProp}
        </p>
      </div>
      <div className="text-right shrink-0">
        <span className="font-label text-title-md text-warning tabular-nums">
          {renders.current}
        </span>
        <p className="font-label text-label-sm text-on-surface-variant">renders</p>
      </div>
    </div>
  );
};

const MemoizedNode = memo(function MemoizedNode({
  title,
  subtitle,
  staticProp,
}: ProfilerNodeProps) {
  const renders = useRef(0);
  renders.current += 1;

  return (
    <div className="rounded-lg bg-surface border border-cyan-highlight/40 p-4 flex items-center justify-between gap-3">
      <div>
        <p className="font-title text-title-md text-on-surface">{title}</p>
        <p className="font-label text-label-sm text-on-surface-variant">
          {subtitle} · {staticProp}
        </p>
      </div>
      <div className="text-right shrink-0">
        <span className="font-label text-title-md text-success tabular-nums">
          {renders.current}
        </span>
        <p className="font-label text-label-sm text-on-surface-variant">renders</p>
      </div>
    </div>
  );
});

function RenderProfilerLab() {
  const [optimized, setOptimized] = useState(true);
  const [parentTicks, setParentTicks] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [rawApiCalls, setRawApiCalls] = useState(0);
  const [debouncedApiCalls, setDebouncedApiCalls] = useState(0);
  const debounceTimer = useRef<number | null>(null);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setRawApiCalls((c) => c + 1);

    if (debounceTimer.current) {
      window.clearTimeout(debounceTimer.current);
    }
    debounceTimer.current = window.setTimeout(() => {
      setDebouncedApiCalls((c) => c + 1);
    }, 350);
  };

  useEffect(() => {
    return () => {
      if (debounceTimer.current) window.clearTimeout(debounceTimer.current);
    };
  }, []);

  const NodeComponent = optimized ? MemoizedNode : UnmemoizedNode;
  const savedCalls = Math.max(0, rawApiCalls - debouncedApiCalls);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-5 rounded-xl bg-surface-container-low border border-outline-variant p-5 flex flex-col justify-between gap-5">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-outline-variant pb-3">
            <span className="font-title text-title-md text-on-surface">Optimization Controls</span>
            <span
              className={`font-label text-label-sm ${
                optimized ? 'text-success' : 'text-warning'
              }`}
            >
              {optimized ? 'React.memo Active' : 'Unoptimized Tree'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setOptimized(true)}
              className={`rounded-lg px-3 py-2.5 font-label text-label-sm transition-colors ${
                optimized
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface border border-outline-variant text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Memoized Tree
            </button>
            <button
              type="button"
              onClick={() => setOptimized(false)}
              className={`rounded-lg px-3 py-2.5 font-label text-label-sm transition-colors ${
                !optimized
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface border border-outline-variant text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Standard Tree
            </button>
          </div>

          <button
            type="button"
            onClick={() => setParentTicks((t) => t + 1)}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-surface-container-high border border-electric-blue px-4 py-2.5 font-body text-label-lg text-on-surface hover:bg-primary hover:text-on-primary transition-colors"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              bolt
            </span>
            <span>Trigger Parent State Update ({parentTicks})</span>
          </button>

          <label className="flex flex-col gap-1.5 pt-2">
            <span className="font-label text-label-sm text-on-surface-variant">
              Type fast to test debounced API reduction
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search vendors, events, or skills..."
              className="w-full rounded bg-surface border border-outline-variant px-3.5 py-2.5 font-body text-body-sm text-on-surface focus:border-cyan-highlight focus:outline-none"
            />
          </label>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-outline-variant text-center">
          <div className="rounded bg-surface border border-outline-variant p-2.5">
            <p className="font-label text-title-md text-on-surface tabular-nums">{rawApiCalls}</p>
            <p className="font-label text-label-sm text-on-surface-variant">Keystrokes</p>
          </div>
          <div className="rounded bg-surface border border-outline-variant p-2.5">
            <p className="font-label text-title-md text-cyan-highlight tabular-nums">
              {debouncedApiCalls}
            </p>
            <p className="font-label text-label-sm text-on-surface-variant">Debounced API</p>
          </div>
          <div className="rounded bg-surface border border-outline-variant p-2.5">
            <p className="font-label text-title-md text-success tabular-nums">{savedCalls}</p>
            <p className="font-label text-label-sm text-on-surface-variant">Calls Saved</p>
          </div>
        </div>
      </div>

      {/* Live Child Render Tree */}
      <div className="lg:col-span-7 rounded-xl bg-surface-container-low border border-outline-variant p-5 flex flex-col justify-between gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-title text-title-md text-on-surface">
              Live Child Component Render Counters
            </h3>
            <p className="font-body text-body-sm text-on-surface-variant">
              Notice how memoized sibling components stay at 1 render when parent state updates.
            </p>
          </div>
          <span className="font-label text-label-sm text-electric-blue tabular-nums">
            Parent Renders: {parentTicks + 1}
          </span>
        </div>

        <div className="flex flex-col gap-3">
          <NodeComponent
            title="VendorSidebar"
            subtitle="Static navigation slice"
            staticProp="Memo Boundary"
          />
          <NodeComponent
            title="BookingCalendarGrid"
            subtitle="Heavy schedule matrix"
            staticProp="Isolated Props"
          />
          <NodeComponent
            title="PaymentSummaryCard"
            subtitle="Checkout totals"
            staticProp="Stable Reference"
          />
        </div>

        <div className="rounded-lg bg-surface border border-outline-variant p-3.5 flex items-center justify-between gap-3">
          <span className="font-body text-body-sm text-on-surface-variant">
            {optimized
              ? 'Memoization prevents cascading re-renders across heavy UI branches.'
              : 'Without React.memo, every parent tick forces all child components to re-render.'}
          </span>
          <span
            className={`font-label text-label-sm shrink-0 ${
              optimized ? 'text-success' : 'text-warning'
            }`}
          >
            {optimized ? 'Optimal' : 'Cascading'}
          </span>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Tab 3: Real-Time Event & Redux State Simulator                             */
/* -------------------------------------------------------------------------- */
interface MarketState {
  activeVendors: number;
  lockedBookings: number;
  unreadMessages: number;
  lastEvent: string;
}

interface EventLogItem {
  id: number;
  type: string;
  payload: string;
  time: string;
}

function RealtimeStateLab() {
  const [state, setState] = useState<MarketState>({
    activeVendors: 18,
    lockedBookings: 4,
    unreadMessages: 2,
    lastEvent: 'socket/connected',
  });
  const [logs, setLogs] = useState<EventLogItem[]>([
    {
      id: 1,
      type: 'socket/connected',
      payload: '{ room: "marketplace-live", status: "ready" }',
      time: '09:00:00',
    },
  ]);

  const dispatchEvent = useCallback((type: string, payload: string, updater: (s: MarketState) => MarketState) => {
    const now = new Date();
    const time = now.toTimeString().slice(0, 8);
    setState((prev) => updater(prev));
    setLogs((prev) => [
      { id: Date.now(), type, payload, time },
      ...prev.slice(0, 4),
    ]);
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-5 rounded-xl bg-surface-container-low border border-outline-variant p-5 flex flex-col justify-between gap-5">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between border-b border-outline-variant pb-3">
            <span className="font-title text-title-md text-on-surface">Socket.IO Event Emitter</span>
            <span className="font-label text-label-sm text-cyan-highlight">Redux Slice Sync</span>
          </div>
          <p className="font-body text-body-sm text-on-surface-variant">
            Dispatch live socket events to see predictable Redux Toolkit slice transitions and
            instant UI updates.
          </p>

          <div className="flex flex-col gap-2.5 pt-1">
            <button
              type="button"
              onClick={() =>
                dispatchEvent('booking/slotLocked', '{ slot: "18:30", vendorId: 42 }', (s) => ({
                  ...s,
                  lockedBookings: s.lockedBookings + 1,
                  lastEvent: 'booking/slotLocked',
                }))
              }
              className="flex items-center justify-between rounded-lg bg-surface border border-outline-variant px-4 py-3 text-left hover:border-electric-blue transition-colors"
            >
              <span className="font-body text-body-sm text-on-surface">Emit Booking Slot Lock</span>
              <span className="font-label text-label-sm text-electric-blue">+1 Booking</span>
            </button>

            <button
              type="button"
              onClick={() =>
                dispatchEvent('chat/messageReceived', '{ from: "Caterer", unread: +1 }', (s) => ({
                  ...s,
                  unreadMessages: s.unreadMessages + 1,
                  lastEvent: 'chat/messageReceived',
                }))
              }
              className="flex items-center justify-between rounded-lg bg-surface border border-outline-variant px-4 py-3 text-left hover:border-violet-accent transition-colors"
            >
              <span className="font-body text-body-sm text-on-surface">Simulate Live Message</span>
              <span className="font-label text-label-sm text-violet-accent">+1 Message</span>
            </button>

            <button
              type="button"
              onClick={() =>
                dispatchEvent('vendor/onlineUpdated', '{ region: "Local", delta: +1 }', (s) => ({
                  ...s,
                  activeVendors: s.activeVendors + 1,
                  lastEvent: 'vendor/onlineUpdated',
                }))
              }
              className="flex items-center justify-between rounded-lg bg-surface border border-outline-variant px-4 py-3 text-left hover:border-cyan-highlight transition-colors"
            >
              <span className="font-body text-body-sm text-on-surface">Sync Vendor Availability</span>
              <span className="font-label text-label-sm text-cyan-highlight">+1 Vendor</span>
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setState({
              activeVendors: 18,
              lockedBookings: 4,
              unreadMessages: 2,
              lastEvent: 'store/reset',
            });
            setLogs([
              {
                id: Date.now(),
                type: 'store/reset',
                payload: '{ restored: true }',
                time: new Date().toTimeString().slice(0, 8),
              },
            ]);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-surface-container-high border border-outline-variant px-4 py-2.5 font-label text-label-sm text-on-surface-variant hover:text-on-surface hover:border-electric-blue transition-colors"
        >
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
            restart_alt
          </span>
          <span>Reset Store State</span>
        </button>
      </div>

      {/* Live UI & Store Inspector */}
      <div className="lg:col-span-7 rounded-xl bg-surface-container-low border border-outline-variant p-5 flex flex-col gap-4">
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-lg bg-surface border border-outline-variant p-3.5">
            <span className="font-label text-label-sm text-on-surface-variant">Active Vendors</span>
            <p className="font-headline text-headline-md text-cyan-highlight tabular-nums mt-1">
              {state.activeVendors}
            </p>
          </div>
          <div className="rounded-lg bg-surface border border-outline-variant p-3.5">
            <span className="font-label text-label-sm text-on-surface-variant">Locked Slots</span>
            <p className="font-headline text-headline-md text-electric-blue tabular-nums mt-1">
              {state.lockedBookings}
            </p>
          </div>
          <div className="rounded-lg bg-surface border border-outline-variant p-3.5">
            <span className="font-label text-label-sm text-on-surface-variant">Live Chat</span>
            <p className="font-headline text-headline-md text-violet-accent tabular-nums mt-1">
              {state.unreadMessages}
            </p>
          </div>
        </div>

        <div className="rounded-lg bg-surface border border-outline-variant p-4 flex flex-col gap-2.5 flex-1">
          <div className="flex items-center justify-between border-b border-outline-variant pb-2">
            <span className="font-label text-label-sm text-on-surface">Action Stream</span>
            <span className="font-label text-label-sm text-on-surface-variant">
              Latest: {state.lastEvent}
            </span>
          </div>
          <div className="flex flex-col gap-2">
            {logs.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 rounded bg-surface-container px-3 py-2 font-label text-label-sm"
              >
                <span className="text-cyan-highlight">{entry.type}</span>
                <span className="text-on-surface-variant truncate">{entry.payload}</span>
                <span className="text-on-surface-variant tabular-nums shrink-0">{entry.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Main Section Wrapper                                                       */
/* -------------------------------------------------------------------------- */
const LAB_TABS: { id: LabTab; label: string; icon: string }[] = [
  { id: 'canvas', label: 'Interactive Canvas Studio', icon: 'draw' },
  { id: 'profiler', label: 'Render & API Profiler', icon: 'speed' },
  { id: 'realtime', label: 'Real-Time State Flow', icon: 'hub' },
];

export default function EngineeringLabSection() {
  const [activeTab, setActiveTab] = useState<LabTab>('canvas');

  return (
    <section
      id="lab"
      className="py-16 sm:py-24 lg:py-28 bg-surface-container-low border-b border-outline-variant/40"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="flex flex-col gap-3">
            <span className="font-label text-label-md text-cyan-highlight">
              Interactive Frontend Lab
            </span>
            <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-on-surface text-balance">
              Test My Frontend Craft Live
            </h2>
            <p className="font-body text-body-md text-on-surface-variant max-w-prose">
              Explore live working demos of the exact frontend systems I build in production:
              interactive canvas manipulation, React render memoization, and real-time state sync.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Interactive frontend demonstrations"
            className="flex flex-wrap items-center gap-2"
          >
            {LAB_TABS.map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 font-label text-label-md whitespace-nowrap shrink-0 transition-colors duration-micro ${
                    selected
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface hover:border-electric-blue'
                  }`}
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    {tab.icon}
                  </span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl bg-surface-container border border-outline-variant p-5 sm:p-7">
          {activeTab === 'canvas' && <InteractiveCanvasLab />}
          {activeTab === 'profiler' && <RenderProfilerLab />}
          {activeTab === 'realtime' && <RealtimeStateLab />}
        </div>
      </div>
    </section>
  );
}
