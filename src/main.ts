import "dotenv/config";
import { createContainer } from "./presentation/express/composition/container.js";

try {
  await createContainer(process.env).start();
} catch (error) {
  console.error("Express process failed:", error);
  process.exitCode = 1;
}
