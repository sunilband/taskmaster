import Threads from "@/components/threads";

// Shared by login, signup and recover, so the background keeps moving between them.
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative isolate flex min-h-dvh items-center justify-center p-6">
      <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <Threads color="#0a0a0a" opacity={0.6} parting={0.4} />
      </div>
      {children}
    </main>
  );
}
