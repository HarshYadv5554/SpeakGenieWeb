# Asset Management Guide

This guide explains how to add images, audio, and videos to the project and reference them correctly in the code.

## 1. Storage Overview

All static assets (images, videos, audio) are stored in a **Google Cloud Storage (GCS)** bucket to optimize performance and reduce the application's build size.

- **Bucket Name:** `gs://speakgenie-assets`
- **Public URL Base:** Handled via `VITE_ASSETS_URL` environment variable.

## 2. Directory Structure

The `public/` directory in your local project maps directly to the folders in the cloud bucket.

| Local Folder | Cloud Destination | Content Type |
| :--- | :--- | :--- |
| `public/images/` | `gs://speakgenie-assets/images/` | Static images, icons, backgrounds |
| `public/audiostory/` | `gs://speakgenie-assets/audiostory/` | Audio files for stories |
| `public/videos/` | `gs://speakgenie-assets/videos/` | Video files |
| `public/stories/` | `gs://speakgenie-assets/stories/` | Story content assets |

## 3. How to Add New Assets


### Method A: Manual Upload (For Large Files)

For very large files (e.g., long videos) that you don't want to keep in your local source code or git history:

1.  Go to the [Google Cloud Console - Storage Browser](https://console.cloud.google.com/storage/browser/speakgenie-assets).
2.  Navigate to the correct folder (e.g., `videos`).
3.  Click **Upload files** and select your file.
4.  **Important:** Ensure the file name exactly matches what you will reference in the code (case-sensitive).

## 4. How to Reference Assets in Code

**Do not hardcode URLs.** Instead, use the `getAssetUrl` helper function. This ensures the app uses the local file during development and the Cloud Storage URL in production.

### Step 1: Import the helper

```typescript
import { getAssetUrl } from '../../utils/assetUrl';
```

### Step 2: Use the helper

Pass the path relative to the `public` folder.

**Example 1: Displaying an Image**
```tsx
<img
  src={getAssetUrl('images/hero-banner.jpg')} 
  alt="Hero Banner"
/>
```

**Example 2: Playing a Video**
```tsx
<video controls>
  <source src={getAssetUrl('videos/intro.mp4')} type="video/mp4" />
</video>
```

**Example 3: Playing Audio**
```tsx
const audio = new Audio(getAssetUrl('audiostory/chapter-1.mp3'));
audio.play();
```
