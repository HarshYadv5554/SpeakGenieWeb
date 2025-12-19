# Asset Management Guide - SpeakGenie

## Overview

All static assets (images, audio, videos) are stored in **Google Cloud Storage** and served via CDN. This reduces deployment size by 90% and improves global performance.

---

## 📁 Asset Storage Architecture

### Cloud Storage
- **Bucket**: `gs://speakgenie-assets`
- **CDN URL**: `https://storage.googleapis.com/speakgenie-assets`
- **Regions**: us-central1 (same as Cloud Run)
- **Access**: Public read, CORS enabled
- **Caching**: 1-year cache headers on all assets

### Local Development
- **Fallback folder**: `public/`
- **Purpose**: Development-only assets, critical fallback files
- **NOT deployed**: Excluded via `.gcloudignore`

---

## 🚀 Quick Start

### 1. Reference Assets in Code

Use the `getAssetUrl()` helper for ALL asset references:

```typescript
import { getAssetUrl } from '../utils/assetUrl';

// ✅ CORRECT - Uses GCS in production, local in dev
const imageSrc = getAssetUrl('images/call/doraemon.png');
const audioSrc = getAssetUrl('audiostory/story-name/audio.opus');
const videoSrc = getAssetUrl('videos/character-talking.webM');

// ❌ WRONG - Hardcoded path, always uses local
const imageSrc = '/images/call/doraemon.png';
```

### 2. How `getAssetUrl()` Works

```typescript
// src/utils/assetUrl.ts
export function getAssetUrl(path: string): string {
  const assetsUrl = import.meta.env.VITE_ASSETS_URL;
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  
  if (assetsUrl) {
    // Production: https://storage.googleapis.com/speakgenie-assets/images/...
    return `${assetsUrl}/${cleanPath}`;
  }
  
  // Development: /images/... (served from public/ folder)
  return `/${cleanPath}`;
}
```

### 3. Environment Configuration

**Local Development** (`.env.local`):
```env
# Recommended for testing GCS assets in dev
VITE_ASSETS_URL=https://storage.googleapis.com/speakgenie-assets
```

**Production** (GCP Secret Manager):
```bash
# Secret: vite-assets-url
# Value: https://storage.googleapis.com/speakgenie-assets
```

---

## 📤 Adding New Assets

### Manual Upload

If you need to upload assets without deploying:

```powershell
# Upload a single file
gsutil cp public/images/new-character.png gs://speakgenie-assets/images/

# Upload a folder
gsutil -m cp -r public/images/new-folder gs://speakgenie-assets/images/

# Set cache headers
gsutil setmeta -h "Cache-Control:public, max-age=31536000" gs://speakgenie-assets/images/new-character.png
```

---

## 💻 Code Patterns

### Images in Components

```typescript
import { getAssetUrl } from '@/utils/assetUrl';

function CharacterCard({ characterId }: Props) {
  return (
    <img 
      src={getAssetUrl('images/call/doraemon.png')}
      alt="Doraemon"
    />
  );
}
```

### Audio Files

```typescript
import { getAssetUrl } from '@/utils/assetUrl';

function AudioPlayer({ storyId }: Props) {
  const audioUrl = getAssetUrl('audiostory/prahlad/audio.opus');
  
  return <audio src={audioUrl} controls />;
}
```

### Configuration Files

```typescript
// src/config/aiCharacters.ts
import { getAssetUrl } from '../utils/assetUrl';

export const AI_CHARACTERS = {
  doraemon: {
    id: 'doraemon',
    name: 'Doraemon',
    imageSrc: getAssetUrl('images/call/Call with Doraemon.png'),
    videoSrc: getAssetUrl('videos/doraemon-talking.webM'),
  },
};
```

### Data Files

```typescript
// src/data/audioStories.ts
import { getAssetUrl } from '../utils/assetUrl';

export const audioStories = [
  {
    id: 'prahlad',
    title: 'Prahlad - Inner Strength',
    audioPath: getAssetUrl('audiostory/Prahlad -Inner Strength/Prahlad-Inner-Strength.opus'),
    scriptPath: getAssetUrl('audiostory/Prahlad -Inner Strength/script.txt'),
    coverImage: getAssetUrl('images/stories/prahlad.png'),
  },
];
```

---

## 🔧 Asset Organization

### Folder Structure (GCS)

```
gs://speakgenie-assets/
├── images/
│   ├── call/                    # AI character images
│   │   ├── Call with Doraemon.png
│   │   ├── shinchan.png
│   │   └── king_virat_kohlii.webp
│   ├── stories/                 # Story cover images
│   │   ├── prahlad.png
│   │   └── teamwork and leadership.png
│   ├── Homescreen/              # Home screen assets
│   │   ├── diamond.svg
│   │   ├── pro.svg
│   │   └── Practice with Ai/
│   ├── learnscreen/             # Learn screen assets
│   └── Bottomnavbar/            # Navigation icons
├── audiostory/
│   ├── Prahlad -Inner Strength/
│   │   ├── Prahlad-Inner-Strength.opus
│   │   └── script.txt
│   ├── age10-13/
│   └── age14-16/
└── videos/
    ├── doraemon-talking.webM
    ├── shinchan-talking.webM
    └── spiderman-talking.webM
```

### Naming Conventions

**✅ Good:**
- `character-name.png` (lowercase, hyphens)
- `story-title.opus`
- `feature-icon.svg`

**❌ Avoid:**
- `Character Name.png` (spaces)
- `UPPERCASE.PNG`
- `random_123.jpg` (unclear names)

---

