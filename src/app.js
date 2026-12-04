import './styles.css';

const ELYSIUM = {
  chainId: '0x53b',
  chainIdDecimal: 1339,
  chainName: 'Elysium Mainnet',
  nativeCurrency: { name: 'PYR', symbol: 'PYR', decimals: 18 },
  rpcUrls: ['https://rpc.elysiumchain.tech', 'https://rpc.elysiumchain.us'],
  blockExplorerUrls: ['https://explorer.elysiumchain.tech']
};

const markets = [
  { symbol: 'BTC', name: 'Bitcoin', kind: 'Crypto', price: 67384.12, change: 2.84, volume: 1284000000, oi: 482000000, funding: 0.0042, max: 50, color: '#f7931a' },
  { symbol: 'ETH', name: 'Ethereum', kind: 'Crypto', price: 3528.44, change: 1.62, volume: 846000000, oi: 311000000, funding: 0.0031, max: 50, color: '#8a92b2' },
  { symbol: 'SOL', name: 'Solana', kind: 'Crypto', price: 172.86, change: -0.74, volume: 421000000, oi: 146000000, funding: -0.0018, max: 25, color: '#9b8cff' },
  { symbol: 'HYPE', name: 'Hyperliquid', kind: 'Crypto', price: 28.64, change: 5.19, volume: 198000000, oi: 72000000, funding: 0.0064, max: 20, color: '#4bb8ff' },
  { symbol: 'NVDA', name: 'NVIDIA', kind: 'Stocks', price: 141.98, change: 0.91, volume: 58300000, oi: 41000000, funding: 0.0000, max: 10, color: '#82d94f' },
  { symbol: 'TSLA', name: 'Tesla', kind: 'Stocks', price: 338.12, change: -1.27, volume: 44100000, oi: 36000000, funding: 0.0000, max: 10, color: '#e82127' },
  { symbol: 'XAU', name: 'Gold', kind: 'Commodities', price: 2684.70, change: 0.38, volume: 92000000, oi: 68000000, funding: 0.0012, max: 20, color: '#d6a94c' },
  { symbol: 'OIL', name: 'Crude Oil', kind: 'Commodities', price: 68.42, change: -0.22, volume: 31000000, oi: 22000000, funding: -0.0007, max: 15, color: '#78838f' }
];

let selected = markets[0];
let timeframe = '15m';
let activeRoute = route();
let activeMarketFilter = 'All markets';
let priceMode = 'demo';
let walletAddress = null;
let chartSeed = 0;

function route() {
  const path = window.location.pathname.replace(/\/$/, '') || '/';
  return ['/', '/trade', '/markets', '/portfolio'].includes(path) ? path : '/';
}

