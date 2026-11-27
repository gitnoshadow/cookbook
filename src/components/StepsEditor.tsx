"use client";
import AnimatedListEditor from "./AnimatedListEditor";

export default function StepsEditor({ steps, onChange }: { steps: string[]; onChange: (steps: string[]) => void }) {
  return <AnimatedListEditor kind="steps" values={steps} onChange={onChange} />;
}
