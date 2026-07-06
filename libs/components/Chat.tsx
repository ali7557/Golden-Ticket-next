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
import { ApolloError, useMutation } from '@apollo/client';
import { Messages } from '../config';
import { sweetErrorAlert } from '../sweetAlert';
import { AI_CHAT } from '../../apollo/user/mutation';

const popularQuestions = [
	'Find Scholarships',
	'Study in Korea',
	'Study in USA',
	'Visa Requirements',
	'Top Universities',
	'Application Guide',
];

const GoldenTicketAiMark = ({ className = '' }: { className?: string }) => (
	<svg className={`gt-ai-mark ${className}`} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
		<path
			className="ticket-shape"
			d="M13 12h38a5 5 0 0 1 5 5v8a7 7 0 0 0 0 14v8a5 5 0 0 1-5 5H13a5 5 0 0 1-5-5v-8a7 7 0 0 0 0-14v-8a5 5 0 0 1 5-5Z"
		/>
		<path className="cap-top" d="m18 28 14-7 14 7-14 7-14-7Z" />
		<path className="cap-base" d="M23 32v7c5 4 13 4 18 0v-7l-9 5-9-5Z" />
		<path className="cap-tassel" d="M46 28v9" />
		<circle className="cap-tassel" cx="46" cy="39" r="2" />
		<path className="ticket-star" d="m16 18 1.5 3 3.5.5-2.5 2.4.6 3.6-3.1-1.7-3.1 1.7.6-3.6-2.5-2.4 3.5-.5L16 18Z" />
	</svg>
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

const Chat = () => {
	const inputRef = useRef<HTMLInputElement>(null);
	const messageIdRef = useRef(0);
	const requestInFlightRef = useRef(false);
	const [messagesList, setMessagesList] = useState<AiChatMessage[]>([]);
	const [messageInput, setMessageInput] = useState<string>('');
	const [conversationId, setConversationId] = useState<string | null>(null);
	const [suggestions, setSuggestions] = useState<string[]>([]);
	const [open, setOpen] = useState(false);
	const [expanded, setExpanded] = useState(false);
	const [openButton, setOpenButton] = useState(false);
	const router = useRouter();
	const [aiChat, { loading }] = useMutation<AiChatMutationData, AiChatMutationVariables>(AI_CHAT);

	/** LIFECYCLES **/
	useEffect(() => {
		setOpen(false);
		setExpanded(false);
		setOpenButton(false);

		const timeoutId = setTimeout(() => setOpenButton(true), 100);
		return () => clearTimeout(timeoutId);
	}, [router.pathname]);

	/** HANDLERS **/
	const handleOpenChat = () => {
		setOpen(true);
	};

	const handleCloseChat = () => {
		setOpen(false);
		setExpanded(false);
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
		const rawMessage = error instanceof ApolloError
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
			return 'Golden Ticket AI is temporarily unavailable. Please try again shortly.';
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
						.filter((suggestion): suggestion is string => typeof suggestion === 'string' && Boolean(suggestion.trim()))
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
				<button className="chat-launcher" type="button" onClick={handleOpenChat} aria-label="Open Golden Ticket AI assistant">
					<GoldenTicketAiMark />
					<span className="launcher-online-dot" aria-hidden="true" />
					<span className="chat-tooltip" role="tooltip">AI Assistant</span>
				</button>
			) : null}

			<Stack className={`chat-frame ${open ? 'open' : ''} ${expanded ? 'expanded' : ''}`} aria-hidden={!open}>
				<header className="chat-header">
					<div className="chat-header-identity">
						<div className="chat-header-avatar">
							<GoldenTicketAiMark />
						</div>
						<div className="chat-header-copy">
							<strong>Golden Ticket AI</strong>
							<span>Your Study Abroad Assistant</span>
							<div className="chat-status">
								<i aria-hidden="true" />
								<span>Online</span>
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
								<div className="ai-message-avatar"><GoldenTicketAiMark /></div>
								<div className="ai-welcome-bubble">
									<strong>👋 Welcome to Golden Ticket AI!</strong>
									<span>I can help you with:</span>
									<ul>
										<li>🎓 Scholarships</li>
										<li>🏛 Universities</li>
										<li>🌍 Study Countries</li>
										<li>🛂 Visa Requirements</li>
										<li>📄 Documents &amp; Applications</li>
										<li>✍️ Motivation Letters</li>
										<li>🗣 Interview Preparation</li>
									</ul>
									<p>What would you like to know today?</p>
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
										<div className="msg-left">Golden Ticket AI is typing…</div>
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
						<label className="sr-only" htmlFor="golden-ticket-ai-input">Ask Golden Ticket AI</label>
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
