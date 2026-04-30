import { getSessionCookieOptions } from "./_core/cookies";
import { COOKIE_NAME } from "@shared/const";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { analysisRouter } from "./routers/analysisRouter";
import { arbiterRouter } from "./routers/arbiterRouter";
import { reportRouter } from "./routers/reportRouter";
import { progressRouter } from "./routers/progressRouter";
import { debugRouter } from "./routers/debugRouter";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),
  analysis: analysisRouter,
  arbiter: arbiterRouter,
  report: reportRouter,
  progress: progressRouter,
  debug: debugRouter,
});

export type AppRouter = typeof appRouter;
