# Fix asset paths in data files$content = $content -replace "img: '/images/([^']+)'", "img: getAssetUrl('images/`$1')" -replace "coverImage: '/images/([^']+)'", "coverImage: getAssetUrl('images/`$1')"
# Fix roleplay.ts
$file = 'src\data\roleplay.ts'
$content = Get-Content $file -Raw
if ($content -notmatch "import.*getAssetUrl") {
    $content = "import { getAssetUrl } from '../utils/assetUrl';`n`n" + $content
}
$content = $content -replace "coverImage: '(/images/[^']+)'", "coverImage: getAssetUrl('images/`$1')" -replace "getAssetUrl\('images//images/", "getAssetUrl('images/"
$content = $content -replace "coverImage: '/images/([^']+)'", "coverImage: getAssetUrl('images/`$1')"
# Fix chatrooms.ts
$file = 'src\data\chatrooms.ts'
$content = Get-Content $file -Raw
if ($content -notmatch "import.*getAssetUrl") {
    $content = "import { getAssetUrl } from '../utils/assetUrl';`n`n" + $content
}
$content = $content -replace "backgroundImage: '/images/([^']+)'", "backgroundImage: getAssetUrl('images/`$1')"Set-Content $file $content -NoNewline

# Fix LearnScreen.tsx
$file = 'src\components\screens\LearnScreen.tsx'
$content = Get-Content $file -Raw
if ($content -notmatch "import.*getAssetUrl") {
    $content = "import { getAssetUrl } from '../../utils/assetUrl';`n`n" + $content
}$content = $content -replace "img: '(/images/[^']+)'", "img: getAssetUrl('images/`$1')" -replace "coverImage: '(/images/[^']+)'", "coverImage: getAssetUrl('images/`$1')" -replace "getAssetUrl\('images//images/", "getAssetUrl('images/"
Set-Content $file $content -NoNewline

Write-Host "Fixed all asset paths!" -ForegroundColor Green
