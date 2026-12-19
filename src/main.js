import './styles.css';

const app = document.querySelector('#app');
if (!app) throw new Error('Widget root is missing');

const widget = document.createElement('main');
widget.id = 'widget';
widget.setAttribute('aria-label', 'Recovered widget');

const header = document.createElement('header');
header.className = 'widget-header';
const heading = document.createElement('h1');
heading.textContent = 'Recovered';
header.append(heading);

const body = document.createElement('section');
body.className = 'widget-body';
body.setAttribute('aria-live', 'polite');

const loading = createState('loading', 'Loading Recovered…');
const empty = createState('empty', 'There is nothing to show yet.');
const error = createState('error', 'Recovered could not be displayed.');
const stale = createState('stale', 'Showing saved information.');
const data = document.createElement('div');
data.className = 'state-panel state-content';
data.setAttribute('aria-label', 'Recovered');

body.append(loading, empty, error, stale, data);
widget.append(header, body);
app.replaceChildren(widget);

const panels = { loading, empty, error, stale, data };

/** @param {'loading'|'empty'|'error'|'stale'|'data'} state */
function showState(state) {
    for (const [name, panel] of Object.entries(panels)) {
        panel.classList.toggle('is-visible', name === state);
    }
}

/** @param {'loading'|'empty'|'error'|'stale'} state @param {string} message */
function createState(state, message) {
    const panel = document.createElement('div');
    panel.className = `state-panel state-${state}`;
    panel.setAttribute('role', state === 'error' ? 'alert' : 'status');
    const text = document.createElement('p');
    text.textContent = message;
    panel.append(text);
    if (state === 'empty' || state === 'error') {
        const action = document.createElement('button');
        action.type = 'button';
        action.textContent = state === 'empty' ? 'Refresh' : 'Try again';
        action.addEventListener('click', () => showState('data'));
        panel.append(action);
    }
    return panel;
}

// The standalone title has no remote data to load; begin with its content state.
showState('data');

function applyTheme() {
    const themeGreen = getComputedStyle(document.documentElement).getPropertyValue('--brand-green').trim();
    if (themeGreen) heading.style.color = themeGreen;
}

applyTheme();
const colorScheme = window.matchMedia('(prefers-color-scheme: dark)');
if (typeof colorScheme.addEventListener === 'function') {
    colorScheme.addEventListener('change', applyTheme);
} else {
    colorScheme.addListener(applyTheme);
}
const themeObserver = new MutationObserver(applyTheme);
themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

function initFdc3() {
    if (typeof window.fdc3 === 'undefined') return;
    try {
        window.fdc3.addContextListener('fdc3.instrument', (context) => {
            try {
                // The heading is intentionally static; safely accept and ignore instrument context.
                if (context && context.type === 'fdc3.instrument') return;
            } catch {
                // Context delivery must not interfere with the widget.
            }
        });
    } catch {
        // The widget remains usable when FDC3 listeners are unavailable.
    }
}

initFdc3();
