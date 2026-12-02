# QuixPOS 3D Scene — Iframe Broadcast Channel API (Developer Note)

This note is for developers of the web applications embedded as screens inside the QuixPOS 3D showroom (`/3d`):

| `tabletId` | Screen | URL | Initial Power | Role |
| --- | --- | --- | --- | --- |
| `dash-left` | Artikelverwaltung (Backoffice) | `https://dashdemo.quixpos.com` | **ON** | Control station (`canControlScreens: true`) |
| `pos-center` | POS (Main Register) | `https://posdemo.quixpos.com` | **OFF** | Controlled screen |
| `pos-vertical` | Kundendisplay (Customer Display) | `https://posdemo2.quixpos.com` | **OFF** | Controlled screen |
| `sumup-far-right` | SumUp Solo | Built-in SumUp Solo Emulator | **OFF** | Controlled screen / Payment terminal |

When `/3d` opens, **only the leftmost screen (`dash-left`) boots immediately**. The other 3 screens (`pos-center`, `pos-vertical`, `sumup-far-right`) start **switched OFF and disabled** (`poweredOn: false, enabled: false`). If a visitor clicks a physical 3D bezel power button on any of those 3 screens before `dash-left` enables or turns them on, the screen stays off and displays **`<- Login first`** (and emits `'screen:powerBlocked'`).

---

## Overview & Why `postMessage`

Because the 3D host (`quixpos.com`) and the embedded apps (`dashdemo.quixpos.com`, `posdemo.quixpos.com`, `posdemo2.quixpos.com`, etc.) run on **different origins**, the browser's native `BroadcastChannel` API cannot bridge them due to origin partitioning.

Instead, the 3D scene exposes a **cross-origin Broadcast Message Channel** over `window.postMessage`. Every message on the channel consists of:

1. **`name`** (`string`) — the message/event name (e.g. `'screen:on'`, `'printer:escpos'`, `'drawer:open'`)
2. **`data`** (`object`) — a plain JSON-serializable payload object (e.g. `{ tabletId: 'pos-center' }`)

Any message sent by a powered-on iframe is:
- **Delivered to the 3D host** (to trigger 3D hardware actions or host callbacks), and
- **Broadcast to all other powered-on iframes** in the 3D scene (so `dashdemo.quixpos.com`, `posdemo.quixpos.com`, and `posdemo2.quixpos.com` can also communicate directly with each other on the same channel).

---

## Wire Format

All messages posted via `postMessage` share a single envelope:

```ts
{
  channel: 'quixpos-scene3d',
  name: string,                  // message name
  data: Record<string, unknown>, // payload object (defaults to {})
  sender?: string,               // set by the host on delivery: 'host' or peer tabletId
}
```

---

## 1. Detecting 3D Scene Presence

You have **two ways** to detect that your page is running inside the 3D scene:

### A. Instant / Synchronous Check (on initial render)
Before loading your URL, the 3D scene sets the `<iframe>` window name to `quixpos-scene3d:<tabletId>`. You can check this synchronously on startup with zero latency:

```ts
const isIn3DScene =
  window.parent !== window &&
  window.name.startsWith('quixpos-scene3d:')

// 'dash-left' | 'pos-center' | 'pos-vertical' | 'sumup-far-right'
const tabletId = isIn3DScene
  ? window.name.slice('quixpos-scene3d:'.length)
  : null
```

### B. Live Handshake (`scene:ping` -> `scene:presence`)
- When your iframe finishes loading, the 3D host automatically sends `'scene:presence'` to your window.
- You can also send `'scene:ping'` at any time (for example when your SPA mounts after `load`) and the host will immediately reply with `'scene:presence'`:

```json
{
  "channel": "quixpos-scene3d",
  "name": "scene:presence",
  "sender": "host",
  "data": {
    "version": 1,
    "tabletId": "dash-left",
    "title": "Artikelverwaltung",
    "canControlScreens": true,
    "printers": ["zebra", "epson"],
    "activeView": "total",
    "drawerOpen": false,
    "pointerLocked": false,
    "screens": {
      "pos-center": {
        "id": "pos-center",
        "title": "POS",
        "subtitle": "posdemo.quixpos.com",
        "poweredOn": false,
        "enabled": false
      },
      "pos-vertical": {
        "id": "pos-vertical",
        "title": "Kundendisplay",
        "subtitle": "posdemo2.quixpos.com",
        "poweredOn": false,
        "enabled": false
      },
      "sumup-far-right": {
        "id": "sumup-far-right",
        "title": "SumUp Solo",
        "subtitle": "SumUp Solo Emulator",
        "poweredOn": false,
        "enabled": false
      }
    },
    "solo": {
      "available": true,
      "tabletId": "sumup-far-right",
      "poweredOn": false,
      "enabled": false,
      "status": "idle",
      "activePayment": null
    },
    "peers": ["dash-left", "pos-center", "pos-vertical", "sumup-far-right"]
  }
}
```

