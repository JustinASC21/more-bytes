const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { authenticateToken, JWT_SECRET } = require('./authMiddleware');

const router = express.Router();

/**
 * POST /auth/signup
 * Create a new user account
 */
function createSignupRoute(pool) {
    return async (req, res) => {
        const { email, password, name } = req.body;

        // Validation
        if (!email || !password) {
            return res.status(400).json({
                status: 'error',
                message: 'Email and password are required'
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                status: 'error',
                message: 'Password must be at least 6 characters'
            });
        }

        try {
            // Check if user already exists
            const existingUser = await pool.query(
                'SELECT user_id FROM users WHERE email = $1',
                [email.toLowerCase()]
            );

            if (existingUser.rows.length > 0) {
                return res.status(409).json({
                    status: 'error',
                    message: 'Email already registered'
                });
            }

            // Hash password
            const saltRounds = 10;
            const password_hash = await bcrypt.hash(password, saltRounds);

            // Create user
            const result = await pool.query(
                `INSERT INTO users (email, password_hash, name, created_at) 
                 VALUES ($1, $2, $3, CURRENT_TIMESTAMP) 
                 RETURNING user_id, email, name, created_at`,
                [email.toLowerCase(), password_hash, name || null]
            );

            const user = result.rows[0];

            // Generate JWT token
            const token = jwt.sign(
                { user_id: user.user_id, email: user.email },
                JWT_SECRET,
                { expiresIn: '7d' }
            );

            // Set cookie
            res.cookie('token', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
            });

            return res.status(201).json({
                status: 'ok',
                user: {
                    user_id: user.user_id,
                    email: user.email,
                    name: user.name
                },
                token
            });
        } catch (err) {
            console.error('Signup error:', err);
            return res.status(500).json({
                status: 'error',
                message: 'Failed to create account'
            });
        }
    };
}

/**
 * POST /auth/signin
 * Sign in existing user
 */
function createSigninRoute(pool) {
    return async (req, res) => {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                status: 'error',
                message: 'Email and password are required'
            });
        }

        try {
            // Find user
            const result = await pool.query(
                'SELECT user_id, email, name, password_hash FROM users WHERE email = $1',
                [email.toLowerCase()]
            );

            if (result.rows.length === 0) {
                return res.status(401).json({
                    status: 'error',
                    message: 'Invalid email or password'
                });
            }

            const user = result.rows[0];

            // Verify password
            const validPassword = await bcrypt.compare(password, user.password_hash);

            if (!validPassword) {
                return res.status(401).json({
                    status: 'error',
                    message: 'Invalid email or password'
                });
            }

            // Update last login
            await pool.query(
                'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE user_id = $1',
                [user.user_id]
            );

            // Generate JWT token
            const token = jwt.sign(
                { user_id: user.user_id, email: user.email },
                JWT_SECRET,
                { expiresIn: '7d' }
            );

            // Set cookie
            res.cookie('token', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
            });

            return res.json({
                status: 'ok',
                user: {
                    user_id: user.user_id,
                    email: user.email,
                    name: user.name
                },
                token
            });
        } catch (err) {
            console.error('Signin error:', err);
            return res.status(500).json({
                status: 'error',
                message: 'Failed to sign in'
            });
        }
    };
}

/**
 * POST /auth/logout
 * Sign out user
 */
function createLogoutRoute() {
    return (req, res) => {
        res.clearCookie('token');
        return res.json({ status: 'ok', message: 'Logged out successfully' });
    };
}

/**
 * GET /auth/me
 * Get current authenticated user
 */
function createGetMeRoute(pool) {
    return async (req, res) => {
        try {
            const result = await pool.query(
                'SELECT user_id, email, name, created_at, last_login FROM users WHERE user_id = $1',
                [req.user.user_id]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({
                    status: 'error',
                    message: 'User not found'
                });
            }

            return res.json({
                status: 'ok',
                user: result.rows[0]
            });
        } catch (err) {
            console.error('Get user error:', err);
            return res.status(500).json({
                status: 'error',
                message: 'Failed to get user info'
            });
        }
    };
}

/**
 * Create auth router with all routes
 */
function createAuthRouter(pool) {
    router.post('/signup', createSignupRoute(pool));
    router.post('/signin', createSigninRoute(pool));
    router.post('/logout', createLogoutRoute());
    router.get('/me', authenticateToken, createGetMeRoute(pool));

    return router;
}

module.exports = { createAuthRouter };