const fmt = (number, digits = 2) => new Intl.NumberFormat('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(number);
const money = (number, digits = 2) => `${number < 0 ? '-' : ''}$${fmt(Math.abs(number), digits)}`;
const compact = (number) => number >= 1e9 ? `$${(number / 1e9).toFixed(2)}B` : number >= 1e6 ? `$${(number / 1e6).toFixed(1)}M` : `$${(number / 1e3).toFixed(0)}K`;
const initials = (symbol) => symbol.slice(0, 1);

function logo(markOnly = false) {
  return `<div class="brand-lockup ${markOnly ? 'mark-only' : ''}">
    <svg class="brand-mark" viewBox="0 0 54 42" aria-hidden="true"><path d="M4 31.5 22.5 8 31 17.4 25.6 24.3 22 20.4 13 31.5Z" fill="#E8EAF0"/><path d="m24.5 34 11.8-14.6-5.7-6.3 6.5-8.2L50 20.8 39.3 34Z" fill="#164BFF"/><path d="m28.7 31.5 5-6.1 4.3 4.7-2.6 1.4Z" fill="#E8EAF0"/></svg>
    ${markOnly ? '' : '<span class="brand-name">KAVREN</span>'}
  </div>`;
}

function icon(name) {
  const paths = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    chart: '<path d="M3 17 8 11l4 3 7-9"/><path d="M3 21h18"/>',
    markets: '<path d="M3 7h18M3 12h18M3 17h18"/><circle cx="8" cy="7" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="11" cy="17" r="2"/>',
    wallet: '<path d="M4 7h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a2 2 0 0 1 2-2h13"/><path d="M16 13h5"/><circle cx="16" cy="13" r=".7" fill="currentColor"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6"/>',
    settings: '<path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"/><path d="m19.4 15 .1.1-1.5 2.6-.2-.1a3 3 0 0 1-1.7 1l-.1.2h-3l-.1-.2a3 3 0 0 1-1.7-1l-.2.1-1.5-2.6.1-.1a3 3 0 0 1 0-2l-.1-.1L11 10.3l.2.1a3 3 0 0 1 1.7-1l.1-.2h3l.1.2a3 3 0 0 1 1.7 1l.2-.1 1.5 2.6-.1.1a3 3 0 0 1 0 2Z"/>',
    x: '<path d="M5 4 19 20M19 4 5 20"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    bell: '<path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4"/>'
  };
  return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths[name] || paths.grid}</svg>`;
}

function navLink(href, label, glyph) {
  return `<a class="nav-link ${activeRoute === href ? 'active' : ''}" href="${href}">${icon(glyph)}<span>${label}</span>${activeRoute === href ? '<i></i>' : ''}</a>`;
}

function shell(content) {
  return `<div class="app-shell">
    <aside class="sidebar">
      <a class="sidebar-logo" href="/">${logo(true)}</a>
      <div class="side-section-label">Terminal</div>
      <nav>${navLink('/', 'Overview', 'grid')}${navLink('/trade', 'Trade', 'chart')}${navLink('/markets', 'Markets', 'markets')}${navLink('/portfolio', 'Portfolio', 'wallet')}</nav>
      <div class="sidebar-spacer"></div>
      <div class="network-status"><span class="status-dot"></span><div><b>Elysium</b><small>Mainnet</small></div><span class="network-chevron">⌄</span></div>
      <a class="x-sidebar" href="https://x.com/kavrentradee" target="_blank" rel="noreferrer">${icon('x')}<span>Follow KAVREN</span>${icon('external')}</a>
      <div class="side-bottom"><span>v0.1.0 / demo</span>${icon('settings')}</div>
    </aside>
    <nav class="mobile-nav">${navLink('/', 'Overview', 'grid')}${navLink('/trade', 'Trade', 'chart')}${navLink('/markets', 'Markets', 'markets')}${navLink('/portfolio', 'Portfolio', 'wallet')}</nav>
    <main class="main-shell">
      <header class="topbar"><div class="mobile-brand">${logo()}</div><div class="topbar-search">${icon('search')}<span>Search markets</span><kbd>⌘ K</kbd></div><div class="topbar-actions"><span class="data-mode"><i></i><span class="data-label-wide">${priceMode === 'live' ? 'CRYPTO FEED CONNECTED' : 'SAMPLE MARKET DATA'}</span></span><a class="x-top" href="https://x.com/kavrentradee" target="_blank" rel="noreferrer">${icon('x')}</a><button class="connect-btn" data-action="connect">${icon('wallet')}<span class="wallet-label">${walletAddress ? shortAddress(walletAddress) : 'Connect wallet'}</span></button></div></header>
      <div class="content">${content}</div>
    </main>
    <div id="toast-region" aria-live="polite"></div>
  </div>`;
}

function shortAddress(address) { return `${address.slice(0, 5)}…${address.slice(-4)}`; }

function tickerStrip() {
  return `<div class="ticker-strip">${markets.slice(0, 6).map((m) => `<a href="/trade" data-market="${m.symbol}" class="ticker-item"><span class="asset-dot" style="--asset:${m.color}">${initials(m.symbol)}</span><b>${m.symbol}<em>-PERP</em></b><strong>${money(m.price, m.price < 100 ? 2 : 2)}</strong><span class="${m.change >= 0 ? 'positive' : 'negative'}">${m.change >= 0 ? '+' : ''}${m.change.toFixed(2)}%</span></a>`).join('')}</div>`;
}

function overview() {
  return shell(`<section class="overview-page">
    <div class="eyebrow"><span class="eyebrow-line"></span> KAVREN / ELYSIUM MAINNET <span class="eyebrow-live">LIVE NETWORK</span></div>
    <div class="overview-hero"><div class="hero-copy"><h1>TRADE<br/><span>WITH INTENT.</span></h1><p class="hero-lede">A precise multi-market terminal for spot, perpetuals and analytics. Built for traders who need signal, not spectacle.</p><div class="hero-actions"><a class="primary-btn" href="/trade">Open terminal ${icon('arrow')}</a><a class="secondary-btn" href="/markets">Explore markets</a></div><div class="hero-proof"><span class="proof-mark">K</span><span>Engineered for Elysium<br/><b>Non-custodial by design</b></span></div></div><div class="hero-visual"><div class="visual-grid"></div><div class="hero-mark-large">${logo(true)}</div><div class="visual-caption"><span>01 / 04</span><b>THE KAVREN SYSTEM</b><span>DEMO ENVIRONMENT</span></div></div></div>
    ${tickerStrip()}
    <div class="section-heading"><div><span class="eyebrow">MARKET INTELLIGENCE / SAMPLE DATA</span><h2>Everything in view.</h2></div><a class="text-link" href="/markets">View all markets ${icon('arrow')}</a></div>
    <div class="intelligence-grid"><div class="market-leaderboard panel-line"><div class="panel-head"><span>Market</span><span>Indicative / 24h</span></div>${markets.slice(0, 4).map(m => marketRow(m)).join('')}</div><div class="stat-block"><span class="data-label">SAMPLE 24H VOLUME</span><strong>$2.84B</strong><span class="small-change" style="color:#bd9858">DEMO DATASET</span><div class="micro-bars">${[35,52,42,68,56,80,62,92,72,100,86,96].map(h => `<i style="height:${h}%"></i>`).join('')}</div><span class="stat-foot">Indicative example data only</span></div><div class="stat-block accent-block"><span class="data-label">MARKETS / MAX LEVERAGE</span><strong>08 <small>×</small></strong><span class="stat-foot">Sample instruments · crypto, equity, commodity</span><div class="accent-rule"></div><a href="/trade" class="stat-link">Start a demo position ${icon('arrow')}</a></div></div>
    <div class="overview-lower"><div class="section-heading compact"><div><span class="eyebrow">WHY KAVREN</span><h2>Built for the next move.</h2></div></div><div class="feature-grid"><article><span class="feature-index">01</span><h3>One terminal.<br/>Every market.</h3><p>Crypto, equities and commodities in one deliberate workspace. No context switching.</p></article><article><span class="feature-index">02</span><h3>Data with<br/>discipline.</h3><p>Real-time price feeds, funding and open interest surface the information that matters.</p></article><article><span class="feature-index">03</span><h3>Execution<br/>on Elysium.</h3><p>Non-custodial wallet flows and a modular execution layer ready for production infrastructure.</p></article></div></div>
    <div class="social-band"><div>${icon('x')}<span>THE COMMUNITY CHANNEL</span><h3>Follow the build.<br/><i>@kavrentradee</i></h3></div><a class="secondary-btn" href="https://x.com/kavrentradee" target="_blank" rel="noreferrer">Follow on X ${icon('external')}</a></div>
    <footer class="footer"><span>© 2026 KAVREN SYSTEMS</span><span>SPOT · PERP · ANALYTICS</span><a href="https://x.com/kavrentradee" target="_blank" rel="noreferrer">X / @kavrentradee</a></footer>
  </section>`);
}

function marketRow(m) {
  return `<a href="/trade" data-market="${m.symbol}" class="market-row"><span class="market-name"><span class="asset-dot" style="--asset:${m.color}">${initials(m.symbol)}</span><b>${m.symbol}<small>${m.name}</small></b></span><span><b>${money(m.price)}</b><small class="${m.change >= 0 ? 'positive' : 'negative'}">${m.change >= 0 ? '+' : ''}${m.change.toFixed(2)}%</small></span></a>`;
}

function trade() {
  return shell(`<section class="trade-page"><div class="trade-topline"><div><span class="eyebrow">PERPETUALS / ${selected.kind.toUpperCase()}</span><h1>${selected.symbol}<span>-PERP</span> <small>${selected.name}</small></h1></div><div class="trade-top-actions"><span class="demo-badge"><i></i> DEMO EXECUTION</span><button class="icon-btn" title="Settings">${icon('settings')}</button></div></div>${marketSelector()}<div class="market-stats"><div><span>Mark price</span><b>${money(selected.price)}</b></div><div><span>24h change</span><b class="${selected.change >= 0 ? 'positive' : 'negative'}">${selected.change >= 0 ? '+' : ''}${selected.change.toFixed(2)}%</b></div><div><span>24h volume</span><b>${compact(selected.volume)}</b></div><div><span>Funding / 1h</span><b class="${selected.funding >= 0 ? 'positive' : 'negative'}">${selected.funding >= 0 ? '+' : ''}${selected.funding.toFixed(4)}%</b></div><div><span>Open interest</span><b>${compact(selected.oi)}</b></div><div><span>Max leverage</span><b>${selected.max}×</b></div></div><div class="terminal-grid"><div class="chart-panel panel-line"><div class="chart-toolbar"><div class="chart-tabs"><button class="chart-tool active">Candles</button><button class="chart-tool">Depth</button><button class="chart-tool">Market data</button></div><div class="timeframes">${['1m','5m','15m','1h','4h','1d'].map(t => `<button class="timeframe ${timeframe === t ? 'active' : ''}" data-timeframe="${t}">${t}</button>`).join('')}</div><button class="chart-tool indicator">＋ Indicators</button></div>${chartSvg()}<div class="chart-footer"><span><i class="legend-blue"></i> Price</span><span><i class="legend-grey"></i> Volume</span><span class="chart-source">Source: KAVREN market data / ${priceMode === 'live' ? 'live' : 'demo fallback'}</span></div></div>${orderPanel()}</div>${accountPanel()}</section>`);
}

function marketSelector() { return `<div class="market-selector">${markets.slice(0, 6).map(m => `<a href="/trade" data-market="${m.symbol}" class="selector-item ${selected.symbol === m.symbol ? 'active' : ''}"><span class="asset-dot" style="--asset:${m.color}">${initials(m.symbol)}</span><span>${m.symbol}<small>-PERP</small></span><b>${money(m.price)}</b><em class="${m.change >= 0 ? 'positive' : 'negative'}">${m.change >= 0 ? '+' : ''}${m.change.toFixed(2)}%</em></a>`).join('')}<a href="/markets" class="selector-more">+ 42 markets ${icon('arrow')}</a></div>`; }

function chartSvg() {
  const base = selected.price;
  const points = Array.from({ length: 52 }, (_, i) => { const wave = Math.sin(i / 3.7 + chartSeed) * base * .007 + Math.sin(i / 1.7) * base * .002; const trend = i * base * .00045; return { x: 42 + i * 14.2, y: 196 - (wave + trend) / (base * .00012) }; });
  const safe = points.map(p => ({ ...p, y: Math.max(30, Math.min(210, p.y)) }));
  const line = safe.map(p => `${p.x},${p.y}`).join(' ');
  const area = `42,230 ${line} 766,230`;
  const candles = safe.filter((_, i) => i % 2 === 0).map((p, i) => { const up = i % 4 !== 1; const high = p.y - 12 - (i % 3) * 3; const low = p.y + 10 + (i % 2) * 5; const open = up ? p.y + 6 : p.y - 7; const close = up ? p.y - 7 : p.y + 6; return `<g class="candle ${up ? 'up' : 'down'}"><line x1="${p.x}" y1="${high}" x2="${p.x}" y2="${low}"/><rect x="${p.x - 3}" y="${Math.min(open, close)}" width="6" height="${Math.max(3, Math.abs(open - close))}"/></g>`; }).join('');
  return `<div class="chart-wrap"><div class="y-labels"><span>${money(base * 1.012)}</span><span>${money(base * 1.006)}</span><span>${money(base)}</span><span>${money(base * .994)}</span><span>${money(base * .988)}</span></div><svg class="price-chart" viewBox="0 0 800 250" preserveAspectRatio="none"><defs><linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#164BFF" stop-opacity=".22"/><stop offset="1" stop-color="#164BFF" stop-opacity="0"/></linearGradient></defs><g class="chart-grid"><path d="M0 30H800M0 80H800M0 130H800M0 180H800M0 230H800"/><path d="M160 0V250M320 0V250M480 0V250M640 0V250"/></g><polygon points="${area}" fill="url(#areaFill)"/><polyline class="price-line" points="${line}"/>${candles}<line class="current-line" x1="0" y1="${safe.at(-1).y}" x2="800" y2="${safe.at(-1).y}"/><circle class="current-point" cx="${safe.at(-1).x}" cy="${safe.at(-1).y}" r="4"/></svg><div class="x-labels"><span>09:00</span><span>12:00</span><span>15:00</span><span>18:00</span><span>21:00</span><span>Now</span></div></div>`;
}

