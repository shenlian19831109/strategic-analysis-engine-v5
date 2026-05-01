import axios from "axios";

export interface DeepSeekMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface DeepSeekResponse {
  thinking: string;
  answer: string;
}

export class DeepSeekProvider {
  private apiKey: string;
  private apiUrl: string = "https://api.deepseek.com/chat/completions";
  private model: string = "deepseek-chat";

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.DEEPSEEK_API_KEY || "";
    if (!this.apiKey) {
      throw new Error("DEEPSEEK_API_KEY environment variable is not set");
    }
  }

  async thinkingCompleteWithSystem(
    systemPrompt: string,
    userPrompt: string,
    reasoningEffort: "low" | "medium" | "high" = "medium"
  ): Promise<DeepSeekResponse> {
    const messages: DeepSeekMessage[] = [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ];

    try {
      const response = await axios.post(
        this.apiUrl,
        {
          model: this.model,
          messages,
          thinking: {
            type: "enabled",
            budget_tokens: this.getBudgetTokens(reasoningEffort),
          },
          temperature: 1,
          max_tokens: 16000,
        },
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            "Content-Type": "application/json",
          },
          timeout: 60000,
        }
      );

      const content = response.data.choices[0].message.content;
      const thinkingContent = response.data.choices[0].message.thinking || "";

      return {
        thinking: thinkingContent,
        answer: content,
      };
    } catch (error: any) {
      console.error("[DeepSeekProvider] API Error:", error.response?.data || error.message);
      throw new Error(`DeepSeek API error: ${error.message}`);
    }
  }

  private getBudgetTokens(reasoningEffort: "low" | "medium" | "high"): number {
    switch (reasoningEffort) {
      case "low":
        return 1000;
      case "medium":
        return 5000;
      case "high":
        return 10000;
      default:
        return 5000;
    }
  }
}
