import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Validate file size (2MB max)
    const maxSize = 2 * 1024 * 1024; // 2MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: "File size must be less than 2MB" },
        { status: 400 }
      );
    }

    // Validate file type
    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "File must be an image" },
        { status: 400 }
      );
    }

    // Validate specific image types
    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
      "image/gif",
    ];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Only JPG, PNG, WEBP and GIF images are allowed" },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    // Sanitize filename and create unique name
    const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
    const fileExtension = sanitizedName.split(".").pop() || "jpg";
    const fileName = `${Date.now()}-${sanitizedName.replace(
      /\.[^.]+$/,
      ""
    )}.${fileExtension}`;

    // Upload to Supabase Storage with cache control
    const { data, error } = await supabase.storage
      .from("avatars")
      .upload(fileName, file, {
        cacheControl: "3600",
        upsert: false, // Prevent overwriting
      });

    if (error) {
      console.error("[Upload] Error uploading file:", error);
      // Check specific error types
      if (error.message?.includes("row-level security policy")) {
        return NextResponse.json(
          {
            error:
              "Storage bucket policy not configured. Please add INSERT and SELECT policies to 'avatars' bucket.",
          },
          { status: 403 }
        );
      }
      if (
        error.message?.includes("not found") ||
        error.message?.includes("not exist")
      ) {
        return NextResponse.json(
          {
            error:
              "Storage bucket 'avatars' not found. Please create it in Supabase dashboard.",
          },
          { status: 500 }
        );
      }
      return NextResponse.json(
        { error: `Failed to upload file: ${error.message}` },
        { status: 500 }
      );
    }

    // Get public URL
    const {
      data: { publicUrl },
    } = supabase.storage.from("avatars").getPublicUrl(fileName);

    return NextResponse.json({ url: publicUrl });
  } catch (error) {
    console.error("[Upload] Error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
