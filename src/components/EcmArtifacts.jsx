import React from 'react';
import { Download, Printer } from 'lucide-react';

const ROLE_COLORS = {
  valve: '#1f8a8c',
  oxide: '#d9822b',
  base: '#1b365d'
};

function getElementRole(props) {
  if (props.valveMetal) return { key: 'valve', label: 'Valve Metal (Strong Passive Film)', color: ROLE_COLORS.valve };
  if (props.oxideFormer) return { key: 'oxide', label: 'Oxide Former', color: ROLE_COLORS.oxide };
  return { key: 'base', label: 'Active / Base Metal', color: ROLE_COLORS.base };
}

/**
 * 1. Interactive ECM Cell, Gap & Oxide-Film Schematic (SVG)
 */
export function EcmCellSchematic({
  ecmType,
  recommendedElectrolyte,
  predictions,
  descriptors,
  wtPct
}) {
  const topElements = Object.entries(wtPct)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([sym, val]) => `${sym} ${val.toFixed(1)}%`)
    .join(' · ');

  const voltageText = predictions.voltage
    ? `${predictions.voltage.mean.toFixed(1)} V (${predictions.voltage.min}–${predictions.voltage.max} V)`
    : '10–25 V (screen)';
  const iegText = predictions.ieg
    ? `${predictions.ieg.mean.toFixed(2)} mm`
    : '0.20–0.40 mm';
  const feedText = predictions.feedRate
    ? `${predictions.feedRate.mean.toFixed(2)} mm/min`
    : '0.3–1.0 mm/min';
  const rocText = predictions.overcut
    ? `${predictions.overcut.mean.toFixed(3)} mm`
    : 'Literature-dependent';

  const isPassivating =
    descriptors.valveMetalWt >= 30 || descriptors.oxideFormerWt >= 25;
  const filmThickness = isPassivating ? 7 : 3.5;

  return (
    <div className="artifact-card">
      <div className="artifact-head">
        <div>
          <h3>ECM Inter-Electrode Gap (IEG) &amp; Dissolution Schematic</h3>
          <p className="artifact-sub">
            Live process schematic for <strong>{ecmType === 'Any' ? 'Recommended ECM' : ecmType}</strong> with{' '}
            <strong>{recommendedElectrolyte}</strong>
          </p>
        </div>
        <span className="artifact-badge">Process Artifact</span>
      </div>

      <div className="svg-frame">
        <svg viewBox="0 0 680 280" className="ecm-svg" role="img" aria-label="ECM Cell Schematic">
          <defs>
            <linearGradient id="electrolyteGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#d4f1f4" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#bfe8ec" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#d4f1f4" stopOpacity="0.85" />
            </linearGradient>
            <linearGradient id="toolGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#b87333" />
              <stop offset="100%" stopColor="#8c4f1e" />
            </linearGradient>
            <linearGradient id="workGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#486581" />
              <stop offset="100%" stopColor="#243b53" />
            </linearGradient>
            <marker id="arrowTeal" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,1 L7,4 L0,7 Z" fill="#0f766e" />
            </marker>
            <marker id="arrowNavy" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
              <path d="M0,0.5 L6,3.5 L0,6.5 Z" fill="#1b365d" />
            </marker>
          </defs>

          {/* Power Supply Box */}
          <rect x="24" y="24" width="136" height="74" rx="8" fill="#f8fafc" stroke="#1b365d" strokeWidth="1.8" />
          <text x="92" y="45" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1b365d">
            {ecmType.includes('Pulsed') || ecmType.includes('Micro') ? 'PULSED DC SUPPLY' : 'DC POWER SUPPLY'}
          </text>
          <text x="92" y="64" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1f8a8c">
            {voltageText}
          </text>
          <text x="92" y="82" textAnchor="middle" fontSize="10" fill="#52606d">
            ω = {descriptors.omegaMm3Amin.toFixed(2)} mm³/(A·min)
          </text>

          {/* Cathode Wire (-) */}
          <polyline points="160,44 295,44 295,38" fill="none" stroke="#1b365d" strokeWidth="2" />
          <circle cx="176" cy="44" r="9" fill="#1b365d" />
          <text x="176" y="48" textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">-</text>

          {/* Anode Wire (+) */}
          <polyline points="92,98 92,232 210,232" fill="none" stroke="#b91c1c" strokeWidth="2" />
          <circle cx="92" cy="122" r="9" fill="#b91c1c" />
          <text x="92" y="126" textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">+</text>

          {/* Cathode Tool */}
          <rect x="295" y="24" width="110" height="86" rx="4" fill="url(#toolGrad)" stroke="#6b3b14" strokeWidth="1.5" />
          <text x="350" y="62" textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">
            CATHODE TOOL
          </text>
          <text x="350" y="79" textAnchor="middle" fontSize="10" fill="#fde68a">
            (Cu / Brass / SS)
          </text>

          {/* Feed Rate Arrow */}
          <line x1="430" y1="36" x2="430" y2="96" stroke="#1b365d" strokeWidth="2" markerEnd="url(#arrowNavy)" />
          <text x="440" y="62" fontSize="10.5" fontWeight="700" fill="#1b365d">Feed Rate (f)</text>
          <text x="440" y="77" fontSize="10.5" fill="#1f8a8c" fontWeight="700">{feedText}</text>

          {/* Electrolyte Flow Channel (IEG) */}
          <rect x="195" y="110" width="310" height="58" rx="4" fill="url(#electrolyteGrad)" />
          {/* Flow arrows */}
          <line x1="160" y1="139" x2="275" y2="139" stroke="#0f766e" strokeWidth="2.2" markerEnd="url(#arrowTeal)" />
          <line x1="425" y1="139" x2="535" y2="139" stroke="#0f766e" strokeWidth="2.2" markerEnd="url(#arrowTeal)" />
          <text x="155" y="128" fontSize="10" fontWeight="700" fill="#0f766e">Electrolyte In</text>
          <text x="475" y="128" fontSize="10" fontWeight="700" fill="#0f766e">Sludge / H₂ Out</text>
          <text x="350" y="143" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f5132">
            {recommendedElectrolyte}
          </text>

          {/* IEG Dimension Callout */}
          <line x1="275" y1="110" x2="275" y2="168" stroke="#1b365d" strokeWidth="1.4" strokeDasharray="3,2" />
          <text x="268" y="157" textAnchor="end" fontSize="10" fontWeight="700" fill="#1b365d">
            IEG ≈ {iegText}
          </text>

          {/* Hydroxide/Gas Bubbles in Gap */}
          <circle cx="315" cy="126" r="3" fill="#ffffff" stroke="#0f766e" strokeWidth="1" />
          <circle cx="342" cy="153" r="2.5" fill="#ffffff" stroke="#0f766e" strokeWidth="1" />
          <circle cx="372" cy="124" r="3.2" fill="#ffffff" stroke="#0f766e" strokeWidth="1" />
          <circle cx="395" cy="154" r="2.5" fill="#ffffff" stroke="#0f766e" strokeWidth="1" />

          {/* Stray Current / Overcut Brackets */}
          <path d="M295,112 Q280,140 278,168" fill="none" stroke="#d9822b" strokeWidth="1.6" strokeDasharray="4,3" />
          <path d="M405,112 Q420,140 422,168" fill="none" stroke="#d9822b" strokeWidth="1.6" strokeDasharray="4,3" />
          <text x="428" y="160" fontSize="10" fontWeight="700" fill="#b45309">
            Radial Overcut (ROC): {rocText}
          </text>

          {/* Passive Oxide Film Layer on Workpiece */}
          <rect
            x="210"
            y={168 - filmThickness / 2}
            width="280"
            height={filmThickness}
            fill={isPassivating ? '#f59e0b' : '#94a3b8'}
            opacity="0.88"
          />

          {/* Anode Workpiece */}
          <rect x="210" y="170" width="280" height="84" rx="4" fill="url(#workGrad)" stroke="#102a43" strokeWidth="1.5" />
          <text x="350" y="202" textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">
            ANODE WORKPIECE (ALLOY)
          </text>
          <text x="350" y="220" textAnchor="middle" fontSize="10.5" fill="#cbd5e1">
            {topElements}
          </text>
          <text x="350" y="238" textAnchor="middle" fontSize="10" fill="#fcd34d">
            Oxide Formers: {descriptors.oxideFormerWt.toFixed(1)} wt.% · ρ = {descriptors.rhoAlloy.toFixed(2)} g/cm³
          </text>

          {/* Right Legend Callout */}
          <rect x="520" y="176" width="146" height="78" rx="6" fill="#fffbeb" stroke="#d9822b" strokeWidth="1.2" />
          <text x="530" y="195" fontSize="10" fontWeight="700" fill="#92400e">PASSIVE FILM STATUS</text>
          <text x="530" y="212" fontSize="10" fill="#78350f">
            Valve Metals: {descriptors.valveMetalWt.toFixed(1)} wt.%
          </text>
          <text x="530" y="228" fontSize="10" fill="#78350f">
            E⁰ Spread: {descriptors.e0SpreadV.toFixed(2)} V
          </text>
          <text x="530" y="244" fontSize="10" fontWeight="700" fill="#b45309">
            {isPassivating ? 'Dense Oxide Barrier' : 'Moderate Film'}
          </text>
        </svg>
      </div>
    </div>
  );
}

