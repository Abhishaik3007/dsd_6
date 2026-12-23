import React, { useEffect, useMemo, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward, Waypoints } from 'lucide-react';

const NODES = [
  { id: 'A', x: 88, y: 165 },
  { id: 'B', x: 250, y: 66 },
  { id: 'C', x: 250, y: 268 },
  { id: 'D', x: 452, y: 68 },
  { id: 'E', x: 465, y: 265 },
  { id: 'F', x: 662, y: 166 }
];

const UNDIRECTED_EDGES = [
  { id: 'ab', from: 'A', to: 'B', weight: 4 },
  { id: 'ac', from: 'A', to: 'C', weight: 2 },
  { id: 'bc', from: 'B', to: 'C', weight: 1 },
  { id: 'bd', from: 'B', to: 'D', weight: 5 },
  { id: 'be', from: 'B', to: 'E', weight: 7 },
  { id: 'cd', from: 'C', to: 'D', weight: 8 },
  { id: 'ce', from: 'C', to: 'E', weight: 10 },
  { id: 'de', from: 'D', to: 'E', weight: 2 },
  { id: 'df', from: 'D', to: 'F', weight: 6 },
  { id: 'ef', from: 'E', to: 'F', weight: 3 }
];

const DIRECTED_EDGES = [
  { id: 'ab', from: 'A', to: 'B', weight: 4 },
  { id: 'ac', from: 'A', to: 'C', weight: 5 },
  { id: 'bc', from: 'B', to: 'C', weight: -2 },
  { id: 'bd', from: 'B', to: 'D', weight: 6 },
  { id: 'cd', from: 'C', to: 'D', weight: 3 },
  { id: 'ce', from: 'C', to: 'E', weight: 4 },
  { id: 'de', from: 'D', to: 'E', weight: 2 },
  { id: 'ef', from: 'E', to: 'F', weight: 1 },
  { id: 'df', from: 'D', to: 'F', weight: 5 }
];

const LABELS = {
  kruskal: { title: "Kruskal's Algorithm", group: 'Minimum spanning tree', detail: 'Sort edges by weight, then keep the lightest edge that joins two separate components.' },
  prim: { title: "Prim's Algorithm", group: 'Minimum spanning tree', detail: 'Grow one tree from A by repeatedly adding the cheapest edge that reaches a new node.' },
  'bellman-ford': { title: 'Bellman–Ford', group: 'Single-source shortest path', detail: 'Relax every directed edge over up to V − 1 passes. Negative weights are allowed.' }
};

const makeMstTimeline = (algorithm) => {
  const steps = [{ edgeId: null, line: 1, insight: algorithm === 'kruskal' ? 'Sort every edge from lightest to heaviest, then check whether it would create a cycle.' : 'Start at A. Each step chooses the cheapest edge leaving the growing tree.' }];
  const accepted = [];
  const nodeSet = new Set();

  if (algorithm === 'kruskal') {
    const parent = Object.fromEntries(NODES.map(node => [node.id, node.id]));
    const find = (node) => {
      if (parent[node] !== node) parent[node] = find(parent[node]);
      return parent[node];
    };
    for (const edge of [...UNDIRECTED_EDGES].sort((a, b) => a.weight - b.weight)) {
      const rootA = find(edge.from);
      const rootB = find(edge.to);
      const keeps = rootA !== rootB;
      if (keeps) {
        parent[rootA] = rootB;
        accepted.push(edge.id);
        nodeSet.add(edge.from);
        nodeSet.add(edge.to);
      }
      steps.push({
        edgeId: edge.id,
        accepted: keeps,
        acceptedEdges: [...accepted],
        visitedNodes: [...nodeSet],
        line: keeps ? 6 : 5,
        insight: keeps
          ? `Keep ${edge.from}–${edge.to} (weight ${edge.weight}). It joins two separate components.`
          : `Skip ${edge.from}–${edge.to} (weight ${edge.weight}). Its endpoints are already connected, so it would make a cycle.`
      });
    }
  } else {
    nodeSet.add('A');
    while (nodeSet.size < NODES.length) {
      const options = UNDIRECTED_EDGES
        .filter(edge => nodeSet.has(edge.from) !== nodeSet.has(edge.to))
        .sort((a, b) => a.weight - b.weight);
      const edge = options[0];
      if (!edge) break;
      const nextNode = nodeSet.has(edge.from) ? edge.to : edge.from;
      nodeSet.add(nextNode);
      accepted.push(edge.id);
      steps.push({
        edgeId: edge.id,
        accepted: true,
        acceptedEdges: [...accepted],
        visitedNodes: [...nodeSet],
        line: 7,
        insight: `Add ${edge.from}–${edge.to} (weight ${edge.weight}) to reach ${nextNode} with the cheapest available connection.`
      });
    }
  }

  const totalWeight = accepted.reduce((sum, id) => sum + UNDIRECTED_EDGES.find(edge => edge.id === id).weight, 0);
  steps.push({
    edgeId: null,
    acceptedEdges: [...accepted],
    visitedNodes: [...nodeSet],
    line: algorithm === 'kruskal' ? 8 : 9,
    insight: `The spanning tree connects all ${NODES.length} nodes with ${accepted.length} edges. Total weight: ${totalWeight}.`
  });
  return steps;
};

