const express = require('express');
const cookieParser = require('cookie-parser');
const { supabase, supabaseAdmin } = require('./supabaseClient');

const APP_PORT = process.env.PORT || 3000;

const app = express();

app.use(express.json());
app.use(cookieParser());

// Middleware to verify Supabase JWT token
async function authenticateSupabase(req, res, next) {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split('Bearer ')[1];

    if (!token) {
        return res.status(401).json({ status: 'error', message: 'No token provided' });
    }

    try {
        const { data: { user }, error } = await supabase.auth.getUser(token);
        
        if (error || !user) {
            console.error('Token verification error:', error);
            return res.status(403).json({ status: 'error', message: 'Invalid token' });
        }

        req.user = user;
        next();
    } catch (error) {
        console.error('Auth error:', error);
        return res.status(403).json({ status: 'error', message: 'Authentication failed' });
    }
}

// Health check
app.get('/', async (req, res) => {
    res.json({ status: 'ok', message: 'Server is running' });
});

app.post('/postDiningArea', async (req, res) => {
    const data = req.body;

    if (!data) {
        return res.status(400).json({ status: 'error', message: 'data missing in body' });
    }

    const { name, street, zipcode, state } = data;

    try {
        const { data: result, error } = await supabaseAdmin
            .from('dining')
            .insert([
                { name, street, st: state, zipcode }
            ])
            .select('dine_id')
            .single();

        if (error) {
            if (error.code === '23505') {
                return res.status(409).json({
                    status: 'conflict',
                    message: 'Dining location already exists',
                });
            }
            throw error;
        }

        return res.status(201).json({
            status: 'ok',
            dine_id: result.dine_id
        });
    } catch (err) {
        console.error('DB query error:', err);
        return res.status(500).json({ status: 'error', message: 'DB query failed' });
    }
});

app.get('/getDiningArea', async (req, res) => {
    const dineName = req.query.dineName;
    if (!dineName) {
        return res.status(400).json({ status: 'error', message: 'dineName is required' });
    }

    try {
        const { data, error } = await supabaseAdmin
            .from('dining')
            .select('*')
            .ilike('name', `%${dineName}%`);

        if (error) throw error;

        if (!data || data.length === 0) {
            return res.status(404).json({ status: 'not_found', name: dineName });
        }

        return res.json({ status: 'ok', rows: data });
    } catch (err) {
        console.error('DB query error:', err);
        return res.status(500).json({ status: 'error', message: 'DB query failed' });
    }
});

app.get('/getAllDiningArea', async (req, res) => {
    try {
        const { data, error } = await supabaseAdmin
            .from('dining')
            .select('*')
            .order('name');

        if (error) throw error;

        return res.json({ status: 'ok', rows: data || [] });
    } catch (err) {
        console.error('DB query error:', err);
        return res.status(500).json({ status: 'error', message: 'DB query failed' });
    }
});

// ===== MEAL ENTRY ROUTES (User-specific) =====
// TODO: WIP

app.post('/postMealEntry', authenticateSupabase, async (req, res) => {
    const { meal_name, description, cost, rating } = req.body;
    const user_id = req.user.id;

    if (!meal_name || cost === undefined) {
        return res.status(400).json({ 
            status: 'error', 
            message: 'meal_name and cost are required' 
        });
    }

    try {
        const { data, error } = await supabaseAdmin
            .from('meal_entry')
            .insert([
                { meal_name, description, cost, rating, user_id }
            ])
            .select()
            .single();

        if (error) throw error;

        return res.status(201).json({
            status: 'ok',
            meal: data
        });
    } catch (err) {
        console.error('DB query error:', err);
        return res.status(500).json({ status: 'error', message: 'DB query failed' });
    }
});

// Start server (no migrations needed - run SQL manually in Supabase dashboard)
app.listen(APP_PORT, () => {
    console.log(`Server listening on port ${APP_PORT}`);
    console.log('Supabase connection configured');
});

// Graceful shutdown
function shutdown() {
    console.log('Shutting down server...');
    process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);