export default function ErrorAlert({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div className="bg-primary-soft border border-primary/20 rounded-xl p-3 text-sm text-primary text-center">
      {message}
    </div>
  );
}
