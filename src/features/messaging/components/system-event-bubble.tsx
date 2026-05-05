interface SystemEventBubbleProps {
  text: string;
}

export const SystemEventBubble = ({ text }: SystemEventBubbleProps) => {
  if (text.trim() === "") return null;

  return (
    <div className="flex justify-center py-1">
      <div className="max-w-[80%] rounded-full border border-dashed border-slate-300 bg-slate-50 px-3 py-1.5 text-center dark:border-navy-500 dark:bg-navy-700">
        <p className="text-xs text-slate-600 dark:text-slate-300">{text}</p>
      </div>
    </div>
  );
};