function orderPanel() { return `<aside class="order-panel panel-line"><div class="order-head"><span>Order ticket</span><button class="order-help">?</button></div><div class="side-toggle"><button class="long active" data-side="Long">Long</button><button data-side="Short">Short</button></div><div class="order-type"><button class="active">Market</button><button>Limit</button><button>Trigger</button></div><div class="order-form"><label>Leverage <output id="leverage-output">10×</output></label><input id="leverage-input" type="range" min="1" max="${selected.max}" value="10"/><div class="range-labels"><span>1×</span><span>${Math.floor(selected.max / 2)}×</span><span>${selected.max}×</span></div><label>Margin <span class="balance">Available <b>$10,000.00</b></span></label><div class="input-shell"><span>$</span><input id="margin-input" type="number" value="1000" min="10"/><span class="input-suffix">USD</span></div><div class="quick-values"><button data-value="25">25%</button><button data-value="50">50%</button><button data-value="75">75%</button><button data-value="100">Max</button></div><div class="order-preview"><div><span>Position size</span><b id="position-size">$10,000.00</b></div><div><span>Est. liquidation</span><b id="liquidation-price">$60,645.71</b></div><div><span>Est. fee</span><b id="estimated-fee">$6.00</b></div></div><button class="execute-btn" data-action="place-order">Review order ${icon('arrow')}</button><small class="order-disclaimer">Demo mode · no real funds will move<br/>Execution layer is being configured for Elysium.</small></div></aside>`; }

