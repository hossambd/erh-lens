# OCR a folder of page images with the recognizer built into Windows 10/11
# (Windows.Media.Ocr). Called by pipeline/ocr_scanned.py; not meant to be run
# on its own. Writes one JSON object per page: its size and every word with
# its bounding box in pixels.
#
#   powershell -NoProfile -File pipeline/winocr.ps1 -InDir <png folder> -OutFile <json>

param(
  [Parameter(Mandatory = $true)][string]$InDir,
  [Parameter(Mandatory = $true)][string]$OutFile,
  [string]$Language = 'en-US'
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]
$null = [Windows.Media.Ocr.OcrEngine, Windows.Foundation, ContentType = WindowsRuntime]
$null = [Windows.Graphics.Imaging.BitmapDecoder, Windows.Graphics, ContentType = WindowsRuntime]
$null = [Windows.Globalization.Language, Windows.Globalization, ContentType = WindowsRuntime]

$asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
    $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and
    $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
  })[0]

function Wait-WinRt($operation, [Type]$resultType) {
  $task = $asTask.MakeGenericMethod($resultType).Invoke($null, @($operation))
  $task.Wait() | Out-Null
  $task.Result
}

$engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage([Windows.Globalization.Language]::new($Language))
if ($null -eq $engine) { $engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages() }
if ($null -eq $engine) { throw 'No Windows OCR language is installed.' }

$pages = @()
foreach ($png in Get-ChildItem -Path $InDir -Filter *.png | Sort-Object Name) {
  $file = Wait-WinRt ([Windows.Storage.StorageFile]::GetFileFromPathAsync($png.FullName)) ([Windows.Storage.StorageFile])
  $stream = Wait-WinRt ($file.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
  $decoder = Wait-WinRt ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
  $bitmap = Wait-WinRt ($decoder.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
  $result = Wait-WinRt ($engine.RecognizeAsync($bitmap)) ([Windows.Media.Ocr.OcrResult])

  $words = @()
  $lineNo = 0
  foreach ($line in $result.Lines) {
    foreach ($w in $line.Words) {
      $r = $w.BoundingRect
      $words += , @([math]::Round($r.X, 1), [math]::Round($r.Y, 1), [math]::Round($r.X + $r.Width, 1), [math]::Round($r.Y + $r.Height, 1), $w.Text, $lineNo)
    }
    $lineNo++
  }
  $pages += [pscustomobject]@{ file = $png.Name; width = $decoder.PixelWidth; height = $decoder.PixelHeight; words = $words }
  $stream.Dispose()
}

[pscustomobject]@{ engine = "Windows.Media.Ocr ($($engine.RecognizerLanguage.LanguageTag))"; pages = $pages } |
  ConvertTo-Json -Depth 6 -Compress | Out-File -FilePath $OutFile -Encoding utf8
Write-Output "$($pages.Count) pages recognized with $($engine.RecognizerLanguage.LanguageTag)"
