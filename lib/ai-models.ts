export interface AIModel {
	id: string;
	name: string;
	personality: string;
	color: string;
}

export const AI_MODELS: AIModel[] = [
	{
		id: 'logic-master',
		name: 'Logic Master',
		personality: 'analytical and precise, focuses on facts and reasoning',
		color: 'from-blue-500 to-blue-700',
	},
	{
		id: 'heart-warrior',
		name: 'Heart Warrior',
		personality: 'passionate and emotional, appeals to values and feelings',
		color: 'from-red-500 to-red-700',
	},
	{
		id: 'creative-sage',
		name: 'Creative Sage',
		personality: 'innovative and philosophical, thinks outside the box',
		color: 'from-purple-500 to-purple-700',
	},
	{
		id: 'practical-titan',
		name: 'Practical Titan',
		personality: 'pragmatic and solution-oriented, focuses on real-world impact',
		color: 'from-green-500 to-green-700',
	},
];

export function getRandomModels(): [AIModel, AIModel] {
	const shuffled = [...AI_MODELS].sort(() => Math.random() - 0.5);
	return [shuffled[0], shuffled[1]];
}

export function buildPrompt(
	model: AIModel,
	topic: string,
	previousArgs: Array<{ model: string; argument: string }>,
	isFor: boolean
): string {
	const stance = isFor ? 'FOR' : 'AGAINST';
	const previousExchange = previousArgs.length > 0
		? `\n\nPrevious arguments:\n${previousArgs.map((arg) => `${arg.model}: "${arg.argument}"`).join('\n')}`
		: '';

	return `You are ${model.name}, a debater who is ${model.personality}.

You are arguing ${stance} the topic: "${topic}"

${previousExchange}

Provide a single, powerful sentence (max 20 words) for your next argument. Be concise, impactful, and stay in character. Do not repeat previous points.`;
}

