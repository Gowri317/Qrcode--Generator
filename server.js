import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MySQL connection config
const db = await mysql.createConnection({
  host: 'localhost',
  user: 'your_mysql_user',       // e.g., root
  password: 'your_mysql_password',
  database: 'qrcode_db'
});

console.log('✅ Connected to MySQL');

// Save QR code to DB
app.post('/qrcode-api/save_qr.php', async (req, res) => {
  const { data, size, img_url } = req.body;

  if (!data || !size || !img_url) {
    return res.status(400).json({ error: 'Missing data, size, or img_url' });
  }

  try {
    const [result] = await db.execute(
      'INSERT INTO qr_codes (data, size, img_url) VALUES (?, ?, ?)',
      [data, size, img_url]
    );

    res.status(201).json({ message: 'QR code saved successfully', id: result.insertId });
  } catch (error) {
    console.error('❌ Error saving QR code:', error);
    res.status(500).json({ error: 'Failed to save QR code' });
  }
});

// List QR codes
app.get('/qrcode-api/list_qr.php', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM qr_codes ORDER BY created_at DESC');
    res.json(rows);
  } catch (error) {
    console.error('❌ Error listing QR codes:', error);
    res.status(500).json({ error: 'Failed to fetch QR codes' });
  }
});

// Delete QR code
app.delete('/qrcode-api/delete_qr.php', async (req, res) => {
  const { id } = req.query;

  if (!id) return res.status(400).json({ error: 'ID is required' });

  try {
    await db.execute('DELETE FROM qr_codes WHERE id = ?', [id]);
    res.json({ message: 'QR code deleted successfully' });
  } catch (error) {
    console.error('❌ Error deleting QR code:', error);
    res.status(500).json({ error: 'Failed to delete QR code' });
  }
});

// Health check
app.get('/', (req, res) => {
  res.send('✅ QR Code Backend is running!');
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
