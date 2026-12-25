# Gera as imagens do jogo online (public\assets, em WebP) a partir das artes das cartas e do tabuleiro.
# Quem converte para WebP e o Microsoft Edge do Windows, sem instalar nada.
# Uso: npm.cmd run prepare-assets   (ou -Origem <pasta das artes> -Destino <pasta de saida>)
param([string]$Origem, [string]$Destino)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$web = Split-Path -Parent $PSScriptRoot
$raiz = Split-Path -Parent $web
if (-not $Origem) {
    $Origem = 'Componentes - modelo novo', 'Componentes' | ForEach-Object { Join-Path $raiz $_ } |
        Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
}
if (-not $Destino) { $Destino = Join-Path $web 'public\assets' }
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe" |
    Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
if (-not $edge) { throw 'Microsoft Edge nao encontrado.' }

# nome no jogo, arte de origem, largura, altura, qualidade
$lista = New-Object System.Collections.ArrayList
function Add-Imagem($nome, $arte, $w, $h, $q) {
    $achada = Get-ChildItem -Path (Join-Path $Origem $arte) -ErrorAction SilentlyContinue | Select-Object -First 1
    if (-not $achada) { throw "Arte nao encontrada: $arte" }
    [void]$lista.Add([pscustomobject]@{ nome = $nome; arte = $achada.FullName; w = $w; h = $h; q = $q })
}
Add-Imagem 'board' 'Tabuleiro\Tabuleiro Cx Base.png' 1920 928 '0.88'
Add-Imagem 'help-card' 'Cartas de Ajuda\Carta de ajuda.png' 1106 1535 '0.88'
$letras = 'ABCDEFGHIJLMNOPQRSTUVXZ'
for ($i = 0; $i -lt $letras.Length; $i++) { Add-Imagem "cards/$($letras[$i])" ('Baralho de Letras\{0:00}.png' -f $i) 360 560 '0.88' }
Add-Imagem 'cards/WILD' 'Baralho de Letras\24 Vogal 2.png' 360 560 '0.88'
Add-Imagem 'cards/back' 'Baralho de Letras\0_back.png' 360 560 '0.88'
foreach ($m in Get-ChildItem -Path (Join-Path $Origem 'Cartas de Letras Pequenas') -Filter '*.png') {
    $nome = if ($m.Name -eq 'z Preto.png') { 'preto' } else { $m.BaseName }
    Add-Imagem "mini/$nome" "Cartas de Letras Pequenas\$($m.Name)" 402 638 '0.9'
}
$espec = [ordered]@{ estrategista = 'Estrategista'; tecnico = 'Tecnico'; validador = 'Validador'; detectora = 'Detectora'
    decifradora = 'Decifradora*'; espia = 'Espi*'; linguista = 'Linguista'; oficial = 'Oficial*' }
foreach ($k in $espec.Keys) { Add-Imagem "specialists/$k" "Cartas de Especialista\$($espec[$k]).png" 400 622 '0.88' }

$tmp = Join-Path $env:TEMP "intercepte_assets_$PID"
New-Item -ItemType Directory -Force $tmp | Out-Null
try {
    # 1. reduz cada arte para o tamanho usado no jogo
    $n = 0
    foreach ($item in $lista) {
        $orig = [System.Drawing.Image]::FromFile($item.arte)
        $menor = New-Object System.Drawing.Bitmap($item.w, $item.h, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
        $g = [System.Drawing.Graphics]::FromImage($menor)
        $borda = New-Object System.Drawing.Imaging.ImageAttributes
        $borda.SetWrapMode([System.Drawing.Drawing2D.WrapMode]::TileFlipXY)
        $g.InterpolationMode = 'HighQualityBicubic'
        $g.PixelOffsetMode = 'HighQuality'
        $area = New-Object System.Drawing.Rectangle(0, 0, $item.w, $item.h)
        $g.DrawImage($orig, $area, 0, 0, $orig.Width, $orig.Height, [System.Drawing.GraphicsUnit]::Pixel, $borda)
        $menor.Save("$tmp\$n.png", [System.Drawing.Imaging.ImageFormat]::Png)
        $borda.Dispose(); $g.Dispose(); $menor.Dispose(); $orig.Dispose()
        $n++
    }

    # 2. converte para WebP em uma pagina do Edge; o resultado volta como texto
    $js = for ($i = 0; $i -lt $lista.Count; $i++) { "[$i,$($lista[$i].q)]" }
    $pagina = @"
<!doctype html><meta charset="utf-8"><pre id="o"></pre><script>
(async () => {
  const s = [];
  for (const [n, q] of [$($js -join ',')]) {
    const im = new Image();
    await new Promise((ok, no) => { im.onload = ok; im.onerror = () => no(n); im.src = n + '.png'; });
    const c = document.createElement('canvas');
    c.width = im.naturalWidth; c.height = im.naturalHeight;
    c.getContext('2d').drawImage(im, 0, 0);
    s.push(n + '|' + c.toDataURL('image/webp', q).replace('data:image/webp;base64,', ''));
  }
  document.getElementById('o').textContent = s.join('\n');
})();
</script>
"@
    [IO.File]::WriteAllText("$tmp\pagina.html", $pagina, (New-Object Text.UTF8Encoding($false)))
    $p = Start-Process $edge -PassThru -WindowStyle Hidden -RedirectStandardOutput "$tmp\saida.txt" -RedirectStandardError "$tmp\erro.txt" -ArgumentList @(
        '--headless=new', '--disable-gpu', '--allow-file-access-from-files', "--user-data-dir=`"$tmp\perfil`"",
        '--virtual-time-budget=30000', '--dump-dom', "`"$(([Uri]"$tmp\pagina.html").AbsoluteUri)`"")
    if (-not $p.WaitForExit(90000)) { $p.Kill(); throw 'O Edge demorou demais para converter as imagens.' }
    Start-Sleep -Milliseconds 600
    $fs = [IO.File]::Open("$tmp\saida.txt", 'Open', 'Read', 'ReadWrite')
    $texto = (New-Object IO.StreamReader($fs, [Text.Encoding]::UTF8)).ReadToEnd()
    $fs.Close()

    # 3. so grava se todas vieram
    $prontas = [regex]::Matches($texto, '(?m)(?:^|>)(\d+)\|([A-Za-z0-9+/=]+)')
    if ($prontas.Count -ne $lista.Count) { throw "Vieram $($prontas.Count) de $($lista.Count) imagens. Nada foi trocado." }
    foreach ($m in $prontas) {
        $f = Join-Path $Destino "$($lista[[int]$m.Groups[1].Value].nome.Replace('/', '\')).webp"
        New-Item -ItemType Directory -Force (Split-Path $f) | Out-Null
        [IO.File]::WriteAllBytes($f, [Convert]::FromBase64String($m.Groups[2].Value))
    }
    $total = (Get-ChildItem -LiteralPath $Destino -Recurse -File -Filter '*.webp' | Measure-Object Length -Sum).Sum / 1MB
    Write-Output ("{0} imagens geradas a partir de {1} ({2:N2} MB)" -f $prontas.Count, (Split-Path $Origem -Leaf), $total)
} finally {
    Remove-Item -LiteralPath $tmp -Recurse -Force -ErrorAction SilentlyContinue
}
