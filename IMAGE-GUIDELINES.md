# Image guidelines

Every image on the homepage is stored locally in `assets/images` as WebP. No image is missing, so there are no generation prompts to run.

## Replacing an image

Keep the same file name and roughly the same shape, export as WebP at quality 70 to 80, and update the `alt` text in `index.html`.

| Files | Shape | Width |
|---|---|---|
| `hero-lake`, `cta-alps` | 3:2 landscape, subject low and centred | 2000 px |
| `hero-lake-m`, `cta-alps-m` | 2:3 portrait, for phones | 900 px |
| `hero-video`, `hero-video-m` | First frame of `assets/video/hero.mp4` (16:9) and `hero-m.mp4` (2:3). If the video changes, export these again | 1280 px, 480 px |
| `about-canyon`, `dest-greece`, `dest-italy`, `dest-maldives`, `gal-river` | portrait | 900 to 1100 px |
| `dest-japan`, `dest-india`, `exp-*`, `gal-*`, `jour-alps`, `enquiry` | 3:2 landscape | 1000 to 1500 px |
| `pkg-*` | cropped to 5:6 on the page, keep the subject centred | 900 px |

`way-*` are 1600 x 900 versions of the `gal-*` photos (`way-aurora` shows the same scene as `jour-aurora`), used in "Seen along the way".

## Banners and film

`banner-flight`, `banner-maldives` and `banner-canada` are 1920 x 900 WebP. Text sits on the left, so keep the subject on the right. `film.webp` is the first frame of `assets/video/film.mp4`, which is made from photos already in this folder.

Prompts for custom banners (ask for the widest format available, then crop to 1920 x 900):

1. **Flight:** Photorealistic view from an aeroplane window seat at sunrise, wing on the right side of the frame, soft golden clouds below, calm empty sky on the left for text, natural colours, no logos, no text.
2. **Island:** Photorealistic aerial photo of overwater villas curving across a clear turquoise lagoon, villas on the right third, open water on the left for text, late afternoon light, no people, no text.
3. **Mountains:** Photorealistic wide landscape of a pine valley and a winding road below snowy mountains, main peak on the right, darker forest on the left for text, crisp morning light, no text.
4. **India:** Photorealistic wide photo of a Kerala houseboat on calm palm-lined backwaters at golden hour, boat on the right, still water and soft mist on the left for text, no text.

## Sources

Wanderlust Trail's current website: `logo`, `logo-light` (text recoloured white), `pin`, `pkg-iceland`, everything in `badges/`.

Unsplash (free under the Unsplash licence). Original: `https://images.unsplash.com/photo-<id>`

| File | Unsplash id |
|---|---|
| hero-lake, hero-lake-m | 1476514525535-07fb3b4ae5f1 |
| footer-beach, footer-beach-m (warmed for a sunset look) | 1471922694854-ff1b63b20054 |
| about-lake | 1501785888041-af3ef285b470 |
| about-canyon | 1504893524553-b855bce32c67 |
| about-road | 1469854523086-cc02fe5d8800 |
| dest-greece | 1533105079780-92b9be482077 |
| dest-japan | 1493976040374-85c8e12f0c0e |
| dest-india | 1548013146-72479768bada |
| dest-italy | 1523906834658-6e24ef2386f9 |
| dest-maldives | 1514282401047-d79a71a590e8 |
| exp-adventure | 1551632811-561732d1e306 |
| exp-luxury | 1566073771259-6a8506099945 |
| exp-wildlife | 1516426122078-c23e76319801 |
| exp-culture | 1537996194471-e657df975ab4 |
| exp-beach | 1507525428034-b723cf961d3e |
| exp-mountain | 1527668752968-14dc70a27c95 |
| pkg-greece | 1570077188670-e3a8d69ac5ff |
| pkg-italy | 1516483638261-f4dbaf036963 |
| pkg-kerala | 1602216056096-3b40cc0c9944 |
| pkg-paris | 1502602898657-3e91760cbb34 |
| pkg-norway | 1520769669658-f07657f5a307 |
| cta-alps, cta-alps-m | 1506905925346-21bda4d32df4 |
| gal-vietnam | 1528127269322-539801943592 |
| gal-egypt | 1539650116574-8efeb43e2750 |
| gal-camp | 1517824806704-9040b037703b |
| gal-river | 1552733407-5d5c46c3bb3b |
| gal-jaipur | 1477587458883-47145ed94245 |
| gal-temple | 1528181304800-259b08848526 |
| jour-alps | 1530122037265-a5f1f91d3b99 |
| jour-dubai | 1512453979798-5ea266f8880c |
| jour-aurora | 1531366936337-7c912a4589a7 |
| jour-taj | 1564507592333-c60657eea523 |
| banner-flight | 1436491865332-7a61a109cc05 |
| banner-maldives | 1573843981267-be1999ff37cd |
| banner-canada | 1464822759023-fed622ff2c3b |
| isle-seaplane | 1512100356356-de1b84283e18 |
| isle-atoll | 1540202404-a2f29016b523 |
| isle-pool | 1520250497591-112f2f40a3f4 |
| isle-palm | 1519046904884-53103b34b206 |
| enquiry | 1547471080-7cc2caa01a7e |