function accountPanel() { return `<div class="account-panel panel-line"><div class="account-tabs">${['Positions','Open orders','Order history','Trade history','Funding'].map((t,i) => `<button class="account-tab ${i === 0 ? 'active' : ''}" data-account-tab="${t}">${t}${i === 0 ? '<span class="count">0</span>' : ''}</button>`).join('')}</div><div class="account-empty"><div class="empty-glyph">${icon('chart')}</div><div><b>No open positions</b><p>Connect your wallet to begin trading ${selected.symbol}-PERP.</p></div><button class="text-link" data-action="connect">Connect wallet ${icon('arrow')}</button></div></div>`; }

function marketsPage() { return shell(`<section class="markets-page"><div class="page-intro"><div><span class="eyebrow">MARKET DIRECTORY / 08 SAMPLE INSTRUMENTS</span><h1>Find your edge.</h1><p>Market discovery across crypto, equities and commodities. Data is indicative sample data.</p></div><a class="primary-btn" href="/trade">Open terminal ${icon('arrow')}</a></div><div class="market-toolbar"><div class="filter-tabs">${['All markets','Crypto','Stocks','Commodities'].map(f => `<button class="filter-tab ${activeMarketFilter === f ? 'active' : ''}" data-filter="${f}">${f}</button>`).join('')}</div><label class="table-search">${icon('search')}<input id="market-search" placeholder="Search markets"/></label></div><div class="markets-table panel-line"><div class="table-header"><span>Market</span><span>Indicative price</span><span>24h change</span><span>24h volume</span><span>Open interest</span><span>Funding / 1h</span><span></span></div><div id="market-table-body">${marketTableRows()}</div></div><div class="markets-note"><span class="status-dot"></span> Indicative sample market values only · Crypto feed connection is attempted for BTC, ETH and SOL. <b>Demo execution is enabled.</b></div></section>`); }

