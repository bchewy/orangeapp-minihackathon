import { NextRequest } from 'next/server';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import OpenAI from 'openai';
import { AI_MODELS, buildPrompt, getRandomModels } from '@/lib/ai-models';
import { getCachedResponse, setCachedResponse } from '@/lib/redis-cache';

export const runtime = 'nodejs';

interface BattleRound {
	turn: number;
	model: string;
	argument: string;
	side: 'for' | 'against';
}

export async function POST(request: NextRequest) {
	try {
		const body = (await request.json()) as { topic: string };
		const { topic } = body;

		if (!topic || typeof topic !== 'string') {
			return Response.json({ error: 'Topic is required' }, { status: 400 });
		}

		const context = await getCloudflareContext();
		
		// Initialize OpenAI client with AI Gateway endpoint
		const openai = new OpenAI({
			apiKey: context.env.OPENAI_API_KEY,
			baseURL: `https://gateway.ai.cloudflare.com/v1/${context.env.AI_GATEWAY_ACCOUNT_ID}/${context.env.AI_GATEWAY_ID}/openai`,
		});

		// Select two random models
		const [modelFor, modelAgainst] = getRandomModels();

		const rounds: BattleRound[] = [];
		const previousArgs: Array<{ model: string; argument: string }> = [];

		// Create a readable stream for SSE
		const encoder = new TextEncoder();
		const stream = new ReadableStream({
			async start(controller) {
				try {
					// Send initial matchup
					controller.enqueue(
						encoder.encode(
							`data: ${JSON.stringify({
								type: 'matchup',
								modelFor: modelFor.name,
								modelAgainst: modelAgainst.name,
								colorFor: modelFor.color,
								colorAgainst: modelAgainst.color,
							})}\n\n`
						)
					);

					// Generate 6 rounds of debate
					for (let turn = 1; turn <= 6; turn++) {
						// Model FOR argues
						const promptFor = buildPrompt(modelFor, topic, previousArgs, true);
						let argumentFor =
							(await getCachedResponse(topic, modelFor.id, turn, context.env)) ||
							'';

						if (!argumentFor) {
							const completion = await openai.chat.completions.create({
								model: 'gpt-4o',
								messages: [{ role: 'user', content: promptFor }],
								max_tokens: 100,
								temperature: 0.8,
							});
							argumentFor = completion.choices[0]?.message?.content || 'No response';
							await setCachedResponse(
								topic,
								modelFor.id,
								turn,
								argumentFor,
								context.env
							);
						}

						previousArgs.push({ model: modelFor.name, argument: argumentFor });
						rounds.push({
							turn,
							model: modelFor.name,
							argument: argumentFor,
							side: 'for',
						});

						controller.enqueue(
							encoder.encode(
								`data: ${JSON.stringify({
									type: 'argument',
									turn,
									side: 'for',
									model: modelFor.name,
									argument: argumentFor,
								})}\n\n`
							)
						);

						// Small delay for effect
						await new Promise((resolve) => setTimeout(resolve, 1000));

						// Model AGAINST argues
						const promptAgainst = buildPrompt(
							modelAgainst,
							topic,
							previousArgs,
							false
						);
						let argumentAgainst =
							(await getCachedResponse(
								topic,
								modelAgainst.id,
								turn,
								context.env
							)) || '';

						if (!argumentAgainst) {
							const completion = await openai.chat.completions.create({
								model: 'gpt-4o',
								messages: [{ role: 'user', content: promptAgainst }],
								max_tokens: 100,
								temperature: 0.8,
							});
							argumentAgainst = completion.choices[0]?.message?.content || 'No response';
							await setCachedResponse(
								topic,
								modelAgainst.id,
								turn,
								argumentAgainst,
								context.env
							);
						}

						previousArgs.push({
							model: modelAgainst.name,
							argument: argumentAgainst,
						});
						rounds.push({
							turn,
							model: modelAgainst.name,
							argument: argumentAgainst,
							side: 'against',
						});

						controller.enqueue(
							encoder.encode(
								`data: ${JSON.stringify({
									type: 'argument',
									turn,
									side: 'against',
									model: modelAgainst.name,
									argument: argumentAgainst,
								})}\n\n`
							)
						);

						await new Promise((resolve) => setTimeout(resolve, 1000));
					}

					// Determine winner (simple random for now, can be enhanced)
					const winner = Math.random() > 0.5 ? 'for' : 'against';
					controller.enqueue(
						encoder.encode(
							`data: ${JSON.stringify({ type: 'winner', side: winner })}\n\n`
						)
					);

					controller.enqueue(encoder.encode('data: [DONE]\n\n'));
					controller.close();
				} catch (error) {
					console.error('Battle error:', error);
					controller.enqueue(
						encoder.encode(
							`data: ${JSON.stringify({ type: 'error', message: 'Battle failed' })}\n\n`
						)
					);
					controller.close();
				}
			},
		});

		return new Response(stream, {
			headers: {
				'Content-Type': 'text/event-stream',
				'Cache-Control': 'no-cache',
				Connection: 'keep-alive',
			},
		});
	} catch (error) {
		console.error('Battle route error:', error);
		return Response.json(
			{ error: 'Failed to start battle' },
			{ status: 500 }
		);
	}
}

