import { CopilotRuntime, OpenAIAdapter } from "@copilotkit/runtime";
import { NextRequest } from "next/server";

export const POST = async (req: NextRequest) => {
  const copilotRuntimeHandler = new CopilotRuntime({
    actions: [],
  });

  const openaiAdapter = new OpenAIAdapter({
    // 这里可以配置 OpenAI API Key
    // apiKey: process.env.OPENAI_API_KEY,
  });

  return copilotRuntimeHandler.handleRequest(req, openaiAdapter);
};
