import { Buffer as NodeBuffer } from 'buffer';

// Re-export Buffer from the `buffer` package as a small shim.
export const Buffer = NodeBuffer;
export default NodeBuffer;

// Ensure a global Buffer exists for modules that check `global.Buffer` or `globalThis.Buffer`.
if (typeof (globalThis as any).Buffer === 'undefined') {
	(globalThis as any).Buffer = NodeBuffer;
}
