import type { Request, Response } from "express";
import type { ApiSuccess } from "../../../common/types/http.js";
import { analyticsService } from "../services/analytics.service.js";
import type { AnalyticsOverviewDTO } from "shared-types";

export const analyticsController = {
  overview: async (req: Request, res: Response<ApiSuccess<{ overview: AnalyticsOverviewDTO }>>): Promise<void> => {
    const { start, end } = req.query as { start?: string; end?: string };
    const overview = await analyticsService.getOverview(start, end);
    res.status(200).json({ success: true, data: { overview } });
  }
};
