// This file configures the initialization of Sentry on the client.
// The added config here will be used whenever a users loads a page in their browser.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import { ORPCInstrumentation } from "@orpc/otel";
import * as Sentry from "@sentry/nextjs";
import {
  SentryPropagator,
  SentrySampler,
  SentrySpanProcessor,
  setupEventContextTrace,
  wrapContextManagerClass,
} from '@sentry/opentelemetry';
import { WebTracerProvider, StackContextManager } from '@opentelemetry/sdk-trace-web';
import { context, propagation, trace } from '@opentelemetry/api';
import { registerInstrumentations } from '@opentelemetry/instrumentation';

Sentry.init({
  dsn: "https://a799335d77f54f0ea2ea324f4abe1c0e@o4505045639495680.ingest.us.sentry.io/4505045639561216",

  // Add optional integrations for additional features
  integrations: [
    Sentry.replayIntegration(),
  ],

  // Define how likely traces are sampled. Adjust this value in production, or use tracesSampler for greater control.
  tracesSampleRate: 1,
  // Enable logs to be sent to Sentry
  enableLogs: true,

  // Define how likely Replay events are sampled.
  // This sets the sample rate to be 10%. You may want this to be 100% while
  // in development and sample at a lower rate in production
  replaysSessionSampleRate: 0.1,

  // Define how likely Replay events are sampled when an error occurs.
  replaysOnErrorSampleRate: 1.0,

  // Setting this option to true will print useful information to the console while you're setting up Sentry.
  debug: false,
});

const client = Sentry.getClient()!;
setupEventContextTrace(client);

const provider = new WebTracerProvider({
  sampler: new SentrySampler(client),
  spanProcessors: [
    new SentrySpanProcessor(),
  ]
});

const SentryContextManager = wrapContextManagerClass(StackContextManager);

trace.setGlobalTracerProvider(provider);
propagation.setGlobalPropagator(new SentryPropagator());
context.setGlobalContextManager(new SentryContextManager());

registerInstrumentations({
  instrumentations: [new ORPCInstrumentation()],
});

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;