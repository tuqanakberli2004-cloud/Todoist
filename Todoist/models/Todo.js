const mongoose = require('mongoose');

const todoSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Tapşırıq başlığı tələb olunur'],
        trim: true,
        minlength: [1, 'Başlıq boş ola bilməz'],
        maxlength: [200, 'Başlıq ən çox 200 simvol ola bilər']
    },
    description: {
        type: String,
        trim: true,
        maxlength: [1000, 'Təfərrüat ən çox 1000 simvol ola bilər'],
        default: ''
    },
    date: {
        type: Date,
        required: [true, 'Tarix tələb olunur']
    },
    tags: [{
        type: String,
        trim: true,
        maxlength: [20, 'Hər tag ən çox 20 simvol ola bilər']
    }],
    priority: {
        type: String,
        enum: ['low', 'medium', 'high'],
        default: 'medium'
    },
    completed: {
        type: Boolean,
        default: false
    },
    completedAt: {
        type: Date,
        default: null
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'İstifadəçi ID tələb olunur']
    }
}, {
    timestamps: true, // createdAt və updatedAt avtomatik yaradılacaq
    toJSON: { 
        transform: function(doc, ret) {
            ret.id = ret._id;
            delete ret._id;
            delete ret.__v;
            return ret;
        }
    }
});

// İstifadəçiyə görə index
todoSchema.index({ user: 1, createdAt: -1 });
todoSchema.index({ user: 1, date: 1 });
todoSchema.index({ user: 1, completed: 1 });

// Tamamlanma tarixini avtomatik təyin et
todoSchema.pre('save', function(next) {
    if (this.isModified('completed') && this.completed && !this.completedAt) {
        this.completedAt = new Date();
    } else if (this.isModified('completed') && !this.completed) {
        this.completedAt = null;
    }
    next();
});

module.exports = mongoose.model('Todo', todoSchema);