---

## 2. Leftmost Screen (`dash-left`) — Controlling the Other 3 Screens

Only the leftmost screen (`dash-left`, `dashdemo.quixpos.com`) is authorized to switch the other 3 screens (`'pos-center'`, `'pos-vertical'`, `'sumup-far-right'`) **ON** or **OFF**. Power commands sent from any other iframe are ignored by the host.

| Message `name` | `data` object | Description |
| --- | --- | --- |
| `'screen:on'` | `{ tabletId: 'pos-center' }` or `{ tabletIds: string[] }` or `{ all: true }` | Enable and switch one, several, or all 3 controllable screens **ON**. |
| `'screen:off'` | `{ tabletId: 'pos-center', keepEnabled?: boolean }` or `{ tabletIds: string[] }` or `{ all: true }` | Switch screen(s) **OFF** (also resets `enabled: false` unless `keepEnabled: true`, so bezel buttons show `<- Login first` again after logout). |
| `'screen:enable'` | `{ tabletId?: string, tabletIds?: string[], all?: boolean, powerOn?: boolean }` | Unlock the 3D bezel power button(s) after login (optionally booting immediately if `powerOn: true`). |
| `'screen:disable'` | `{ tabletId?: string, tabletIds?: string[], all?: boolean }` | Switch screen(s) **OFF** and lock their 3D bezel power buttons back to `<- Login first`. |
| `'screen:power'` | `{ tabletId: 'pos-center', poweredOn: boolean, enabled?: boolean }` (also supports `tabletIds` or `all: true`) | Explicitly set power state (`true` = ON, `false` = OFF). |
| `'screen:toggle'` | `{ tabletId: 'pos-center' }` (or `{ tabletIds: string[] }` / `{ all: true }`) | Toggle screen(s) between ON and OFF. |
| `'screens:get'` | `{}` | Replies directly to the caller with `'screens:state'` `{ screens }`. |

---

## 3. Terminal Pairing PIN Delivery (`pos:pairing`)

When `dash-left` provisions unpaired showroom terminals (`pos` -> `pos-center`, `customer` -> `pos-vertical`), it sends `'pos:pairing'` upstream. Because `pos-center` and `pos-vertical` boot asynchronously after `'screen:on'`, the 3D host **stores** the latest pairing PIN per `tabletId` and replays it automatically:

- Immediately to any already-loaded peer iframe when `'pos:pairing'` arrives
- Automatically when a peer iframe finishes `load` or sends `'scene:ping'`
- Immediately in response to `'pos:pairing:get'`

Stored PINs are cleared when a peer acknowledges binding (`'pos:pairing:consumed'`), when `dash-left` sends `'pos:pairing:clear'` or reloads, or when a screen is disabled/turned off on logout.

### Wire Messages

| Message `name` | Direction | `data` object | Description |
| --- | --- | --- | --- |
| `'pos:pairing'` | `dash-left` -> Host -> Peers | `{ host, origin, terminals, byTabletId }` | Stores pending PIN(s) on the 3D host and delivers them to peer iframes. |
| `'pos:pairing:get'` | Peer -> Host | `{}` | Pulls any waiting `'pos:pairing'` payload for the calling iframe's `tabletId`. |
| `'pos:pairing:consumed'` | Peer -> Host | `{ pin?: string, id?: number \| string }` | Clears the calling iframe's waiting PIN on the host after binding succeeds. |
| `'pos:pairing:clear'` | `dash-left` -> Host | `{ tabletId?: string }` | Clears waiting PIN for one tablet (or all tablets if `tabletId` omitted). |

### Client Helper Usage (`iframeClient.ts`)

