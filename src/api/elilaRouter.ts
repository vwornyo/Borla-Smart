import { NextApiRequest, NextApiResponse } from "next";
import { ChatOpenAI } from "@langchain/openai";
import { initializeAgentExecutorWithOptions } from "langchain/agents";
import { ConversationBufferMemory } from "langchain/memory";
import { SystemMessage } from "langchain/schema";
import { Tool } from "langchain/tools";

// === Define domain-specific tools ===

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

// === Create domain-specific agents ===

const llm = new ChatOpenAI({ temperature: 0.3 });
const memory = new ConversationBufferMemory({ memoryKey: "chat_history" });

async function createSubAgent(tool: Tool, systemPrompt: string) {
  return await initializeAgentExecutorWithOptions([tool], llm, {
    agentType: "chat-conversational-react-description",
    verbose: true,
    memory,
    systemMessage: new SystemMessage({ content: systemPrompt }),
  });
}

const agentsMap = {
  tracking: async () =>
    await createSubAgent(
      trackingTool,
      "You are the Tracking Agent. Help users check the real-time status of their orders.",
    ),
  support: async () =>
    await createSubAgent(
      supportTool,
      "You are the Support Agent. Handle complaints and connect users to customer service.",
    ),
  pricing: async () =>
    await createSubAgent(
      pricingTool,
      "You are the Pricing Agent. Help users estimate the cost of services.",
    ),
};

// === Simple Router Function ===

function routeIntent(input: string): keyof typeof agentsMap {
  if (input.match(/(track|status|order|delivery|pickup)/i)) return "tracking";
  if (input.match(/(support|help|agent|issue|problem)/i)) return "support";
  if (input.match(/(price|cost|how much|estimate)/i)) return "pricing";
  return "support";
}

// === Main API Handler ===

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  const { input } = req.body;
  if (!input) return res.status(400).json({ error: "Input is required" });

  try {
    const agentKey = routeIntent(input);
    const executor = await agentsMap[agentKey]();
    const result = await executor.run(input);
    res.status(200).json({ agent: agentKey, result });
  } catch (error) {
    console.error("Elila Router Error:", error);
    res.status(500).json({ error: "Router failed to process request" });
  }
}
