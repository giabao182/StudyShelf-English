export function safeReturnPath(value) {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//')
    || value.includes('\\') || Array.from(value).some(character => character.charCodeAt(0) < 32 || character.charCodeAt(0) === 127)
    ) return '/';
  try {
    const target = new URL(value, 'https://studyshelf.invalid');
    if (target.origin !== 'https://studyshelf.invalid' || target.pathname.startsWith('//')
      || /^\/(sign-in|sign-up|forgot-password|reset-password)(?:\/|$)/i.test(target.pathname)) return '/';
    return target.pathname + target.search + target.hash;
  } catch { return '/'; }
}
