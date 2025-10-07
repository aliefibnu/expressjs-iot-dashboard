import express from "express";
import { router as waRouter } from "./router/router.js";
import { initWaClient } from "./baileys/baileys.js";
import { GetIpHost, GetMyIp } from "./lib/utils.js";

const PORT = 3000,
  NET_IP = GetMyIp(),
  HOST_IP = GetIpHost(),
  LOCAL_IP = "localhost",
  app = express();

app.use(express.json());

// route
app.use("/trash_full", waRouter);

app.get("/", (req, res) => {
  res.send("Ok");
});

// connect WA sekali saat server start
initWaClient().then(() => {
  console.log("WA Client initialized");
});

app.listen(PORT, () => {
  console.log({
    "Server Running On": {
      PORT,
      NET_IP,
      HOST_IP,
      LOCAL_IP,
    },
  });
});
