#!/usr/bin/env bash
# Bygger one.com-versionen av sajten: allt utom demo-zipparna, som ligger kvar på GitHub.
set -euo pipefail
src=${1:?källa}; ut=${2:?mål}
rm -rf "$ut"; mkdir -p "$ut"
tar -C "$src" --exclude=./.git --exclude=./.github --exclude=./.nojekyll --exclude=./CNAME --exclude=./README.md --exclude=./downloads --exclude=./tools --exclude=./payhip -cf - . | tar -C "$ut" -xf -
gh=https://github.com/phunkshunz/maskinhallen/raw/main/downloads/
for f in "$ut"/*.html "$ut"/m/*.html; do
  sed -i -E "s#(href=[\"'])(\.\./|\./|/)?downloads/#\1$gh#g; s#https://phunkshunz\.github\.io/maskinhallen/(shots|img|brand|videos)/#https://phunkshunzaudio.se/\1/#g" "$f"
done
cat > "$ut/.htaccess" <<'H'
Options -Indexes
RewriteEngine On
# www till adressen utan www
RewriteCond %{HTTP_HOST} ^www\. [NC]
RewriteRule ^(.*)$ https://phunkshunzaudio.se/$1 [R=301,L]
# Gamla demolänkar: filerna ligger kvar på GitHub
RewriteRule ^downloads/(.+)$ https://github.com/phunkshunz/maskinhallen/raw/main/downloads/$1 [R=302,L]
# Testkopian ska inte synas i Google
SetEnvIfNoCase Host ^test\. testkopia
<IfModule mod_headers.c>
Header set X-Robots-Tag "noindex, nofollow" env=testkopia
</IfModule>
<IfModule mod_mime.c>
AddType image/webp .webp
AddType video/mp4 .mp4
</IfModule>
H
