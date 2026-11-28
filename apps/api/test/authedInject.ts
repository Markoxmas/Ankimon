import type { FastifyInstance, InjectOptions } from "fastify";

export function bindAuthedInject(
  app: FastifyInstance,
  sessionToken: string,
): (options: InjectOptions) => ReturnType<FastifyInstance["inject"]> {
  return (options) => {
    const opts =
      typeof options === "string" ? ({ url: options } as InjectOptions) : options;
  const headers = { ...(opts.headers ?? {}) };
  const cookie = `ankimon_session=${sessionToken}`;
  const merged = headers.cookie ? `${headers.cookie}; ${cookie}` : cookie;
    return app.inject({
      ...opts,
      headers: { ...headers, cookie: merged },
    });
  };
}