# Zeenah · زينة

**Islamic seasonal decorations for any website.** Add two small files to a site and it gets lanterns in Ramadan, bunting on Eid, a quiet border for the ten days of Dhul Ḥijjah, a crescent for the new Hijri year, and a greeting on Fridays if you want one. On every other day the script does nothing at all.

**[Live demo and configurator →](https://husseinbenz.github.io/zeenah/)**

- **Only on the days that matter.** The Hijri date comes from the browser's Umm al-Qura calendar, with an offset for local moon sighting.
- **You choose the occasions.** Turn each one on or off, add Fridays, change any greeting, or add occasions of your own.
- **Light on the hardware.** There are no dependencies, images or fonts. Animations are CSS only, and on ordinary days nothing is added to the page.
- **Works on any site.** Plain HTML, WordPress, a static site generator or a web app: if it can take a `<script>` tag, it works. English, Arabic or both.

## Quick start

```html
<script src="https://cdn.jsdelivr.net/gh/HusseinBenz/zeenah@1/zeenah.min.js" defer></script>
```

That's all. The script fetches `zeenah.min.css` from the same folder only when an occasion starts.

To host it yourself, copy `zeenah.min.js` and `zeenah.min.css` (or the readable `zeenah.js` and `zeenah.css`) into the same folder on your site.

## The occasions

| id | When | Default |
| --- | --- | --- |
| `ramadan` | 1–30 Ramaḍān | on |
| `lastTen` | 21–30 Ramaḍān (the last ten nights) | on |
| `eidFitr` | 1–3 Shawwāl | on |
| `dhulHijjah` | 1–8 Dhul Ḥijjah | on |
| `arafah` | 9 Dhul Ḥijjah | on |
| `eidAdha` | 10–13 Dhul Ḥijjah (with the days of Tashrīq) | on |
| `newYear` | 1 Muḥarram | on |
| `ashura` | 10 Muḥarram | on |
| `whiteDays` | 13–15 of every Hijri month | off |
| `midShaban` | 15 Shaʿbān | off |
| `israMiraj` | 27 Rajab | off |
| `mawlid` | 12 Rabīʿ al-Awwal | off |
| `friday` | Every Friday | off |

The optional ones are off by default because communities differ on marking them. When two occasions overlap, the more specific one wins: the last ten nights beat Ramadan, Eid beats the White Days, and anything beats a Friday.

## Configure

There are three ways to configure it. They can be combined, and later ones win.

**1. Attributes on the script tag.** No JavaScript needed:

```html
<script src="zeenah.min.js" defer
  data-enable="friday,whiteDays"
  data-disable="ashura"
  data-offset="-1"
  data-lang="ar"
  data-banner="top"></script>
```

`data-only="ramadan,eidFitr,eidAdha"` enables exactly those occasions. Every option below also works as `data-<option>`, written in kebab-case (`data-banner-auto-hide="0"`).

**2. A config object**, set before the script loads:

```html
<script>
  window.ZeenahConfig = {
    occasions: {
      friday: true,
      ashura: false,
      eidFitr: { greeting: { en: 'Eid Mubarak from all of us!', ar: 'عيدكم مبارك' } }
    },
    offset: -1,
    lang: 'both'
  };
</script>
<script src="zeenah.min.js" defer></script>
```

**3. The API:** `Zeenah.init(config)` restarts with new settings.

The [demo page](https://husseinbenz.github.io/zeenah/#configure) has a configurator that writes the snippet for you.

### Options

| Option | Default | What it does |
| --- | --- | --- |
| `occasions` | – | `{ id: true \| false \| {...} }`. An object turns the occasion on and overrides its fields (`greeting`, `sub`, `theme`, `pieces`, `hijri`, `priority`). |
| `only` | – | An array of ids. Enables exactly these occasions and no others. |
| `custom` | `[]` | Your own occasions (see below). |
| `calendar` | `'islamic-umalqura'` | Or `'islamic-civil'`, `'islamic-tbla'`, `'islamic'`. Browsers without Hijri support fall back to the tabular calendar. |
| `offset` | `0` | Shifts the Hijri date by ± days to match local moon sighting. |
| `eveningStart` | `0` | An hour such as `18`. From then on, the next Hijri day has begun, as the Islamic day starts at sunset. `0` means midnight. Fridays always follow the civil date. |
| `lang` | `'auto'` | `'en'`, `'ar'`, `'both'`, or `'auto'` (taken from `<html lang>`). |
| `banner` | `'bottom'` | Where the greeting appears: `'bottom'`, `'top'`, or `false` for none. |
| `bannerOnce` | `true` | Shows the greeting once per occasion to each visitor, not on every page. |
| `bannerAutoHide` | `12` | Seconds before the greeting slides away. `0` keeps it until it is closed. |
| `pieces` | – | Forces a set of pieces for every occasion: `lanterns`, `moon`, `stars`, `garland`, `border`, `confetti`, `banner`. |
| `mode` | `'absolute'` | `'absolute'` sits at the top of the page and scrolls away. `'fixed'` stays on screen. |
| `top` | `0` | Offset in px, for example the height of a fixed header. |
| `zIndex` | `9990` | The z-index of the decorations. |
| `scale` | `1` | Size of the decorations. |
| `density` | `'normal'` | How many stars, lanterns and falling stars to draw: `'low'`, `'normal'` or `'high'`. |
| `animate` | `true` | `false` draws everything still. Motion is always off for visitors who prefer reduced motion. |
| `pauseAfter` | `0` | Freezes the animations after this many seconds. `0` never freezes them. |
| `colors` | – | Overrides palette variables, e.g. `{ metal: '#b8860b', c1: '#c0392b' }`. |
| `css` | `'auto'` | `'auto'` loads the CSS next to the script. Pass a URL, or `false` if you include the stylesheet yourself. |
| `preview` | `true` | Allows `?zeenah=<id>` and `?zeenah-date=YYYY-MM-DD` in the address, for testing. `?zeenah=off` hides everything. |
| `date` | – | Pretend today is this date (`'2027-03-09'`). |
| `force` | – | Always shows this occasion id. |
| `onShow` | – | `function (occasion) {}`, called when decorations appear. |
| `auto` | `true` | Set to `false` (or `data-auto="false"`) to start the script yourself with `Zeenah.init()`. |

### Custom occasions

```js
custom: [
  { id: 'anniversary', gregorian: { month: 11, from: 3, to: 5 }, theme: 'eid',
    greeting: { en: 'Our 10th birthday', ar: 'عيدنا العاشر' } },
  { id: 'mondays', weekday: [1, 4], theme: 'friday',
    greeting: { en: 'Fasting today?', ar: 'هل أنت صائم اليوم؟' } },
  { id: 'dhulQadah', hijri: { month: 11, from: 1, to: 30 }, theme: 'calm', priority: 15 }
]
```

A rule can use `hijri`, `gregorian` and `weekday` (0 = Sunday, 5 = Friday), alone or together. `hijri.month: 0` means every month. The available themes are `ramadan`, `nights`, `eid`, `hajj`, `newyear`, `calm`, `fullmoon` and `friday`. In a greeting, `{year}` becomes the Hijri year.

### Colours

Every colour is a CSS variable, so you can override them from your own stylesheet:

```css
.zh, .zh-fall, .zh-banner {
  --zh-metal: #b8860b;     /* lantern frames, strings, star details */
  --zh-c1: #c0392b;        /* c1–c4: lantern glass, flags, falling stars */
  --zh-banner-bg: #222;
  --zh-banner-ink: #fff;
}
.zh--eid { --zh-c2: #16a085; }   /* just one theme */
```

## API

```js
Zeenah.init(config)          // (re)start with a config; returns the occasion shown, or null
Zeenah.show('eidAdha')       // show an occasion now, whatever the date
Zeenah.hide()                // remove everything
Zeenah.active()              // the occasion on screen, or null
Zeenah.check('2027-02-10')   // which occasion falls on a date
Zeenah.upcoming(5)           // the next five occasions: [{ id, date, hijri, occasion }]
Zeenah.hijri(new Date())     // { year, month, day }
Zeenah.occasions             // the built-in definitions; edit them, then call Zeenah.init()
```

## Why it's light

- On an ordinary day the script works out the Hijri date, finds nothing, and stops. It adds no nodes and no styles, and it doesn't fetch the CSS. One timer wakes it at midnight in case a page stays open overnight.
- Every animation moves `transform` or `opacity`, which the browser runs on the compositor. There is no canvas and no `requestAnimationFrame` loop.
- Lanterns, stars and falling stars are `<use>` copies of one inline SVG sprite, about 30 small nodes in total. Phones get fewer of them.
- Eid's falling stars fall once and are then removed from the page.
- `prefers-reduced-motion` turns motion off, and `pauseAfter` can freeze it after a while.
- Nothing takes clicks (`pointer-events: none`) except the greeting's close button, and nothing prints.

## Files

| File | |
| --- | --- |
| `zeenah.js`, `zeenah.css` | Readable source |
| `zeenah.min.js`, `zeenah.min.css` | Minified, for production |
| `index.html`, `demo/` | The demo page |

To rebuild the minified files, run `npm run build`, which uses esbuild.

## Licence

MIT. Use it on any site, commercial or not.
