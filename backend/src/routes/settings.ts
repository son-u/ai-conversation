import { Router, Request, Response } from 'express';
import { getSettings, updateSettings } from '../services/settingsService';

const router = Router();

// GET /api/settings
router.get('/', async (req: Request, res: Response) => {
    try {
        const settings = await getSettings();
        res.json(settings);
    } catch (error) {
        console.error('Error fetching settings:', error);
        res.status(500).json({ error: 'Failed to fetch settings' });
    }
});

// PUT /api/settings
router.put('/', async (req: Request, res: Response) => {
    try {
        const settings = await updateSettings(req.body);
        res.json(settings);
    } catch (error) {
        console.error('Error updating settings:', error);
        res.status(500).json({ error: 'Failed to update settings' });
    }
});

export default router;