```ts
import { createSceneChannelClient } from './iframeClient'

const scene = createSceneChannelClient()

// Fires immediately if a PIN is already waiting (locally or cached on the 3D host),
// and whenever a new PIN arrives later. Automatically scoped to this iframe's tabletId.
const unsub = scene.onPairingPin(async (pairing) => {
  await bindTerminalWithPin(pairing.host, pairing.pin)
  scene.ackPairingPin(pairing.pin) // clear waiting PIN on host
})

// Or await once during boot:
// const pairing = await scene.waitForPairingPin(5000)
```

---

## 4. Printing on the Two 3D Printers (ZPL & ESC/POS)

The 3D desk includes two physical printers that any powered-on iframe can print to:

1. **Zebra ZD420 Label Printer (`'printer:zpl'`)** — between `dash-left` and `pos-center`, emulating **ZPL II** (203 dpi thermal shipping & product barcode labels).
2. **Epson TM-m30III Receipt Printer (`'printer:escpos'`)** — to the right of the customer/SumUp displays, emulating **ESC/POS** (80mm / 576-dot thermal receipts).

### How 3D Print & Floor-Drop Animation Works
- **Print #1**: Emulates the ZPL or ESC/POS commands onto a thermal label/receipt texture and smoothly **feeds the printed sheet out of the printer's front slot**.
- **Next Print**: Detaches the **previous** label/receipt from the printer slot so it **slides off the front of the desk and flutters face-up onto the floor**, while the newly printed sheet feeds out of the slot.

---

### A. Printing a ZPL Label on Zebra ZD420 (`'printer:zpl'`)

Send message name `'printer:zpl'` (alias `'print:zpl'`) with `{ zpl: string, jobId?: string }`:

```ts
window.parent.postMessage(
  {
    channel: 'quixpos-scene3d',
    name: 'printer:zpl',
    data: {
      jobId: 'label-101',
      zpl: [
        '^XA',
        '^PW812^LL600',
        '^FO30,30^GB752,84,84^FS',
        '^FO50,48^FR^A0N,48,48^FDPAKETVERSAND - DHL^FS',
        '^FO40,145^A0N,34,34^FDAn: Max Mustermann^FS',
        '^FO40,190^A0N,30,30^FDMusterstrasse 12, 10115 Berlin^FS',
        '^FO40,250^GB732,3,3^FS',
        '^BY3,3,110^FO60,285^BCN,110,Y,N^FD003404341610928142^FS',
        '^FO580,270^BQN,2,6^FDQA,https://quixpos.com^FS',
        '^XZ',
      ].join('\n'),
    },
  },
  '*',
)
```

**Zebra ZD420 Reel Sizes & Media Reporting (203 DPI):**

Pressing either orange clamshell latch on the sides of the 3D Zebra ZD420 opens the reel switcher with 4 presets:

| Reel `id` | Physical Size | `widthPx` × `heightPx` | `dpi` |
| --- | --- | --- | --- |
| `'25x13'` | 25 × 13 mm | `200 × 104` | `203` |
| `'57x32'` | 57 × 32 mm | `456 × 256` | `203` |
| `'101x51'` *(default)* | 101 × 51 mm | `807 × 408` | `203` |
| `'101x152'` | 101 × 152 mm | `807 × 1215` | `203` |

The loaded reel's `dpi`, `heightPx`, `widthPx`, `widthMm`, and `heightMm` are reported via:
- `scene:presence` (`data.zebraMedia`)
- `'printer:mediaChanged'` broadcast whenever the reel is swapped
- `'printer:media:get'` (or `'printer:info'`) → direct reply `'printer:media'`
- `'printer:printed'` (`dpi`, `widthPx`, `heightPx`)

**Supported ZPL II commands:**
- Label setup: `^XA` ... `^XZ`, `^PW<width>`, `^LL<length>`, `^LH<x>,<y>`, `^CF<font>,<h>,<w>`, `^CI`
- Positioning & text: `^FO<x>,<y>`, `^FT<x>,<y>`, `^A0N,<h>,<w>` (orientations `N`, `R`, `I`, `B`), `^FB<width>,<maxLines>,<lineSpacing>,<align>` (including `\&` line breaks), `^FD...^FS`, `^FH` hex escapes (`_C3_A4` UTF-8 / Latin-1), `^FR` white-on-black reverse print
- Graphics: `^GB<w>,<h>,<t>,<color>,<rounding>` (boxes, rules, filled bars, rounded rects), `^GC` circles, `^GD` diagonals, `^GFA` ASCII hex bitmaps
- Barcodes & QR: `^BY<mw>,<ratio>,<h>`, `^BC` (Code 128), `^B3` (Code 39), `^BE`/`^BU` (EAN/UPC), `^BQ` (QR Code)

