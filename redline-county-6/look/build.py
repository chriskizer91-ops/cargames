#!/usr/bin/env python3
"""Put the look passes into Redline County 6.

    python3 look/build.py            writes build/Redline-County-6-The-Great-Dune-Look-6.html
    python3 look/build.py --check    builds in memory and compares with the file in build/
    python3 look/build.py --sharp OUT.html
                                       a test copy that holds the picture at full sharpness, for taking
                                       pictures on a machine with no graphics card (never the one to play)

The game is one file, and the file is its source. So the look passes are kept as one list of changes
(changes.py: the exact text in the original, and what replaces it) plus one new block of code (life.js).
Every change must be found exactly once in the original, or the build stops and says which one.
"""
import hashlib, importlib.util, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
ORIGINAL = os.path.join(ROOT, 'original', 'Redline-County-6-The-Great-Dune.html')
OUT = os.path.join(ROOT, 'build', 'Redline-County-6-The-Great-Dune-Look-6.html')
SHARP = [("      this.min = min;\n      this.max = max;\n      this.scale = start;",
          "      this.min = 1;\n      this.max = max;\n      this.scale = 1;")]


def changes():
    spec = importlib.util.spec_from_file_location('changes', os.path.join(HERE, 'changes.py'))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    return m.CHANGES


def apply(text, pairs):
    for i, (old, new) in enumerate(pairs):
        n = text.count(old)
        if n != 1:
            raise SystemExit('Change %d was found %d times in the original, not once. It starts: %r' % (i + 1, n, old[:90]))
        text = text.replace(old, new)
    return text


def build(sharp=False):
    with open(ORIGINAL, encoding='utf-8', newline='') as f:
        text = apply(f.read(), changes())
    return apply(text, SHARP) if sharp else text


if __name__ == '__main__':
    args = sys.argv[1:]
    if '--sharp' in args:
        out = args[args.index('--sharp') + 1]
        with open(out, 'w', encoding='utf-8', newline='') as f: f.write(build(True))
        print('wrote', out, '(test copy)'); sys.exit(0)
    data = build().encode('utf-8'); sha = hashlib.sha256(data).hexdigest()
    if '--check' in args:
        with open(OUT, 'rb') as f: have = hashlib.sha256(f.read()).hexdigest()
        print('built in memory: %d bytes, fingerprint %s' % (len(data), sha[:16]))
        print('the file in build/: fingerprint %s' % have[:16])
        print('SAME FILE, byte for byte' if sha == have else 'DIFFERENT (changes.py or life.js has been edited since the file was built)')
        sys.exit(0 if sha == have else 1)
    with open(OUT, 'wb') as f: f.write(data)
    print('wrote %s: %.1f MB, fingerprint %s' % (os.path.relpath(OUT, ROOT), len(data) / 1e6, sha[:16]))
