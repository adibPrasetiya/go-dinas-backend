import { app } from "./core/app/server.js";
import { APP_PORT } from "./core/config/constant.js";

app.listen(APP_PORT || 3000, () => {
  console.log(`SERVER RUNNING ON PORT ${APP_PORT || 3000}`);
});
