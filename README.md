# Social Image Resizer

Upload one photo and get it ready for every platform at once: Instagram posts and stories, WhatsApp status, Facebook, X, LinkedIn, YouTube, TikTok, Pinterest and Google Business. Click the important part of the photo and every crop keeps it in view. Download all sizes as a ZIP. Nothing is uploaded.

**Live demo:** https://itsmefaijas.github.io/social-image-resizer/

## Features

- 16 common sizes (2026), each with its aspect ratio
- Three fit modes: fill and crop (with your focus point), fit whole photo on a colour, or fit on a blurred copy of the photo
- Warning when the photo is too small for a size
- JPEG quality control and one-click ZIP download with clear file names (`photo-ig-story-1080x1920.jpg`)
- Remembers the sizes you use

## Use the crop maths

```js
const Sizes = require('./sizes.js');
Sizes.cover(4000, 3000, 1080, 1920, 0.3, 0.5); // source rectangle to crop
Sizes.contain(2000, 1000, 1080, 1080);         // letterbox position
```

## Run locally

Open `index.html`. Tests: `node --test`.

## License

MIT © Faijas Thacharakkal
