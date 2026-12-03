import React, { useEffect, useRef, useState } from 'react';
import {
  Layers,
  Maximize2,
  Minimize2,
  PanelRightClose,
  PanelRightOpen,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Square,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { BreakpointsState, PrsState, RELAY_CATALOG, SchematicLayerId } from '../engine/prsTypes';
import { PrsController } from '../hooks/usePrsSimulation';
import { FullscreenControlDrawer } from './FullscreenControlDrawer';

interface RelaySchematicViewProps {
  controller: PrsController;
  activeLayer: SchematicLayerId;
  onSelectLayer: (layer: SchematicLayerId) => void;
  highlightCurrent: boolean;
  onToggleHighlight: (val: boolean) => void;
  onSelectRelay: (relayKey: string | null) => void;
  selectedRelay: string | null;
  isFullscreen: boolean;
  onSetFullscreen: (fs: boolean) => void;
}

const LAYERS: { id: SchematicLayerId; label: string; short: string }[] = [
  { id: 'commande', label: '1. Commande', short: 'Commande' },
  { id: 'preparation', label: '2. Préparation', short: 'Préparation' },
  { id: 'formation', label: '3. Formation', short: 'Formation' },
  { id: 'enclenchement', label: '4. Enclenchement', short: 'Transit' },
  { id: 'controle', label: '5. Contrôle', short: 'Contrôle' },
  { id: 'destructiona', label: '6. Destr. Auto', short: 'DA' },
  { id: 'destructionm', label: '7. Destr. Manuelle', short: 'DM & LEAp' },
];

const BREAKPOINT_BUTTONS: { key: keyof BreakpointsState; label: string; desc: string }[] = [
  { key: 'citCtp', label: 'CIT / CTP', desc: 'Bloque les relais de commande' },
  { key: 'cag', label: 'CAG', desc: 'Bloque la commande d’aiguille CAg 3' },
  { key: 'eitO', label: 'EIT "O"', desc: 'Bloque l’ouverture de EIt C1' },
  { key: 'rit', label: 'RIT', desc: 'Bloque RIt AB et RIt AC' },
  { key: 'eitF', label: 'EIT "F"', desc: 'Bloque la fermeture (chute) de EIt C1' },
];

// ============ Reusable SVG Electrical Primitives (SNCF Réseau Palette) ============

const Wire: React.FC<{ d: string; live: boolean; highlight: boolean }> = ({ d, live, highlight }) => {
  const active = live && highlight;
  return (
    <g>
      <path
        d={d}
        fill="none"
        stroke={active ? '#F7B500' : 'currentColor'}
        className={active ? '' : 'text-slate-500/60 dark:text-slate-600'}
        strokeWidth={active ? 3.2 : 2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {active && (
        <path
          d={d}
          fill="none"
          stroke="#FEF08A"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="wire-live-flow"
        />
      )}
    </g>
  );
};

interface ContactProps {
  x: number;
  y: number;
  label: string;
  closed: boolean;
  type: 'NO' | 'NC';
  liveIn: boolean;
  highlight: boolean;
  relayKey: string;
  selected?: boolean;
  onSelect: (key: string) => void;
}

const Contact: React.FC<ContactProps> = ({
  x,
  y,
  label,
  closed,
  type,
  liveIn,
  highlight,
  relayKey,
  selected,
  onSelect,
}) => {
  const conducting = liveIn && closed && highlight;
  const strokeColor = conducting ? '#F7B500' : '#94A3B8';
  const bladeEndY = closed ? y : type === 'NO' ? y - 11 : y + 11;

  return (
    <g onClick={() => onSelect(relayKey)} className="cursor-pointer">
      <rect
        x={x - 26}
        y={y - 24}
        width={52}
        height={40}
        rx={6}
        fill={selected ? 'rgba(155, 107, 174, 0.22)' : 'transparent'}
        stroke={selected ? '#C084FC' : 'transparent'}
        strokeWidth={1.2}
      />
      <circle cx={x - 18} cy={y} r={2.6} fill={liveIn && highlight ? '#F7B500' : '#64748B'} />
      <circle cx={x + 18} cy={y} r={2.6} fill={conducting ? '#F7B500' : '#64748B'} />
      {type === 'NC' && (
        <line
          x1={x + 14}
          y1={y - 5}
          x2={x + 14}
          y2={y + 5}
          stroke={closed ? '#C084FC' : '#64748B'}
          strokeWidth={1.6}
        />
      )}
      <line
        x1={x - 18}
        y1={y}
        x2={x + 16}
        y2={bladeEndY}
        stroke={strokeColor}
        strokeWidth={2.5}
        strokeLinecap="round"
        style={{ transition: 'all 120ms ease' }}
      />
      <text
        x={x}
        y={y - 14}
        textAnchor="middle"
        fontSize={10.5}
        fontFamily="JetBrains Mono"
        fontWeight={closed ? '700' : '500'}
        fill={conducting ? '#F7B500' : closed ? '#D8B4FE' : '#94A3B8'}
      >
        {type === 'NC' ? `/${label}` : label}
      </text>
    </g>
  );
};

interface CoilProps {
  x: number;
  y: number;
  label: string;
  sublabel?: string;
  energized: boolean;
  highlight: boolean;
  relayKey: string;
  selected?: boolean;
  onSelect: (key: string) => void;
  slowDrop?: boolean;
  bistable?: 'O' | 'F' | 'D' | 'G';
}

const Coil: React.FC<CoilProps> = ({
  x,
  y,
  label,
  sublabel,
  energized,
  highlight,
  relayKey,
  selected,
  onSelect,
  slowDrop,
  bistable,
}) => {
  const active = energized && highlight;
  return (
    <g onClick={() => onSelect(relayKey)} className="cursor-pointer">
      <line
        x1={x - 36}
        y1={y}
        x2={x - 24}
        y2={y}
        stroke={active ? '#F7B500' : '#64748B'}
        strokeWidth={active ? 3 : 2}
      />
      <line
        x1={x + 24}
        y1={y}
        x2={x + 36}
        y2={y}
        stroke={active ? '#F7B500' : '#64748B'}
        strokeWidth={active ? 3 : 2}
      />
      <rect
        x={x - 24}
        y={y - 16}
        width={48}
        height={32}
        rx={6}
        fill={
          energized
            ? active
              ? 'rgba(247, 181, 0, 0.22)'
              : 'rgba(16, 185, 129, 0.2)'
            : 'rgba(15, 16, 28, 0.78)'
        }
        stroke={
          selected
            ? '#C084FC'
            : energized
              ? active
                ? '#F7B500'
                : '#10B981'
              : '#475569'
        }
        strokeWidth={selected ? 2.4 : energized ? 2 : 1.5}
      />
      {slowDrop && (
        <rect
          x={x - 24}
          y={y + 10}
          width={48}
          height={6}
          rx={2}
          fill={energized ? '#F7B500' : '#475569'}
        />
      )}
      {bistable ? (
        <text
          x={x}
          y={y + 4}
          textAnchor="middle"
          fontSize={10}
          fontFamily="JetBrains Mono"
          fontWeight="700"
          fill={energized ? '#FEF08A' : '#CBD5E1'}
        >
          {bistable}
        </text>
      ) : (
        <line
          x1={x - 12}
          y1={y + 6}
          x2={x + 12}
          y2={y - 6}
          stroke={energized ? '#FEF08A' : '#64748B'}
          strokeWidth={1.5}
        />
      )}
      <text
        x={x}
        y={y - 22}
        textAnchor="middle"
        fontSize={11}
        fontFamily="JetBrains Mono"
        fontWeight="700"
        fill={energized ? '#F7B500' : '#E2E8F0'}
      >
        {label}
      </text>
      {sublabel && (
        <text
          x={x}
          y={y + 29}
          textAnchor="middle"
          fontSize={9}
          fontFamily="JetBrains Mono"
          fill="#94A3B8"
        >
          {sublabel}
        </text>
      )}
    </g>
  );
};

const BreakpointStop: React.FC<{
  x: number;
  y: number;
  active: boolean;
  label: string;
  onToggle: () => void;
}> = ({ x, y, active, label, onToggle }) => {
  if (!active) return null;
  return (
    <g onClick={onToggle} className="cursor-pointer">
      <circle cx={x} cy={y} r={14} fill="#881337" stroke="#C84B6E" strokeWidth={2.5} />
      <line x1={x - 9} y1={y - 9} x2={x + 9} y2={y + 9} stroke="#FDA4AF" strokeWidth={2.5} />
      <text
        x={x}
        y={y + 25}
        textAnchor="middle"
        fontSize={9}
        fontFamily="JetBrains Mono"
        fontWeight="700"
        fill="#FDA4AF"
      >
        PA {label}
      </text>
    </g>
  );
};

// ============ Single Chain SVG Card Renderer ============
const SchematicChainSvg: React.FC<{
  layer: SchematicLayerId;
  state: PrsState;
  highlight: boolean;
  selectedRelay: string | null;
  onSelectRelay: (key: string) => void;
  onToggleBreakpoint: (bp: keyof BreakpointsState) => void;
  showChainBanner?: boolean;
}> = ({
  layer,
  state: s,
  highlight: hi,
  selectedRelay,
  onSelectRelay,
  onToggleBreakpoint,
  showChainBanner,
}) => {
  const layerMeta = LAYERS.find((l) => l.id === layer)!;

  return (
    <div className="rounded-2xl border border-white/10 bg-[#100F1B]/92 overflow-hidden shadow-lg">
      {showChainBanner && (
        <div className="px-4 py-2 border-b border-white/10 flex items-center justify-between text-xs">
          <span className="font-semibold text-white">{layerMeta.label}</span>
          {layer === 'destructiona' && (
            <span className="font-mono text-[11px] text-[#D8B4FE]">
              {s.exkpg ? 'Ancien montage KPG' : 'Nouveau montage KPG'}
            </span>
          )}
        </div>
      )}
      <svg viewBox="0 0 920 350" className="w-full h-auto select-none block">
        {/* Polarity Bus Bars (+24V left SNCF Vermillon, -0V right SNCF Améthyste) */}
        <line x1="36" y1="22" x2="36" y2="330" stroke="#E3562A" strokeWidth="2.5" opacity="0.85" />
        <text x="36" y="15" textAnchor="middle" fill="#FDBA74" fontSize="11" fontFamily="JetBrains Mono" fontWeight="700">
          +24V
        </text>
        <line x1="884" y1="22" x2="884" y2="330" stroke="#9B6BAE" strokeWidth="2.5" opacity="0.85" />
        <text x="884" y="15" textAnchor="middle" fill="#E9D5FF" fontSize="11" fontFamily="JetBrains Mono" fontWeight="700">
          -0V
        </text>

        {/* 1. COMMANDE */}
        {layer === 'commande' && (
          <g>
            <Wire d="M 36 58 L 112 58" live={true} highlight={hi} />
            <Contact x={130} y={58} label="ReD" type="NC" closed={!s.red} liveIn={true} highlight={hi} relayKey="red" selected={selectedRelay === 'red'} onSelect={onSelectRelay} />
            <Wire d="M 148 58 L 230 58" live={!s.red} highlight={hi} />
            <Contact x={248} y={58} label="RBn*" type="NO" closed={s.rbnab || s.rbnac || s.rbnabp} liveIn={!s.red} highlight={hi} relayKey="rbnab" selected={selectedRelay === 'rbnab'} onSelect={onSelectRelay} />
            <Wire d="M 266 58 L 350 58" live={!s.red && (s.rbnab || s.rbnac || s.rbnabp)} highlight={hi} />
            <Contact x={368} y={58} label="CIt/CTP" type="NC" closed={!s.citab && !s.citac && !s.ctpab} liveIn={!s.red && (s.rbnab || s.rbnac || s.rbnabp)} highlight={hi} relayKey="citab" selected={selectedRelay === 'citab'} onSelect={onSelectRelay} />
            <Wire d="M 386 58 L 470 58" live={s.rec} highlight={hi} />
            <Contact x={488} y={58} label="RIt/TP" type="NC" closed={!s.ritab && !s.ritac && !s.tpab} liveIn={s.rec} highlight={hi} relayKey="ritab" selected={selectedRelay === 'ritab'} onSelect={onSelectRelay} />
            <Wire d="M 506 58 L 744 58" live={s.rec} highlight={hi} />
            <Coil x={780} y={58} label="ReC" sublabel="Commande" energized={s.rec} highlight={hi} relayKey="rec" selected={selectedRelay === 'rec'} onSelect={onSelectRelay} />
            <Wire d="M 816 58 L 884 58" live={s.rec} highlight={hi} />

            <Wire d="M 36 120 L 112 120" live={true} highlight={hi} />
            <Contact x={130} y={120} label="ReC" type="NC" closed={!s.rec} liveIn={true} highlight={hi} relayKey="rec" selected={selectedRelay === 'rec'} onSelect={onSelectRelay} />
            <Wire d="M 148 120 L 230 120" live={!s.rec} highlight={hi} />
            <Contact x={248} y={120} label="RBn*" type="NO" closed={s.rbnab || s.rbnac || s.rbnabp} liveIn={!s.rec} highlight={hi} relayKey="rbnab" selected={selectedRelay === 'rbnab'} onSelect={onSelectRelay} />
            <Wire d="M 266 120 L 350 120" live={!s.rec && (s.rbnab || s.rbnac || s.rbnabp)} highlight={hi} />
            <Contact x={368} y={120} label="Itin.Actif" type="NO" closed={s.citab || s.ritab || s.citac || s.ritac || s.ctpab || s.tpab} liveIn={!s.rec && (s.rbnab || s.rbnac || s.rbnabp)} highlight={hi} relayKey="ritab" selected={selectedRelay === 'ritab'} onSelect={onSelectRelay} />
            <Wire d="M 386 120 L 744 120" live={s.red} highlight={hi} />
            <Coil x={780} y={120} label="ReD" sublabel="Destruction" energized={s.red} highlight={hi} relayKey="red" selected={selectedRelay === 'red'} onSelect={onSelectRelay} />
            <Wire d="M 816 120 L 884 120" live={s.red} highlight={hi} />

            <Wire d="M 36 184 L 112 184" live={true} highlight={hi} />
            <Contact x={130} y={184} label="RIt AB" type="NC" closed={!s.ritab} liveIn={true} highlight={hi} relayKey="ritab" selected={selectedRelay === 'ritab'} onSelect={onSelectRelay} />
            <Wire d="M 148 184 L 230 184" live={!s.ritab} highlight={hi} />
            <Contact x={248} y={184} label="ReC" type="NO" closed={s.rec} liveIn={!s.ritab} highlight={hi} relayKey="rec" selected={selectedRelay === 'rec'} onSelect={onSelectRelay} />
            <Wire d="M 266 184 L 350 184" live={!s.ritab && s.rec} highlight={hi} />
            <Contact x={368} y={184} label="RBn AB" type="NO" closed={s.rbnab} liveIn={!s.ritab && s.rec} highlight={hi} relayKey="rbnab" selected={selectedRelay === 'rbnab'} onSelect={onSelectRelay} />
            <Wire d="M 185 184 L 185 216 L 230 216" live={!s.ritab} highlight={hi} />
            <Contact x={248} y={216} label="CIt AB" type="NO" closed={s.citab} liveIn={!s.ritab} highlight={hi} relayKey="citab" selected={selectedRelay === 'citab'} onSelect={onSelectRelay} />
            <Wire d="M 266 216 L 350 216" live={!s.ritab && s.citab} highlight={hi} />
            <Contact x={368} y={216} label="ReD·AB" type="NC" closed={!(s.red && s.rbnab)} liveIn={!s.ritab && s.citab} highlight={hi} relayKey="red" selected={selectedRelay === 'red'} onSelect={onSelectRelay} />
            <Wire d="M 386 216 L 445 216 L 445 184" live={s.citab && !(s.red && s.rbnab)} highlight={hi} />
            <Wire d="M 386 184 L 744 184" live={s.citab} highlight={hi} />
            <BreakpointStop x={615} y={184} active={s.breakpoints.citCtp} label="CIT/CTP" onToggle={() => onToggleBreakpoint('citCtp')} />
            <Coil x={780} y={184} label="CIt AB" sublabel="Cde A→B" energized={s.citab} highlight={hi} relayKey="citab" selected={selectedRelay === 'citab'} onSelect={onSelectRelay} />
            <Wire d="M 816 184 L 884 184" live={s.citab} highlight={hi} />

            <Wire d="M 36 266 L 112 266" live={true} highlight={hi} />
            <Contact x={130} y={266} label="RIt AC" type="NC" closed={!s.ritac} liveIn={true} highlight={hi} relayKey="ritac" selected={selectedRelay === 'ritac'} onSelect={onSelectRelay} />
            <Wire d="M 148 266 L 230 266" live={!s.ritac} highlight={hi} />
            <Contact x={248} y={266} label="ReC" type="NO" closed={s.rec} liveIn={!s.ritac} highlight={hi} relayKey="rec" selected={selectedRelay === 'rec'} onSelect={onSelectRelay} />
            <Wire d="M 266 266 L 350 266" live={!s.ritac && s.rec} highlight={hi} />
            <Contact x={368} y={266} label="RBn AC" type="NO" closed={s.rbnac} liveIn={!s.ritac && s.rec} highlight={hi} relayKey="rbnac" selected={selectedRelay === 'rbnac'} onSelect={onSelectRelay} />
            <Wire d="M 386 266 L 744 266" live={s.citac} highlight={hi} />
            <BreakpointStop x={615} y={266} active={s.breakpoints.citCtp} label="CIT" onToggle={() => onToggleBreakpoint('citCtp')} />
            <Coil x={780} y={266} label="CIt AC" sublabel="Cde A→C" energized={s.citac} highlight={hi} relayKey="citac" selected={selectedRelay === 'citac'} onSelect={onSelectRelay} />
            <Wire d="M 816 266 L 884 266" live={s.citac} highlight={hi} />

            <Wire d="M 36 318 L 112 318" live={true} highlight={hi} />
            <Contact x={130} y={318} label="RBn TP" type="NO" closed={s.rbnabp || s.ctpab || s.tpab} liveIn={true} highlight={hi} relayKey="rbnabp" selected={selectedRelay === 'rbnabp'} onSelect={onSelectRelay} />
            <Wire d="M 148 318 L 280 318" live={s.ctpab || s.tpab} highlight={hi} />
            <Coil x={316} y={318} label="CTP AB" energized={s.ctpab} highlight={hi} relayKey="ctpab" selected={selectedRelay === 'ctpab'} onSelect={onSelectRelay} />
            <Wire d="M 352 318 L 490 318" live={s.ctpab || s.tpab} highlight={hi} />
            <Contact x={508} y={318} label="CIt AC" type="NC" closed={!s.citac} liveIn={s.ctpab || s.tpab} highlight={hi} relayKey="citac" selected={selectedRelay === 'citac'} onSelect={onSelectRelay} />
            <Wire d="M 526 318 L 744 318" live={s.tpab} highlight={hi} />
            <Coil x={780} y={318} label="TP AB" sublabel="Tracé Perm." energized={s.tpab} highlight={hi} relayKey="tpab" selected={selectedRelay === 'tpab'} onSelect={onSelectRelay} />
            <Wire d="M 816 318 L 884 318" live={s.tpab} highlight={hi} />
          </g>
        )}

        {/* 2. PRÉPARATION */}
        {layer === 'preparation' && (
          <g>
            <Wire d="M 36 125 L 122 125" live={true} highlight={hi} />
            <Contact x={140} y={125} label="RV 5" type="NO" closed={s.rv5} liveIn={true} highlight={hi} relayKey="tr5i" selected={selectedRelay === 'tr5i'} onSelect={onSelectRelay} />
            <Wire d="M 80 125 L 80 205 L 122 205" live={true} highlight={hi} />
            <Contact x={140} y={205} label="ATr 5" type="NO" closed={s.atr5} liveIn={true} highlight={hi} relayKey="atr5" selected={selectedRelay === 'atr5'} onSelect={onSelectRelay} />
            <Wire d="M 158 205 L 210 205 L 210 125" live={s.atr5} highlight={hi} />
            <Wire d="M 158 125 L 282 125" live={s.rv5 || s.atr5} highlight={hi} />
            <Contact x={300} y={125} label="Tr 5 I" type="NO" closed={s.tr5i} liveIn={s.rv5 || s.atr5} highlight={hi} relayKey="tr5i" selected={selectedRelay === 'tr5i'} onSelect={onSelectRelay} />
            <Wire d="M 318 125 L 430 125" live={(s.rv5 || s.atr5) && s.tr5i} highlight={hi} />
            <BreakpointStop x={400} y={125} active={s.breakpoints.cag} label="CAG" onToggle={() => onToggleBreakpoint('cag')} />

            <Wire d="M 430 125 L 430 92 L 512 92" live={(s.rv5 || s.atr5) && s.tr5i && !s.breakpoints.cag} highlight={hi} />
            <Contact x={530} y={92} label="CIt AB" type="NO" closed={s.citab} liveIn={(s.rv5 || s.atr5) && s.tr5i && !s.breakpoints.cag} highlight={hi} relayKey="citab" selected={selectedRelay === 'citab'} onSelect={onSelectRelay} />
            <Wire d="M 548 92 L 724 92" live={(s.rv5 || s.atr5) && s.tr5i && !s.breakpoints.cag && s.citab} highlight={hi} />
            <Coil x={760} y={92} label="CAg 3 (D)" sublabel={s.cag3 ? 'En position Droite' : 'Repos'} energized={s.cag3} bistable="D" highlight={hi} relayKey="cag3" selected={selectedRelay === 'cag3'} onSelect={onSelectRelay} />
            <Wire d="M 796 92 L 884 92" live={s.cag3} highlight={hi} />

            <Wire d="M 430 125 L 430 225 L 512 225" live={(s.rv5 || s.atr5) && s.tr5i && !s.breakpoints.cag} highlight={hi} />
            <Contact x={530} y={225} label="CIt AC" type="NO" closed={s.citac} liveIn={(s.rv5 || s.atr5) && s.tr5i && !s.breakpoints.cag} highlight={hi} relayKey="citac" selected={selectedRelay === 'citac'} onSelect={onSelectRelay} />
            <Wire d="M 548 225 L 724 225" live={(s.rv5 || s.atr5) && s.tr5i && !s.breakpoints.cag && s.citac} highlight={hi} />
            <Coil x={760} y={225} label="CAg 3 (G)" sublabel={!s.cag3 ? 'En position Gauche' : 'Repos'} energized={!s.cag3} bistable="G" highlight={hi} relayKey="cag3" selected={selectedRelay === 'cag3'} onSelect={onSelectRelay} />
            <Wire d="M 796 225 L 884 225" live={!s.cag3} highlight={hi} />

            <line x1="760" y1="108" x2="760" y2="209" stroke="#64748B" strokeWidth="1.5" strokeDasharray="4 3" />
            <text x="460" y="310" textAnchor="middle" fill="#94A3B8" fontSize="11" fontFamily="JetBrains Mono">
              CAg 3 est un relais polarisé bistable : il conserve sa dernière position (D vers B ou G vers C).
            </text>
          </g>
        )}

        {/* 3. FORMATION */}
        {layer === 'formation' && (
          <g>
            <Wire d="M 36 85 L 142 85" live={true} highlight={hi} />
            <Contact x={160} y={85} label="CIt AB" type="NO" closed={s.citab} liveIn={true} highlight={hi} relayKey="citab" selected={selectedRelay === 'citab'} onSelect={onSelectRelay} />
            <Wire d="M 178 85 L 282 85" live={s.citab} highlight={hi} />
            <Contact x={300} y={85} label="CAg 3 (D)" type="NO" closed={s.cag3} liveIn={s.citab} highlight={hi} relayKey="cag3" selected={selectedRelay === 'cag3'} onSelect={onSelectRelay} />
            <Wire d="M 318 85 L 510 85" live={s.citab && s.cag3} highlight={hi} />

            <Wire d="M 90 85 L 90 155 L 142 155" live={true} highlight={hi} />
            <Contact x={160} y={155} label="CIt AB" type="NC" closed={!s.citab} liveIn={true} highlight={hi} relayKey="citab" selected={selectedRelay === 'citab'} onSelect={onSelectRelay} />
            <Wire d="M 178 155 L 242 155" live={!s.citab} highlight={hi} />
            <Contact x={260} y={155} label="CIt AC" type="NO" closed={s.citac} liveIn={!s.citab} highlight={hi} relayKey="citac" selected={selectedRelay === 'citac'} onSelect={onSelectRelay} />
            <Wire d="M 278 155 L 362 155" live={!s.citab && s.citac} highlight={hi} />
            <Contact x={380} y={155} label="CAg 3 (G)" type="NC" closed={!s.cag3} liveIn={!s.citab && s.citac} highlight={hi} relayKey="cag3" selected={selectedRelay === 'cag3'} onSelect={onSelectRelay} />
            <Wire d="M 398 155 L 510 155 L 510 85" live={!s.citab && s.citac && !s.cag3} highlight={hi} />

            <Wire d="M 510 85 L 724 85" live={((s.citab && s.cag3) || (!s.citab && s.citac && !s.cag3)) && !s.breakpoints.eitO} highlight={hi} />
            <BreakpointStop x={610} y={85} active={s.breakpoints.eitO} label='EIT"O"' onToggle={() => onToggleBreakpoint('eitO')} />
            <Coil x={760} y={85} label='EIt C1 "O"' sublabel={s.eit1 ? 'Enclenché' : 'Repos'} energized={s.eit1} bistable="O" highlight={hi} relayKey="eit1" selected={selectedRelay === 'eit1'} onSelect={onSelectRelay} />
            <Wire d="M 796 85 L 884 85" live={s.eit1} highlight={hi} />

            <Wire d="M 36 225 L 142 225" live={true} highlight={hi} />
            <Contact x={160} y={225} label="EIt C1" type="NO" closed={s.eit1} liveIn={true} highlight={hi} relayKey="eit1" selected={selectedRelay === 'eit1'} onSelect={onSelectRelay} />
            <Wire d="M 178 225 L 282 225" live={s.eit1} highlight={hi} />
            <Contact x={300} y={225} label="CAg 3 (D)" type="NO" closed={s.cag3} liveIn={s.eit1} highlight={hi} relayKey="cag3" selected={selectedRelay === 'cag3'} onSelect={onSelectRelay} />
            <Wire d="M 318 225 L 442 225" live={s.eit1 && s.cag3} highlight={hi} />
            <Contact x={460} y={225} label="CIt/RIt AB" type="NO" closed={s.citab || s.ritab} liveIn={s.eit1 && s.cag3} highlight={hi} relayKey="ritab" selected={selectedRelay === 'ritab'} onSelect={onSelectRelay} />
            <Wire d="M 478 225 L 724 225" live={s.ritab} highlight={hi} />
            <BreakpointStop x={610} y={225} active={s.breakpoints.rit} label="RIT" onToggle={() => onToggleBreakpoint('rit')} />
            <Coil x={760} y={225} label="RIt AB" sublabel="Itinéraire AB" energized={s.ritab} highlight={hi} relayKey="ritab" selected={selectedRelay === 'ritab'} onSelect={onSelectRelay} />
            <Wire d="M 796 225 L 884 225" live={s.ritab} highlight={hi} />

            <Wire d="M 36 298 L 142 298" live={true} highlight={hi} />
            <Contact x={160} y={298} label="EIt C1" type="NO" closed={s.eit1} liveIn={true} highlight={hi} relayKey="eit1" selected={selectedRelay === 'eit1'} onSelect={onSelectRelay} />
            <Wire d="M 178 298 L 282 298" live={s.eit1} highlight={hi} />
            <Contact x={300} y={298} label="CAg 3 (G)" type="NC" closed={!s.cag3} liveIn={s.eit1} highlight={hi} relayKey="cag3" selected={selectedRelay === 'cag3'} onSelect={onSelectRelay} />
            <Wire d="M 318 298 L 442 298" live={s.eit1 && !s.cag3} highlight={hi} />
            <Contact x={460} y={298} label="CIt/RIt AC" type="NO" closed={s.ritac || (s.citac && !s.citab)} liveIn={s.eit1 && !s.cag3} highlight={hi} relayKey="ritac" selected={selectedRelay === 'ritac'} onSelect={onSelectRelay} />
            <Wire d="M 478 298 L 724 298" live={s.ritac} highlight={hi} />
            <BreakpointStop x={610} y={298} active={s.breakpoints.rit} label="RIT" onToggle={() => onToggleBreakpoint('rit')} />
            <Coil x={760} y={298} label="RIt AC" sublabel="Itinéraire AC" energized={s.ritac} highlight={hi} relayKey="ritac" selected={selectedRelay === 'ritac'} onSelect={onSelectRelay} />
            <Wire d="M 796 298 L 884 298" live={s.ritac} highlight={hi} />
          </g>
        )}

        {/* 4. ENCLENCHEMENT */}
        {layer === 'enclenchement' && (
          <g>
            <Wire d="M 36 140 L 142 140" live={true} highlight={hi} />
            <Contact x={160} y={140} label="EIt C1" type="NC" closed={!s.eit1} liveIn={true} highlight={hi} relayKey="eit1" selected={selectedRelay === 'eit1'} onSelect={onSelectRelay} />
            <Wire d="M 178 140 L 320 140" live={!s.eit1} highlight={hi} />

            <Wire d="M 320 140 L 320 75 L 402 75" live={!s.eit1} highlight={hi} />
            <Contact x={420} y={75} label="RV 5" type="NO" closed={s.rv5} liveIn={!s.eit1} highlight={hi} relayKey="tr5i" selected={selectedRelay === 'tr5i'} onSelect={onSelectRelay} />
            <Wire d="M 438 75 L 540 75 L 540 140" live={!s.eit1 && s.rv5} highlight={hi} />

            <Wire d="M 320 140 L 402 140" live={!s.eit1} highlight={hi} />
            <Contact x={420} y={140} label="Tr 5 I" type="NO" closed={s.tr5i} liveIn={!s.eit1} highlight={hi} relayKey="tr5i" selected={selectedRelay === 'tr5i'} onSelect={onSelectRelay} />
            <Wire d="M 438 140 L 540 140" live={!s.eit1 && s.tr5i} highlight={hi} />

            <Wire d="M 320 140 L 320 215 L 402 215" live={!s.eit1} highlight={hi} />
            <Contact x={420} y={215} label="ATr 5" type="NO" closed={s.atr5} liveIn={!s.eit1} highlight={hi} relayKey="atr5" selected={selectedRelay === 'atr5'} onSelect={onSelectRelay} />
            <Wire d="M 438 215 L 540 215 L 540 140" live={!s.eit1 && s.atr5} highlight={hi} />

            <Wire d="M 540 140 L 724 140" live={s.tr5i} highlight={hi} />
            <Coil x={760} y={140} label="Tr 5 I" sublabel={s.tr5i ? 'Libre (Déverrouillé)' : 'Enclenché (Bloque Ag3)'} energized={s.tr5i} highlight={hi} relayKey="tr5i" selected={selectedRelay === 'tr5i'} onSelect={onSelectRelay} />
            <Wire d="M 796 140 L 884 140" live={s.tr5i} highlight={hi} />

            <text x="460" y="295" textAnchor="middle" fill="#94A3B8" fontSize="11" fontFamily="JetBrains Mono">
              Transit Souple : dès que EIt C1 monte, Tr 5 I tombe. Il ne remonte qu’après destruction d’EIt C1 ET libération de Z5 (ou secours ATr 5).
            </text>
          </g>
        )}

        {/* 5. CONTRÔLE */}
        {layer === 'controle' && (
          <g>
            <Wire d="M 36 125 L 82 125" live={true} highlight={hi} />
            <Contact x={100} y={125} label="EIt C1" type="NO" closed={s.eit1} liveIn={true} highlight={hi} relayKey="eit1" selected={selectedRelay === 'eit1'} onSelect={onSelectRelay} />
            <Wire d="M 118 125 L 172 125" live={s.eit1} highlight={hi} />
            <Contact x={190} y={125} label="FC1" type="NO" closed={s.fc1} liveIn={s.eit1} highlight={hi} relayKey="kit1" selected={selectedRelay === 'kit1'} onSelect={onSelectRelay} />
            <Wire d="M 208 125 L 250 125" live={s.eit1 && s.fc1} highlight={hi} />

            <Wire d="M 250 125 L 250 85 L 292 85" live={s.eit1 && s.fc1} highlight={hi} />
            <Contact x={310} y={85} label="KAg3 D" type="NO" closed={s.kag3d} liveIn={s.eit1 && s.fc1} highlight={hi} relayKey="kag3d" selected={selectedRelay === 'kag3d'} onSelect={onSelectRelay} />
            <Wire d="M 328 85 L 370 85 L 370 125" live={s.eit1 && s.fc1 && s.kag3d} highlight={hi} />

            <Wire d="M 250 125 L 250 165 L 292 165" live={s.eit1 && s.fc1} highlight={hi} />
            <Contact x={310} y={165} label="KAg3 G" type="NO" closed={s.kag3g} liveIn={s.eit1 && s.fc1} highlight={hi} relayKey="kag3g" selected={selectedRelay === 'kag3g'} onSelect={onSelectRelay} />
            <Wire d="M 328 165 L 370 165 L 370 125" live={s.eit1 && s.fc1 && s.kag3g} highlight={hi} />

            {(() => {
              const preOk = s.eit1 && s.fc1 && (s.kag3d || s.kag3g);
              const tpPath = preOk && s.tpab && s.ritab;
              const daPath = preOk && s.rv5 && !s.kpg1 && (s.ritab || s.ritac);
              return (
                <>
                  <Wire d="M 370 125 L 410 125 L 410 85 L 452 85" live={preOk} highlight={hi} />
                  <Contact x={470} y={85} label="TP AB" type="NO" closed={s.tpab} liveIn={preOk} highlight={hi} relayKey="tpab" selected={selectedRelay === 'tpab'} onSelect={onSelectRelay} />
                  <Wire d="M 488 85 L 562 85" live={preOk && s.tpab} highlight={hi} />
                  <Contact x={580} y={85} label="RIt AB" type="NO" closed={s.ritab} liveIn={preOk && s.tpab} highlight={hi} relayKey="ritab" selected={selectedRelay === 'ritab'} onSelect={onSelectRelay} />
                  <Wire d="M 598 85 L 670 85 L 670 125" live={tpPath} highlight={hi} />

                  <Wire d="M 410 125 L 410 175 L 442 175" live={preOk} highlight={hi} />
                  <Contact x={460} y={175} label="RV 5" type="NO" closed={s.rv5} liveIn={preOk} highlight={hi} relayKey="tr5i" selected={selectedRelay === 'tr5i'} onSelect={onSelectRelay} />
                  <Wire d="M 478 175 L 522 175" live={preOk && s.rv5} highlight={hi} />
                  <Contact x={540} y={175} label="KPg 1" type="NC" closed={!s.kpg1} liveIn={preOk && s.rv5} highlight={hi} relayKey="kpg1" selected={selectedRelay === 'kpg1'} onSelect={onSelectRelay} />
                  <Wire d="M 558 175 L 602 175" live={preOk && s.rv5 && !s.kpg1} highlight={hi} />
                  <Contact x={620} y={175} label="RIt AB/AC" type="NO" closed={s.ritab || s.ritac} liveIn={preOk && s.rv5 && !s.kpg1} highlight={hi} relayKey="ritab" selected={selectedRelay === 'ritab'} onSelect={onSelectRelay} />
                  <Wire d="M 638 175 L 670 175 L 670 125" live={daPath} highlight={hi} />

                  <Wire d="M 670 125 L 724 125" live={s.kit1} highlight={hi} />
                  <Coil x={760} y={125} label="KIt C1" sublabel="Contrôle Itin." energized={s.kit1} highlight={hi} relayKey="kit1" selected={selectedRelay === 'kit1'} onSelect={onSelectRelay} />
                  <Wire d="M 796 125 L 884 125" live={s.kit1} highlight={hi} />
                </>
              );
            })()}

            <Wire d="M 36 270 L 292 270" live={true} highlight={hi} />
            <Contact x={310} y={270} label="KIt C1" type="NO" closed={s.kit1} liveIn={true} highlight={hi} relayKey="kit1" selected={selectedRelay === 'kit1'} onSelect={onSelectRelay} />
            <Wire d="M 328 270 L 724 270" live={s.kit1} highlight={hi} />
            <Coil x={760} y={270} label="CC1" sublabel={s.kit1 ? 'Signal Ouvert' : 'Carré Fermé'} energized={s.kit1} highlight={hi} relayKey="kit1" selected={selectedRelay === 'kit1'} onSelect={onSelectRelay} />
            <Wire d="M 796 270 L 884 270" live={s.kit1} highlight={hi} />
          </g>
        )}

        {/* 6. DESTRUCTION AUTOMATIQUE */}
        {layer === 'destructiona' && (
          <g>
            <Wire d="M 36 62 L 122 62" live={true} highlight={hi} />
            <Contact x={140} y={62} label="Péd. DA1" type="NO" closed={s.pd} liveIn={true} highlight={hi} relayKey="pd1" selected={selectedRelay === 'pd1'} onSelect={onSelectRelay} />
            <Wire d="M 158 62 L 324 62" live={s.pd} highlight={hi} />
            <Coil x={360} y={62} label="Pd 1" sublabel="Montée 5s" energized={s.pd1} slowDrop highlight={hi} relayKey="pd1" selected={selectedRelay === 'pd1'} onSelect={onSelectRelay} />
            <Wire d="M 396 62 L 500 62" live={s.pd1} highlight={hi} />

            <Contact x={535} y={62} label="Pd 1" type="NC" closed={!s.pd1} liveIn={true} highlight={hi} relayKey="pd1" selected={selectedRelay === 'pd1'} onSelect={onSelectRelay} />
            <Wire d="M 553 62 L 724 62" live={s.kpd1} highlight={hi} />
            <Coil x={760} y={62} label="KPd 1" sublabel="Impulsion 2s" energized={s.kpd1} highlight={hi} relayKey="kpd1" selected={selectedRelay === 'kpd1'} onSelect={onSelectRelay} />
            <Wire d="M 796 62 L 884 62" live={s.kpd1} highlight={hi} />

            <Wire d="M 36 165 L 122 165" live={true} highlight={hi} />
            <Contact x={140} y={165} label="RV 5" type="NC" closed={!s.rv5} liveIn={true} highlight={hi} relayKey="kpg1" selected={selectedRelay === 'kpg1'} onSelect={onSelectRelay} />
            <Wire d="M 158 165 L 272 165" live={!s.rv5} highlight={hi} />
            <Contact x={290} y={165} label="KPd 1" type="NO" closed={s.kpd1} liveIn={!s.rv5} highlight={hi} relayKey="kpd1" selected={selectedRelay === 'kpd1'} onSelect={onSelectRelay} />
            <Wire d="M 308 165 L 550 165" live={!s.rv5 && s.kpd1} highlight={hi} />

            {!s.exkpg ? (
              <>
                <Wire d="M 215 165 L 215 210 L 272 210" live={!s.rv5} highlight={hi} />
                <Contact x={290} y={210} label="KPg 1" type="NO" closed={s.kpg1} liveIn={!s.rv5} highlight={hi} relayKey="kpg1" selected={selectedRelay === 'kpg1'} onSelect={onSelectRelay} />
                <Wire d="M 308 210 L 382 210" live={!s.rv5 && s.kpg1} highlight={hi} />
                <Contact x={400} y={210} label="EIt C1" type="NO" closed={s.eit1} liveIn={!s.rv5 && s.kpg1} highlight={hi} relayKey="eit1" selected={selectedRelay === 'eit1'} onSelect={onSelectRelay} />
                <Wire d="M 418 210 L 550 210 L 550 165" live={!s.rv5 && s.kpg1 && s.eit1} highlight={hi} />
              </>
            ) : (
              <>
                <Wire d="M 36 210 L 182 210" live={true} highlight={hi} />
                <Contact x={200} y={210} label="KPg 1" type="NO" closed={s.kpg1} liveIn={true} highlight={hi} relayKey="kpg1" selected={selectedRelay === 'kpg1'} onSelect={onSelectRelay} />
                <Wire d="M 218 210 L 292 210" live={s.kpg1} highlight={hi} />
                <Contact x={310} y={210} label="EIt C1" type="NO" closed={s.eit1} liveIn={s.kpg1} highlight={hi} relayKey="eit1" selected={selectedRelay === 'eit1'} onSelect={onSelectRelay} />
                <Wire d="M 328 210 L 422 210" live={s.kpg1 && s.eit1} highlight={hi} />
                <Contact x={440} y={210} label="TP·RIt" type="NC" closed={!(s.tpab && s.ritab)} liveIn={s.kpg1 && s.eit1} highlight={hi} relayKey="tpab" selected={selectedRelay === 'tpab'} onSelect={onSelectRelay} />
                <Wire d="M 458 210 L 550 210 L 550 165" live={s.kpg1 && s.eit1 && !(s.tpab && s.ritab)} highlight={hi} />
              </>
            )}

            <Wire d="M 550 165 L 724 165" live={s.kpg1} highlight={hi} />
            <Coil x={760} y={165} label="KPg 1" sublabel="Chute lente 1s" energized={s.kpg1} slowDrop highlight={hi} relayKey="kpg1" selected={selectedRelay === 'kpg1'} onSelect={onSelectRelay} />
            <Wire d="M 796 165 L 884 165" live={s.kpg1} highlight={hi} />

            <Wire d="M 36 292 L 122 292" live={true} highlight={hi} />
            <Contact x={140} y={292} label="RV 5" type="NO" closed={s.rv5} liveIn={true} highlight={hi} relayKey="tr5i" selected={selectedRelay === 'tr5i'} onSelect={onSelectRelay} />
            <Wire d="M 158 292 L 262 292" live={s.rv5} highlight={hi} />
            <Contact x={280} y={292} label="KPg 1" type="NO" closed={s.kpg1} liveIn={s.rv5} highlight={hi} relayKey="kpg1" selected={selectedRelay === 'kpg1'} onSelect={onSelectRelay} />
            <Wire d="M 298 292 L 422 292" live={s.rv5 && s.kpg1} highlight={hi} />
            <Contact x={440} y={292} label="RIt·TP AB" type="NC" closed={!(s.ritab && s.tpab)} liveIn={s.rv5 && s.kpg1} highlight={hi} relayKey="tpab" selected={selectedRelay === 'tpab'} onSelect={onSelectRelay} />
            <Wire d="M 458 292 L 724 292" live={s.rv5 && s.kpg1 && !(s.ritab && s.tpab) && !s.breakpoints.eitF} highlight={hi} />
            <BreakpointStop x={600} y={292} active={s.breakpoints.eitF} label='EIT"F"' onToggle={() => onToggleBreakpoint('eitF')} />
            <Coil x={760} y={292} label='EIt C1 "F"' sublabel="Destr. Auto" energized={s.rv5 && s.kpg1 && !(s.ritab && s.tpab) && !s.breakpoints.eitF} bistable="F" highlight={hi} relayKey="eit1" selected={selectedRelay === 'eit1'} onSelect={onSelectRelay} />
            <Wire d="M 796 292 L 884 292" live={s.rv5 && s.kpg1 && !(s.ritab && s.tpab) && !s.breakpoints.eitF} highlight={hi} />
          </g>
        )}

        {/* 7. DESTRUCTION MANUELLE & ENCLENCHEMENT D'APPROCHE */}
        {layer === 'destructionm' && (
          <g>
            {(() => {
              const dmCmd = s.red && ((s.rbnab && s.ritab) || (s.rbnac && s.ritac));
              const approachClear = s.zap1 || s.seap1;
              const dmFire = dmCmd && approachClear && !s.breakpoints.eitF;
              return (
                <>
                  <Wire d="M 36 58 L 112 58" live={true} highlight={hi} />
                  <Contact x={130} y={58} label="ReD" type="NO" closed={s.red} liveIn={true} highlight={hi} relayKey="red" selected={selectedRelay === 'red'} onSelect={onSelectRelay} />
                  <Wire d="M 148 58 L 232 58" live={s.red} highlight={hi} />
                  <Contact x={250} y={58} label="RBn·RIt" type="NO" closed={(s.rbnab && s.ritab) || (s.rbnac && s.ritac)} liveIn={s.red} highlight={hi} relayKey="ritab" selected={selectedRelay === 'ritab'} onSelect={onSelectRelay} />
                  <Wire d="M 268 58 L 350 58" live={dmCmd} highlight={hi} />

                  <Wire d="M 350 58 L 350 40 L 402 40" live={dmCmd} highlight={hi} />
                  <Contact x={420} y={40} label="ZAp C1" type="NO" closed={s.zap1} liveIn={dmCmd} highlight={hi} relayKey="seap1" selected={selectedRelay === 'seap1'} onSelect={onSelectRelay} />
                  <Wire d="M 438 40 L 495 40 L 495 58" live={dmCmd && s.zap1} highlight={hi} />

                  <Wire d="M 350 58 L 350 86 L 402 86" live={dmCmd} highlight={hi} />
                  <Contact x={420} y={86} label="SEAp C1" type="NO" closed={s.seap1} liveIn={dmCmd} highlight={hi} relayKey="seap1" selected={selectedRelay === 'seap1'} onSelect={onSelectRelay} />
                  <Wire d="M 438 86 L 495 86 L 495 58" live={dmCmd && s.seap1} highlight={hi} />

                  <Wire d="M 495 58 L 724 58" live={dmFire} highlight={hi} />
                  <BreakpointStop x={615} y={58} active={s.breakpoints.eitF} label='EIT"F"' onToggle={() => onToggleBreakpoint('eitF')} />
                  <Coil x={760} y={58} label='EIt C1 "F"' sublabel="Destr. Man." energized={dmFire} bistable="F" highlight={hi} relayKey="eit1" selected={selectedRelay === 'eit1'} onSelect={onSelectRelay} />
                  <Wire d="M 796 58 L 884 58" live={dmFire} highlight={hi} />
                </>
              );
            })()}

            <Wire d="M 36 150 L 112 150" live={true} highlight={hi} />
            <Contact x={130} y={150} label="FC1" type="NC" closed={!s.fc1} liveIn={true} highlight={hi} relayKey="cleap1" selected={selectedRelay === 'cleap1'} onSelect={onSelectRelay} />
            <Wire d="M 148 150 L 232 150" live={!s.fc1} highlight={hi} />
            <Contact x={250} y={150} label="ZAp C1" type="NC" closed={!s.zap1} liveIn={!s.fc1} highlight={hi} relayKey="cleap1" selected={selectedRelay === 'cleap1'} onSelect={onSelectRelay} />
            <Wire d="M 268 150 L 352 150" live={!s.fc1 && !s.zap1} highlight={hi} />
            <Contact x={370} y={150} label="SEAp C1" type="NC" closed={!s.seap1} liveIn={!s.fc1 && !s.zap1} highlight={hi} relayKey="seap1" selected={selectedRelay === 'seap1'} onSelect={onSelectRelay} />
            <Wire d="M 388 150 L 724 150" live={s.cleap1} highlight={hi} />
            <Coil x={760} y={150} label="CLEAp C1" sublabel="Lancement Mn" energized={s.cleap1} highlight={hi} relayKey="cleap1" selected={selectedRelay === 'cleap1'} onSelect={onSelectRelay} />
            <Wire d="M 796 150 L 884 150" live={s.cleap1} highlight={hi} />

            <Wire d="M 36 232 L 112 232" live={true} highlight={hi} />
            <Contact x={130} y={232} label="CLEAp C1" type="NO" closed={s.cleap1} liveIn={true} highlight={hi} relayKey="cleap1" selected={selectedRelay === 'cleap1'} onSelect={onSelectRelay} />
            <Wire d="M 148 232 L 260 232" live={s.cleap1} highlight={hi} />

            <g transform="translate(340, 232)" onClick={() => onSelectRelay('aleap1')} className="cursor-pointer">
              <rect
                x="-76"
                y="-24"
                width="152"
                height="48"
                rx="10"
                fill="#161425"
                stroke={s.mnProgress > 0 ? '#F7B500' : '#475569'}
                strokeWidth="1.8"
              />
              <text x="0" y="-6" textAnchor="middle" fill="#F8FAFC" fontSize="10.5" fontFamily="JetBrains Mono" fontWeight="700">
                Mn LEAp · {s.mnProgress.toFixed(1)}s / 20s
              </text>
              <rect x="-62" y="5" width="124" height="8" rx="4" fill="#27243D" />
              <rect
                x="-62"
                y="5"
                width={(s.mnProgress / 20) * 124}
                height="8"
                rx="4"
                fill={s.mnDirection === 'unwinding' ? '#9B6BAE' : '#F7B500'}
              />
            </g>

            <Wire d="M 416 232 L 522 232" live={s.cleap1 && (s.mn1h || s.aleap1)} highlight={hi} />
            <Contact x={540} y={232} label="Mn1H" type="NO" closed={s.mn1h || s.aleap1} liveIn={s.cleap1} highlight={hi} relayKey="aleap1" selected={selectedRelay === 'aleap1'} onSelect={onSelectRelay} />
            <Wire d="M 558 232 L 724 232" live={s.aleap1} highlight={hi} />
            <Coil x={760} y={232} label="ALEAp C1" sublabel="Fin tempo 20s" energized={s.aleap1} highlight={hi} relayKey="aleap1" selected={selectedRelay === 'aleap1'} onSelect={onSelectRelay} />
            <Wire d="M 796 232 L 884 232" live={s.aleap1} highlight={hi} />

            <Wire d="M 36 306 L 112 306" live={true} highlight={hi} />
            <Contact x={130} y={306} label="EIt C1" type="NC" closed={!s.eit1} liveIn={true} highlight={hi} relayKey="eit1" selected={selectedRelay === 'eit1'} onSelect={onSelectRelay} />
            <Wire d="M 148 306 L 312 306" live={!s.eit1} highlight={hi} />
            <Contact x={330} y={306} label="KIt C1" type="NC" closed={!s.kit1} liveIn={s.seap1 || !s.eit1} highlight={hi} relayKey="kit1" selected={selectedRelay === 'kit1'} onSelect={onSelectRelay} />
            <Wire d="M 348 306 L 462 306" live={s.seap1} highlight={hi} />
            <Contact x={480} y={306} label="ALEAp·Mn1B" type="NO" closed={s.cleap1 && s.aleap1 && s.mn1b} liveIn={true} highlight={hi} relayKey="aleap1" selected={selectedRelay === 'aleap1'} onSelect={onSelectRelay} />
            <Wire d="M 498 306 L 724 306" live={s.seap1} highlight={hi} />
            <Coil x={760} y={306} label="SEAp C1" sublabel={s.seap1 ? 'Approche Libre' : 'Encl. Approche Actif'} energized={s.seap1} highlight={hi} relayKey="seap1" selected={selectedRelay === 'seap1'} onSelect={onSelectRelay} />
            <Wire d="M 796 306 L 884 306" live={s.seap1} highlight={hi} />
          </g>
        )}
      </svg>
    </div>
  );
};

// ============ Main Schematic Component (Standard + Fullscreen Liquid Glass Studio) ============
export const RelaySchematicView: React.FC<RelaySchematicViewProps> = ({
  controller,
  activeLayer,
  onSelectLayer,
  highlightCurrent,
  onToggleHighlight,
  onSelectRelay,
  selectedRelay,
  isFullscreen,
  onSetFullscreen,
}) => {
  const {
    state: s,
    paused,
    simSpeed,
    setPaused,
    setSimSpeed,
    stepOnce,
    launchTrain,
    stopTrain,
    toggleBreakpoint,
    toggleExKpg,
  } = controller;

  const [multiMode, setMultiMode] = useState<boolean>(false);
  const [selectedLayers, setSelectedLayers] = useState<SchematicLayerId[]>([
    'commande',
    'preparation',
    'formation',
  ]);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(true);
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragRef = useRef<{ dragging: boolean; startX: number; startY: number; origX: number; origY: number }>({
    dragging: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  // Lock body scroll when fullscreen overlay is active
  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isFullscreen]);

  const layerActivity: Record<SchematicLayerId, boolean> = {
    commande: s.rec || s.red || s.citab || s.citac || s.ctpab || s.tpab,
    preparation: (s.rv5 || s.atr5) && s.tr5i && (s.citab || s.citac),
    formation: s.eit1 || s.ritab || s.ritac,
    enclenchement: !s.tr5i || s.atr5,
    controle: s.kit1,
    destructiona: !s.pd1 || s.kpd1 || s.kpg1,
    destructionm: !s.seap1 || s.cleap1 || s.aleap1,
  };

  const handleLayerClick = (id: SchematicLayerId) => {
    if (!multiMode) {
      onSelectLayer(id);
      return;
    }
    setSelectedLayers((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((x) => x !== id) : prev;
      }
      return LAYERS.map((l) => l.id).filter((lid) => lid === id || prev.includes(lid));
    });
  };

  const visibleLayers: SchematicLayerId[] = multiMode ? selectedLayers : [activeLayer];

  const adjustZoom = (delta: number) => {
    setZoom((z) => Math.min(2, Math.max(0.6, Number((z + delta).toFixed(2)))));
  };

  const resetViewport = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Only pan when clicking background/canvas (not interactive SVG contacts/buttons)
    if ((e.target as HTMLElement).closest('.cursor-pointer')) return;
    dragRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.dragging) return;
    setPan({
      x: dragRef.current.origX + (e.clientX - dragRef.current.startX),
      y: dragRef.current.origY + (e.clientY - dragRef.current.startY),
    });
  };

  const handleCanvasPointerUp = () => {
    dragRef.current.dragging = false;
  };

  const activeRelayInfo = selectedRelay ? RELAY_CATALOG[selectedRelay] ?? null : null;
  const activeRelayVal = activeRelayInfo
    ? Boolean((s as unknown as Record<string, unknown>)[activeRelayInfo.id])
    : false;

  // ============ FULLSCREEN STUDIO OVERLAY ============
  if (isFullscreen) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Schéma électrique PRS en plein écran"
        className="fixed inset-0 z-50 flex flex-col bg-slate-100 dark:bg-[#0D0B16] overflow-hidden"
      >
        {/* Ambient SNCF Réseau Wallpaper Layer for Liquid Glass Refraction */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-22 dark:opacity-20 scale-105 blur-2xl"
          style={{
            backgroundImage: 'url("/assets/aistudio/13_SNCF_Reseau-Fond_Teams_28e7cee1.png")',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-white/55 dark:bg-[#0C0A15]/78"
        />

        {/* Floating Liquid Glass Top Command Dock */}
        <div className="relative z-10 p-3 pb-0">
          <div className="liquid-glass-strong rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
            {/* Left: Mode & Chain Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto max-w-full">
              <button
                type="button"
                onClick={() => setMultiMode((m) => !m)}
                title="Afficher une ou plusieurs chaînes simultanément"
                className={`liquid-btn inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border whitespace-nowrap shrink-0 cursor-pointer ${
                  multiMode
                    ? 'bg-[#9B6BAE] text-white border-[#9B6BAE]'
                    : 'bg-white/60 dark:bg-white/[0.06] border-slate-300/70 dark:border-white/12 text-slate-800 dark:text-slate-200'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                {multiMode ? 'Multi-chaînes' : 'Unique'}
              </button>

              <div className="liquid-segment p-1 rounded-xl flex items-center gap-0.5 overflow-x-auto">
                {LAYERS.map((layer) => {
                  const isActive = visibleLayers.includes(layer.id);
                  const busy = layerActivity[layer.id];
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      onClick={() => handleLayerClick(layer.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1 ${
                        isActive
                          ? 'bg-white dark:bg-white/15 text-slate-950 dark:text-[#F7B500] shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <span>{layer.short}</span>
                      {busy && (
                        <span className="text-[9px] font-mono font-bold text-[#E3562A] dark:text-[#F7B500]">
                          ●
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Train + Playback + Zoom + Drawer + Exit */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {!s.train.active ? (
                <button
                  type="button"
                  onClick={launchTrain}
                  className="liquid-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white whitespace-nowrap cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Lancer train
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopTrain}
                  className="liquid-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#E3562A] hover:bg-[#C84B6E] text-white whitespace-nowrap cursor-pointer"
                >
                  <Square className="w-3 h-3 fill-current" />
                  Retirer train
                </button>
              )}

              {/* Pause / Step / Speed */}
              <div className="liquid-segment p-0.5 rounded-xl flex items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  title="Pause / Reprendre (Espace)"
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1 cursor-pointer ${
                    paused
                      ? 'bg-[#F7B500] text-slate-950'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-white/50 dark:hover:bg-white/10'
                  }`}
                >
                  {paused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={stepOnce}
                  disabled={!paused}
                  title="Avancer de 0,25 s"
                  className="px-2 py-1 rounded-lg text-xs text-slate-700 dark:text-slate-200 hover:bg-white/50 dark:hover:bg-white/10 disabled:opacity-35 cursor-pointer"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                </button>
                {([1, 2, 4] as const).map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => setSimSpeed(spd)}
                    className={`px-2 py-1 rounded-lg text-[11px] font-mono font-semibold cursor-pointer ${
                      simSpeed === spd
                        ? 'bg-white dark:bg-white/15 text-slate-950 dark:text-[#F7B500] shadow-sm'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {spd}×
                  </button>
                ))}
              </div>

              {/* Zoom controls */}
              <div className="liquid-segment p-0.5 rounded-xl flex items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => adjustZoom(-0.15)}
                  aria-label="Dézoomer"
                  className="p-1.5 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-white/50 dark:hover:bg-white/10 cursor-pointer"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={resetViewport}
                  title="Réinitialiser zoom et position"
                  className="px-2 py-1 text-[11px] font-mono tabular-nums text-slate-800 dark:text-slate-200 cursor-pointer"
                >
                  {Math.round(zoom * 100)}%
                </button>
                <button
                  type="button"
                  onClick={() => adjustZoom(0.15)}
                  aria-label="Zoomer"
                  className="p-1.5 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-white/50 dark:hover:bg-white/10 cursor-pointer"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Toggle Pilotage Drawer */}
              <button
                type="button"
                onClick={() => setDrawerOpen((d) => !d)}
                className={`liquid-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border whitespace-nowrap cursor-pointer ${
                  drawerOpen
                    ? 'bg-[#C84B6E]/18 border-[#C84B6E] text-[#9F1239] dark:text-[#FDA4AF]'
                    : 'bg-white/60 dark:bg-white/[0.06] border-slate-300/70 dark:border-white/12 text-slate-800 dark:text-slate-200'
                }`}
              >
                {drawerOpen ? <PanelRightClose className="w-3.5 h-3.5" /> : <PanelRightOpen className="w-3.5 h-3.5" />}
                Pilotage
              </button>

              {/* Exit Fullscreen */}
              <button
                type="button"
                onClick={() => onSetFullscreen(false)}
                className="liquid-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-900 text-white dark:bg-white dark:text-slate-950 whitespace-nowrap cursor-pointer"
              >
                <Minimize2 className="w-3.5 h-3.5" />
                Quitter
              </button>
            </div>
          </div>
        </div>

        {/* Fullscreen Body: Zoomable Schematic Canvas + Collapsible Command Drawer */}
        <div className="relative z-10 flex-1 min-h-0 p-3 flex gap-3 overflow-hidden">
          {/* Interactive Pan/Zoom Canvas */}
          <div
            onPointerDown={handleCanvasPointerDown}
            onPointerMove={handleCanvasPointerMove}
            onPointerUp={handleCanvasPointerUp}
            onPointerLeave={handleCanvasPointerUp}
            onWheel={(e) => {
              if (e.ctrlKey || e.metaKey) {
                e.preventDefault();
                adjustZoom(e.deltaY < 0 ? 0.1 : -0.1);
              }
            }}
            className="relative flex-1 min-w-0 h-full liquid-glass rounded-2xl overflow-auto p-4 cursor-grab active:cursor-grabbing"
          >
            <div
              className="space-y-4 origin-top-left transition-transform duration-100"
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                width: '100%',
                maxWidth: multiMode ? '1180px' : '1280px',
                margin: '0 auto',
              }}
            >
              {visibleLayers.map((layer) => (
                <SchematicChainSvg
                  key={layer}
                  layer={layer}
                  state={s}
                  highlight={highlightCurrent}
                  selectedRelay={selectedRelay}
                  onSelectRelay={(k) => onSelectRelay(k)}
                  onToggleBreakpoint={toggleBreakpoint}
                  showChainBanner={true}
                />
              ))}
            </div>

            {/* Bottom-Left Floating Quick Relay Card (when a relay is selected in fullscreen) */}
            {activeRelayInfo && (
              <div className="fixed bottom-6 left-6 z-20 max-w-sm liquid-glass-strong rounded-2xl p-3.5 space-y-1.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-sm font-bold text-slate-900 dark:text-[#F7B500]">
                      {activeRelayInfo.code}
                    </span>
                    <span className="font-mono text-[11px] text-slate-600 dark:text-slate-300">
                      {activeRelayInfo.id === 'cag3'
                        ? activeRelayVal
                          ? 'Droite (B)'
                          : 'Gauche (C)'
                        : activeRelayVal
                          ? '▲ Excité (1)'
                          : '▼ Repos (0)'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectRelay(null)}
                    aria-label="Fermer la fiche relais"
                    className="p-1 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {activeRelayInfo.role}
                </p>
                <code className="block text-[10.5px] font-mono text-[#9B6BAE] dark:text-[#E9D5FF] break-words">
                  {activeRelayInfo.equation}
                </code>
              </div>
            )}
          </div>

          {/* Right Collapsible Liquid Glass Command Drawer */}
          {drawerOpen && (
            <FullscreenControlDrawer
              controller={controller}
              onClose={() => setDrawerOpen(false)}
            />
          )}
        </div>
      </div>
    );
  }

  // ============ STANDARD EMBEDDED VIEW ============
  return (
    <section
      aria-label="Schémas électriques PRS"
      className="liquid-glass rounded-2xl overflow-hidden flex flex-col"
    >
      {/* Header & Controls */}
      <div className="px-5 py-3.5 border-b border-slate-200/70 dark:border-white/10 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Schémas Électriques des Relais (Logique PRS)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Cliquez sur un contact ou une bobine · Passez en plein écran pour piloter tout le poste depuis le circuit.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMultiMode((m) => !m)}
              className={`liquid-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer whitespace-nowrap ${
                multiMode
                  ? 'bg-[#9B6BAE] text-white border-[#9B6BAE]'
                  : 'bg-white/60 dark:bg-white/[0.05] border-slate-300/80 dark:border-white/12 text-slate-700 dark:text-slate-300'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              {multiMode ? 'Multi-chaînes' : 'Chaîne unique'}
            </button>

            <button
              type="button"
              onClick={() => onToggleHighlight(!highlightCurrent)}
              className={`liquid-btn px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer whitespace-nowrap ${
                highlightCurrent
                  ? 'bg-[#F7B500]/18 border-[#F7B500] text-amber-900 dark:text-[#F7B500]'
                  : 'bg-white/60 dark:bg-white/[0.05] border-slate-300/80 dark:border-white/12 text-slate-600 dark:text-slate-400'
              }`}
            >
              Courant : {highlightCurrent ? 'Actif' : 'Off'}
            </button>

            {visibleLayers.includes('destructiona') && (
              <button
                type="button"
                onClick={toggleExKpg}
                className="liquid-btn px-3 py-1.5 rounded-xl text-xs font-medium border border-[#9B6BAE]/50 bg-[#9B6BAE]/12 text-[#6B21A8] dark:text-[#E9D5FF] hover:bg-[#9B6BAE]/20 cursor-pointer whitespace-nowrap"
              >
                {s.exkpg ? 'Ancien KPG' : 'Nouveau KPG'}
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                resetViewport();
                onSetFullscreen(true);
              }}
              className="liquid-btn inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-[#C84B6E] to-[#E3562A] text-white shadow-sm hover:opacity-95 cursor-pointer whitespace-nowrap"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              Plein écran (F)
            </button>
          </div>
        </div>

        {/* Apple-style Segmented Layer Selector */}
        <div className="liquid-segment flex items-center gap-1 p-1 rounded-xl overflow-x-auto">
          {LAYERS.map((layer) => {
            const active = visibleLayers.includes(layer.id);
            const busy = layerActivity[layer.id];
            return (
              <button
                key={layer.id}
                type="button"
                onClick={() => handleLayerClick(layer.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  active
                    ? 'bg-white dark:bg-white/15 text-slate-950 dark:text-[#F7B500] shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>{layer.label}</span>
                {busy && (
                  <span className="text-[10px] font-mono text-[#E3562A] dark:text-[#F7B500]">
                    [ON]
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Embedded Schematic Stage with Zoom controls */}
      <div className="p-4 bg-slate-950/90 dark:bg-[#0B0A14]/90 overflow-x-auto relative">
        <div className="flex items-center justify-end gap-1.5 mb-2">
          <button
            type="button"
            onClick={() => adjustZoom(-0.15)}
            aria-label="Dézoomer"
            className="p-1.5 rounded-lg bg-white/10 text-slate-200 hover:bg-white/20 cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="text-[11px] font-mono tabular-nums text-slate-300 px-1.5">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => adjustZoom(0.15)}
            aria-label="Zoomer"
            className="p-1.5 rounded-lg bg-white/10 text-slate-200 hover:bg-white/20 cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          {zoom !== 1 && (
            <button
              type="button"
              onClick={resetViewport}
              aria-label="Réinitialiser zoom"
              className="p-1.5 rounded-lg bg-white/10 text-slate-200 hover:bg-white/20 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div
          className="space-y-4 origin-top-left"
          style={{
            transform: `scale(${zoom})`,
            width: `${100 / zoom}%`,
            minWidth: '740px',
          }}
        >
          {visibleLayers.map((layer) => (
            <SchematicChainSvg
              key={layer}
              layer={layer}
              state={s}
              highlight={highlightCurrent}
              selectedRelay={selectedRelay}
              onSelectRelay={(k) => onSelectRelay(k)}
              onToggleBreakpoint={toggleBreakpoint}
              showChainBanner={multiMode}
            />
          ))}
        </div>
      </div>

      {/* Bottom Breakpoints Bar */}
      <div className="px-5 py-3 border-t border-slate-200/70 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 mr-1">
            Points d’arrêt :
          </span>
          {BREAKPOINT_BUTTONS.map((bp) => {
            const active = s.breakpoints[bp.key];
            return (
              <button
                key={bp.key}
                type="button"
                title={bp.desc}
                onClick={() => toggleBreakpoint(bp.key)}
                className={`liquid-btn px-2.5 py-1.5 rounded-lg text-xs font-mono font-medium border cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#C84B6E] text-white border-[#C84B6E]'
                    : 'bg-white/60 dark:bg-white/[0.05] border-slate-300/80 dark:border-white/12 text-slate-700 dark:text-slate-300 hover:border-[#C84B6E]'
                }`}
              >
                {active ? '⊘ ' : ''}
                {bp.label}
              </button>
            );
          })}
        </div>

        <span className="text-xs text-slate-500 dark:text-slate-400">
          Convention SNCF : <span className="font-mono text-[#9B6BAE] dark:text-[#D8B4FE]">/Relais</span> = contact repos (NC)
        </span>
      </div>
    </section>
  );
};
