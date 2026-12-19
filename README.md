# Medverse TypeScript SDK

A TypeScript client for the Medverse API. It works in Node 18 or later, with no dependencies.

## API Documentation

For the underlying REST API, endpoints and authentication, see the official documentation:

- API guide: https://docs.medverse.com/developers/api/
- Outbound webhooks: https://docs.medverse.com/developers/outbound-webhooks/

## Features

- Posts: Create posts, comments and nested responses, with tags, polls, AMAs, links and media. Vote and delete.
- Blog Articles: List and read published articles.
- Group Messages: Send a message to a group you belong to.
- Outbound Webhooks: Create, update and delete endpoints, read deliveries and rotate the secret.
- Account: Your username, your communities, and revoking the token.
- Error Handling: Non-success responses throw an error with the HTTP status and the raw response body.

## Medical Information

This SDK is for posts, articles, group messages and webhooks on Medverse. It does not give medical advice and does not read or store medical records.

- Do not send names, contact details, images or health information that could identify a patient.
- Do not use it for diagnosis, treatment, prescriptions or emergencies.
- What you publish must follow the laws and professional rules that apply to you.

## API Token

Create a token in your account settings, as shown in https://docs.medverse.com/developers/create-api-token/. The API needs an active paid membership. Keep the token on your server, never in a browser or an app.

## Installation

```bash
npm install medverse
```

## Quick Start

### Initialize the Client

```ts
import { createClient } from "medverse";

const client = createClient({ apiToken: process.env.MEDVERSE_API_TOKEN! });
```

### Create a Post

```ts
const post = await client.micropost.create({
  title: "New findings",
  body: "Our study is published.",
  tags: ["research"],
});
console.log(post.publicId, post.link);
```

### Comment, Vote and Delete

```ts
await client.micropost.create({ body: "Thank you all.", parentMicropostPublicId: post.publicId });
await client.micropost.vote(post.publicId);
await client.micropost.delete(post.publicId);
```

### Read the Blog

```ts
const published = await client.blog.list({ language: "EN", limit: 10 });
const article = await client.blog.get(published.list[0].slug);
```

### Receive Webhooks

```ts
const endpoint = await client.webhook.create({
  name: "My server",
  url: "https://example.com/webhooks",
  eventTypes: ["COMMENT_CREATED"],
});
console.log(endpoint.secret);
```

Store the secret when it is created. Later reads leave it out.

## Error Handling

```ts
import { MedverseApiError } from "medverse";

try {
  await client.account.me();
} catch (error) {
  if (error instanceof MedverseApiError) console.error(error.status, error.message, error.body);
}
```

`401` means the token is not valid, `402` means there is no active paid membership, `422` means a field is not accepted, and `429` means too many requests.

## Rate Limits

Each token may send 60 requests per minute.

## Tests

```bash
npm install
npm test
```

The tests use a local mock and send nothing to Medverse. Set `MEDVERSE_TEST_TOKEN` to also run one live test, which only reads your username.

## License

MIT
