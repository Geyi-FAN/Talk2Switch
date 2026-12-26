# Speak, Plan, Switch: A Benchmark and Interactive Agent Harness for Acting on Evolving User Intent

Official project page for **Talk2Switch** and **SHINE** (*Speak, Plan, Switch*).

**Paper:** https://arxiv.org/pdf/2612.37610  
**Authors:** Geyi Fan*, Yuji Wang*, Yi Su, Tong Zhang, Shilin Ma, Mu Lin, Peilang Zou, Yansong Tang†  
**Affiliation:** Tsinghua University  
*\*Equal contribution · †Corresponding author*

---

## Local Preview

This project page is 100% static with zero external runtime dependencies. To preview locally with HTTP range streaming support for videos, run a static server from the repository root:

```bash
# Using Node.js (supports HTTP 206 Range seeking)
npx serve -l 8000 .

# Or using Python
python3 -m http.server 8000
```

Then open `http://localhost:8000/` in your browser.

## GitHub Pages Deployment

1. Push this repository to GitHub (e.g., `main` branch).
2. In your GitHub repository, open **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch** → `main` → `/ (root)` and click **Save**.
4. The included `.nojekyll` file ensures GitHub Pages serves all static assets directly without Jekyll processing.

## Repository Layout

- `index.html` — Main project page entry point
- `brand/` — Logos, cover layout, dark mode, and shared theme styles
- `videos/` — Project overview video and Featured Demo recordings
- `goal-switch/` & `audio-switch/` — Interactive Talk2Switch benchmark explorers
- `rsi/` — Method data-construction & RSI tour assets
- `replay/` & `harness/` — Interactive Simulation and Real-robot SHINE agent execution replays
- `results/` & `real-robot/` — Benchmark charts and real-robot evaluation galleries

## BibTeX

```bibtex
@article{fan2026speak,
  title     = {Speak, Plan, Switch: A Benchmark and Interactive Agent
               Harness for Acting on Evolving User Intent},
  author    = {Fan, Geyi and Wang, Yuji and Su, Yi and Zhang, Tong and
               Ma, Shilin and Lin, Mu and Zou, Peilang and Tang, Yansong},
  journal   = {arXiv preprint arXiv:2612.37610},
  year      = {2026},
  url       = {https://arxiv.org/pdf/2612.37610}
}
```

## License

This project page is released under the [MIT License](LICENSE).
