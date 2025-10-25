'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface BattleArenaProps {
	topic: string;
	onComplete: () => void;
}

interface MatchupData {
	modelFor: string;
	modelAgainst: string;
	colorFor: string;
	colorAgainst: string;
}

interface ArgumentData {
	turn: number;
	side: 'for' | 'against';
	model: string;
	argument: string;
}

// Minimal animated orb component
const AnimatedOrb = ({ isActive }: { isActive: boolean }) => (
	<div className="relative w-48 h-48 mx-auto">
		{/* Outer pulsing ring */}
		<motion.div
			className="absolute inset-0 rounded-full border-2 border-white"
			animate={
				isActive
					? {
							scale: [1, 1.2, 1],
							opacity: [0.3, 0.1, 0.3],
						}
					: { scale: 1, opacity: 0.3 }
			}
			transition={{ duration: 1.5, repeat: Infinity }}
		/>
		{/* Middle ring */}
		<motion.div
			className="absolute inset-4 rounded-full border border-white/50"
			animate={
				isActive
					? {
							scale: [1, 1.1, 1],
							opacity: [0.5, 0.2, 0.5],
						}
					: { scale: 1, opacity: 0.5 }
			}
			transition={{ duration: 1.2, repeat: Infinity, delay: 0.2 }}
		/>
		{/* Core orb */}
		<motion.div
			className="absolute inset-8 rounded-full bg-gradient-to-br from-white to-gray-400"
			animate={
				isActive
					? {
							scale: [1, 1.05, 1],
							boxShadow: [
								'0 0 20px rgba(255,255,255,0.3)',
								'0 0 40px rgba(255,255,255,0.6)',
								'0 0 20px rgba(255,255,255,0.3)',
							],
						}
					: { scale: 1 }
			}
			transition={{ duration: 1, repeat: Infinity }}
		/>
		{/* Particles */}
		{isActive && (
			<>
				{[...Array(4)].map((_, i) => (
					<motion.div
						key={i}
						className="absolute w-2 h-2 bg-white rounded-full"
						style={{
							top: '50%',
							left: '50%',
						}}
						animate={{
							x: [0, Math.cos((i * Math.PI) / 2) * 60],
							y: [0, Math.sin((i * Math.PI) / 2) * 60],
							opacity: [0.8, 0],
							scale: [1, 0],
						}}
						transition={{
							duration: 1,
							repeat: Infinity,
							delay: i * 0.2,
						}}
					/>
				))}
			</>
		)}
	</div>
);

