import { Settings, ISettings } from '../models/Settings';

let cachedSettings: ISettings | null = null;
let lastFetch = 0;
const CACHE_TTL = 60000; // 1 minute

export const getSettings = async (): Promise<ISettings> => {
    const now = Date.now();
    if (cachedSettings && (now - lastFetch < CACHE_TTL)) {
        return cachedSettings;
    }

    let settings = await Settings.findOne();
    if (!settings) {
        settings = await Settings.create({});
    }
    cachedSettings = settings;
    lastFetch = now;
    return settings;
};

export const updateSettings = async (data: Partial<ISettings>): Promise<ISettings> => {
    let settings = await Settings.findOne();
    if (!settings) {
        settings = await Settings.create(data);
    } else {
        Object.assign(settings, data);
        await settings.save();
    }
    cachedSettings = settings;
    lastFetch = Date.now();
    return settings;
};
