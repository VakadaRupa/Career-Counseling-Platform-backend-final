import { createCrudRoutes } from '../utils/crudFactory.js';

export default function createForumRoutes(io) {
  return createCrudRoutes('forum_posts', io);
}
