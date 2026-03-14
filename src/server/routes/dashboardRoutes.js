import express from 'express';
import { supabase } from "../utils/supabaseClient.js" // single import
// remove duplicate: import { supabase } from '../utils/supabaseClient.js';

export default function createDashboardRoutes(io) {
  const router = express.Router();

  // =========================
  // STATS ENDPOINT
  // =========================
  router.get('/stats', async (req, res) => {
    try {
      // Count applications
      const { count: appCount } = await supabase
        .from('applications')
        .select('*', { count: 'exact' });

      // Count upcoming counseling sessions
      const { data: counselingData } = await supabase
        .from('counseling')
        .select('*')
        .order('date', { ascending: true })
        .limit(1);

      // Skill score (example: from user profile)
      const { data: userData } = await supabase
        .from('profiles')
        .select('skill_score')
        .eq('id', req.user?.id) // make sure authentication is handled
        .single();

      res.json({
        applications: { value: appCount, change: '+2 this week' },
        counseling: { value: counselingData.length, next: counselingData[0]?.date || 'N/A' },
        skillScore: { value: userData?.skill_score || 0, change: '+5%' },
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to fetch stats' });
    }
  });

  // =========================
  // DASHBOARD MAIN DATA
  // =========================
  router.get('/', async (req, res) => {
    try {
      const { data: updates, error: updatesError } = await supabase
        .from('platform_updates')
        .select('*')
        .order('created_at', { ascending: false });

      const { data: activities, error: activitiesError } = await supabase
        .from('activities')
        .select('*')
        .order('created_at', { ascending: false });

      if (updatesError) throw updatesError;
      if (activitiesError) throw activitiesError;

      res.json({
        platform_updates: updates,
        activities,
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // =========================
  // PLATFORM UPDATES CRUD
  // =========================
  router.get('/platform_updates', async (req, res) => {
    const { data, error } = await supabase
      .from('platform_updates')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) return res.status(500).json({ error });
    res.json(data);
  });

  router.post('/platform_updates', async (req, res) => {
    const { title, description, user_id } = req.body;
    const { data, error } = await supabase
      .from('platform_updates')
      .insert([{ title, description, user_id }])
      .select();
    if (error) return res.status(500).json({ error });
    io.emit('platform_update_created', data[0]);
    res.json(data[0]);
  });

  router.put('/platform_updates/:id', async (req, res) => {
    const { id } = req.params;
    const { data, error } = await supabase
      .from('platform_updates')
      .update(req.body)
      .eq('id', id)
      .select();
    if (error) return res.status(500).json({ error });
    io.emit('platform_update_updated', data[0]);
    res.json(data[0]);
  });

  router.delete('/platform_updates/:id', async (req, res) => {
    const { id } = req.params;
    const { error } = await supabase
      .from('platform_updates')
      .delete()
      .eq('id', id);
    if (error) return res.status(500).json({ error });
    io.emit('platform_update_deleted', id);
    res.json({ success: true });
  });

  // =========================
  // ACTIVITIES CRUD
  // =========================
  router.get('/activities', async (req, res) => {
    const { data, error } = await supabase
      .from('activities')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) return res.status(500).json({ error });
    res.json(data);
  });

  router.post('/activities', async (req, res) => {
    const { title, type, user_id } = req.body;
    const { data, error } = await supabase
      .from('activities')
      .insert([{ title, type, user_id }])
      .select();
    if (error) return res.status(500).json({ error });
    io.emit('activity_created', data[0]);
    res.json(data[0]);
  });

  router.put('/activities/:id', async (req, res) => {
    const { id } = req.params;
    const { data, error } = await supabase
      .from('activities')
      .update(req.body)
      .eq('id', id)
      .select();
    if (error) return res.status(500).json({ error });
    io.emit('activity_updated', data[0]);
    res.json(data[0]);
  });

  router.delete('/activities/:id', async (req, res) => {
    const { id } = req.params;
    const { error } = await supabase
      .from('activities')
      .delete()
      .eq('id', id);
    if (error) return res.status(500).json({ error });
    io.emit('activity_deleted', id);
    res.json({ success: true });
  });

  return router;
}