const U = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', L = U.toLowerCase(), N = '0123456789';
const cp = String.fromCodePoint;

// Offsets into Unicode blocks; "fix" covers letters that live elsewhere
function range(upper, lower, digit, fix = {}) {
  return ch => {
    if (fix[ch]) return fix[ch];
    let i;
    if ((i = U.indexOf(ch)) >= 0 && upper) return cp(upper + i);
    if ((i = L.indexOf(ch)) >= 0 && lower) return cp(lower + i);
    if ((i = N.indexOf(ch)) >= 0 && digit) return cp(digit + i);
    return ch;
  };
}
const mark = m => ch => ch.trim() ? ch + m : ch;

const styles = [
  ['Bold', range(0x1D400, 0x1D41A, 0x1D7CE)],
  ['Italic', range(0x1D434, 0x1D44E, 0, { h: 'ℎ' })],
  ['Bold italic', range(0x1D468, 0x1D482)],
  ['Sans bold', range(0x1D5D4, 0x1D5EE, 0x1D7EC)],
  ['Script', range(0x1D4D0, 0x1D4EA)],
  ['Gothic', range(0x1D56C, 0x1D586)],
  ['Double struck', range(0x1D538, 0x1D552, 0x1D7D8, { C: 'ℂ', H: 'ℍ', N: 'ℕ', P: 'ℙ', Q: 'ℚ', R: 'ℝ', Z: 'ℤ' })],
  ['Monospace', range(0x1D670, 0x1D68A, 0x1D7F6)],
  ['Bubble', range(0x24B6, 0x24D0, 0, Object.fromEntries([...N].map((d, i) => [d, i ? cp(0x2460 + i - 1) : '⓪'])))],
  ['Wide', range(0xFF21, 0xFF41, 0xFF10)],
  ['Strikethrough', mark('\u0336')],
  ['Underline', mark('\u0332')]
];

const input = document.getElementById('in');
const out = document.getElementById('out');
const rows = styles.map(([name, fn]) => {
  const li = document.createElement('li');
  li.innerHTML = `<div><small>${name}</small><span></span></div><button type="button">Copy</button>`;
  const text = li.querySelector('span'), btn = li.querySelector('button');
  btn.setAttribute('aria-label', 'Copy ' + name);
  btn.onclick = async () => {
    try {
      await navigator.clipboard.writeText(text.textContent);
      btn.textContent = 'Copied';
    } catch {
      btn.textContent = 'Select and copy';
    }
    setTimeout(() => btn.textContent = 'Copy', 1500);
  };
  out.append(li);
  return [text, fn];
});
const render = () => rows.forEach(([el, fn]) => el.textContent = [...(input.value || 'Hello world')].map(fn).join(''));
input.addEventListener('input', render);
render();
