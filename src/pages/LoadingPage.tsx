export default function LoadingPage() {
  return (
    <div role="status" className="flex flex-1 items-center justify-center gap-3 p-16">
      <span className="size-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      Yükleniyor…
    </div>
  );
}
