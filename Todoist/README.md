# Todoist-klon Backend API

Bu layihə Todoist-klon saytı üçün Node.js + Express + MongoDB backend API-sidir.

## 🚀 Xüsusiyyətlər

- **İstifadəçi Qeydiyyatı və Girişi**: JWT token ilə təhlükəsiz authentication
- **Tapşırıq İdarəetməsi**: CRUD əməliyyatları (yaratma, oxuma, yeniləmə, silmə)
- **Təhlükəsizlik**: bcrypt ilə şifrə hash-ləmə, JWT token authentication
- **MongoDB**: Mongoose ODM ilə məlumat bazası inteqrasiyası
- **CORS**: Cross-origin resource sharing dəstəyi
- **Validation**: express-validator ilə məlumat yoxlaması

## 📁 Layihə Strukturu

```
todoist-backend/
├── server.js              # Əsas server faylı
├── package.json           # Dependencies və scripts
├── models/
│   ├── User.js           # İstifadəçi modeli
│   └── Todo.js           # Tapşırıq modeli
├── routes/
│   ├── auth.js           # Authentication routes
│   └── todos.js          # Tapşırıq routes
├── middleware/
│   └── auth.js           # JWT authentication middleware
└── README.md             # Bu fayl
```

## 🛠 Quraşdırma

### 1. Dependencies quraşdır

```bash
npm install
```

### 2. Environment dəyişənləri

`.env` faylı yaradın və aşağıdakı dəyişənləri təyin edin:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/todoist

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_change_this_in_production
JWT_EXPIRE=7d

# CORS Configuration
CORS_ORIGIN=http://localhost:3000
```

### 3. MongoDB quraşdır

MongoDB-ni quraşdırın və işə salın:

```bash
# Windows
mongod

# macOS/Linux
sudo systemctl start mongod
```

### 4. Server-i işə sal

```bash
# Development mode (nodemon ilə)
npm run dev

# Production mode
npm start
```

Server `http://localhost:5000` ünvanında işləyəcək.

## 📚 API Endpoints

### Authentication

#### POST /api/auth/register
İstifadəçi qeydiyyatı

**Request Body:**
```json
{
  "name": "İstifadəçi Adı",
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "İstifadəçi uğurla yaradıldı",
  "data": {
    "user": {
      "id": "user_id",
      "name": "İstifadəçi Adı",
      "email": "user@example.com",
      "createdAt": "2024-01-01T00:00:00.000Z"
    },
    "token": "jwt_token_here"
  }
}
```

#### POST /api/auth/login
İstifadəçi girişi

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

#### GET /api/auth/me
Cari istifadəçi məlumatları (Token tələb olunur)

**Headers:**
```
Authorization: Bearer jwt_token_here
```

### Todos

Bütün todo endpoint-ləri authentication tələb edir.

#### GET /api/todos
İstifadəçinin bütün todo-larını al

**Query Parameters:**
- `page` (optional): Səhifə nömrəsi (default: 1)
- `limit` (optional): Hər səhifədə element sayı (default: 20)
- `completed` (optional): Tamamlanma statusu (true/false)
- `priority` (optional): Prioritet (low/medium/high)
- `date_from` (optional): Başlanğıc tarixi
- `date_to` (optional): Bitmə tarixi

#### POST /api/todos
Yeni todo yarat

**Request Body:**
```json
{
  "title": "Tapşırıq başlığı",
  "description": "Təfərrüat (optional)",
  "date": "2024-01-01T00:00:00.000Z",
  "tags": ["tag1", "tag2"],
  "priority": "medium"
}
```

#### GET /api/todos/:id
Tək todo al

#### PUT /api/todos/:id
Todo redaktə et

#### DELETE /api/todos/:id
Todo sil

#### PATCH /api/todos/:id/toggle
Todo-nu tamamla/geri qaytar

## 🔧 Frontend İnteqrasiyası

Frontend-də API istifadəsi üçün nümunə:

```javascript
// Login
const response = await fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'password123'
  })
});

const data = await response.json();
if (data.success) {
  localStorage.setItem('token', data.data.token);
  localStorage.setItem('user', JSON.stringify(data.data.user));
}

// Todo əlavə et
const addTodo = async (todo) => {
  const token = localStorage.getItem('token');
  const response = await fetch('http://localhost:5000/api/todos', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(todo)
  });
  return await response.json();
};
```

## 🛡 Təhlükəsizlik

- Şifrələr bcrypt ilə hash-lənir
- JWT token-lar 7 gün etibarlıdır
- CORS konfiqurasiyası
- Input validation
- Error handling

## 📝 Dependencies

- **express**: Web framework
- **mongoose**: MongoDB ODM
- **bcryptjs**: Şifrə hash-ləmə
- **jsonwebtoken**: JWT token yaradılması
- **cors**: Cross-origin resource sharing
- **dotenv**: Environment dəyişənləri
- **body-parser**: Request body parsing
- **express-validator**: Input validation

## 🚀 Production Deployment

1. `.env` faylında production dəyərlərini təyin edin
2. `JWT_SECRET`-i güclü bir dəyərlə dəyişdirin
3. MongoDB connection string-ini production server-ə uyğunlaşdırın
4. `NODE_ENV=production` təyin edin
5. `npm start` ilə server-i işə salın

## 📞 Dəstək

Hər hansı sualınız varsa, issue yaradın və ya pull request göndərin.

## 📄 Lisenziya

MIT License
