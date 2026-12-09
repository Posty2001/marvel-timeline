// Selettore del backend di test. Predefinito = EMULATORE UFFICIALE Firebase (npm test).
// RULES_BACKEND=sim usa il simulatore minimo locale (sim-backend.mjs): serve solo a smascherare errori logici
// delle regole PRIMA dell'emulatore e NON sostituisce l'emulatore ufficiale (vedi RUN.md).
const sim = process.env.RULES_BACKEND === 'sim';
const m = sim ? await import('./sim-backend.mjs') : await import('./emulator-backend.mjs');
export const { initializeTestEnvironment, assertFails, assertSucceeds, ref, set, get, update, remove } = m;
export const BACKEND = sim ? 'simulatore' : 'emulatore';
