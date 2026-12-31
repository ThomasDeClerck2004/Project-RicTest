# RicTest

A simple tool to check your internet connection: ping, download speed and upload speed. It runs entirely in the browser, without a backend or an account.

## Features

- **Live ping** with average, jitter, failed pings and a verdict from Good to Very bad
- **Ping chart** colored by rating, which you can scroll back to the start of the run
- **Ping server choice** under Advanced: automatic, or one of 14 cities around the world
- **Speed test** for download and upload against the nearest Cloudflare server
- **Ping under load**: keep the ping running during a speed test to see how your connection behaves when it is busy

| Average ping | Failed pings | Verdict |
| --- | --- | --- |
| Up to 40 ms | 0 | Good |
| Up to 80 ms | 1 | Fair |
| Up to 150 ms | 2 | Poor |
| Over 150 ms | 3 or more | Very bad |

The worst of the two decides, so a fast connection that loses 3 of the last 30 pings is still Very bad.

## Getting started

You need [Node.js](https://nodejs.org) 22.12 or newer.

```sh
git clone https://github.com/ThomasDeClerck2004/Project-RicTest.git
cd Project-RicTest
npm install
npm run dev
```

Then open http://localhost:5173.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server |
| `npm test` | Runs the tests |
| `npm run lint` | Checks the code with Oxlint |
| `npm run build` | Checks the types and builds the site into `dist` |
| `npm run preview` | Serves the built site locally |

## How it works

**Ping.** A browser cannot send a real ping (ICMP), so the app times a tiny web request every second. The first request is thrown away, because it also pays for setting up the connection. Pings taken during a speed test appear in the chart, but do not count towards the average, the jitter or the verdict. Those cover the last 30 pings, while the chart keeps every ping since you pressed Start.

**Speed test.** The app runs 6 transfers at once for 8 seconds in each direction. It ignores the first 1.5 seconds, while the connection is still speeding up, and reports the median of the measurements after that. A single stalled transfer therefore has little effect on the result. If too many transfers are refused, the app warns that the real speed may be higher.

### Good to know

- A speed test can use more than 1 GB of data on a fast connection.
- Results vary between runs and can differ from other speed tests, which use other servers and methods.
- Servers far away always have a higher ping. Use the automatic server to judge your own connection.

## Outside services

The app stores nothing itself, but your browser contacts these services directly, so they can see your IP address:

| Service | Used for |
| --- | --- |
| Google | Automatic ping server |
| Amazon Web Services | Ping servers in a chosen city |
| Cloudflare | Speed test, and the name of your provider when the page opens |

## Project structure

```
src/
  app/                 Page layout, header, footer and background
  features/
    connection/        Provider lookup
    ping/              Ping monitor, chart and rating
    speedtest/         Download and upload test
  components/          Parts that several features share
```

Settings such as the ping servers and the length of the speed test are in the `config.ts` file of each feature.

## Hosting

The site runs in a Docker container that builds the app and serves it with nginx:

```sh
docker compose up -d --build
```

It is then available on port 8080. To use another port, put `PORT=3000` in a `.env` file next to `docker-compose.yaml`. The container only speaks HTTP, so put a reverse proxy with HTTPS in front of it.

To update a running site:

```sh
git pull
docker compose up -d --build
```

Without Docker, `npm run build` creates a static site in `dist`, which any static host can serve.

## Built with

[React](https://react.dev), [TypeScript](https://www.typescriptlang.org), [Vite](https://vite.dev), [Tailwind CSS](https://tailwindcss.com) and [Vitest](https://vitest.dev). The background is the ParticleRays component from [React Bits](https://reactbits.dev).

Made by Thomas De Clerck.
