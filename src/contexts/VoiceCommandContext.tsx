import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { useNavigate } from "react-router-dom";
import { io, Socket } from "socket.io-client";

type CommandAction = {
  command: string;
  action: (command?: string) => void;
  description: string;
};

type VoiceCommandContextType = {
  isListening: boolean;
  transcript: string;
  startListening: () => void;
  stopListening: () => void;
  processTextCommand: (text: string) => void;
  registerCommands: (commands: CommandAction[]) => void;
  availableCommands: CommandAction[];
  lastProcessedCommand: string | null;
  errorMessage: string | null;
  isSpeaking: boolean;
  speak: (text: string) => void;
  socketConnected: boolean;
};

const VoiceCommandContext = createContext<VoiceCommandContextType | undefined>(
  undefined,
);

// Export the hook as a named function declaration instead of an arrow function
// This helps with HMR compatibility in Vite
export function useVoiceCommands() {
  const context = useContext(VoiceCommandContext);
  if (context === undefined) {
    throw new Error(
      "useVoiceCommands must be used within a VoiceCommandProvider",
    );
  }
  return context;
}

// Safe hook that provides fallback values when provider is not available
export function useSafeVoiceCommands() {
  const context = useContext(VoiceCommandContext);

  // Return mock implementation when context is not available
  if (context === undefined) {
    return {
      isListening: false,
      transcript: "",
      startListening: () => {},
      stopListening: () => {},
      processTextCommand: () => {},
      registerCommands: () => {},
      availableCommands: [],
      lastProcessedCommand: null,
      errorMessage: null,
      isSpeaking: false,
      speak: () => {},
      socketConnected: false,
    };
  }

  return context;
}

type VoiceCommandProviderProps = {
  children: React.ReactNode;
};

// Socket instance outside component to persist across renders
let socket: Socket | null = null;