export default function BattleArena({ topic, onComplete }: BattleArenaProps) {
	const [matchup, setMatchup] = useState<MatchupData | null>(null);
	const [healthFor, setHealthFor] = useState(100);
	const [healthAgainst, setHealthAgainst] = useState(100);
	const [currentArgFor, setCurrentArgFor] = useState('');
	const [currentArgAgainst, setCurrentArgAgainst] = useState('');
	const [battleLog, setBattleLog] = useState<ArgumentData[]>([]);
	const [winner, setWinner] = useState<'for' | 'against' | null>(null);
	const [isAttackingFor, setIsAttackingFor] = useState(false);
	const [isAttackingAgainst, setIsAttackingAgainst] = useState(false);

	// Prevent duplicate streams in React Strict Mode and enable cleanup
	const startedRef = useRef(false);
	const abortRef = useRef<AbortController | null>(null);
	const readerRef = useRef<ReadableStreamDefaultReader<Uint8Array> | null>(null);

	useEffect(() => {
		const startBattle = async () => {
			try {
				const controller = new AbortController();
				abortRef.current = controller;
				const response = await fetch('/api/battle', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ topic }),
					signal: controller.signal,
				});

				const reader = response.body?.getReader();
				if (reader) readerRef.current = reader;
				const decoder = new TextDecoder();

				if (!reader) return;

				while (true) {
					const { done, value } = await reader.read();
					if (done) break;

					const chunk = decoder.decode(value);
					const lines = chunk.split('\n');

					for (const line of lines) {
						if (line.startsWith('data: ')) {
							const data = line.slice(6);
							if (data === '[DONE]') continue;

							try {
								const parsed = JSON.parse(data);

								if (parsed.type === 'matchup') {
									setMatchup(parsed);
								} else if (parsed.type === 'argument') {
									const arg: ArgumentData = {
										turn: parsed.turn,
										side: parsed.side,
										model: parsed.model,
										argument: parsed.argument,
									};

									setBattleLog((prev) => [...prev, arg]);

									if (parsed.side === 'for') {
										setIsAttackingFor(true);
										setCurrentArgFor(parsed.argument);
										setTimeout(() => {
											setHealthAgainst((h) => Math.max(0, h - 15));
											setIsAttackingFor(false);
										}, 500);
									} else {
										setIsAttackingAgainst(true);
										setCurrentArgAgainst(parsed.argument);
										setTimeout(() => {
											setHealthFor((h) => Math.max(0, h - 15));
											setIsAttackingAgainst(false);
										}, 500);
									}
								} else if (parsed.type === 'winner') {
									setWinner(parsed.side);
									setTimeout(onComplete, 3000);
								}
							} catch (e) {
								console.error('Parse error:', e);
							}
						}
					}
				}
			} catch (error) {
				console.error('Battle error:', error);
			}
		};

		// Guard against Strict Mode double-mount in dev
		if (startedRef.current) return;
		startedRef.current = true;
		startBattle();

		return () => {
			// Cleanup any in-flight stream to avoid duplicate events
			abortRef.current?.abort();
			abortRef.current = null;
			if (readerRef.current) {
				readerRef.current.cancel().catch(() => {});
				readerRef.current = null;
			}
			startedRef.current = false;
		};
	}, [topic, onComplete]);

	if (!matchup) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<div className="text-4xl font-light text-white tracking-wider">
					Preparing Battle...
				</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen relative overflow-hidden">
			{/* Battle Arena */}
			<div className="relative z-10 flex flex-col h-screen">
				{/* Topic Banner */}
				<div className="bg-black/30 backdrop-blur-sm py-8 px-6 text-center border-b border-white/20">
					<h1 className="text-2xl font-light text-white uppercase tracking-[0.3em]">
						{topic}
					</h1>
				</div>

				{/* Main Battle Area with Side Panel */}
				<div className="flex-1 flex min-h-0 gap-8 p-12">
					{/* Battle Cards Container */}
					<div className="flex-1 grid grid-cols-2 gap-12">
					{/* FOR Side */}
					<div className="flex flex-col">
						<motion.div
								className="bg-white/95 rounded-lg p-10 shadow-2xl relative"
							animate={
								isAttackingFor
									? {
												scale: [1, 1.02, 1],
											boxShadow: [
													'0 20px 60px rgba(0,0,0,0.3)',
													'0 25px 80px rgba(0,0,0,0.5)',
													'0 20px 60px rgba(0,0,0,0.3)',
											],
										}
									: {}
							}
							transition={{ duration: 0.5 }}
						>
								<div className="mb-8">
									<div className="text-3xl font-bold mb-2 text-black tracking-tight">
									{matchup.modelFor}
								</div>
									<div className="text-xs uppercase tracking-[0.2em] text-gray-500 font-medium">
									FOR
								</div>
							</div>

							{/* Health Bar */}
								<div className="bg-gray-200 rounded-full h-3 mb-8 overflow-hidden relative">
								<motion.div
										className="bg-gradient-to-r from-gray-700 to-gray-900 h-full"
									initial={{ width: '100%' }}
									animate={{ width: `${healthFor}%` }}
									transition={{ duration: 0.5 }}
								/>
									<div className="absolute inset-0 flex items-center justify-center">
										<span className="text-[10px] font-bold text-white mix-blend-difference">
											{healthFor}%
										</span>
							</div>
							</div>

								{/* Animated Orb */}
								<AnimatedOrb isActive={isAttackingFor} />

							{/* Current Argument */}
							<AnimatePresence mode="wait">
								{currentArgFor && (
									<motion.div
										key={currentArgFor}
										initial={{ opacity: 0, y: 20 }}
										animate={{ opacity: 1, y: 0 }}
										exit={{ opacity: 0, y: -20 }}
											className="bg-gray-50 rounded-lg p-6 min-h-[140px] border border-gray-200 mt-8"
									>
											<p className="text-black text-base leading-relaxed font-normal">
												{currentArgFor}
										</p>
									</motion.div>
								)}
							</AnimatePresence>
						</motion.div>
					</div>

					{/* AGAINST Side */}
					<div className="flex flex-col">
						<motion.div
								className="bg-black/95 rounded-lg p-10 shadow-2xl relative border border-white/10"
							animate={
								isAttackingAgainst
									? {
												scale: [1, 1.02, 1],
											boxShadow: [
													'0 20px 60px rgba(255,255,255,0.1)',
													'0 25px 80px rgba(255,255,255,0.2)',
													'0 20px 60px rgba(255,255,255,0.1)',
											],
										}
									: {}
							}
							transition={{ duration: 0.5 }}
						>
								<div className="mb-8">
									<div className="text-3xl font-bold mb-2 text-white tracking-tight">
									{matchup.modelAgainst}
								</div>
									<div className="text-xs uppercase tracking-[0.2em] text-gray-400 font-medium">
									AGAINST
								</div>
							</div>

							{/* Health Bar */}
								<div className="bg-gray-800 rounded-full h-3 mb-8 overflow-hidden relative">
								<motion.div
										className="bg-gradient-to-r from-gray-200 to-white h-full"
									initial={{ width: '100%' }}
									animate={{ width: `${healthAgainst}%` }}
									transition={{ duration: 0.5 }}
								/>
									<div className="absolute inset-0 flex items-center justify-center">
										<span className="text-[10px] font-bold text-white mix-blend-difference">
											{healthAgainst}%
										</span>
									</div>
							</div>

								{/* Animated Orb */}
								<div className="relative w-48 h-48 mx-auto">
									{/* Outer pulsing ring */}
									<motion.div
										className="absolute inset-0 rounded-full border-2 border-gray-600"
										animate={
											isAttackingAgainst
												? {
														scale: [1, 1.2, 1],
														opacity: [0.3, 0.1, 0.3],
													}
												: { scale: 1, opacity: 0.3 }
										}
										transition={{ duration: 1.5, repeat: Infinity }}
									/>
									{/* Middle ring */}
									<motion.div
										className="absolute inset-4 rounded-full border border-gray-500/50"
										animate={
											isAttackingAgainst
												? {
														scale: [1, 1.1, 1],
														opacity: [0.5, 0.2, 0.5],
													}
												: { scale: 1, opacity: 0.5 }
										}
										transition={{ duration: 1.2, repeat: Infinity, delay: 0.2 }}
									/>
									{/* Core orb */}
									<motion.div
										className="absolute inset-8 rounded-full bg-gradient-to-br from-gray-700 to-black"
										animate={
											isAttackingAgainst
												? {
														scale: [1, 1.05, 1],
														boxShadow: [
															'0 0 20px rgba(100,100,100,0.3)',
															'0 0 40px rgba(100,100,100,0.6)',
															'0 0 20px rgba(100,100,100,0.3)',
														],
													}
												: { scale: 1 }
										}
										transition={{ duration: 1, repeat: Infinity }}
									/>
									{/* Particles */}
									{isAttackingAgainst && (
										<>
											{[...Array(4)].map((_, i) => (
												<motion.div
													key={i}
													className="absolute w-2 h-2 bg-gray-400 rounded-full"
													style={{
														top: '50%',
														left: '50%',
													}}
													animate={{
														x: [0, Math.cos((i * Math.PI) / 2) * 60],
														y: [0, Math.sin((i * Math.PI) / 2) * 60],
														opacity: [0.8, 0],
														scale: [1, 0],
													}}
													transition={{
														duration: 1,
														repeat: Infinity,
														delay: i * 0.2,
													}}
												/>
											))}
										</>
									)}
							</div>

							{/* Current Argument */}
							<AnimatePresence mode="wait">
								{currentArgAgainst && (
									<motion.div
										key={currentArgAgainst}
										initial={{ opacity: 0, y: 20 }}
										animate={{ opacity: 1, y: 0 }}
										exit={{ opacity: 0, y: -20 }}
											className="bg-gray-900 rounded-lg p-6 min-h-[140px] border border-gray-700 mt-8"
									>
											<p className="text-white text-base leading-relaxed font-normal">
												{currentArgAgainst}
										</p>
									</motion.div>
								)}
							</AnimatePresence>
						</motion.div>
					</div>
				</div>

					{/* Battle Log Side Panel */}
					<div className="w-96 h-full min-h-0 overflow-hidden bg-black/30 backdrop-blur-sm rounded-lg border border-white/10 flex flex-col">
						<div className="p-6 border-b border-white/10 sticky top-0 z-10 bg-black/30 backdrop-blur-sm">
							<div className="text-xs uppercase tracking-[0.2em] text-white/40 font-medium">
								Battle History
							</div>
						</div>
						<div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
						{battleLog.map((log, idx) => (
							<motion.div
								key={idx}
									initial={{ opacity: 0, y: 20 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ delay: idx * 0.05 }}
									className={`rounded-lg p-4 ${
										log.side === 'for'
											? 'bg-white/90 text-black'
											: 'bg-black/90 text-white border border-white/10'
									}`}
								>
									<div className="flex items-center gap-2 mb-2">
										<div className="text-[10px] uppercase tracking-wider opacity-60 font-medium">
											R{log.turn}
										</div>
										<div className={`text-[9px] uppercase tracking-wider font-medium ${
											log.side === 'for' ? 'text-gray-500' : 'text-gray-400'
										}`}>
											{log.side === 'for' ? 'FOR' : 'AGAINST'}
										</div>
									</div>
									<div className="text-xs leading-relaxed">
										{log.argument}
								</div>
							</motion.div>
						))}
						</div>
					</div>
				</div>
			</div>

			{/* Winner Announcement */}
			<AnimatePresence>
				{winner && (
					<motion.div
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						className="absolute inset-0 flex items-center justify-center bg-black/80 backdrop-blur-xl z-50"
					>
						<motion.div
							initial={{ scale: 0.9, opacity: 0 }}
							animate={{ scale: 1, opacity: 1 }}
							transition={{ delay: 0.2 }}
							className={`text-center rounded-2xl p-20 border ${
								winner === 'for'
									? 'bg-white/95 border-gray-200'
									: 'bg-black/95 border-white/20'
							}`}
						>
							<motion.div
								animate={{ scale: [1, 1.05, 1] }}
								transition={{ duration: 2, repeat: Infinity }}
								className={`text-8xl font-bold mb-6 tracking-tight ${
									winner === 'for' ? 'text-black' : 'text-white'
								}`}
							>
								{winner === 'for' ? matchup.modelFor : matchup.modelAgainst}
							</motion.div>
							<div
								className={`text-2xl uppercase tracking-[0.3em] font-light ${
									winner === 'for' ? 'text-gray-600' : 'text-gray-400'
								}`}
							>
								WINS
							</div>
							<div
								className={`text-sm uppercase tracking-wider mt-4 ${
									winner === 'for' ? 'text-gray-500' : 'text-gray-500'
								}`}
							>
								{winner === 'for' ? 'FOR' : 'AGAINST'} the motion
						</div>
						</motion.div>
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	);
}

