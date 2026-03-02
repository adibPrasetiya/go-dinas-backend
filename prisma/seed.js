import { prismaClient } from "../src/core/app/database.js";
import { hash } from "../src/utils/password.utils.js";

async function main() {
  console.log("Seeding database...");

  const password = await hash("Admin@12345");

  const admin = await prismaClient.users.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      username:   "admin",
      nama:       "Administrator",
      email:      "admin@bssn.go.id",
      nip:        "000000000000000000",
      pangkat:    "Pembina",
      jabatan:    "Administrator Sistem",
      unitKerja:  "BSSN",
      password,
      isVerified: true,
      role:       "ADMIN",
    },
  });

  console.log(`Akun admin berhasil dibuat: @${admin.username}`);
  console.log("Username : admin");
  console.log("Password : Admin@12345");
}

main()
  .catch((e) => {
    console.error("Seed gagal:", e.message);
    process.exit(1);
  })
  .finally(() => prismaClient.$disconnect());
