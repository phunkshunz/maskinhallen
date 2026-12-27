<?php
// Ligger på one.com. Hämtar den senaste byggda sidan från GitHub-repot phunkshunz/maskinhallen.
// Tar inte emot något utifrån: källan är fast, varje fil kontrolleras och serverfiler skrivs aldrig.
const BAS = 'https://raw.githubusercontent.com/phunkshunz/maskinhallen/';
header('Content-Type: text/plain; charset=utf-8'); header('Cache-Control: no-store'); header('X-Robots-Tag: noindex');
$rot = __DIR__; $arb = "$rot/.uppd"; $lagefil = "$arb/lage.json";
if (!is_dir($arb)) mkdir($arb, 0755);
if (!is_file("$arb/.htaccess")) file_put_contents("$arb/.htaccess", "Require all denied\n");
$lage = is_file($lagefil) ? json_decode(file_get_contents($lagefil), true) : ['bygge' => '', 'filer' => []];
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { exit('LIVE ' . $lage['bygge']); }
@set_time_limit(100); ignore_user_abort(true);
$las = fopen("$arb/las", 'c');
if (!$las || !flock($las, LOCK_EX | LOCK_NB)) exit('UPPTAGEN');
if (is_file("$arb/senast") && time() - filemtime("$arb/senast") < 5) exit('VANTA');
touch("$arb/senast");
function gitsha(string $b): string { return sha1('blob ' . strlen($b) . "\0" . $b); }
function gitshafil(string $f): string { $c = hash_init('sha1'); hash_update($c, 'blob ' . filesize($f) . "\0"); hash_update_file($c, $f); return hash_final($c); }
function godkand(string $p): bool {
  if (!preg_match('#^[A-Za-z0-9_@+()., -]+(\.[A-Za-z0-9]+)?(/[A-Za-z0-9_@+()., -]+)*$#', $p)) return false;
  if (strpos($p, '..') !== false || preg_match('#(^|/)\.#', $p)) return false;
  return !preg_match('#\.(php\d*|phtml|phar|cgi|pl|py|sh)(\.|$)#i', $p);
}
$c = curl_init(BAS . 'onecom/manifest.json');
curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_FAILONERROR => true, CURLOPT_TIMEOUT => 30]);
$r = curl_exec($c); $m = $r ? json_decode($r, true) : null;
if (!is_array($m) || !preg_match('/^[0-9a-f]{40}$/', $m['sha'] ?? '') || !preg_match('/^[0-9a-f]{40}$/', $m['bygge'] ?? '')
    || !is_array($m['filer'] ?? null) || !is_array($m['inb'] ?? null) || count($m['filer']) < 500 || !isset($m['filer']['index.html'])) { http_response_code(502); exit('FEL fillistan gick inte att lasa'); }
foreach ($m['filer'] as $p => $h) if (!godkand((string)$p) || !preg_match('/^[0-9a-f]{40}$/', (string)$h)) { http_response_code(502); exit("FEL otillaten fil: $p"); }
if ($m['bygge'] === $lage['bygge']) exit('LIVE ' . $m['bygge']);

// 1. Hämta allt som ändrats till arbetsmappen
$start = microtime(true); $byt = []; $ko = [];
foreach ($m['filer'] as $p => $h) {
  if (($lage['filer'][$p] ?? '') === $h && is_file("$rot/$p")) continue;
  if (is_file("$rot/$p") && gitshafil("$rot/$p") === $h) continue;
  $byt[$p] = $h; if (is_file("$arb/$h")) continue;
  if (isset($m['inb'][$p])) {
    $b = base64_decode($m['inb'][$p], true);
    if ($b === false || gitsha($b) !== $h) { http_response_code(502); exit("FEL $p"); }
    file_put_contents("$arb/$h", $b);
  } else $ko[$h] = $p;
}
$mh = curl_multi_init(); $akt = []; $fel = [];
while (true) {
  while (count($akt) < 8 && $ko && microtime(true) - $start < 35) {
    $h = array_key_first($ko); $p = $ko[$h]; unset($ko[$h]); $fp = fopen("$arb/$h.del", 'wb');
    $x = curl_init(BAS . $m['sha'] . '/' . implode('/', array_map('rawurlencode', explode('/', $p))));
    curl_setopt_array($x, [CURLOPT_FILE => $fp, CURLOPT_FAILONERROR => true, CURLOPT_TIMEOUT => 45]);
    curl_multi_add_handle($mh, $x); $akt[(int)$x] = [$fp, $h, $p];
  }
  if (!$akt) break;
  curl_multi_exec($mh, $n); curl_multi_select($mh, 1);
  while ($i = curl_multi_info_read($mh)) {
    $x = $i['handle']; [$fp, $h, $p] = $akt[(int)$x]; unset($akt[(int)$x]); fclose($fp); curl_multi_remove_handle($mh, $x);
    if ($i['result'] === CURLE_OK && gitshafil("$arb/$h.del") === $h) rename("$arb/$h.del", "$arb/$h"); else { @unlink("$arb/$h.del"); $fel[] = $p; }
  }
}
if ($ko || $fel) exit('FORTSATT ' . (count($ko) + count($fel)) . ' filer kvar');

// 2. Allt är hämtat och kontrollerat: byt. Webbsidorna sist, så att bilder och stilar finns på plats.
uksort($byt, fn($a, $b) => [str_ends_with($a, '.html'), $a] <=> [str_ends_with($b, '.html'), $b]);
foreach ($byt as $p => $h) {
  $d = dirname("$rot/$p"); if (!is_dir($d)) mkdir($d, 0755, true);
  if (!copy("$arb/$h", "$rot/$p.nyfil") || !rename("$rot/$p.nyfil", "$rot/$p")) { http_response_code(500); exit("FEL kunde inte skriva $p"); }
}
// 3. Ta bort det som fanns i förra versionen men inte i den nya
foreach ($lage['filer'] as $p => $h) if (!isset($m['filer'][$p]) && godkand((string)$p) && is_file("$rot/$p")) unlink("$rot/$p");
file_put_contents("$lagefil.ny", json_encode(['bygge' => $m['bygge'], 'filer' => $m['filer'], 'tid' => date('c')])); rename("$lagefil.ny", $lagefil);
foreach (glob("$arb/*") as $f) if (preg_match('#/[0-9a-f]{40}(\.del)?$#', $f)) unlink($f);
exit('LIVE ' . $m['bygge']);
