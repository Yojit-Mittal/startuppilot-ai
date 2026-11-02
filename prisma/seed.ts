import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const userId = process.env.SEED_USER_ID;

  if (!userId) {
    console.log("Set SEED_USER_ID to an existing Supabase auth user id to seed demo projects.");
    return;
  }

  const user = await prisma.user.upsert({
    where: { id: userId },
    update: {
      email: process.env.SEED_USER_EMAIL ?? null,
      name: "Demo founder",
    },
    create: {
      id: userId,
      email: process.env.SEED_USER_EMAIL ?? null,
      name: "Demo founder",
    },
  });

  await prisma.project.upsert({
    where: {
      userId_slug: {
        userId: user.id,
        slug: "atlas-ai",
      },
    },
    update: {},
    create: {
      userId: user.id,
      startupName: "Atlas AI",
      slug: "atlas-ai",
      tagline: "AI operating system for small business workflows.",
      description:
        "A focused workspace for validating automation ideas, tracking early discovery, and shaping a launch-ready product narrative.",
      industry: "AI",
      country: "United States",
      startupStage: "MVP",
      status: "Active",
      website: "https://example.com",
      isFavorite: true,
    },
  });

  await prisma.project.upsert({
    where: {
      userId_slug: {
        userId: user.id,
        slug: "carebridge",
      },
    },
    update: {},
    create: {
      userId: user.id,
      startupName: "CareBridge",
      slug: "carebridge",
      tagline: "Patient follow-up tools for independent clinics.",
      description:
        "A healthcare project used to explore patient communication, clinic operations, and post-visit adherence workflows.",
      industry: "Healthcare",
      country: "Canada",
      startupStage: "Prototype",
      status: "Draft",
    },
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
