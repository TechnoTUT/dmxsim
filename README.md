# dmxsim

A 3D lighting simulator for DJ events. dmxsim receives **Art-Net** from your lighting software and lights up the fixtures in a 3D model of the venue, so you can check cues and presets before the event without the real rig.

```
lighting software ──Art-Net (UDP 6454)──▶ server.mjs ──SSE──▶ browser (3D view, three.js)
```

- Receives Art-Net (ArtDmx) on any universe and answers ArtPoll, so consoles can discover it
- Builds the venue (walls, pillars, glass doors) from the floor plan `commons.svg`
- Simulates moving heads, pars, lasers and an LED effect ball from their DMX charts
- Volumetric beams in haze, gobo projection, laser scanning, floor/wall spots
- Live per-fixture channel view and a 512-channel DMX monitor

## Requirements

- Node.js (tested with 22)
- A browser with WebGL 2 (recent Chrome, Edge, Firefox or Safari)

## Quick start

```bash
npm install       # first time only (fetches three.js)
npm run serve     # or: npm start
```

Open <http://localhost:8080/>.

Then point your lighting software at the simulator:

1. Set the output to **Art-Net**.
2. Send it to this machine's IP, UDP port **6454**. Use `127.0.0.1` if the software runs on the same machine. Broadcast (e.g. `192.168.x.255`) also works. The View tab lists this machine's addresses.
3. Art-Net Port-Address 0 (Net 0 / SubNet 0 / Universe 0) is `"universe": 0` in `config/patch.json`.

When Art-Net is arriving, the indicator at the top left turns green. If the signal stops, the last values are held, like HOLD mode on real fixtures.

### Options

| Option | Environment variable | Default |
|---|---|---|
| `--http <port>` | `HTTP_PORT` | `8080` |
| `--artnet <port>` | `ARTNET_PORT` | `6454` |
| `--bind <address>` | — | `0.0.0.0` |
| `--advertise <list>` | `ADVERTISE` | this machine's IPv4 addresses |

```bash
npm run serve -- --http 8090
```

`--advertise` sets the addresses shown as "Where to send Art-Net" and used in ArtPoll replies (comma-separated host names or IPs). Use it when the machine's own address is not the one senders should use, e.g. inside a container behind a load balancer.

### Demo signal

To try the simulator without lighting software, run the demo sender in a second terminal. Options go after `--`:

```bash
npm run demo                                  # sends to 127.0.0.1:6454
npm run demo -- 192.168.50.10 --bpm 140       # another machine, faster tempo
npm run demo -- --scene 3 --only spot,laser   # hold look 3, drive only moving heads and lasers
npm run demo -- --help                        # list all options
```

| Option | Meaning | Default |
|---|---|---|
| `[host]`, `-H, --host <ip>` | Destination IP (a broadcast address also works) | `127.0.0.1` |
| `-p, --port <port>` | Destination UDP port | `6454` |
| `-b, --bpm <bpm>` | Tempo | `128` |
| `-s, --scene <1-4>` | Hold one look instead of cycling | cycle all four |
| `--bars <n>` | Bars per look when cycling | `4` |
| `--only <list>` | Drive only these fixture types: `spot`, `par`, `laser`, `ball` (others stay dark) | all |
| `--still <sec>` | Freeze the show at this time (for screenshots) | — |
| `--fps <n>` | Packets per second per universe | `40` |

The four looks:

1. Moving heads chase one at a time, lasers off
2. Gobos in, lasers change color
3. Wider moving-head sweep, lasers rotate, twinkle ball off
4. Gobo wheel spins, pars add amber, twinkle ball in sound mode

Each fixture is sent on the universe set in `patch.json`. Stop the demo before using real lighting software; otherwise both signals arrive and the output flickers.

## Using the simulator

![Main screen](docs/images/ui-overview.webp)

| # | Area | What it shows |
|---|---|---|
| 1 | Art-Net status | Green while receiving, with packets/s, universes and the source IP. Orange while waiting, or when the signal has stopped (the last values are held) |
| 2 | Camera presets | Overview / Audience / DJ / Top |
| 3 | Panel tabs | Fixtures / DMX / View |
| 4 | Fixtures tab | Level, color and state of each fixture. Click a fixture in the list or in 3D to open its channel values; the source of its channel layout is shown underneath |

