/** Test tools show while developing, from a local file, or with ?test in the address. Players of the real site don't see them. */
export const TEST_TOOLS = import.meta.env.DEV || location.protocol === 'file:' || new URLSearchParams(location.search).has('test');
