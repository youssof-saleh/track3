import { describe, expect, it } from "vitest";
import { analyzeConversation, analyzeLatestMessage } from "./intent";
import type { ChatMessage } from "./types";

function user(content: string): ChatMessage {
  return {
    id: content,
    role: "user",
    content,
    createdAt: Date.now(),
  };
}

describe("analyzeConversation", () => {
  it("detects English package comparison", () => {
    const analysis = analyzeConversation([user("compare Gold and Diamond packages")]);

    expect(analysis.detected).toBe(true);
    expect(analysis.intent).toBe("package_comparison");
    expect(analysis.toolInput?.kind).toBe("package_comparison");
    expect(analysis.toolInput).toMatchObject({
      packageNames: ["Gold", "Diamond"],
    });
  });

  it("detects Arabic package comparison", () => {
    const analysis = analyzeConversation([user("قارن بين الباقة الذهبية والفضية")]);

    expect(analysis.detected).toBe(true);
    expect(analysis.intent).toBe("package_comparison");
    expect(analysis.language).toBe("ar");
    expect(analysis.toolInput).toMatchObject({
      packageNames: ["Silver", "Gold"],
    });
  });

  it("detects English network comparison", () => {
    const analysis = analyzeConversation([user("which network is better in Riyadh?")]);

    expect(analysis.detected).toBe(true);
    expect(analysis.intent).toBe("network_comparison");
    expect(analysis.toolInput).toMatchObject({
      city: "Riyadh",
    });
  });

  it("detects Arabic network comparison", () => {
    const analysis = analyzeConversation([user("قارن الشبكات في الرياض")]);

    expect(analysis.detected).toBe(true);
    expect(analysis.intent).toBe("network_comparison");
    expect(analysis.language).toBe("ar");
    expect(analysis.toolInput).toMatchObject({
      city: "Riyadh",
    });
  });

  it("detects English hospital coverage", () => {
    const analysis = analyzeConversation([user("is Dallah Hospital covered?")]);

    expect(analysis.detected).toBe(true);
    expect(analysis.intent).toBe("hospital_coverage");
    expect(analysis.toolInput).toMatchObject({
      hospitalName: "Dallah Hospital",
    });
  });

  it("detects hospital coverage when phrased as Tawuniya coverage", () => {
    const analysis = analyzeLatestMessage([user("does Tawuniya cover Dallah?")]);

    expect(analysis.detected).toBe(true);
    expect(analysis.intent).toBe("hospital_coverage");
    expect(analysis.toolInput).toMatchObject({
      hospitalName: "Dallah Hospital",
    });
  });

  it("detects Arabic hospital coverage", () => {
    const analysis = analyzeConversation([user("هل مستشفى دله مغطى في الشبكة ٧؟")]);

    expect(analysis.detected).toBe(true);
    expect(analysis.intent).toBe("hospital_coverage");
    expect(analysis.language).toBe("ar");
    expect(analysis.toolInput).toMatchObject({
      hospitalName: "Dallah Hospital",
      networkFilters: ["7"],
    });
  });

  it("detects Arabic hospital acceptance phrasing", () => {
    const analysis = analyzeConversation([user("هل مستشفى الحبيب مقبول؟")]);

    expect(analysis.detected).toBe(true);
    expect(analysis.intent).toBe("hospital_coverage");
    expect(analysis.language).toBe("ar");
    expect(analysis.toolInput).toMatchObject({
      hospitalName: "Dr. Sulaiman Al Habib Medical Center",
    });
  });

  it("lets a newer hospital question override older package context", () => {
    const analysis = analyzeConversation([
      user("compare Gold and Diamond packages in Riyadh"),
      user("is Dallah Hospital covered?"),
    ]);

    expect(analysis.detected).toBe(true);
    expect(analysis.intent).toBe("hospital_coverage");
    expect(analysis.toolInput).toMatchObject({
      hospitalName: "Dallah Hospital",
      city: "Riyadh",
    });
  });

  it("lets a newer package question override older network context", () => {
    const analysis = analyzeConversation([
      user("which network is better in Riyadh?"),
      user("compare Silver and Gold packages"),
    ]);

    expect(analysis.detected).toBe(true);
    expect(analysis.intent).toBe("package_comparison");
    expect(analysis.toolInput).toMatchObject({
      packageNames: ["Silver", "Gold"],
      city: "Riyadh",
    });
  });

  it("lets a newer network question override older hospital context", () => {
    const analysis = analyzeConversation([
      user("is Dallah Hospital covered?"),
      user("which network is better in Riyadh?"),
    ]);

    expect(analysis.detected).toBe(true);
    expect(analysis.intent).toBe("network_comparison");
    expect(analysis.toolInput).toMatchObject({
      city: "Riyadh",
    });
  });
});
