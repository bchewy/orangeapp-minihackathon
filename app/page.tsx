'use client';

import { useState } from 'react';
import BattleArena from './components/BattleArena';
import { motion } from 'framer-motion';

export default function Home() {
	const [topic, setTopic] = useState('');
	const [battleStarted, setBattleStarted] = useState(false);

	const handleStartBattle = () => {
		if (topic.trim()) {
			setBattleStarted(true);
		}
	};

	const handleBattleComplete = () => {
		setBattleStarted(false);
		setTopic('');
	};

	if (battleStarted) {
		return <BattleArena topic={topic} onComplete={handleBattleComplete} />;
	}

  return (
		<div className="min-h-screen flex items-center justify-center p-8 relative overflow-hidden">
			<motion.div
				initial={{ opacity: 0, y: 20 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.8 }}
				className="relative z-10 max-w-2xl w-full"
			>
				<div className="text-center mb-12">
					<motion.h1
						initial={{ scale: 0.9 }}
						animate={{ scale: 1 }}
						transition={{
							duration: 0.5,
							repeat: Infinity,
							repeatType: 'reverse',
							repeatDelay: 2,
						}}
						className="text-7xl font-bold text-white mb-4 drop-shadow-lg text-stroke-2"
					>
						⚔️ AI DEBATE BATTLE 🛡️
					</motion.h1>
					<p className="text-2xl text-white/80 font-medium">
						Watch AI models battle in epic debates!
					</p>
        </div>

				<div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-white/20">
					<label
						htmlFor="topic"
						className="block text-white text-lg font-semibold mb-4"
					>
						What should they debate?
					</label>

					<input
						id="topic"
						type="text"
						value={topic}
						onChange={(e) => setTopic(e.target.value)}
						onKeyDown={(e) => e.key === 'Enter' && handleStartBattle()}
						placeholder="e.g., Pineapple belongs on pizza"
						className="w-full px-6 py-4 rounded-xl bg-white text-gray-900 text-lg font-medium placeholder-gray-500 border border-zinc-200 hover:border-zinc-700 focus:border-zinc-900 ring-0 hover:ring-2 hover:ring-black/10 focus:ring-4 focus:ring-black/20 transition-all"
					/>

					<motion.button
						whileHover={{ scale: 1.05 }}
						whileTap={{ scale: 0.95 }}
						onClick={handleStartBattle}
						disabled={!topic.trim()}
						className={`w-full mt-6 py-4 rounded-xl font-bold text-xl uppercase tracking-wider transition-all ${
							topic.trim()
							? 'bg-zinc-900 text-white border border-white/10 shadow-lg hover:bg-black hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-white/20 active:scale-[0.98]'
							: 'bg-zinc-800 text-zinc-500 cursor-not-allowed border border-white/5'
						}`}
					>
						⚡ Start Battle ⚡
					</motion.button>

					<div className="mt-8 pt-6 border-t border-white/20">
						<p className="text-white/60 text-sm mb-3">
							🎮 Example debate topics:
						</p>
						<div className="flex flex-wrap gap-2">
							{[
								'Dogs are better than cats',
								'Remote work is the future',
								'AI will replace programmers',
								'Coffee > Tea',
							].map((example) => (
								<button
									key={example}
									onClick={() => setTopic(example)}
									className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-white text-sm transition-all"
								>
									{example}
								</button>
							))}
						</div>
					</div>
				</div>

				<div className="mt-8 text-center text-white/50 text-sm">
					<p>Powered by Cloudflare AI Gateway 🚀 Cached with Redis ⚡</p>
				</div>
			</motion.div>
    </div>
  );
}