function marketTableRows() { return markets.filter(m => activeMarketFilter === 'All markets' || m.kind === activeMarketFilter).map(m => `<a class="table-row" href="/trade" data-market="${m.symbol}"><span class="table-market"><span class="asset-dot" style="--asset:${m.color}">${initials(m.symbol)}</span><b>${m.symbol}-PERP<small>${m.name} · ${m.kind}</small></b></span><b>${money(m.price)}</b><b class="${m.change >= 0 ? 'positive' : 'negative'}">${m.change >= 0 ? '+' : ''}${m.change.toFixed(2)}%</b><span>${compact(m.volume)}</span><span>${compact(m.oi)}</span><span class="${m.funding >= 0 ? 'positive' : 'negative'}">${m.funding >= 0 ? '+' : ''}${m.funding.toFixed(4)}%</span><span class="row-arrow">${icon('arrow')}</span></a>`).join(''); }

function portfolio() { return shell(`<section class="portfolio-page"><div class="page-intro portfolio-intro"><div><span class="eyebrow">PRIVATE ACCOUNT / WALLET REQUIRED</span><h1>Your portfolio.</h1><p>Account-level positions, balances and execution history in one private view.</p></div><button class="primary-btn" data-action="connect">${icon('wallet')} ${walletAddress ? shortAddress(walletAddress) : 'Connect wallet'}</button></div><div class="portfolio-metrics"><div><span>Total equity <i class="info">i</i></span><b>$0.00</b><small>— No connected account</small></div><div><span>Available balance</span><b>$0.00</b><small>Connect to view balance</small></div><div><span>Unrealized PnL</span><b class="muted-value">$0.00</b><small>Across all positions</small></div><div><span>Realized PnL</span><b class="muted-value">$0.00</b><small>Since account creation</small></div></div><div class="portfolio-layout"><div class="portfolio-section panel-line"><div class="section-bar"><span>Open positions</span><span class="count">0</span></div><div class="portfolio-empty"><div class="empty-glyph">${icon('wallet')}</div><h3>No positions yet</h3><p>Your open positions will appear here once you connect a wallet and execute a trade.</p><a href="/trade" class="text-link">Explore markets ${icon('arrow')}</a></div></div><div class="portfolio-side"><div class="wallet-card panel-line"><div class="wallet-card-top"><span class="eyebrow">WALLET</span>${icon('wallet')}</div><h3>${walletAddress ? shortAddress(walletAddress) : 'No wallet connected'}</h3><p>${walletAddress ? 'Elysium Mainnet · Connected' : 'Your account data stays private to your wallet.'}</p><button class="secondary-btn" data-action="connect">${walletAddress ? 'Manage connection' : 'Connect wallet'} ${icon('arrow')}</button></div><div class="history-card panel-line"><div class="section-bar"><span>Recent activity</span><span class="muted">All</span></div><div class="history-empty"><span>No recent activity</span><small>Trades, funding and transfers will appear here.</small></div></div></div></div></section>`); }

