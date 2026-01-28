import { Router, Request, Response } from 'express';
import { Customer } from '../models';

const router = Router();

// Get all customers
router.get('/', async (req: Request, res: Response) => {
    try {
        const { status, limit = 20, skip = 0 } = req.query;

        const query: any = {};
        if (status) query.status = status;

        const customers = await Customer.find(query)
            .sort({ updatedAt: -1 })
            .limit(Number(limit))
            .skip(Number(skip));

        const total = await Customer.countDocuments(query);

        res.json({
            customers,
            pagination: {
                total,
                limit: Number(limit),
                skip: Number(skip),
            },
        });
    } catch (error) {
        console.error('Error fetching customers:', error);
        res.status(500).json({ error: 'Failed to fetch customers' });
    }
});

// Get single customer
router.get('/:id', async (req: Request, res: Response) => {
    try {
        const customer = await Customer.findById(req.params.id).populate('conversations');
        if (!customer) {
            return res.status(404).json({ error: 'Customer not found' });
        }
        res.json(customer);
    } catch (error) {
        console.error('Error fetching customer:', error);
        res.status(500).json({ error: 'Failed to fetch customer' });
    }
});

// Create customer
router.post('/', async (req: Request, res: Response) => {
    try {
        const { name, email, phone, company, channel } = req.body;

        const customer = new Customer({
            name,
            email,
            phone,
            company,
            channel: channel || 'demo',
            status: 'lead',
            leadScore: 50,
        });

        await customer.save();
        res.status(201).json(customer);
    } catch (error) {
        console.error('Error creating customer:', error);
        res.status(500).json({ error: 'Failed to create customer' });
    }
});

// Update customer
router.patch('/:id', async (req: Request, res: Response) => {
    try {
        const allowedFields = ['name', 'email', 'phone', 'company', 'status', 'leadScore', 'tags', 'notes', 'preferences'];
        const updateData: any = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        }

        const customer = await Customer.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true }
        );

        if (!customer) {
            return res.status(404).json({ error: 'Customer not found' });
        }

        res.json(customer);
    } catch (error) {
        console.error('Error updating customer:', error);
        res.status(500).json({ error: 'Failed to update customer' });
    }
});

// Delete customer
router.delete('/:id', async (req: Request, res: Response) => {
    try {
        const customer = await Customer.findByIdAndDelete(req.params.id);
        if (!customer) {
            return res.status(404).json({ error: 'Customer not found' });
        }
        res.json({ message: 'Customer deleted successfully' });
    } catch (error) {
        console.error('Error deleting customer:', error);
        res.status(500).json({ error: 'Failed to delete customer' });
    }
});

export default router;
