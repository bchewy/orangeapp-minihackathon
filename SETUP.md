# AI Debate Battle Platform - Setup Guide

A Pokemon-style AI debate platform where multiple Cloudflare AI models battle in real-time debates!

## Features

- 🤖 Multiple AI models battling with distinct personalities
- ⚔️ Pokemon-style split-screen battle arena
- ⚡ Redis caching for fast responses
- 🎮 Real-time streaming debates via SSE
- 🎨 Beautiful animations with Framer Motion
- 🚀 Deployed on Cloudflare Workers

## Prerequisites

1. **OpenAI Account**
   - Get an API key from https://platform.openai.com
   - You'll use this through Cloudflare AI Gateway

2. **Cloudflare AI Gateway** (Already configured!)
   - Account ID: `79f5f0f0efe59f3776d0225a781d2458`
   - Gateway ID: `brianchew`
   - Add your OpenAI key to the gateway in Cloudflare dashboard

3. **Upstash Redis Account** (Optional, for caching)
   - Sign up at https://upstash.com
   - Create a new Redis database
   - Get your REST API URL and Token from the dashboard

## Configuration

### 1. Set Your OpenAI API Key

For local development, create `.dev.vars`:

```
OPENAI_API_KEY=your-openai-api-key
```

For production, set it via wrangler:

```bash
npx wrangler secret put OPENAI_API_KEY
# Then paste your OpenAI API key when prompted
```

### 2. Set Upstash Redis Secrets (Optional)

For local development, create `.dev.vars`:

```
REDIS_URL=https://your-redis-endpoint.upstash.io
REDIS_TOKEN=your-upstash-token
```

For production, set them via wrangler:

```bash
npx wrangler secret put REDIS_URL
# Then paste your Upstash REST URL when prompted

npx wrangler secret put REDIS_TOKEN
# Then paste your Upstash token when prompted
```

## Development

```bash
# Install dependencies (already done)
npm install

# Run locally
npm run dev

# Visit http://localhost:3000
```

## Deployment

```bash
# Build and deploy to Cloudflare
npm run deploy

# Or preview before deploying
npm run preview
```

## How It Works

1. **User enters a debate topic** on the homepage
2. **Two random AI models are selected** from the available pool (Logic Master, Heart Warrior, Creative Sage, Practical Titan)
3. **6 rounds of debate** with alternating one-sentence arguments
4. **Redis caches responses** by topic + model + turn for faster subsequent battles
5. **Real-time streaming** via Server-Sent Events shows arguments as they're generated
6. **Pokemon-style animations** with health bars, attack effects, and winner announcement

## AI Models Used

The platform uses **OpenAI GPT-4o** via Cloudflare AI Gateway for all debate personalities:
- Logic Master - analytical and precise
- Heart Warrior - passionate and emotional  
- Creative Sage - innovative and philosophical
- Practical Titan - pragmatic and solution-oriented

The same powerful GPT-4o model takes on different personalities through prompt engineering!

## Architecture

```
app/
├── api/battle/route.ts        # Battle API with SSE streaming
├── components/BattleArena.tsx # Pokemon-style battle UI
├── page.tsx                   # Homepage with topic input
lib/
├── ai-models.ts              # AI model configurations
├── redis-cache.ts            # Redis caching layer
```

## Troubleshooting

### "Redis not configured"
- This is just a warning if Upstash Redis isn't set up yet
- The app will work but won't cache responses
- Set up Upstash Redis and add the URL and TOKEN to `.dev.vars`

### "Battle failed" error
- Check your AI Gateway configuration in wrangler.jsonc
- Ensure you've set the correct Account ID and Gateway ID
- Try running `npx wrangler whoami` to verify authentication

### Slow responses
- First time running will be slower (no cache)
- Subsequent battles on same topics will be much faster
- Check Redis connection if caching isn't working

## Next Steps

- Add more AI models for variety
- Implement smarter "winner" determination (sentiment analysis, argument strength)
- Add user voting for winner
- Integrate Exa.ai for fact-checking and source citations
- Add leaderboard for best-performing models
- Save battle history to KV or D1

Enjoy the battles! ⚔️🛡️