function render() { activeRoute = route(); const page = activeRoute === '/trade' ? trade() : activeRoute === '/markets' ? marketsPage() : activeRoute === '/portfolio' ? portfolio() : overview(); document.getElementById('app').innerHTML = page; bind(); }

function toast(message, type = 'info') { const region = document.getElementById('toast-region'); if (!region) return; const el = document.createElement('div'); el.className = `toast ${type}`; el.innerHTML = `<span class="toast-dot"></span>${message}`; region.appendChild(el); setTimeout(() => el.remove(), 4200); }

async function connectWallet() {
  if (window.ethereum) {
    try { const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' }); walletAddress = accounts[0]; const chain = await window.ethereum.request({ method: 'eth_chainId' }); if (chain !== ELYSIUM.chainId) { const proceed = window.confirm(`Switch wallet to Elysium Mainnet (chain ID ${ELYSIUM.chainIdDecimal})?`); if (proceed) await switchToElysium(); } else toast('Wallet connected to Elysium Mainnet.', 'success'); render(); return; } catch (error) { toast(error?.code === 4001 ? 'Wallet connection was cancelled.' : 'Wallet connection failed. Check your wallet and network.', 'warning'); return; }
  }
  toast('No injected wallet detected. Install MetaMask, Rabby or another EVM wallet to connect.', 'warning');
}

async function switchToElysium() { try { await window.ethereum.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: ELYSIUM.chainId }] }); toast('Switched to Elysium Mainnet.', 'success'); } catch (error) { if (error?.code !== 4902) { toast('Network switch was cancelled or failed.', 'warning'); return; } try { await window.ethereum.request({ method: 'wallet_addEthereumChain', params: [{ chainId: ELYSIUM.chainId, chainName: ELYSIUM.chainName, nativeCurrency: ELYSIUM.nativeCurrency, rpcUrls: ELYSIUM.rpcUrls, blockExplorerUrls: ELYSIUM.blockExplorerUrls }] }); toast('Elysium Mainnet added to your wallet.', 'success'); } catch { toast('Could not add Elysium Mainnet. Check wallet permissions.', 'warning'); } } }

