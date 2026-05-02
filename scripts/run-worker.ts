import { prisma } from "../src/shared/db/prisma";
import { createJobRuntime } from "../src/workers/job-runtime";
import { JobWorker } from "../src/workers/job-worker";

async function main() {
  const { jobsService } = createJobRuntime();
  const worker = new JobWorker(jobsService);

  const shutdown = async () => {
    worker.stop();
    await prisma.$disconnect();
    process.exit(0);
  };

  process.on("SIGINT", () => {
    void shutdown();
  });

  process.on("SIGTERM", () => {
    void shutdown();
  });

  console.log("Worker iniciado. Escuchando jobs pendientes...");
  await worker.runLoop();
}

main().catch(async (error) => {
  console.error("Fallo el worker.", error);
  await prisma.$disconnect();
  process.exit(1);
});
