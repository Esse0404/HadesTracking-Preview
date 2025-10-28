import { createClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/dashboard-header";
import { EditMemberForm } from "@/components/edit-member-form";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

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
    <div className="min-h-screen">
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
  );
}