---

### B. Printing an ESC/POS Receipt on Epson TM-m30III (`'printer:escpos'`)

Send message name `'printer:escpos'` (alias `'print:escpos'`). You can pass the ESC/POS stream in whichever format your app produces:
- `{ escpos: string, encoding?: 'utf8' | 'base64' | 'latin1', jobId?: string }`
- `{ base64: string, jobId?: string }` *(recommended for binary buffers)*
- `{ bytes: number[], jobId?: string }`

```ts
const escposReceipt =
  '\x1b@' +                         // Initialize
  '\x1ba\x01' +                     // Center align
  '\x1d!\x11\x1bE\x01QuixPOS Café\x1bE\x00\x1d!\x00\n' +
  'Musterstr. 12 · 10115 Berlin\n\n' +
  '\x1ba\x00' +                     // Left align
  '1x Espresso             2,80 EUR\n' +
  '2x Croissant            6,40 EUR\n' +
  '--------------------------------\n' +
  '\x1bE\x01SUMME                   9,20 EUR\x1bE\x00\n' +
  'inkl. 19% MwSt.         1,47 EUR\n\n' +
  '\x1ba\x01' +                     // Center QR + barcode
  '\x1d(k\x03\x001C\x06' +          // QR module size 6
  '\x1d(k\x1c\x001P0TSE-SIG-OK-2026-QUIXPOS-001' +
  '\x1d(k\x03\x001Q0\n' +           // Print QR
  'Vielen Dank!\n' +
  '\x1dV\x42\x00'                   // Partial cut

window.parent.postMessage(
  {
    channel: 'quixpos-scene3d',
    name: 'printer:escpos',
    data: { escpos: escposReceipt, jobId: 'bon-42' },
  },
  '*',
)
```

**Supported ESC/POS commands:**
- Control & feed: `ESC @` (init), `LF`, `CR`, `HT`, `ESC D` (tab stops), `ESC d n` (feed lines), `ESC J n` (feed dots), `ESC 2` / `ESC 3 n` (line spacing)
- Styling & layout: `ESC a n` (left/center/right), `ESC ! n` (master mode), `ESC E n` (bold), `ESC - n` (underline), `ESC M n` (Font A 48-col / Font B 64-col), `GS ! n` (1x–6x width/height magnification), `GS B n` (white-on-black reverse print), UTF-8 + CP858 (`äöüß€`)
- Barcodes, QR & Graphics: `GS h`, `GS w`, `GS H`, `GS k` (1D barcodes incl. Code 128 / EAN / Code 39), `GS ( k` (QR code size/store/print — e.g. German TSE KassenSichV QR codes), `GS v 0` (raster bit images / logos)
- Hardware actions: `GS V` (paper cut) and **`ESC p` (`\x1b\x70...`)** — automatically kicks open the 3D cash drawer!

---

## 5. Handheld 3D Barcode / QR Scanner (`'scanner:scan'` -> `'pos-center'` | `'dash-left'`)

Visitors in `/3d` can click printed Zebra labels to peel & stick them onto the desk or other items, then click the **Inateck BCST-70 3D barcode scanner** on the right side of the desk to pick it up into their hand.

While held in hand, the 3D scene takes live optical screenshots of the small spot around the scanner's laser crosshair and decodes 1D barcodes (`Code128`, `EAN13`, `EAN8`, `UPCA`, `Code39`, `ITF`, etc.) and 2D codes (`QRCode`, `DataMatrix`, `PDF417`, `Aztec`) via WebAssembly (`zxing-wasm`).

A HUD toggle lets the visitor connect the barcode scanner to either **Kasse** (`'pos-center'`, `posdemo.quixpos.com`, default) or **Büro-PC** (`'dash-left'`, `dashdemo.quixpos.com`). Whenever a barcode or QR code is scanned, the 3D host sends **`'scanner:scan'`** directly to the connected screen:

### Wire Message (`postMessage` to connected screen)

```json
{
  "channel": "quixpos-scene3d",
  "name": "scanner:scan",
  "sender": "host",
  "data": {
    "code": "4012345678901",
    "text": "4012345678901",
    "format": "Code128",
    "tabletId": "pos-center",
    "timestamp": 1764012345678
  }
}
```