const makeBellmanFordTimeline = () => {
  const distances = Object.fromEntries(NODES.map(node => [node.id, Infinity]));
  const predecessorEdges = [];
  distances.A = 0;
  const steps = [{ edgeId: null, distances: { ...distances }, predecessorEdges: [], line: 3, insight: 'Initialize the source A to 0. Every other node starts at infinity.' }];

  for (let pass = 1; pass < NODES.length; pass++) {
    let changed = false;
    for (const edge of DIRECTED_EDGES) {
      const candidate = distances[edge.from] + edge.weight;
      const improved = Number.isFinite(distances[edge.from]) && candidate < distances[edge.to];
      if (improved) {
        distances[edge.to] = candidate;
        const oldIndex = predecessorEdges.findIndex(id => {
          const oldEdge = DIRECTED_EDGES.find(item => item.id === id);
          return oldEdge?.to === edge.to;
        });
        if (oldIndex >= 0) predecessorEdges.splice(oldIndex, 1);
        predecessorEdges.push(edge.id);
        changed = true;
      }
      steps.push({
        edgeId: edge.id,
        distances: { ...distances },
        predecessorEdges: [...predecessorEdges],
        line: improved ? 7 : 6,
        insight: improved
          ? `Relax ${edge.from} → ${edge.to}: ${distances[edge.from]} + (${edge.weight}) gives a shorter distance ${distances[edge.to]}.`
          : `Check ${edge.from} → ${edge.to}: no shorter route to ${edge.to} is found this pass.`
      });
    }
    if (!changed) break;
  }

  const hasNegativeCycle = DIRECTED_EDGES.some(edge => Number.isFinite(distances[edge.from]) && distances[edge.from] + edge.weight < distances[edge.to]);
  steps.push({
    edgeId: null,
    distances: { ...distances },
    predecessorEdges: [...predecessorEdges],
    line: 12,
    insight: hasNegativeCycle
      ? 'A reachable negative-weight cycle exists, so no finite shortest distance is defined.'
      : `No reachable negative cycle. Final distances from A: ${NODES.map(node => `${node.id}=${distances[node.id] === Infinity ? '∞' : distances[node.id]}`).join(', ')}.`
  });
  return steps;
};

