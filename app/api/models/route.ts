import { AI_MODELS } from '@/lib/ai-models';

export const runtime = 'nodejs';

export async function GET() {
	return Response.json({
		models: AI_MODELS.map((model) => ({
			id: model.id,
			name: model.name,
			personality: model.personality,
			color: model.color,
		})),
	});
}

