import React, { KeyboardEvent, useEffect, useRef, useState } from 'react';
import { Box, Stack } from '@mui/material';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import OpenInFullRoundedIcon from '@mui/icons-material/OpenInFullRounded';
import CloseFullscreenRoundedIcon from '@mui/icons-material/CloseFullscreenRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import { useRouter } from 'next/router';
import ScrollableFeed from 'react-scrollable-feed';
import { ApolloError, useMutation, useReactiveVar } from '@apollo/client';
import { Messages } from '../config';
import { sweetErrorAlert } from '../sweetAlert';
import { AI_CHAT } from '../../apollo/user/mutation';
import { userVar } from '../../apollo/store';

const popularQuestions = [
	'Find Scholarships',
	'Study in Korea',
	'Study in USA',
	'Visa Requirements',
	'Top Universities',
	'Application Guide',
];

const GoldenRobotMascot = ({ className = '' }: { className?: string }) => (
	<img
		className={`golden-robot-mascot ${className}`}
		src="/img/hero/Ai robot.svg"
		alt=""
		aria-hidden="true"
		draggable={false}
	/>
);

interface AiChatMessage {
	id: number;
	role: 'user' | 'assistant';
	text: string;
}

interface AiChatPayload {
	answer: string;
	suggestions?: string[] | null;
	conversationId?: string | null;
	authenticated: boolean;
}

interface AiChatMutationData {
	aiChat: AiChatPayload;
}

interface AiChatMutationVariables {
	input: {
		message: string;
		conversationId?: string;
	};
}

interface ChatProps {
	mobileOpen?: boolean;
	onMobileOpenChange?: (open: boolean) => void;
}

