import { prisma } from "../src/shared/db/prisma";
import { createJobRuntime } from "../src/workers/job-runtime";
import { JobWorker } from "../src/workers/job-worker";

async function main() {
  const { jobsService } = createJobRuntime();
  const worker = new JobWorker(jobsService);
  const processed = await worker.runOnce();

  console.log(processed ? "Se proceso un job pendiente." : "No habia jobs pendientes.");
  await prisma.$disconnect();
}

main().catch(async (error) => {
  console.error("Fallo el worker one-shot.", error);
  await prisma.$disconnect();
  process.exit(1);
});
