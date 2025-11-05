import { createClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/dashboard-header";
import { EditMemberForm } from "@/components/edit-member-form";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import Image from "next/image";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditMemberPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: member, error } = await supabase
    .from("guild_members")
    .select(
      `
      *,
      progress (*)
    `
    )
    .eq("id", id)
    .single();

  if (error || !member) {
    notFound();
  }

  return (
    <div className="min-h-screen relative">
      {/* Background Image */}
      <div className="fixed inset-0 z-0">
        <Image
          src="/assetsoul/hadesbg.webp"
          alt="Hades Background"
          fill
          className="object-cover"
          priority
        />
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-slate-900/95"></div>
      </div>

      {/* Content */}
      <div className="relative z-10">
        <DashboardHeader />

        <main className="ml-0 md:ml-64 pt-20 md:pt-8 px-4 py-8 transition-all">
          <div className="max-w-[1400px] mx-auto">
            <Link href="/dashboard">
              <Button
                variant="ghost"
                className="mb-6 text-slate-400 hover:bg-slate-500/10 hover:text-slate-200 cursor-pointer"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
              </Button>
            </Link>

            <EditMemberForm member={member} />
          </div>
        </main>
      </div>
    </div>
  );
}
