# Shared RAM budget (16 GB machine, ~10 concurrent agents)
Many omp agents run at once under herdr. Exhausting RAM gets herdr and every agent killed.
- Run anything RAM-heavy through `ramgate [-m MiB] -- <cmd>` (`-m` = rough peak need, default 2048): builds, test suites, docker/compose, dev servers, emulators, ML jobs, scripts that launch browsers. It queues behind other agents' jobs, waits until enough RAM is free, and runs the command in its own scope so the OOM killer picks it before herdr/omp.
- `ramgate` exit 75 = not enough RAM even after waiting: report it to the user; do not bypass or retry in a loop.
- Common heavy commands (docker, cargo, npm/bun build|dev|test, pytest, playwright…) are wrapped automatically; wrap anything else heavy yourself. Never strip the wrapper; the user disables it per session with `/ramgate off`.
- Check `free -m` before anything large. Prefer low parallelism (`-j2`, 2 workers) and one heavy job at a time.
- Stop dev servers, browsers/browser tabs, emulators and containers you started as soon as you no longer need them.
