/* gestalt-transition-runtime v1: effects own transient visuals only. */
(function (root) {
  'use strict';
  function createDirector({ reduced = () => false } = {}) {
    let active = [], cleanups = [], epoch = 0;
    function cancel() {
      epoch += 1;
      for (const animation of active) animation.cancel();
      active = [];
      for (const cleanup of cleanups) cleanup();
      cleanups = [];
    }
    async function run({ jobs = [], cleanup = () => {} } = {}) {
      cancel();
      const current = epoch;
      cleanups.push(cleanup);
      if (reduced()) { cancel(); return; }
      try {
        for (const { element, frames, options } of jobs) {
          if (element?.animate) {
            const animation = element.animate(frames, options);
            animation.finished.catch(() => {});
            active.push(animation);
          }
        }
        await Promise.allSettled(active.map(a => a.finished));
      } catch (error) {
        return { error: error.message };
      } finally {
        if (current === epoch) cancel();
      }
    }
    return { run, cancel, destroy: cancel };
  }
  const api = { createDirector };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.GestaltTransitions = api;
})(globalThis);
