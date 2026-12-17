# Cooper's Golf

A 3D golf game that runs in the browser, built with [Three.js](https://threejs.org/). No build step, so it works straight from GitHub Pages. The page is `index.html`, the look is in `style.css`, and all the game code is in `game.js`.

## How to play

The game opens on a menu. Start a **new 9-hole round** (par 36), **continue** a round you left (it's saved in the browser), or **practice** any single hole. The ☰ button brings the menu back mid-round, and Resume picks up where you were.

The 📋 button slides out the **scorecard**. It fills itself in as you play: each hole's score (circles for birdies, squares for bogeys), your running total against par, and a list of every shot on the current hole with the club, distance and where it ended up. It also shows at the end of each hole. Your best full round is kept on the menu.

- **Club and shot pad:** each shot starts with a suggested club. Change it with the ◀ ▶ club buttons (or **Q / E**). On the shot pad, drag right to hit farther and up for a higher launch angle (or use **W / S** and **↑ ↓**). The red arc shows the shot's shape. The distance scale never changes for a club. The shaded corner is out of reach at that angle, so the dot slides along its edge. Your distance accounts for the ground: uphill shots get more power and downhill shots less.
- **Swing:** press **Swing** (or **Space**) and a marker moves up and down the power meter. The top is wide and green and the bottom is narrow and red. Stop it at the top to hit your full distance. The lower it stops, the shorter the shot. Then the club swings and hits the ball.
- **Spin:** tap the little ball. Left or right curves the shot. The top adds topspin, so the ball rolls more. The bottom adds backspin, so it climbs higher and stops quickly, and wedges can even spin back. Double-click to reset (keys **Z / X** and **R / F**).
- **Aim:** drag sideways on the course, or use the ◀ ▶ aim buttons or the **← →** keys.
- **Cameras:** the camera button switches between **Tee** (behind the ball, for lining up your shot), **Map** and **Free cam**. Once you hit, **Follow** chases the ball, and Tee stays put and watches it fly, like on TV. The ⚙ settings let you choose whether the game jumps to Follow after every shot, and turn the red shot trail on or off.
- **Free cam (first person):** it starts above and behind the ball, like a drone. With a mouse, click once and the mouse looks around like a first-person game. **W A S D** move, **Space** (or **E**) goes up and **Shift** (or **Q**) goes down. Click again to ping the spot under the crosshair, and press **Esc** to get the mouse back. On touch screens, drag to look and use the ⇧ ⇩ ▲ ▼ buttons to move. **Ball** jumps back to the ball.
- **Pings:** in Map or Free cam, tap the ground to drop a ping. It shows how far away the spot is, whether it's uphill or downhill, and how far it is from the hole. You still pick the club and aim yourself.
- **Replay:** after a shot, press **▶ Replay shot** to watch it again. The camera cuts from behind the hitter to the side, then to the landing spot, then follows the ball. **Skip** (or **Esc**) ends it. You can turn replays off in ⚙ settings.
- **Cancel a swing:** while the power meter is up, press **Cancel** (or **Esc**) to go back and change your shot. The camera always goes back to the Tee cam when the meter comes up.
- **Wind:** the arrow in the top corner shows which way it blows and how hard. The guide only shows the start of the flight and where a plain shot would land, with no wind or spin.

Shots fly like real ones: they rise on a low line, peak late and drop down steeply. A good drive carries about 270 m and rolls to about 300 m. The ball only drops in the hole if it rolls over it slowly enough. Fast or glancing putts can lip out. The course has hills. The ball bounces off slopes and rolls downhill, and putts break on the sloped greens (the white grid shows the slope). Rough and sand make shots go shorter. Water and out of bounds cost a stroke.

## Changing the holes

Each hole is one entry in the `HOLES` list near the top of `game.js`. It sets the tee, the cup, the green (size, height and slope), the fairway lines, bunkers, water, hills and how windy it can get. Copy one and change the numbers to make a new hole.
