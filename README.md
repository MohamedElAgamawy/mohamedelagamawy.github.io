# Portfolio

My portfolio site, with projects you can try in your browser: https://mohamedelagamawy.github.io

| Project | What it does | Code |
| --- | --- | --- |
| Cairo Metro route finder | Finds which lines to take and where to change | `demos/metro` |
| Logic lab | Builds circuits from logic gates and shows the truth table | `demos/logic-lab` |
| Order data cleanup | Turns 315 messy orders into an Excel report, with Python | `demos/order-cleanup` |
| Inquiry sorter | Sorts customer messages and drafts replies, with Python | `demos/inquiry-sorter` |
| Catering order | Works out the bill for guests and members | `demos/food-order` |
| Bike repair booking | A booking page and its bug report | `demos/bike-repair` |
| Test report | The latest result of [the Java test suite](https://github.com/MohamedElAgamawy/selenium-cucumber-tests) | `demos/test-report` |

The site is plain HTML, CSS and JavaScript with no build step. The Python projects run in the browser with Pyodide.

## Run it on your computer

```
python -m http.server 8000
```

Then open http://localhost:8000.

These are demo projects made with AI assistance and sample data. They aren't client work. Metro station order comes from Wikipedia and map positions from Wikidata. Files from other projects are listed in `lib/README.md`.
