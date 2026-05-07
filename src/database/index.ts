// This file routes to the correct database implementation based on the platform.
// Metro will pick index.ts for native (Android/iOS) and index.web.ts for web.

export * from './sqlite';
