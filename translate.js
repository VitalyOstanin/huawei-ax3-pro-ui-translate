const translateRouterText = (() => {
  const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const normalize = (text) => text.replace(/\s+/gu, ' ').trim();
  const templates = [];
  const exact = new Map();

  for (const [source, translation] of Object.entries(routerDictionary)) {
    const parts = normalize(source).split(/(\{\d+\})/u);
    if (parts.length === 1) {
      exact.set(parts[0], translation);
      continue;
    }

    const slots = parts.filter((_, index) => index % 2).map((part) => part.slice(1, -1));
    const expression = parts.map((part, index) =>
      index % 2 ? '(.+?)' : escapeRegex(part)
    ).join('');
    const literalLength = parts.reduce((length, part, index) => index % 2 ? length : length + part.length, 0);
    templates.push({ pattern: new RegExp(`^${expression}$`, 'u'), slots, translation, literalLength });
  }

  templates.sort((a, b) => b.literalLength - a.literalLength);

  return (input) => {
    if (!/\p{Script=Han}/u.test(input)) return input;
    const trimmed = normalize(input);
    let translated = exact.get(trimmed);
    if (translated === undefined) {
      for (const { pattern, slots, translation } of templates) {
        const match = pattern.exec(trimmed);
        if (!match) continue;
        translated = translation.replace(/\{(\d+)\}/gu, (_, slot) => match[slots.indexOf(slot) + 1]);
        break;
      }
    }

    if (translated === undefined) return input;
    return input.match(/^\s*/u)[0] + translated + input.match(/\s*$/u)[0];
  };
})();
