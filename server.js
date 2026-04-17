// BUG 06 FIXED — dotenv loaded; PORT and DATABASE_URL read from environment
require('dotenv').config(); 

const express = require('express');
// BUG 05 FIXED — cors package imported
const cors = require('cors');           
const userRouter = require('./src/user.controller');
const errorHandler = require('./src/middleware/errorHandler');

const app = express();
app.use(express.json());

// BUG 05 FIXED — cors() middleware registered before routes.
// Restricts CORS to the specific domain defined in .env
app.use(cors({ origin: process.env.FRONTEND_ORIGIN }));

app.use('/users', userRouter);

// Error handler must remain last
app.use(errorHandler);

// BUG 06 FIXED — PORT read from .env; fallback to 3000 for local dev
// DATABASE_URL is read automatically by Prisma from process.env
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

module.exports = app;