function bind() {
  document.querySelectorAll('a[href]').forEach(a => { if (a.origin === window.location.origin && !a.target) a.addEventListener('click', e => { e.preventDefault(); history.pushState({}, '', a.pathname); render(); window.scrollTo(0, 0); }); });
  document.querySelectorAll('[data-action="connect"]').forEach(b => b.addEventListener('click', connectWallet));
  document.querySelectorAll('[data-market]').forEach(el => el.addEventListener('click', e => { e.preventDefault(); selected = markets.find(m => m.symbol === el.dataset.market) || selected; history.pushState({}, '', '/trade'); render(); }));
  document.querySelectorAll('[data-timeframe]').forEach(b => b.addEventListener('click', () => { timeframe = b.dataset.timeframe; chartSeed += .8; render(); }));
  document.querySelectorAll('[data-filter]').forEach(b => b.addEventListener('click', () => { activeMarketFilter = b.dataset.filter; render(); }));
  const search = document.querySelector('#market-search'); if (search) search.addEventListener('input', () => { const q = search.value.toLowerCase(); document.querySelector('#market-table-body').innerHTML = marketTableRows().replaceAll('></a>', '></a>'); document.querySelectorAll('#market-table-body .table-row').forEach(row => { row.style.display = row.textContent.toLowerCase().includes(q) ? 'grid' : 'none'; }); });
  const leverage = document.querySelector('#leverage-input'); if (leverage) { leverage.addEventListener('input', () => { document.querySelector('#leverage-output').value = `${leverage.value}×`; updateOrderPreview(); }); }
  document.querySelector('#margin-input')?.addEventListener('input', updateOrderPreview);
  document.querySelectorAll('[data-side]').forEach(b => b.addEventListener('click', () => { document.querySelectorAll('[data-side]').forEach(x => x.classList.remove('active')); b.classList.add('active'); }));
  document.querySelectorAll('[data-value]').forEach(b => b.addEventListener('click', () => { const input = document.querySelector('#margin-input'); if (input) { input.value = 10000 * Number(b.dataset.value) / 100; updateOrderPreview(); } }));
  document.querySelector('[data-action="place-order"]')?.addEventListener('click', () => toast('Order review ready. Demo mode prevents live execution.', 'warning'));
  document.querySelectorAll('[data-account-tab]').forEach(b => b.addEventListener('click', () => { document.querySelectorAll('[data-account-tab]').forEach(x => x.classList.remove('active')); b.classList.add('active'); toast(`${b.dataset.accountTab} is private to your connected account.`); }));
}

function updateOrderPreview() { const margin = Number(document.querySelector('#margin-input')?.value || 0); const leverage = Number(document.querySelector('#leverage-input')?.value || 10); const size = margin * leverage; const side = document.querySelector('[data-side].active')?.dataset.side === 'Short' ? 1.006 : .9; const liq = selected.price * side; const sizeEl = document.querySelector('#position-size'); const liqEl = document.querySelector('#liquidation-price'); const feeEl = document.querySelector('#estimated-fee'); if (sizeEl) sizeEl.textContent = money(size); if (liqEl) liqEl.textContent = money(liq); if (feeEl) feeEl.textContent = money(size * .0006); }

window.addEventListener('popstate', render);
window.addEventListener('load', () => { render(); loadMarketData(); });

async function loadMarketData() {
  try { const symbols = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT']; const response = await fetch(`https://api.binance.com/api/v3/ticker/24hr?symbols=${encodeURIComponent(JSON.stringify(symbols))}`); if (!response.ok) throw new Error('market data unavailable'); const data = await response.json(); data.forEach(item => { const m = markets.find(x => `${x.symbol}USDT` === item.symbol); if (m) { m.price = Number(item.lastPrice); m.change = Number(item.priceChangePercent); m.volume = Number(item.quoteVolume); } }); priceMode = 'live'; render(); } catch { priceMode = 'demo'; const source = document.querySelector('.chart-source'); if (source) source.textContent = 'Source: KAVREN demo dataset'; }
}
