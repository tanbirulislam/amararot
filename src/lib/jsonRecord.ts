/**
 * An arbitrary JSON document as stored in MongoDB / the .data cache (kachis, rows, records…).
 * Its shape is not fixed, so fields are read dynamically; this is the one deliberate `any` in the code.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type JsonRecord = Record<string, any>;
