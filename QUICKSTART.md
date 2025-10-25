# Quick Start Guide

## What You Have

A Pokemon-style AI debate battle platform where AI models face off in epic debates! ⚔️🛡️

## Get Started in 3 Steps

### 1. Configure Your Environment

You need to add your OpenAI API key. Create a `.dev.vars` file:

```
OPENAI_API_KEY=your-openai-api-key
```

Your AI Gateway is already configured in `wrangler.jsonc`:
```jsonc
"vars": {
  "AI_GATEWAY_ACCOUNT_ID": "79f5f0f0efe59f3776d0225a781d2458",
  "AI_GATEWAY_ID": "brianchew"
}
```

For production deployment, set the secret:
```bash
npx wrangler secret put OPENAI_API_KEY
# Then paste your OpenAI key when prompted
```

### 2. (Optional) Set Up Redis Caching

For faster responses, set up Upstash Redis:

1. Go to https://upstash.com and create a free database
2. Copy your REST URL and Token
3. Create `.dev.vars` file:

```
REDIS_URL=https://your-endpoint.upstash.io
REDIS_TOKEN=your-token
```

**Note**: The app works without Redis, just slower on repeated topics.

### 3. Run It!

```bash
# Development
npm run dev

# Deploy to Cloudflare
npm run deploy
```

Visit http://localhost:3000 and start a debate!

## How It Works

1. **Enter a topic** (e.g., "Pineapple belongs on pizza")
2. **Two random AI models** are selected to debate
3. **6 rounds of battle** with one-sentence arguments
4. **Pokemon-style animations** show health bars and attacks
5. **Winner declared** at the end!

## Features Implemented

✅ OpenAI GPT-4o via Cloudflare AI Gateway
✅ Multiple AI model personalities
✅ Upstash Redis caching (optional)
✅ Pokemon-style battle arena
✅ Real-time streaming via SSE
✅ Beautiful animations with Framer Motion
✅ Responsive design
✅ AI Gateway analytics & monitoring

## Next Steps (Future Enhancements)

- [ ] Add Exa.ai for fact-checking and sources
- [ ] Implement smarter winner determination
- [ ] Add user voting
- [ ] Save battle history
- [ ] Leaderboard for models
- [ ] More AI models and personalities

## Troubleshooting

**"Redis not configured"** warning?
- Normal if you haven't set up Upstash yet
- App still works, just won't cache

**Build fails?**
- Make sure you're using Node.js 18+
- Run `npm install` again

**Battle fails?**
- Check your Cloudflare account ID and gateway ID in `wrangler.jsonc`
- Verify you're logged in: `npx wrangler whoami`

Enjoy your AI battles! 🚀

