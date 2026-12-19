import type { Tone } from "@/types";
import { rs } from "@/lib/money";

export function toneForDaysLate(days: number): Tone {
  if (days >= 21) return "final";
  if (days >= 7) return "firm";
  return "polite";
}

export function draftReminder(name: string, amount: number, tone: Tone): string {
  const a = rs(amount);
  if (tone === "polite") return `${name} sahib, salam. ${a} ka hisab baqi hai. Jab suhoolat ho ada kar dein. Shukriya.`;
  if (tone === "firm") return `${name} sahib, ${a} kaafi din se baqi hai. Meherbani karke is hafte tak ada kar dein. Shukriya.`;
  return `${name} sahib, ${a} ki adaigi ab zaroori hai. Aaj ya kal tak ada na hui to hum aglay qadam par ghor karenge.`;
}
