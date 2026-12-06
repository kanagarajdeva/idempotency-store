# idempotency-store

A zero-dependency, in-memory idempotency store to prevent duplicate webhook processing.

## Why use this?
When payment providers (like Stripe) send a webhook, they sometimes send it more than once due to network issues. If you process the same event twice, you might charge a user twice or ship a product twice.

This package solves that by remembering the unique Event ID.

## Install

```bash
npm install idempotency-store
