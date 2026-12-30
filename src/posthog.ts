import posthog from 'posthog-js/dist/module.full.no-external';

const posthogKey = import.meta.env.VITE_POSTHOG_KEY;
const posthogHost = import.meta.env.VITE_POSTHOG_HOST;
const isPostHogConfigured = Boolean(posthogKey && posthogHost);

if (!isPostHogConfigured) {
  if (import.meta.env.DEV) {
    const missingVariable = posthogKey ? 'VITE_POSTHOG_HOST' : 'VITE_POSTHOG_KEY';
    throw new Error(`${missingVariable} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missingVariable} is configured`);
  }
} else {
  posthog.init(posthogKey, {
    api_host: posthogHost,
    defaults: '2026-08-30',
    logs: {
      serviceName: 'file-converter-pro-renderer',
      environment: import.meta.env.MODE,
    },
    capture_exceptions: {
      capture_unhandled_errors: true,
      capture_unhandled_rejections: true,
      capture_console_errors: false,
    },
  });
}

export const capturePostHogEvent = (eventName: string, properties: Record<string, unknown>) => {
  if (isPostHogConfigured) posthog.capture(eventName, properties);
};

export const posthogLogger = {
  info: (message: string, attributes: Record<string, string | number | boolean>) => {
    if (isPostHogConfigured) posthog.logger.info(message, attributes);
  },
};

export default posthog;
