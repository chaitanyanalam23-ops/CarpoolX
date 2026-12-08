export default function ChatLegend() {
  return (
    <div className="h-8 px-4 flex gap-4 text-xs border-b bg-gray-50">
      <LegendDot color="green" label="Group" />
      <LegendDot color="blue" label="Private" />
      <LegendDot color="gray" label="Inactive" />
    </div>
  );
}

const LegendDot = ({ color, label }) => (
  <div className="flex items-center gap-1">
    <span className={`w-3 h-3 bg-${color}-400 rounded-full`} />
    {label}
  </div>
);
