import express from "express";
import createDashboardRoutes from "./dashboardRoutes.js";
import createResourcesRoutes from "./resourcesRoutes.js";
import createJobRoutes from "./jobRoutes.js";
import createForumRoutes from "./forumRoutes.js";
import createPricingRoutes from "./pricingRoutes.js";
import { createCrudRoutes } from "../utils/crudFactory.js";

export default function createApiRouter(io) {

  const router = express.Router();

  // Base API test route
  router.get("/", (req, res) => {
    res.json({ message: "API working" });
  });

  // Feature routes
  router.use("/dashboard", createDashboardRoutes(io));
  router.use("/resources", createResourcesRoutes(io));
  router.use("/jobs", createJobRoutes(io));
  router.use("/forum_posts", createForumRoutes(io));
  router.use("/pricing", createPricingRoutes(io));

  // Generic CRUD routes
  router.use("/platform_updates", createCrudRoutes("platform_updates", io));
  router.use("/activities", createCrudRoutes("activities", io));
  router.use("/chats", createCrudRoutes("chats", io));
  router.use("/feedback", createCrudRoutes("feedback", io));

  return router;
}