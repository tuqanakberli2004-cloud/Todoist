const jwt = require('jsonwebtoken');
const User = require('../models/User');

// JWT token yoxlama middleware-i
const authenticateToken = async (req, res, next) => {
    try {
        // Authorization header-dən token-i al
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1]; // "Bearer TOKEN" formatından token-i çıxar

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Token tələb olunur'
            });
        }

        // Token-i yoxla
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // İstifadəçini tap
        const user = await User.findById(decoded.userId).select('-password');
        
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Token etibarsızdır'
            });
        }

        // Request-ə istifadəçi məlumatını əlavə et
        req.user = user;
        next();

    } catch (error) {
        console.error('Auth middleware xətası:', error);
        
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                success: false,
                message: 'Token etibarsızdır'
            });
        }
        
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Token müddəti bitib'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Server xətası'
        });
    }
};

// İstəyə bağlı auth middleware (token yoxdursa da keçir)
const optionalAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];

        if (token) {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await User.findById(decoded.userId).select('-password');
            if (user) {
                req.user = user;
            }
        }
        
        next();
    } catch (error) {
        // Xəta olsa da davam et
        next();
    }
};

module.exports = {
    authenticateToken,
    optionalAuth
};
