const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// JWT token yaratma funksiyası
const generateToken = (userId) => {
    return jwt.sign(
        { userId },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );
};

// POST /api/auth/register - İstifadəçi qeydiyyatı
router.post('/register', [
    body('name')
        .trim()
        .isLength({ min: 2, max: 50 })
        .withMessage('Ad 2-50 simvol arasında olmalıdır'),
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Düzgün email formatı daxil edin'),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Şifrə ən azı 6 simvol olmalıdır')
], async (req, res) => {
    try {
        // Validation xətalarını yoxla
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation xətası',
                errors: errors.array()
            });
        }

        const { name, email, password } = req.body;

        // Email-unikliyini yoxla
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'Bu email artıq istifadə olunur'
            });
        }

        // Yeni istifadəçi yarat
        const user = new User({
            name,
            email,
            password
        });

        await user.save();

        // Token yarat
        const token = generateToken(user._id);

        res.status(201).json({
            success: true,
            message: 'İstifadəçi uğurla yaradıldı',
            data: {
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    createdAt: user.createdAt
                },
                token
            }
        });

    } catch (error) {
        console.error('Register xətası:', error);
        res.status(500).json({
            success: false,
            message: 'Server xətası'
        });
    }
});

// POST /api/auth/login - İstifadəçi girişi
router.post('/login', [
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Düzgün email formatı daxil edin'),
    body('password')
        .notEmpty()
        .withMessage('Şifrə tələb olunur')
], async (req, res) => {
    try {
        // Validation xətalarını yoxla
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation xətası',
                errors: errors.array()
            });
        }

        const { email, password } = req.body;

        // İstifadəçini tap (password ilə birlikdə)
        const user = await User.findOne({ email }).select('+password');
        
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Email və ya şifrə yanlışdır'
            });
        }

        // Şifrəni yoxla
        const isPasswordValid = await user.comparePassword(password);
        
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Email və ya şifrə yanlışdır'
            });
        }

        // Token yarat
        const token = generateToken(user._id);

        res.json({
            success: true,
            message: 'Giriş uğurlu',
            data: {
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    createdAt: user.createdAt
                },
                token
            }
        });

    } catch (error) {
        console.error('Login xətası:', error);
        res.status(500).json({
            success: false,
            message: 'Server xətası'
        });
    }
});

// GET /api/auth/me - Cari istifadəçi məlumatları
router.get('/me', authenticateToken, async (req, res) => {
    try {
        res.json({
            success: true,
            message: 'İstifadəçi məlumatları alındı',
            data: {
                user: req.user
            }
        });
    } catch (error) {
        console.error('Get user xətası:', error);
        res.status(500).json({
            success: false,
            message: 'Server xətası'
        });
    }
});

// POST /api/auth/logout - Çıxış (frontend-də token-i silmək üçün)
router.post('/logout', (req, res) => {
    res.json({
        success: true,
        message: 'Çıxış uğurlu'
    });
});

module.exports = router;
