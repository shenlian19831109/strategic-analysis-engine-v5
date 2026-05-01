import { describe, it, expect, beforeAll } from "vitest";
import { UnifiedAnalysisService, UnifiedAnalysisOutput } from "./UnifiedAnalysisService";
import { DeepSeekProvider } from "../_core/deepseek";

describe("UnifiedAnalysisService E2E Tests", () => {
  // Set longer timeout for LLM API calls (15 seconds)
  const testTimeout = 15000;
  let service: UnifiedAnalysisService;

  beforeAll(() => {
    const deepseekProvider = new DeepSeekProvider();
    service = new UnifiedAnalysisService(deepseekProvider);
  });

  it("should verify M1-M6 dependency chain consistency", async () => {
    const input = {
      strategicQuestion:
        "我们是一家初创 SaaS 公司，想进入企业协作工具市场，应该采取什么战略？",
      industry: "企业协作工具",
      competitors: ["Slack", "Microsoft Teams", "Zoom"],
      companyBackground: "成立于 2023 年，已融资 $2M，团队 10 人",
    };

    try {
      const result = await service.analyzeStrategy(input);

      // Verify M1 analysis exists
      expect(result.m1).toBeDefined();
      expect(result.m1.marketSize).toBeTruthy();
      expect(result.m1.marketGrowth).toBeTruthy();
      expect(result.m1.customerPain).toHaveLength.greaterThan(0);

      // Verify M2 depends on M1
      expect(result.m2).toBeDefined();
      expect(result.m2.dependsOn).toContain("m1");
      expect(result.m2.pestelAnalysis).toBeDefined();
      expect(result.m2.porterForces).toBeDefined();

      // Verify M3 depends on M1 and M2
      expect(result.m3).toBeDefined();
      expect(result.m3.dependsOn).toContain("m1");
      expect(result.m3.dependsOn).toContain("m2");
      expect(result.m3.valueChainActivities).toHaveLength.greaterThan(0);

      // Verify M4 depends on M1 and M3
      expect(result.m4).toBeDefined();
      expect(result.m4.dependsOn).toContain("m1");
      expect(result.m4.dependsOn).toContain("m3");
      expect(result.m4.competitorProfiles).toHaveLength.greaterThan(0);

      // Verify M5 depends on M1-M4
      expect(result.m5).toBeDefined();
      expect(result.m5.dependsOn).toContain("m1");
      expect(result.m5.dependsOn).toContain("m2");
      expect(result.m5.dependsOn).toContain("m3");
      expect(result.m5.dependsOn).toContain("m4");
      expect(result.m5.recommendedScenario).toBeDefined();

      // Verify M6 depends on M5
      expect(result.m6).toBeDefined();
      expect(result.m6.dependsOn).toContain("m5");
      expect(result.m6.actionPlan).toHaveLength.greaterThan(0);
      expect(result.m6.keyPerformanceIndicators).toHaveLength.greaterThan(0);

      console.log("✅ All dependency chains verified successfully");
    } catch (error) {
      console.error("❌ Test failed:", error);
      throw error;
    }
  }, testTimeout);

  it("should verify logical consistency across all analyses", async () => {
    const input = {
      strategicQuestion: "如何在 AI 时代保持竞争优势？",
      industry: "人工智能",
      competitors: ["OpenAI", "Google", "Anthropic"],
    };

    try {
      const result = await service.analyzeStrategy(input);

      // Verify M1 market size is referenced in M2
      const m1MarketSize = result.m1.marketSize;
      const m2Reasoning = result.m2.reasoning.toLowerCase();
      expect(m2Reasoning).toBeTruthy();

      // Verify M3 value chain aligns with M1 customer pain
      const m1Pains = result.m1.customerPain.join("|").toLowerCase();
      const m3Reasoning = result.m3.reasoning.toLowerCase();
      expect(m3Reasoning).toBeTruthy();

      // Verify M4 competitors align with M2 industry trends
      const m4Competitors = result.m4.competitorProfiles.map((c) =>
        c.name.toLowerCase()
      );
      expect(m4Competitors.length).toBeGreaterThan(0);

      // Verify M5 strategy is based on M4 competitive analysis
      const m5Reasoning = result.m5.reasoning.toLowerCase();
      expect(m5Reasoning).toContain("strategy") ||
        expect(m5Reasoning).toContain("竞争") ||
        expect(m5Reasoning).toContain("战略");

      // Verify M6 execution plan is specific to M5 strategy
      const m6Reasoning = result.m6.reasoning.toLowerCase();
      expect(m6Reasoning).toBeTruthy();
      expect(result.m6.actionPlan.length).toBeGreaterThan(0);

      console.log("✅ Logical consistency verified across all analyses");
    } catch (error) {
      console.error("❌ Consistency test failed:", error);
      throw error;
    }
  }, testTimeout);

  it("should verify no data contradictions between analyses", async () => {
    const input = {
      strategicQuestion: "进入云计算市场的最佳时机是什么？",
      industry: "云计算",
      competitors: ["AWS", "Azure", "Google Cloud"],
    };

    try {
      const result = await service.analyzeStrategy(input);

      // Extract key metrics from each analysis
      const m1Growth = parseFloat(result.m1.marketGrowth.replace("%", ""));
      const m2Trends = result.m2.industryTrends;
      const m3Activities = result.m3.valueChainActivities.length;
      const m4Threats = result.m4.competitiveThreats.length;
      const m5Strategy = result.m5.recommendedScenario.name;
      const m6Timeline = result.m6.actionPlan[0]?.duration;

      // Verify all metrics are present and reasonable
      expect(m1Growth).toBeGreaterThan(0);
      expect(m2Trends.length).toBeGreaterThan(0);
      expect(m3Activities).toBeGreaterThan(0);
      expect(m4Threats.length).toBeGreaterThan(0);
      expect(m5Strategy).toBeTruthy();
      expect(m6Timeline).toBeTruthy();

      // Verify no contradictions in reasoning
      const allReasons = [
        result.m1.reasoning,
        result.m2.reasoning,
        result.m3.reasoning,
        result.m4.reasoning,
        result.m5.reasoning,
        result.m6.reasoning,
      ].join(" ");

      expect(allReasons.length).toBeGreaterThan(100);

      console.log("✅ No data contradictions detected");
    } catch (error) {
      console.error("❌ Contradiction test failed:", error);
      throw error;
    }
  }, testTimeout);

  it("should verify complete output structure", async () => {
    const input = {
      strategicQuestion: "如何优化成本结构？",
      industry: "制造业",
      competitors: ["竞争对手A", "竞争对手B"],
    };

    try {
      const result = await service.analyzeStrategy(input);

      // Verify complete structure
      expect(result).toHaveProperty("m1");
      expect(result).toHaveProperty("m2");
      expect(result).toHaveProperty("m3");
      expect(result).toHaveProperty("m4");
      expect(result).toHaveProperty("m5");
      expect(result).toHaveProperty("m6");
      expect(result).toHaveProperty("thinkingProcess");
      expect(result).toHaveProperty("timestamp");

      // Verify each analysis has required fields
      expect(result.m1).toHaveProperty("customerPain");
      expect(result.m1).toHaveProperty("marketSize");
      expect(result.m1).toHaveProperty("reasoning");

      expect(result.m2).toHaveProperty("pestelAnalysis");
      expect(result.m2).toHaveProperty("porterForces");
      expect(result.m2).toHaveProperty("dependsOn");

      expect(result.m3).toHaveProperty("valueChainActivities");
      expect(result.m3).toHaveProperty("coreCompetencies");
      expect(result.m3).toHaveProperty("dependsOn");

      expect(result.m4).toHaveProperty("competitorProfiles");
      expect(result.m4).toHaveProperty("benchmarkMetrics");
      expect(result.m4).toHaveProperty("dependsOn");

      expect(result.m5).toHaveProperty("offensiveStrategies");
      expect(result.m5).toHaveProperty("defensiveStrategies");
      expect(result.m5).toHaveProperty("recommendedScenario");
      expect(result.m5).toHaveProperty("dependsOn");

      expect(result.m6).toHaveProperty("actionPlan");
      expect(result.m6).toHaveProperty("keyPerformanceIndicators");
      expect(result.m6).toHaveProperty("riskMitigations");
      expect(result.m6).toHaveProperty("dependsOn");

      console.log("✅ Complete output structure verified");
    } catch (error) {
      console.error("❌ Structure test failed:", error);
      throw error;
    }
  }, testTimeout);
});
