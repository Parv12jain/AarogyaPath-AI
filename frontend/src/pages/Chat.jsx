
import { useState, useEffect, useRef } from "react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import {
  Bot,
  User,
  Send,
  AlertTriangle,
  Plus,
  Sparkles,
  ShieldCheck,
  Stethoscope,
  Hospital,
  Wallet,
  ArrowUpRight,
  MessageSquare,
  Copy,
  Check,
  Globe,
  Info,
  LoaderCircle,
} from "lucide-react";

import { sendMessage } from "../api/client";
import { getError } from "../utils/format";
import HospitalCard from "../components/HospitalCard";

// SUGGESTED HEALTHCARE QUESTIONS

const suggestions = [
  {
    title: "Find affordable treatment",
    description: "Explore treatment options within your budget.",
    icon: Wallet,
    color: "bg-teal-50 text-teal-700",
    query:
      "My doctor advised gallbladder surgery in Sagar. My budget is 25000 rupees. Find affordable hospitals.",
  },
  {
    title: "Discover hospitals",
    description: "Search hospitals by location and category.",
    icon: Hospital,
    color: "bg-sky-50 text-sky-700",
    query: "Find government hospitals in Bhopal.",
  },
  {
    title: "Understand treatment costs",
    description: "Explore estimated medical expenses.",
    icon: Stethoscope,
    color: "bg-indigo-50 text-indigo-700",
    query:
      "My doctor advised knee replacement surgery. What are the estimated costs in Indore?",
  },
  {
    title: "हिंदी में सवाल पूछें",
    description: "अपनी भाषा में स्वास्थ्य खर्च की जानकारी पाएं।",
    icon: Globe,
    color: "bg-amber-50 text-amber-700",
    query:
      "मुझे सागर में मोतियाबिंद के ऑपरेशन का खर्च जानना है। मेरा बजट 15000 रुपये है।",
  },
];

// FOLLOW-UP SUGGESTIONS

const followUps = [
  "Show government hospital options.",
  "What if I choose a private room?",
  "Show options with a lower estimated cost.",
];

