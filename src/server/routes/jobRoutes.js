import express from 'express';
import { supabase } from '../utils/supabaseClient.js';
import { authenticateToken } from '../middleware/auth.js';

export default function createJobRoutes(io) {
  const router = express.Router();
  const tableName = 'jobs';

  // GET all jobs
  router.get('/', async (req, res) => {
    if (!supabase) return res.json([]);
    try {
      const { data, error } = await supabase.from(tableName).select('*').order('created_at', { ascending: false });
      if (error) throw error;
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // GET single job
  router.get('/:id', async (req, res) => {
    if (!supabase) return res.status(404).json({ error: 'Not found' });
    try {
      const { data, error } = await supabase.from(tableName).select('*').eq('id', req.params.id).single();
      if (error) throw error;
      if (!data) return res.status(404).json({ error: 'Job not found' });
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // POST create job
  router.post('/', authenticateToken, async (req, res) => {
    if (!supabase) return res.status(201).json({ id: Date.now(), ...req.body });
    try {
      const payload = { ...req.body };
      if (!payload.user_id && req.user && req.user.sub) {
        payload.user_id = req.user.sub;
      }

      const { data, error } = await supabase.from(tableName).insert([payload]).select();
      if (error) throw error;
      
      // Broadcast to all connected users
      if (io) io.emit(`${tableName}:created`, data[0]);
      
      res.status(201).json(data[0]);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // PUT update job
  router.put('/:id', authenticateToken, async (req, res) => {
    if (!supabase) return res.json({ id: req.params.id, ...req.body });
    try {
      const { data, error } = await supabase.from(tableName).update(req.body).eq('id', req.params.id).select();
      if (error) throw error;
      if (!data || data.length === 0) return res.status(404).json({ error: 'Job not found or unauthorized' });
      
      // Broadcast to all connected users
      if (io) io.emit(`${tableName}:updated`, data[0]);
      
      res.json(data[0]);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // DELETE job
  router.delete('/:id', authenticateToken, async (req, res) => {
    if (!supabase) return res.json({ message: 'Deleted successfully', deleted: { id: req.params.id } });
    try {
      const { data, error } = await supabase.from(tableName).delete().eq('id', req.params.id).select();
      if (error) throw error;
      if (!data || data.length === 0) return res.status(404).json({ error: 'Job not found or unauthorized' });
      
      // Broadcast to all connected users
      if (io) io.emit(`${tableName}:deleted`, { id: req.params.id });
      
      res.json({ message: 'Job deleted successfully', deleted: data[0] });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  return router;
}