### Option A — Using `iframeClient.ts` (`onBarcodeScan`)

```ts
import { createSceneChannelClient } from './iframeClient'

const scene = createSceneChannelClient()

// `code` is the scanned barcode / QR string
const unsub = scene.onBarcodeScan((code, payload) => {
  console.log('Scanned:', code, payload.format)
  handleScannedBarcodeInPos(code)
})
```

### Option B — Zero-Dependency `window.addEventListener('message', ...)`

```ts
window.addEventListener('message', (event) => {
  if (event.source !== window.parent) return
  const msg = event.data
  if (
    msg &&
    msg.channel === 'quixpos-scene3d' &&
    msg.name === 'scanner:scan' &&
    typeof msg.data?.code === 'string' &&
    msg.data.code.length > 0
  ) {
    handleScannedBarcodeInPos(msg.data.code)
  }
})
```

---

## 6. SumUp Solo Payment Terminal Emulator (`'solo:*'`)

The far-right 3D screen (`sumup-far-right`) runs a built-in **SumUp Solo Emulator** that the cash register iframe (`pos-center`) or any powered-on iframe can call directly over the channel:

- **Idle screen**: displays the SumUp Solo idle logo (`solologo.png`).
- **Active payment screen**: displays the contactless tap screen (`solo.png`) with the formatted payment amount overlaid. Visitors can click the **contactless tap icon** to simulate tapping a card (progress dots animate 1 → 4 → green checkmark) or click the **trash-can icon** in the top-right to cancel.
- If the Solo screen is currently OFF when a payment is issued, the host automatically powers it ON (unless `autoPowerOn: false`).

### Wire Commands (Iframe -> 3D Scene)

| Message `name` | `data` object | Description |
| --- | --- | --- |
| `'solo:ping'` *(alias `'solo:status:get'`)* | `{ requestId?: string }` | Tests whether the SumUp Solo emulator exists; replies directly with `'solo:status'`. |
| `'solo:pay'` *(alias `'solo:payment:start'`)* | `{ amount?: number \| string, cents?: number, currency?: string, paymentId?: string, reference?: string, description?: string, autoPowerOn?: boolean, force?: boolean }` | Issues a payment on the Solo emulator and shows the amount & contactless prompt. |
| `'solo:cancel'` *(alias `'solo:payment:cancel'`)* | `{ paymentId?: string, reason?: string }` | Cancels the active payment (or only if it matches `paymentId`). |

### Wire Events (3D Scene -> Powered-On Iframes)

| Message `name` | `data` object | When it fires |
| --- | --- | --- |
| `'solo:status'` | `{ available: true, tabletId: 'sumup-far-right', poweredOn, enabled, status, activePayment, requestId? }` | Direct reply to `'solo:ping'` / `'solo:status:get'`, and broadcast on status changes. |
| `'solo:payment:started'` | `{ paymentId, amount, cents, currency, reference?, description?, status: 'pending', requestedBy, startedAt }` | When a payment starts and appears on the Solo screen. |
| `'solo:payment:processing'` | `{ paymentId, ..., status: 'processing' }` | When the visitor taps the contactless area on the Solo screen. |
| `'solo:payment:completed'` | `{ paymentId, ..., status: 'completed', completedAt, transactionCode }` | When contactless authorization succeeds. |
| `'solo:payment:cancelled'` | `{ paymentId, ..., status: 'cancelled', completedAt, reason }` | When cancelled at the Solo trash button (`'user_cancelled'`), from the POS (`'remote_cancelled'`), or on power-off (`'powered_off'`). |
| `'solo:payment:failed'` | `{ paymentId?, status: 'failed', reason: 'invalid_amount' \| 'busy', activePayment? }` | Direct reply if a payment request could not be started. |
| `'solo:payment:result'` | Terminal `SoloPaymentPayload` (`status: 'completed' \| 'cancelled' \| 'failed'`) | Always emitted on any terminal payment outcome (simplest event to await). |

### Client Helper Usage (`iframeClient.ts`)

