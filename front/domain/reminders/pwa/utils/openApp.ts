type AppWindow = { focus: () => Promise<unknown>; navigate: (url: string) => Promise<unknown> };

// The service worker's `clients`, reduced to what opening the app needs.
type AppClients = {
  matchAll: (options: {
    type: 'window';
    includeUncontrolled: boolean;
  }) => Promise<readonly AppWindow[]>;
  openWindow: (url: string) => Promise<unknown>;
};

// Focuses an already-open tab (navigating it to the path) or opens a new one.
export const openApp = async (path: string, origin: string, clients: AppClients): Promise<void> => {
  const target = new URL(path, origin).href;
  const windows = await clients.matchAll({
    type: 'window',
    includeUncontrolled: true,
  });
  const open = windows[0];
  if (open !== undefined) {
    await open.focus();
    await open.navigate(target).catch(() => undefined);
    return;
  }
  await clients.openWindow(target);
};