## 🛠️ Maintenance

### Update Existing Assets

When updating assets, use **versioning** to avoid cache issues:

```powershell
# Option 1: New filename (recommended)
gsutil cp new-doraemon-v2.png gs://speakgenie-assets/images/call/

# Update code to reference v2
imageSrc: getAssetUrl('images/call/doraemon-v2.png')

# Option 2: Overwrite (users may see old version for 1 year)
gsutil cp updated-doraemon.png gs://speakgenie-assets/images/call/doraemon.png
gsutil setmeta -h "Cache-Control:public, max-age=31536000" gs://speakgenie-assets/images/call/doraemon.png
```

### Delete Unused Assets

```powershell
# Remove a single file
gsutil rm gs://speakgenie-assets/images/old-character.png

# Remove a folder
gsutil -m rm -r gs://speakgenie-assets/images/deprecated-folder/
```

### Audit Asset Usage

Check which assets are in GCS but not referenced in code:

```powershell
# List all assets in GCS
gsutil ls -r gs://speakgenie-assets/ > gcs-assets.txt

# Search codebase for references
node scripts/audit-assets.js
```

---

## 🚨 Troubleshooting

### Assets Not Loading in Production

**Check 1: Verify asset exists in GCS**
```powershell
gsutil ls gs://speakgenie-assets/images/call/doraemon.png
```

**Check 2: Verify public access**
```powershell
curl -I https://storage.googleapis.com/speakgenie-assets/images/call/doraemon.png
# Should return: 200 OK
```

**Check 3: Verify CORS**
```powershell
gsutil cors get gs://speakgenie-assets
# Should show: "origin": ["*"]
```

**Fix:**
```powershell
# Re-apply public access
gsutil iam ch allUsers:objectViewer gs://speakgenie-assets

# Re-apply CORS
gsutil cors set cors-config.json gs://speakgenie-assets
```

### Assets Loading in Dev but Not Production

**Issue**: `VITE_ASSETS_URL` not set in production build

**Check Secret Manager:**
```powershell
gcloud secrets versions access latest --secret=vite-assets-url --project=gen-lang-client-0562683658
```

**Should return:**
```
https://storage.googleapis.com/speakgenie-assets
```

### Deployment Upload Still Large

**Check `.gcloudignore`** includes:
```
public/images/
public/audiostory/
public/videos/
public/stories/
```

**Verify:**
```powershell
cat .gcloudignore | Select-String "public/"
```

---

## 🔒 Security & Performance

### Access Control
- **Bucket**: Public read-only (`allUsers:objectViewer`)
- **No write access**: Upload only via `gsutil` with authenticated credentials
- **CORS**: Restricted to GET requests only

### Caching Strategy
```
Cache-Control: public, max-age=31536000
```
- **max-age=31536000**: 1 year in seconds
- **public**: CDN can cache
- **Result**: Assets cached at browser + CDN edge

### Performance Tips

1. **Use WebP for images** (50-80% smaller than PNG/JPEG)
2. **Use OPUS for audio** (better compression than MP3)
3. **Lazy load images** below the fold
4. **Preload critical assets** in `index.html`:
   ```html
   <link rel="preload" as="image" href="https://storage.googleapis.com/speakgenie-assets/images/hero.webp">
   ```

---

## 📊 Migration Checklist

When migrating new features with assets:

- [ ] Add assets to `public/` folder locally
- [ ] Update code to use `getAssetUrl('path/to/asset')`
- [ ] Test locally (with and without `VITE_ASSETS_URL`)
- [ ] Run deployment script (auto-syncs assets)
- [ ] Verify assets load from GCS in production
- [ ] (Optional) Delete local assets from `public/` after verification

---

## 🎯 Best Practices

### DO:
✅ Always use `getAssetUrl()` for asset paths  
✅ Test with `VITE_ASSETS_URL` set in dev  
✅ Use descriptive, versioned filenames  
✅ Set cache headers on all uploads  
✅ Keep `public/` folder minimal (dev fallback only)  

### DON'T:
❌ Hardcode `/images/...` paths  
❌ Store large assets in `public/` folder  
❌ Update assets without versioning  
❌ Forget to set cache headers  
❌ Bypass `getAssetUrl()` helper  

---

## 📚 Reference

### Key Files
- **Helper**: `src/utils/assetUrl.ts`
- **Deployment**: `scripts/deploy-frontend.ps1`
- **Config**: `.gcloudignore`, `Dockerfile`, `cloudbuild.yaml`
- **Examples**: `src/config/aiCharacters.ts`, `src/data/audioStories.ts`

### GCS Commands
```powershell
# List assets
gsutil ls -lh gs://speakgenie-assets/

# Upload
gsutil cp file.png gs://speakgenie-assets/images/

# Download
gsutil cp gs://speakgenie-assets/images/file.png ./

# Delete
gsutil rm gs://speakgenie-assets/images/file.png

# Set metadata
gsutil setmeta -h "Cache-Control:public, max-age=31536000" gs://speakgenie-assets/images/file.png
```

### Environment Variables
- **Development**: `.env.local` → `VITE_ASSETS_URL`
- **Production**: GCP Secret Manager → `vite-assets-url`
- **Build**: `Dockerfile` → `ARG VITE_ASSETS_URL`
- **Runtime**: Vite bundles into JavaScript

---

## 🆘 Support

**Common Issues**: See [Troubleshooting](#-troubleshooting) section above

**GCS Documentation**: https://cloud.google.com/storage/docs

**Vite Env Vars**: https://vitejs.dev/guide/env-and-mode.html
