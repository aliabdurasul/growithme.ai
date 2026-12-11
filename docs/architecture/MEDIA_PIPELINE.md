# Media Pipeline — NEXORA

**Version:** 1.0  
**Status:** Draft — Phase 0 Foundation  
**Last Updated:** 2026-12-11

---

## 1. Overview

The media pipeline transforms a product photograph + marketing copy into a vertical promotional video using FFmpeg. No generative AI video APIs are used.

## 2. Output Specification

| Property | Value |
|----------|-------|
| Format | MP4 (H.264 + AAC) |
| Aspect ratio | 9:16 (vertical) |
| Resolution | 1080x1920 (target) |
| Components | Photo + motion + text overlays + captions + logo + optional music + intro/outro |

## 3. Pipeline Stages

```
[Input: Product Photo] → [FFmpeg Render] → [MP4 Output] → [Preview Image] → [Validation] → [Storage]
```

### Stage 1: Input Validation
- File type: image/jpeg, image/png, image/webp
- Max file size: 10 MB
- Minimum dimensions validated
- Rejected → error returned, no processing

### Stage 2: FFmpeg Render
- Motion effects: Ken Burns (slow zoom/pan)
- Text overlays: headline, caption, CTA (typography)
- Captions/subtitles: synchronized text
- Business logo: watermark (positioned, sized)
- Optional music: licensed track (low volume, background)
- Intro card: business name + logo
- Outro card: CTA + business branding

### Stage 3: Output Generation
- Primary: MP4 video (1080x1920)
- Secondary: Preview image (thumbnail from video midpoint)

### Stage 4: Validation
- Output file exists
- Valid MP4 container
- Duration within expected range
- File size within limits
- Dimensions match 1080x1920
- Failed validation → job status: failed, error reported

### Stage 5: Storage
- MP4 → `generated-videos` bucket (private, signed URL)
- Preview → `preview-images` bucket (private, signed URL)
- Content project updated with file paths

## 4. Worker Architecture

- Separate package: `apps/worker`
- Standalone Node.js process
- Runnable locally on Windows without Docker
- FFmpeg must be installed on host (documented, not assumed)
- Polls Supabase for pending video generation jobs
- Updates job status: processing → generated/failed
- Calls Edge Function or Supabase directly for status updates

## 5. Media Provider Interface

```
interface IVideoRenderer {
  renderVideo(input: VideoRenderInput): Promise<VideoRenderResult>
  validateInput(input: VideoRenderInput): Promise<void>
  getSupportedFormats(): string[]
}
```

- FFmpeg implementation: `FfmpegVideoRenderer`
- Future implementations can be added without changing domain logic

## 6. Storage Separation

| Bucket | Content | Lifecycle |
|--------|---------|-----------|
| product-photos | Original uploads | Until product deleted |
| generated-videos | FFmpeg MP4 output | Until content project deleted |
| preview-images | Thumbnails | Until content project deleted |
| business-logos | Brand logos | Until business deleted |

Original uploads and generated assets stored in separate buckets.

## 7. FFmpeg Requirements

- FFmpeg must be installed on the worker host
- Version: 6.0+ recommended
- Required codecs: libx264 (video), aac (audio), libass (subtitles)
- Installation: https://ffmpeg.org/download.html (Windows build from gyan.dev or similar)
- Verification command: `ffmpeg -version`

**Do not assume FFmpeg is installed.** Documentation must include installation steps.

## 8. Job Status States

| Status | Meaning |
|--------|---------|
| pending | Queued, not started |
| processing | FFmpeg running |
| generated | Output file valid, stored |
| failed | Error during processing |
| cancelled | User cancelled (future) |

## 9. Error Reporting

- FFmpeg stderr captured and logged
- Job status set to `failed` with error message
- User notified via UI (content project status)
- Retry supported for transient failures

## 10. Assumptions (Unverified)

- FFmpeg performance adequate for MVP-scale video generation (1-2 minutes per video)
- 1080x1920 H.264 encoding within reasonable time/cost
- Music tracks: only licensed/royalty-free used (no copyrighted music without license)
