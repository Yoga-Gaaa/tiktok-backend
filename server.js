const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const { spawn } = require('child_process');
const path = require('path');

const app = express();
app.use(express.json());
app.use(cors());
app.use(morgan('tiny'));

const limiter = rateLimit({ windowMs: 60 * 1000, max: 15 });
app.use(limiter);

// Lokasi file download (folder Unduhan di HP)
const downloadFolder = '/data/data/com.termux/files/home/storage/downloads';

// API untuk unduh video
app.post('/api/download', (req, res) => {
  const { url, format } = req.body;
  if (!url) return res.status(400).json({ error: 'URL tidak boleh kosong' });

  const args = format === 'audio'
    ? ['--extract-audio', '--audio-format', 'mp3', '-o', `${downloadFolder}/%(title)s.%(ext)s`, url]
    : ['-f', 'best', '-o', `${downloadFolder}/%(title)s.%(ext)s`, url];

  const ytdlp = spawn('yt-dlp', args);

  ytdlp.stderr.on('data', data => console.log(data.toString()));
  ytdlp.on('close', code => {
    if (code === 0) {
      res.json({ success: true, message: '✅ Download selesai! Cek folder Unduhan.' });
    } else {
      res.status(500).json({ error: 'Gagal mengunduh video' });
    }
  });
});

// Cek server hidup
app.get('/healthz', (_, res) => res.json({ ok: true }));

app.listen(3000, () => console.log('✅ Server aktif di http://127.0.0.1:3000'));
