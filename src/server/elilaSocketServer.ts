import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import { ChatOpenAI } from "langchain/chat_models/openai";
import { initializeAgentExecutorWithOptions } from "langchain/agents";
import { ConversationBufferMemory } from "langchain/memory";
import { Tool } from "langchain/tools";
import { SystemMessage } from "langchain/schema";

// === Tools for Elila's agents ===
const trackingTool = new Tool({
  name: "TrackOrder",
  func: async (input: string) => {
    const mockTracking = {
      "123": "Your package is en route. ETA: 8 mins.",
      "456": "Delivered an hour ago.",
    };
    return mockTracking[input] || "No tracking information available.";
  },
  description: "Check the status of an order using the tracking ID.",
});

const supportTool = new Tool({
  name: "SupportAgent",
  func: async () => "Connecting you with support...",
  description: "Contact human support or file a complaint.",
});

const pricingTool = new Tool({
  name: "PriceEstimator",
  func: async () => "Estimated price: $25.00 based on your region and volume.",
  description: "Estimate the cost of a pickup based on service parameters.",
});

const toolsMap = {
  tracking: trackingTool,
  support: supportTool,
  pricing: pricingTool,
};

function routeIntent(input: string): keyof typeof toolsMap {
  if (input.match(/(track|status|order|delivery|pickup)/i)) return "tracking";
  if (input.match(/(support|help|agent|issue|problem)/i)) return "support";
  if (input.match(/(price|cost|how much|estimate)/i)) return "pricing";
  return "support";
}

// === Express + Socket.IO setup ===
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

app.use(cors());

io.on("connection", (socket) => {
  console.log("New client connected:", socket.id);

  const memory = new ConversationBufferMemory({ memoryKey: "chat_history" });

  socket.on("user_message", async ({ message }) => {
    if (!message) return;

    const agentKey = routeIntent(message);
    const tool = toolsMap[agentKey];
    const llm = new ChatOpenAI({ temperature: 0.3 });

    socket.emit("elila_typing", { agent: agentKey });

    try {
      const executor = await initializeAgentExecutorWithOptions([tool], llm, {
        agentType: "chat-conversational-react-description",
        memory,
        verbose: true,
        systemMessage: new SystemMessage({
          content: `You are the ${agentKey} agent for a logistics app. Help users based on your expertise.`,
        }),
      });

      const result = await executor.run(message);
      socket.emit("elila_response", { agent: agentKey, result });
    } catch (error) {
      console.error("Elila Socket Error:", error);
      socket.emit("elila_error", { error: "Failed to process message." });
    }
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Elila Socket Server is running on port ${PORT}`);
});
