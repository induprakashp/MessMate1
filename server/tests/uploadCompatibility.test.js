const express = require('express');
const request = require('supertest');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { uploadSingleImage } = require('../middleware/uploadMiddleware');

const app = express();

app.post('/upload', uploadSingleImage, (req, res) => {
  res.status(201).json({
    mimetype: req.file.mimetype,
    size: req.file.size,
    bufferLength: req.file.buffer.length,
  });
});

app.use((err, req, res, next) => {
  res.status(err.statusCode || 500).json({ message: err.message });
});

test('Multer accepts an allowed image into memory storage', async () => {
  const image = Buffer.from('test image data');
  const response = await request(app)
    .post('/upload')
    .attach('image', image, { filename: 'sample.png', contentType: 'image/png' });

  assert.equal(response.status, 201);
  assert.deepEqual(response.body, {
    mimetype: 'image/png',
    size: image.length,
    bufferLength: image.length,
  });
});

test('Multer rejects unsupported upload types', async () => {
  const response = await request(app)
    .post('/upload')
    .attach('image', Buffer.from('not an image'), {
      filename: 'sample.txt',
      contentType: 'text/plain',
    });

  assert.equal(response.status, 400);
  assert.match(response.body.message, /Only JPG, JPEG, PNG, and WEBP images are allowed/);
});
