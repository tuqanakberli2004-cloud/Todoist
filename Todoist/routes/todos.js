const express = require('express');
const { body, validationResult } = require('express-validator');
const Todo = require('../models/Todo');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Bütün route-larda authentication tələb et
router.use(authenticateToken);

// GET /api/todos - İstifadəçinin bütün todo-larını al
router.get('/', async (req, res) => {
    try {
        const { 
            page = 1, 
            limit = 20, 
            completed, 
            priority, 
            date_from, 
            date_to,
            sort_by = 'createdAt',
            sort_order = 'desc'
        } = req.query;

        // Filter obyekti yarat
        const filter = { user: req.user._id };
        
        if (completed !== undefined) {
            filter.completed = completed === 'true';
        }
        
        if (priority) {
            filter.priority = priority;
        }
        
        if (date_from || date_to) {
            filter.date = {};
            if (date_from) {
                filter.date.$gte = new Date(date_from);
            }
            if (date_to) {
                filter.date.$lte = new Date(date_to);
            }
        }

        // Sıralama
        const sort = {};
        sort[sort_by] = sort_order === 'desc' ? -1 : 1;

        // Pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);

        // Todo-ları al
        const todos = await Todo.find(filter)
            .sort(sort)
            .skip(skip)
            .limit(parseInt(limit));

        // Ümumi sayı
        const total = await Todo.countDocuments(filter);

        res.json({
            success: true,
            message: 'Todo-lar alındı',
            data: {
                todos,
                pagination: {
                    current_page: parseInt(page),
                    total_pages: Math.ceil(total / parseInt(limit)),
                    total_items: total,
                    items_per_page: parseInt(limit)
                }
            }
        });

    } catch (error) {
        console.error('Get todos xətası:', error);
        res.status(500).json({
            success: false,
            message: 'Server xətası'
        });
    }
});

// GET /api/todos/:id - Tək todo al
router.get('/:id', async (req, res) => {
    try {
        const todo = await Todo.findOne({ 
            _id: req.params.id, 
            user: req.user._id 
        });

        if (!todo) {
            return res.status(404).json({
                success: false,
                message: 'Todo tapılmadı'
            });
        }

        res.json({
            success: true,
            message: 'Todo alındı',
            data: { todo }
        });

    } catch (error) {
        console.error('Get todo xətası:', error);
        res.status(500).json({
            success: false,
            message: 'Server xətası'
        });
    }
});

// POST /api/todos - Yeni todo yarat
router.post('/', [
    body('title')
        .trim()
        .isLength({ min: 1, max: 200 })
        .withMessage('Başlıq 1-200 simvol arasında olmalıdır'),
    body('description')
        .optional()
        .trim()
        .isLength({ max: 1000 })
        .withMessage('Təfərrüat ən çox 1000 simvol ola bilər'),
    body('date')
        .isISO8601()
        .withMessage('Düzgün tarix formatı daxil edin'),
    body('priority')
        .optional()
        .isIn(['low', 'medium', 'high'])
        .withMessage('Prioritet low, medium və ya high olmalıdır'),
    body('tags')
        .optional()
        .isArray()
        .withMessage('Tags array olmalıdır')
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

        const { title, description, date, tags, priority } = req.body;

        // Yeni todo yarat
        const todo = new Todo({
            title,
            description: description || '',
            date: new Date(date),
            tags: tags || [],
            priority: priority || 'medium',
            user: req.user._id
        });

        await todo.save();

        res.status(201).json({
            success: true,
            message: 'Todo uğurla yaradıldı',
            data: { todo }
        });

    } catch (error) {
        console.error('Create todo xətası:', error);
        res.status(500).json({
            success: false,
            message: 'Server xətası'
        });
    }
});

// PUT /api/todos/:id - Todo redaktə et
router.put('/:id', [
    body('title')
        .optional()
        .trim()
        .isLength({ min: 1, max: 200 })
        .withMessage('Başlıq 1-200 simvol arasında olmalıdır'),
    body('description')
        .optional()
        .trim()
        .isLength({ max: 1000 })
        .withMessage('Təfərrüat ən çox 1000 simvol ola bilər'),
    body('date')
        .optional()
        .isISO8601()
        .withMessage('Düzgün tarix formatı daxil edin'),
    body('priority')
        .optional()
        .isIn(['low', 'medium', 'high'])
        .withMessage('Prioritet low, medium və ya high olmalıdır'),
    body('tags')
        .optional()
        .isArray()
        .withMessage('Tags array olmalıdır'),
    body('completed')
        .optional()
        .isBoolean()
        .withMessage('Completed boolean olmalıdır')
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

        const { title, description, date, tags, priority, completed } = req.body;

        // Todo-nu tap və yoxla
        const todo = await Todo.findOne({ 
            _id: req.params.id, 
            user: req.user._id 
        });

        if (!todo) {
            return res.status(404).json({
                success: false,
                message: 'Todo tapılmadı'
            });
        }

        // Yenilə
        if (title !== undefined) todo.title = title;
        if (description !== undefined) todo.description = description;
        if (date !== undefined) todo.date = new Date(date);
        if (tags !== undefined) todo.tags = tags;
        if (priority !== undefined) todo.priority = priority;
        if (completed !== undefined) todo.completed = completed;

        await todo.save();

        res.json({
            success: true,
            message: 'Todo uğurla yeniləndi',
            data: { todo }
        });

    } catch (error) {
        console.error('Update todo xətası:', error);
        res.status(500).json({
            success: false,
            message: 'Server xətası'
        });
    }
});

// DELETE /api/todos/:id - Todo sil
router.delete('/:id', async (req, res) => {
    try {
        const todo = await Todo.findOneAndDelete({ 
            _id: req.params.id, 
            user: req.user._id 
        });

        if (!todo) {
            return res.status(404).json({
                success: false,
                message: 'Todo tapılmadı'
            });
        }

        res.json({
            success: true,
            message: 'Todo uğurla silindi'
        });

    } catch (error) {
        console.error('Delete todo xətası:', error);
        res.status(500).json({
            success: false,
            message: 'Server xətası'
        });
    }
});

// PATCH /api/todos/:id/toggle - Todo-nu tamamla/geri qaytar
router.patch('/:id/toggle', async (req, res) => {
    try {
        const todo = await Todo.findOne({ 
            _id: req.params.id, 
            user: req.user._id 
        });

        if (!todo) {
            return res.status(404).json({
                success: false,
                message: 'Todo tapılmadı'
            });
        }

        todo.completed = !todo.completed;
        await todo.save();

        res.json({
            success: true,
            message: `Todo ${todo.completed ? 'tamamlandı' : 'geri qaytarıldı'}`,
            data: { todo }
        });

    } catch (error) {
        console.error('Toggle todo xətası:', error);
        res.status(500).json({
            success: false,
            message: 'Server xətası'
        });
    }
});

module.exports = router;