export const WeightedGraphVisualizer = ({ currentAlgoId = 'kruskal', onStepChange, isDarkMode = false }) => {
  const algorithm = LABELS[currentAlgoId] ? currentAlgoId : 'kruskal';
  const isBellmanFord = algorithm === 'bellman-ford';
  const edges = isBellmanFord ? DIRECTED_EDGES : UNDIRECTED_EDGES;
  const timeline = useMemo(() => isBellmanFord ? makeBellmanFordTimeline() : makeMstTimeline(algorithm), [algorithm, isBellmanFord]);
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const step = timeline[stepIndex] || timeline[0];
  const activeEdge = edges.find(edge => edge.id === step.edgeId);
  const acceptedSet = new Set(step.acceptedEdges || []);
  const predecessorSet = new Set(step.predecessorEdges || []);
  const visitedSet = new Set(step.visitedNodes || []);

  useEffect(() => {
    setStepIndex(0);
    setIsPlaying(false);
  }, [algorithm]);

  useEffect(() => {
    if (!isPlaying) return undefined;
    if (stepIndex >= timeline.length - 1) {
      setIsPlaying(false);
      return undefined;
    }
    const timer = window.setTimeout(() => setStepIndex(index => index + 1), 720);
    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIndex, timeline.length]);

  useEffect(() => {
    onStepChange?.({ line: step.line, insight: step.insight, title: LABELS[algorithm].title });
  }, [algorithm, step.line, step.insight]);

  const totalWeight = [...acceptedSet].reduce((sum, id) => sum + UNDIRECTED_EDGES.find(edge => edge.id === id).weight, 0);
  const completed = stepIndex === timeline.length - 1;
  const tone = isDarkMode ? {
    panel: 'border-slate-700 bg-[#0f172a]',
    card: 'border-slate-700 bg-[#111b29]',
    text: 'text-slate-200',
    muted: 'text-slate-400',
    edge: '#536478',
    edgeLabel: '#111b29',
    edgeLabelText: '#e2e8f0',
    nodeFill: '#172536',
    nodeStroke: '#71859a'
  } : {
    panel: 'border-[#203247]/10 bg-white',
    card: 'border-[#203247]/10 bg-[#faf8f4]',
    text: 'text-[#203247]',
    muted: 'text-[#647895]',
    edge: '#a7b3bd',
    edgeLabel: '#fbf9f4',
    edgeLabelText: '#203247',
    nodeFill: '#fffdf9',
    nodeStroke: '#347f7a'
  };

  return (
    <div className="flex h-full min-h-0 w-full flex-col gap-2.5">
      <section className={`shrink-0 rounded-2xl border p-3 shadow-2xs ${tone.panel}`}>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#347f7a]/10 text-[#347f7a]"><Waypoints size={15} /></span>
              <div>
                <p className={`font-mono text-[9px] font-bold uppercase tracking-[.15em] ${tone.muted}`}>{LABELS[algorithm].group}</p>
                <h2 className={`font-display text-base font-bold ${tone.text}`}>{LABELS[algorithm].title}</h2>
              </div>
            </div>
            <p className={`mt-2 max-w-3xl text-[11px] leading-5 ${tone.muted}`}>{LABELS[algorithm].detail}</p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`rounded-full border px-2.5 py-1 font-mono text-[9px] font-bold ${tone.card} ${tone.text}`}>{isBellmanFord ? 'O(V × E)' : 'O(E log V)'}</span>
            <span className={`rounded-full border px-2.5 py-1 font-mono text-[9px] font-bold ${tone.card} ${tone.text}`}>Space O(V)</span>
          </div>
        </div>
      </section>

      <section className={`relative min-h-[230px] flex-1 overflow-hidden rounded-2xl border shadow-sm ${tone.panel}`}>
        <div className="pointer-events-none absolute inset-0 opacity-40" style={{ backgroundImage: 'radial-gradient(circle, rgba(52,127,122,.16) 1px, transparent 1.5px)', backgroundSize: '18px 18px' }} />
        <div className="relative flex h-full min-h-[230px] flex-col">
          <div className={`flex items-center justify-between gap-2 border-b px-3 py-2 ${isDarkMode ? 'border-slate-700' : 'border-[#203247]/10'}`}>
            <span className={`font-mono text-[10px] font-bold uppercase tracking-wider ${tone.muted}`}>{isBellmanFord ? 'Directed weighted graph · source A' : 'Undirected weighted graph · minimum spanning tree'}</span>
            <span className={`font-mono text-[10px] font-bold ${tone.text}`}>{isBellmanFord ? `Pass ${Math.min(NODES.length - 1, Math.ceil(stepIndex / DIRECTED_EDGES.length))}` : `${acceptedSet.size} / ${NODES.length - 1} edges`}</span>
          </div>
          <div className="flex min-h-0 flex-1 items-center justify-center p-2 sm:p-4">
            <svg viewBox="0 0 750 340" className="h-full max-h-[420px] w-full" role="img" aria-label={`${LABELS[algorithm].title} weighted graph visualization`}>
              <defs>
                <marker id="weighted-graph-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits="strokeWidth">
                  <path d="M0,0 L8,4 L0,8 z" fill={isDarkMode ? '#cbd5e1' : '#647895'} />
                </marker>
              </defs>
              {edges.map(edge => {
                const from = NODES.find(node => node.id === edge.from);
                const to = NODES.find(node => node.id === edge.to);
                const dx = to.x - from.x;
                const dy = to.y - from.y;
                const length = Math.hypot(dx, dy) || 1;
                const startPad = 25;
                const endPad = isBellmanFord ? 30 : 25;
                const x1 = from.x + (dx / length) * startPad;
                const y1 = from.y + (dy / length) * startPad;
                const x2 = to.x - (dx / length) * endPad;
                const y2 = to.y - (dy / length) * endPad;
                const isActive = activeEdge?.id === edge.id;
                const isKept = isBellmanFord ? predecessorSet.has(edge.id) : acceptedSet.has(edge.id);
                const isRejected = !isBellmanFord && isActive && step.accepted === false;
                const mx = (x1 + x2) / 2;
                const my = (y1 + y2) / 2;
                const labelFill = isActive ? (isRejected ? '#ef4444' : '#347f7a') : tone.edgeLabel;
                const labelText = isActive || isKept ? '#ffffff' : tone.edgeLabelText;
                const lineColor = isActive ? (isRejected ? '#ef4444' : '#f0b24d') : isKept ? '#347f7a' : tone.edge;
                return <g key={edge.id}>
                  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={lineColor} strokeWidth={isActive || isKept ? 4 : 2.2} strokeDasharray={isRejected ? '5 4' : undefined} markerEnd={isBellmanFord ? 'url(#weighted-graph-arrow)' : undefined} className="transition-all duration-200" />
                  <rect x={mx - 17} y={my - 11} width="34" height="22" rx="8" fill={labelFill} stroke={isDarkMode ? '#334155' : '#d9e1e5'} strokeWidth="1" />
                  <text x={mx} y={my + 4} textAnchor="middle" fontSize="11" fontWeight="800" fontFamily="ui-monospace, monospace" fill={labelText}>{edge.weight}</text>
                </g>;
              })}
              {NODES.map(node => {
                const distance = step.distances?.[node.id];
                const reached = isBellmanFord && Number.isFinite(distance);
                const inTree = visitedSet.has(node.id);
                return <g key={node.id}>
                  <circle cx={node.x} cy={node.y} r="24" fill={inTree || reached ? '#347f7a' : tone.nodeFill} stroke={inTree || reached ? '#80d6bf' : tone.nodeStroke} strokeWidth="2.5" />
                  <text x={node.x} y={node.y + 4} textAnchor="middle" fontSize="14" fontWeight="900" fontFamily="ui-monospace, monospace" fill={inTree || reached ? '#ffffff' : isDarkMode ? '#e2e8f0' : '#203247'}>{node.id}</text>
                  {isBellmanFord && <g>
                    <rect x={node.x - 22} y={node.y + 31} width="44" height="19" rx="7" fill={tone.edgeLabel} stroke={isDarkMode ? '#334155' : '#d9e1e5'} />
                    <text x={node.x} y={node.y + 44} textAnchor="middle" fontSize="10" fontWeight="800" fontFamily="ui-monospace, monospace" fill={tone.edgeLabelText}>{distance === Infinity ? '∞' : distance}</text>
                  </g>}
                </g>;
              })}
            </svg>
          </div>
        </div>
      </section>

      <section className={`shrink-0 rounded-2xl border p-3 shadow-2xs ${tone.panel}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={() => { setIsPlaying(false); setStepIndex(0); }} title="Reset" className={`grid h-8 w-8 place-items-center rounded-lg border ${tone.card} ${tone.text}`}><RotateCcw size={14} /></button>
            <button type="button" disabled={stepIndex === 0} onClick={() => { setIsPlaying(false); setStepIndex(index => Math.max(0, index - 1)); }} title="Previous step" className={`grid h-8 w-8 place-items-center rounded-lg border disabled:opacity-40 ${tone.card} ${tone.text}`}><SkipBack size={14} /></button>
            <button type="button" disabled={completed} onClick={() => setIsPlaying(value => !value)} title={isPlaying ? 'Pause steps' : 'Play steps'} className="grid h-8 w-9 place-items-center rounded-lg bg-[#347f7a] text-white disabled:opacity-40">{isPlaying ? <Pause size={14} /> : <Play size={14} fill="currentColor" />}</button>
            <button type="button" disabled={completed} onClick={() => { setIsPlaying(false); setStepIndex(index => Math.min(timeline.length - 1, index + 1)); }} title="Next step" className={`grid h-8 w-8 place-items-center rounded-lg border disabled:opacity-40 ${tone.card} ${tone.text}`}><SkipForward size={14} /></button>
            <span className={`ml-1 font-mono text-[10px] font-bold ${tone.muted}`}>Step {stepIndex + 1} / {timeline.length}</span>
          </div>
          {algorithm !== 'bellman-ford' && <span className={`rounded-lg bg-[#347f7a]/10 px-2.5 py-1 font-mono text-[10px] font-bold text-[#347f7a]`}>Tree weight {totalWeight}</span>}
        </div>
        <input className="mt-2 h-1.5 w-full cursor-pointer accent-[#347f7a]" type="range" min="0" max={timeline.length - 1} value={stepIndex} onChange={event => { setIsPlaying(false); setStepIndex(Number(event.target.value)); }} aria-label="Graph algorithm step" />
        <p className={`mt-2 min-h-9 rounded-xl border px-3 py-2 text-[11px] leading-5 ${tone.card} ${tone.text}`}>{step.insight}</p>
      </section>
    </div>
  );
};
