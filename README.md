[![make.fun](https://make.fun/badge/news-image-20261129.svg)](https://make.fun/bounty/news-image-20261129)
[![rank](https://make.fun/badge/news-image-20261129/Confiker/news-image-bakri/rank.svg)](https://make.fun/bounty/news-image-20261129)
[![reward](https://make.fun/badge/news-image-20261129/Confiker/news-image-bakri/reward.svg)](https://make.fun/bounty/news-image-20261129)

# The World — Sunday, 29 November 2026

One image that sums up the world news of Sunday, 29 November 2026, as a
newspaper front page: a masthead with the date and the day's five most
consequential stories, each with a headline, a one-line summary and a small
illustration. Built for make.fun's `news-image-20261129` bounty.

![The front page](entry.png)

## The stories

- **Spain votes right** — The conservative People's Party won Sunday's snap
  election and can govern with the far-right Vox; Prime Minister Pedro
  Sánchez conceded and resigned as Socialist Party leader.
- **Duterte in the dock** — Former Philippine president Rodrigo Duterte
  pleaded not guilty as his crimes-against-humanity trial opened at the
  International Criminal Court in The Hague.
- **Mines in the Strait** — A third tanker was reported hit by a naval mine
  in the Strait of Hormuz, and U.S. forces destroyed an Iranian sea drone
  before it could lay mines there.
- **Pakistan sends troops** — Pakistan's military said it will send troops
  to Saudi Arabia to help defend the kingdom after Houthi attacks.
- **Ebola passes 6,000** — The death toll in the DR Congo Ebola outbreak
  passed 6,000, the worst outbreak on record there.

## How it was made

The front page was composed from the day's reporting (news wires and daily
briefs of 29–30 November 2026) and rendered as a single 1024×1024 PNG.
`main.ts` (Node 22, standard library only) copies `entry.png` to
`/output/entry.png` and checks the picture limits (at most 1 MiB, at most
1024×1024 pixels).

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
