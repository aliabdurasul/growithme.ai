import { supabase } from "./supabase";
import type { Business } from "./supabase";

export async function getBusinesses(): Promise<Business[]> {
  const { data, error } = await supabase
    .from("businesses")
    .select("*")
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function getBusiness(id: string): Promise<Business | null> {
  const { data, error } = await supabase
    .from("businesses")
    .select("*")
    .eq("id", id)
    .is("deleted_at", null)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null;
    throw error;
  }
  return data;
}

export async function createBusiness(input: {
  name: string;
  category?: string;
  description?: string;
  website?: string;
}): Promise<Business> {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Not authenticated");

  // Get or create the user's organization
  let orgId = await getOrCreateOrganization(user.id);

  const { data, error } = await supabase
    .from("businesses")
    .insert({
      organization_id: orgId,
      name: input.name,
      category: input.category ?? null,
      description: input.description ?? null,
      website: input.website ?? null,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateBusiness(
  id: string,
  updates: {
    name?: string;
    category?: string;
    description?: string;
    website?: string;
  }
): Promise<Business> {
  const { data, error } = await supabase
    .from("businesses")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteBusiness(id: string): Promise<void> {
  const { error } = await supabase
    .from("businesses")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id);

  if (error) throw error;
}

async function getOrCreateOrganization(userId: string): Promise<string> {
  // Check if user already has an organization
  const { data: members } = await supabase
    .from("organization_members")
    .select("organization_id")
    .eq("user_id", userId)
    .limit(1);

  if (members && members.length > 0) {
    return members[0].organization_id;
  }

  // Create a new organization
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Not authenticated");

  const { data: org, error: orgError } = await supabase
    .from("organizations")
    .insert({
      name: `${user.email ?? "User"}'s Organization`,
      slug: `org-${user.id}`,
      owner_id: user.id,
    })
    .select()
    .single();

  if (orgError) throw orgError;

  // Add user as owner member
  const { error: memberError } = await supabase
    .from("organization_members")
    .insert({
      organization_id: org.id,
      user_id: user.id,
      role: "owner",
    });

  if (memberError) throw memberError;

  return org.id;
}
