# Cooper's Golf

A 3D golf game that runs in the browser, built with [Three.js](https://threejs.org/). No build step: `index.html` is the whole game, so it works straight from GitHub Pages.

## How to play

- **Distance:** the slider sets how far to hit, up to the club's max range. The game picks a club and the distance to the hole for you.
- **Swing:** press **Swing** (or **Space**) and a marker slides along the red-to-green bar. Click, tap or press Space again to stop it. Green hits your distance exactly; yellow and red go short or long. Then the club swings and hits the ball.
- **Aim:** drag sideways on the course, or use the ◀ ▶ aim buttons or the **← →** keys.
- **Ping:** press **Map**, then tap anywhere to drop a ping. The game aims at it, picks the right club and sets the distance.
- **Club:** change it with the ◀ ▶ club buttons (or **Q / E**). **W / S** nudge the distance.
- **Curve:** ↶ ↷ (or **Z / X**) bends the ball left or right in the air.
- **Wind:** the arrow in the top corner shows which way it blows and how hard. The dotted line shows where the ball would go with no wind, so aim off to allow for it.

The big number at the top is how many meters are left to the hole. Trees that block your view turn see-through. Rough and sand make shots go shorter. Water and out of bounds cost a stroke.

## Changing the holes

Each hole is one entry in the `HOLES` list near the top of the script in `index.html`: tee, cup, green, fairway points, bunkers, water and how windy it can get. Copy one and change the numbers to make a new hole.