export const VoiceCommandProvider: React.FC<VoiceCommandProviderProps> = ({
  children,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [availableCommands, setAvailableCommands] = useState<CommandAction[]>(
    [],
  );
  const [lastProcessedCommand, setLastProcessedCommand] = useState<
    string | null
  >(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);
  const navigate = useNavigate();

  // Initialize speech recognition
  const [recognition, setRecognition] = useState<SpeechRecognition | null>(
    null,
  );

  // Initialize Socket.IO connection
  useEffect(() => {
    if (!socket) {
      socket = io("http://localhost:4000"); // Update with backend URL if hosted elsewhere

      socket.on("connect", () => {
        console.log("Connected to Elila socket");
        setSocketConnected(true);
      });

      socket.on("disconnect", () => {
        console.log("Disconnected from Elila socket");
        setSocketConnected(false);
      });

      socket.on("elila_response", (data) => {
        console.log("Elila response:", data);
        if (data.message) {
          speak(data.message);
        }
      });
    }

    return () => {
      if (socket) {
        socket.off("connect");
        socket.off("disconnect");
        socket.off("elila_response");
      }
    };
  }, []);

  useEffect(() => {
    if (
      (typeof window !== "undefined" && "SpeechRecognition" in window) ||
      "webkitSpeechRecognition" in window
    ) {
      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognitionInstance = new SpeechRecognition();

      recognitionInstance.continuous = true;
      recognitionInstance.interimResults = true;
      recognitionInstance.lang = "en-US";

      recognitionInstance.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map((result) => result[0])
          .map((result) => result.transcript)
          .join("");

        setTranscript(transcript);

        // Process final results
        if (event.results[0].isFinal) {
          processTextCommand(transcript);
        }
      };

      recognitionInstance.onerror = (event) => {
        console.error("Speech recognition error", event.error);
        setErrorMessage(`Speech recognition error: ${event.error}`);
        setIsListening(false);
      };

      recognitionInstance.onend = () => {
        setIsListening(false);
      };

      setRecognition(recognitionInstance);
    } else {
      console.warn("Speech recognition not supported in this browser");
      setErrorMessage(
        "Speech recognition is not supported in your browser. Please try using text commands instead.",
      );
    }

    // Add default navigation commands
    registerCommands([
      {
        command: "go to home",
        action: () => navigate("/dashboard"),
        description: "Navigate to the home dashboard",
      },
      {
        command: "go to marketplace",
        action: () => navigate("/marketplace"),
        description: "Navigate to the marketplace",
      },
      {
        command: "go to services",
        action: () => navigate("/services"),
        description: "Navigate to the services page",
      },
      {
        command: "go to profile",
        action: () => navigate("/profile"),
        description: "Navigate to your profile",
      },
      {
        command: "go to history",
        action: () => navigate("/history"),
        description: "Navigate to your service history",
      },
      {
        command: "go to support",
        action: () => navigate("/support"),
        description: "Navigate to the support page",
      },
      {
        command: "help",
        action: () => {
          const helpText =
            "Available commands: " +
            availableCommands.map((cmd) => cmd.command).join(", ");
          speak(helpText);
        },
        description: "List all available commands",
      },
    ]);

    return () => {
      if (recognition) {
        recognition.onresult = null;
        recognition.onend = null;
        recognition.onerror = null;
        stopListening();
      }
    };
  }, [navigate]);

  const startListening = useCallback(() => {
    if (recognition) {
      try {
        recognition.start();
        setIsListening(true);
        setErrorMessage(null);
        speak("Listening for commands");
      } catch (error) {
        console.error("Error starting speech recognition:", error);
        setErrorMessage("Could not start listening. Please try again.");
      }
    } else {
      setErrorMessage("Speech recognition is not available");
    }
  }, [recognition]);

  const stopListening = useCallback(() => {
    if (recognition && isListening) {
      recognition.stop();
      setIsListening(false);
    }
  }, [recognition, isListening]);

  const registerCommands = useCallback((commands: CommandAction[]) => {
    setAvailableCommands((prevCommands) => {
      // Filter out any duplicate commands
      const existingCommandTexts = prevCommands.map((cmd) => cmd.command);
      const newCommands = commands.filter(
        (cmd) => !existingCommandTexts.includes(cmd.command),
      );
      return [...prevCommands, ...newCommands];
    });
  }, []);

  const processTextCommand = useCallback(
    (text: string) => {
      const lowerText = text.toLowerCase().trim();
      setLastProcessedCommand(lowerText);

      // Find matching command - handle wildcard commands
      const exactMatchCommand = availableCommands.find(
        (cmd) => cmd.command.toLowerCase() === lowerText,
      );

      // Check for exact match first
      if (exactMatchCommand) {
        speak(`Executing command: ${exactMatchCommand.command}`);
        exactMatchCommand.action();
        setErrorMessage(null);
        return;
      }

      // Check for wildcard commands (ending with *)
      const wildcardCommand = availableCommands.find((cmd) => {
        if (cmd.command.endsWith("*")) {
          const prefix = cmd.command.slice(0, -1).toLowerCase();
          return lowerText.startsWith(prefix);
        }
        return false;
      });

      if (wildcardCommand) {
        speak(`Executing command`);
        wildcardCommand.action(lowerText);
        setErrorMessage(null);
        return;
      }

      // Check for partial matches as fallback
      const partialMatchCommand = availableCommands.find((cmd) =>
        lowerText.includes(cmd.command.toLowerCase()),
      );

      if (partialMatchCommand) {
        speak(`Executing command: ${partialMatchCommand.command}`);
        partialMatchCommand.action();
        setErrorMessage(null);
      } else {
        // If no local command matches, send to Elila server
        if (socket && socket.connected) {
          speak(`Sending command to Elila: "${lowerText}"`);
          socket.emit("user_message", { message: lowerText });
          setErrorMessage(null);
        } else {
          const errorMsg = `Command not recognized: "${lowerText}". Say "help" for available commands.`;
          setErrorMessage(errorMsg);
          speak(errorMsg);
        }
      }
    },
    [availableCommands],
  );

  const speak = useCallback((text: string) => {
    if (!("speechSynthesis" in window)) {
      console.warn("Speech synthesis not supported");
      return;
    }

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    setIsSpeaking(true);

    utterance.onend = () => {
      setIsSpeaking(false);
    };

    utterance.onerror = (event) => {
      console.error("Speech synthesis error", event);
      setIsSpeaking(false);
    };

    window.speechSynthesis.speak(utterance);
  }, []);

  return (
    <VoiceCommandContext.Provider
      value={{
        isListening,
        transcript,
        startListening,
        stopListening,
        processTextCommand,
        registerCommands,
        availableCommands,
        lastProcessedCommand,
        errorMessage,
        isSpeaking,
        speak,
        socketConnected,
      }}
    >
      {children}
    </VoiceCommandContext.Provider>
  );
};
