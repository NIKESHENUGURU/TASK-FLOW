import { connectDB } from "./config/db.js";
import app from "./app.js";

const port = process.env.PORT || 5000;

try {
  await connectDB();
} catch {
  process.exit(1);
}

app.listen(port, () => {
  console.log(`TaskFlow API is running at http://localhost:${port}`);
});
