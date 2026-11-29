import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Activity,
  Check,
  Copy,
  Eye,
  Info,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  SwatchBook,
  Type,
  X,
} from 'lucide-react';
import './style.css';

const presets = [
  { name: 'Ocean', fg: '#123B5D', bg: '#E8F5FF' },
  { name: 'Forest', fg: '#174D36', bg: '#EAF7EF' },
  { name: 'Berry', fg: '#642D55', bg: '#FCEEF7' },
  { name: 'Midnight', fg: '#FFFFFF', bg: '#172554' },
  { name: 'Warm', fg: '#713B16', bg: '#FFF4E5' },
];

const simulations = [
  { id: 'normal', label: 'Normal vision', desc: 'Standard color perception' },
  { id: 'protanopia', label: 'Protanopia', desc: 'Reduced sensitivity to red' },
  { id: 'deuteranopia', label: 'Deuteranopia', desc: 'Reduced sensitivity to green' },
  { id: 'tritanopia', label: 'Tritanopia', desc: 'Reduced sensitivity to blue' },
  { id: 'achromatopsia', label: 'Monochromacy', desc: 'Little or no color perception' },
];

const filters = {
  normal: 'none',
  protanopia: 'url(#protanopia)',
  deuteranopia: 'url(#deuteranopia)',
  tritanopia: 'url(#tritanopia)',
  achromatopsia: 'grayscale(1)',
};

function hexToRgb(hex) {
  const value = hex.replace('#', '');
  return [0, 2, 4].map((index) => parseInt(value.slice(index, index + 2), 16));
}

function luminance(hex) {
  return hexToRgb(hex)
    .map((value) => {
      const channel = value / 255;
      return channel <= 0.04045
        ? channel / 12.92
        : ((channel + 0.055) / 1.055) ** 2.4;
    })
    .reduce((total, value, index) => {
      return total + value * [0.2126, 0.7152, 0.0722][index];
    }, 0);
}

function contrast(colorA, colorB) {
  const [lighter, darker] = [luminance(colorA), luminance(colorB)].sort(
    (a, b) => b - a,
  );
  return (lighter + 0.05) / (darker + 0.05);
}

function blendColors(start, end, amount) {
  const startRgb = hexToRgb(start);
  const endRgb = hexToRgb(end);
  const result = startRgb.map((value, index) =>
    Math.round(value + (endRgb[index] - value) * amount),
  );

  return `#${result
    .map((value) => value.toString(16).padStart(2, '0'))
    .join('')}`.toUpperCase();
}

function getAccessibleSuggestion(foreground, background, target = 4.5) {
  const candidates = [];

  ['#000000', '#FFFFFF'].forEach((endpoint) => {
    if (contrast(endpoint, background) < target) {
      return;
    }

    let low = 0;
    let high = 1;

    for (let iteration = 0; iteration < 24; iteration += 1) {
      const middle = (low + high) / 2;
      const candidate = blendColors(foreground, endpoint, middle);

      if (contrast(candidate, background) >= target) {
        high = middle;
      } else {
        low = middle;
      }
    }

    // Rounding RGB channels can move the result just below the target.
    // Keep moving toward the valid endpoint until the rounded color passes.
    let suggested = blendColors(foreground, endpoint, high);
    let amount = high;

    while (contrast(suggested, background) < target && amount < 1) {
      amount = Math.min(1, amount + 0.0001);
      suggested = blendColors(foreground, endpoint, amount);
    }

    candidates.push({
      color: suggested,
      ratio: contrast(suggested, background),
      distance: amount,
    });
  });

  candidates.sort((a, b) => a.distance - b.distance);
  return candidates[0] || null;
}

