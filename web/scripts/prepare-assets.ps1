# Script para copiar e otimizar as artes originais de ../Componentes para web/public/assets
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$webRoot = Split-Path -Parent $PSScriptRoot
$compRoot = Join-Path (Split-Path -Parent $webRoot) 'Componentes'
$assetsRoot = Join-Path $webRoot 'public\assets'

New-Item -ItemType Directory -Force -Path $assetsRoot | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $assetsRoot 'cards') | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $assetsRoot 'specialists') | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $assetsRoot 'mini') | Out-Null

function Save-ResizedImage {
    param(
        [string]$SourcePath,
        [string]$DestPath,
        [int]$MaxWidth,
        [int]$ExactHeight = 0
    )
    if (-not (Test-Path -LiteralPath $SourcePath)) {
        throw "Arquivo de origem nao encontrado: $SourcePath"
    }
    $src = [System.Drawing.Image]::FromFile($SourcePath)
    try {
        if ($ExactHeight -gt 0) {
            $newW = $MaxWidth
            $newH = $ExactHeight
        } else {
            $ratio = [double]$MaxWidth / [double]$src.Width
            if ($ratio -ge 1.0) {
                $newW = $src.Width
                $newH = $src.Height
            } else {
                $newW = $MaxWidth
                $newH = [int][Math]::Round($src.Height * $ratio)
            }
        }
        $bmp = New-Object System.Drawing.Bitmap($newW, $newH)
        try {
            $g = [System.Drawing.Graphics]::FromImage($bmp)
            try {
                $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
                $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
                $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
                $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
                $g.DrawImage($src, 0, 0, $newW, $newH)
            } finally {
                $g.Dispose()
            }
            $bmp.Save($DestPath, [System.Drawing.Imaging.ImageFormat]::Png)
        } finally {
            $bmp.Dispose()
        }
    } finally {
        $src.Dispose()
    }
}

Write-Output "1/5 Otimizando Tabuleiro e Carta de Ajuda..."
Save-ResizedImage -SourcePath (Join-Path $compRoot 'Tabuleiro\Tabuleiro Cx Base.png') -DestPath (Join-Path $assetsRoot 'board.png') -MaxWidth 1920
Save-ResizedImage -SourcePath (Join-Path $compRoot 'Cartas de Ajuda\Carta de ajuda.png') -DestPath (Join-Path $assetsRoot 'help-card.png') -MaxWidth 720

Write-Output "2/5 Otimizando Baralho de Letras..."
$deckDir = Join-Path $compRoot 'Baralho de Letras'
Save-ResizedImage -SourcePath (Join-Path $deckDir '0_back.png') -DestPath (Join-Path $assetsRoot 'cards\back.png') -MaxWidth 360 -ExactHeight 560
Save-ResizedImage -SourcePath (Join-Path $deckDir '24 Vogal 2.png') -DestPath (Join-Path $assetsRoot 'cards\WILD.png') -MaxWidth 360 -ExactHeight 560

$letterMap = @(
    @('00.png','A'), @('01.png','B'), @('02.png','C'), @('03.png','D'), @('04.png','E'),
    @('05.png','F'), @('06.png','G'), @('07.png','H'), @('08.png','I'), @('09.png','J'),
    @('10.png','L'), @('11.png','M'), @('12.png','N'), @('13.png','O'), @('14.png','P'),
    @('15.png','Q'), @('16.png','R'), @('17.png','S'), @('18.png','T'), @('19.png','U'),
    @('20.png','V'), @('21.png','X'), @('22.png','Z')
)
foreach ($pair in $letterMap) {
    $srcFile = Join-Path $deckDir $pair[0]
    $dstFile = Join-Path $assetsRoot ("cards\" + $pair[1] + ".png")
    Save-ResizedImage -SourcePath $srcFile -DestPath $dstFile -MaxWidth 360 -ExactHeight 560
}

Write-Output "3/5 Otimizando Cartas de Especialista..."
$specDir = Join-Path $compRoot 'Cartas de Especialista'
$specMap = @(
    @('Estrategista*.png','estrategista.png'),
    @('Tecnico*.png','tecnico.png'),
    @('Validador*.png','validador.png'),
    @('Detectora*.png','detectora.png'),
    @('Decifradora*.png','decifradora.png'),
    @('Espi*.png','espia.png'),
    @('Linguista*.png','linguista.png'),
    @('Oficial*.png','oficial.png')
)
foreach ($pair in $specMap) {
    $found = Get-ChildItem -Path $specDir -Filter $pair[0] | Select-Object -First 1
    if (-not $found) { throw "Especialista nao encontrado para filtro: $($pair[0])" }
    Save-ResizedImage -SourcePath $found.FullName -DestPath (Join-Path $assetsRoot ("specialists\" + $pair[1])) -MaxWidth 400 -ExactHeight 622
}

Write-Output "4/5 Copiando Mini Cartas de Letras..."
$miniDir = Join-Path $compRoot 'Cartas de Letras Pequenas'
Get-ChildItem -Path $miniDir -Filter '*.png' | ForEach-Object {
    if ($_.Name -eq 'z Preto.png') {
        Copy-Item -LiteralPath $_.FullName -Destination (Join-Path $assetsRoot 'mini\preto.png') -Force
    } else {
        Copy-Item -LiteralPath $_.FullName -Destination (Join-Path $assetsRoot ("mini\" + $_.Name)) -Force
    }
}

Write-Output "5/5 Resumo dos assets gerados:"
$allFiles = Get-ChildItem -Path $assetsRoot -Recurse -File
$totalMB = (($allFiles | Measure-Object -Property Length -Sum).Sum) / 1MB
Write-Output ("Total de arquivos: {0} | Tamanho total: {1:N2} MB" -f $allFiles.Count, $totalMB)
