import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes';
import templatesRoutes from './routes/templates.routes';
import friendsRoutes from './routes/friends.routes';


const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'API działa!' });
});

app.use('/api/auth', authRoutes);
app.use('/api/templates', templatesRoutes);
app.use('/api/friends', friendsRoutes);

export default app;