// "──── or ────" line between the email form and the Google button
export default function OrDivider() {
  return (
    <div className="flex items-center gap-3 text-xs text-gray-500">
      <span className="h-px flex-1 bg-gray-200" />
      or
      <span className="h-px flex-1 bg-gray-200" />
    </div>
  );
}