```ts
import { createSceneChannelClient } from './iframeClient'

const scene = createSceneChannelClient()

// 1. Test for existence
if (await scene.hasSoloEmulator()) {
  // 2. Issue a payment & wait for completion or cancellation
  const { paymentId, promise, cancel } = scene.payWithSolo({
    amount: 11.5,
    currency: 'EUR',
    reference: 'BON-1042',
  })

  // Optional: cancel from a POS "Abbrechen" button
  // cancel()  // or scene.cancelSoloPayment(paymentId)

  // 3. Await cancel or completion
  const result = await promise
  if (result.status === 'completed') {
    console.log('Paid!', result.transactionCode)
  } else {
    console.log('Not paid:', result.status, result.reason)
  }
}
```

---

## 7. All Built-in Host Commands & Events

### Built-in Host Commands (Iframe -> 3D Scene)

| Message `name` | `data` object | Description |
| --- | --- | --- |
| `'scene:ping'` | `{}` | Requests an immediate `'scene:presence'` snapshot back to the caller (and replays any waiting `'pos:pairing'` PIN). |
| `'pos:pairing'` | `{ host, origin, terminals, byTabletId }` | *(Authorized for `dash-left`)* Caches pending terminal pairing PINs on the host and relays them to peer iframes. |
| `'pos:pairing:get'` | `{}` | Replies directly to the caller with `'pos:pairing'` if a waiting PIN exists for its `tabletId`. |
| `'pos:pairing:consumed'` | `{ pin?, id? }` | Clears the caller's waiting pairing PIN on the 3D host once paired. |
| `'pos:pairing:clear'` | `{ tabletId? }` | *(Authorized for `dash-left`)* Clears waiting pairing PIN(s) on the 3D host. |
| `'printer:zpl'` | `{ zpl: string, jobId?: string }` | Renders ZPL II onto Zebra ZD420; drops previous Zebra label to the floor. |
| `'printer:escpos'` | `{ escpos?: string, base64?: string, bytes?: number[], encoding?: string, jobId?: string }` | Renders ESC/POS onto Epson TM-m30III; drops previous receipt to the floor (and opens drawer on `ESC p`). |
| `'drawer:open'` | `{}` | Slides the 3D cash drawer open. |
| `'drawer:close'` | `{}` | Slides the 3D cash drawer closed. |
| `'drawer:toggle'` | `{}` | Toggles the 3D cash drawer open/closed. |
| `'drawer:setCash'` | `{ amount: number }` *(EUR)* or `{ cents: number }` *(integer cents)* | Sets the total cash amount in the 3D cash drawer and updates its 5 Euro note compartments (`€5–€100`) and 8 Euro coin cups (`1c–€2`) to match. |
| `'camera:focus'` | `{ view: 'total' \| 'left' \| 'center' \| 'right' \| 'drawer' }` | Smoothly flies the 3D camera to the specified station preset. |
| `'camera:return'` | `{}` | Returns the 3D camera to its previous pose. |
| `'shelves:setProducts'` | `{ products: ShelfProductInput[] }` | *(Alias `'inventory:setProducts'`)* Populates the 3D shop shelves with inventory boxes. Each box's front aspect ratio automatically adapts to its `image`, and the number of boxes reflects `stock`. |
| `'shelves:upsertProduct'` | `{ product: Partial<ShelfProductInput> & { id } }` | *(Alias `'shelves:updateStock'`)* Updates one product's stock/image on the shelves in place. |
| `'shelves:clear'` | `{}` | Removes all product boxes from the shelves. |
| `'shelves:getSlots'` | `{}` | Replies directly to the caller with `'shelves:slots'` `{ slots, products }`. |
| `'tablet:reload'` | `{ tabletId?: string }` | Reloads a powered-on tablet screen (defaults to caller's own `tabletId`). |
| `'auth:waitingForGoogleLogin'` | `{ waiting: boolean, tabletId?: string, googleClientId?: string, origin?: string }` | *(Authorized for `dash-left`)* Shows or hides the host Google login overlay anchored to the office screen. |
| `'input:middleClick'` | `{}` | *(Host-only, auto-sent by `iframeClient.ts`)* Toggles the 3D barcode scanner on middle-click over an iframe. |
| `'input:lookStart'` / `'input:lookMove'` / `'input:lookEnd'` | `{}` / `{ dx: number, dy: number }` / `{}` | *(Host-only, auto-sent by `iframeClient.ts`)* Forwards right-click drag look-around (*Umsehen*) while keeping left-click and scroll wheel native to the iframe. |

### Built-in Host Events (3D Scene -> Powered-On Iframes)

| Message `name` | `data` object | When it fires |
| --- | --- | --- |
| `'scene:presence'` | `{ version, tabletId, title, canControlScreens, printers, activeView, drawerOpen, pointerLocked, screens, peers }` | On iframe `load` and in response to `'scene:ping'`. |
| `'scanner:scan'` | `{ code: string, text: string, format: string, tabletId: 'pos-center' \| 'dash-left', timestamp: number }` | *(Sent to connected screen: `'pos-center'` or `'dash-left'`)* Whenever the 3D handheld barcode scanner decodes a 1D barcode or 2D QR code under the laser crosshair. |
| `'scanner:targetChanged'` | `{ tabletId: 'pos-center' \| 'dash-left' }` | Whenever the visitor switches the barcode scanner connection between Kasse (`'pos-center'`) and Büro-PC (`'dash-left'`). |
| `'printer:printed'` | `{ printer: 'zebra' \| 'epson', protocol: 'zpl' \| 'escpos', jobId?, droppedPrevious, requestedBy }` | Whenever a ZPL or ESC/POS print job begins feeding out of a printer. |
| `'screens:changed'` | `{ tabletId?, poweredOn?, enabled?, screens }` | Whenever any of the 3 controllable screens changes power or enabled state. |
| `'screen:powerBlocked'` | `{ tabletId, reason: 'login_required' }` | When a visitor clicks the 3D power button on an off screen not yet enabled by `dash-left` (`<- Login first` shown). |
| `'screens:state'` | `{ screens }` | Direct reply to `'screens:get'`. |
| `'drawer:changed'` | `{ open: boolean }` | Whenever the 3D cash drawer opens or closes. |
| `'drawer:cashChanged'` | `{ currency: 'EUR', amount: number, cents: number, notes, coins }` | Whenever the 3D cash drawer's Euro cash amount is updated via `'drawer:setCash'`. |
| `'shelves:updated'` | `{ totalProducts, totalStock, renderedBoxes, slotsUsed, products }` | Whenever shelf inventory boxes are populated, updated, or cleared. |
| `'shelves:slots'` | `{ slots, products }` | Direct reply to `'shelves:getSlots'`. |
| `'camera:viewChanged'` | `{ view: 'total' \| 'left' \| 'center' \| 'right' \| 'drawer' \| null }` | Whenever the active camera preset changes (or `null` during free walk/look). |
| `'scene:lockChanged'` | `{ locked: boolean }` | Whenever first-person pointer-lock crosshair mode toggles. |
| `'auth:startGoogleLogin'` | `{ tabletId: 'dash-left', credential?: string, idToken?: string }` | *(Sent to `'dash-left'`)* Triggered when the visitor signs in or initiates Google login from the host office-screen overlay. |
| *Custom names* | `{ ... }` | Any custom `(name, data)` broadcast by another iframe (`sender` = peer `tabletId`) or the host (`sender` = `'host'`). |

---

## Ready-to-Use TypeScript Client Helper

You can copy [`src/scene3d/iframeClient.ts`](./iframeClient.ts) directly into your project (zero dependencies):

```ts
import { createSceneChannelClient } from './iframeClient'

const scene = createSceneChannelClient()

// Print a ZPL shipping/article label on Zebra ZD420
scene.printZpl('^XA^FO40,40^A0N,44,44^FDArtikel #10042^FS^BY3^FO40,110^BCN,90,Y,N^FD4012345678901^FS^XZ')

// Print an ESC/POS receipt (accepts string, Uint8Array, or number[]) on Epson TM-m30III
scene.printEscPos('\x1b@\x1ba\x01QuixPOS Beleg\n\x1ba\x00Espresso   2,80 EUR\n\x1dV\x42\x00')

// Optional callback when print jobs feed
scene.onPrinted((job) => {
  console.log('Printed on', job.printer, 'droppedPrevious=', job.droppedPrevious)
})

// Populate the 3D shelves from inventory (box aspect ratio follows image, count follows stock)
scene.setShelfProducts([
  {
    id: 101,
    sku: 'KAFFEE-250',
    name: 'Espresso Bohne',
    image: 'https://cdn.example.com/products/espresso.jpg',
    stock: 6,
  },
  {
    id: 102,
    sku: 'TEETASSE',
    name: 'Keramik Tasse',
    image: 'https://cdn.example.com/products/mug.png',
    stock: 3,
  },
])

// Decrement stock of a single product after a sale
scene.updateShelfProduct({ id: 101, stock: 5 })
```