const Chat = ({ mobileOpen = false, onMobileOpenChange }: ChatProps) => {
	const user = useReactiveVar(userVar);
	const inputRef = useRef<HTMLInputElement>(null);
	const messageIdRef = useRef(0);
	const requestInFlightRef = useRef(false);
	const hasOpenedChatRef = useRef(false);
	const greetingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
	const [messagesList, setMessagesList] = useState<AiChatMessage[]>([]);
	const [messageInput, setMessageInput] = useState<string>('');
	const [conversationId, setConversationId] = useState<string | null>(null);
	const [suggestions, setSuggestions] = useState<string[]>([]);
	const [open, setOpen] = useState(false);
	const [expanded, setExpanded] = useState(false);
	const [openButton, setOpenButton] = useState(false);
	const [launcherVisible, setLauncherVisible] = useState(false);
	const [greetingVisible, setGreetingVisible] = useState(false);
	const router = useRouter();
	const [aiChat, { loading }] = useMutation<AiChatMutationData, AiChatMutationVariables>(AI_CHAT);
	const displayName = user._id ? user.memberFullName?.trim() || user.memberNick?.trim() : '';
	const greeting = displayName ? `Hi ${displayName}! \u{1F44B} Need help?` : 'Hi! \u{1F44B} Need help?';

	/** LIFECYCLES **/
	useEffect(() => {
		const isHomepage = router.pathname === '/';
		const updateLauncherVisibility = () => {
			const isVisible = !isHomepage || window.scrollY >= 350;
			setLauncherVisible(isVisible);
			if (!isVisible) setGreetingVisible(false);
		};

		setOpen(false);
		setExpanded(false);
		setOpenButton(false);
		updateLauncherVisibility();

		const timeoutId = setTimeout(() => setOpenButton(true), 100);
		if (isHomepage) window.addEventListener('scroll', updateLauncherVisibility, { passive: true });

		return () => {
			clearTimeout(timeoutId);
			if (isHomepage) window.removeEventListener('scroll', updateLauncherVisibility);
		};
	}, [router.pathname]);

	useEffect(() => {
		const clearGreetingTimer = () => {
			if (greetingTimerRef.current) clearTimeout(greetingTimerRef.current);
			greetingTimerRef.current = null;
		};

		clearGreetingTimer();
		setGreetingVisible(false);
		if (open) return clearGreetingTimer;

		const showGreeting = () => {
			setGreetingVisible(true);
			greetingTimerRef.current = setTimeout(() => {
				setGreetingVisible(false);
				greetingTimerRef.current = setTimeout(showGreeting, 20000);
			}, 4000);
		};

		greetingTimerRef.current = setTimeout(showGreeting, hasOpenedChatRef.current ? 10000 : 5000);

		return clearGreetingTimer;
	}, [open]);

	useEffect(() => {
		if (!mobileOpen) return;
		hasOpenedChatRef.current = true;
		if (greetingTimerRef.current) clearTimeout(greetingTimerRef.current);
		greetingTimerRef.current = null;
		setGreetingVisible(false);
		setOpen(true);
	}, [mobileOpen]);

	useEffect(() => {
		if (!open || !window.matchMedia('(max-width: 767px)').matches) return undefined;
		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		return () => { document.body.style.overflow = previousOverflow; };
	}, [open]);
	/** HANDLERS **/
	const handleOpenChat = () => {
		hasOpenedChatRef.current = true;
		if (greetingTimerRef.current) clearTimeout(greetingTimerRef.current);
		greetingTimerRef.current = null;
		setGreetingVisible(false);
		setOpen(true);
	};

	const handleCloseChat = () => {
		setOpen(false);
		setExpanded(false);
		onMobileOpenChange?.(false);
	};

	const handleExpandChat = () => {
		setExpanded((previous) => !previous);
	};

	const handleRefreshChat = () => {
		console.log('Golden Ticket AI refresh coming next');
	};

	const handleQuickAction = (question: string) => {
		setMessageInput(question);
		requestAnimationFrame(() => inputRef.current?.focus());
	};

	const appendMessage = (role: AiChatMessage['role'], text: string) => {
		messageIdRef.current += 1;
		setMessagesList((previous) => [...previous, { id: messageIdRef.current, role, text }]);
	};

	const getErrorMessage = (error: unknown) => {
		const rawMessage =
			error instanceof ApolloError
				? error.graphQLErrors[0]?.message ?? error.message
				: error instanceof Error
				? error.message
				: '';
		const normalizedMessage = rawMessage.toLowerCase();

		if (normalizedMessage.includes('guest limit reached') || normalizedMessage.includes('rate limit')) {
			return 'You’ve reached the guest AI limit for now. Please try again later or create a free account.';
		}

		if (
			normalizedMessage.includes('conversation is invalid') ||
			normalizedMessage.includes('conversation is expired') ||
			normalizedMessage.includes('sign in to continue an ai conversation')
		) {
			setConversationId(null);
			return 'This conversation has expired. Your next message will start a new conversation.';
		}

		if (normalizedMessage.includes('temporarily unavailable') || normalizedMessage.includes('failed to fetch')) {
			return 'Nova is temporarily unavailable. Please try again shortly.';
		}

		return 'I couldn’t answer that right now. Please try again.';
	};

	const sendMessage = async (message: string) => {
		const trimmedMessage = message.trim();
		if (!trimmedMessage) {
			void sweetErrorAlert(Messages.error4);
			return;
		}

		if (requestInFlightRef.current) return;

		requestInFlightRef.current = true;
		appendMessage('user', trimmedMessage);
		setMessageInput('');
		setSuggestions([]);

		try {
			const { data } = await aiChat({
				variables: {
					input: {
						message: trimmedMessage,
						...(conversationId ? { conversationId } : {}),
					},
				},
				context: { suppressGlobalErrorAlert: true },
			});

			const response = data?.aiChat;
			const answer = response?.answer?.trim();
			if (!response || !answer) throw new Error('AI assistant returned an empty response.');

			appendMessage('assistant', answer);
			setSuggestions(
				Array.isArray(response.suggestions)
					? response.suggestions
							.filter(
								(suggestion): suggestion is string => typeof suggestion === 'string' && Boolean(suggestion.trim()),
							)
							.map((suggestion) => suggestion.trim())
							.slice(0, 3)
					: [],
			);
			setConversationId(response.conversationId?.trim() || null);
		} catch (error) {
			appendMessage('assistant', getErrorMessage(error));
		} finally {
			requestInFlightRef.current = false;
			requestAnimationFrame(() => inputRef.current?.focus());
		}
	};

	const onClickHandler = () => {
		void sendMessage(messageInput);
	};

	const getKeyHandler = (event: KeyboardEvent<HTMLInputElement>) => {
		if (event.key === 'Enter') {
			event.preventDefault();
			void sendMessage(messageInput);
		}
	};

	return (
		<Stack className="chatting">
			{openButton && !open ? (
				<button
					className={`chat-launcher ${launcherVisible ? 'is-visible' : ''}`}
					type="button"
					onClick={handleOpenChat}
					aria-label="Open Nova AI assistant"
				>
					<span className="launcher-mascot-float" aria-hidden="true">
						<GoldenRobotMascot />
					</span>
					<span className="launcher-online-dot" aria-hidden="true" />
					<span className={`chat-tooltip ${greetingVisible ? 'is-visible' : ''}`} role="tooltip" aria-hidden={!greetingVisible}>
						<span>{greeting}</span>
					</span>
				</button>
			) : null}

			<Stack className={`chat-frame ${open ? 'open' : ''} ${expanded ? 'expanded' : ''}`} aria-hidden={!open}>
				<header className={`chat-header${mobileOpen ? ' mobile-chat-header' : ''}`}>
					<div className="chat-header-identity">
						<div className="chat-header-avatar">
							<GoldenRobotMascot />
						</div>
						<div className="chat-header-copy">
							<strong>Nova</strong>
							<span>Your Study Abroad Assistant</span>
							<div className="chat-status">
								<i aria-hidden="true" />
								<span>Ready to help</span>
							</div>
						</div>
					</div>

					<div className="chat-header-actions">
						<button type="button" onClick={handleRefreshChat} aria-label="Refresh chat">
							<RefreshRoundedIcon />
						</button>
						<button
							type="button"
							onClick={handleExpandChat}
							aria-label={expanded ? 'Restore chat size' : 'Expand chat'}
							aria-pressed={expanded}
						>
							{expanded ? <CloseFullscreenRoundedIcon /> : <OpenInFullRoundedIcon />}
						</button>
						<button type="button" onClick={handleCloseChat} aria-label="Close chat">
							<CloseRoundedIcon />
						</button>
					</div>
				</header>

				<Box className="chat-content" component="div">
					<ScrollableFeed>
						<Stack className="chat-main">
							<div className="ai-welcome-row">
								<div className="ai-message-avatar">
									<GoldenRobotMascot />
								</div>
								<div className="ai-welcome-bubble">
									<strong>Hi, I&apos;m Nova.</strong>
									<p>
										Get clear guidance on scholarships, universities, visas, applications, documents, and studying
										abroad.
									</p>
								</div>
							</div>

							<section className="popular-questions" aria-labelledby="popular-questions-title">
								<h3 id="popular-questions-title">Popular Questions</h3>
								<div className="quick-actions">
									{popularQuestions.map((question) => (
										<button type="button" key={question} onClick={() => handleQuickAction(question)}>
											{question}
										</button>
									))}
								</div>
							</section>

							<div className="chat-message-list" aria-live="polite">
								{messagesList.map((message) => (
									<div
										className={`message-row ${message.role === 'user' ? 'own-message' : 'other-message'}`}
										key={message.id}
									>
										<div className={message.role === 'user' ? 'msg-right' : 'msg-left'}>{message.text}</div>
									</div>
								))}
								{loading ? (
									<div className="message-row other-message" role="status">
										<div className="msg-left">Nova is typing…</div>
									</div>
								) : null}
							</div>

							{suggestions.length > 0 ? (
								<section className="popular-questions" aria-labelledby="follow-up-suggestions-title">
									<h3 id="follow-up-suggestions-title">Suggested follow-ups</h3>
									<div className="quick-actions">
										{suggestions.map((suggestion) => (
											<button
												type="button"
												key={suggestion}
												onClick={() => void sendMessage(suggestion)}
												disabled={loading}
											>
												{suggestion}
											</button>
										))}
									</div>
								</section>
							) : null}
						</Stack>
					</ScrollableFeed>
				</Box>

				<footer className="chat-composer">
					<div className="composer-row">
						<label className="sr-only" htmlFor="golden-ticket-ai-input">
							Ask Nova
						</label>
						<input
							ref={inputRef}
							id="golden-ticket-ai-input"
							type="text"
							name="message"
							className="msg-input"
							placeholder="Ask anything about studying abroad..."
							aria-label="Ask anything about studying abroad"
							value={messageInput}
							onChange={(event) => setMessageInput(event.target.value)}
							onKeyDown={getKeyHandler}
							maxLength={2000}
							disabled={loading}
						/>
						<button
							className="send-msg-btn"
							type="button"
							onClick={onClickHandler}
							aria-label="Send message"
							disabled={loading}
						>
							<SendRoundedIcon />
						</button>
					</div>
					<p className="ai-disclaimer">
						<ShieldOutlinedIcon aria-hidden="true" />
						<span>AI can make mistakes. Please verify important information on official websites.</span>
					</p>
				</footer>
			</Stack>
		</Stack>
	);
};

export default Chat;
