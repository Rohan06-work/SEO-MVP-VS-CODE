import { getSupabaseClient } from "@/lib/supabaseClient";
import type { Project } from "@/models/types";

export async function fetchProjects(): Promise<Project[]> {
  const supabase = getSupabaseClient();
  const response = await supabase.from("projects").select("*").order("created_at", { ascending: false });

  if (response.error) {
    throw response.error;
  }

  return (response.data ?? []) as Project[];
}

export async function fetchProjectById(projectId: string): Promise<Project | null> {
  const supabase = getSupabaseClient();
  const response = await supabase
    .from("projects")
    .select("*")
    .eq("id", projectId)
    .single();

  if (response.error) {
    if (response.status === 406 || response.status === 404) {
      return null;
    }
    throw response.error;
  }

  return response.data as Project;
}

export async function createProject(name: string, seedTopic: string): Promise<Project> {
  const supabase = getSupabaseClient();
  const response = await supabase
    .from("projects")
    .insert({ name, seed_topic: seedTopic })
    .select("*")
    .single();

  if (response.error) {
    throw response.error;
  }

  return response.data as Project;
}
