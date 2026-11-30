import { LOCAL_BACK_PORT } from '../constants';
import { isLocalHost } from '../utils/isLocalHost';

// Baked in at build for a public deploy; local/LAN access rewrites it so the
// app follows the page's own host and the auth cookie matches the origin.
export const useDynamicHost = (): { build: () => void } => {
  const resolveBackOrigin = (): string => {
    const { origin, protocol, hostname } = window.location;
    const sharesPageOrigin = useRuntimeConfig().public.apiSameOrigin;
    return sharesPageOrigin ? origin : `${protocol}//${hostname}:${LOCAL_BACK_PORT}`;
  };

  const setRestApiBaseUrl = (back: string): void => {
    useRuntimeConfig().public.apiBase = back;
  };

  const setGraphqlApiBaseUrl = (back: string): void => useGqlHost(`${back}/graphql`);

  const build = (): void => {
    if (!isLocalHost(window.location.hostname)) {
      return;
    }
    const backOrigin = resolveBackOrigin();
    setRestApiBaseUrl(backOrigin);
    setGraphqlApiBaseUrl(backOrigin);
  };

  return { build };
};
