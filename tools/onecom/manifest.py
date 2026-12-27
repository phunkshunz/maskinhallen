#!/usr/bin/env python3
"""Gör en fillista av den byggda sidan: manifest.py <repo> <byggd sida> <ut.json>"""
import base64, hashlib, json, os, subprocess, sys
repo, site, ut = sys.argv[1:4]
sha = subprocess.check_output(['git', '-C', repo, 'rev-parse', 'HEAD'], text=True).strip()
tree = {}
for rad in subprocess.check_output(['git', '-C', repo, 'ls-tree', '-rz', 'HEAD']).split(b'\0'):
    if rad:
        meta, p = rad.split(b'\t', 1)
        tree[p.decode()] = meta.split()[2].decode()
filer, inb = {}, {}
for d, _, fs in os.walk(site):
    for f in fs:
        p = os.path.join(d, f)
        r = os.path.relpath(p, site)
        if r == '.htaccess' or r.lower().endswith(('.php', '.phtml', '.phar', '/.htaccess')):
            continue  # serverregler ändras bara för hand
        b = open(p, 'rb').read()
        h = hashlib.sha1(b'blob %d\0' % len(b) + b).hexdigest()
        filer[r] = h
        if tree.get(r) != h:
            inb[r] = base64.b64encode(b).decode()
assert 'index.html' in filer and len(filer) > 500, 'sidan ser inte komplett ut'
bygge = hashlib.sha1(json.dumps(sorted(filer.items())).encode()).hexdigest()
json.dump({'bygge': bygge, 'sha': sha, 'filer': filer, 'inb': inb}, open(ut, 'w'))
print(bygge)
