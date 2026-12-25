# clean-images.ps1
# One-time helper: removes solid black/white backgrounds from the "2" images
# via flood-fill from the image edges (preserves dark interior details like
# eyes/stripes). Outputs clean transparent PNGs. Originals are left untouched.
Add-Type -AssemblyName System.Drawing

function Test-Bg {
    param([byte[]]$bytes, [int]$stride, [int]$x, [int]$y, [bool]$black, [int]$t)
    $i = $y * $stride + $x * 4
    $b = [int]$bytes[$i]
    $g = [int]$bytes[$i + 1]
    $r = [int]$bytes[$i + 2]
    if ($black) { return ($r -lt $t -and $g -lt $t -and $b -lt $t) }
    return ($r -gt $t -and $g -gt $t -and $b -gt $t)
}

function Clean-Image {
    param([string]$Source, [string]$Dest, [ValidateSet('black','white')][string]$Mode, [int]$Threshold = 0)

    $bmp = New-Object System.Drawing.Bitmap($Source)
    $w = $bmp.Width; $h = $bmp.Height
    $rect = New-Object System.Drawing.Rectangle(0, 0, $w, $h)
    $pf = [System.Drawing.Imaging.PixelFormat]::Format32bppArgb
    $bmp2 = New-Object System.Drawing.Bitmap($w, $h, $pf)
    $g = [System.Drawing.Graphics]::FromImage($bmp2)
    $g.DrawImage($bmp, $rect)
    $g.Dispose(); $bmp.Dispose()

    $data = $bmp2.LockBits($rect, [System.Drawing.Imaging.ImageLockMode]::ReadWrite, $pf)
    $stride = $data.Stride
    $len = $stride * $h
    $bytes = New-Object byte[] $len
    [System.Runtime.InteropServices.Marshal]::Copy($data.Scan0, $bytes, 0, $len)

    $black = ($Mode -eq 'black')
    $t = if ($Threshold -gt 0) { $Threshold } elseif ($black) { 45 } else { 200 }

    $isBg = New-Object bool[] ($w * $h)
    $qx = New-Object System.Collections.Generic.Queue[int]
    $qy = New-Object System.Collections.Generic.Queue[int]

    for ($x = 0; $x -lt $w; $x++) {
        if (-not $isBg[$x] -and (Test-Bg $bytes $stride $x 0 $black $t)) { $isBg[$x] = $true; $qx.Enqueue($x); $qy.Enqueue(0) }
        $yl = $h - 1
        $bi = $yl * $w + $x
        if (-not $isBg[$bi] -and (Test-Bg $bytes $stride $x $yl $black $t)) { $isBg[$bi] = $true; $qx.Enqueue($x); $qy.Enqueue($yl) }
    }
    for ($y = 0; $y -lt $h; $y++) {
        if (-not $isBg[$y * $w] -and (Test-Bg $bytes $stride 0 $y $black $t)) { $isBg[$y * $w] = $true; $qx.Enqueue(0); $qy.Enqueue($y) }
        $xl = $w - 1
        $bi = $y * $w + $xl
        if (-not $isBg[$bi] -and (Test-Bg $bytes $stride $xl $y $black $t)) { $isBg[$bi] = $true; $qx.Enqueue($xl); $qy.Enqueue($y) }
    }

    while ($qx.Count -gt 0) {
        $x = $qx.Dequeue(); $y = $qy.Dequeue()
        foreach ($dx in @(1, -1)) {
            $nx = $x + $dx
            if ($nx -lt 0 -or $nx -ge $w) { continue }
            $idx = $y * $w + $nx
            if (-not $isBg[$idx] -and (Test-Bg $bytes $stride $nx $y $black $t)) { $isBg[$idx] = $true; $qx.Enqueue($nx); $qy.Enqueue($y) }
        }
        foreach ($dy in @(1, -1)) {
            $ny = $y + $dy
            if ($ny -lt 0 -or $ny -ge $h) { continue }
            $idx = $ny * $w + $x
            if (-not $isBg[$idx] -and (Test-Bg $bytes $stride $x $ny $black $t)) { $isBg[$idx] = $true; $qx.Enqueue($x); $qy.Enqueue($ny) }
        }
    }

    $bgCount = 0
    for ($y = 0; $y -lt $h; $y++) {
        for ($x = 0; $x -lt $w; $x++) {
            if ($isBg[$y * $w + $x]) {
                $i = $y * $stride + $x * 4
                $bytes[$i] = 0; $bytes[$i + 1] = 0; $bytes[$i + 2] = 0; $bytes[$i + 3] = 0
                $bgCount++
            }
        }
    }

    [System.Runtime.InteropServices.Marshal]::Copy($bytes, 0, $data.Scan0, $len)
    $bmp2.UnlockBits($data)
    $bmp2.Save($Dest, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp2.Dispose()

    $pct = [math]::Round(100.0 * $bgCount / ($w * $h), 1)
    Write-Host ("Cleaned {0}  ({1}x{2})  removed {3}% background" -f $Dest, $w, $h, $pct)
}

$dir = "C:\Projects\game_2027\abc_123\assets\images"

Clean-Image "$dir\apple2.jpg"   "$dir\apple.png"   white 160
Clean-Image "$dir\banana2.png"  "$dir\banana.png"  black
Clean-Image "$dir\cat2.png"     "$dir\cat.png"     black
Clean-Image "$dir\dog2.png"     "$dir\dog.png"     black
Clean-Image "$dir\egg2.png"     "$dir\egg.png"     black
Clean-Image "$dir\fish2.png"    "$dir\fish.png"    black
Clean-Image "$dir\goat2.png"    "$dir\goat.png"    black
