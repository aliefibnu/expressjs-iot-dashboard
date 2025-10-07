import { Router } from "express";
import { sendTrashFullAlert } from "../baileys/baileys.js";

export const router = Router();

router.post("/", async (req, res) => {
  try {
    await sendTrashFullAlert();
    console.log({
      success: true,
      message: "Message sent to all targetNumbers",
      dateTime: Date.now(),
    });

    return res.send({
      success: true,
      message: "Message sent to all targetNumbers",
    });
  } catch (error) {
    return res.status(500).send({
      success: false,
      message: "Error while sending message",
      error: error.message,
    });
  }
});
