# The Good, the Bad & the Fluffy
One cowboy. One dog. Absolutely no sense of direction.

Guide Cowboy Haim through a randomly generated Western maze to find Brucie.
Play with arrows, WASD, touchscreen swipes, or the direction pad (hold to repeat).
There’s one hard 51×51 challenge. You have 90 seconds from your first successful move. Restart retries the same board;
New maze creates a different board. On phones, the camera starts close to Cowboy Haim. Tap Full map to see the entire maze: the cowboy hat marks Haim, and the fluffy face marks Brucie.
Your fastest successful run and sound preference are stored on your device.

## Run locally
Open `index.html`, or run `python3 -m http.server 8000`.
No dependencies, accounts, or network services are required to play.

`maze.js` contains the depth-first maze generator and goal selection.
`game.js` handles movement, Canvas rendering, controls, and synthesized sound.
`sprites.js` draws original pixel-art sprites from visual references.

Unofficial fan game. Not affiliated with Hamish Linklater.