/**
 * 2. Alloy Composition & Passivation Role Breakdown Chart
 */
export function AlloyCompositionChart({ wtPct, atPct, descriptors, elementProperties }) {
  const sorted = Object.keys(wtPct)
    .map((sym) => ({
      sym,
      wt: wtPct[sym],
      at: atPct[sym],
      props: elementProperties[sym],
      role: getElementRole(elementProperties[sym])
    }))
    .sort((a, b) => b.wt - a.wt);

  return (
    <div className="artifact-card">
      <div className="artifact-head">
        <div>
          <h3>Elemental Composition &amp; Passivation Role Breakdown</h3>
          <p className="artifact-sub">
            Normalized wt.% vs at.% distribution grouped by electrochemical dissolution behavior
          </p>
        </div>
        <span className="artifact-badge">Material Artifact</span>
      </div>

      {/* Stacked wt.% bar */}
      <div className="stacked-bar" aria-label="Normalized weight percent stacked bar">
        {sorted.map((item) => (
          <div
            key={item.sym}
            className="stacked-seg"
            style={{ width: `${Math.max(item.wt, 2)}%`, backgroundColor: item.role.color }}
            title={`${item.sym}: ${item.wt.toFixed(1)} wt.% (${item.role.label})`}
          >
            {item.wt >= 9 ? `${item.sym} ${item.wt.toFixed(0)}%` : ''}
          </div>
        ))}
      </div>

      <div className="legend-row">
        <span><i style={{ background: ROLE_COLORS.valve }} /> Valve Metal (Ti, Al, Nb, Zr)</span>
        <span><i style={{ background: ROLE_COLORS.oxide }} /> Oxide Former (Cr, Mo, V, W, Si, Mg)</span>
        <span><i style={{ background: ROLE_COLORS.base }} /> Active Base Metal (Ni, Fe, Cu, Co, Mn, Zn)</span>
      </div>

      <div className="bar-list">
        {sorted.map((item) => (
          <div key={item.sym} className="bar-row">
            <div className="bar-label">
              <strong>{item.sym}</strong>
              <span>{item.props.name} (z={item.props.z})</span>
            </div>
            <div className="bar-track">
              <div
                className="bar-fill"
                style={{ width: `${item.wt}%`, backgroundColor: item.role.color }}
              />
            </div>
            <div className="bar-nums">
              {item.wt.toFixed(1)} wt.% <span>({item.at.toFixed(1)} at.%)</span>
            </div>
          </div>
        ))}
      </div>

      <div className="risk-strip">
        <div>
          <span>Mixing Entropy (S_mix / R)</span>
          <strong>{descriptors.sMixR.toFixed(2)}</strong>
        </div>
        <div>
          <span>Mean E⁰</span>
          <strong>{descriptors.meanE0.toFixed(2)} V</strong>
        </div>
        <div>
          <span>Atomic Mismatch (δ)</span>
          <strong>{descriptors.deltaPct.toFixed(2)}%</strong>
        </div>
      </div>
    </div>
  );
}

