/**
 * Bliżej Boga 2027 — Deterministyczny generator wektorowych kodów QR (SVG)
 * Wykorzystuje wyłącznie lokalną bibliotekę /js/vendor-qrcode.min.js (zero zewnętrznych CDN).
 * Gwarantuje 4-modułową strefę ciszy (quiet zone) wymaganą w druku A5 i na ekranach.
 */

export const ECOSYSTEM_QR_ITEMS = Object.freeze([
  { id: 'qr-organizer', title: 'Organizer online', subtitle: 'polskieradio.cc/organizer', url: 'https://polskieradio.cc/organizer' },
  { id: 'qr-radio', title: 'Radio CC • wszystkie stacje', subtitle: 'cclite.pl/', url: 'https://cclite.pl/' },
  { id: 'qr-audiobible', title: 'Biblia Audio', subtitle: 'polskieradio.cc/audiobible/', url: 'https://polskieradio.cc/audiobible/' },
  { id: 'qr-sba', title: 'Scrolluj Biblię', subtitle: 'polskieradio.cc/sba/', url: 'https://polskieradio.cc/sba/' },
  { id: 'qr-ai', title: 'AI dla Jezusa', subtitle: 'polskieradio.cc/ai/aplikacja', url: 'https://polskieradio.cc/ai/aplikacja' },
  { id: 'qr-search', title: 'Wyszukiwarka CC', subtitle: 'polskieradio.cc/wyszukiwarka', url: 'https://polskieradio.cc/wyszukiwarka' },
  { id: 'qr-patronite', title: 'Patronite', subtitle: 'patronite.pl/z/fundacja-christian-culture', url: 'https://patronite.pl/z/fundacja-christian-culture' },
  { id: 'qr-zrzutka', title: 'Zrzutka.pl', subtitle: 'zrzutka.pl/ChristianCulture', url: 'https://zrzutka.pl/ChristianCulture' },
  { id: 'qr-fundacja', title: 'Fundacja Christian Culture', subtitle: 'polskieradio.cc/fundacja', url: 'https://polskieradio.cc/fundacja' },
  { id: 'qr-mess', title: 'LUMI MESS', subtitle: 'polskieradio.cc/mess', url: 'https://polskieradio.cc/mess' }
]);

export function createQrMatrix(text, QRCodeCtor = globalThis.QRCode) {
  if (!QRCodeCtor) {
    throw new Error('Biblioteka QRCode (vendor-qrcode.min.js) nie jest załadowana.');
  }
  const holder = (typeof document !== 'undefined' && typeof document.createElement === 'function')
    ? document.createElement('div')
    : { title: '', innerHTML: '', childNodes: [{ style: {} }], style: {}, appendChild: () => {} };
  const fakeInstance = new QRCodeCtor(holder, {
    text: String(text),
    width: 128,
    height: 128,
    colorDark: '#000000',
    colorLight: '#ffffff',
    correctLevel: QRCodeCtor.CorrectLevel ? QRCodeCtor.CorrectLevel.M : 0
  });
  const model = fakeInstance._oQRCode;
  const count = model.getModuleCount();
  const matrix = [];
  for (let r = 0; r < count; r++) {
    const row = [];
    for (let c = 0; c < count; c++) {
      row.push(Boolean(model.isDark(r, c)));
    }
    matrix.push(row);
  }
  return { count, matrix };
}

export function buildQrSvgString(text, options = {}) {
  const quiet = Number.isInteger(options.quietZone) ? options.quietZone : 4;
  const dark = options.darkColor || '#151515';
  const light = options.lightColor || '#ffffff';
  const ariaLabel = options.ariaLabel || `Kod QR: ${text}`;
  const { count, matrix } = createQrMatrix(text, options.QRCodeCtor);
  const total = count + quiet * 2;
  const rects = [];
  for (let r = 0; r < count; r++) {
    let runStart = -1;
    for (let c = 0; c <= count; c++) {
      const darkCell = c < count && matrix[r][c];
      if (darkCell && runStart === -1) {
        runStart = c;
      } else if (!darkCell && runStart !== -1) {
        const len = c - runStart;
        rects.push(`<rect x="${runStart + quiet}" y="${r + quiet}" width="${len}" height="1"/>`);
        runStart = -1;
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" role="img" aria-label="${String(ariaLabel).replace(/"/g, '&quot;')}" shape-rendering="crispEdges"><rect width="${total}" height="${total}" fill="${light}"/><g fill="${dark}">${rects.join('')}</g></svg>`;
}