<table>
  <tr>
    <td width="50%"><img src="docs/images/tab-dmx.webp" alt="DMX tab"></td>
    <td width="50%"><img src="docs/images/tab-view.webp" alt="View tab"></td>
  </tr>
  <tr>
    <td valign="top"><b>DMX tab</b>: all 512 channels of the selected universe. Patched ranges are outlined, one color per fixture; hover a cell to see which fixture and channel it is.</td>
    <td valign="top"><b>View tab</b>: haze, bloom, shadows, GPU preference, walls (full height / waist height / hidden), work light, frame rate limit, resolution, and the addresses to send Art-Net to.</td>
  </tr>
</table>

View settings are saved in the browser.

GPU defaults to **High performance**, which asks the browser to prefer a faster GPU. Choose **Power saving** to prefer the integrated GPU when available. Changing this setting reloads the view. The browser and operating system make the final GPU selection.
The **WebGL renderer** readout shows the graphics driver reported by the browser when available.

### Camera controls

The camera is first-person.

| Input | Action |
|---|---|
| Left drag | Look around (turn your head in place) |
| Right drag | Slide sideways / up and down |
| Wheel | Move forward / back |
| W A S D | Move forward / left / back / right |
| Space / Shift | Move up / down |

## Fixtures

The default patch (`config/patch.json`), all on universe 0:

| Fixture | Profile | Address | Channels |
|---|---|---|---|
| MINI SPOT 30 1–4 | `stage-evolution/minispot30` | 1, 10, 19, 28 | 9 |
| Twinkle Ball 1 | `user/twinkle-ball` | 37 | 8 |
| PAR 1–2 (ceiling, aimed at the stage) | `user/glp-185l` | 45, 50 | 5 |
| LASER SCAN 300 1–2 | `stage-evolution/laserscan300` | 55, 72 | 17 |
| PAR 3–4 (floor, crossing at 45° in front of the DJ booth) | `user/glp-185l` | 89, 94 | 5 |

## Configuration

### `config/patch.json` — fixture placement

Coordinates are in meters. The origin is the top-left corner of the grid in `commons.svg`; **x = right (east)**, **y = down (toward the road)**, **h = height above the floor**.

| Key | Meaning |
|---|---|
| `name` | Name shown in the Fixtures tab |
| `profile` | Key in `profiles.json` |
| `universe`, `address` | Art-Net universe and start address |
| `x`, `y`, `h` | Mounting position |
| `mount: "hang"`, `yaw` | Moving heads: hung from the ceiling. `yaw` is the pan reference direction in degrees, clockwise, 0 = north (lecture-building side) |
| `aim: [x, y, h]` | Pars and lasers: a point in the direction they face (only the direction matters) |

`props` places the stage, screens, booth and other objects. `venue.ceiling` is the ceiling height (3.2 m).

Overlapping addresses are reported at the top of the Fixtures tab.

### `config/profiles.json` — channel layouts

| Profile | Kind | Source |
|---|---|---|
| `stage-evolution/minispot30` | `moving-spot` | MINI SPOT 30 manual V1.00, 9-channel mode (pan 540° / tilt 270° / 12° beam) |
| `stage-evolution/laserscan300` | `laser` | LASER SCAN 300 manual V1.00, 17-channel DMX chart and pattern table |
| `user/glp-185l` | `par` | R / G / B / W / A, 5 channels (no dimmer channel) |
| `user/twinkle-ball` | `twinkle-ball` | TWINKLE BALL DMX manual V1.00, 8-channel mode |

Channels are listed in DMX order in the `channels` array. Each `key` tells the simulator what the channel does, so you can match a fixture by reordering the entries.

The manuals are kept in `vendor/`, which is not committed (see `.gitignore`). Get them from the manufacturer if you need them.

### Adding a fixture

1. If it is a new model, add a profile to `profiles.json`. `kind` must be one of `moving-spot`, `par`, `laser` or `twinkle-ball`, and the channel `key`s must be ones that kind understands (copy an existing profile of the same kind).
2. Add an entry to `fixtures` in `patch.json` with a unique `id`, `address` and position.
3. Reload the browser. The server does not need a restart.

### Floor plan `commons.svg`

The browser loads the SVG at startup and builds the venue from its layer names. The layer names are in Japanese and must stay as they are:

