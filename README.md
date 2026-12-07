# naqawa-site

Everything Claude Code needs to build the Naqawa website.

```
PROMPT.md                     ← paste this into Claude Code as the brief
DESIGN-SPEC.md                ← colours, type, motion, section copy, commerce rules
reference/original-design.html  ← the current live design, one file, asset paths fixed
public/images/products/       ← the 7 product photos + the halved shots
public/images/corporate/      ← the cross-fading corporate banner pair
public/images/craft/          ← spare craft photos (not used by the current design)
public/videos/                ← hero + craft videos with their posters
```

## How to use it

1. Unzip this folder and open it in Claude Code (or `cd` into it in the terminal).
2. Give Claude Code this instruction:

   > Read PROMPT.md and build the project described in it. The design must match
   > reference/original-design.html exactly.

3. Create `.env.local` from the keys listed in `PROMPT.md` §4 before the first run.
4. Deploy to Vercel and add the same environment variables there.

`public/` is already laid out the way Next.js expects, so the asset paths in the
reference file (`/images/products/saidi.jpg`, `/videos/hero.mp4` …) work unchanged.
