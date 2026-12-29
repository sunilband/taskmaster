import Link from "next/link";
import { Logo } from "@/components/logo";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TAGLINE } from "@/utils/site";

export function AuthCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="w-full max-w-sm animate-in py-6 duration-300 fade-in slide-in-from-bottom-4">
      <CardHeader className="px-6">
        <Link href="/" className="justify-self-start">
          <Logo />
        </Link>
        <CardDescription>{TAGLINE}</CardDescription>
        <CardTitle className="mt-4 font-heading text-4xl leading-none">
          <h1>{title}</h1>
        </CardTitle>
      </CardHeader>
      <CardContent className="px-6">{children}</CardContent>
    </Card>
  );
}
