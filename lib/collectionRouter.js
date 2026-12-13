import express from "express";
import { rateLimit } from "express-rate-limit";
import { supabase } from "./supabaseClient.js";
import { requireAdmin } from "../middleware/requireAdmin.js";

export function makeCollectionRouter({
  table,
  mapFromDb,
  mapToDb,
  validateItem,
  maxItems = 500,
}) {
  const router = express.Router();

  const writeLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many updates. Try again later." },
  });

  router.get("/", async (req, res) => {
    const { data, error } = await supabase
      .from(table)
      .select("*")
      .order("sort_order", { ascending: true });

    if (error) {
      console.error(`[${table}] GET failed:`, error.message);
      return res.status(500).json({ error: `Failed to load ${table}` });
    }

    res.json(data.map(mapFromDb));
  });

  router.put("/", writeLimiter, requireAdmin, async (req, res) => {
    const items = req.body;

    if (!Array.isArray(items)) {
      return res.status(400).json({ error: "Request body must be an array" });
    }

    if (items.length > maxItems) {
      return res
        .status(400)
        .json({ error: `Too many items (max ${maxItems})` });
    }

    for (const [index, item] of items.entries()) {
      const validationError = validateItem(item);

      if (validationError) {
        return res
          .status(400)
          .json({ error: `Item ${index}: ${validationError}` });
      }
    }

    const rows = items.map((item, index) => mapToDb(item, index));

    const { error: deleteError } = await supabase
      .from(table)
      .delete()
      .gte("row_id", 0);

    if (deleteError) {
      console.error(`[${table}] delete failed:`, deleteError.message);
      return res.status(500).json({ error: `Failed to update ${table}` });
    }

    if (rows.length > 0) {
      const { error: insertError } = await supabase.from(table).insert(rows);

      if (insertError) {
        console.error(`[${table}] insert failed:`, insertError.message);
        return res.status(500).json({ error: `Failed to update ${table}` });
      }
    }

    res.json({ success: true, count: rows.length });
  });

  return router;
}