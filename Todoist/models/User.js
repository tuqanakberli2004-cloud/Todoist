const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Ad tələb olunur'],
        trim: true,
        minlength: [2, 'Ad ən azı 2 simvol olmalıdır'],
        maxlength: [50, 'Ad ən çox 50 simvol ola bilər']
    },
    email: {
        type: String,
        required: [true, 'Email tələb olunur'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            'Düzgün email formatı daxil edin'
        ]
    },
    password: {
        type: String,
        required: [true, 'Şifrə tələb olunur'],
        minlength: [6, 'Şifrə ən azı 6 simvol olmalıdır'],
        select: false // Varsayılan olaraq password qaytarılmasın
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true, // createdAt və updatedAt avtomatik yaradılacaq
    toJSON: { 
        transform: function(doc, ret) {
            delete ret.password; // JSON-a çevirərkən password-u sil
            return ret;
        }
    }
});

// Password-u hash etmək üçün middleware
userSchema.pre('save', async function(next) {
    // Əgər password dəyişməyibsə, hash etmə
    if (!this.isModified('password')) return next();
    
    try {
        // Password-u hash et
        const salt = await bcrypt.genSalt(12);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// Password-u yoxlamaq üçün metod
userSchema.methods.comparePassword = async function(candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

// Email-unikliyini yoxlamaq üçün index
userSchema.index({ email: 1 });

module.exports = mongoose.model('User', userSchema);
