import { createCrudRoutes } from '../utils/crudFactory.js';

export default function createPricingRoutes(io) {
  return createCrudRoutes('pricing_plans', io);
}
