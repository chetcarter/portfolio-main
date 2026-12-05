import {withSentryConfig} from '@sentry/nextjs/config';
import {SENTRY_ORG, SENTRY_PROJECT} from './sentry.shared.mjs';

// `output: 'export'` means there is no server runtime at all — every route is
// prerendered to static HTML and served by Hostinger. Sentry warns on every
// build that an instrumentation file is missing, but that file only ever runs
// server-side, so adding one here would be dead code. Silence the warning
// rather than satisfy it with a file that can never execute.
process.env.SENTRY_SUPPRESS_INSTRUMENTATION_FILE_WARNING ??= '1';

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
};

export default withSentryConfig(nextConfig, {
  // For all available options, see:
  // https://www.npmjs.com/package/@sentry/webpack-plugin#options

  org: SENTRY_ORG,

  project: SENTRY_PROJECT,

  // Only print logs for uploading source maps in CI
  silent: !process.env.CI,

  // For all available options, see:
  // https://docs.sentry.io/platforms/javascript/guides/nextjs/manual-setup/

  // Upload a larger set of source maps for prettier stack traces (increases build time)
  widenClientFileUpload: true,

  // Uncomment to route browser requests to Sentry through a Next.js rewrite to circumvent ad-blockers.
  // This can increase your server load as well as your hosting bill.
  // Note: Check that the configured route will not match with your Next.js middleware, otherwise reporting of client-
  // side errors will fail.
  // tunnelRoute: "/monitoring",

  // Automatically tree-shake Sentry logger statements to reduce bundle size.
  // (Was `disableLogger`, deprecated in favour of this nested form.)
  webpack: {
    treeshake: {
      removeDebugLogging: true,
    },
  },

  // `release.setCommits` is deliberately left unset. Commits are still
  // attached to each release, so Sentry can match `Fixes ISSUE-ID` trailers
  // and auto-resolve: when unset, SDK v11 defaults to automatic commit
  // association that logs and carries on if it fails. A deploy that is
  // otherwise healthy must not fail over release bookkeeping.
  //
  // An explicit `setCommits` would *lose* that safety. v11's CLI dropped the
  // `ignoreMissing`/`ignoreEmpty` toggles this block used to set, and only
  // the default carries the internal flag that makes failure non-fatal; with
  // an override, a failure skips release finalization and the deploy record.
  //
  // It still needs three things to line up: a SENTRY_AUTH_TOKEN at build time
  // (without it the plugin skips release creation entirely — which is why no
  // release existed for any commit after 2026-08-27), a non-shallow checkout
  // for history to walk, and the GitHub repository linked in Sentry's
  // integration settings.

  // `automaticVercelMonitors` was set here and is now deprecated. Rather than
  // move it to `webpack.automaticVercelMonitors`, it is dropped: it creates
  // Sentry cron monitors from Vercel Cron Jobs declared in vercel.json, and
  // this site deploys to Hostinger with no vercel.json and no cron jobs. It
  // was a no-op before the rename and would be a no-op after it.
});