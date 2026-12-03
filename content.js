(() => {
  const attributes = ['aria-label', 'alt', 'placeholder', 'title', 'data-tooltip'];
  const skipped = 'script, style, noscript, template, textarea, [contenteditable], [translate=no]';
  const userText = '[id*="_Hosts_HostName_"]';

  function translateAttribute(element, attribute) {
    if (element.closest(skipped + ', ' + userText)) return;
    if (attribute === 'value' && !element.matches('input[type=button], input[type=reset]')) return;

    const original = element.getAttribute(attribute);
    if (original === null) return;
    const translated = translateRouterText(original);
    if (translated !== original) element.setAttribute(attribute, translated);
  }

  function translateNatServiceType(element) {
    // The firmware renders this label as the value of a readonly text input.
    if (location.hash !== '#/more/nat' || !element.matches('input#service_type_ctrl[type=text][readonly]')) return;

    const original = element.value;
    const translated = translateRouterText(original);
    if (translated !== original) element.value = translated;
  }

  let natRefreshTimer;

  function watchNatServiceType() {
    clearInterval(natRefreshTimer);
    if (location.hash !== '#/more/nat') return;

    const refresh = () => {
      const field = document.getElementById('service_type_ctrl');
      if (field) translateNatServiceType(field);
    };
    refresh();
    // Vue writes input.value directly, which does not produce a DOM mutation.
    natRefreshTimer = setInterval(refresh, 200);
  }

  function translateNode(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (!node.parentElement || node.parentElement.closest(skipped + ', ' + userText + ', option:not([value])')) return;
      const translated = translateRouterText(node.data);
      if (translated !== node.data) node.data = translated;
    } else if (node.nodeType === Node.ELEMENT_NODE && !node.closest(skipped)) {
      for (const attribute of attributes) translateAttribute(node, attribute);
      if (node.hasAttribute('value')) translateAttribute(node, 'value');
      translateNatServiceType(node);
      for (const child of node.childNodes) translateNode(child);
    }
  }

  translateNode(document.documentElement);
  watchNatServiceType();
  window.addEventListener('hashchange', watchNatServiceType);
  new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === 'attributes') {
        translateAttribute(record.target, record.attributeName);
        if (record.attributeName === 'value') translateNatServiceType(record.target);
      } else if (record.type === 'characterData') {
        if (record.target.isConnected) translateNode(record.target);
      } else {
        for (const node of record.addedNodes) {
          if (node.isConnected) translateNode(node);
        }
      }
    }
  }).observe(document.documentElement, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: [...attributes, 'value'],
  });
})();
