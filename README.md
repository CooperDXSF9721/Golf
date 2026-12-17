# Cooper's Golf

A 3D golf game that runs in the browser, built with [Three.js](https://threejs.org/). No build step: `index.html` is the whole game, so it works straight from GitHub Pages.

## How to play

- **Drag down** on the course to choose power, **drag sideways** to aim, and **let go** to hit.
- Or use the keyboard: hold **Space** for power and let go to hit, **← →** to aim.
- **Club:** the game picks one for you each shot. Change it with the ◀ ▶ club buttons (or **Q / E**). Drivers go far and roll; wedges go high and stop fast; the putter rolls along the ground.
- **Curve:** ↶ ↷ (or **Z / X**) makes the ball bend left or right in the air.
- **Wind:** the arrow in the top corner shows which way it blows and how hard. The dotted line shows where the ball would go with no wind, so aim off to allow for it.
- **Map** shows the hole from above.

Rough and sand make shots go shorter. Water and out of bounds cost a stroke.

## Changing the holes

Each hole is one entry in the `HOLES` list near the top of the script in `index.html`: tee, cup, green, fairway points, bunkers, water and how windy it can get. Copy one and change the numbers to make a new hole.