/**
 * 3. Faraday Dissolution Curve (MRR vs Current) + Literature Comparison Bars
 */
export function FaradayAndLiteratureCharts({
  descriptors,
  ideaCurrentA,
  topMatches
}) {
  const omega = descriptors.omegaMm3Amin;
  const parsedCurrent = Number(ideaCurrentA);
  const hasUserCurrent = Number.isFinite(parsedCurrent) && parsedCurrent > 0;
  const maxCurrent = hasUserCurrent ? Math.max(200, Math.ceil((parsedCurrent * 1.25) / 50) * 50) : 200;
  const maxMrr = Math.max(10, omega * maxCurrent * 1.1);

  const W = 540;
  const H = 210;
  const padL = 54;
  const padR = 20;
  const padT = 18;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const toX = (c) => padL + (c / maxCurrent) * plotW;
  const toY = (m) => padT + plotH - (m / maxMrr) * plotH;

  const x0 = toX(0);
  const y0 = toY(0);
  const xMax = toX(maxCurrent);
  const y100 = toY(omega * maxCurrent);
  const y60 = toY(0.6 * omega * maxCurrent);

  const userMrr = hasUserCurrent ? omega * parsedCurrent : null;
  const ux = hasUserCurrent ? toX(parsedCurrent) : null;
  const uy = hasUserCurrent ? toY(userMrr) : null;

  const maxMatchMrr = Math.max(
    1,
    ...topMatches.map((m) => (Number.isFinite(m.record.mrrMm3Min) ? m.record.mrrMm3Min : 0))
  );

  return (
    <div className="artifacts-two-col">
      {/* Faraday Chart */}
      <div className="artifact-card">
        <div className="artifact-head">
          <div>
            <h3>Faraday Dissolution Curve (MRR vs. Current)</h3>
            <p className="artifact-sub">
              Theoretical 100% current efficiency vs. 60% passive-film efficiency band
            </p>
          </div>
          <span className="artifact-badge">Physics Curve</span>
        </div>

        <svg viewBox={`0 0 ${W} ${H}`} className="ecm-svg" role="img" aria-label="Faraday MRR vs Current Chart">
          {/* Grid lines */}
          {[0.25, 0.5, 0.75, 1].map((frac) => {
            const gy = padT + plotH * (1 - frac);
            const val = (maxMrr * frac).toFixed(0);
            return (
              <g key={frac}>
                <line x1={padL} y1={gy} x2={W - padR} y2={gy} stroke="#e2e8f0" strokeWidth="1" />
                <text x={padL - 6} y={gy + 4} textAnchor="end" fontSize="9.5" fill="#52606d">
                  {val}
                </text>
              </g>
            );
          })}

          {/* Axes */}
          <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#334e68" strokeWidth="1.4" />
          <line x1={padL} y1={padT + plotH} x2={W - padR} y2={padT + plotH} stroke="#334e68" strokeWidth="1.4" />

          {/* Shaded Efficiency Envelope (60% to 100%) */}
          <polygon
            points={`${x0},${y0} ${xMax},${y100} ${xMax},${y60}`}
            fill="#1f8a8c"
            opacity="0.16"
          />

          {/* 100% Faraday Line */}
          <line x1={x0} y1={y0} x2={xMax} y2={y100} stroke="#1b365d" strokeWidth="2.4" />
          {/* 60% Efficiency Line */}
          <line x1={x0} y1={y0} x2={xMax} y2={y60} stroke="#1f8a8c" strokeWidth="1.8" strokeDasharray="5,4" />

          {/* User Operating Point */}
          {hasUserCurrent && (
            <g>
              <line x1={ux} y1={padT + plotH} x2={ux} y2={uy} stroke="#d9822b" strokeWidth="1.4" strokeDasharray="3,3" />
              <line x1={padL} y1={uy} x2={ux} y2={uy} stroke="#d9822b" strokeWidth="1.4" strokeDasharray="3,3" />
              <circle cx={ux} cy={uy} r="5.5" fill="#d9822b" stroke="#fff" strokeWidth="1.5" />
              <text x={Math.min(ux + 8, W - 120)} y={Math.max(uy - 8, 16)} fontSize="10" fontWeight="700" fill="#b45309">
                {parsedCurrent} A → {userMrr.toFixed(1)} mm³/min
              </text>
            </g>
          )}

          {/* X-axis ticks */}
          {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
            const cx = padL + plotW * frac;
            return (
              <text key={frac} x={cx} y={H - 14} textAnchor="middle" fontSize="9.5" fill="#52606d">
                {Math.round(maxCurrent * frac)} A
              </text>
            );
          })}

          <text x={W / 2} y={H - 2} textAnchor="middle" fontSize="10" fontWeight="700" fill="#1b365d">
            Applied Machining Current (A)
          </text>
          <text
            x="14"
            y={H / 2}
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            fill="#1b365d"
            transform={`rotate(-90 14 ${H / 2})`}
          >
            MRR (mm³/min)
          </text>
        </svg>
        <div className="legend-row" style={{ marginTop: 4 }}>
          <span><i style={{ background: '#1b365d' }} /> 100% Faraday Limit</span>
          <span><i style={{ background: '#1f8a8c' }} /> 60–100% Real Dissolution Band</span>
          {hasUserCurrent && <span><i style={{ background: '#d9822b' }} /> Your Planned Current</span>}
        </div>
      </div>

      {/* Literature Similarity & Voltage/MRR Comparison */}
      <div className="artifact-card">
        <div className="artifact-head">
          <div>
            <h3>Closest Literature Benchmark Comparison</h3>
            <p className="artifact-sub">
              Alloy similarity %, experimental voltage, and reported MRR across top matches
            </p>
          </div>
          <span className="artifact-badge">Literature Artifact</span>
        </div>

        <div className="bench-list">
          {topMatches.map(({ record, similarityPct }) => {
            const mrrPct = Number.isFinite(record.mrrMm3Min)
              ? Math.max(6, Math.min(100, (Math.log10(record.mrrMm3Min + 1) / Math.log10(maxMatchMrr + 1)) * 100))
              : 0;
            return (
              <div key={record.id} className="bench-row">
                <div className="row-between">
                  <strong className="bench-title">
                    {record.alloyName} · {record.ecmType}
                  </strong>
                  <span className="bench-meta">
                    {similarityPct}% match · {record.voltageV} V
                  </span>
                </div>
                <div className="bench-bars">
                  <div className="bench-bar-track" title={`Alloy Match: ${similarityPct}%`}>
                    <div className="bench-bar-sim" style={{ width: `${similarityPct}%` }} />
                  </div>
                  {Number.isFinite(record.mrrMm3Min) ? (
                    <div className="bench-mrr-note">
                      Reported MRR: <strong>{record.mrrMm3Min} mm³/min</strong> ({record.electrolyte})
                      <div className="bench-bar-track">
                        <div className="bench-bar-mrr" style={{ width: `${mrrPct}%` }} />
                      </div>
                    </div>
                  ) : (
                    <div className="bench-mrr-note">
                      Reported: {record.raUm !== null ? `Ra ${record.raUm} µm` : ''}{' '}
                      {record.overcutMm !== null ? `ROC ${record.overcutMm} mm` : ''} ({record.electrolyte})
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/**
 * 4. Exportable Engineering Screening Report Artifact (.md download + Print)
 */
export function ExportArtifactsBar({
  result,
  basis,
  ecmType,
  electrolytePref,
  goal,
  userIdea
}) {
  const buildMarkdownReport = () => {
    const lines = [
      '# ECM Alloy Intelligence — Engineering Screening Report',
      `**Course Context:** MEDX55 | Advanced Machining Process`,
      `**Generated:** ${new Date().toISOString().split('T')[0]}`,
      '',
      '## 1. Input Configuration & Normalized Composition',
      `- **Declared Basis:** ${basis}.% (Input sum: ${result.normalized.rawSum.toFixed(1)}%)`,
      `- **ECM Operation:** ${ecmType}`,
      `- **Electrolyte Preference:** ${electrolytePref}`,
      `- **Machining Priority:** ${goal}`,
      ...(userIdea.currentA ? [`- **Planned Current:** ${userIdea.currentA} A`] : []),
      ...(userIdea.voltageV ? [`- **Target Voltage:** ${userIdea.voltageV} V`] : []),
      '',
      '| Element | wt.% | at.% |',
      '|---|---:|---:|',
      ...Object.keys(result.normalized.wtPct).map(
        (sym) =>
          `| ${sym} | ${result.normalized.wtPct[sym].toFixed(2)} | ${result.normalized.atPct[sym].toFixed(2)} |`
      ),
      '',
      '## 2. Computed Alloy Physics & Faraday Descriptors',
      `- **Alloy Density (ρ):** ${result.descriptors.rhoAlloy.toFixed(2)} g/cm³`,
      `- **Faraday Volumetric Equivalent (ω):** ${result.descriptors.omegaMm3Amin.toFixed(3)} mm³/(A·min)`,
      `- **Valence Electron Concentration (VEC):** ${result.descriptors.vec.toFixed(2)}`,
      `- **Atomic Size Mismatch (δ):** ${result.descriptors.deltaPct.toFixed(2)}%`,
      `- **Oxide-Former Fraction:** ${result.descriptors.oxideFormerWt.toFixed(1)} wt.%`,
      `- **Micro-Galvanic E⁰ Spread:** ${result.descriptors.e0SpreadV.toFixed(2)} V`,
      `- **Phase Cue:** ${result.descriptors.phaseCue}`,
      `- **Passivation Tendency:** ${result.descriptors.passivationRisk}`,
      '',
      '## 3. Predicted ECM Parameter Windows',
      `- **Data Coverage Status:** ${result.coverageLevel}`,
      `- **Recommended Electrolyte:** ${result.recommendedElectrolyte} — ${result.electrolyteRationale}`,
      ...(result.predictions.voltage
        ? [`- **Candidate Voltage:** ${result.predictions.voltage.mean.toFixed(1)} V (Range: ${result.predictions.voltage.min}–${result.predictions.voltage.max} V)`]
        : []),
      ...(result.predictions.feedRate
        ? [`- **Feed Rate:** ${result.predictions.feedRate.mean.toFixed(2)} mm/min`]
        : []),
      ...(result.predictions.ieg
        ? [`- **Inter-Electrode Gap (IEG):** ${result.predictions.ieg.mean.toFixed(2)} mm`]
        : []),
      ...(result.predictions.mrr
        ? [`- **Literature-Weighted MRR:** ${result.predictions.mrr.mean.toFixed(2)} mm³/min`]
        : []),
      ...(result.faradayEstimateMm3Min
        ? [`- **Theoretical Faraday MRR at ${userIdea.currentA} A (100% eff.):** ${result.faradayEstimateMm3Min.toFixed(2)} mm³/min`]
        : []),
      ...(result.predictions.ra
        ? [`- **Estimated Surface Roughness (Ra):** ${result.predictions.ra.mean.toFixed(2)} µm`]
        : []),
      ...(result.predictions.overcut
        ? [`- **Estimated Radial Overcut (ROC):** ${result.predictions.overcut.mean.toFixed(3)} mm`]
        : []),
      ...(result.oodWarning ? ['', `> **Warning:** ${result.oodWarning}`] : []),
      '',
      '## 4. Closest Verified Peer-Reviewed References',
      ...result.topMatches.map(
        ({ record, similarityPct }) =>
          `- **${record.alloyName}** (${similarityPct}% match) — ${record.ecmType}, ${record.electrolyte} (${record.voltageV} V): ${record.authors}, *${record.journal}*. [DOI](${record.doiUrl})`
      ),
      '',
      '---',
      '*Research decision-support screening report. Validate via potentiodynamic polarization and benchtop ECM trials prior to industrial machining.*'
    ];
    return lines.join('\n');
  };

  const handleDownloadMd = () => {
    const content = buildMarkdownReport();
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ecm-screening-report-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="export-bar">
      <div className="export-copy">
        <strong>Engineering Screening Artifacts</strong>
        <span>Export a full Markdown lab report or print/save as PDF for documentation.</span>
      </div>
      <div className="export-actions">
        <button type="button" className="btn-export" onClick={handleDownloadMd}>
          <Download size={15} /> Download Report (.md)
        </button>
        <button type="button" className="btn-export primary" onClick={handlePrint}>
          <Printer size={15} /> Print / Save PDF
        </button>
      </div>
    </div>
  );
}
