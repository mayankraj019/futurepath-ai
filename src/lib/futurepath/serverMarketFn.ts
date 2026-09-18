/**
 * FuturePath AI — Server Function RPC for Dynamic Market Intelligence
 *
 * Secure server-side boundary guaranteeing API secrets never leak to the client bundle.
 */

import { createServerFn } from "@tanstack/react-start";
import {
  fetchLiveMarketIntelligence,
  fetchDynamicRecommendations,
  type DynamicMarketIntelligence,
  type DynamicRecommendation,
} from "./geminiMarketService";
import type { Profile } from "./recommendationEngine";

export const getDynamicMarketInsights = createServerFn({ method: "POST" })
  .validator((input: { careerId: string; location: string; profile: Profile }) => input)
  .handler(async ({ data }): Promise<DynamicMarketIntelligence> => {
    return await fetchLiveMarketIntelligence(data.careerId, data.location, data.profile);
  });

export const getDynamicRecommendations = createServerFn({ method: "POST" })
  .validator((input: { profile: Profile; location: string }) => input)
  .handler(async ({ data }): Promise<DynamicRecommendation[]> => {
    return await fetchDynamicRecommendations(data.profile, data.location);
  });
