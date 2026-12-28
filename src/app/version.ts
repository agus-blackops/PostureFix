import Constants from 'expo-constants';

/** «3.0.0 beta 1». La etapa sale de `extra.stage` en app.json, porque las tiendas solo admiten números. */
const stage: unknown = Constants.expoConfig?.extra?.stage;

export const APP_VERSION = [Constants.expoConfig?.version, stage].filter((part) => typeof part === 'string' && part.length > 0).join(' ');
