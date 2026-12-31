#!/bin/sh
# Gera o pacote do itch (zip) e o APK de uma versão do Outremer, com as checagens de sempre.
# Uso:  KS=/caminho/da.keystore sh tools/release.sh 2.4-dawn-12 [pasta_saida]
# Não publica nada: só gera e confere. Envio ao itch é manual (butler), depois de testar.
# © Rodrigo Torquato Mazzoli. Todos os direitos reservados.
set -eu
VER="${1:?informe a versão, ex.: 2.4-dawn-12}"; OUT="${2:-./release}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; cd "$ROOT"; mkdir -p "$OUT"; OUT="$(cd "$OUT" && pwd)"
fail(){ echo "ERRO: $*" >&2; exit 1; }

# 1. versão igual no jogo e no Android
grep -q "VERSAO='$VER'" js/auditoria.js || fail "js/auditoria.js não está com VERSAO='$VER'"
grep -q "VERSAO='$VER'" js_en/auditoria.js || fail "js_en/auditoria.js não está com VERSAO='$VER'"
grep -q "versionName=\"$VER\"" android/AndroidManifest.xml || fail "AndroidManifest.xml não está com versionName=\"$VER\""

# 2. PT e EN carregam os mesmos módulos
for f in js/*.js; do b=$(basename "$f"); [ "$b" = wv_pix.js ] && continue; [ -f "js_en/$b" ] || fail "falta js_en/$b"; done
for f in js/*.js js_en/*.js; do node --check "$f" 2>/dev/null || fail "erro de sintaxe em $f"; done

# 3. nada que não deve ir para o pacote
[ -z "$(git status --porcelain -- index.html manifest.json js js_en assets)" ] || fail "há mudanças não salvas no git (faça commit antes)"

# 4. zip do itch: sem entradas de pasta e abaixo de 1000 itens
T=$(mktemp -d); git archive HEAD index.html manifest.json js js_en assets | tar -x -C "$T"
printf 'window.__FILE_ASSETS=window.__FILE_ASSETS||{};\n' > "$T/js/wv_pix.js"
ZIP="$OUT/Outremer-$VER-itch.zip"; rm -f "$ZIP"; (cd "$T" && zip -qr9D "$ZIP" .); rm -rf "$T"
N=$(unzip -Z1 "$ZIP" | wc -l); [ "$N" -lt 1000 ] || fail "zip com $N arquivos (limite do itch: 1000)"
echo "zip ok: $ZIP ($N arquivos, $(du -h "$ZIP" | cut -f1))"

# 5. APK (precisa de KS apontando para a keystore; ela nunca fica no repositório)
if [ -n "${KS:-}" ]; then
  (cd android && sed 's#^java -jar "\$SMALIJAR" assemble#smali assemble#' build_apk.sh > _b.sh \
    && SDKJAR="${SDKJAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}" KS="$KS" OUT="$OUT/Outremer-$VER.apk" sh _b.sh; rm -rf _b.sh build)
  rm -f "$OUT"/*.idsig; echo "apk ok: $OUT/Outremer-$VER.apk"
else echo "APK pulado (defina KS=caminho da keystore para gerar)"; fi
echo "Pronto. Teste os dois antes de enviar ao itch."