| Layer | Used for |
|---|---|
| `罫線` (grid) | Scale (1 square = 1 m) and origin |
| `基本図/カーブ` (base drawing / curves) | Thick lines = walls, thin lines = outdoor boundaries, dashed lines = glass automatic doors (light passes through) |
| `柱・障害物` (pillars / obstacles) | Pillars, rendered as floor-to-ceiling boxes |
| `文字列` (text) | Ignored |

If you redraw the plan with the same layer structure, the changes show up automatically.

## What is simulated

- **Moving heads**: pan/tilt follow the target at a simulated motor speed (ch7 is applied), color wheel (split colors shown as the midpoint color), 7 gobos (the manual lists only the DMX values, so the shapes are traced from the projections in Sound House's MINI SPOT Series video, https://youtu.be/8W1cF6HR6Kk, 0:32–0:39), gobo shake, wheel rotation, strobe, ch8 built-in programs, ch9 movement/reset.
- **Lasers**: patterns following the built-in pattern table on p.11 of the manual (columns 1–2 drawn as shapes; columns 3–5 approximated with emoji/text outlines). The table has 5 columns but ch2 selects only 4 groups, so column 5 (digits and words) cannot be reached over DMX. Also simulated: color, drawing, size/zoom, X/Y/Z roll, pan/tilt, auto/sound modes. The scan angle is assumed to be 50°.
- **Pars**: RGBWA additive mixing.
- **Twinkle Ball**: master dimmer, strobe, motor angle/rotation. The R/G/B LEDs are not mixed: each beam is red, green or blue, and a spot of that color is drawn where it lands. The auto/sound programs are not documented, so they are approximated by stepping through colors.
- **Beams** are ray-marched through haze. They stop at walls, pillars, the floor and the ceiling, and pass through the glass doors. The ceiling is only visible from below, so it never blocks the overview camera.

Beams and laser lines outside the camera view are culled using their full light extent. Haze is sampled only between the floor and the ceiling, with fewer samples on short paths through open beams. Moving heads reuse their shadow maps while the projection and wall display stay fixed.

## Troubleshooting

| Symptom | What to check |
|---|---|
| Indicator stays orange ("Waiting for Art-Net") | The software is sending to the right IP and UDP 6454; the firewall allows incoming UDP 6454; the output universe is 0 |
| `EADDRINUSE` on startup | Another program is using the port. Pick another with `--http` or `--artnet` |
| Output flickers | Two sources are sending to the same universe (e.g. the demo and your lighting software) |
| A fixture does not respond | Its address and universe in `patch.json` match your software's patch, and the address-overlap warning is not shown |
| High CPU or GPU usage | In the View tab, try a 30 fps frame rate limit, lower Resolution, and turn off Bloom or Shadows |

## Running in a container

```bash
podman build -f Containerfile -t dmxsim .
podman run --rm -p 8080:8080 -p 6454:6454/udp dmxsim
```

Releases are made by pushing a version tag:

```bash
git tag v1.0.0
git push origin v1.0.0
```

GitHub Actions (`.github/workflows/release.yml`) then builds the image, pushes it to the GitHub Container Registry as `ghcr.io/technotut/dmxsim:1.0.0` (and `1.0`), and creates a GitHub release with generated notes. The cluster deployment lives in [TechnoTUT/Infra](https://github.com/TechnoTUT/Infra) (`k8s/manifest/dmxsim/`): send Art-Net to `dmxsim.svc.technotut.net` (`10.12.241.254`, UDP 6454) and open <http://dmxsim.svc.technotut.net/>. Broadcast and ArtPoll discovery do not reach the cluster, so set that address directly in your lighting software.

The configuration and floor plan are built into the image. To deploy a change, make a new release and update the image tag in `k8s/manifest/dmxsim/deployment.yaml` in TechnoTUT/Infra; Argo CD rolls it out when that is merged.

## Project structure

```
server.mjs              Art-Net receiver, HTTP server, SSE stream (no dependencies)
public/
  index.html, style.css UI
  main.js               scene setup, Art-Net stream, panels, camera controls
  venue.js              floor plan → 3D venue, ray casting against walls
  fixtures.js           fixture models (moving head, par, laser, twinkle ball)
  laser-patterns.js     laser pattern library
config/
  patch.json            fixture placement and addresses
  profiles.json         fixture channel layouts
tools/artnet-demo.mjs   demo Art-Net sender
commons.svg             venue floor plan
Containerfile           container image
```

## License

[MIT](LICENSE)
