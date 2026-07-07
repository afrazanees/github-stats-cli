// Tiny zero-dependency ANSI color helper.
// Colors are disabled automatically when output is not a TTY (e.g. piped to a
// file) or when the NO_COLOR environment variable is set.

const enabled = Boolean(process.stdout.isTTY) && !process.env.NO_COLOR;

function wrap(open: number, close = 0): (text: string | number) => string {
  return (text) => (enabled ? `\x1b[${open}m${text}\x1b[${close}m` : String(text));
}

export const c = {
  bold: wrap(1, 22),
  dim: wrap(2, 22),
  red: wrap(31),
  green: wrap(32),
  yellow: wrap(33),
  blue: wrap(34),
  magenta: wrap(35),
  cyan: wrap(36),
};
