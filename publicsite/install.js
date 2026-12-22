(() => {
  const tablist = document.querySelector('.install-tabs');
  const tabs = Array.from(tablist.querySelectorAll('.install-tab'));
  const panels = tabs.map(tab => document.querySelector(tab.getAttribute('href')));

  function selectTab(index) {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
  }

  tablist.setAttribute('role', 'tablist');
  tabs.forEach((tab, index) => {
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panels[index].id);
    panels[index].setAttribute('role', 'tabpanel');
    panels[index].tabIndex = 0;
    tab.addEventListener('click', event => {
      event.preventDefault();
      selectTab(index);
      // Keep the chosen platform shareable without jumping past the tab bar.
      history.replaceState(null, '', tab.hash);
    });
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else if (event.key === ' ') next = index;
      else return;
      event.preventDefault();
      selectTab(next);
      tabs[next].focus();
      history.replaceState(null, '', tabs[next].hash);
    });
  });

  function selectHash() {
    let target;
    try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch { return; }
    const index = panels.indexOf(target?.closest('.install-panel'));
    if (index !== -1) {
      selectTab(index);
      // Selecting a panel changes the page height, so the browser's native
      // hash jump can land at the old position. Re-align after the layout settles.
      requestAnimationFrame(() => tablist.scrollIntoView({ block: 'start' }));
    }
  }

  selectTab(0);
  selectHash();
  window.addEventListener('hashchange', selectHash);

  // The shared Apps menu links to this site by its public URL. Resolve its
  // platform links locally so the menu also closes when reselecting a tab.
  const menu = document.querySelector('.abx-apps');
  menu.querySelectorAll('.abx-agent-row a[href*="#"]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const index = tabs.findIndex(tab => tab.hash === link.hash);
      if (index < 0) return;
      event.preventDefault();
      menu.open = false;
      history.pushState(null, '', link.hash);
      selectHash();
      tabs[index].focus({ preventScroll: true });
    });
  });
})();

const copy = document.querySelector('pre button');
if (navigator.clipboard) {
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    const commands = copy.previousElementSibling;
    try {
      await navigator.clipboard.writeText(commands.textContent);
      copy.textContent = 'Copied';
    } catch {
      window.getSelection().selectAllChildren(commands);
      copy.textContent = 'Selected';
    }
    setTimeout(() => { copy.textContent = 'Copy'; }, 1800);
  });
}