export default function Chat() {

  const [messages, setMessages] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [copyError, setCopyError] = useState("");

  const bottomRef = useRef(null);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const requestRef = useRef(false);
  const copyTimerRef = useRef(null);

  const reduceMotion = useReducedMotion();

  // SCROLL TO LATEST MESSAGE

  useEffect(() => {

    const container = scrollRef.current;

    if (container) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: reduceMotion ? "auto" : "smooth",
      });
    }

  }, [messages, loading, reduceMotion]);

  useEffect(() => {

    return () => {
      clearTimeout(copyTimerRef.current);
    };

  }, []);

  // START NEW CONVERSATION

  const newConversation = () => {

    if (requestRef.current) return;

    clearTimeout(copyTimerRef.current);

    setMessages([]);
    setQuery("");
    setCopiedIndex(null);
    setCopyError("");

    inputRef.current?.focus();

  };

  // COPY ASSISTANT RESPONSE

  const copyResponse = async (content, index) => {

    try {

      setCopyError("");

      await navigator.clipboard.writeText(content);

      setCopiedIndex(index);

      clearTimeout(copyTimerRef.current);

      copyTimerRef.current = setTimeout(() => {
        setCopiedIndex(null);
      }, 2000);

    } catch {

      setCopyError(
        "Unable to copy automatically. Select and copy the response manually."
      );

    }

  };

  // SUBMIT MESSAGE WITH CONVERSATIONAL MEMORY

  const submit = async (text) => {

    const cleanText = text.trim();

    if (
      cleanText.length < 2 ||
      cleanText.length > 3000 ||
      requestRef.current
    ) return;

    requestRef.current = true;

    setMessages((previous) => [
      ...previous,
      {
        role: "user",
        content: cleanText,
      },
    ]);

    setQuery("");
    setLoading(true);
    setCopyError("");

    try {

      // PRESERVE LAST 10 VALID CONVERSATION MESSAGES

      const history = messages
        .filter(
          (message) =>
            !message.error &&
            typeof message.content === "string" &&
            message.content.trim().length > 0
        )
        .slice(-10)
        .map((message) => ({
          role: message.role,
          content: message.content.slice(0, 6000),
        }));

      const result = await sendMessage(
        cleanText,
        history
      );

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content:
            result.response ||
            "No response was returned. Please try again.",
          recommendations:
            result.recommendations ?? [],
          emergency: result.emergency,
        },
      ]);

    } catch (error) {

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: getError(error),
          error: true,
        },
      ]);

    } finally {

      requestRef.current = false;
      setLoading(false);

    }

  };

  const lastMessage = messages[messages.length - 1];

  const showFollowUps =
    !loading &&
    lastMessage?.role === "assistant" &&
    !lastMessage?.emergency &&
    !lastMessage?.error &&
    lastMessage?.recommendations?.some(
      (hospital) => hospital.treatment
    );

  return (

    <div className="space-y-5 pb-4">

      {/* PAGE INTRODUCTION */}

      <div className="flex flex-wrap
        items-center justify-between gap-4">

        <div>

          <p className="text-xs font-semibold
            tracking-widest text-teal-700 mb-2">

            CONVERSATIONAL HEALTHCARE AI

          </p>

          <h1 className="text-3xl md:text-4xl
            font-bold tracking-tight text-slate-900">

            AI Healthcare Assistant

          </h1>

          <p className="text-sm text-slate-500 mt-2">

            Understand healthcare options and plan
            your medical expenses in your language.

          </p>

        </div>

        <button
          type="button"
          disabled={loading}
          onClick={newConversation}
          className="flex items-center gap-2
            bg-white border border-slate-200
            hover:border-teal-400 hover:bg-teal-50
            text-slate-700 font-medium text-sm
            px-4 py-3 rounded-xl shadow-sm"
        >

          <Plus size={18} />

          New Conversation

        </button>

      </div>

      {/* MAIN CHAT WORKSPACE */}

      <div className="bg-white border border-slate-200
        rounded-3xl overflow-hidden
        shadow-sm">

        {/* ASSISTANT HEADER */}

        <div className="flex flex-wrap items-center
          justify-between gap-3 px-4 md:px-6 py-4
          border-b border-slate-200">

          <div className="flex items-center gap-3">

            <div className="relative w-12 h-12
              rounded-2xl bg-gradient-to-br
              from-teal-500 to-teal-700
              text-white flex items-center
              justify-center shadow-md">

              <Bot size={27} />

            </div>

            <div>

              <h2 className="font-bold text-slate-900">

                Aarogya AI

              </h2>

              <p className="text-xs text-slate-500 mt-1">

                Your healthcare financial assistant

              </p>

            </div>

          </div>

          <div className="flex flex-wrap gap-2">

            <span className="inline-flex items-center
              gap-1.5 bg-teal-50 text-teal-700
              border border-teal-100
              rounded-full px-3 py-1.5
              text-[10px] font-medium">

              <MessageSquare size={13} />

              Context enabled

            </span>

            <span className="inline-flex items-center
              gap-1.5 bg-slate-50 text-slate-600
              border border-slate-200
              rounded-full px-3 py-1.5
              text-[10px] font-medium">

              <Globe size={13} />

              English / हिंदी

            </span>

          </div>

        </div>

        {/* PRIVACY AND SAFETY */}

        <div className="flex items-start gap-2
          bg-amber-50 px-4 md:px-6 py-3
          border-b border-amber-100">

          <ShieldCheck
            size={17}
            className="text-amber-700 shrink-0 mt-0.5"
          />

          <p className="text-[11px]
            leading-relaxed text-amber-800">

            Demo only. Do not enter identifiable medical
            records. Conversation context is sent to
            the AI service for processing.
            For emergencies, seek immediate medical help.

          </p>

        </div>

        {/* SCROLLABLE CONVERSATION AREA */}

        <div
          ref={scrollRef}
          className="h-[60vh] min-h-[340px]
            overflow-y-auto bg-[#f8fafc]
            px-3 sm:px-6 py-6 space-y-6"
          role="log"
          aria-label="Healthcare conversation"
          aria-live="polite"
        >

          {/* PREMIUM WELCOME SCREEN */}

          {messages.length === 0 && (

            <motion.div
              initial={
                reduceMotion
                  ? false
                  : { opacity: 0, y: 12 }
              }
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduceMotion ? 0 : 0.4,
              }}
              className="max-w-3xl mx-auto py-5"
            >

              <div className="text-center">

                <div className="relative w-20 h-20
                  mx-auto rounded-3xl
                  bg-gradient-to-br
                  from-[#102e3b] to-teal-600
                  text-white flex items-center
                  justify-center shadow-xl
                  shadow-teal-900/15">

                  <Bot size={42} strokeWidth={1.7} />

                  <div className="absolute -right-2
                    -top-2 bg-white border
                    border-teal-100 text-teal-600
                    rounded-xl p-2 shadow-sm">

                    <Sparkles size={18} />

                  </div>

                </div>

                <p className="text-[10px] font-semibold
                  tracking-[0.2em] text-teal-700 mt-6">

                  INTELLIGENT HEALTHCARE NAVIGATION

                </p>

                <h2 className="text-2xl md:text-3xl
                  font-bold tracking-tight
                  text-slate-900 mt-3">

                  How can I help you today?

                </h2>

                <p className="text-sm text-slate-500
                  leading-relaxed max-w-lg mx-auto mt-3">

                  Explore estimated treatment costs,
                  discover healthcare facilities and
                  compare financial options with AI.

                </p>

              </div>

              {/* INTERACTIVE SUGGESTION CARDS */}

              <div className="grid sm:grid-cols-2
                gap-3 mt-8">

                {suggestions.map(
                  ({
                    title,
                    description,
                    icon: Icon,
                    color,
                    query: suggestion,
                  }) => (

                    <button
                      key={title}
                      type="button"
                      disabled={loading}
                      onClick={() => submit(suggestion)}
                      className="premium-card group
                        text-left p-4"
                    >

                      <div className="flex items-center
                        justify-between gap-3">

                        <div className={`p-3
                          rounded-xl ${color}`}>

                          <Icon size={22} />

                        </div>

                        <ArrowUpRight
                          size={17}
                          className="text-slate-300
                            group-hover:text-teal-600"
                        />

                      </div>

                      <h3 className="font-semibold
                        text-sm text-slate-800 mt-4">

                        {title}

                      </h3>

                      <p className="text-xs text-slate-500
                        leading-relaxed mt-2">

                        {description}

                      </p>

                    </button>

                  )
                )}

              </div>

              <div className="flex flex-wrap
                justify-center gap-4 mt-6
                text-[11px] text-slate-500">

                <span className="flex items-center gap-1.5">

                  <Check size={14}
                    className="text-teal-600" />

                  Budget-aware

                </span>

                <span className="flex items-center gap-1.5">

                  <Check size={14}
                    className="text-teal-600" />

                  Explainable estimates

                </span>

                <span className="flex items-center gap-1.5">

                  <Check size={14}
                    className="text-teal-600" />

                  Multilingual

                </span>

              </div>

            </motion.div>

          )}

          {/* CONVERSATION MESSAGES */}

          {messages.map((message, index) => {

            const isUser = message.role === "user";

            return (

              <motion.div
                key={index}
                initial={
                  reduceMotion
                    ? false
                    : { opacity: 0, y: 8 }
                }
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.25,
                }}
                className="max-w-6xl mx-auto"
              >

                <div className={`flex items-start gap-2
                  sm:gap-3 ${
                    isUser
                      ? "justify-end"
                      : "justify-start"
                  }`}>

                  {/* ASSISTANT AVATAR */}

                  {!isUser && (

                    <div className="w-9 h-9
                      sm:w-10 sm:h-10 rounded-xl
                      bg-gradient-to-br
                      from-teal-500 to-teal-700
                      text-white flex items-center
                      justify-center shrink-0 shadow-sm">

                      <Bot size={22} />

                    </div>

                  )}

                  <div className={`min-w-0 ${
                    isUser
                      ? "max-w-[85%] md:max-w-[75%]"
                      : "flex-1 max-w-[calc(100%-44px)]"
                  }`}>

                    <p className={`text-[11px]
                      font-semibold text-slate-500 mb-2 ${
                        isUser ? "text-right" : ""
                      }`}>

                      {isUser ? "You" : "Aarogya AI"}

                    </p>

                    {/* MESSAGE BUBBLE */}

                    <div className={`rounded-2xl
                      px-4 py-4 text-sm leading-relaxed
                      whitespace-pre-wrap break-words ${
                        message.emergency
                          ? "bg-red-50 border border-red-200 text-red-900"
                          : message.error
                          ? "bg-red-50 border border-red-100 text-red-700"
                          : isUser
                          ? "bg-teal-700 text-white rounded-tr-sm shadow-sm"
                          : "bg-white border border-slate-200 text-slate-700 rounded-tl-sm shadow-sm"
                      }`}>

                      {/* EMERGENCY ALERT */}

                      {message.emergency && (

                        <div className="flex items-start
                          gap-3 mb-4 pb-3
                          border-b border-red-200">

                          <AlertTriangle
                            size={24}
                            className="shrink-0"
                          />

                          <div>

                            <p className="font-bold">

                              Urgent medical attention

                            </p>

                            <p className="text-xs mt-1">

                              Do not delay seeking
                              emergency medical help.

                            </p>

                          </div>

                        </div>

                      )}

                      {message.error && (

                        <p className="font-semibold
                          flex items-center gap-2 mb-2">

                          <Info size={17} />

                          Request unsuccessful

                        </p>

                      )}

                      {message.content}

                    </div>

                    {/* MESSAGE ACTIONS */}

                    {!isUser && !message.error && (

                      <div className="flex items-center
                        gap-3 mt-2">

                        <button
                          type="button"
                          onClick={() =>
                            copyResponse(
                              message.content,
                              index
                            )
                          }
                          className="flex items-center
                            gap-1.5 text-xs
                            text-slate-500
                            hover:text-teal-700
                            px-2 py-1.5 rounded-lg
                            hover:bg-teal-50"
                          aria-label="Copy assistant response"
                        >

                          {copiedIndex === index ? (

                            <>
                              <Check size={14} />
                              Copied
                            </>

                          ) : (

                            <>
                              <Copy size={14} />
                              Copy response
                            </>

                          )}

                        </button>

                      </div>

                    )}

                  </div>

                  {/* USER AVATAR */}

                  {isUser && (

                    <div className="w-9 h-9
                      sm:w-10 sm:h-10 rounded-xl
                      bg-slate-200 text-slate-600
                      flex items-center justify-center
                      shrink-0">

                      <User size={20} />

                    </div>

                  )}

                </div>

                {/* HOSPITAL RECOMMENDATIONS */}

                {!message.emergency &&
                  message.recommendations?.length > 0 && (

                    <div className="mt-5 sm:ml-13
                      space-y-3">

                      <div className="flex flex-wrap
                        items-center justify-between
                        gap-2">

                        <div className="flex items-center
                          gap-2 text-slate-800">

                          <Hospital
                            size={18}
                            className="text-teal-700"
                          />

                          <h3 className="font-bold text-sm">

                            Matching healthcare options

                          </h3>

                        </div>

                        <span className="text-xs
                          text-teal-700 bg-teal-50
                          border border-teal-100
                          px-3 py-1.5 rounded-full">

                          {message.recommendations.length}
                          {" "}options

                        </span>

                      </div>

                      <div className="grid
                        xl:grid-cols-2 gap-4">

                        {message.recommendations.map(
                          (hospital, i) => (

                            <HospitalCard
                              key={`${hospital.hospital_id}-${i}`}
                              hospital={hospital}
                            />

                          )
                        )}

                      </div>

                    </div>

                  )}

              </motion.div>

            );

          })}

          {/* AI PROCESSING INDICATOR */}

          {loading && (

            <motion.div
              initial={
                reduceMotion
                  ? false
                  : { opacity: 0 }
              }
              animate={{ opacity: 1 }}
              className="flex items-start gap-3
                max-w-6xl mx-auto"
              role="status"
            >

              <div className="w-10 h-10
                rounded-xl bg-teal-700
                text-white flex items-center
                justify-center shrink-0">

                <Bot size={22} />

              </div>

              <div className="bg-white border
                border-slate-200 rounded-2xl
                rounded-tl-sm p-4 shadow-sm">

                <div className="flex items-center
                  gap-2 text-sm font-semibold
                  text-teal-700">

                  <LoaderCircle
                    size={18}
                    className="animate-spin"
                  />

                  Aarogya AI is processing your request

                </div>

                <p className="text-xs text-slate-500 mt-2">

                  Checking your healthcare requirements
                  and available information...

                </p>

                <div className="flex gap-1.5 mt-4">

                  {[0, 1, 2].map((dot) => (

                    <motion.span
                      key={dot}
                      className="w-2 h-2 rounded-full
                        bg-teal-500"
                      animate={
                        reduceMotion
                          ? { opacity: 1 }
                          : {
                              opacity: [0.4, 1, 0.4],
                              y: [0, -4, 0],
                            }
                      }
                      transition={{
                        duration: 0.8,
                        repeat: reduceMotion ? 0 : Infinity,
                        delay: dot * 0.15,
                      }}
                    />

                  ))}

                </div>

              </div>

            </motion.div>

          )}

          {/* CONTEXTUAL FOLLOW-UP PROMPTS */}

          {showFollowUps && (

            <div className="max-w-6xl mx-auto
              sm:pl-13 space-y-3">

              <p className="text-xs font-medium
                text-slate-500">

                Continue exploring

              </p>

              <div className="flex flex-wrap gap-2">

                {followUps.map((text) => (

                  <button
                    key={text}
                    type="button"
                    onClick={() => submit(text)}
                    className="flex items-center gap-2
                      bg-white border border-slate-200
                      hover:bg-teal-50
                      hover:border-teal-300
                      rounded-full px-3 py-2
                      text-xs text-teal-700"
                  >

                    {text}

                    <ArrowUpRight size={13} />

                  </button>

                ))}

              </div>

            </div>

          )}

          {copyError && (

            <p role="alert"
              className="text-xs text-red-600">

              {copyError}

            </p>

          )}

          <div ref={bottomRef} />

        </div>

        {/* PREMIUM MESSAGE COMPOSER */}

        <div className="border-t border-slate-200
          bg-white p-3 md:p-5">

          <form
            onSubmit={(event) => {
              event.preventDefault();
              submit(query);
            }}
            className="flex items-end gap-3
              rounded-2xl border border-slate-200
              bg-slate-50 p-2
              focus-within:border-teal-400
              focus-within:ring-2
              focus-within:ring-teal-100"
          >

            <textarea
              ref={inputRef}
              value={query}
              rows={2}
              maxLength={3000}
              onChange={(event) =>
                setQuery(event.target.value)
              }
              onKeyDown={(event) => {

                if (
                  event.key === "Enter" &&
                  !event.shiftKey &&
                  !event.nativeEvent.isComposing
                ) {
                  event.preventDefault();
                  submit(query);
                }

              }}
              placeholder="Ask about treatment costs, hospitals or your healthcare budget..."
              aria-label="Healthcare question"
              className="flex-1 min-w-0 resize-none
                bg-transparent px-3 py-2
                text-sm text-slate-800
                placeholder:text-slate-400
                outline-none focus-visible:outline-none"
            />

            <button
              type="submit"
              disabled={
                loading || query.trim().length < 2
              }
              className="w-11 h-11 shrink-0
                rounded-xl bg-teal-700
                hover:bg-teal-800 text-white
                flex items-center justify-center
                shadow-sm disabled:opacity-40"
              aria-label="Send message"
            >

              {loading ? (

                <LoaderCircle
                  size={20}
                  className="animate-spin"
                />

              ) : (

                <Send size={20} />

              )}

            </button>

          </form>

          <div className="flex flex-wrap
            items-center justify-between gap-2
            mt-3 text-[10px] text-slate-400">

            <span>

              Enter to send · Shift + Enter for new line

            </span>

            <span>

              {query.length}/3000

            </span>

          </div>

          <p className="text-center text-[11px]
            text-slate-500 mt-3">

            AI-powered financial navigation.
            Not medical diagnosis or treatment advice.

          </p>

        </div>

      </div>

    </div>

  );
}
