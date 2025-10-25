import { Redis } from '@upstash/redis';

export function getRedisClient(env?: {
	REDIS_URL?: string;
	REDIS_TOKEN?: string;
}): Redis | null {
	// Use env param if provided (for Cloudflare Workers), otherwise use process.env
	const redisUrl = env?.REDIS_URL || process.env.REDIS_URL;
	const redisToken = env?.REDIS_TOKEN || process.env.REDIS_TOKEN;

	if (!redisUrl || !redisToken) {
		return null;
	}

	return new Redis({
		url: redisUrl,
		token: redisToken,
	});
}

export async function getCachedResponse(
	topic: string,
	model: string,
	turn: number,
	env?: { REDIS_URL?: string; REDIS_TOKEN?: string }
): Promise<string | null> {
	const client = getRedisClient(env);
	if (!client) return null;

	try {
		const key = `debate:${topic}:${model}:${turn}`;
		const cached = await client.get<string>(key);
		return cached;
	} catch (error) {
		console.error('Redis get error:', error);
		return null;
	}
}

export async function setCachedResponse(
	topic: string,
	model: string,
	turn: number,
	response: string,
	env?: { REDIS_URL?: string; REDIS_TOKEN?: string }
): Promise<void> {
	const client = getRedisClient(env);
	if (!client) return;

	try {
		const key = `debate:${topic}:${model}:${turn}`;
		// Cache for 24 hours
		await client.setex(key, 86400, response);
	} catch (error) {
		console.error('Redis set error:', error);
	}
}

