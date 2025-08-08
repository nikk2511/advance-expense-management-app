import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof Blob)) return NextResponse.json({ error: "No file" }, { status: 400 });

  if (!process.env.CLOUDINARY_CLOUD_NAME) {
    return NextResponse.json({ error: "Cloudinary not configured" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  type CloudinaryUpload = { secure_url: string; public_id: string; width: number; height: number; bytes: number };
  const uploaded = await new Promise<CloudinaryUpload>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder: "expensepro" }, (error, result) => {
      if (error) return reject(error);
      resolve(result as CloudinaryUpload);
    });
    stream.end(buffer);
  });

  const attachment = await prisma.attachment.create({
    data: {
      userId: user.id,
      type: "RECEIPT",
      url: uploaded.secure_url,
      publicId: uploaded.public_id,
      width: uploaded.width,
      height: uploaded.height,
      bytes: uploaded.bytes,
    },
  });

  return NextResponse.json({ attachment });
}