function App() {
  const [fg, setFg] = useState('#123B5D');
  const [bg, setBg] = useState('#E8F5FF');
  const [mode, setMode] = useState('normal');
  const [sample, setSample] = useState('A');
  const [copied, setCopied] = useState('');

  const ratio = useMemo(() => contrast(fg, bg), [fg, bg]);
  const suggestion = useMemo(
    () => getAccessibleSuggestion(fg, bg, 4.5),
    [fg, bg],
  );

  const score = ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA Large' : 'Fail';
  const passNormal = ratio >= 4.5;
  const passLarge = ratio >= 3;

  const copy = async (value, key) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      window.setTimeout(() => setCopied(''), 1500);
    } catch {
      setCopied('Select and copy manually');
    }
  };

  const setPreset = (preset) => {
    setFg(preset.fg);
    setBg(preset.bg);
  };

  const swap = () => {
    setFg(bg);
    setBg(fg);
  };

  const randomize = () => {
    const preset = presets[Math.floor(Math.random() * presets.length)];
    setPreset(preset);
  };

  const reset = () => {
    setFg('#123B5D');
    setBg('#E8F5FF');
    setMode('normal');
  };

  return (
    <>
      <svg aria-hidden="true" className="svg-defs">
        <filter id="protanopia" colorInterpolationFilters="sRGB">
          <feColorMatrix
            type="matrix"
            values="0.567 0.433 0 0 0 0.558 0.442 0 0 0 0 0.242 0.758 0 0 0 0 0 1 0"
          />
        </filter>
        <filter id="deuteranopia" colorInterpolationFilters="sRGB">
          <feColorMatrix
            type="matrix"
            values="0.625 0.375 0 0 0 0.7 0.3 0 0 0 0 0.3 0.7 0 0 0 0 0 1 0"
          />
        </filter>
        <filter id="tritanopia" colorInterpolationFilters="sRGB">
          <feColorMatrix
            type="matrix"
            values="0.95 0.05 0 0 0 0 0.433 0.567 0 0 0 0.475 0.525 0 0 0 0 0 1 0"
          />
        </filter>
      </svg>

      <header className="topbar">
        <a className="brand" href="#top" aria-label="ColorBlind home">
          <span className="brand-icon"><Eye size={19} /></span>
          color<span>blind</span>
        </a>
        <nav aria-label="Main navigation">
          <a href="#checker">Contrast checker</a>
          <a href="#simulator">Vision simulator</a>
          <a href="#guide">Guidelines</a>
        </nav>
        <span className="top-tag">
          <ShieldCheck size={15} /> Built for inclusive design
        </span>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="pulse" /> THE ACCESSIBILITY PLAYGROUND
            </div>
            <h1>
              Design for <em>every</em>
              <br />
              kind of vision.
            </h1>
            <p>
              Make your colors work harder. Test contrast, preview real interface
              elements, and explore how your palette may appear to people with
              different types of color vision.
            </p>
            <div className="hero-actions">
              <a className="primary-btn" href="#checker">
                Check my colors <span>→</span>
              </a>
              <span className="hero-note">
                <ShieldCheck size={16} /> WCAG 2.2 contrast guidance
              </span>
            </div>
          </div>

          <div className="hero-art" aria-label="Illustration of overlapping color swatches">
            <div className="art-orbit orbit-one" />
            <div className="art-orbit orbit-two" />
            <div className="swatch-card card-back">
              <span>COLOR IS</span>
              <b>FOR ALL.</b>
              <div className="mini-bars"><i /><i /><i /><i /></div>
            </div>
            <div className="swatch-card card-front">
              <div className="art-dots"><i /><i /><i /></div>
              <div className="art-blocks"><i /><i /><i /><i /></div>
              <small>
                ACCESSIBILITY
                <br />
                STARTS HERE
              </small>
            </div>
            <div className="art-sticker">
              <Eye size={22} />
              <span>
                See the
                <br />
                difference
              </span>
            </div>
          </div>
        </section>

        <section className="workspace" id="checker">
          <div className="section-heading">
            <div>
              <div className="eyebrow">01 / COLOR CONTRAST</div>
              <h2>Find your accessible pair.</h2>
              <p>Choose two colors and get an instant WCAG contrast result.</p>
            </div>
            <button className="text-button" onClick={reset} type="button">
              <RefreshCw size={15} /> Reset
            </button>
          </div>

          <div className="checker-grid">
            <div className="panel color-panel">
              <div className="panel-title">
                <span><SwatchBook size={17} /> Color controls</span>
                <button
                  className="icon-button"
                  onClick={swap}
                  type="button"
                  aria-label="Swap foreground and background colors"
                >
                  <RefreshCw size={16} />
                </button>
              </div>

              <div className="color-inputs">
                <ColorInput label="Text color" value={fg} onChange={setFg} />
                <ColorInput label="Background color" value={bg} onChange={setBg} />
              </div>

              <div className="preset-label">TRY A STARTING PALETTE</div>
              <div className="presets">
                {presets.map((preset) => (
                  <button
                    key={preset.name}
                    className="preset"
                    onClick={() => setPreset(preset)}
                    type="button"
                    aria-label={`Use ${preset.name} color palette`}
                  >
                    <span style={{ background: preset.bg }}>
                      <i style={{ background: preset.fg }} />
                    </span>
                    {preset.name}
                  </button>
                ))}
              </div>

              <button className="random-btn" onClick={randomize} type="button">
                <Sparkles size={15} /> Surprise me with a palette
              </button>
            </div>

            <div className="panel result-panel">
              <div className="panel-title">
                <span><Activity size={17} /> Contrast result</span>
                <span className={`status-pill ${passNormal ? 'good' : passLarge ? 'warn' : 'bad'}`}>
                  {score}
                </span>
              </div>
              <div className="ratio-line">
                <strong>
                  {ratio.toFixed(2)}<small>:1</small>
                </strong>
                <span>Contrast ratio</span>
              </div>
              <div className="meter">
                <span style={{ width: `${Math.min(100, (ratio / 21) * 100)}%` }} />
              </div>
              <div className="criteria">
                <Criterion label="Normal text" detail="4.5:1 required" pass={ratio >= 4.5} />
                <Criterion label="Large text" detail="3:1 required" pass={ratio >= 3} />
                <Criterion label="Enhanced (AAA)" detail="7:1 required" pass={ratio >= 7} />
              </div>
              <div className="result-foot">
                <Info size={15} /> Contrast is calculated using the WCAG relative luminance formula.
              </div>
            </div>
          </div>

          <section className="suggestion-panel panel" aria-labelledby="suggestion-heading">
            <div className="panel-title">
              <span id="suggestion-heading"><Sparkles size={17} /> Smart Color Suggestions</span>
              <span className={`status-pill ${passNormal ? 'good' : 'warn'}`}>
                {passNormal ? 'PASSING' : 'AUTO CHECK'}
              </span>
            </div>

            {passNormal ? (
              <p className="suggestion-message" role="status">
                Excellent! Your current text and background colors already meet WCAG AA
                contrast for normal text.
              </p>
            ) : suggestion ? (
              <>
                <p className="suggestion-message">
                  Your current combination does not meet the 4.5:1 WCAG AA target.
                  This is the closest suggested text color found while keeping your
                  background unchanged.
                </p>

                <div className="suggestion-colors">
                  <div>
                    <span>Current text color</span>
                    <div className="suggestion-swatch">
                      <i style={{ background: fg }} aria-hidden="true" />
                      <b>{fg.toUpperCase()}</b>
                    </div>
                  </div>
                  <div>
                    <span>Suggested text color</span>
                    <div className="suggestion-swatch">
                      <i style={{ background: suggestion.color }} aria-hidden="true" />
                      <b>{suggestion.color}</b>
                    </div>
                  </div>
                </div>

                <div className="suggestion-result">
                  <span>Suggested contrast ratio</span>
                  <strong>{suggestion.ratio.toFixed(2)}:1</strong>
                </div>

                <button
                  className="apply-suggestion"
                  onClick={() => setFg(suggestion.color)}
                  type="button"
                >
                  <Check size={15} /> Apply Suggestion
                </button>
              </>
            ) : (
              <p className="suggestion-message" role="status">
                This background cannot reach a 4.5:1 contrast ratio with either black
                or white text. Try changing the background color.
              </p>
            )}
          </section>

          <div className="preview-panel panel">
            <div className="preview-head">
              <div>
                <div className="panel-kicker">LIVE PREVIEW</div>
                <h3>See your colors in context</h3>
              </div>
              <div className="preview-controls" aria-label="Preview type">
                <button
                  className={sample === 'A' ? 'selected' : ''}
                  onClick={() => setSample('A')}
                  type="button"
                  aria-pressed={sample === 'A'}
                >
                  Article
                </button>
                <button
                  className={sample === 'UI' ? 'selected' : ''}
                  onClick={() => setSample('UI')}
                  type="button"
                  aria-pressed={sample === 'UI'}
                >
                  UI elements
                </button>
              </div>
            </div>

            <div className="preview-canvas" style={{ background: bg, color: fg }}>
              {sample === 'A' ? (
                <article className="sample-article">
                  <div className="sample-meta" style={{ color: fg }}>
                    DESIGN NOTES&nbsp; · &nbsp;5 MIN READ
                  </div>
                  <h2>Good design includes everyone.</h2>
                  <p>
                    Color should communicate clearly, not create barriers. Thoughtful
                    contrast makes content easier to read in different lighting
                    conditions and for people with varied visual needs.
                  </p>
                  <a href="#guide" style={{ color: fg }}>
                    Explore the principles <span aria-hidden="true">→</span>
                  </a>
                </article>
              ) : (
                <div className="sample-ui">
                  <div className="sample-nav">
                    <b>Studio</b>
                    <span>Work&nbsp;&nbsp; About&nbsp;&nbsp; Contact</span>
                  </div>
                  <div className="sample-content">
                    <div>
                      <small>YOUR NEXT IDEA</small>
                      <h2>
                        Make it
                        <br />
                        meaningful.
                      </h2>
                      <p>Simple interfaces. Better experiences.</p>
                      <button style={{ background: fg, color: bg }} type="button">
                        Get started
                      </button>
                    </div>
                    <div className="sample-tile" style={{ borderColor: fg }}>
                      <Sparkles size={30} />
                      <b>
                        Made for
                        <br />
                        everyone.
                      </b>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="preview-caption">
              <span><span className="caption-dot" /> Live color preview</span>
              <button
                onClick={() =>
                  copy(
                    `Text: ${fg}\nBackground: ${bg}\nContrast: ${ratio.toFixed(2)}:1`,
                    'preview',
                  )
                }
                type="button"
              >
                {copied === 'preview' ? <Check size={14} /> : <Copy size={14} />}
                {copied === 'preview' ? 'Copied' : 'Copy color report'}
              </button>
            </div>
          </div>
        </section>

        <section className="sim-section" id="simulator">
          <div className="section-heading">
            <div>
              <div className="eyebrow">02 / COLOR VISION SIMULATOR</div>
              <h2>A different point of view.</h2>
              <p>Preview a sample interface through common color-vision simulations.</p>
            </div>
          </div>

          <div className="sim-layout">
            <div className="sim-options panel">
              {simulations.map((simulation) => (
                <button
                  key={simulation.id}
                  onClick={() => setMode(simulation.id)}
                  className={`sim-option ${mode === simulation.id ? 'active' : ''}`}
                  type="button"
                  aria-pressed={mode === simulation.id}
                >
                  <span className="radio" aria-hidden="true" />
                  <span>
                    <b>{simulation.label}</b>
                    <small>{simulation.desc}</small>
                  </span>
                  {mode === simulation.id && <Check size={16} />}
                </button>
              ))}
              <p className="sim-disclaimer">
                <Info size={14} /> Simulations are approximations for learning and design
                review, not a medical or diagnostic tool.
              </p>
            </div>

            <div className="sim-preview panel">
              <div className="sim-preview-head">
                <span>PREVIEW MODE</span>
                <span className="mode-name">
                  {simulations.find((simulation) => simulation.id === mode).label}
                </span>
              </div>
              <div className="vision-canvas" style={{ filter: filters[mode] }}>
                <div className="vision-top">
                  <b>COLOR STUDIO</b>
                  <span>Explore&nbsp;&nbsp; Learn&nbsp;&nbsp; Share</span>
                </div>
                <div className="vision-content">
                  <div>
                    <small>COLOR PALETTE / 01</small>
                    <h3>
                      Expressive
                      <br />
                      by nature.
                    </h3>
                    <p>Five colors. One thoughtful system.</p>
                    <button type="button">Explore palette</button>
                  </div>
                  <div className="palette-stack">
                    <i /><i /><i /><i /><i />
                  </div>
                </div>
                <div className="vision-footer">
                  <span>01 — 05</span>
                  <span>DESIGNED WITH CARE</span>
                </div>
              </div>
              <p className="sim-note">
                The same sample is shown in each mode so you can compare how color
                relationships change.
              </p>
            </div>
          </div>
        </section>

        <section className="guidelines" id="guide">
          <div className="guideline-intro">
            <div className="eyebrow">03 / QUICK GUIDELINES</div>
            <h2>
              Good contrast.
              <br />
              <em>Better access.</em>
            </h2>
            <p>
              Contrast is one part of accessibility. Combine it with clear language,
              visible focus states, and cues that don't rely on color alone.
            </p>
          </div>
          <div className="guideline-cards">
            <div className="guideline-card">
              <span className="guide-number">01</span>
              <Type size={20} />
              <h3>Readable text</h3>
              <p>Use at least 4.5:1 contrast for normal-sized text and 3:1 for large text.</p>
            </div>
            <div className="guideline-card">
              <span className="guide-number">02</span>
              <Eye size={20} />
              <h3>Don't rely on color</h3>
              <p>Pair color with labels, icons, patterns, or other visual indicators.</p>
            </div>
            <div className="guideline-card">
              <span className="guide-number">03</span>
              <ShieldCheck size={20} />
              <h3>Test real states</h3>
              <p>Check hover, focus, disabled, error, and success states—not just the default view.</p>
            </div>
          </div>
        </section>

        <section className="closing">
          <div>
            <div className="eyebrow">DESIGN IS FOR EVERYONE</div>
            <h2>
              Make the web a little
              <br />
              more welcoming.
            </h2>
            <p>Small color choices can make a big difference.</p>
          </div>
          <a href="#checker" className="closing-link">
            Test another palette <span>↑</span>
          </a>
        </section>
      </main>

      <footer>
        <a className="brand" href="#top">
          <span className="brand-icon"><Eye size={17} /></span>
          color<span>blind</span>
        </a>
        <span>Built with care · Frontend accessibility playground</span>
        <a href="#guide">Accessibility notes ↑</a>
      </footer>
    </>
  );
}

function ColorInput({ label, value, onChange }) {
  return (
    <label className="color-field">
      <span>{label}</span>
      <div className="color-control">
        <input
          aria-label={`${label} color picker`}
          type="color"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        <input
          aria-label={`${label} hex value`}
          className="hex-input"
          value={value.toUpperCase()}
          maxLength={7}
          onChange={(event) => {
            const nextValue = event.target.value;
            if (/^#[0-9A-Fa-f]{6}$/.test(nextValue)) {
              onChange(nextValue);
            }
          }}
        />
        <span className="hex-hint">HEX</span>
      </div>
    </label>
  );
}

function Criterion({ label, detail, pass }) {
  return (
    <div className="criterion">
      <span className={`criterion-icon ${pass ? 'pass' : 'fail'}`}>
        {pass ? <Check size={13} /> : <X size={13} />}
      </span>
      <span className="criterion-label">
        {label}
        <small>{detail}</small>
      </span>
      <b className={pass ? 'pass-text' : 'fail-text'}>{pass ? 'Pass' : 'Fail'}</b>
    </div>
  );
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
