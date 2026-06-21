const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());

const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        cb(null, Date.now() + Math.floor(Math.random()*1000) + ext);
    }
});
const upload = multer({ storage });
app.use('/uploads', express.static(uploadDir));

const db = new sqlite3.Database('./campus_wiki.db');

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS resources (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, zone_type TEXT, course_name TEXT, file_format TEXT, file_url TEXT, original_name TEXT, avg_rating REAL DEFAULT 0.0)`);
    db.run(`CREATE TABLE IF NOT EXISTS forum_posts (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, content TEXT, nickname TEXT, avatar TEXT, images TEXT, create_time DATETIME DEFAULT (datetime('now', 'localtime')))`);
    db.run(`CREATE TABLE IF NOT EXISTS post_replies (id INTEGER PRIMARY KEY AUTOINCREMENT, post_id INTEGER, nickname TEXT, content TEXT, create_time DATETIME DEFAULT (datetime('now', 'localtime')))`);
    db.run(`CREATE TABLE IF NOT EXISTS downloads (id INTEGER PRIMARY KEY AUTOINCREMENT, resource_id INTEGER, title TEXT, download_time DATETIME DEFAULT (datetime('now', 'localtime')))`);
    db.run(`CREATE TABLE IF NOT EXISTS reviews (id INTEGER PRIMARY KEY AUTOINCREMENT, resource_id INTEGER, rating INTEGER, comment TEXT, nickname TEXT, avatar TEXT, create_time DATETIME DEFAULT (datetime('now', 'localtime')))`);
});

// 🌟 核心升级：搜索接口现在支持可选的 zone 过滤条件了
app.get('/api/search', (req, res) => {
    const { keyword, zone } = req.query;
    let sql = 'SELECT * FROM resources WHERE 1=1';
    let params = [];
    
    // 如果前端传了 zone，就加上专区限制
    if (zone) { 
        sql += ' AND zone_type = ?'; 
        params.push(zone); 
    }
    // 处理关键字模糊匹配
    if (keyword) { 
        sql += ' AND (title LIKE ? OR course_name LIKE ?)'; 
        params.push(`%${keyword}%`, `%${keyword}%`); 
    }
    
    sql += ' ORDER BY id DESC';
    db.all(sql, params, (err, rows) => res.json({ success: true, data: rows }));
});

app.get('/api/resources', (req, res) => {
    const { zone } = req.query;
    let sql = 'SELECT * FROM resources WHERE 1=1';
    let params = [];
    if (zone && zone !== '全部资料') { sql += ' AND zone_type = ?'; params.push(zone); }
    sql += ' ORDER BY id DESC';
    db.all(sql, params, (err, rows) => res.json({ success: true, data: rows }));
});

app.get('/api/my_published', (req, res) => {
    db.all('SELECT * FROM resources ORDER BY id DESC LIMIT 10', [], (err, rows) => res.json({ success: true, data: rows }));
});

app.post('/api/resources', upload.single('file'), (req, res) => {
    const { title, zone_type, course_name, file_format, original_name } = req.body;
    const file_url = `/uploads/${req.file.filename}`;
    db.run(`INSERT INTO resources (title, zone_type, course_name, file_format, file_url, original_name) VALUES (?,?,?,?,?,?)`,
           [title, zone_type, course_name, file_format, file_url, original_name], () => res.json({ success: true }));
});

app.get('/api/download/:id', (req, res) => {
    db.get('SELECT * FROM resources WHERE id = ?', [req.params.id], (err, row) => {
        if (!row) return res.status(404).send('资源不存在');
        const filePath = path.join(__dirname, row.file_url);
        fs.existsSync(filePath) ? res.download(filePath, row.original_name) : res.status(404).send('文件丢失');
    });
});

app.post('/api/record_download', (req, res) => {
    const { resource_id, title } = req.body;
    db.run(`INSERT INTO downloads (resource_id, title) VALUES (?, ?)`, [resource_id, title], () => res.json({ success: true }));
});
app.get('/api/my_downloads', (req, res) => {
    db.all(`SELECT * FROM downloads ORDER BY id DESC`, [], (err, rows) => res.json({ success: true, data: rows }));
});
app.post('/api/upload_image', upload.single('file'), (req, res) => {
    res.json({ success: true, url: `/uploads/${req.file.filename}` });
});

app.post('/api/posts', (req, res) => {
    const { title, content, nickname, avatar, images } = req.body;
    db.run(`INSERT INTO forum_posts (title, content, nickname, avatar, images) VALUES (?, ?, ?, ?, ?)`, 
           [title, content, nickname, avatar, JSON.stringify(images || [])], () => res.json({ success: true }));
});

app.get('/api/posts', (req, res) => {
    db.all('SELECT * FROM forum_posts ORDER BY id DESC', [], (err, posts) => {
        db.all('SELECT * FROM post_replies ORDER BY id ASC', [], (err, replies) => {
            const data = posts.map(p => {
                const postReplies = replies.filter(r => r.post_id === p.id);
                return { ...p, images: JSON.parse(p.images || '[]'), replies: postReplies };
            });
            res.json({ success: true, data });
        });
    });
});

app.post('/api/post_replies', (req, res) => {
    const { post_id, content, nickname } = req.body;
    db.run(`INSERT INTO post_replies (post_id, content, nickname) VALUES (?, ?, ?)`, 
           [post_id, content, nickname], () => res.json({ success: true }));
});
app.get('/api/reviews/:resource_id', (req, res) => {
    db.all('SELECT * FROM reviews WHERE resource_id = ? ORDER BY id DESC', [req.params.resource_id], (err, rows) => res.json({ success: true, data: rows }));
});
app.post('/api/reviews', (req, res) => {
    const { resource_id, rating, comment, nickname, avatar } = req.body;
    db.serialize(() => {
        db.run(`INSERT INTO reviews (resource_id, rating, comment, nickname, avatar) VALUES (?, ?, ?, ?, ?)`, 
               [resource_id, rating, comment, nickname, avatar]);
        db.get(`SELECT AVG(rating) as avgRating FROM reviews WHERE resource_id = ? AND rating > 0`, [resource_id], (err, row) => {
            const newAvg = row.avgRating ? row.avgRating.toFixed(1) : 0;
            db.run(`UPDATE resources SET avg_rating = ? WHERE id = ?`, [newAvg, resource_id]);
            res.json({ success: true, new_avg_rating: newAvg });
        });
    });
});

app.listen(3000, () => console.log(`🚀 后端已启动！搜索隔离生效！`));