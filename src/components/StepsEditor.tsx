"use client";


type StepsEditorProps = {
  steps: string[];
  onChange: (steps: string[]) => void;
};

export default function StepsEditor({ steps, onChange }: StepsEditorProps) {
  const addStep = () => {
    onChange([...steps, ""]);
  };

  const updateStep = (index: number, value: string) => {
    const newSteps = [...steps];
    newSteps[index] = value;
    onChange(newSteps);
  };

  const removeStep = (index: number) => {
    onChange(steps.filter((_, i) => i !== index));
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <p className="font-semibold" style={{ color: "#5d4037" }}>👩‍🍳 做法步驟</p>
        <button type="button" onClick={addStep} className="cute-btn text-sm text-white px-4" style={{ background: "#c8e6c9", color: "#246328" }}>
          ＋ 新增步驟
        </button>
      </div>
      {steps.length === 0 && (
        <p className="text-sm" style={{ color: "#79594f" }}>尚未加入步驟，點擊上方按鈕新增</p>
      )}
      {steps.map((step, i) => (
        <div key={i} className="flex items-start gap-3">
          <span className="mt-3 w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0" style={{ background: "#b83b63" }}>
            {i + 1}
          </span>
          <textarea
            aria-label={`步驟 ${i + 1}`} value={step}
            onChange={(e) => updateStep(i, e.target.value)}
            placeholder={`步驟 ${i + 1}：描述這個步驟...`}
            rows={2}
            className="cute-input flex-1 resize-y"
          />
          <button type="button" onClick={() => removeStep(i)} className="mt-2 text-lg hover:opacity-70" aria-label={`刪除步驟 ${i + 1}`}>
            ❌
          </button>
        </div>
      ))}
    </div>
  );
}
