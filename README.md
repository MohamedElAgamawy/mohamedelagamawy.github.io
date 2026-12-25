# Portfolio

My projects, all running in your browser: **https://mohamedelagamawy.github.io** (also in Arabic)

[![Cairo transport guide](https://mohamedelagamawy.github.io/img/transport.webp)](https://mohamedelagamawy.github.io/demos/transport/)

## Projects

| Project | What you can do | Code |
| --- | --- | --- |
| [Cairo transport guide](https://mohamedelagamawy.github.io/demos/transport/) | Graduation project: plan a trip and ride along on a 3D map | [cairo-transport-guide](https://github.com/MohamedElAgamawy/cairo-transport-guide) |
| [Online shop](https://mohamedelagamawy.github.io/demos/shop/) | Search by voice, scan QR codes, choose a delivery place | [online-shop](https://github.com/MohamedElAgamawy/online-shop) |
| [Museum desk](https://mohamedelagamawy.github.io/demos/museum/) | Sell tickets and check them at the door | [museum-desk](https://github.com/MohamedElAgamawy/museum-desk) |
| [Logic lab](https://mohamedelagamawy.github.io/demos/logic-lab/) | Build circuits and watch the signals | [logic-lab](https://github.com/MohamedElAgamawy/logic-lab) |
| [FCIS Gym](https://mohamedelagamawy.github.io/demos/gym/) | Load a 3D barbell, book classes | [fcis-gym](https://github.com/MohamedElAgamawy/fcis-gym) |
| [Fable search](https://mohamedelagamawy.github.io/demos/search/) | Search | [fable-search](https://github.com/MohamedElAgamawy/fable-search) |
| [Frogger 3D](https://mohamedelagamawy.github.io/demos/games/) | Play | [frogger-3d](https://github.com/MohamedElAgamawy/frogger-3d) |
| [Image resizer](https://mohamedelagamawy.github.io/demos/resize/) | Resize | [image-resizer](https://github.com/MohamedElAgamawy/image-resizer) |
| [Cipher lab](https://mohamedelagamawy.github.io/demos/ciphers/) | Encode | [cipher-lab](https://github.com/MohamedElAgamawy/cipher-lab) |
| [Catering order](https://mohamedelagamawy.github.io/demos/food-order/) | Order a meal and see the receipt | [food-catering-java](https://github.com/MohamedElAgamawy/food-catering-java) |

## Testing and Python

| Project | What it does | Code |
| --- | --- | --- |
| [Test report](https://mohamedelagamawy.github.io/demos/test-report/) | The latest result of the Java browser tests | [selenium-cucumber-tests](https://github.com/MohamedElAgamawy/selenium-cucumber-tests) |
| [Order data cleanup](https://mohamedelagamawy.github.io/demos/order-cleanup/) | Turns 315 messy orders into an Excel report | [`demos/order-cleanup`](demos/order-cleanup) |
| [Inquiry sorter](https://mohamedelagamawy.github.io/demos/inquiry-sorter/) | Sorts customer messages and drafts replies | [`demos/inquiry-sorter`](demos/inquiry-sorter) |
| [Bike repair booking](https://mohamedelagamawy.github.io/demos/bike-repair/) | A booking page and its bug report | [`demos/bike-repair`](demos/bike-repair) |
| [Metro route finder](https://mohamedelagamawy.github.io/demos/metro/) | Which line to take and where to change | [`demos/metro`](demos/metro) |

## How it's put together

`source/` holds the home page and the apps, in React and TypeScript, built with Vite. Everything outside it is what GitHub Pages serves. The Python projects run in the browser with Pyodide.

To run the site as it is:

```
python -m http.server 8000
```

To change the home page or an app, use Node.js 24 or newer:

```
cd source
npm install
npm run dev
```

`npm run dev` starts the shop. Set the `APP` variable to `home`, `transport` or another folder name to start that one.

These are demo projects made with AI assistance and sample data, not client work. Metro stations come from Wikipedia and Wikidata, and maps from OpenStreetMap, OpenMapTiles and OpenFreeMap. Files from other projects are listed in `lib/README.md`.
