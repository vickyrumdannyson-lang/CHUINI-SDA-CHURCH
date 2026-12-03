import app from '../app.json';

// Chanzo kimoja cha ukweli: namba ya toleo inatoka app.json (android.versionCode)
export const VERSION_CODE: number = (app as any).expo.android.versionCode;
export const VERSION_NAME: string = (app as any).expo.version;
